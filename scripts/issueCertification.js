const hre = require("hardhat");
const fs = require("fs");

/**
 * Helper script to issue certifications
 * Usage: npx hardhat run scripts/issueCertification.js --network amoy
 */

async function main() {
  // Load deployment info
  const deploymentInfo = JSON.parse(fs.readFileSync('deployment.json', 'utf8'));
  const contractAddress = deploymentInfo.contractAddress;

  console.log(`Issuing certification from contract: ${contractAddress}\n`);

  // Get contract instance
  const CertificationNFT = await hre.ethers.getContractFactory("CertificationNFT");
  const certNFT = CertificationNFT.attach(contractAddress);

  // Configuration - EDIT THESE VALUES
  const recipientAddress = "0x0842A97C52009b72a61CEF3666194f1f5D4244B1"; // Replace with actual recipient
  const courseName = "Blockchain Development Bootcamp";
  const recipientName = "Jane Doe";
  const achievementLevel = "Advanced";

  // For now, use a placeholder URI - in production, upload metadata to IPFS
  const tokenURI = "ipfs://QmExample123/metadata.json"; // Replace with actual IPFS URI

  console.log("Issuing certification with details:");
  console.log(`Recipient: ${recipientAddress}`);
  console.log(`Course: ${courseName}`);
  console.log(`Name: ${recipientName}`);
  console.log(`Level: ${achievementLevel}`);
  console.log(`Token URI: ${tokenURI}\n`);

  // Issue certification
  const tx = await certNFT.issueCertification(
    recipientAddress,
    courseName,
    recipientName,
    achievementLevel,
    tokenURI
  );

  console.log(`Transaction sent: ${tx.hash}`);
  console.log("Waiting for confirmation...\n");

  const receipt = await tx.wait();
  console.log(`✅ Certification issued successfully!`);
  console.log(`Gas used: ${receipt.gasUsed.toString()}`);

  // Get token ID from event
  const event = receipt.logs.find(log => {
    try {
      return certNFT.interface.parseLog(log).name === 'CertificationIssued';
    } catch (e) {
      return false;
    }
  });

  if (event) {
    const parsedEvent = certNFT.interface.parseLog(event);
    const tokenId = parsedEvent.args.tokenId;
    console.log(`Token ID: ${tokenId}`);
    console.log(`\nView on Polygonscan:`);
    console.log(`https://amoy.polygonscan.com/tx/${tx.hash}`);
  }

  // Verify the certification
  const hasCert = await certNFT.verifyCertification(recipientAddress, courseName);
  console.log(`\nVerification: ${hasCert ? '✅ Confirmed' : '❌ Not found'}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
