# EXAM EVIDENCE LOG

Fill this in AS THINGS HAPPEN. Only real values (copy from terminal, explorer, code). Write `TODO` if unknown.
The E-learning answers (Q1 to Q14) and the PDF (Q15) are written from this file. Screenshots: save as
`evidence/figNN-name.png`, number them, and note them here. Never show keys or recovery phrases.

## Facts used in many answers
- DApp name and one-sentence description (use identically in every answer): DiplomaTrust - consent-based verification of Rwandan diplomas for foreign credential evaluators
- DApp name: DiplomaTrust. Description: consent-based verification of Rwandan diplomas for foreign credential evaluators.
- OS / Node / npm/pnpm: macOS | Node v22.20.0 | npm 11.7.0 | pnpm 10.29.3 (pinned by `packageManager`)
- Editor(s) and AI tools used, and for what: VS Code; Copilot SDK in VS Code assisted with repository setup, contract implementation and tests.
- Versions (`pnpm list --depth=0`): hardhat 3.25.0 | solidity compiler 0.8.30 | openzeppelin 5.6.1 | ethers 6.18.0 | next 16.5.3 | typescript 5.9.3 | mocha 12.0.3 | chai 6.3.0 | jest 30.5.2
- Network: Sepolia (`11155111`, `0xaa36a7`). RPC provider: Alchemy. Successful `eth_chainId` test confirmed the configured endpoint. Etherscan API key: configured locally; never committed.
- Sepolia accounts (public addresses only):

| Role | Address |
|---|---|
| Admin/deployer | `0x334C070Be7275430c93DE5cC9Af4383135B3385f` |
| Officer | `0xd01F5b18c4f9E9A7D476bD5b5707c34E5A45c247` |
| Approver | `0x409d04285D253533ae3C73221BFe991F3023255C` |
| Verifier | `0xAFF6686531E921f5E750D1674fB90D95d76b46Fd` |
| Holder | `0xdBa9954b6379Ccd5690f453957750922aA98e94B` |
- Contract address(es): TODO. Deployment tx hash: TODO. Block: TODO. Gas used: TODO.
- Local deployment: address `0x5FbDB2315678afecb367f032d93F642f64180aa3`. Local deployment transaction: `0x6919e04c495f126890c3338679e4072becf4ef6479cd6ac825b919c6008a0c2d`.
- Sepolia deployer balance: `0.126431364233984987` ETH. RPC `eth_chainId` confirmed chain `11155111` (`0xaa36a7`).
- GitHub repo URL (public): https://github.com/Musigwa/DiplomaTrust. Opens without login in a private window: [ ]
- Initial commit: `460f717` (`docs: Add project memory kit and implementation plan:`).

## Q1 Problem and justification (5)  [source: SPEC.md section 1, DECISIONS D-001..D-006]
- [ ] DApp name + one sentence  [ ] real problem, who suffers, where observed  [ ] distrusting parties and why a central DB is not enough
- [ ] on-chain vs off-chain and why  [ ] network and why

## Q2 Requirements (5)  [source: SPEC.md 2 and 3]
- [ ] each role with exact allowed/forbidden functions  [ ] 4+ user stories with acceptance criteria and HOW each was checked
- [ ] 2+ non-functional requirements and how they are met  [ ] MVP vs left out  [ ] any requirement changed and why: TODO

## Q3 Architecture (5)
- [ ] every layer with real tech and version  [ ] 4+ alternatives considered and why rejected (see DECISIONS)
- [ ] end-to-end flow of main action with real function names  [ ] how layers communicate (ABI, JSON-RPC, events)
- [ ] diagram file: TODO (also in PDF)

## Q4 Environment (5)
- [ ] OS, Node, package manager, editor, framework, solc  [ ] folder structure + key config files and settings changed
- [ ] local/test networks, RPC, wallet, test accounts, HOW test funds were obtained: TODO
- [ ] libraries + versions  [ ] how keys are kept out of code and git
- [ ] one real setup problem: TypeScript 7 build error `Option 'baseUrl' has been removed` and Hardhat error HH8 for an undefined Sepolia RPC URL / fixed by TypeScript 5.9.3, relative alias paths and an empty local RPC fallback

## Q5 Contract design (10)  [source: contracts/, SPEC.md 5]
- Contract: `DiplomaTrust` in `contracts/DiplomaTrust.sol`; responsibilities include issuer/verifier role registration and credential/request state storage.
- Skeleton state: `Status`, `RequestStatus`, `Credential`, `VerificationRequest`, role constants, public mappings and `nextRequestId`.
- Lifecycle functions are implemented, role registration and public getters are present, and every state change emits an event or reverts explicitly.
- [ ] each contract and its single responsibility  [ ] real state variables, structs, enums, mappings, arrays: names, types, why
- [ ] roles and how stored  [ ] every public/external function: params, who may call, events, revert conditions
- [ ] events and custom errors  [ ] lifecycle and which functions move states  [ ] what is kept off-chain and gas benefit

