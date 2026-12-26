# SPEC: DiplomaTrust (working name)

Source of truth for the design. Change it only together with an entry in DECISIONS.md.

## 1. Problem (Exam Q1)
A graduate applies to a foreign credential evaluator. The evaluator needs the issuing college to confirm the
diploma. In the owner's real case the college could not authenticate who was asking or whether the graduate
had agreed (the consent form was printed and signed by the graduate himself), the evaluator would not contact
the college, and the owner paid an extra fee to a verification partner to get an answer. The graduate carries
the cost and the delay but controls neither side.
- Who suffers: graduates (cost, delay), and indirectly colleges and evaluators (manual work, fraud risk).
- Parties who do not fully trust each other's records or requests: graduate, issuing college, evaluator.
- Why a plain central database run by one party is not enough: the party that would run it (college or
  evaluator) is one of the interested parties, and neither can authenticate the other's requests today.
  A shared, neutral record of issued credentials, verifier identities and signed consent removes the need to
  trust one operator's word. (Honest limit: a regulator-run database could also work. See DECISIONS D-001.)
- On-chain: hash of each credential, its status, institution id, role grants, verification requests, consent.
- Off-chain: the diploma document and all personal data (names, grades). Hashes are salted.
- Network: Ethereum Sepolia testnet (free test funds, public explorer, wallet support).

## 2. Actors and roles (Q2, Q5)
| Role | Who | Can | Cannot |
|---|---|---|---|
| ADMIN (DEFAULT_ADMIN_ROLE) | Regulator / platform owner | add issuer staff and verifiers | issue or revoke credentials |
| ISSUER_OFFICER | College staff | propose a credential | approve own proposal |
| ISSUER_APPROVER | College registrar | approve a proposal, revoke a credential | approve a proposal they proposed |
| VERIFIER | Registered evaluator | request verification of a credential | grant consent |
| HOLDER | Graduate (wallet address in the credential) | consent to or reject a request about their credential | issue or revoke |
| Anyone | Public | read credential status by hash | any write |

## 3. Functional requirements as user stories (Q2)
- FR1 Issue with two-person control. As an officer I propose a credential hash for a graduate; as an approver I approve it.
  Accept: a proposal by A cannot be approved by A (reverts); after approval the status is Issued.
- FR2 Revoke. As an approver I revoke an issued credential with a reason code.
  Accept: only approvers; status becomes Revoked; event emitted; cannot revoke twice.
- FR3 Request verification. As a registered verifier I request verification of a credential hash.
  Accept: unregistered address reverts; request is Pending and logged with the verifier address.
- FR4 Consent. As the holder I accept or reject a pending request.
  Accept: only the holder of that credential; decision recorded once; event emitted.
- FR5 Check result. As a verifier I see credential status together with the consent state of my request.
  Accept: shows Issued/Revoked and Consented/Pending/Rejected, with transaction proof link.
- FR6 Anyone can check a status by hash (no wallet needed), after loading the document and computing its hash.
  Accept: the same document gives the same hash; any change gives a different hash.

Non-functional: NFR1 privacy: no personal data on-chain, salted hashes. NFR2 cost: no loops over unbounded
data; only needed writes. NFR3 usability: works on a phone, clear states for loading, error and wallet not connected.
MVP = FR1 to FR5. FR6 is part of the frontend. Out of scope: encryption of documents, multi-chain, a backend.

## 4. Architecture (Q3)
Layers: users, Next.js front end, wallet (MetaMask) and ethers v6, no backend, Solidity contract on Sepolia,
RPC provider. The diagram is in `docs/architecture.png` (to be added).
Main flow (propose, approve, request, consent, check): front end builds the transaction, MetaMask signs it,
the contract changes state and emits an event, the front end reads the event and updates the page.

## 5. Contract interface (Q5, Q6) (target design)
```
enum Status { None, Proposed, Issued, Revoked }
enum RequestStatus { None, Pending, Consented, Rejected }

struct Credential { address holder; bytes32 institutionId; address proposer; Status status;
                    uint64 proposedAt; uint64 issuedAt; uint64 revokedAt; bytes32 revokeReason; }
struct VerificationRequest { bytes32 docHash; address verifier; RequestStatus status;
                             uint64 requestedAt; uint64 decidedAt; }

mapping(bytes32 => Credential) credentials;          // key = salted document hash
mapping(uint256 => VerificationRequest) requests;
mapping(address => bytes32) institutionOf;           // staff address -> institution id
uint256 nextRequestId;

addIssuerStaff(address staff, bytes32 institutionId, bool isApprover)   onlyRole(DEFAULT_ADMIN_ROLE)
addVerifier(address verifier)                                           onlyRole(DEFAULT_ADMIN_ROLE)
proposeCredential(bytes32 docHash, address holder)                      onlyRole(ISSUER_OFFICER)
approveCredential(bytes32 docHash)                                      onlyRole(ISSUER_APPROVER)  // proposer != msg.sender
revokeCredential(bytes32 docHash, bytes32 reason)                       onlyRole(ISSUER_APPROVER)
requestVerification(bytes32 docHash) returns (uint256 id)               onlyRole(VERIFIER)
respondToRequest(uint256 id, bool consent)                              only holder of the credential
getCredentialStatus(bytes32 docHash) view returns (Status)              anyone
getRequest(uint256 id) view returns (VerificationRequest)               anyone

Events: StaffAdded, VerifierAdded, CredentialProposed, CredentialIssued, CredentialRevoked,
        VerificationRequested, ConsentGiven, ConsentRejected
Errors: AlreadyExists, UnknownCredential, WrongStatus, SelfApprovalNotAllowed, NotHolder, UnknownRequest, AlreadyDecided
Lifecycle: None -> Proposed -> Issued -> Revoked.   Request: None -> Pending -> Consented | Rejected.
```
Library reuse: OpenZeppelin AccessControl. Everything else written by the owner.

## 6. Data model off-chain
`docHash = keccak256(abi.encodePacked(salt, canonicalDocumentBytes))`. The college gives the graduate the document
and the salt; the front end recomputes the hash locally from the uploaded file. Names and grades never leave the browser.

## 7. Threat model (Q13) (starting list, tie each to real code and a real test)
1. Broken access control: a non-role address calls a restricted function. Mitigation: AccessControl modifiers, negative tests.
2. Insider issues a wrong record: two-person rule, revoke with reason code.
3. Forged or replayed request / wrong holder consent: only registered verifiers can request, only the credential holder can respond.
4. Information disclosure: salted hashes only, no names in events.
5. Key leakage: `.env` gitignored, throwaway accounts, no keys in the front end.
6. Malicious frontend/RPC or wrong network: front end checks chain id and asks to switch.

## 8. Test plan (Q12), at least 8 real tests including negatives
Issue happy path; self-approval reverts; non-officer cannot propose; non-approver cannot approve; revoke works;
double revoke reverts; unregistered verifier cannot request; only holder can respond; response only once;
status read for unknown hash is None.
