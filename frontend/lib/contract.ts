import { Address } from "viem";

/**
 * FractionalPE Security Token Contract ABI
 * Essential functions for frontend interaction
 */
export const FRACTIONAL_PE_ABI = [
  // Read functions
  {
    inputs: [],
    name: "name",
    outputs: [{ type: "string" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "symbol",
    outputs: [{ type: "string" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "decimals",
    outputs: [{ type: "uint8" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "totalSupply",
    outputs: [{ type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "account", type: "address" }],
    name: "balanceOf",
    outputs: [{ type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "account", type: "address" }],
    name: "isWhitelisted",
    outputs: [{ type: "bool" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "treasurer",
    outputs: [{ type: "address" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "reservePool",
    outputs: [{ type: "address" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "totalMinted",
    outputs: [{ type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "totalBurned",
    outputs: [{ type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "totalRedeemed",
    outputs: [{ type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "totalDistributed",
    outputs: [{ type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "redemptionsEnabled",
    outputs: [{ type: "bool" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "redemptionPriceWei",
    outputs: [{ type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "getTokenStats",
    outputs: [
      { name: "_totalSupply", type: "uint256" },
      { name: "_totalMinted", type: "uint256" },
      { name: "_totalBurned", type: "uint256" },
      { name: "_totalRedeemed", type: "uint256" },
      { name: "_treasuryBalance", type: "uint256" },
      { name: "_reserveBalance", type: "uint256" },
      { name: "_circulatingSupply", type: "uint256" },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { name: "owner", type: "address" },
      { name: "spender", type: "address" },
    ],
    name: "allowance",
    outputs: [{ type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { name: "from", type: "address" },
      { name: "to", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    name: "detectTransferRestriction",
    outputs: [{ type: "uint8" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "restrictionCode", type: "uint8" }],
    name: "messageForTransferRestriction",
    outputs: [{ type: "string" }],
    stateMutability: "pure",
    type: "function",
  },
  // Write functions
  {
    inputs: [
      { name: "to", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    name: "transfer",
    outputs: [{ type: "bool" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { name: "from", type: "address" },
      { name: "to", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    name: "transferFrom",
    outputs: [{ type: "bool" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { name: "spender", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    name: "approve",
    outputs: [{ type: "bool" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  // Events
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "from", type: "address" },
      { indexed: true, name: "to", type: "address" },
      { indexed: false, name: "value", type: "uint256" },
    ],
    name: "Transfer",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "owner", type: "address" },
      { indexed: true, name: "spender", type: "address" },
      { indexed: false, name: "value", type: "uint256" },
    ],
    name: "Approval",
    type: "event",
  },
] as const;

/**
 * Token Contract addresses by chain (V2)
 */
export const CONTRACT_ADDRESSES: Record<number, Address> = {
  // Base Mainnet
  8453: "0x0000000000000000000000000000000000000000" as Address,
  // Base Sepolia (Testnet) - V2 with reserve pool & redemption
  84532: "0xdBAF39777A34A57562c97c484f312d3e5C547700" as Address,
};

/**
 * Sale Contract addresses by chain (V2)
 */
export const SALE_CONTRACT_ADDRESSES: Record<number, Address> = {
  // Base Mainnet
  8453: "0x0000000000000000000000000000000000000000" as Address,
  // Base Sepolia (Testnet) - V2 with treasurer restrictions
  84532: "0xf36688BC28725c67A5Fea5fac712752E81511A9C" as Address,
};

/**
 * Get sale contract address for a specific chain
 */
export function getSaleContractAddress(chainId: number): Address | null {
  return SALE_CONTRACT_ADDRESSES[chainId] || null;
}

/**
 * FractionalPE Sale Contract ABI
 */
export const FRACTIONAL_PE_SALE_ABI = [
  {
    inputs: [],
    name: "buyTokens",
    outputs: [],
    stateMutability: "payable",
    type: "function",
  },
  {
    inputs: [{ name: "ethAmount", type: "uint256" }],
    name: "calculateTokenAmount",
    outputs: [{ type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "tokenAmount", type: "uint256" }],
    name: "calculateEthAmount",
    outputs: [{ type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "availableTokens",
    outputs: [{ type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "tokenPriceWei",
    outputs: [{ type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "saleActive",
    outputs: [{ type: "bool" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "totalRaised",
    outputs: [{ type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "totalTokensSold",
    outputs: [{ type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "totalInvestors",
    outputs: [{ type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "treasurer",
    outputs: [{ type: "address" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "buyer", type: "address" }],
    name: "getBuyerInfo",
    outputs: [
      { name: "tokens", type: "uint256" },
      { name: "eth", type: "uint256" },
      { name: "isInvestor", type: "bool" },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "buyer", type: "address" }],
    name: "canBuy",
    outputs: [
      { type: "bool" },
      { type: "string" },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "getSaleStats",
    outputs: [
      { name: "raised", type: "uint256" },
      { name: "tokensSold", type: "uint256" },
      { name: "investors", type: "uint256" },
      { name: "available", type: "uint256" },
      { name: "price", type: "uint256" },
      { name: "isActive", type: "bool" },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: "buyer", type: "address" },
      { indexed: false, name: "ethAmount", type: "uint256" },
      { indexed: false, name: "tokenAmount", type: "uint256" },
      { indexed: false, name: "timestamp", type: "uint256" },
    ],
    name: "TokensPurchased",
    type: "event",
  },
] as const;

/**
 * Get contract address for a specific chain
 */
export function getContractAddress(chainId: number): Address | null {
  return CONTRACT_ADDRESSES[chainId] || null;
}

/**
 * Token metadata for display
 */
export const TOKEN_METADATA = {
  name: "FractionalPE Security Token",
  symbol: "FRPE",
  decimals: 18,
  description:
    "Tokenized fractional ownership in high-grade Private Equity seed rounds",
};

/**
 * Format token amount for display
 */
export function formatTokenAmount(amount: bigint, decimals = 18): string {
  const divisor = BigInt(10 ** decimals);
  const integerPart = amount / divisor;
  const fractionalPart = amount % divisor;
  
  if (fractionalPart === BigInt(0)) {
    return integerPart.toLocaleString();
  }
  
  const fractionalStr = fractionalPart.toString().padStart(decimals, "0");
  const trimmedFractional = fractionalStr.slice(0, 4).replace(/0+$/, "");
  
  if (trimmedFractional === "") {
    return integerPart.toLocaleString();
  }
  
  return `${integerPart.toLocaleString()}.${trimmedFractional}`;
}

/**
 * Parse token amount from user input
 */
export function parseTokenAmount(value: string, decimals = 18): bigint {
  const [integerPart, fractionalPart = ""] = value.split(".");
  const paddedFractional = fractionalPart.padEnd(decimals, "0").slice(0, decimals);
  const fullValue = integerPart + paddedFractional;
  return BigInt(fullValue);
}

