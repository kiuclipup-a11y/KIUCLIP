import test from "node:test";
import assert from "node:assert/strict";
import { isCsrfExemptApiPath, isMutatingMethod, shouldValidateCsrf, validateCsrfTokens } from "../src/lib/csrf.ts";

test("mutating methods are detected", () => {
  assert.equal(isMutatingMethod("POST"), true);
  assert.equal(isMutatingMethod("PUT"), true);
  assert.equal(isMutatingMethod("PATCH"), true);
  assert.equal(isMutatingMethod("DELETE"), true);
  assert.equal(isMutatingMethod("GET"), false);
});

test("csrf token must match cookie/header", () => {
  assert.equal(validateCsrfTokens("abc", "abc"), true);
  assert.equal(validateCsrfTokens("abc", "abd"), false);
  assert.equal(validateCsrfTokens("abc", null), false);
  assert.equal(validateCsrfTokens(undefined, "abc"), false);
});

test("csrf validation scope excludes webhooks/cron/auth", () => {
  assert.equal(shouldValidateCsrf("POST", "/api/paypal/webhook"), false);
  assert.equal(shouldValidateCsrf("POST", "/api/cron/process-jobs"), false);
  assert.equal(shouldValidateCsrf("POST", "/api/auth/register"), false);
  assert.equal(shouldValidateCsrf("POST", "/api/auth/signout"), false);
  assert.equal(shouldValidateCsrf("GET", "/api/me"), false);
  assert.equal(shouldValidateCsrf("POST", "/api/publications"), true);
  assert.equal(shouldValidateCsrf("DELETE", "/api/sources/1"), true);
});

test("exempt api paths are explicit", () => {
  assert.equal(isCsrfExemptApiPath("/api/social/callback"), true);
  assert.equal(isCsrfExemptApiPath("/api/paypal/webhook"), true);
  assert.equal(isCsrfExemptApiPath("/api/me"), false);
});
