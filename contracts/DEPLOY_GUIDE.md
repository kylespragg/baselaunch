# FractionalPE Contract Deployment Guide (Remix IDE)

Deploy your security token and sale contracts using Remix IDE - no private key export required!

# CONTRACT ADDRESSES
Token (FRPE)	0xdBAF39777A34A57562c97c484f312d3e5C547700
Sale Contract	0xf36688BC28725c67A5Fea5fac712752E81511A9C

## Contracts Overview

| Contract | Purpose |
|----------|---------|
| `FractionalPESecurityTokenV2.sol` | Enhanced token with reserve pool & redemption |
| `FractionalPESaleV2.sol` | Automated sale with treasurer restrictions |

### V2 Features:
- **Reserve Pool** - Holds redeemed/inactive tokens
- **Redemption System** - Investors can sell tokens back for ETH
- **Treasurer Restrictions** - Owner cannot buy from themselves
- **Enhanced Stats** - Track minted, burned, redeemed, circulating supply
- **Purchase Limits** - Min/max purchase amounts

## Prerequisites

- MetaMask browser extension installed
- Base Sepolia testnet ETH (get free ETH at [base.org/faucet](https://www.base.org/faucet))

---

## Step 1: Open Remix IDE

Go to **[remix.ethereum.org](https://remix.ethereum.org)**

---

## Step 2: Create Contract File

1. In the left sidebar, click the **📁 File Explorer** icon
2. Click the **📄 New File** button  
3. Name it: `FractionalPESecurityToken.sol`
4. Copy and paste the contents from `FractionalPESecurityToken.sol` in this folder

---

## Step 3: Compile the Contract

1. Click the **🔧 Solidity Compiler** icon (left sidebar)
2. Set compiler version: **0.8.24**
3. Enable optimization: **200 runs** (optional, saves gas)
4. Click **"Compile FractionalPESecurityToken.sol"**
5. ✅ Green checkmark = success!

---

## Step 4: Add Base Sepolia to MetaMask

1. Open MetaMask
2. Click network dropdown → **Add Network** → **Add a network manually**
3. Enter these details:

| Field | Value |
|-------|-------|
| Network Name | `Base Sepolia` |
| RPC URL | `https://sepolia.base.org` |
| Chain ID | `84532` |
| Currency Symbol | `ETH` |
| Block Explorer | `https://sepolia.basescan.org` |

4. Click **Save**
5. Switch to Base Sepolia network

---

## Step 5: Deploy the Contract

1. Click the **🚀 Deploy & Run Transactions** icon (left sidebar)
2. Set Environment: **"Injected Provider - MetaMask"**
3. Confirm MetaMask shows "Base Sepolia" network
4. Next to the Deploy button, enter the initial supply:
   
   ```
   10000000000000000000000000
   ```
   
   (This is 10,000,000 tokens with 18 decimals)

5. Click **"Deploy"**
6. **MetaMask popup → Review and Confirm the transaction**
7. Wait 10-30 seconds for confirmation

---

## Step 6: Save Your Contract Address

After deployment:

1. Look under "Deployed Contracts" in Remix
2. Copy the contract address (starts with `0x...`)
3. **Save this address!** You'll need it for the frontend

Example: `0x1234567890abcdef1234567890abcdef12345678`

---

## Step 7: Update the Frontend

Edit `frontend/lib/contract.ts` and update the contract address:

```typescript
export const CONTRACT_ADDRESSES: Record<number, Address> = {
  // Base Mainnet
  8453: "0x0000000000000000000000000000000000000000" as Address,
  // Base Sepolia (Testnet) - UPDATE THIS!
  84532: "0xYOUR_CONTRACT_ADDRESS_HERE" as Address,
};
```

---

## Step 8: Verify on BaseScan (Optional)

1. Go to [sepolia.basescan.org](https://sepolia.basescan.org)
2. Search for your contract address
3. Click "Contract" tab → "Verify and Publish"
4. Select:
   - Compiler: 0.8.24
   - License: MIT
   - Optimization: Yes (200 runs)
5. Paste the contract source code
6. Click Verify

---

## Testing Your Contract in Remix

After deployment, you can test functions directly in Remix:

### Read Functions (free, no gas):
- `name` → "FractionalPE Security Token"
- `symbol` → "FRPE"  
- `totalSupply` → Your initial supply
- `balanceOf(your_address)` → Your token balance
- `isWhitelisted(your_address)` → Should be `true` (you're the owner)

### Write Functions (require gas):
- `addWhitelist(address)` → Whitelist a new investor
- `transfer(to, amount)` → Send tokens (both addresses must be whitelisted)
- `mint(to, amount)` → Create new tokens (owner only)

---

---

# Part 2: Deploy the Sale Contract

After deploying the token, deploy the sale contract to enable automated purchases.

## Step 1: Create Sale Contract File

1. In Remix, create new file: `FractionalPESale.sol`
2. Copy and paste the contents from `contracts/FractionalPESale.sol`

## Step 2: Compile

1. Select compiler version: **0.8.24**
2. Click **Compile FractionalPESale.sol**

## Step 3: Deploy Sale Contract

1. Go to **Deploy & Run** tab
2. Select `FractionalPESale` from the contract dropdown
3. Enter constructor parameters:
   - `_token`: Your token contract address (e.g., `0x1F23A1ac565b6519516a8e96C551d09A0A00E502`)
   - `_treasury`: Your wallet address (the one with all tokens)
   - `_tokenPriceWei`: Price per token in wei

**Price Examples:**
| Price per Token | Wei Value |
|-----------------|-----------|
| 0.0001 ETH (~$0.25) | `100000000000000` |
| 0.001 ETH (~$2.50) | `1000000000000000` |
| 0.01 ETH (~$25) | `10000000000000000` |

4. Click **Deploy** and confirm in MetaMask

## Step 4: Approve Sale Contract (IMPORTANT!)

The sale contract needs permission to transfer tokens from your treasury.

1. Go to your **Token Contract** in Remix (Deployed Contracts)
2. Call `approve()` with:
   - `spender`: The Sale Contract address
   - `amount`: `10000000000000000000000000` (10M tokens)

This allows the sale contract to transfer tokens on your behalf.

## Step 5: Test a Purchase

1. Make sure your wallet is whitelisted (it is, as owner)
2. Call `buyTokens()` on the sale contract
3. Send some ETH (e.g., 0.001 ETH)
4. Check your token balance increased!

## Step 6: Update Frontend

Update `frontend/lib/contract.ts` with your sale contract address.

---

## Sale Contract Functions Reference

### Treasurer Only (You):
| Function | Description |
|----------|-------------|
| `setTokenPrice(wei)` | Change the token price |
| `setSaleActive(bool)` | Pause/resume sales |
| `withdrawFunds()` | Withdraw ETH to treasury |
| `transferTreasurer(address)` | Change treasurer |

### Investors:
| Function | Description |
|----------|-------------|
| `buyTokens()` | Purchase tokens (send ETH with transaction) |

### View Functions:
| Function | Description |
|----------|-------------|
| `calculateTokenAmount(eth)` | How many tokens for X ETH |
| `availableTokens()` | Tokens available for sale |
| `totalRaised` | Total ETH collected |
| `totalTokensSold` | Total FRPE sold |

---

## Mainnet Deployment

When ready for production:

1. Add Base Mainnet to MetaMask:
   - RPC URL: `https://mainnet.base.org`
   - Chain ID: `8453`
   - Explorer: `https://basescan.org`

2. Get real ETH on Base (bridge from Ethereum)
3. Follow the same deployment steps
4. Update `frontend/lib/contract.ts` with the mainnet address

---

## Troubleshooting

**"Insufficient funds"**
- Get testnet ETH from [base.org/faucet](https://www.base.org/faucet)

**"Transaction reverted"**  
- Check you're on the correct network (Base Sepolia)
- Ensure initial supply is not zero

**MetaMask not connecting**
- Refresh Remix page
- Make sure MetaMask is unlocked
- Try disconnecting and reconnecting

---

## Contract Functions Reference

| Function | Access | Description |
|----------|--------|-------------|
| `transfer` | Whitelisted | Transfer tokens |
| `approve` | Any | Approve spender |
| `transferFrom` | Whitelisted | Transfer on behalf |
| `addWhitelist` | Owner | Add investor to whitelist |
| `removeWhitelist` | Owner | Remove from whitelist |
| `addWhitelistBatch` | Owner | Bulk whitelist addresses |
| `mint` | Owner | Create new tokens |
| `burn` | Any | Destroy own tokens |
| `transferOwnership` | Owner | Change contract owner |

