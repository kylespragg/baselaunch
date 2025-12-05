"use client";

import { useState } from "react";
import { useTokenData, useUserTokenData, formatNumber } from "@/lib/hooks";
import { useAccount } from "wagmi";

/**
 * Live token statistics from the blockchain
 */
export function LiveTokenStats() {
  const { isConnected: walletConnected } = useAccount();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { 
    totalSupply, 
    treasuryBalance, 
    tokensSold, 
    fundingPercentage, 
    isLoading,
    isConnected: contractConnected,
    refetchAll 
  } = useTokenData();
  
  const { balance, isWhitelisted, refetchBalance } = useUserTokenData();

  const handleRefresh = async () => {
    setIsRefreshing(true);
    refetchAll();
    refetchBalance();
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  if (!walletConnected) {
    return (
      <div className="glass-card p-6">
        <div className="text-center text-slate-400">
          <p>Connect wallet to see live token data</p>
        </div>
      </div>
    );
  }

  if (!contractConnected) {
    return (
      <div className="glass-card p-6">
        <div className="text-center text-slate-400">
          <p>Switch to Base Sepolia to view contract data</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="glass-card p-6">
        <div className="flex items-center justify-center gap-3">
          <div className="w-5 h-5 border-2 border-electric-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-slate-400">Loading live data...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
          <span className="text-sm font-medium text-emerald-400">Live from Blockchain</span>
        </div>
        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="p-2 hover:bg-navy-700 rounded-lg transition-colors disabled:opacity-50"
          title="Refresh data"
        >
          <svg
            className={`w-4 h-4 text-slate-400 ${isRefreshing ? 'animate-spin' : ''}`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
            <path d="M21 3v5h-5" />
          </svg>
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="p-4 bg-navy-700/30 rounded-xl">
          <p className="text-xs text-slate-500 mb-1">Total Supply</p>
          <p className="text-lg font-bold text-white number-display">
            {formatNumber(totalSupply)}
          </p>
          <p className="text-xs text-slate-500">FRPE</p>
        </div>

        <div className="p-4 bg-navy-700/30 rounded-xl">
          <p className="text-xs text-slate-500 mb-1">Treasury Balance</p>
          <p className="text-lg font-bold text-electric-400 number-display">
            {formatNumber(treasuryBalance)}
          </p>
          <p className="text-xs text-slate-500">FRPE available</p>
        </div>

        <div className="p-4 bg-navy-700/30 rounded-xl">
          <p className="text-xs text-slate-500 mb-1">Tokens Distributed</p>
          <p className="text-lg font-bold text-gold-400 number-display">
            {formatNumber(tokensSold)}
          </p>
          <p className="text-xs text-slate-500">FRPE sold</p>
        </div>

        <div className="p-4 bg-navy-700/30 rounded-xl">
          <p className="text-xs text-slate-500 mb-1">Distribution</p>
          <p className="text-lg font-bold text-white number-display">
            {fundingPercentage.toFixed(1)}%
          </p>
          <p className="text-xs text-slate-500">of total supply</p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-slate-400">Token Distribution Progress</span>
          <span className="text-white font-medium number-display">
            {fundingPercentage.toFixed(2)}%
          </span>
        </div>
        <div className="h-3 bg-navy-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-electric-500 to-gold-400 rounded-full transition-all duration-1000"
            style={{ width: `${Math.min(fundingPercentage, 100)}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-slate-500 mt-2">
          <span className="number-display">{formatNumber(tokensSold)} distributed</span>
          <span className="number-display">{formatNumber(totalSupply)} total</span>
        </div>
      </div>

      {/* User Stats */}
      <div className="pt-4 border-t border-navy-600/50">
        <h4 className="text-sm font-medium text-slate-400 mb-3">Your Wallet</h4>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-2xl font-bold text-white number-display">
              {formatNumber(balance)} <span className="text-sm text-slate-400">FRPE</span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            {isWhitelisted === undefined ? (
              <span className="px-3 py-1 bg-slate-500/20 text-slate-400 text-sm rounded-full border border-slate-500/30">
                Checking...
              </span>
            ) : isWhitelisted ? (
              <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 text-sm rounded-full border border-emerald-500/30">
                ✓ Whitelisted
              </span>
            ) : (
              <span className="px-3 py-1 bg-red-500/20 text-red-400 text-sm rounded-full border border-red-500/30">
                Not Whitelisted
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Compact version for sidebar/cards
 */
export function LiveTokenStatsCompact() {
  const { isConnected: walletConnected } = useAccount();
  const { tokensSold, fundingPercentage, isConnected } = useTokenData();
  const { balance, isWhitelisted } = useUserTokenData();

  if (!walletConnected || !isConnected) {
    return null;
  }

  return (
    <div className="p-4 bg-navy-700/30 rounded-xl border border-navy-600/50">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
        <span className="text-xs text-emerald-400">Live Data</span>
      </div>
      
      <div className="space-y-2">
        <div className="flex justify-between">
          <span className="text-xs text-slate-400">Distributed</span>
          <span className="text-xs text-white number-display">{formatNumber(tokensSold)} FRPE</span>
        </div>
        <div className="flex justify-between">
          <span className="text-xs text-slate-400">Your Balance</span>
          <span className="text-xs text-white number-display">{formatNumber(balance)} FRPE</span>
        </div>
        <div className="flex justify-between">
          <span className="text-xs text-slate-400">Status</span>
          <span className={`text-xs ${isWhitelisted ? 'text-emerald-400' : 'text-red-400'}`}>
            {isWhitelisted ? 'Whitelisted' : 'Not Whitelisted'}
          </span>
        </div>
      </div>

      {/* Mini progress bar */}
      <div className="mt-3">
        <div className="h-1.5 bg-navy-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-electric-500 to-gold-400 rounded-full"
            style={{ width: `${Math.min(fundingPercentage, 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
}

