import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { base, baseSepolia } from "wagmi/chains";

/**
 * Wagmi configuration for FractionalPE
 * Supports Base Mainnet and Base Sepolia (testnet)
 */
export const config = getDefaultConfig({
  appName: "FractionalPE",
  projectId: process.env.NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID || "demo",
  chains: [base, baseSepolia],
  ssr: true,
});

/**
 * Supported chain IDs
 */
export const SUPPORTED_CHAINS = {
  BASE_MAINNET: base.id,
  BASE_SEPOLIA: baseSepolia.id,
} as const;

/**
 * Default chain for the application
 * Change to BASE_MAINNET for production
 */
export const DEFAULT_CHAIN = baseSepolia;

