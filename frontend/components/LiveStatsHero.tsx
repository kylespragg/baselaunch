"use client";

import { useTokenData, useUserTokenData, formatNumber } from "@/lib/hooks";
import { useAccount } from "wagmi";

/**
 * Live stats for the hero section - shows blockchain data when connected
 */
export function LiveStatsHero() {
  const { isConnected: walletConnected } = useAccount();
  const { totalSupply, tokensSold, fundingPercentage, isConnected } = useTokenData();
  const { balance, isWhitelisted } = useUserTokenData();

  // Show static demo stats if not connected
  if (!walletConnected || !isConnected) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {[
          { value: "$17.5M", label: "Total Raised" },
          { value: "2,450+", label: "Investors" },
          { value: "12", label: "Active Funds" },
          { value: "127%", label: "Avg. Returns" },
        ].map((stat, i) => (
          <div key={i} className="glass-card p-6 text-center">
            <p className="text-3xl md:text-4xl font-bold text-white number-display mb-1">
              {stat.value}
            </p>
            <p className="text-sm text-slate-400">{stat.label}</p>
          </div>
        ))}
      </div>
    );
  }

  // Show live blockchain stats when connected
  return (
    <div className="space-y-4">
      {/* Live indicator */}
      <div className="flex items-center justify-center gap-2">
        <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
        <span className="text-sm text-emerald-400">Live Blockchain Data</span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="glass-card p-6 text-center">
          <p className="text-3xl md:text-4xl font-bold text-white number-display mb-1">
            {formatNumber(totalSupply)}
          </p>
          <p className="text-sm text-slate-400">Total FRPE Supply</p>
        </div>

        <div className="glass-card p-6 text-center">
          <p className="text-3xl md:text-4xl font-bold text-gold-400 number-display mb-1">
            {formatNumber(tokensSold)}
          </p>
          <p className="text-sm text-slate-400">Tokens Distributed</p>
        </div>

        <div className="glass-card p-6 text-center">
          <p className="text-3xl md:text-4xl font-bold text-electric-400 number-display mb-1">
            {formatNumber(balance)}
          </p>
          <p className="text-sm text-slate-400">Your FRPE Balance</p>
        </div>

        <div className="glass-card p-6 text-center">
          <p className="text-3xl md:text-4xl font-bold text-white number-display mb-1">
            {isWhitelisted ? (
              <span className="text-emerald-400">✓ Yes</span>
            ) : (
              <span className="text-red-400">✗ No</span>
            )}
          </p>
          <p className="text-sm text-slate-400">Whitelisted</p>
        </div>
      </div>

      {/* Distribution progress */}
      <div className="glass-card p-4">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-slate-400">Token Distribution</span>
          <span className="text-white font-medium number-display">
            {fundingPercentage.toFixed(2)}%
          </span>
        </div>
        <div className="h-2 bg-navy-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-electric-500 to-gold-400 rounded-full transition-all duration-1000"
            style={{ width: `${Math.min(fundingPercentage, 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
}

