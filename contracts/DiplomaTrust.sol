// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";

/// @title DiplomaTrust
/// @notice Stores credential lifecycle and consented verification requests.
contract DiplomaTrust is AccessControl {
    bytes32 public constant ISSUER_OFFICER_ROLE =
        keccak256("ISSUER_OFFICER_ROLE");
    bytes32 public constant ISSUER_APPROVER_ROLE =
        keccak256("ISSUER_APPROVER_ROLE");
    bytes32 public constant VERIFIER_ROLE = keccak256("VERIFIER_ROLE");

    enum Status {
        None,
        Proposed,
        Issued,
        Revoked
    }

    enum RequestStatus {
        None,
        Pending,
        Consented,
        Rejected
    }

    struct Credential {
        address holder;
        bytes32 institutionId;
        address proposer;
        Status status;
        uint64 proposedAt;
        uint64 issuedAt;
        uint64 revokedAt;
        bytes32 revokeReason;
    }

    struct VerificationRequest {
        bytes32 docHash;
        address verifier;
        RequestStatus status;
        uint64 requestedAt;
        uint64 decidedAt;
    }

    mapping(bytes32 => Credential) public credentials;
    mapping(uint256 => VerificationRequest) public requests;
    mapping(address => bytes32) public institutionOf;
    uint256 public nextRequestId;

    error AlreadyExists();
    error UnknownCredential();
    error WrongStatus();
    error SelfApprovalNotAllowed();
    error NotHolder();
    error UnknownRequest();
    error AlreadyDecided();
    error NotImplemented();

    event StaffAdded(
        address indexed staff,
        bytes32 indexed institutionId,
        bool isApprover
    );
    event VerifierAdded(address indexed verifier);
    event CredentialProposed(
        bytes32 indexed docHash,
        address indexed holder,
        address indexed proposer
    );
    event CredentialIssued(bytes32 indexed docHash, address indexed approver);
    event CredentialRevoked(bytes32 indexed docHash, bytes32 indexed reason);
    event VerificationRequested(
        uint256 indexed requestId,
        bytes32 indexed docHash,
        address indexed verifier
    );
    event ConsentGiven(uint256 indexed requestId, address indexed holder);
    event ConsentRejected(uint256 indexed requestId, address indexed holder);

    /// @notice Sets the deployer as the platform administrator.
    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
    }

    /// @notice Registers an issuer officer or approver for an institution.
    /// @param staff Address to receive issuer permissions.
    /// @param institutionId Institution identifier.
    /// @param isApprover Whether the staff member also receives approver permission.
    function addIssuerStaff(
        address staff,
        bytes32 institutionId,
        bool isApprover
    ) external onlyRole(DEFAULT_ADMIN_ROLE) {
        institutionOf[staff] = institutionId;
        _grantRole(ISSUER_OFFICER_ROLE, staff);

        if (isApprover) {
            _grantRole(ISSUER_APPROVER_ROLE, staff);
        }

        emit StaffAdded(staff, institutionId, isApprover);
    }

    /// @notice Registers an evaluator that may request verification.
    /// @param verifier Address to receive verifier permission.
    function addVerifier(
        address verifier
    ) external onlyRole(DEFAULT_ADMIN_ROLE) {
        _grantRole(VERIFIER_ROLE, verifier);
        emit VerifierAdded(verifier);
    }

    /// @notice Proposes a credential for two-person approval.
    function proposeCredential(
        bytes32,
        address
    ) external view onlyRole(ISSUER_OFFICER_ROLE) {
        revert NotImplemented();
    }

    /// @notice Approves a credential proposed by another issuer.
    function approveCredential(
        bytes32
    ) external view onlyRole(ISSUER_APPROVER_ROLE) {
        revert NotImplemented();
    }

    /// @notice Revokes an issued credential.
    function revokeCredential(
        bytes32,
        bytes32
    ) external view onlyRole(ISSUER_APPROVER_ROLE) {
        revert NotImplemented();
    }

    /// @notice Creates a verification request for a credential.
    function requestVerification(
        bytes32
    ) external view onlyRole(VERIFIER_ROLE) returns (uint256) {
        revert NotImplemented();
    }

    /// @notice Records holder consent or rejection for a request.
    function respondToRequest(uint256, bool) external pure {
        revert NotImplemented();
    }

    /// @notice Returns the public status of a credential.
    function getCredentialStatus(
        bytes32 docHash
    ) external view returns (Status) {
        return credentials[docHash].status;
    }

    /// @notice Returns a verification request.
    function getRequest(
        uint256 requestId
    ) external view returns (VerificationRequest memory) {
        return requests[requestId];
    }
}
