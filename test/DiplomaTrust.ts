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
});
