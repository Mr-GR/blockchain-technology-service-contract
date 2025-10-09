// scripts/deployCertificationNFT.js
// Polygon Mainnet deployment (forced replacement, nonce 14)
// Usage: npx hardhat run --network polygon scripts/deployCertificationNFT.js

const hre = require("hardhat");
const fs = require("fs");

async function main() {
  console.log("=== CertificationNFT Deployment | Polygon Mainnet (nonce 14 override) ===");

  // --- Setup ---
  const [deployer] = await hre.ethers.getSigners();
  const network = await hre.ethers.provider.getNetwork();
  console.log("Deployer:", deployer.address);
  console.log("Network:", hre.network.name, "| chainId:", Number(network.chainId));

  // --- Balance check ---
  const balanceWei = await hre.ethers.provider.getBalance(deployer.address);
  const balance = Number(hre.ethers.formatEther(balanceWei));
  console.log("Wallet balance:", balance.toFixed(6), "POL");

  if (balance < 0.5) {
    console.error("⚠️  Insufficient POL balance. Please keep ≥0.5 POL to cover gas.");
    process.exit(1);
  }

  // --- Contract factory ---
  const CertificationNFT = await hre.ethers.getContractFactory("CertificationNFT");
  const bytecodeLen = (CertificationNFT.bytecode.length - 2) / 2;
  console.log("Bytecode size:", bytecodeLen, "bytes");

  // --- Manual gas setup (replaces stuck tx) ---
  const gwei = (n) => hre.ethers.parseUnits(String(n), "gwei");
  const base = gwei(15);             // current base
  const priority = gwei(80);         // MUCH higher to replace
  const maxFee = gwei(200);          // MUCH higher to replace stuck tx
  const gasLimit = 3_500_000;        // enough for ERC-721
  const nonce = 14;                  // from pending tx check

  console.log("\nGas plan:");
  console.log("  base≈", hre.ethers.formatUnits(base, "gwei"), "gwei");
  console.log("  priority=", hre.ethers.formatUnits(priority, "gwei"), "gwei");
  console.log("  maxFee=", hre.ethers.formatUnits(maxFee, "gwei"), "gwei");
  console.log("  gasLimit=", gasLimit.toLocaleString());
  console.log("  nonce=", nonce);

  const worstCase = Number(hre.ethers.formatEther(maxFee * BigInt(gasLimit)));
  if (balance < worstCase) {
    console.warn(`⚠️  You have ${balance.toFixed(3)} POL; tx may reserve up to ~${worstCase.toFixed(3)} POL.`);
  }

  // --- Deploy ---
  console.log("\n🚀  Sending deployment transaction (replaces nonce 14)...");
  const certNFT = await CertificationNFT.deploy({
    maxFeePerGas: maxFee,
    maxPriorityFeePerGas: priority,
    gasLimit,
    nonce,
  });

  const tx = certNFT.deploymentTransaction();
  console.log("Tx hash:", tx.hash);
  console.log(`View pending tx → https://polygonscan.com/tx/${tx.hash}`);

  await tx.wait(2);
  console.log("✅  Transaction confirmed on-chain.");

  await certNFT.waitForDeployment();
  const address = await certNFT.getAddress();
  console.log("\n✅ CertificationNFT deployed to:", address);
  console.log(`🔗 Explorer: https://polygonscan.com/address/${address}`);

  // --- Verify metadata ---
  try {
    const name = await certNFT.name();
    const symbol = await certNFT.symbol();
    console.log("Contract name:", name);
    console.log("Contract symbol:", symbol);
    if (certNFT.totalCertifications) {
      console.log(
        "Total certifications:",
        (await certNFT.totalCertifications()).toString()
      );
    }
  } catch (e) {
    console.log("⚠️  Metadata read skipped:", e?.message || e);
  }

  // --- Save deployment info ---
  const info = {
    network: hre.network.name,
    chainId: Number(network.chainId),
    contractAddress: address,
    txHash: tx.hash,
    deployer: deployer.address,
    gasUsedLimit: gasLimit,
    gasMaxFeeGwei: Number(hre.ethers.formatUnits(maxFee, "gwei")),
    gasPriorityGwei: Number(hre.ethers.formatUnits(priority, "gwei")),
    nonce,
    timestamp: new Date().toISOString(),
    explorer: `https://polygonscan.com/address/${address}`,
  };
  fs.writeFileSync("deployment.json", JSON.stringify(info, null, 2));
  console.log("\n📝  deployment.json written.");

  console.log("\nNext steps:");
  console.log(`  ➤ Verify: npx hardhat verify --network polygon ${address}`);
  console.log("  ➤ Add contract address to your frontend .env.");
}

main().catch((err) => {
  console.error("❌ Deployment failed:", err);
  process.exit(1);
});
