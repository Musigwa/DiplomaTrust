import { network } from "hardhat";
import { expect } from "chai";
import { ethers } from "ethers";

describe("DiplomaTrust", function () {
  async function deployFixture() {
    const { ethers: ethersConnection } = await network.create();
    const [admin, officer, approver, verifier, holder, outsider] =
      await ethersConnection.getSigners();

    const Factory =
      await ethersConnection.getContractFactory("DiplomaTrust");
    const contract = await Factory.deploy();
    await contract.waitForDeployment();

    const institutionId = ethers.id("RW-COLLEGE-001");
    await contract
      .connect(admin)
      .addIssuerStaff(await officer.getAddress(), institutionId, true);
    await contract
      .connect(admin)
      .addIssuerStaff(await approver.getAddress(), institutionId, true);
    await contract.connect(admin).addVerifier(await verifier.getAddress());

    const docHash = ethers.id("salted-diploma-document");
    return {
      contract,
      admin,
      officer,
      approver,
      verifier,
      holder,
      outsider,
      institutionId,
      docHash,
    };
  }

  it("deploys and grants the deployer admin role", async function () {
    const { contract, admin } = await deployFixture();
    expect(
      await contract.hasRole(
        await contract.DEFAULT_ADMIN_ROLE(),
        await admin.getAddress(),
      ),
    ).to.equal(true);
  });

  it("issues a credential through proposal and approval", async function () {
    const { contract, officer, approver, holder, docHash } =
      await deployFixture();
    await contract
      .connect(officer)
      .proposeCredential(docHash, await holder.getAddress());
    await contract.connect(approver).approveCredential(docHash);
    expect(await contract.getCredentialStatus(docHash)).to.equal(2n);
  });

  it("rejects approval by the original proposer", async function () {
    const { contract, officer, holder, docHash } = await deployFixture();
    await contract
      .connect(officer)
      .proposeCredential(docHash, await holder.getAddress());
    await expect(contract.connect(officer).approveCredential(docHash))
      .to.be.revertedWithCustomError(contract, "SelfApprovalNotAllowed");
  });

  it("rejects proposals from addresses without the officer role", async function () {
    const { contract, outsider, holder, docHash } = await deployFixture();
    await expect(
      contract
        .connect(outsider)
        .proposeCredential(docHash, await holder.getAddress()),
    ).to.be.revertedWithCustomError(
      contract,
      "AccessControlUnauthorizedAccount",
    );
  });

  it("rejects approval from an address without the approver role", async function () {
    const { contract, officer, outsider, holder, docHash } =
      await deployFixture();
    await contract
      .connect(officer)
      .proposeCredential(docHash, await holder.getAddress());
    await expect(contract.connect(outsider).approveCredential(docHash))
      .to.be.revertedWithCustomError(
        contract,
        "AccessControlUnauthorizedAccount",
      );
  });

  it("revokes an issued credential", async function () {
    const { contract, officer, approver, holder, docHash } =
      await deployFixture();
    await contract
      .connect(officer)
      .proposeCredential(docHash, await holder.getAddress());
    await contract.connect(approver).approveCredential(docHash);
    await contract
      .connect(approver)
      .revokeCredential(docHash, ethers.id("FRAUD_CHECK"));
    expect(await contract.getCredentialStatus(docHash)).to.equal(3n);
  });

  it("rejects a second revoke", async function () {
    const { contract, officer, approver, holder, docHash } =
      await deployFixture();
    await contract
      .connect(officer)
      .proposeCredential(docHash, await holder.getAddress());
    await contract.connect(approver).approveCredential(docHash);
    await contract
      .connect(approver)
      .revokeCredential(docHash, ethers.id("FRAUD_CHECK"));
    await expect(
      contract
        .connect(approver)
        .revokeCredential(docHash, ethers.id("SECOND_REVOKE")),
    ).to.be.revertedWithCustomError(contract, "WrongStatus");
  });

  it("rejects verification requests from unregistered verifiers", async function () {
    const { contract, officer, approver, outsider, holder, docHash } =
      await deployFixture();
    await contract
      .connect(officer)
      .proposeCredential(docHash, await holder.getAddress());
    await contract.connect(approver).approveCredential(docHash);
    await expect(contract.connect(outsider).requestVerification(docHash))
      .to.be.revertedWithCustomError(
        contract,
        "AccessControlUnauthorizedAccount",
      );
  });

  it("creates a pending verification request", async function () {
    const { contract, officer, approver, verifier, holder, docHash } =
      await deployFixture();
    await contract
      .connect(officer)
      .proposeCredential(docHash, await holder.getAddress());
    await contract.connect(approver).approveCredential(docHash);
    await contract.connect(verifier).requestVerification(docHash);
    const request = await contract.getRequest(0n);
    expect(request.docHash).to.equal(docHash);
    expect(request.verifier).to.equal(await verifier.getAddress());
    expect(request.status).to.equal(1n);
  });

  it("rejects consent responses from non-holders", async function () {
    const { contract, officer, approver, verifier, holder, outsider, docHash } =
      await deployFixture();
    await contract
      .connect(officer)
      .proposeCredential(docHash, await holder.getAddress());
    await contract.connect(approver).approveCredential(docHash);
    await contract.connect(verifier).requestVerification(docHash);
    await expect(contract.connect(outsider).respondToRequest(0n, true))
      .to.be.revertedWithCustomError(contract, "NotHolder");
  });

  it("records consent once and rejects a second decision", async function () {
    const { contract, officer, approver, verifier, holder, docHash } =
      await deployFixture();
    await contract
      .connect(officer)
      .proposeCredential(docHash, await holder.getAddress());
    await contract.connect(approver).approveCredential(docHash);
    await contract.connect(verifier).requestVerification(docHash);
    await contract.connect(holder).respondToRequest(0n, true);
    expect((await contract.getRequest(0n)).status).to.equal(2n);
    await expect(contract.connect(holder).respondToRequest(0n, false))
      .to.be.revertedWithCustomError(contract, "AlreadyDecided");
  });

  it("records rejection and returns None for unknown hashes", async function () {
    const { contract, officer, approver, verifier, holder, docHash } =
      await deployFixture();
    await contract
      .connect(officer)
      .proposeCredential(docHash, await holder.getAddress());
    await contract.connect(approver).approveCredential(docHash);
    await contract.connect(verifier).requestVerification(docHash);
    await contract.connect(holder).respondToRequest(0n, false);
    expect((await contract.getRequest(0n)).status).to.equal(3n);
    expect(await contract.getCredentialStatus(ethers.id("unknown"))).to.equal(
      0n,
    );
  });

  it("rejects duplicate credential proposals", async function () {
    const { contract, officer, holder, docHash } = await deployFixture();
    await contract
      .connect(officer)
      .proposeCredential(docHash, await holder.getAddress());
    await expect(
      contract
        .connect(officer)
        .proposeCredential(docHash, await holder.getAddress()),
    ).to.be.revertedWithCustomError(contract, "AlreadyExists");
  });

  it("rejects zero credential hashes", async function () {
    const { contract, officer, holder } = await deployFixture();
    await expect(
      contract
        .connect(officer)
        .proposeCredential(ethers.ZeroHash, await holder.getAddress()),
    ).to.be.revertedWithCustomError(contract, "UnknownCredential");
  });

  it("rejects proposal from an officer without an institution", async function () {
    const { contract, admin, outsider, holder, docHash } =
      await deployFixture();
    await contract
      .connect(admin)
      .grantRole(await contract.ISSUER_OFFICER_ROLE(), await outsider.getAddress());
    await expect(
      contract
        .connect(outsider)
        .proposeCredential(docHash, await holder.getAddress()),
    ).to.be.revertedWithCustomError(contract, "UnknownCredential");
  });

  it("rejects approval of unknown credentials", async function () {
    const { contract, approver, docHash } = await deployFixture();
    await expect(contract.connect(approver).approveCredential(docHash))
      .to.be.revertedWithCustomError(contract, "UnknownCredential");
  });

  it("rejects approval after the credential has been issued", async function () {
    const { contract, officer, approver, holder, docHash } =
      await deployFixture();
    await contract
      .connect(officer)
      .proposeCredential(docHash, await holder.getAddress());
    await contract.connect(approver).approveCredential(docHash);
    await expect(contract.connect(approver).approveCredential(docHash))
      .to.be.revertedWithCustomError(contract, "WrongStatus");
  });

  it("rejects approval from another institution", async function () {
    const { contract, admin, officer, outsider, holder, docHash } =
      await deployFixture();
    await contract
      .connect(admin)
      .addIssuerStaff(
        await outsider.getAddress(),
        ethers.id("RW-COLLEGE-002"),
        true,
      );
    await contract
      .connect(officer)
      .proposeCredential(docHash, await holder.getAddress());
    await expect(contract.connect(outsider).approveCredential(docHash))
      .to.be.revertedWithCustomError(contract, "WrongStatus");
  });

  it("rejects revoke for unknown, proposed and cross-institution credentials", async function () {
    const { contract, admin, officer, approver, outsider, holder, docHash } =
      await deployFixture();
    await expect(
      contract
        .connect(approver)
        .revokeCredential(docHash, ethers.id("UNKNOWN")),
    ).to.be.revertedWithCustomError(contract, "UnknownCredential");

    await contract
      .connect(officer)
      .proposeCredential(docHash, await holder.getAddress());
    await expect(
      contract
        .connect(approver)
        .revokeCredential(docHash, ethers.id("PROPOSED")),
    ).to.be.revertedWithCustomError(contract, "WrongStatus");

    await contract.connect(approver).approveCredential(docHash);
    await contract
      .connect(admin)
      .addIssuerStaff(
        await outsider.getAddress(),
        ethers.id("RW-COLLEGE-002"),
        true,
      );
    await expect(
      contract
        .connect(outsider)
        .revokeCredential(docHash, ethers.id("OTHER_INSTITUTION")),
    ).to.be.revertedWithCustomError(contract, "WrongStatus");
  });

  it("rejects verification requests for unknown and non-issued credentials", async function () {
    const { contract, officer, holder, verifier, docHash } =
      await deployFixture();
    await expect(contract.connect(verifier).requestVerification(docHash))
      .to.be.revertedWithCustomError(contract, "UnknownCredential");

    await contract
      .connect(officer)
      .proposeCredential(docHash, await holder.getAddress());
    await expect(contract.connect(verifier).requestVerification(docHash))
      .to.be.revertedWithCustomError(contract, "WrongStatus");
  });

  it("rejects responses to unknown requests", async function () {
    const { contract, holder } = await deployFixture();
    await expect(contract.connect(holder).respondToRequest(999n, true))
      .to.be.revertedWithCustomError(contract, "UnknownRequest");
  });
});
