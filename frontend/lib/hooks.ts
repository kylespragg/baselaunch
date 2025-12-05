"use client";

import { useReadContract, useAccount } from "wagmi";
import { formatUnits } from "viem";
import { FRACTIONAL_PE_ABI, FRACTIONAL_PE_SALE_ABI, getContractAddress, getSaleContractAddress, TOKEN_METADATA } from "./contract";

// Poll every 30 seconds instead of every block to avoid rate limiting
const POLL_INTERVAL = 30_000;

/**
 * Hook to get token data from the contract
 * Auto-refreshes every 30 seconds (not every block to avoid rate limits)
 */
export function useTokenData() {
  const { chain } = useAccount();
  const contractAddress = chain ? getContractAddress(chain.id) : null;

  // Get total supply
  const { data: totalSupply, isLoading: isLoadingSupply, refetch: refetchSupply } = useReadContract({
    address: contractAddress ?? undefined,
    abi: FRACTIONAL_PE_ABI,
    functionName: "totalSupply",
    query: {
      refetchInterval: POLL_INTERVAL,
      staleTime: POLL_INTERVAL - 5000,
    },
  });

  // Get treasurer address
  const { data: treasurer, refetch: refetchTreasurer } = useReadContract({
    address: contractAddress ?? undefined,
    abi: FRACTIONAL_PE_ABI,
    functionName: "treasurer",
    query: {
      refetchInterval: POLL_INTERVAL,
      staleTime: POLL_INTERVAL - 5000,
    },
  });

  // Get treasurer's balance (treasury)
  const { data: treasuryBalance, isLoading: isLoadingTreasury, refetch: refetchTreasury } = useReadContract({
    address: contractAddress ?? undefined,
    abi: FRACTIONAL_PE_ABI,
    functionName: "balanceOf",
    args: treasurer ? [treasurer] : undefined,
    query: {
      refetchInterval: POLL_INTERVAL,
      staleTime: POLL_INTERVAL - 5000,
      enabled: !!treasurer,
    },
  });

  // Calculate tokens sold (total supply - treasury balance)
  const tokensSold = totalSupply && treasuryBalance
    ? (totalSupply as bigint) - (treasuryBalance as bigint)
    : BigInt(0);

  // Calculate funding percentage
  const fundingPercentage = totalSupply && (totalSupply as bigint) > BigInt(0)
    ? Number((tokensSold * BigInt(10000)) / (totalSupply as bigint)) / 100
    : 0;

  // Format values for display
  const formattedTotalSupply = totalSupply
    ? formatUnits(totalSupply as bigint, TOKEN_METADATA.decimals)
    : "0";

  const formattedTreasury = treasuryBalance
    ? formatUnits(treasuryBalance as bigint, TOKEN_METADATA.decimals)
    : "0";

  const formattedSold = formatUnits(tokensSold, TOKEN_METADATA.decimals);

  // Manual refetch function
  const refetchAll = () => {
    refetchSupply();
    refetchTreasurer();
    refetchTreasury();
  };

  return {
    totalSupply: formattedTotalSupply,
    treasuryBalance: formattedTreasury,
    tokensSold: formattedSold,
    fundingPercentage,
    treasurer: treasurer as string | undefined,
    isLoading: isLoadingSupply || isLoadingTreasury,
    isConnected: !!contractAddress,
    refetchAll,
  };
}

/**
 * Hook to get user's token balance and whitelist status
 * Auto-refreshes every 30 seconds (not every block to avoid rate limits)
 */
