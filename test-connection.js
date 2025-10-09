const hre = require("hardhat");

async function main() {
  console.log("Testing Polygon connection...");

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deployer address:", deployer.address);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Balance:", hre.ethers.formatEther(balance), "POL");

  const blockNumber = await hre.ethers.provider.getBlockNumber();
  console.log("Current block:", blockNumber);

  const feeData = await hre.ethers.provider.getFeeData();
  console.log("Gas price:", hre.ethers.formatUnits(feeData.gasPrice, "gwei"), "gwei");

  console.log("\nConnection test successful!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
