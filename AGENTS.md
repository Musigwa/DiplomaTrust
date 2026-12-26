# AGENTS.md: DiplomaTrust (working name)

This file is the single source of instructions for every AI tool used on this repo
(Copilot, Antigravity, Cursor, Devin IDE). Read it first, then `docs/HANDOFF.md`.

## Goal
Build, test, deploy and document ONE full-stack Web3 DApp for an individual practical exam
(ITLBT801 Blockchain and Web3 DApp Development).
**Deadline: Thursday 31 December 2026, 11:04 AM (CAT). Plan to finish by the evening of 30 December.**

The DApp: **verification of Rwandan diplomas for foreign credential evaluators**, with a
**consent-based verification request**. It comes from the owner's real experience: an evaluator needed a
college to confirm a diploma, the college could not authenticate who was asking or whether the graduate
agreed (a paper consent form the graduate printed and signed), and the process stalled.
Full design: `docs/SPEC.md`.

## Exam rules that shape the work (non-negotiable)
1. The owner must be able to **explain every line** and modify the code live. Prefer simple, readable
   code over clever code. Add short comments that explain WHY.
2. Evidence must be **real**: contract names, deployed addresses, transaction hashes, test names and bug
   stories come from real command output or the block explorer. **Never invent** an address, hash,
   version number or error message. If unknown, write `TODO` and say so.
3. **Never commit** private keys, recovery phrases, API keys or `.env`. Use `.env` (gitignored) and
   `.env.example`. Only throwaway testnet accounts are ever used.
4. **Git history is marked.** Small, meaningful commits that follow the stages in `docs/HANDOFF.md`.
   Conventional subject format: `type: Capitalized summary` using `feat`, `test`, `docs`, `fix`, or `chore`.
   Use a single subject when the change is simple and atomic. For a descriptive commit, end the subject with a colon and put one capitalized bullet per line in the body:

   ```text
   docs: Add project memory kit and spec:
   - Add the initial project design and operating instructions.
   - Document the staged implementation plan.
   ```

   No force-push or history rewriting. Do not add co-authorship or assistance trailers to commit messages.
5. AI use must be **declared honestly**. Record in `docs/EXAM_EVIDENCE.md` which parts each tool
   generated and how the owner checked them.
6. Report and answers must stay consistent with the code. If the code changes, update the docs.

## Stack (TypeScript everywhere)
- Smart contracts: Solidity ^0.8.x, OpenZeppelin Contracts (AccessControl)
- Tooling: Hardhat with TypeScript, tests with Mocha and Chai (ethers v6)
- Frontend: Next.js (App Router) + TypeScript, ethers v6, MetaMask
- Network: Ethereum **Sepolia** testnet; verification on Etherscan
- Backend: **none** (reads state and events directly from the chain). Reason recorded in `docs/DECISIONS.md`.
- Pin real versions when installing and record them in `docs/EXAM_EVIDENCE.md` (Q3/Q4).

## Planned layout
```
contracts/   Solidity
test/        Hardhat tests (TypeScript)
scripts/     deploy and demo scripts
src/         Next.js frontend
docs/        SPEC, DECISIONS, HANDOFF, EXAM_EVIDENCE
```
> Note: both contracts and nextjs frontend application must share the same package.json
## Commands (update when they exist)
- "dev": "next dev",
- "build": "next build",
- "start": "next start",
- "lint": "eslint",
- "prepare": "husky",
- "test": "pnpm lint && pnpm build && pnpm test:web && pnpm test:contracts",
- "test:web": "jest --runInBand --coverage --detectOpenHandles --forceExit",
- "test:contracts": "hardhat test --coverage"
- "compile": "pnpm hardhat compile"
- "deploy:contracts": "pnpm hardhat run scripts/deploy.ts --network sepolia"

## Conventions
- TypeScript `strict`. No `any`. Typed contract bindings (TypeChain).
- Solidity: custom errors, events for every state change, NatSpec on external functions,
  checks-effects-interactions, no loops over unbounded arrays.
- Small functions. One responsibility per contract section.

## How to resume (every tool, every session)
1. Read `AGENTS.md`, `docs/SPEC.md`, `docs/HANDOFF.md`, `docs/DECISIONS.md`.
2. Reply with: the goal, the current state, and the next action. **Change nothing until the owner confirms.**
3. Work in small steps. Run tests before committing.
4. Before stopping: update `docs/HANDOFF.md` and `docs/EXAM_EVIDENCE.md`, then commit.

## Definition of done
All 16 exam questions answerable from real evidence; public repo with progressive commits and a README
(setup and run); contract deployed and verified on Sepolia; at least 5 real transactions including one
failed; at least 8 tests including negative tests; PDF report under 5 MB.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
