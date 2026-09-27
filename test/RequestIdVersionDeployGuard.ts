import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { assertRequestIdVersionBump, parseRequestIdVersion } from "../scripts/request-id-version.js";

describe("deploy script request id version", () => {
  it("requires an integer from 1 to 255", () => {
    assert.equal(parseRequestIdVersion(1), 1);
    assert.equal(parseRequestIdVersion("255"), 255);
    assert.throws(() => parseRequestIdVersion(undefined), /requestIdVersion is required/);
    assert.throws(() => parseRequestIdVersion(0), /requestIdVersion is required/);
    assert.throws(() => parseRequestIdVersion(256), /requestIdVersion is required/);
  });

  it("allows the first deploy and an idempotent rerun", () => {
    assert.doesNotThrow(() =>
      assertRequestIdVersionBump({ nextVersion: 1, nextSaltLabel: "inbox-v1", deployed: null })
    );
    assert.doesNotThrow(() =>
      assertRequestIdVersionBump({
        nextVersion: 1,
        nextSaltLabel: "inbox-v1",
        deployed: { saltLabel: "inbox-v1", requestIdVersion: 1 },
      })
    );
  });

  it("refuses a new salt that keeps the old version", () => {
    assert.throws(
      () =>
        assertRequestIdVersionBump({
          nextVersion: 1,
          nextSaltLabel: "inbox-v2",
          deployed: { saltLabel: "inbox-v1", requestIdVersion: 1 },
        }),
      /would reuse request id version 1/
    );
  });

  it("refuses a version bump on the same salt", () => {
    assert.throws(
      () =>
        assertRequestIdVersionBump({
          nextVersion: 2,
          nextSaltLabel: "inbox-v1",
          deployed: { saltLabel: "inbox-v1", requestIdVersion: 1 },
        }),
      /already deployed with request id version 1/
    );
  });

  it("allows a new salt with a new version", () => {
    assert.doesNotThrow(() =>
      assertRequestIdVersionBump({
        nextVersion: 2,
        nextSaltLabel: "inbox-v2",
        deployed: { saltLabel: "inbox-v1", requestIdVersion: 1 },
      })
    );
  });
});
