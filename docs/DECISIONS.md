# DECISIONS

Format: ID, date, decision, alternatives rejected and why, consequence. Feeds exam Q3 and Q14.

## D-001 (2026-12-26) Use a blockchain registry, not only a signed database
Alternative: regulator-run database with signed requests. It would solve much of the problem more cheaply, but
it relies on one operator, and in the owner's case the parties could not authenticate each other. The registry
keeps issuer roles, verifier identities, credential status and signed consent in one neutral record.
Honest limit recorded for Q14: governance of who may be an issuer/verifier is still a trusted admin role.

## D-002 (2026-12-26) Sepolia testnet
Alternatives: local Hardhat only (no explorer evidence), other L2 testnets (less familiar, fewer faucets).
Sepolia has a public explorer, wallet support and test funds.

## D-003 (2026-12-26) No backend
Reads come from contract state and events through the RPC. A backend would add hosting, keys and a second place
to keep consistent, and the exam is time-limited. Consequence: no off-chain search; the front end filters events.

## D-004 (2026-12-26) Hardhat + TypeScript + ethers v6 + Next.js
Matches the course (Hardhat, Mocha/Chai, ethers.js) and the owner's TypeScript experience.

## D-005 (2026-12-26) Only salted hashes on-chain
Names, grades and documents are personal data and cannot be deleted from a chain.

## D-006 (2026-12-26) Consent is an authorisation record, not secrecy
On-chain data is public, so consent does not hide the status. It gives a signed, timestamped record that a
specific verifier was authorised by the holder for a specific credential. The credential hash is salted and
unguessable, which is what protects privacy.

## D-007 (2026-12-26) Two-person rule for issuing
Mitigates the insider threat (STRIDE T) from the earlier threat model. Costs one extra function and a status.

## D-008 (2026-12-26) Hardhat 3 ESM stack
Align the shared package with the sibling `CredentialVault` project: Hardhat 3, the Mocha/ethers toolbox,
ESM configuration and `network.create()` tests. This avoids a second Hardhat-only CommonJS tsconfig and keeps
Next.js and contract tooling on one module system.