## Q6 Contract logic (10)
- [ ] 3 key functions: exact signature, step by step, modifiers/requires and why, state changed, events, one edge case
- Implemented lifecycle functions: `proposeCredential`, `approveCredential`, `revokeCredential`, `requestVerification` and `respondToRequest`.
- S3 validation: `pnpm compile` completed successfully; no Solidity source warnings were emitted.
- [ ] which parts reuse OpenZeppelin vs written by me  [ ] ONE real logic bug: symptom TODO / cause TODO / fix TODO
- [ ] AI: which parts generated, by which tool, how I checked and understood them: TODO

## Q7 Compile, deploy, verify (5)
- [ ] compiler version, optimizer settings, warnings fixed  [ ] deploy tool/script, network, deployer address, constructor args
- [ ] contract address, deploy tx hash, block, gas  [ ] Etherscan verification: command/steps and result
- [ ] how the frontend gets address + ABI  [ ] one real deploy/verify failure: message TODO / fix TODO

## Q8 Frontend and UI (10)
- [ ] framework + version, styling, folder structure  [ ] 4+ real pages/components: what each shows, role, contract function called
- [ ] UI per role  [ ] loading / empty / error / wallet-not-connected handling  [ ] form validation and where in code
- [ ] how blockchain proof is shown (tx hash, explorer link, address)  [ ] design for non-blockchain users + mobile layout
- [ ] one UI problem solved: TODO

## Q9 Backend and data (5)
- [ ] No backend: explain precisely how off-chain data is handled (events, hashing in the browser, files stay with the user) and WHY a backend was not needed
- [ ] auth/protection of personal data  [ ] one data-consistency problem and solution: TODO

## Q10 Web3 integration (10)
- [ ] library + version, wallet(s)  [ ] real function/hook that connects the wallet and requests accounts
- [ ] network detection and switch prompt  [ ] where ABI/address are stored and loaded
- [ ] real function names for a read, a write, and an event listener, and the contract function each calls
- [ ] pending / confirmed / failed / user-rejected states  [ ] reaction to account or network change  [ ] one real wallet/integration error: message TODO / fix TODO

## Q11 Transactions and demo (10)
Two roles minimum. Record EVERY real transaction (at least 5, plus 1 failed):
| # | Role + address | UI action | Function + inputs | Tx hash | Block | Status | Gas | What the UI and explorer showed |
|---|---|---|---|---|---|---|---|---|
| 1 | | | | | | | | |
| 2 | | | | | | | | |
| 3 | | | | | | | | |
| 4 | | | | | | | | |
| 5 | | | | | | | | |
| F | (failed/reverted) | | | | | | | revert reason: TODO, why: TODO, how UI responded: TODO |
- [ ] list of what a verifier should click, in order, to see the main function live

## Q12 Testing and debugging (10)
- [ ] framework + tools, command run: TODO  [ ] 8+ real tests: name | what it checks | input | expected | actual
- S4 result: `pnpm test:contracts` passed 21 tests with 100% line and 100% statement coverage. Mocha tests cover admin setup, issue, revoke, request, consent/rejection, and negative role/lifecycle cases.
- Full `pnpm test` result: lint passed, Next build passed, one Jest web test passed, and 21 Hardhat/Mocha contract tests passed with 100% contract line and statement coverage.
- [ ] which are negative tests and roles covered  [ ] overall result (passing count, coverage): TODO
- [ ] how frontend and wallet were tested  [ ] TWO real bugs: symptom / cause / debugging technique / fix / proof of fix
- [ ] what was NOT tested and the risk

## Q13 Security (5)
- [ ] 4+ risks relevant to MY code, each with the function/modifier/library/setting that mitigates it, and how I checked it (test, Slither, checklist) and the result
- [ ] what personal data I kept off-chain and why  [ ] remaining weaknesses + what I would do  [ ] 2 biggest implementation challenges and how solved

## Q14 Evaluation and originality (5)
- [ ] requirements from Q2: fully met / partly / not met  [ ] what does not work yet; limits
- [ ] what makes it original vs a tutorial (my real case: unauthenticated consent form; consent-based verification request; two-person issuing)
- [ ] what I wrote myself / from libraries / templates / AI tools (name each tool)  [ ] how I checked AI code  [ ] improvements with more time
- [ ] honest declaration (own work, assistance acknowledged, can explain and modify code live)

## Q15 PDF report (max 5 MB, ONE PDF) (5)
Sections: 1 title+problem | 2 justification+architecture diagram | 3 technologies+versions | 4 contract design+code excerpts |
5 frontend/backend/Web3 integration | 6 labelled screenshots (figure number + caption) | 7 wallet connectivity, deployment
(address + explorer page), 5+ tx hashes | 8 testing + challenges | 9 conclusion + signed originality declaration (acknowledging AI tools).
Also: a clearly labelled page with the GitHub URL. Compress images. Must match answers 1 to 14.
Figures captured: TODO list

## Q16 GitHub link
- [ ] public, individual, README with setup and run steps  [ ] several meaningful commits following the stages  [ ] no secrets in history
- [ ] same URL in the PDF  [ ] opens in a private window

## AI assistance log (feeds Q6, Q14)
| Date | Tool | What it generated or helped with | How I checked and understood it |
|---|---|---|---|
| 2026-12-26 | Copilot SDK in VS Code | Project memory-kit review and commit/phase-plan formatting | Owner confirmed the commit format and repository requirements |
