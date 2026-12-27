// The one rule of the demo tooling: it only ever talks to a Supabase stack on this machine.
// Every script that writes or deletes data calls these checks first.

const LOCAL_HOSTS = new Set(["127.0.0.1", "localhost", "[::1]"]);

export function isLocalUrl(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  // Postgres connection strings can override the host in the query string.
  if (url.searchParams.has("host") || url.searchParams.has("hostaddr")) return false;
  return LOCAL_HOSTS.has(url.hostname);
}

export function assertLocal(label, value) {
  if (isLocalUrl(value)) return;
  let shown = "(missing or not a URL)";
  try {
    shown = new URL(value).host; // host only: never echo credentials
  } catch {}
  throw new Error(
    `Refusing to run: ${label} is not a local address: ${shown}. The demo tooling never touches a hosted project.`
  );
}

/** Both the API the app talks to and the database that gets wiped must be local. */
export function assertLocalStack(stack) {
  assertLocal("the Supabase API URL", stack.apiUrl);
  assertLocal("the database URL", stack.dbUrl);
}
