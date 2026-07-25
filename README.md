<div align="center">

<h1>ERC1155 Sandbox</h1>

<p><strong>A hands-on template for learning, testing, and experimenting with ERC1155 tokens.</strong></p>

<p>
	<img alt="Solidity" src="https://img.shields.io/badge/Solidity-0.8.x-363636?logo=solidity&logoColor=white" />
	<img alt="Hardhat" src="https://img.shields.io/badge/Hardhat-Development-yellow" />
	<img alt="ERC1155" src="https://img.shields.io/badge/Standard-ERC1155-blue" />
	<img alt="Network" src="https://img.shields.io/badge/Target-Sepolia-6a5acd" />
</p>

</div>




## What This Project Does


This repository provides a hands-on ERC-1155 sandbox you can compile, deploy and interact with locally or on a public testnet. It's designed for fellow students and developers learning how multi-token contracts work — minting, transferring, and integrating with a simple frontend.

**Quick links**

- **Source contract:** `contracts/AwesomeGame.sol` (ERC-1155 sample)
- **Scripts:** `scripts/deploy.js`, `scripts/interact.js`
- **Frontend:** `frontend/` (basic UI to interact with the deployed contract)

**Example parameter values (replace these when you experiment)**

- Example token URI base: `https://ipfs.io/ipfs/QmExampleBaseURI/{id}.json`
- Example token id: `1` or `0x01`
- Example mint amount: `100` (int)
- Example recipient address: `0xAbcDEF0123456789abcdef0123456789AbCdEf01`
- Example contract name (for your notes): `MyGameItems`

**Table of Contents**

- **Overview**
- **Prerequisites**
- **Setup (local)**
- **Compile & Test**
- **Deploy (local / testnet)**
- **Interact & Token Transfer Examples**
- **Frontend usage**
- **Replace token names / parameters (examples)**
- **Troubleshooting**
- **Contributing**
- **License**

**Overview**

This project demonstrates an ERC-1155 contract and a small frontend to experiment with multi-token flows. ERC-1155 allows a single contract to manage multiple token types (fungible, semi-fungible, and non-fungible) using token ids.

Use this sandbox to:

- Mint tokens of different ids
- Transfer tokens using `safeTransferFrom` and `safeBatchTransferFrom`
- Inspect token balances and URIs
- Integrate with a simple Vite + React frontend

**Prerequisites**

- Node.js (>= 18 recommended)
- npm or yarn
- Hardhat (this repo uses a local `hardhat` setup)
- A wallet (MetaMask) for testnet interaction
- Optional: `pnpm` if you prefer

Install dependencies:

```bash
# install project deps from repo root
npm install

# then in the frontend folder
cd frontend && npm install
```

**Setup (local development)**

1. Start a local Hardhat node (recommended for quick testing):

```bash
npx hardhat node
```

2. In another terminal, deploy the contract to the local node:

```bash
npx hardhat run --network localhost scripts/deploy.js
```

3. The deploy script will print the deployed contract address. Example output you can replace in `scripts/interact.js`:

```js
// example from deploy output (replace with your output)
const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3"
```

**Compile**

Compile the contracts:

```bash
npx hardhat compile
```



**Deploy to a testnet (Sepolia / Goerli – check your config)**

1. Configure an RPC provider and a deployer private key in `hardhat.config.js` or environment variables. Example (never commit secrets):

```env
# Example .env values (replace with your values)
RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
PRIVATE_KEY=0xyourprivatekeyhere
```

2. Deploy using the network name configured in `hardhat.config.js`:

```bash
npx hardhat run --network sepolia scripts/deploy.js
```

3. Example parameter from production/testnet deployment (replace these in your notes):

- Example deployed contract address: `0xYourDeployedContractAddressHere`
- Explorer URL for sepolia: `https://sepolia.etherscan.io/address/0xYourDeployedContractAddressHere`

**Interact & Token Transfer Examples**

Below are the common ERC-1155 interactions; update example arguments to match your contract and tokens.

- Check balance:

```js
// Example: check token 1 balance for an address
const balance = await contract.balanceOf("0xAbcDEF0123456789abcdef0123456789AbCdEf01", 1)
console.log(balance.toString()) // e.g., "100"
```

- Mint (if contract exposes a mint function):

```js
// Replace with your mint function signature and params
await contract.mint("0xRecipientAddrHere", 1, 100, "0x")
// Example parameters: recipient, tokenId, amount, data
```

- Safe transfer (single):

```js
await contract.safeTransferFrom(
	"0xSenderAddressHere",
	"0xRecipientAddressHere",
	1,       // tokenId
	10,      // amount
	"0x"    // data
)
```

- Safe batch transfer:

```js
await contract.safeBatchTransferFrom(
	"0xSender",
	"0xRecipient",
	[1,2],     // ids
	[10,20],   // amounts
	"0x"
)
```

**Frontend usage**

The `frontend/` folder contains a small Vite React app wired to the project's ABI (`frontend/src/awesomeGameAbi.js`) that demonstrates:

- Showing balances
- Mint (if admin UI enabled)
- Transfer tokens

To run the frontend locally (after deploying to local node or testnet and updating the contract address in `frontend/src/awesomeGameAbi.js`):

```bash
cd frontend
npm run dev
# open the provided http://localhost:5173 URL
```

Make sure to edit `frontend/src/awesomeGameAbi.js` and replace the `contractAddress` example with the address printed by your deploy script.

**Replace token names / parameters (examples)**

When you fork or reuse this project, change these values to personalize the sandbox:

- Token base URI: replace `https://ipfs.io/ipfs/QmExampleBaseURI/{id}.json` with your own CID or IPFS gateway URL.
- Token ids: pick integers you want to test (e.g., `0`, `1`, `2`)
- Mint amounts: change `100` to the desired supply per id
- Contract alias for UI: `MyGameItems` → display in the frontend header

Search-and-replace examples (run from project root):

```bash
# replace display name in frontend (example)
sed -i 's/MyGameItems/YourTokenName/g' frontend/src/*
```

**Troubleshooting**

- If `npx hardhat node` fails, ensure your Node version is supported and that you installed dependencies with `npm install`.
- If you see `invalid opcode` or revert errors when calling mint/transfer, check the contract admin/role logic and that you are using the correct signer address.
- If the frontend can't connect to wallet, confirm MetaMask is set to the same network as your deployed contract (local network or sepolia).

**Contributing**

Contributions and improvements are welcome. Suggested small tasks:

- Add more sample token metadata in `rewards/` or `frontend/public`
- Extend tests in `test/` to cover minting and batch transfers
- Improve frontend UX (item gallery, IPFS metadata preview)

**License**

This sandbox is provided for educational use. Keep the project non-commercial unless you add an appropriate license. If you want a license file added, open an issue or PR.

---

If you'd like, I can also:

- Add example token metadata files and IPFS upload instructions
- Wire the frontend to read `rewards/` JSON files for item previews
- Add a paste-ready `.env.example` for testnet deployment

Tell me which of those you'd like next.
