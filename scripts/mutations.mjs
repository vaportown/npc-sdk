// Copyright 2026 XTE Industries LLC
// SPDX-License-Identifier: MIT
// Run npm run test:mutations after npm ci. Stryker rebuilds the instrumented
// SDK in its sandbox. The package's committed dist/ files stay out of the run.
// A survivor is a review prompt. The command fails on an incomplete search.
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";

function line(file, needle) {
  const lines = readFileSync(file, "utf8").split("\n");
  const matches = lines.flatMap((text, i) => text.includes(needle) ? [i + 1] : []);
  if (matches.length !== 1) throw Error(`Expected one match for ${needle} in ${file}`);
  return `${file}:${matches[0]}-${matches[0]}`;
}

const mutate = ["snow >= 0.12", "temp <= 1.5", "const isRain ="].map(needle =>
  line("src/sdk/wardrobe.ts", needle),
);
const command = "node --test test/wardrobe-weather.test.mjs";
const inputs = ["src/**/*.ts", "test/wardrobe-weather.test.mjs"];

if (!process.env.npm_execpath || process.platform === "win32") {
  throw Error("Run the npm mutation command on macOS or Linux.");
}
mkdirSync(".mutations", { recursive: true });
const dir = mkdtempSync(".mutations/run-");
const report = `${dir}/results.json`;
const config = `${dir}/stryker.json`;
writeFileSync(config, JSON.stringify({
  buildCommand: "esbuild src/sdk/index.ts --bundle --format=esm --platform=neutral --outfile=dist/index.mjs",
  mutate, concurrency: 1, testRunner: "command", commandRunner: { command },
  coverageAnalysis: "off", plugins: [], timeoutMS: 10000,
  ignorePatterns: ["**", "!package.json", ...inputs.map(path => "!" + path)],
  tempDirName: `${dir}/tmp`, reporters: ["clear-text", "json"], jsonReporter: { fileName: report },
}));

// A separate process group keeps interruption local to this run on macOS and Linux.
const child = spawn(process.execPath, [
  process.env.npm_execpath, "exec", "--yes", "--ignore-scripts", "--prefer-offline",
  "--package=@stryker-mutator/core@10.2.0", "--", "stryker", "run", config,
], { detached: true, stdio: "inherit" });
function stop() {
  if (!child.pid) return;
  try {
    process.kill(-child.pid, "SIGKILL");
  } catch (error) {
    if (error.code !== "ESRCH") throw error;
  }
}
const timer = setTimeout(stop, 300_000);
process.once("SIGINT", stop);
process.once("SIGTERM", stop);
try {
  const [code] = await once(child, "exit");
  if (code !== 0) throw Error("Mutation run failed, timed out, or was interrupted.");
  const { files } = JSON.parse(readFileSync(report, "utf8"));
  for (const range of mutate) {
    const [path, span] = range.split(":");
    const number = Number(span.split("-")[0]);
    const results = files[path]?.mutants.filter(m => m.location.start.line === number);
    if (!results?.length || results.some(m => !["Killed", "Survived"].includes(m.status))) {
      throw Error(`Incomplete mutation results for ${range}. See ${report}`);
    }
  }
} finally {
  clearTimeout(timer);
  rmSync(`${dir}/tmp`, { recursive: true, force: true });
}
