import { network } from "hardhat";

const { ethers } = await network.create();

const DiplomaTrust = await ethers.getContractFactory("DiplomaTrust");
const diplomaTrust = await DiplomaTrust.deploy();
await diplomaTrust.waitForDeployment();

const address = await diplomaTrust.getAddress();
const deployment = diplomaTrust.deploymentTransaction();

console.log("DiplomaTrust deployed to:", address);
if (deployment) {
  console.log("Deployment transaction:", deployment.hash);
}
