// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

interface IERC20 {
    function transferFrom(address sender, address recipient, uint256 amount) external returns (bool);
    function transfer(address recipient, uint256 amount) external returns (bool);
}

/**
 * @title StreamFi
 * @dev Music streaming marketplace with pay-per-stream model using USDC
 */
contract StreamFi is ERC721URIStorage, Ownable, ReentrancyGuard {
    using Counters for Counters.Counter;
    Counters.Counter private _tokenIds;

    // USDC token address (Mainnet: 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48)
    // For testing, deploy a mock ERC20 token
    IERC20 public usdcToken;

    struct Track {
        uint256 tokenId;
        address artist;
        string title;
        string genre;
        string audioIPFSHash;
        string coverIPFSHash;
        uint256 streamPrice; // Price in USDC (with 6 decimals)
        uint256 totalStreams;
        uint256 totalEarnings;
        bool isActive;
    }

    struct UserProfile {
        string username;
        string bio;
        bool isArtist;
        uint256[] uploadedTracks;
        uint256[] likedTracks;
    }

    // Mappings
    mapping(uint256 => Track) public tracks;
    mapping(address => UserProfile) public userProfiles;
    mapping(uint256 => mapping(address => bool)) public hasLiked;
    mapping(uint256 => uint256) public trackLikesCount;
    
    // Platform fee (in basis points, e.g., 250 = 2.5%)
    uint256 public platformFee = 250; // 2.5%
    address public platformWallet;

    // Events
    event TrackMinted(uint256 indexed tokenId, address indexed artist, string title, uint256 streamPrice);
    event StreamPaid(uint256 indexed tokenId, address indexed listener, address indexed artist, uint256 amount);
    event TrackLiked(uint256 indexed tokenId, address indexed user);
    event TrackUnliked(uint256 indexed tokenId, address indexed user);
    event ProfileUpdated(address indexed user, string username, bool isArtist);
    event PlatformFeeUpdated(uint256 newFee);

    constructor(address _usdcToken) ERC721("StreamFi Music", "STREAM") {
        usdcToken = IERC20(_usdcToken);
        platformWallet = msg.sender;
    }

    /**
     * @dev Create a new user profile
     */
    function createProfile(string memory _username, string memory _bio, bool _isArtist) external {
        require(bytes(userProfiles[msg.sender].username).length == 0, "Profile already exists");
        
        userProfiles[msg.sender] = UserProfile({
            username: _username,
            bio: _bio,
            isArtist: _isArtist,
            uploadedTracks: new uint256[](0),
            likedTracks: new uint256[](0)
        });

        emit ProfileUpdated(msg.sender, _username, _isArtist);
    }

    /**
     * @dev Update user profile
     */
    function updateProfile(string memory _username, string memory _bio, bool _isArtist) external {
        require(bytes(userProfiles[msg.sender].username).length > 0, "Profile does not exist");
        
        userProfiles[msg.sender].username = _username;
        userProfiles[msg.sender].bio = _bio;
        userProfiles[msg.sender].isArtist = _isArtist;

        emit ProfileUpdated(msg.sender, _username, _isArtist);
    }

    /**
     * @dev Mint a new music track NFT
     */
    function mintTrack(
        string memory _title,
        string memory _genre,
        string memory _audioIPFSHash,
        string memory _coverIPFSHash,
        uint256 _streamPrice,
        string memory _tokenURI
    ) external returns (uint256) {
        require(userProfiles[msg.sender].isArtist, "Only artists can mint tracks");
        require(_streamPrice > 0, "Stream price must be greater than 0");

        _tokenIds.increment();
        uint256 newTokenId = _tokenIds.current();

        _mint(msg.sender, newTokenId);
        _setTokenURI(newTokenId, _tokenURI);

        tracks[newTokenId] = Track({
            tokenId: newTokenId,
            artist: msg.sender,
            title: _title,
            genre: _genre,
            audioIPFSHash: _audioIPFSHash,
            coverIPFSHash: _coverIPFSHash,
            streamPrice: _streamPrice,
            totalStreams: 0,
            totalEarnings: 0,
            isActive: true
        });

        userProfiles[msg.sender].uploadedTracks.push(newTokenId);

        emit TrackMinted(newTokenId, msg.sender, _title, _streamPrice);
        return newTokenId;
    }

    /**
     * @dev Pay for a stream and transfer USDC to artist
     */
    function streamTrack(uint256 _tokenId) external nonReentrant {
        require(tracks[_tokenId].isActive, "Track is not active");
        Track storage track = tracks[_tokenId];
        
        uint256 streamPrice = track.streamPrice;
        uint256 platformCut = (streamPrice * platformFee) / 10000;
        uint256 artistPayout = streamPrice - platformCut;

        // Transfer USDC from listener to contract, then to artist and platform
        require(
            usdcToken.transferFrom(msg.sender, track.artist, artistPayout),
            "Artist payment failed"
        );
        
        if (platformCut > 0) {
            require(
                usdcToken.transferFrom(msg.sender, platformWallet, platformCut),
                "Platform fee payment failed"
            );
        }

        // Update track stats
        track.totalStreams++;
        track.totalEarnings += artistPayout;

        emit StreamPaid(_tokenId, msg.sender, track.artist, streamPrice);
    }

    /**
     * @dev Like a track
     */
    function likeTrack(uint256 _tokenId) external {
        require(!hasLiked[_tokenId][msg.sender], "Already liked");
        require(tracks[_tokenId].tokenId == _tokenId, "Track does not exist");

        hasLiked[_tokenId][msg.sender] = true;
        trackLikesCount[_tokenId]++;
        userProfiles[msg.sender].likedTracks.push(_tokenId);

        emit TrackLiked(_tokenId, msg.sender);
    }

    /**
     * @dev Unlike a track
     */
    function unlikeTrack(uint256 _tokenId) external {
        require(hasLiked[_tokenId][msg.sender], "Not liked yet");

        hasLiked[_tokenId][msg.sender] = false;
        trackLikesCount[_tokenId]--;

        // Remove from likedTracks array
        uint256[] storage likedTracks = userProfiles[msg.sender].likedTracks;
        for (uint256 i = 0; i < likedTracks.length; i++) {
            if (likedTracks[i] == _tokenId) {
                likedTracks[i] = likedTracks[likedTracks.length - 1];
                likedTracks.pop();
                break;
            }
        }

        emit TrackUnliked(_tokenId, msg.sender);
    }

    /**
     * @dev Update track active status (artist only)
     */
    function setTrackStatus(uint256 _tokenId, bool _isActive) external {
        require(tracks[_tokenId].artist == msg.sender, "Only artist can update");
        tracks[_tokenId].isActive = _isActive;
    }

    /**
     * @dev Update stream price (artist only)
     */
    function updateStreamPrice(uint256 _tokenId, uint256 _newPrice) external {
        require(tracks[_tokenId].artist == msg.sender, "Only artist can update");
        require(_newPrice > 0, "Price must be greater than 0");
        tracks[_tokenId].streamPrice = _newPrice;
    }

    /**
     * @dev Get user's liked tracks
     */
    function getUserLikedTracks(address _user) external view returns (uint256[] memory) {
        return userProfiles[_user].likedTracks;
    }

    /**
     * @dev Get artist's uploaded tracks
     */
    function getArtistTracks(address _artist) external view returns (uint256[] memory) {
        return userProfiles[_artist].uploadedTracks;
    }

    /**
     * @dev Update platform fee (owner only)
     */
    function updatePlatformFee(uint256 _newFee) external onlyOwner {
        require(_newFee <= 1000, "Fee cannot exceed 10%"); // Max 10%
        platformFee = _newFee;
        emit PlatformFeeUpdated(_newFee);
    }

    /**
     * @dev Update platform wallet (owner only)
     */
    function updatePlatformWallet(address _newWallet) external onlyOwner {
        require(_newWallet != address(0), "Invalid address");
        platformWallet = _newWallet;
    }

    /**
     * @dev Get track details
     */
    function getTrack(uint256 _tokenId) external view returns (Track memory) {
        return tracks[_tokenId];
    }

    /**
     * @dev Get user profile
     */
    function getUserProfile(address _user) external view returns (UserProfile memory) {
        return userProfiles[_user];
    }

    /**
     * @dev Override required by Solidity
     */
    function _burn(uint256 tokenId) internal override(ERC721URIStorage) {
        super._burn(tokenId);
    }

    /**
     * @dev Override required by Solidity
     */
    function tokenURI(uint256 tokenId) public view override(ERC721URIStorage) returns (string memory) {
        return super.tokenURI(tokenId);
    }

    /**
     * @dev Override to prevent transfers (tracks are non-transferable)
     */
    function _beforeTokenTransfer(
        address from,
        address to,
        uint256 tokenId,
        uint256 batchSize
    ) internal virtual override {
        require(from == address(0) || to == address(0), "Tracks are non-transferable");
        super._beforeTokenTransfer(from, to, tokenId, batchSize);
    }
}
