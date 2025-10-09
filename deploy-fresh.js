const hre = require("hardhat");
require("dotenv").config();

async function checkBalance(address, chainId, apiKey) {
  const response = await fetch(`https://api.etherscan.io/v2/api?chainid=${chainId}&module=account&action=balance&address=${address}&tag=latest&apikey=${apiKey}`);
  const data = await response.json();
  return data;
}

async function main() {
  console.log("Starting deployment...");

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with:", deployer.address);

  // Check balance on Polygon (chainId: 137)
  console.log("\nChecking balance on Polygon mainnet...");
  const balanceData = await checkBalance(deployer.address, 137, process.env.POLYGONSCAN_API_KEY);

  if (balanceData.status === "1") {
    const balanceInEth = hre.ethers.formatEther(balanceData.result);
    console.log(`Balance: ${balanceInEth} POL`);

    if (parseFloat(balanceInEth) < 0.01) {
      console.warn("⚠️  Warning: Balance is low. You may need more POL for deployment.");
    }
  } else {
    console.log("Could not fetch balance, continuing anyway...");
  }

  const CertificationNFT = await hre.ethers.getContractFactory("CertificationNFT");

  console.log("\nSending transaction...");
  const certNFT = await CertificationNFT.deploy();

  const txHash = certNFT.deploymentTransaction().hash;
  console.log("Transaction hash:", txHash);
  console.log("Track at: https://polygonscan.com/tx/" + txHash);

  console.log("\nWaiting for confirmation...");

  await certNFT.waitForDeployment();

  const address = await certNFT.getAddress();
  console.log("\n✅ Deployed to:", address);
  console.log("View at: https://polygonscan.com/address/" + address);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
