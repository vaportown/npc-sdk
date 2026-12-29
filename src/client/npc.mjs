// npc.ing • https://npc.ing/sdk/ • Node 22 or later, or a modern browser.
// Run "node npc.mjs help" for the CLI. Importing this file performs no I/O.
const sampleSha256 =
  "26768acab231e27d5b5386fa126c6abab4473ec8f91c87a83f2e3a65d5d178c9";
const origin = "https://npc.ing";
const uid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;
function validBrief(brief) {
  return (
    typeof brief === "string" &&
    !!brief.trim() &&
    brief.length <= 600 &&
    !/[\x00-\x1f\x7f]/.test(brief)
  );
}
function pause(ms, signal) {
  signal?.throwIfAborted();
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", abort);
      resolve();
    }, ms);
    function abort() {
      clearTimeout(timer);
      reject(signal.reason);
    }
    signal?.addEventListener("abort", abort, { once: true });
  });
}
function invalidReply() {
  return new NPCError(
    "invalid_response",
    "Expected a character job with a matching ID and valid state.",
  );
}
function decodeJob(row, expected) {
  if (
    typeof row?.id !== "string" ||
    !uid.test(row.id) ||
    (expected !== undefined && row.id !== expected)
  )
    throw invalidReply();
  if (["planning", "queued", "rendering", "failed"].includes(row.state))
    return row;
  if (
    row.state !== "ready" ||
    typeof row.asset !== "string" ||
    !row.asset ||
    !Number.isSafeInteger(row.bytes) ||
    row.bytes < 0 ||
    typeof row.sha256 !== "string" ||
    !/^[0-9a-f]{64}$/.test(row.sha256) ||
    !Number.isSafeInteger(row.downloadUntil) ||
    !Number.isFinite(row.walkMetersPerSecond) ||
    row.walkMetersPerSecond <= 0 ||
    !Array.isArray(row.clips) ||
    !row.clips.every((clip) => clip === "Idle" || clip === "Walk")
  )
    throw invalidReply();
  return row;
}
async function checksum(data) {
  return [...new Uint8Array(await crypto.subtle.digest("SHA-256", data))]
    .map((v) => v.toString(16).padStart(2, "0"))
    .join("");
}
export function newKey() {
  return btoa(
    String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))),
  )
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
}
export class NPCError extends Error {
  constructor(code, message, status = 0, delay = 0) {
    super(message);
    this.code = code;
    this.status = status;
    this.retryAfter = delay;
  }
}
export function client(key) {
  if (!/^[a-zA-Z0-9_-]{43,128}$/.test(key ?? ""))
    throw new NPCError("invalid_key", "Use a valid project key.");
  const check = (id) => {
    if (typeof id !== "string" || !uid.test(id))
      throw new NPCError("invalid_id", "Use a lowercase UUID.");
  };
  async function request(path, options = {}, binary = false) {
    let res;
    try {
      res = await fetch(origin + path, {
        ...options,
        signal: options.signal ?? AbortSignal.timeout(65000),
        redirect: "error",
        cache: "no-store",
        credentials: "omit",
        headers: { ...options.headers, Authorization: "Bearer " + key },
      });
    } catch (error) {
      if (error instanceof SyntaxError) throw invalidReply();
      throw new NPCError(
        "connection",
        "Connection interrupted. Retry the same action.",
        0,
        4,
      );
    }
    const delay = Number(res.headers.get("retry-after")) || 0;
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new NPCError(
        body.error || "http_error",
        body.message || "Service unavailable.",
        res.status,
        delay,
      );
    }
    try {
      return await (binary ? res.arrayBuffer() : res.json());
    } catch (error) {
      if (error instanceof SyntaxError) throw invalidReply();
      throw new NPCError(
        "connection",
        "Response interrupted. Retry the same action.",
        0,
        4,
      );
    }
  }
  function job(id) {
    check(id);
    const status = (signal) =>
      request("/v1/characters/" + id, { signal }).then((row) =>
        decodeJob(row, id),
      );
    async function wait({ onState = () => {}, signal, timeout = 600000 } = {}) {
      const end = Date.now() + timeout;
      function remaining() {
        signal?.throwIfAborted();
        const left = end - Date.now();
        if (!(left > 0))
          throw new NPCError(
            "pending",
            "The job is taking longer. Resume with its ID.",
          );
        return left;
      }
      let last;
      for (;;) {
        const deadline = AbortSignal.timeout(
          Math.ceil(Math.min(65000, remaining())),
        );
        const attempt = signal ? AbortSignal.any([signal, deadline]) : deadline;
        let row;
        try {
          row = await status(attempt);
        } catch (e) {
          const left = remaining();
          if (
            !(e.status === 0 && e.code === "connection") &&
            e.status !== 429 &&
            e.status !== 503
          )
            throw e;
          await pause(
            Math.min(left, Math.min(60, e.retryAfter || 5) * 1000),
            signal,
          );
          continue;
        }
        // The response or its body may have finished after the caller stopped waiting.
        remaining();
        if (last !== row.state) onState({ ...row });
        remaining();
        last = row.state;
        if (last === "ready") return row;
        if (last === "failed")
          throw new NPCError(
            "failed",
            "No model was delivered. Your credit was released. Try a new request.",
          );
        await pause(Math.min(4000, remaining()), signal);
      }
    }
    return {
      id,
      status: () => status(),
      wait,
      async download(asset) {
        if (asset?.id !== id) throw invalidReply();
        return download(asset);
      },
    };
  }
  async function download(asset) {
    check(asset.id);
    if (asset.state !== "ready" || !asset.sha256)
      throw new NPCError("pending", "Wait for the job to be ready.");
    for (let i = 0; ; i++) {
      try {
        const bytes = await request(
          "/v1/characters/" + asset.id + "/model.glb",
          {},
          true,
        );
        if (
          bytes.byteLength !== asset.bytes ||
          (await checksum(bytes)) !== asset.sha256
        )
          throw new NPCError(
            "checksum",
            "The model did not pass the integrity check.",
          );
        return bytes;
      } catch (e) {
        if (i >= 15 || !(e.code === "connection" || e.status === 503)) throw e;
        await pause(Math.min(e.retryAfter || 5, 20) * 1000);
      }
    }
  }
  return {
    register: () => request("/v1/projects", { method: "POST" }),
    create(brief, action) {
      check(action);
      if (!validBrief(brief))
        throw new NPCError(
          "invalid_request",
          "Use a single line with up to 600 characters.",
        );
      return request("/v1/characters", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": action,
        },
        body: JSON.stringify({ brief }),
      }).then((row) => decodeJob(row));
    },
    job,
    status(id) {
      return job(id).status();
    },
    async wait(id, options) {
      return job(id).wait(options);
    },
    download,
  };
}
// Both Node entry points use the same project, receipts, and download path.
export async function runCLI([task = "help", ...args]) {
  if (["help", "--help", "-h"].includes(task)) {
    console.log(`npc.ing  •  https://npc.ing/sdk/

node npc.mjs sample [file.glb]
node npc.mjs create "brief" [file.glb] [--action UUID]
node npc.mjs resume JOB_ID [file.glb]
node npc.mjs status JOB_ID

Use a fictional adult description. Create sends the text to OpenAI via Vercel.
Without NPC_PROJECT_KEY, create registers a limited trial and saves its key
in ~/.config/npc.ing with owner-only permissions. Retry a disconnected creation
with the same --action UUID. Progress goes to stderr, JSON results to stdout.
Files are never overwritten.`);
    return;
  }
  if (!["sample", "create", "resume", "status"].includes(task))
    throw new NPCError("usage", "Run node npc.mjs help");
  const fs = await import("node:fs/promises");
  const path = await import("node:path");
  const home = (await import("node:os")).homedir();
  const write = async (file, bytes) => {
    try {
      await fs.writeFile(file, new Uint8Array(bytes), {
        flag: "wx",
        mode: 0o600,
      });
    } catch (e) {
      throw new NPCError(
        "output",
        e.code === "EEXIST"
          ? "File already exists. Choose another path."
          : "Could not save the model.",
      );
    }
  };
  if (task === "sample") {
    const output = args[0] || "sample.glb";
    const res = await fetch(origin + "/sdk/sample.glb", {
      redirect: "error",
      signal: AbortSignal.timeout(60000),
    });
    if (!res.ok) throw new NPCError("download", "Sample unavailable.");
    const bytes = await res.arrayBuffer();
    const sha256 = await checksum(bytes);
    if (sha256 !== sampleSha256)
      throw new NPCError("checksum", "Sample integrity check failed.");
    await write(output, bytes);
    console.log(
      JSON.stringify({
        output,
        bytes: bytes.byteLength,
        sha256,
        clips: ["Idle", "Walk"],
        walkMetersPerSecond: 1.27,
      }),
    );
    return;
  }
  // Validate before creating a key or enrolling a trial. Never interpret a
  // misspelled retry flag as an output path and start a new billable action.
  const { parseArgs } = await import("node:util");
  let parsed;
  try {
    parsed = parseArgs({
      args,
      allowPositionals: true,
      options: { action: { type: "string", multiple: true } },
    });
  } catch {
    throw new NPCError("usage", "Run node npc.mjs help");
  }
  const { positionals, values } = parsed;
  const [input, file] = positionals;
  if (
    positionals.length > (task === "status" ? 1 : 2) ||
    positionals.some((v) => !v.trim() || v.startsWith("-")) ||
    (task === "create" ? !validBrief(input) : !uid.test(input)) ||
    (values.action &&
      (task !== "create" ||
        values.action.length !== 1 ||
        !uid.test(values.action[0])))
  )
    throw new NPCError("usage", "Run node npc.mjs help");
  const where = path.join(home, ".config", "npc.ing"),
    keyfile = path.join(where, "trial.key");
  let key = process.env.NPC_PROJECT_KEY;
  if (!key) {
    try {
      key = await fs.readFile(keyfile, "utf8");
    } catch (e) {
      if (e.code !== "ENOENT" || task !== "create")
        throw new NPCError(
          "no_key",
          "Use the original project key or trial account.",
        );
      await fs.mkdir(where, { recursive: true, mode: 0o700 });
      key = newKey();
      try {
        await fs.writeFile(keyfile, key, { flag: "wx", mode: 0o600 });
      } catch (e) {
        if (e.code !== "EEXIST") throw e;
        key = await fs.readFile(keyfile, "utf8");
      }
    }
  }
  const npc = client(key);
  if (task === "status") {
    console.log(JSON.stringify(await npc.status(input)));
    return;
  }
  let id = input;
  if (task === "create") {
    const action = values.action?.[0] ?? crypto.randomUUID();
    if (!process.env.NPC_PROJECT_KEY) {
      try {
        await npc.register();
      } catch (e) {
        if (e.code === "project_expired")
          throw new NPCError(
            "project_expired",
            "This trial ended. Move ~/.config/npc.ing/trial.key aside to enroll a new project. Old downloads have expired.",
            410,
          );
        throw e;
      }
    }
    console.error(JSON.stringify({ action }));
    id = (await npc.create(input, action)).id;
    console.error(JSON.stringify({ id }));
  }
  const handle = npc.job(id);
  const ready = await handle.wait({
    onState: ({ state }) => console.error(JSON.stringify({ id, state })),
  });
  const output = file || id + ".glb";
  await write(output, await handle.download(ready));
  console.log(JSON.stringify({ ...ready, output }));
}
if (
  typeof process !== "undefined" &&
  process.versions?.node &&
  process.argv[1] &&
  import.meta.url.startsWith("file:")
) {
  const { pathToFileURL } = await import("node:url");
  if (pathToFileURL(process.argv[1]).href === import.meta.url)
    runCLI(process.argv.slice(2)).catch((e) => {
      console.error(
        JSON.stringify({
          error: e.code || "failed",
          message:
            e instanceof NPCError
              ? e.message
              : "Operation failed. Check the connection and file permissions.",
          retryAfter: e.retryAfter || undefined,
        }),
      );
      process.exitCode = 1;
    });
}
