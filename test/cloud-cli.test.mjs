// Copyright 2026 XTE Industries LLC
// SPDX-License-Identifier: MIT

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const cli = fileURLToPath(new URL("../bin/cli.mjs", import.meta.url));
const standalone = fileURLToPath(new URL("../dist/client.mjs", import.meta.url));
const id = "22222222-2222-4222-8222-222222222222";
const action = "11111111-1111-4111-8111-111111111111";
const brief = "An adult botanist";

// Install before the CLI imports the client. No HTTP request leaves the test.
function fixture(t, entry = [cli, "cloud"]) {
  const cwd = mkdtempSync(join(tmpdir(), "npc-cloud-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const mock = join(cwd, "service.mjs");
  writeFileSync(mock, `
    import { appendFileSync } from "node:fs";
    const id = ${JSON.stringify(id)};
    const before = [];
    const log = console.error;
    console.error = (line) => {
      try { before.push(JSON.parse(line)); } catch {}
      log(line);
    };
    globalThis.fetch = async (url, init) => {
      const path = new URL(url).pathname;
      const action = new Headers(init.headers).get("Idempotency-Key");
      const announced = before.some((m) => action ? m.action === action : m.id === id);
      appendFileSync("calls", JSON.stringify({ path, action, announced }) + "\\n");
      if (path === "/v1/projects") return Response.json({expires: 5});
      if (path === "/v1/characters") {
        if (process.env.STEP === "lost") throw Error("reply lost after acceptance");
        return Response.json({id, state: "queued"});
      }
      if (path === "/v1/characters/" + id) {
        if (process.env.STEP === "timeout") {
          const later = Date.now() + 86400000;
          Date.now = () => later;
          return Response.json({id, state: "rendering"});
        }
        return Response.json({ id, state: "ready", asset: path + "/model.glb",
          bytes: 0, sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
          downloadUntil: 123456, walkMetersPerSecond: 1.27, clips: ["Idle", "Walk"] });
      }
      if (path === "/v1/characters/" + id + "/model.glb") return new Response("");
      throw Error("unexpected request");
    };
  `);
  const calls = () => existsSync(join(cwd, "calls"))
    ? readFileSync(join(cwd, "calls"), "utf8").trim().split("\n").map(JSON.parse) : [];
  function run(step, args, trial = false) {
    const result = spawnSync(process.execPath, ["--import", pathToFileURL(mock).href, ...entry, ...args], {
      cwd, encoding: "utf8", timeout: 10000,
      env: {
        HOME: cwd, USERPROFILE: cwd, PATH: process.env.PATH,
        NODE_OPTIONS: "--import=" + pathToFileURL(mock).href, STEP: step,
        ...(trial ? {} : { NPC_PROJECT_KEY: "a".repeat(43) }),
      },
    });
    assert.ifError(result.error);
    assert.doesNotMatch(result.stderr + result.stdout, /a{43}/);
    return result;
  }
  return { cwd, run, calls };
}

test("cloud preserves one action after a lost reply and resumes without creating", (t) => {
  const { cwd, run, calls } = fixture(t);
  const lost = run("lost", ["create", brief, "--action", action]);
  assert.equal(lost.status, 1);
  assert.equal(lost.stdout, "");
  assert.equal(calls()[0].action, action);
  assert.equal(calls()[0].announced, true);
  assert.deepEqual(JSON.parse(lost.stderr.split("\n")[0]), { action });
  const retry = run("timeout", ["create", "--action", action, brief]);
  assert.equal(retry.status, 1);
  assert.equal(retry.stdout, "");
  assert.deepEqual(retry.stderr.split("\n").slice(0, 2).map(JSON.parse), [{ action }, { id }]);
  assert.match(retry.stderr, /pending/);
  assert.equal(calls().at(-1).announced, true);
  const saved = run("ready", ["resume", id, "--out", "my model.glb"]);
  assert.equal(saved.status, 0, saved.stderr);
  assert.equal(JSON.parse(saved.stdout).id, id);
  assert.equal(readFileSync(join(cwd, "my model.glb")).length, 0);
  assert.deepEqual(calls().filter((c) => c.path === "/v1/characters").map((c) => c.action), [action, action]);
  const fresh = run("ready", ["create", brief, "--action", action, "--out", "again.glb"]);
  assert.equal(fresh.status, 0, fresh.stderr);
  assert.equal(JSON.parse(fresh.stdout).id, id);
  assert.equal(realpathSync(JSON.parse(fresh.stdout).output), realpathSync(join(cwd, "again.glb")));
});

test("cloud prints a generated action, reuses its trial, and preserves files", (t) => {
  const { cwd, run, calls } = fixture(t);
  const lost = run("lost", ["create", brief], true);
  assert.equal(lost.status, 1);
  const issued = JSON.parse(lost.stderr.split("\n")[0]).action;
  assert.match(issued, /^[0-9a-f-]{36}$/);
  assert.equal(calls().at(-1).action, issued);
  const retry = run("timeout", ["create", brief, "--action", issued], true);
  assert.equal(retry.status, 1);
  assert.deepEqual(retry.stderr.split("\n").slice(0, 2).map(JSON.parse), [{ action: issued }, { id }]);
  assert.deepEqual(calls().filter((c) => c.path === "/v1/characters").map((c) => c.action), [issued, issued]);
  const resumed = run("ready", ["resume", id], true);
  assert.equal(resumed.status, 0, resumed.stderr);
  assert.equal(JSON.parse(resumed.stdout).id, id);
  // Registering the same trial is idempotent. Resume must never enroll one.
  assert.equal(calls().filter((c) => c.path === "/v1/projects").length, 2);
  const path = join(cwd, "film.glb");
  writeFileSync(path, "original");
  assert.equal(run("ready", ["resume", id, "--out", path], true).status, 1);
  assert.equal(readFileSync(path, "utf8"), "original");
});

test("cloud catches malformed ids and repeated or missing options before any calls", (t) => {
  const { run, calls } = fixture(t);
  for (const args of [
    ["create", brief, "--action", "bad"], ["create", brief, "--action"],
    ["create", brief, "--action", action, "--action", id],
    ["create", brief, "--acton", action], ["create", brief, "--out"],
    ["create", brief, "extra"], ["resume", "bad"],
    ["resume", id, "--action", action], ["resume", id],
  ]) {
    assert.equal(run("ready", args, true).status, 1, args.join(" "));
  }
  assert.deepEqual(calls(), []);
});

for (const [name, entry] of [["standalone", [standalone]], ["cloud", [cli, "cloud"]]]) {
  test(name + " accepts an action with = and sends the exact receipt", (t) => {
    const { run, calls } = fixture(t, entry);
    const retry = run("lost", ["create", brief, "--action=" + action]);
    assert.equal(retry.status, 1);
    assert.deepEqual(calls(), [{ path: "/v1/characters", action, announced: true }]);
  });

  test(name + " rejects malformed retries before saving a key or enrolling a trial", (t) => {
    const { cwd, run, calls } = fixture(t, entry);
    for (const args of [
      ["create", "  "], ["create", "--action", action], ["create", "--action=" + action],
      ["create", brief, "--acton=" + action], ["create", brief, "--action=bad"],
      ["create", brief, "--action", action, "--action=" + id],
      ["create", brief, "--", "--action=" + action],
      ["create", "--out", "draft.glb", "--", "--action=" + action],
      ["create", "--", "--action=" + action, "draft.glb"],
      ["create", "a".repeat(601)], ["create", "two\nlines"],
      ["resume", id, "--action", action], ["resume", id, "--action=" + action],
    ]) {
      const result = run("ready", args, true);
      assert.equal(result.status, 1, args.join(" "));
      assert.doesNotMatch(result.stderr, /no_key/);
      assert.deepEqual(calls(), [], args.join(" "));
      assert.equal(existsSync(join(cwd, ".config", "npc.ing", "trial.key")), false);
    }
  });
}