export function useUserTokenData() {
  const { address, chain } = useAccount();
  const contractAddress = chain ? getContractAddress(chain.id) : null;

  // Get user's balance
  const { data: balance, isLoading: isLoadingBalance, refetch: refetchBalance } = useReadContract({
    address: contractAddress ?? undefined,
    abi: FRACTIONAL_PE_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: {
      refetchInterval: POLL_INTERVAL,
      staleTime: POLL_INTERVAL - 5000,
      enabled: !!address && !!contractAddress,
    },
  });

  // Get user's whitelist status
  const { data: isWhitelisted, isLoading: isLoadingWhitelist, refetch: refetchWhitelist } = useReadContract({
    address: contractAddress ?? undefined,
    abi: FRACTIONAL_PE_ABI,
    functionName: "isWhitelisted",
    args: address ? [address] : undefined,
    query: {
      refetchInterval: POLL_INTERVAL,
      staleTime: POLL_INTERVAL - 5000,
      enabled: !!address && !!contractAddress,
    },
  });

  const formattedBalance = balance
    ? formatUnits(balance as bigint, TOKEN_METADATA.decimals)
    : "0";

  return {
    balance: formattedBalance,
    rawBalance: balance as bigint | undefined,
    isWhitelisted: isWhitelisted as boolean | undefined,
    isLoading: isLoadingBalance || isLoadingWhitelist,
    refetchBalance,
    refetchWhitelist,
  };
}

/**
 * Hook to get sale contract data
 * Auto-refreshes every 30 seconds
 */
export function useSaleData() {
  const { chain } = useAccount();
  const saleContractAddress = chain ? getSaleContractAddress(chain.id) : null;

  // Get sale stats
  const { data: saleStats, isLoading: isLoadingStats, refetch: refetchStats } = useReadContract({
    address: saleContractAddress ?? undefined,
    abi: FRACTIONAL_PE_SALE_ABI,
    functionName: "getSaleStats",
    query: {
      refetchInterval: POLL_INTERVAL,
      staleTime: POLL_INTERVAL - 5000,
      enabled: !!saleContractAddress,
    },
  });

  // Get token price
  const { data: tokenPrice, refetch: refetchPrice } = useReadContract({
    address: saleContractAddress ?? undefined,
    abi: FRACTIONAL_PE_SALE_ABI,
    functionName: "tokenPriceWei",
    query: {
      refetchInterval: POLL_INTERVAL,
      staleTime: POLL_INTERVAL - 5000,
      enabled: !!saleContractAddress,
    },
  });

  // Get available tokens
  const { data: availableTokens, refetch: refetchAvailable } = useReadContract({
    address: saleContractAddress ?? undefined,
    abi: FRACTIONAL_PE_SALE_ABI,
    functionName: "availableTokens",
    query: {
      refetchInterval: POLL_INTERVAL,
      staleTime: POLL_INTERVAL - 5000,
      enabled: !!saleContractAddress,
    },
  });

  // Parse sale stats: [raised, tokensSold, investors, available, price, isActive]
  const stats = saleStats as [bigint, bigint, bigint, bigint, bigint, boolean] | undefined;
  
  const totalRaised = stats ? formatUnits(stats[0], 18) : "0";
  const totalTokensSold = stats ? formatUnits(stats[1], 18) : "0";
  const totalInvestors = stats ? Number(stats[2]) : 0;
  const available = availableTokens ? formatUnits(availableTokens as bigint, 18) : "0";
  const priceWei = tokenPrice ? (tokenPrice as bigint) : BigInt(0);
  const priceEth = priceWei > 0 ? formatUnits(priceWei, 18) : "0";
  const saleActive = stats ? stats[5] : false;

  const refetchAll = () => {
    refetchStats();
    refetchPrice();
    refetchAvailable();
  };

  return {
    totalRaised,
    totalTokensSold,
    totalInvestors,
    availableTokens: available,
    tokenPriceEth: priceEth,
    saleActive,
    isLoading: isLoadingStats,
    isConnected: !!saleContractAddress,
    refetchAll,
  };
}

/**
 * Format large numbers with commas
 */
export function formatNumber(value: string | number): string {
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (isNaN(num)) return "0";
  return num.toLocaleString("en-US", { maximumFractionDigits: 0 });
}

