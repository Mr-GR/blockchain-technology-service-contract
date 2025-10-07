# Certification NFT - Soulbound Digital Credentials

A blockchain-based certification system using non-transferable (soulbound) NFTs for issuing verifiable credentials.

## 📖 Overview

The Certification NFT smart contract solves a critical problem in digital credentialing: **how to prove achievement ownership without the risk of fraud or transfer**. Traditional digital certificates can be copied, shared, or falsified. This smart contract creates permanent, verifiable, and non-transferable proof of achievement on the blockchain.

### The Idea Behind It

**Problem:** Educational institutions and organizations need a way to issue certificates that are:
- Impossible to forge or duplicate
- Permanently verifiable by anyone
- Owned exclusively by the recipient (cannot be sold or transferred)
- Stored independently of any centralized database

**Solution:** Soulbound NFTs on blockchain that:
- Are minted directly to the recipient's wallet address
- Cannot be transferred to another wallet (permanently bound to recipient)
- Store immutable achievement data on-chain
- Allow anyone to verify authenticity via blockchain explorer
- Maintain a permanent, tamper-proof record

### How It Works

1. **Certificate Issuance:** Institution (contract owner) calls `issueCertification()` with recipient details
2. **NFT Minting:** A unique ERC-721 NFT is created and sent to recipient's wallet
3. **Soulbound Lock:** The contract prevents any transfer after minting - it's permanently tied to that wallet
4. **On-Chain Storage:** Certificate details (course name, date, achievement level) stored immutably
5. **Public Verification:** Anyone can verify the certificate exists using the `verifyCertification()` function

### Real-World Use Cases

- **Universities:** Issue tamper-proof diplomas that graduates carry in their Web3 wallet forever
- **Bootcamps:** Award completion certificates that employers can instantly verify on-chain
- **Hackathons:** Issue participation/winner NFTs as permanent proof of achievement
- **Professional Certifications:** Create industry credentials that can't be forged or expired

## Features

**Soulbound NFTs** - Non-transferable certificates
**Verifiable Credentials** - On-chain proof of achievement
**Batch Issuance** - Issue certificates to multiple recipients
**Rich Metadata** - Store course details, dates, achievement levels
**Easy Verification** - Anyone can verify certificate ownership

## Smart Contract

**CertificationNFT.sol** - ERC-721 NFT with soulbound functionality

### Key Functions

- `issueCertification()` - Issue a single certificate
- `batchIssueCertifications()` - Issue multiple certificates at once
- `verifyCertification()` - Verify if someone holds a specific certificate
- `getCertifications()` - Get all certificates for an address
- `getCertificationDetails()` - Get full details of a certificate

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Create `.env` file:

```
PRIVATE_KEY=your_wallet_private_key
ALCHEMY_AMOY_URL=your_alchemy_rpc_url
POLYGONSCAN_API_KEY=your_polygonscan_key (optional)
```

### 3. Compile Contract

```bash
npx hardhat compile
```

### 4. Deploy to Polygon Amoy Testnet

```bash
npx hardhat run deploy.js --network amoy
```

This will:
- Deploy the CertificationNFT contract
- Save contract address to `deployment.json`
- Print the Polygonscan explorer link

## Usage

### Issue a Single Certification

Edit `scripts/issueCertification.js` with recipient details, then run:

```bash
npx hardhat run scripts/issueCertification.js --network amoy
```

### Issue Multiple Certifications

Use the `batchIssueCertifications()` function for graduating entire classes.

### Metadata & IPFS

For production:
1. Upload certificate image to IPFS
2. Create metadata JSON (see `metadata/example-metadata.json`)
3. Upload metadata to IPFS
4. Use IPFS URI when issuing certificates

Example metadata structure:
```json
{
  "name": "Course Certificate",
  "description": "Certification of completion",
  "image": "ipfs://Qm.../image.png",
  "attributes": [
    {"trait_type": "Course Name", "value": "Python Programming"},
    {"trait_type": "Achievement Level", "value": "Advanced"}
  ]
}
```

## Use Cases

🎓 **University Diplomas** - Blockchain-verified degrees
💻 **Bootcamp Badges** - Proof of course completion
🏆 **Hackathon Awards** - Participation & achievement certificates
📜 **Professional Certifications** - Industry credentials

## Verification

Anyone can verify certificate ownership:

```javascript
const hasCertificate = await certNFT.verifyCertification(
  holderAddress,
  "Course Name"
);
```

## Network Details

**Polygon Amoy Testnet**
- Chain ID: 80002
- RPC: https://rpc-amoy.polygon.technology/
- Explorer: https://amoy.polygonscan.com
- Faucet: https://faucet.polygon.technology/

## Security

⚠️ **Soulbound** - Certificates cannot be transferred or sold
⚠️ **Owner Only** - Only contract owner can issue certificates
⚠️ **Immutable** - Once issued, certificates are permanent

