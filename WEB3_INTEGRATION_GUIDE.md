# StreamFi Web3 Integration Guide

## Table of Contents
1. [Overview](#overview)
2. [Smart Contract Deployment](#smart-contract-deployment)
3. [Frontend Integration](#frontend-integration)
4. [IPFS Integration](#ipfs-integration)
5. [Complete Implementation Example](#complete-implementation-example)

---

## Overview

StreamFi is a decentralized music streaming marketplace where:
- Artists mint their music as NFTs
- Listeners pay per stream using USDC
- All transactions are on-chain
- Music files stored on IPFS
- Wallet addresses serve as user identities

### Tech Stack
- **Blockchain**: Ethereum, Polygon, or Base (EVM compatible)
- **Smart Contract**: Solidity (StreamFi.sol)
- **Payment Token**: USDC (ERC20)
- **Storage**: IPFS/Arweave for audio and cover art
- **Frontend**: React + ethers.js/viem
- **Wallet**: MetaMask, WalletConnect

---

## Smart Contract Deployment

### 1. Install Dependencies

```bash
npm install --save-dev hardhat @openzeppelin/contracts
npm install ethers dotenv
```

### 2. Hardhat Configuration

```javascript
// hardhat.config.js
require("@nomiclabs/hardhat-ethers");
require("dotenv").config();

module.exports = {
  solidity: "0.8.20",
  networks: {
    // Polygon Mumbai Testnet
    mumbai: {
      url: process.env.POLYGON_MUMBAI_RPC || "https://rpc-mumbai.maticvigil.com",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 80001
    },
    // Polygon Mainnet
    polygon: {
      url: process.env.POLYGON_RPC || "https://polygon-rpc.com",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 137
    },
    // Base Sepolia Testnet
    baseSepolia: {
      url: "https://sepolia.base.org",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 84532
    },
    // Base Mainnet
    base: {
      url: "https://mainnet.base.org",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 8453
    }
  }
};
```

### 3. Deploy Script

```javascript
// scripts/deploy.js
const hre = require("hardhat");

async function main() {
  // Deploy Mock USDC for testing (use real USDC address in production)
  const MockUSDC = await hre.ethers.getContractFactory("MockUSDC");
  const usdcToken = await MockUSDC.deploy();
  await usdcToken.deployed();
  console.log("Mock USDC deployed to:", usdcToken.address);

  // Deploy StreamFi contract
  const StreamFi = await hre.ethers.getContractFactory("StreamFi");
  const streamfi = await StreamFi.deploy(usdcToken.address);
  await streamfi.deployed();
  
  console.log("StreamFi deployed to:", streamfi.address);
  console.log("USDC Token address:", usdcToken.address);
  
  // Save deployment addresses
  const fs = require('fs');
  const deploymentInfo = {
    network: hre.network.name,
    streamfi: streamfi.address,
    usdc: usdcToken.address,
    deployedAt: new Date().toISOString()
  };
  
  fs.writeFileSync(
    './deployment.json',
    JSON.stringify(deploymentInfo, null, 2)
  );
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
```

### 4. Run Deployment

```bash
# Deploy to testnet
npx hardhat run scripts/deploy.js --network mumbai

# Deploy to mainnet (when ready)
npx hardhat run scripts/deploy.js --network polygon
```

### USDC Addresses (Production)
- **Ethereum Mainnet**: `0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48`
- **Polygon**: `0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174`
- **Base**: `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`

---

## Frontend Integration

### 1. Install Dependencies

```bash
npm install ethers wagmi viem @web3modal/wagmi
npm install ipfs-http-client
```

### 2. Web3 Provider Setup

```javascript
// src/web3/config.js
import { createConfig, http } from 'wagmi';
import { polygon, base, polygonMumbai } from 'wagmi/chains';
import { injected, walletConnect } from 'wagmi/connectors';

const projectId = process.env.REACT_APP_WALLETCONNECT_PROJECT_ID;

export const config = createConfig({
  chains: [polygon, base, polygonMumbai],
  connectors: [
    injected(),
    walletConnect({ projectId }),
  ],
  transports: {
    [polygon.id]: http(),
    [base.id]: http(),
    [polygonMumbai.id]: http(),
  },
});
```

### 3. Contract ABI and Address

```javascript
// src/web3/contracts.js
import deploymentInfo from '../../deployment.json';

export const STREAMFI_ADDRESS = deploymentInfo.streamfi;
export const USDC_ADDRESS = deploymentInfo.usdc;

export const STREAMFI_ABI = [
  // Add full ABI from compiled contract
  "function createProfile(string memory _username, string memory _bio, bool _isArtist) external",
  "function mintTrack(string memory _title, string memory _genre, string memory _audioIPFSHash, string memory _coverIPFSHash, uint256 _streamPrice, string memory _tokenURI) external returns (uint256)",
  "function streamTrack(uint256 _tokenId) external",
  "function likeTrack(uint256 _tokenId) external",
  "function unlikeTrack(uint256 _tokenId) external",
  "function getUserProfile(address _user) external view returns (tuple(string username, string bio, bool isArtist, uint256[] uploadedTracks, uint256[] likedTracks))",
  "function getTrack(uint256 _tokenId) external view returns (tuple(uint256 tokenId, address artist, string title, string genre, string audioIPFSHash, string coverIPFSHash, uint256 streamPrice, uint256 totalStreams, uint256 totalEarnings, bool isActive))",
  "function getUserLikedTracks(address _user) external view returns (uint256[])",
  "function getArtistTracks(address _artist) external view returns (uint256[])"
];

export const USDC_ABI = [
  "function approve(address spender, uint256 amount) external returns (bool)",
  "function allowance(address owner, address spender) external view returns (uint256)",
  "function balanceOf(address account) external view returns (uint256)",
  "function decimals() external view returns (uint8)"
];
```

### 4. React Hooks

```javascript
// src/hooks/useStreamFi.js
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseUnits } from 'viem';
import { STREAMFI_ADDRESS, STREAMFI_ABI, USDC_ADDRESS, USDC_ABI } from '../web3/contracts';

export function useStreamFi() {
  const { address } = useAccount();
  const { writeContract, data: hash } = useWriteContract();
  const { isLoading, isSuccess } = useWaitForTransactionReceipt({ hash });

  // Create Profile
  const createProfile = async (username, bio, isArtist) => {
    return writeContract({
      address: STREAMFI_ADDRESS,
      abi: STREAMFI_ABI,
      functionName: 'createProfile',
      args: [username, bio, isArtist],
    });
  };

  // Mint Track
  const mintTrack = async (trackData) => {
    const { title, genre, audioIPFSHash, coverIPFSHash, streamPrice, tokenURI } = trackData;
    const priceInUSDC = parseUnits(streamPrice.toString(), 6); // USDC has 6 decimals

    return writeContract({
      address: STREAMFI_ADDRESS,
      abi: STREAMFI_ABI,
      functionName: 'mintTrack',
      args: [title, genre, audioIPFSHash, coverIPFSHash, priceInUSDC, tokenURI],
    });
  };

  // Stream Track (with USDC approval)
  const streamTrack = async (tokenId, streamPrice) => {
    const priceInUSDC = parseUnits(streamPrice.toString(), 6);

    // First approve USDC
    const approveHash = await writeContract({
      address: USDC_ADDRESS,
      abi: USDC_ABI,
      functionName: 'approve',
      args: [STREAMFI_ADDRESS, priceInUSDC],
    });

    // Wait for approval
    await waitForTransactionReceipt({ hash: approveHash });

    // Then stream
    return writeContract({
      address: STREAMFI_ADDRESS,
      abi: STREAMFI_ABI,
      functionName: 'streamTrack',
      args: [tokenId],
    });
  };

  // Like Track
  const likeTrack = async (tokenId) => {
    return writeContract({
      address: STREAMFI_ADDRESS,
      abi: STREAMFI_ABI,
      functionName: 'likeTrack',
      args: [tokenId],
    });
  };

  // Get User Profile
  const { data: userProfile } = useReadContract({
    address: STREAMFI_ADDRESS,
    abi: STREAMFI_ABI,
    functionName: 'getUserProfile',
    args: [address],
    enabled: !!address,
  });

  // Get USDC Balance
  const { data: usdcBalance } = useReadContract({
    address: USDC_ADDRESS,
    abi: USDC_ABI,
    functionName: 'balanceOf',
    args: [address],
    enabled: !!address,
  });

  return {
    createProfile,
    mintTrack,
    streamTrack,
    likeTrack,
    userProfile,
    usdcBalance,
    isLoading,
    isSuccess,
  };
}
```

---

## IPFS Integration

### 1. Setup IPFS Client

```javascript
// src/utils/ipfs.js
import { create } from 'ipfs-http-client';

// Use Infura, Pinata, or your own IPFS node
const auth = 'Basic ' + Buffer.from(
  process.env.REACT_APP_INFURA_PROJECT_ID + ':' + 
  process.env.REACT_APP_INFURA_API_SECRET
).toString('base64');

export const ipfsClient = create({
  host: 'ipfs.infura.io',
  port: 5001,
  protocol: 'https',
  headers: {
    authorization: auth,
  },
});

// Upload file to IPFS
export async function uploadToIPFS(file) {
  try {
    const added = await ipfsClient.add(file, {
      progress: (prog) => console.log(`Uploaded: ${prog}`)
    });
    
    return {
      hash: added.path,
      url: `https://ipfs.io/ipfs/${added.path}`
    };
  } catch (error) {
    console.error('Error uploading to IPFS:', error);
    throw error;
  }
}

// Create metadata JSON
export async function uploadMetadata(metadata) {
  const metadataString = JSON.stringify(metadata);
  const added = await ipfsClient.add(metadataString);
  
  return {
    hash: added.path,
    url: `https://ipfs.io/ipfs/${added.path}`
  };
}
```

### 2. Upload Music Track

```javascript
// src/components/UploadTrack.js
import { uploadToIPFS, uploadMetadata } from '../utils/ipfs';
import { useStreamFi } from '../hooks/useStreamFi';

async function handleUpload(audioFile, coverFile, trackInfo) {
  try {
    // 1. Upload audio to IPFS
    const audioResult = await uploadToIPFS(audioFile);
    console.log('Audio uploaded:', audioResult.hash);

    // 2. Upload cover art to IPFS
    const coverResult = await uploadToIPFS(coverFile);
    console.log('Cover uploaded:', coverResult.hash);

    // 3. Create and upload metadata
    const metadata = {
      name: trackInfo.title,
      description: trackInfo.description,
      genre: trackInfo.genre,
      artist: trackInfo.artistName,
      audio: audioResult.url,
      cover: coverResult.url,
      attributes: [
        { trait_type: 'Genre', value: trackInfo.genre },
        { trait_type: 'Price', value: trackInfo.streamPrice }
      ]
    };

    const metadataResult = await uploadMetadata(metadata);
    console.log('Metadata uploaded:', metadataResult.hash);

    // 4. Mint NFT on-chain
    const { mintTrack } = useStreamFi();
    await mintTrack({
      title: trackInfo.title,
      genre: trackInfo.genre,
      audioIPFSHash: audioResult.hash,
      coverIPFSHash: coverResult.hash,
      streamPrice: trackInfo.streamPrice,
      tokenURI: metadataResult.url
    });

    console.log('Track minted successfully!');
  } catch (error) {
    console.error('Upload failed:', error);
  }
}
```

---

## Complete Implementation Example

### App.js with Web3 Provider

```javascript
// src/App.js
import { WagmiProvider } from 'wagmi';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { config } from './web3/config';
import MusicMarketplace from './components/MusicMarketplace';

const queryClient = new QueryClient();

function App() {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <MusicMarketplace />
      </QueryClientProvider>
    </WagmiProvider>
  );
}

export default App;
```

### Updated MusicMarketplace Component

```javascript
// Replace mock wallet connection with real Web3
import { useAccount, useConnect, useDisconnect } from 'wagmi';
import { useStreamFi } from '../hooks/useStreamFi';

const MusicMarketplace = () => {
  const { address, isConnected } = useAccount();
  const { connect, connectors } = useConnect();
  const { disconnect } = useDisconnect();
  const { 
    userProfile, 
    usdcBalance, 
    streamTrack, 
    likeTrack,
    mintTrack 
  } = useStreamFi();

  const handleConnectWallet = async () => {
    // Connect with MetaMask or WalletConnect
    connect({ connector: connectors[0] });
  };

  const handleStreamTrack = async (track) => {
    try {
      await streamTrack(track.tokenId, track.streamPrice);
      alert('Stream payment successful!');
    } catch (error) {
      console.error('Stream failed:', error);
      alert('Payment failed. Please try again.');
    }
  };

  // ... rest of component
};
```

---

## Environment Variables

Create a `.env` file:

```env
# Wallet
PRIVATE_KEY=your_private_key_here

# RPC Endpoints
POLYGON_RPC=https://polygon-rpc.com
POLYGON_MUMBAI_RPC=https://rpc-mumbai.maticvigil.com

# IPFS (Infura)
REACT_APP_INFURA_PROJECT_ID=your_project_id
REACT_APP_INFURA_API_SECRET=your_api_secret

# WalletConnect
REACT_APP_WALLETCONNECT_PROJECT_ID=your_project_id

# Contract Addresses (after deployment)
REACT_APP_STREAMFI_ADDRESS=0x...
REACT_APP_USDC_ADDRESS=0x...
```

---

## Testing

### 1. Get Test USDC

For testnets, use faucets:
- Polygon Mumbai: https://faucet.polygon.technology/
- Get test MATIC, then swap for test USDC on Uniswap testnet

### 2. Test Flow

```javascript
// 1. Connect wallet
await connectWallet();

// 2. Create profile
await createProfile('Test Artist', 'I make music', true);

// 3. Upload and mint track
const track = await mintTrack({
  title: 'My First Song',
  genre: 'Electronic',
  audioIPFSHash: 'Qm...',
  coverIPFSHash: 'Qm...',
  streamPrice: '0.05',
  tokenURI: 'ipfs://Qm...'
});

// 4. Approve USDC and stream
await streamTrack(track.tokenId, '0.05');

// 5. Like track
await likeTrack(track.tokenId);
```

---

## Security Best Practices

1. **Never expose private keys** in frontend code
2. **Validate all inputs** before sending transactions
3. **Use allowlists** for IPFS gateways
4. **Implement rate limiting** for uploads
5. **Add transaction confirmations** UI
6. **Handle gas estimation** and failed transactions
7. **Use ReentrancyGuard** in smart contracts
8. **Audit contracts** before mainnet deployment

---

## Production Checklist

- [ ] Smart contract audited
- [ ] Deployed to mainnet with real USDC address
- [ ] IPFS pinning service configured (Pinata/Infura)
- [ ] Error handling and user feedback
- [ ] Gas optimization
- [ ] Mobile wallet support (WalletConnect)
- [ ] Transaction history/explorer links
- [ ] Loading states for all async operations
- [ ] Proper allowance handling for USDC
- [ ] Backup plan for IPFS gateway failures

---

## Additional Resources

- [Hardhat Documentation](https://hardhat.org/docs)
- [Wagmi Documentation](https://wagmi.sh)
- [IPFS Documentation](https://docs.ipfs.tech)
- [OpenZeppelin Contracts](https://docs.openzeppelin.com/contracts)
- [Ethers.js Documentation](https://docs.ethers.org)

---

## Support

For issues or questions:
- GitHub Issues
- Discord Community
- Documentation Site
