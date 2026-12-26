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
        bytes32 docHash,
        address holder
    ) external onlyRole(ISSUER_OFFICER_ROLE) {
        if (docHash == bytes32(0)) {
            revert UnknownCredential();
        }
        if (credentials[docHash].status != Status.None) {
            revert AlreadyExists();
        }

        bytes32 institutionId = institutionOf[msg.sender];
        if (institutionId == bytes32(0)) {
            revert UnknownCredential();
        }

        credentials[docHash] = Credential({
            holder: holder,
            institutionId: institutionId,
            proposer: msg.sender,
            status: Status.Proposed,
            proposedAt: uint64(block.timestamp),
            issuedAt: 0,
            revokedAt: 0,
            revokeReason: bytes32(0)
        });

        emit CredentialProposed(docHash, holder, msg.sender);
    }

    /// @notice Approves a credential proposed by another issuer.
    function approveCredential(
        bytes32 docHash
    ) external onlyRole(ISSUER_APPROVER_ROLE) {
        Credential storage credential = credentials[docHash];
        if (credential.status == Status.None) {
            revert UnknownCredential();
        }
        if (credential.status != Status.Proposed) {
            revert WrongStatus();
        }
        if (credential.proposer == msg.sender) {
            revert SelfApprovalNotAllowed();
        }
        if (institutionOf[msg.sender] != credential.institutionId) {
            revert WrongStatus();
        }

        credential.status = Status.Issued;
        credential.issuedAt = uint64(block.timestamp);

        emit CredentialIssued(docHash, msg.sender);
    }

    /// @notice Revokes an issued credential.
    function revokeCredential(
        bytes32 docHash,
        bytes32 reason
    ) external onlyRole(ISSUER_APPROVER_ROLE) {
        Credential storage credential = credentials[docHash];
        if (credential.status == Status.None) {
            revert UnknownCredential();
        }
        if (credential.status != Status.Issued) {
            revert WrongStatus();
        }
        if (institutionOf[msg.sender] != credential.institutionId) {
            revert WrongStatus();
        }

        credential.status = Status.Revoked;
        credential.revokedAt = uint64(block.timestamp);
        credential.revokeReason = reason;

        emit CredentialRevoked(docHash, reason);
    }

    /// @notice Creates a verification request for a credential.
    function requestVerification(
        bytes32 docHash
    ) external onlyRole(VERIFIER_ROLE) returns (uint256 requestId) {
        Credential storage credential = credentials[docHash];
        if (credential.status == Status.None) {
            revert UnknownCredential();
        }
        if (credential.status != Status.Issued) {
            revert WrongStatus();
        }

        requestId = nextRequestId++;
        requests[requestId] = VerificationRequest({
            docHash: docHash,
            verifier: msg.sender,
            status: RequestStatus.Pending,
            requestedAt: uint64(block.timestamp),
            decidedAt: 0
        });

        emit VerificationRequested(requestId, docHash, msg.sender);
    }

    /// @notice Records holder consent or rejection for a request.
    function respondToRequest(uint256 requestId, bool consent) external {
        VerificationRequest storage verificationRequest = requests[requestId];
        if (verificationRequest.status == RequestStatus.None) {
            revert UnknownRequest();
        }
        if (verificationRequest.status != RequestStatus.Pending) {
            revert AlreadyDecided();
        }

        Credential storage credential = credentials[verificationRequest.docHash];
        if (credential.holder != msg.sender) {
            revert NotHolder();
        }

        verificationRequest.status = consent
            ? RequestStatus.Consented
            : RequestStatus.Rejected;
        verificationRequest.decidedAt = uint64(block.timestamp);

        if (consent) {
            emit ConsentGiven(requestId, msg.sender);
        } else {
            emit ConsentRejected(requestId, msg.sender);
        }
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
