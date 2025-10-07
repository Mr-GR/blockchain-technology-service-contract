// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title CertificationNFT
 * @dev Soulbound NFT for digital credentials and certifications
 * Non-transferable certificates for courses, achievements, and credentials
 */
contract CertificationNFT is ERC721, ERC721URIStorage, Ownable {
    uint256 private _tokenIdCounter;

    // Struct to store certification details
    struct Certification {
        string courseName;
        string recipientName;
        string achievementLevel;
        uint256 issueDate;
        address issuer;
    }

    // Mapping from token ID to certification details
    mapping(uint256 => Certification) public certifications;

    // Mapping to track certifications per address
    mapping(address => uint256[]) public holderCertifications;

    // Events
    event CertificationIssued(
        uint256 indexed tokenId,
        address indexed recipient,
        string courseName,
        string achievementLevel,
        uint256 issueDate
    );

    constructor() ERC721("Certification NFT", "CERT") Ownable(msg.sender) {}

    /**
     * @dev Issue a single certification to a recipient
     */
    function issueCertification(
        address recipient,
        string memory courseName,
        string memory recipientName,
        string memory achievementLevel,
        string memory tokenURI
    ) public onlyOwner returns (uint256) {
        uint256 tokenId = _tokenIdCounter;
        _tokenIdCounter++;

        _safeMint(recipient, tokenId);
        _setTokenURI(tokenId, tokenURI);

        certifications[tokenId] = Certification({
            courseName: courseName,
            recipientName: recipientName,
            achievementLevel: achievementLevel,
            issueDate: block.timestamp,
            issuer: msg.sender
        });

        holderCertifications[recipient].push(tokenId);

        emit CertificationIssued(
            tokenId,
            recipient,
            courseName,
            achievementLevel,
            block.timestamp
        );

        return tokenId;
    }

    /**
     * @dev Batch issue certifications to multiple recipients
     */
    function batchIssueCertifications(
        address[] memory recipients,
        string memory courseName,
        string[] memory recipientNames,
        string memory achievementLevel,
        string[] memory tokenURIs
    ) public onlyOwner {
        require(
            recipients.length == recipientNames.length &&
            recipients.length == tokenURIs.length,
            "Array lengths must match"
        );

        for (uint256 i = 0; i < recipients.length; i++) {
            issueCertification(
                recipients[i],
                courseName,
                recipientNames[i],
                achievementLevel,
                tokenURIs[i]
            );
        }
    }

    /**
     * @dev Get all certification IDs for a specific holder
     */
    function getCertifications(address holder) public view returns (uint256[] memory) {
        return holderCertifications[holder];
    }

    /**
     * @dev Get certification details
     */
    function getCertificationDetails(uint256 tokenId)
        public
        view
        returns (
            string memory courseName,
            string memory recipientName,
            string memory achievementLevel,
            uint256 issueDate,
            address issuer
        )
    {
        Certification memory cert = certifications[tokenId];
        return (
            cert.courseName,
            cert.recipientName,
            cert.achievementLevel,
            cert.issueDate,
            cert.issuer
        );
    }

    /**
     * @dev Verify if an address holds a specific certification
     */
    function verifyCertification(address holder, string memory courseName)
        public
        view
        returns (bool)
    {
        uint256[] memory tokens = holderCertifications[holder];
        for (uint256 i = 0; i < tokens.length; i++) {
            if (
                keccak256(bytes(certifications[tokens[i]].courseName)) ==
                keccak256(bytes(courseName))
            ) {
                return true;
            }
        }
        return false;
    }

    /**
     * @dev Get total number of certifications issued
     */
    function totalCertifications() public view returns (uint256) {
        return _tokenIdCounter;
    }

    /**
     * @dev Override transfer functions to make tokens soulbound (non-transferable)
     */
    function _update(address to, uint256 tokenId, address auth)
        internal
        override
        returns (address)
    {
        address from = _ownerOf(tokenId);

        // Allow minting (from == address(0)) but prevent transfers
        require(from == address(0), "Soulbound: Transfer not allowed");

        return super._update(to, tokenId, auth);
    }

    // Required overrides
    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
