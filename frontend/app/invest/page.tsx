"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ConnectWallet } from "@/components/ConnectWallet";
import { InvestmentCard, SAMPLE_FUNDS, Fund } from "@/components/InvestmentCard";
import { TokenPurchase } from "@/components/TokenPurchase";
import { LiveTokenStats } from "@/components/LiveTokenStats";
import { useSaleData, formatNumber } from "@/lib/hooks";

function InvestPageContent() {
  const searchParams = useSearchParams();
  const fundId = searchParams.get("fund");
  const [selectedFund, setSelectedFund] = useState<Fund | null>(null);
  const [filterSector, setFilterSector] = useState<string>("all");
  
  // Get live sale data from blockchain
  const { totalTokensSold, availableTokens, totalInvestors, tokenPriceEth, saleActive, isConnected: saleConnected, refetchAll: refetchSale } = useSaleData();

  useEffect(() => {
    if (fundId) {
      const fund = SAMPLE_FUNDS.find((f) => f.id === fundId);
      if (fund) setSelectedFund(fund);
    }
  }, [fundId]);

  // Get unique sectors
  const sectors = ["all", ...new Set(SAMPLE_FUNDS.map((f) => f.sector))];

  // Filter funds
  const filteredFunds =
    filterSector === "all"
      ? SAMPLE_FUNDS
      : SAMPLE_FUNDS.filter((f) => f.sector === filterSector);

  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-navy-950/80 backdrop-blur-lg border-b border-navy-800/50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-electric-500 to-gold-500 flex items-center justify-center">
              <span className="text-xl font-bold text-white">F</span>
            </div>
            <span className="text-xl font-bold text-white">
              Fractional<span className="text-gradient">PE</span>
            </span>
          </Link>

          <ConnectWallet />
        </div>
      </nav>

      <main className="pt-24 pb-12 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors mb-4"
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
              Back to Home
            </Link>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
              Investment Opportunities
            </h1>
            <p className="text-slate-400">
              Browse and invest in curated private equity opportunities
            </p>
          </div>

          {/* Live Blockchain Data */}
          <div className="mb-8">
            <LiveTokenStats />
          </div>

          {selectedFund ? (
            /* Selected Fund View */
            <div className="grid lg:grid-cols-5 gap-8">
              {/* Fund Details */}
              <div className="lg:col-span-3">
                <div className="glass-card p-8">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-6">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span
                          className={`px-3 py-1 text-xs font-medium rounded-full border ${
                            selectedFund.status === "open"
                              ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                              : selectedFund.status === "closing-soon"
                              ? "bg-gold-500/20 text-gold-400 border-gold-500/30"
                              : "bg-slate-500/20 text-slate-400 border-slate-500/30"
                          }`}
                        >
                          {selectedFund.status === "open"
                            ? "Open"
                            : selectedFund.status === "closing-soon"
                            ? "Closing Soon"
                            : "Closed"}
                        </span>
                        <span className="px-3 py-1 text-xs font-medium rounded-full bg-navy-600/50 text-slate-400 border border-navy-500">
                          {selectedFund.sector}
                        </span>
                      </div>
                      <h2 className="text-2xl font-bold text-white">
                        {selectedFund.name}
                      </h2>
                      <p className="text-slate-400">{selectedFund.company}</p>
                    </div>
                    <button
                      onClick={() => setSelectedFund(null)}
                      className="p-2 hover:bg-navy-700 rounded-lg transition-colors"
                    >
                      <svg
                        className="w-5 h-5 text-slate-400"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M18 6L6 18M6 6l12 12" />
                      </svg>
                    </button>
                  </div>

                  {/* Description */}
                  <div className="mb-6">
                    <h3 className="text-sm font-medium text-slate-400 mb-2">
                      About This Opportunity
                    </h3>
                    <p className="text-slate-300">{selectedFund.description}</p>
                  </div>

                  {/* Highlights */}
                  <div className="mb-6">
                    <h3 className="text-sm font-medium text-slate-400 mb-3">
                      Key Highlights
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedFund.highlights.map((highlight, i) => (
                        <span
                          key={i}
                          className="px-3 py-1.5 bg-navy-700/50 text-slate-300 rounded-lg text-sm"
                        >
                          {highlight}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <div className="p-4 bg-navy-700/30 rounded-xl">
                      <p className="text-xs text-slate-500 mb-1">Target Raise</p>
                      <p className="text-xl font-bold text-white number-display">
                        {selectedFund.targetRaise}
                      </p>
                    </div>
                    <div className="p-4 bg-navy-700/30 rounded-xl">
                      <p className="text-xs text-slate-500 mb-1">
                        Min Investment
                      </p>
                      <p className="text-xl font-bold text-gold-400 number-display">
                        {selectedFund.minInvestment}
                      </p>
                    </div>
                    <div className="p-4 bg-navy-700/30 rounded-xl">
                      <p className="text-xs text-slate-500 mb-1">Token Price</p>
                      <p className="text-xl font-bold text-white number-display">
                        {saleConnected ? tokenPriceEth : selectedFund.tokenPrice} ETH
                      </p>
                      {saleConnected && (
                        <p className="text-xs text-emerald-400 mt-1">Live</p>
                      )}
                    </div>
                    <div className="p-4 bg-navy-700/30 rounded-xl">
                      <p className="text-xs text-slate-500 mb-1">Available</p>
                      <p className="text-xl font-bold text-white number-display">
                        {saleConnected ? formatNumber(availableTokens) : selectedFund.totalTokens}
                      </p>
                      {saleConnected && (
                        <p className="text-xs text-slate-500">FRPE</p>
                      )}
                    </div>
                  </div>

                  {/* Progress - Live from Blockchain */}
                  <div>
                    {saleConnected && (
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                        <span className="text-xs text-emerald-400">Live from Blockchain</span>
                        <button
                          onClick={refetchSale}
                          className="ml-auto text-xs text-slate-400 hover:text-white transition-colors"
                        >
                          Refresh
                        </button>
                      </div>
                    )}
                    {(() => {
                      // Use live data if connected, otherwise use static fund data
                      const soldTokens = saleConnected ? parseFloat(totalTokensSold) : parseInt(selectedFund.soldTokens.replace(/,/g, ""));
                      const totalTokens = saleConnected 
                        ? parseFloat(totalTokensSold) + parseFloat(availableTokens)
                        : parseInt(selectedFund.totalTokens.replace(/,/g, ""));
                      const percentage = totalTokens > 0 ? (soldTokens / totalTokens) * 100 : 0;
                      
                      return (
                        <>
                          <div className="flex justify-between text-sm mb-2">
                            <span className="text-slate-400">Funding Progress</span>
                            <span className="text-white font-medium number-display">
                              {percentage.toFixed(1)}%
                            </span>
                          </div>
                          <div className="h-3 bg-navy-700 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-electric-500 to-electric-400 rounded-full transition-all duration-500"
                              style={{ width: `${Math.min(percentage, 100)}%` }}
                            />
                          </div>
                          <div className="flex justify-between text-xs text-slate-500 mt-2">
                            <span className="number-display">
                              {saleConnected ? formatNumber(totalTokensSold) : selectedFund.soldTokens} FRPE sold
                            </span>
                            <span className="number-display">
                              {saleConnected ? formatNumber(totalTokens) : selectedFund.totalTokens} total
                            </span>
                          </div>
                          {saleConnected && (
                            <div className="mt-3 pt-3 border-t border-navy-600/50 grid grid-cols-2 gap-4 text-xs">
                              <div>
                                <span className="text-slate-500">Available:</span>
                                <span className="text-white ml-2 number-display">{formatNumber(availableTokens)} FRPE</span>
                              </div>
                              <div>
                                <span className="text-slate-500">Investors:</span>
                                <span className="text-white ml-2 number-display">{totalInvestors}</span>
                              </div>
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </div>
                </div>

                {/* Legal Disclaimer */}
                <div className="mt-6 p-4 bg-navy-800/50 border border-navy-700 rounded-xl">
                  <div className="flex items-start gap-3">
                    <svg
                      className="w-5 h-5 text-slate-500 flex-shrink-0 mt-0.5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 16v-4M12 8h.01" />
                    </svg>
                    <p className="text-xs text-slate-500">
                      FRPE tokens represent fractional ownership in a tokenized
                      SPV structure. All investments are subject to risk,
                      including loss of principal. Securities are offered under
                      SEC Regulation A+ (Tier 2). Transfer of tokens is
                      restricted to KYC/AML verified addresses only.
                    </p>
                  </div>
                </div>
              </div>

              {/* Purchase Panel */}
              <div className="lg:col-span-2">
                <div className="sticky top-24">
                  <TokenPurchase
                    fund={selectedFund}
                    onSuccess={() => {
                      // Refresh sale data after purchase
                      refetchSale();
                    }}
                  />
                </div>
              </div>
            </div>
          ) : (
            /* Fund List View */
            <>
              {/* Filters */}
              <div className="flex flex-wrap items-center gap-4 mb-8">
                <span className="text-sm text-slate-400">Filter by:</span>
                <div className="flex flex-wrap gap-2">
                  {sectors.map((sector) => (
                    <button
                      key={sector}
                      onClick={() => setFilterSector(sector)}
                      className={`px-4 py-2 text-sm rounded-lg transition-all ${
                        filterSector === sector
                          ? "bg-electric-500 text-white"
                          : "bg-navy-700/50 text-slate-400 hover:bg-navy-700 hover:text-white border border-navy-600"
                      }`}
                    >
                      {sector === "all" ? "All Sectors" : sector}
                    </button>
                  ))}
                </div>
              </div>

              {/* Fund Grid */}
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredFunds.map((fund) => (
                  <div
                    key={fund.id}
                    onClick={() => setSelectedFund(fund)}
                    className="cursor-pointer"
                  >
                    <InvestmentCard fund={fund} />
                  </div>
                ))}
              </div>

              {filteredFunds.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-slate-400">
                    No funds found in this sector
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default function InvestPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-electric-500 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <InvestPageContent />
    </Suspense>
  );
}

