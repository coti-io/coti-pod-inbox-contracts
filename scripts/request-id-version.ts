/** Last inbox the deploy scripts actually shipped. Stored on deployConfig after a successful deploy. */
export type DeployedInboxVersion = {
  saltLabel: string;
  requestIdVersion: number;
};

/**
 * `deployConfig.requestIdVersion`. Required. 0 is the pre-version layout and is rejected on-chain.
 * A missing value is a hard error: defaulting to 1 is how a redeploy reissues old ids.
 */
export const parseRequestIdVersion = (value: unknown): number => {
  const parsed = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 255) {
    throw new Error(
      "deployConfig.requestIdVersion is required (integer 1-255). " +
        "Bump it whenever inboxSalt.label changes, or the new Inbox reissues old request ids."
    );
  }
  return parsed;
};

/**
 * Same salt keeps the same version (CreateX returns the existing inbox).
 * A new salt must come with a new version.
 * No prior record means this is the first deploy this config knows about.
 */
export const assertRequestIdVersionBump = (params: {
  nextVersion: number;
  nextSaltLabel: string;
  deployed: DeployedInboxVersion | null;
}): void => {
  parseRequestIdVersion(params.nextVersion);
  if (!params.deployed) return;
  const sameSalt = params.deployed.saltLabel === params.nextSaltLabel;
  const sameVersion = params.deployed.requestIdVersion === params.nextVersion;
  if (sameSalt && sameVersion) return;
  if (!sameSalt && !sameVersion) return;
  if (sameSalt) {
    throw new Error(
      `inboxSalt.label "${params.nextSaltLabel}" is already deployed with request id version ` +
        `${params.deployed.requestIdVersion}. deployConfig.requestIdVersion is ${params.nextVersion}. ` +
        "CreateX will return the existing inbox. Pick a new inboxSalt.label to ship the new version."
    );
  }
  throw new Error(
    `inboxSalt.label "${params.nextSaltLabel}" would reuse request id version ${params.nextVersion} ` +
      `from salt "${params.deployed.saltLabel}". Bump deployConfig.requestIdVersion (1-255) ` +
      "so the new Inbox cannot reissue ids from the previous one."
  );
};
