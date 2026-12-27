// Copyright 2026 XTE Industries LLC
// SPDX-License-Identifier: MIT

import assert from "node:assert/strict";
import { test } from "node:test";
import { client } from "@npc.ing/sdk/client";

const api = client("a".repeat(43));
const id = "11111111-1111-4111-8111-111111111111";
const other = "22222222-2222-4222-8222-222222222222";
const ready = (id) => ({
  id,
  state: "ready",
  asset: "/v1/characters/" + id + "/model.glb",
  bytes: 0,
  sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  downloadUntil: 123456,
  walkMetersPerSecond: 1.27,
  clips: ["Idle", "Walk"],
});

test("invalid ids never schedule a retry", async (t) => {
  const timer = t.mock.method(globalThis, "setTimeout", () =>
    assert.fail("unexpected timer"),
  );
  t.mock.method(globalThis, "fetch", () => assert.fail("unexpected fetch"));
  await assert.rejects(api.wait("bad"), { code: "invalid_id" });
  assert.equal(timer.mock.callCount(), 0);
});

test("callbacks receive only valid replies for the requested job", async (t) => {
  let row;
  t.mock.method(globalThis, "fetch", async () => Response.json(row));
  for (row of [
    null,
    { id, state: "missing" },
    { id, state: "ready" },
    ready(other),
    { ...ready(id), bytes: -1 },
    { ...ready(id), clips: ["Unknown"] },
    { ...ready(id), sha256: "invalid" },
  ]) {
    await assert.rejects(
      api.wait(id, { onState: () => assert.fail("unexpected callback") }),
      { code: "invalid_response" },
    );
  }
  row = { id, state: "failed" };
  await assert.rejects(api.wait(id), { code: "failed" });
});

test("abort before and during fetch wins against a late reply", async (t) => {
  const ctl = new AbortController();
  let seen;
  const fetch = t.mock.method(globalThis, "fetch", async (_, options) => {
    seen = options.signal;
    ctl.abort();
    return Response.json(ready(id));
  });
  const onState = () => assert.fail("late callback");
  await assert.rejects(api.wait(id, { signal: AbortSignal.abort(), onState }), {
    name: "AbortError",
  });
  assert.equal(fetch.mock.callCount(), 0);
  await assert.rejects(api.wait(id, { signal: ctl.signal, onState }), {
    name: "AbortError",
  });
  assert.equal(seen.aborted, true);
});

test("the deadline bounds the request and backoff", async (t) => {
  let now = 0,
    delays = [];
  t.mock.method(Date, "now", () => now);
  t.mock.method(globalThis, "setTimeout", (fn, delay) => {
    delays.push(delay);
    now += delay;
    queueMicrotask(fn);
  });
  let status = 200;
  t.mock.method(globalThis, "fetch", async () => {
    now += status === 200 ? 110 : 10;
    return Response.json(ready(id), {
      status,
      headers: { "retry-after": "60" },
    });
  });
  for (status of [200, 429, 503]) {
    await assert.rejects(
      api.wait(id, {
        timeout: 100,
        onState: () => assert.fail("late callback"),
      }),
      { code: "pending" },
    );
  }
  assert.deepEqual(delays, [90, 90]);
});

test("interrupt backoff, resume the same job, and verify its download", async (t) => {
  let creates = 0,
    polls = 0,
    cleared = 0;
  const ctl = new AbortController();
  t.mock.method(globalThis, "setTimeout", () => {
    queueMicrotask(() => ctl.abort());
    return 101;
  });
  t.mock.method(globalThis, "clearTimeout", (n) => {
    assert.equal(n, 101);
    cleared++;
  });
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (options.method === "POST") {
      assert.equal(options.headers["Idempotency-Key"], other);
      creates++;
      return Response.json({ id, state: "queued" });
    }
    if (url.endsWith("/model.glb")) return new Response(new Uint8Array(0));
    return Response.json(
      ++polls === 1 ? { id, state: "rendering" } : ready(id),
    );
  });
  const created = await api.create("example", other);
  const job = api.job(created.id);
  await assert.rejects(job.wait({ signal: ctl.signal }), {
    name: "AbortError",
  });
  assert.equal(cleared, 1);
  const receipt = await api.job(job.id).wait();
  await assert.rejects(job.download(ready(other)), {
    code: "invalid_response",
  });
  assert.equal((await job.download(receipt)).byteLength, 0);
  assert.equal(creates, 1);
  assert.equal(polls, 2);
});
