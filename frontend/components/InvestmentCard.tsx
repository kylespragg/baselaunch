"use client";

import Link from "next/link";
import { useSaleData, formatNumber } from "@/lib/hooks";

export interface Fund {
  id: string;
  name: string;
  company: string;
  sector: string;
  targetRaise: string;
  minInvestment: string;
  tokenPrice: string;
  totalTokens: string;
  soldTokens: string;
  description: string;
  highlights: string[];
  status: "open" | "closing-soon" | "closed";
}

interface InvestmentCardProps {
  fund: Fund;
}

/**
 * Investment card displaying PE fund opportunity
 * Shows LIVE blockchain data when connected
 */
export function InvestmentCard({ fund }: InvestmentCardProps) {
  // Get live data from blockchain
  const { totalTokensSold, availableTokens, tokenPriceEth, isConnected } = useSaleData();
  
  // Use live data if connected, otherwise use static fund data
  const soldTokens = isConnected ? parseFloat(totalTokensSold) : parseInt(fund.soldTokens.replace(/,/g, ""));
  const totalTokens = isConnected 
    ? parseFloat(totalTokensSold) + parseFloat(availableTokens)
    : parseInt(fund.totalTokens.replace(/,/g, ""));
  const soldPercentage = totalTokens > 0 ? (soldTokens / totalTokens) * 100 : 0;
  const displayPrice = isConnected ? tokenPriceEth : fund.tokenPrice;

  const statusColors = {
    open: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    "closing-soon": "bg-gold-500/20 text-gold-400 border-gold-500/30",
    closed: "bg-slate-500/20 text-slate-400 border-slate-500/30",
  };

  const statusLabels = {
    open: "Open",
    "closing-soon": "Closing Soon",
    closed: "Closed",
  };

  return (
    <div className="glass-card-hover p-6 flex flex-col h-full">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span
              className={`px-2.5 py-0.5 text-xs font-medium rounded-full border ${statusColors[fund.status]}`}
            >
              {statusLabels[fund.status]}
            </span>
            <span className="px-2.5 py-0.5 text-xs font-medium rounded-full bg-navy-600/50 text-slate-400 border border-navy-500">
              {fund.sector}
            </span>
          </div>
          <h3 className="text-xl font-bold text-white mt-2">{fund.name}</h3>
          <p className="text-sm text-slate-400">{fund.company}</p>
        </div>
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-electric-500/20 to-gold-500/20 flex items-center justify-center border border-navy-600">
          <span className="text-xl font-bold text-gradient">
            {fund.name.charAt(0)}
          </span>
        </div>
      </div>

      {/* Description */}
      <p className="text-sm text-slate-400 mb-4 line-clamp-2">
        {fund.description}
      </p>

      {/* Highlights */}
      <div className="flex flex-wrap gap-2 mb-4">
        {fund.highlights.slice(0, 3).map((highlight, i) => (
          <span
            key={i}
            className="px-2 py-1 text-xs bg-navy-700/50 text-slate-300 rounded-md"
          >
            {highlight}
          </span>
        ))}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="p-3 bg-navy-700/30 rounded-xl">
          <p className="text-xs text-slate-500 mb-1">Target Raise</p>
          <p className="text-lg font-bold text-white number-display">
            {fund.targetRaise}
          </p>
        </div>
        <div className="p-3 bg-navy-700/30 rounded-xl">
          <p className="text-xs text-slate-500 mb-1">Min Investment</p>
          <p className="text-lg font-bold text-gold-400 number-display">
            {fund.minInvestment}
          </p>
        </div>
      </div>

      {/* Progress */}
      <div className="mb-4">
        {isConnected && (
          <div className="flex items-center gap-1.5 mb-2">
            <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
            <span className="text-xs text-emerald-400">Live</span>
          </div>
        )}
        <div className="flex justify-between text-sm mb-2">
          <span className="text-slate-400">Funding Progress</span>
          <span className="text-white font-medium number-display">
            {soldPercentage.toFixed(1)}%
          </span>
        </div>
        <div className="h-2 bg-navy-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-electric-500 to-electric-400 rounded-full transition-all duration-500"
            style={{ width: `${Math.min(soldPercentage, 100)}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-slate-500 mt-1">
          <span className="number-display">{isConnected ? formatNumber(soldTokens) : fund.soldTokens} FRPE sold</span>
          <span className="number-display">{isConnected ? formatNumber(totalTokens) : fund.totalTokens} total</span>
        </div>
      </div>

      {/* Token Price & CTA */}
      <div className="mt-auto pt-4 border-t border-navy-600/50">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500">Token Price</p>
            <p className="text-xl font-bold text-white number-display">
              {displayPrice}
              <span className="text-sm text-slate-400 ml-1">ETH</span>
            </p>
          </div>
          {fund.status !== "closed" ? (
            <Link
              href={`/invest?fund=${fund.id}`}
              className="btn-primary text-sm px-5 py-2.5"
            >
              Invest Now
            </Link>
          ) : (
            <button
              disabled
              className="px-5 py-2.5 bg-navy-700 text-slate-500 font-semibold rounded-xl cursor-not-allowed"
            >
              Closed
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Sample fund data for demo purposes
 */
export const SAMPLE_FUNDS: Fund[] = [
  {
    id: "aurora-series-a",
    name: "Aurora AI Series A",
    company: "Aurora Technologies Inc.",
    sector: "AI/ML",
    targetRaise: "1 ETH",
    minInvestment: "0.0001 ETH",
    tokenPrice: "0.0001",
    totalTokens: "10,000,000",
    soldTokens: "0",
    description:
      "Next-generation AI infrastructure platform enabling enterprise-scale machine learning deployments with 10x cost efficiency. Built on Base L2 for low-cost, fast transactions.",
    highlights: ["Live on Base", "SEC Reg A+ Compliant", "Whitelist Enforced"],
    status: "open",
  },
];

