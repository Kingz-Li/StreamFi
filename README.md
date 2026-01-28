# 🎵 StreamFi - Decentralized Music Streaming Marketplace

A Web3 music marketplace where artists earn USDC per stream. Built on Ethereum/Polygon with IPFS storage.

## ✨ Features

- **Pay-Per-Stream**: Listeners pay in USDC for each play
- **Artist Earnings**: Direct payments to artists' wallets
- **NFT Music Tokens**: Each track is an NFT with metadata
- **IPFS Storage**: Decentralized audio and cover art hosting
- **Wallet-Based Accounts**: User profiles tied to wallet addresses
- **Library Management**: Like, filter, and organize favorite tracks
- **Music Upload**: Artists can easily upload tracks with cover art
- **Real-Time Stats**: Track plays, earnings, and engagement

## 🏗️ Architecture

```
┌─────────────┐
│   React UI  │
└─────┬───────┘
      │
      ▼
┌─────────────┐       ┌──────────┐
│  Wagmi +    │◄─────►│ MetaMask │
│  Ethers.js  │       └──────────┘
└─────┬───────┘
      │
      ▼
┌─────────────────┐   ┌──────────┐
│ StreamFi.sol    │◄─►│   USDC   │
│ (Smart Contract)│   │  ERC20   │
└─────────────────┘   └──────────┘
      │
      ▼
┌─────────────┐
│    IPFS     │
│ (Audio +    │
│  Metadata)  │
└─────────────┘
```

## 🚀 Quick Start

### Prerequisites

- Node.js v16+
- MetaMask or compatible Web3 wallet
- Git

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/streamfi
cd streamfi

# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Edit .env with your configuration
nano .env
```

### Environment Setup

1. **Get an Infura Project ID**: https://infura.io
2. **Get a WalletConnect Project ID**: https://cloud.walletconnect.com
3. **Get test ETH/MATIC** from faucets:
   - Mumbai: https://faucet.polygon.technology
   - Sepolia: https://sepoliafaucet.com

### Smart Contract Deployment

```bash
# Compile contracts
npx hardhat compile

# Deploy to Mumbai testnet
npm run deploy:mumbai

# Deploy to Polygon mainnet (production)
npm run deploy:polygon

# Deploy to Base
npm run deploy:base
```

After deployment, update `.env` with contract addresses:
```env
REACT_APP_STREAMFI_ADDRESS=0x...
REACT_APP_USDC_ADDRESS=0x...
```

### Run the Frontend

```bash
# Start development server
npm start

# Build for production
npm run build
```

Visit `http://localhost:3000`

## 📝 Smart Contract Functions

### User Functions

```solidity
// Create user profile
createProfile(string username, string bio, bool isArtist)

// Upload track (artists only)
mintTrack(
  string title,
  string genre, 
  string audioIPFSHash,
  string coverIPFSHash,
  uint256 streamPrice,
  string tokenURI
)

// Play a track (requires USDC approval first)
streamTrack(uint256 tokenId)

// Like/Unlike tracks
likeTrack(uint256 tokenId)
unlikeTrack(uint256 tokenId)

// Get user data
getUserProfile(address user)
getUserLikedTracks(address user)
getArtistTracks(address artist)
```

### Admin Functions

```solidity
// Update platform fee (owner only)
updatePlatformFee(uint256 newFee)

// Update platform wallet
updatePlatformWallet(address newWallet)
```

## 🎨 Frontend Components

### MusicMarketplace.jsx
Main component with:
- Music discovery grid
- Search and filtering
- Player controls
- Wallet connection

### Views
- **Discover**: Browse all tracks
- **Library**: Liked tracks with filters
- **Upload**: Artist track upload form
- **Profile**: User account management
- **Artist**: Individual artist pages

## 💳 Payment Flow

1. **Listener** selects a track to play
2. **Frontend** requests USDC approval
3. **User** approves USDC spending in MetaMask
4. **Smart Contract** transfers USDC:
   - 97.5% to artist
   - 2.5% platform fee
5. **Track** starts playing
6. **Earnings** updated on-chain

## 🔐 Security Features

- ReentrancyGuard on payment functions
- Non-transferable track NFTs
- USDC allowance checks
- Input validation
- Owner-only admin functions
- Audited OpenZeppelin contracts

## 🧪 Testing

```bash
# Run contract tests
npx hardhat test

# Run with gas reporting
REPORT_GAS=true npx hardhat test

# Test coverage
npx hardhat coverage
```

## 📊 USDC Addresses

### Testnets
- **Mumbai**: Deploy MockUSDC.sol
- **Sepolia**: Deploy MockUSDC.sol

### Mainnets
- **Ethereum**: `0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48`
- **Polygon**: `0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174`
- **Base**: `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`

⚠️ **Always use real USDC addresses in production!**

## 🛠️ Tech Stack

**Frontend:**
- React 18
- Wagmi (Web3 React Hooks)
- Viem (Ethereum library)
- Ethers.js
- Lucide Icons

**Blockchain:**
- Solidity 0.8.20
- Hardhat
- OpenZeppelin Contracts
- ERC721 (NFTs)
- ERC20 (USDC)

**Storage:**
- IPFS (Infura/Pinata)
- Arweave (alternative)

## 📁 Project Structure

```
streamfi/
├── contracts/
│   ├── StreamFi.sol       # Main marketplace contract
│   └── MockUSDC.sol       # Test USDC token
├── scripts/
│   └── deploy.js          # Deployment script
├── src/
│   ├── components/
│   │   └── MusicMarketplace.jsx
│   ├── hooks/
│   │   └── useStreamFi.js
│   ├── utils/
│   │   └── ipfs.js
│   └── web3/
│       ├── config.js
│       └── contracts.js
├── test/
│   └── StreamFi.test.js
├── hardhat.config.js
├── package.json
└── README.md
```

## 🎯 Roadmap

- [ ] Smart contract audit
- [ ] Mobile app (React Native)
- [ ] Playlist creation
- [ ] Artist verification
- [ ] Royalty splits for collaborations
- [ ] Streaming subscriptions
- [ ] Social features (comments, shares)
- [ ] Analytics dashboard
- [ ] Cross-chain support (Arbitrum, Optimism)

## 🤝 Contributing

Contributions welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## ⚠️ Disclaimer

This is experimental software. Use at your own risk. Always:
- Test on testnets first
- Audit contracts before mainnet
- Never share private keys
- Verify all transactions
- Start with small amounts

## 🆘 Support

- **Documentation**: See `WEB3_INTEGRATION_GUIDE.md`
- **Issues**: GitHub Issues
- **Discord**: [Join our community]
- **Email**: support@streamfi.io

## 🙏 Acknowledgments

- OpenZeppelin for secure contract libraries
- Hardhat for development environment
- IPFS for decentralized storage
- The Web3 community

---

Built with ❤️ for artists and music lovers everywhere

**Stream music. Support artists. Own the future.** 🎵
