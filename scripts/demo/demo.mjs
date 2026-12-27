// Local demo environment. Usage: node scripts/demo/demo.mjs <start|reset|seed|dev|stop>
// Nothing here reads .env.local or talks to a hosted Supabase project.

import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { assertLocalStack } from "./guard.mjs";
import { DEMO_PASSWORD, DEMO_USERS, seed } from "./seed.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const CLI = "supabase@3.8.0";
const UNUSED_SERVICES = "realtime,storage-api,imgproxy,edge-runtime,logflare,vector,supavisor";
const APP_URL = "http://localhost:3100";

/** Runs the pinned Supabase CLI. Arguments are fixed strings from this file, never user input. */
function supabase(args, { capture = false } = {}) {
  const result = spawnSync(`npx --yes ${CLI} ${args}`, {
    cwd: ROOT,
    shell: true,
    encoding: "utf8",
    stdio: capture ? ["ignore", "pipe", "pipe"] : "inherit",
  });
  if (result.status !== 0) {
    throw new Error(`supabase ${args.split(" ")[0]} failed. Is Docker Desktop running?\n${result.stderr ?? ""}`);
  }
  return result.stdout ?? "";
}

/** Connection details of the running LOCAL stack, verified to be local. */
function localStack() {
  const values = {};
  for (const line of supabase("status -o env", { capture: true }).split(/\r?\n/)) {
    const match = line.match(/^([A-Z0-9_]+)="?(.*?)"?$/);
    if (match) values[match[1]] = match[2];
  }
  const stack = {
    apiUrl: values.API_URL,
    dbUrl: values.DB_URL,
    anonKey: values.ANON_KEY,
    serviceRoleKey: values.SERVICE_ROLE_KEY,
    studioUrl: values.STUDIO_URL,
    mailUrl: values.MAILPIT_URL ?? values.INBUCKET_URL,
  };
  assertLocalStack(stack);
  if (!stack.anonKey || !stack.serviceRoleKey) throw new Error("The local stack did not report its API keys.");
  return stack;
}

function printAccess(stack) {
  console.log(`\nApp:      ${APP_URL}   (npm run demo:dev)`);
  console.log(`Database: ${stack.studioUrl ?? "Studio not running"}`);
  console.log(`Emails:   ${stack.mailUrl ?? "mail viewer not running"}`);
  for (const user of DEMO_USERS) console.log(`  ${user.role.padEnd(8)} ${user.email}`);
  console.log(`  password (all three): ${DEMO_PASSWORD}`);
}

function startDevServer(stack) {
  // Next rewrites these tracked files to point at whichever build folder it uses; put them back.
  const snapshots = ["next-env.d.ts", "tsconfig.json"].map((name) => {
    const file = path.join(ROOT, name);
    return { file, content: fs.readFileSync(file, "utf8") };
  });
  const restore = () => {
    for (const { file, content } of snapshots) {
      if (fs.readFileSync(file, "utf8") !== content) fs.writeFileSync(file, content);
    }
  };

  const nextBin = createRequire(path.join(ROOT, "package.json")).resolve("next/dist/bin/next");
  const child = spawn(process.execPath, [nextBin, "dev", "-p", new URL(APP_URL).port], {
    cwd: ROOT,
    stdio: ["inherit", "pipe", "inherit"],
    // Variables set here take priority over .env.local.
    env: {
      ...process.env,
      NEXT_PUBLIC_SUPABASE_URL: stack.apiUrl,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: stack.anonKey,
      SUPABASE_SERVICE_ROLE_KEY: stack.serviceRoleKey,
      NEXT_PUBLIC_APP_URL: APP_URL,
      RESEND_API_KEY: "", // the demo never sends real email
      NEXT_DIST_DIR: ".next-demo",
    },
  });

  child.stdout.on("data", (chunk) => {
    process.stdout.write(chunk);
    if (/Ready in|Compiled/.test(String(chunk))) restore();
  });
  for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => child.kill(signal));
  child.on("exit", (code) => {
    restore();
    process.exit(code ?? 0);
  });
}

const commands = {
  start() {
    supabase(`start --exclude ${UNUSED_SERVICES}`);
    printAccess(localStack());
  },
  async reset() {
    const stack = localStack(); // refuses unless both URLs are local
    console.log(`Wiping and rebuilding the LOCAL database at ${new URL(stack.dbUrl).host} ...`);
    supabase("db reset --local");
    const fresh = localStack();
    await seed(fresh);
    printAccess(fresh);
  },
  async seed() {
    const stack = localStack();
    await seed(stack);
    printAccess(stack);
  },
  dev() {
    startDevServer(localStack());
  },
  stop() {
    supabase("stop");
  },
};

const command = commands[process.argv[2]];
if (!command) {
  console.error(`Usage: node scripts/demo/demo.mjs <${Object.keys(commands).join("|")}>`);
  process.exit(1);
}
try {
  await command();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
