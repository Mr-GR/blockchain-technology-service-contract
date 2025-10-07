// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract HackathonToken is ERC20, Ownable {
    // Map team addresses to team names
    mapping(address => string) public teamNames;
    
    // Track all team addresses
    address[] public teams;
    
    // Events for tracking
    event TeamRegistered(address indexed team, string teamName);
    event TokensMinted(address indexed team, uint256 amount, string reason);
    
    constructor() ERC20("HackathonToken", "HACK") Ownable(msg.sender) {
        // Mint initial supply to contract owner (organizer)
        _mint(msg.sender, 1000000 * 10**decimals());
    }
    
    // Register a new team
    function registerTeam(address teamAddress, string memory teamName) 
        public onlyOwner {
        require(bytes(teamNames[teamAddress]).length == 0, "Team already registered");
        teamNames[teamAddress] = teamName;
        teams.push(teamAddress);
        emit TeamRegistered(teamAddress, teamName);
    }
    
    // Mint tokens to a team for achievements
    function awardTokens(
        address team, 
        uint256 amount, 
        string memory reason
    ) public onlyOwner {
        require(bytes(teamNames[team]).length > 0, "Team not registered");
        _mint(team, amount * 10**decimals());
        emit TokensMinted(team, amount, reason);
    }
    
    // Batch award tokens to multiple teams
    function batchAward(
        address[] memory teamAddresses, 
        uint256[] memory amounts,
        string memory reason
    ) public onlyOwner {
        require(teamAddresses.length == amounts.length, "Arrays length mismatch");
        for(uint i = 0; i < teamAddresses.length; i++) {
            _mint(teamAddresses[i], amounts[i] * 10**decimals());
            emit TokensMinted(teamAddresses[i], amounts[i], reason);
        }
    }
    
    // Get total number of teams
    function getTeamCount() public view returns (uint256) {
        return teams.length;
    }
    
    // Get all team addresses
    function getAllTeams() public view returns (address[] memory) {
        return teams;
    }
    
    // Check if address is a registered team
    function isTeam(address addr) public view returns (bool) {
        return bytes(teamNames[addr]).length > 0;
    }
}