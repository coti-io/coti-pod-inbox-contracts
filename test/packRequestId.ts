import { toHex } from "viem";

/** Version the 4-arg test {Inbox.init} writes. Production deploys pass deployConfig.requestIdVersion instead. */
export const REQUEST_ID_VERSION = 1n;

/** Pack source/target chain ids + Inbox generation + nonce the same way as InboxBase._packRequestId. */
export const packRequestId = (
  source: bigint,
  target: bigint,
  nonce: bigint,
  version: bigint = REQUEST_ID_VERSION
): `0x${string}` => {
  const packed = (source << 192n) | (target << 128n) | (version << 120n) | nonce;
  return toHex(packed, { size: 32 });
};
