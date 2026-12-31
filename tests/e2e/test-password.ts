import { randomUUID } from "crypto";

/**
 * Password for the throwaway accounts these tests create. It is generated for each run, so nothing
 * reusable is stored in the repository or left behind on the accounts.
 */
export const TEST_PASSWORD = `E2e-${randomUUID()}`;
