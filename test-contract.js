const hre = require("hardhat");
require("dotenv").config();

async function main() {
  const contractAddress = "0xbc9bb1e472c072b085415481d83f11bbcc629915";

  console.log("Testing deployed contract at:", contractAddress);

  const CertificationNFT = await hre.ethers.getContractFactory("CertificationNFT");
  const contract = CertificationNFT.attach(contractAddress);

  // Read public data from the contract
  const name = await contract.name();
  const symbol = await contract.symbol();
  const owner = await contract.owner();
  const totalCerts = await contract.totalCertifications();

  console.log("\n✅ Contract Details:");
  console.log("Name:", name);
  console.log("Symbol:", symbol);
  console.log("Owner:", owner);
  console.log("Total Certifications:", totalCerts.toString());

  const [deployer] = await hre.ethers.getSigners();
  console.log("\nYour wallet:", deployer.address);
  console.log("Owner matches your wallet:", owner.toLowerCase() === deployer.address.toLowerCase() ? "✅ YES" : "❌ NO");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
