import { test } from "@playwright/test";

export type E2EEnv = {
  baseURL: string;
  primaryStorageState?: string;
  secondaryStorageState?: string;
  signInEmail?: string;
};

export function getE2EEnv(): E2EEnv {
  return {
    baseURL: process.env.E2E_BASE_URL ?? "http://127.0.0.1:3000",
    primaryStorageState: process.env.E2E_PRIMARY_STORAGE_STATE,
    secondaryStorageState: process.env.E2E_SECONDARY_STORAGE_STATE,
    signInEmail: process.env.E2E_SIGN_IN_EMAIL
  };
}

export function skipIfMissing(testName: string, missingValues: string[]) {
  test.skip(
    missingValues.length > 0,
    `${testName} requires: ${missingValues.join(", ")}`
  );
}
