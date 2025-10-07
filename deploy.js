const hre = require("hardhat");
const fs = require("fs");

async function main() {
  console.log("Deploying CertificationNFT contract...");

  const CertificationNFT = await hre.ethers.getContractFactory("CertificationNFT");
  const certNFT = await CertificationNFT.deploy();

  await certNFT.waitForDeployment();

  const address = await certNFT.getAddress();
  console.log(`CertificationNFT deployed to: ${address}`);

  // Get deployer info
  const [deployer] = await hre.ethers.getSigners();
  console.log(`Deployed by: ${deployer.address}`);

  // Get contract info
  const name = await certNFT.name();
  const symbol = await certNFT.symbol();
  const totalCerts = await certNFT.totalCertifications();

  console.log(`\nContract Details:`);
  console.log(`Name: ${name}`);
  console.log(`Symbol: ${symbol}`);
  console.log(`Total Certifications: ${totalCerts}`);

  console.log("\nDeployment successful!");
  console.log("\nNext steps:");
  console.log("1. Save this contract address for your frontend");
  console.log("2. Issue certifications using the contract");
  console.log("3. Verify on Polygonscan (optional):");
  console.log(`   npx hardhat verify --network amoy ${address}`);
  console.log("\nView on Polygonscan:");
  console.log(`   https://amoy.polygonscan.com/address/${address}`);

  // Save deployment info
  const deploymentInfo = {
    contractAddress: address,
    contractName: name,
    contractSymbol: symbol,
    deployer: deployer.address,
    network: hre.network.name,
    timestamp: new Date().toISOString(),
    blockExplorer: `https://amoy.polygonscan.com/address/${address}`
  };

  fs.writeFileSync(
    'deployment.json',
    JSON.stringify(deploymentInfo, null, 2)
  );
  console.log("\nDeployment info saved to deployment.json");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });