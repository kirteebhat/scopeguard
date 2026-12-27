import { describe, expect, it, vi } from "vitest";
import { assertLocal, assertLocalStack, isLocalUrl } from "../../scripts/demo/guard.mjs";
import { seed } from "../../scripts/demo/seed.mjs";

describe("demo tooling: local-only guard", () => {
  it.each([
    "http://127.0.0.1:54321",
    "http://localhost:54321",
    "http://[::1]:54321",
    "postgresql://postgres:postgres@127.0.0.1:54322/postgres",
  ])("accepts %s", (url) => {
    expect(isLocalUrl(url)).toBe(true);
  });

  it.each([
    "https://abcdefghijklmnopqrst.supabase.co",
    "postgresql://postgres:secret@db.abcdefghijklmnopqrst.supabase.co:5432/postgres",
    "postgresql://postgres:secret@aws-0-eu-west-1.pooler.supabase.com:6543/postgres",
    "http://127.0.0.1.example.com",
    "http://localhost.example.com",
    "http://localhost@example.com",
    "postgresql://u:p@127.0.0.1:5432/db?host=db.example.com",
    "",
    "127.0.0.1:54321",
  ])("refuses %s", (url) => {
    expect(isLocalUrl(url)).toBe(false);
  });

  it("refuses a stack if either the API or the database is remote", () => {
    const local = { apiUrl: "http://127.0.0.1:54321", dbUrl: "postgresql://p:p@127.0.0.1:54322/postgres" };
    expect(() => assertLocalStack(local)).not.toThrow();
    expect(() => assertLocalStack({ ...local, apiUrl: "https://abc.supabase.co" })).toThrow(/Refusing to run/);
    expect(() => assertLocalStack({ ...local, dbUrl: "postgresql://p:p@db.abc.supabase.co/postgres" })).toThrow(
      /Refusing to run/
    );
  });

  it("makes no network call when asked to seed a hosted project", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const hosted = {
      apiUrl: "https://abcdefghijklmnopqrst.supabase.co",
      dbUrl: "postgresql://p:p@db.abcdefghijklmnopqrst.supabase.co:5432/postgres",
      anonKey: "unused",
      serviceRoleKey: "unused",
    };
    await expect(seed(hosted, () => {})).rejects.toThrow(/Refusing to run/);
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });

  it("never echoes credentials in the refusal message", () => {
    expect(() => assertLocal("the database URL", "postgresql://postgres:hunter2@db.example.com/postgres")).toThrow(
      /^(?!.*hunter2).*db\.example\.com/
    );
  });
});
