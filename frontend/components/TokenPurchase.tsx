"use client";

import { useState, useMemo } from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt, useBalance } from "wagmi";
import { parseUnits, formatUnits, parseEther, formatEther } from "viem";
import { 
  FRACTIONAL_PE_ABI, 
  FRACTIONAL_PE_SALE_ABI,
  getContractAddress, 
  getSaleContractAddress,
  TOKEN_METADATA 
} from "@/lib/contract";
import { Fund } from "./InvestmentCard";

interface TokenPurchaseProps {
  fund: Fund;
  onSuccess?: () => void;
}

/**
 * Token purchase interface component
 * Uses the Sale Contract to buy tokens with ETH
 */
export function TokenPurchase({ fund, onSuccess }: TokenPurchaseProps) {
  const [amount, setAmount] = useState("");
  const [step, setStep] = useState<"input" | "confirm" | "pending" | "success">("input");
  
  const { address, isConnected, chain } = useAccount();
  const tokenContractAddress = chain ? getContractAddress(chain.id) : null;
  const saleContractAddress = chain ? getSaleContractAddress(chain.id) : null;

  // Get user's ETH balance
  const { data: ethBalance } = useBalance({
    address: address,
  });

  // Read user's whitelist status
  const { data: isWhitelisted } = useReadContract({
    address: tokenContractAddress ?? undefined,
    abi: FRACTIONAL_PE_ABI,
    functionName: "isWhitelisted",
    args: address ? [address] : undefined,
  });

  // Read user's token balance
  const { data: tokenBalance, refetch: refetchBalance } = useReadContract({
    address: tokenContractAddress ?? undefined,
    abi: FRACTIONAL_PE_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
  });

  // Read token price from sale contract
  const { data: tokenPriceWei } = useReadContract({
    address: saleContractAddress ?? undefined,
    abi: FRACTIONAL_PE_SALE_ABI,
    functionName: "tokenPriceWei",
  });

  // Read available tokens
  const { data: availableTokens } = useReadContract({
    address: saleContractAddress ?? undefined,
    abi: FRACTIONAL_PE_SALE_ABI,
    functionName: "availableTokens",
  });

  // Read if sale is active
  const { data: saleActive } = useReadContract({
    address: saleContractAddress ?? undefined,
    abi: FRACTIONAL_PE_SALE_ABI,
    functionName: "saleActive",
  });

  // Write contract for purchase
  const { writeContract, data: txHash, isPending: isWritePending, reset } = useWriteContract();

  // Wait for transaction
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash: txHash,
  });

  // Calculate token amount and ETH cost
  const tokenAmount = useMemo(() => {
    if (!amount || isNaN(parseFloat(amount))) return BigInt(0);
    try {
      return parseUnits(amount, TOKEN_METADATA.decimals);
    } catch {
      return BigInt(0);
    }
  }, [amount]);

  // Calculate ETH needed for purchase
  const ethCost = useMemo(() => {
    if (!tokenAmount || !tokenPriceWei || tokenAmount === BigInt(0)) return BigInt(0);
    return (tokenAmount * (tokenPriceWei as bigint)) / BigInt(10 ** 18);
  }, [tokenAmount, tokenPriceWei]);

  const ethCostFormatted = formatEther(ethCost);
  const usdValue = useMemo(() => {
    // Approximate USD value (assuming ~$2500/ETH for display)
    const ethValue = parseFloat(ethCostFormatted) || 0;
    return (ethValue * 2500).toFixed(2);
  }, [ethCostFormatted]);

  // Handle purchase - calls buyTokens() with ETH
  const handlePurchase = () => {
    if (!saleContractAddress || !address || ethCost === BigInt(0)) return;
    
    setStep("pending");
    
    writeContract({
      address: saleContractAddress,
      abi: FRACTIONAL_PE_SALE_ABI,
      functionName: "buyTokens",
      value: ethCost,
    });
  };

  // Handle success
  if (isSuccess && step === "pending") {
    setStep("success");
    refetchBalance();
    onSuccess?.();
  }

  // Format balance for display
  const formattedBalance = tokenBalance
    ? formatUnits(tokenBalance as bigint, TOKEN_METADATA.decimals)
    : "0";

  const formattedAvailable = availableTokens
    ? formatUnits(availableTokens as bigint, TOKEN_METADATA.decimals)
    : "0";

  const formattedPrice = tokenPriceWei
    ? formatEther(tokenPriceWei as bigint)
    : "0";

  if (!isConnected) {
    return (
      <div className="glass-card p-8 text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-navy-700 flex items-center justify-center">
          <WalletIcon className="w-8 h-8 text-slate-400" />
        </div>
        <h3 className="text-xl font-bold text-white mb-2">Connect Wallet</h3>
        <p className="text-slate-400 mb-4">
          Connect your wallet to purchase {fund.name} tokens
        </p>
      </div>
    );
  }

  if (isWhitelisted === false) {
    return (
      <div className="glass-card p-8 text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-500/20 flex items-center justify-center">
          <ShieldIcon className="w-8 h-8 text-red-400" />
        </div>
        <h3 className="text-xl font-bold text-white mb-2">KYC Required</h3>
        <p className="text-slate-400 mb-4">
          Your wallet is not whitelisted. Complete KYC/AML verification to invest.
        </p>
        <button className="btn-secondary">Start Verification</button>
      </div>
    );
  }

  if (saleActive === false) {
    return (
      <div className="glass-card p-8 text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gold-500/20 flex items-center justify-center">
          <PauseIcon className="w-8 h-8 text-gold-400" />
        </div>
        <h3 className="text-xl font-bold text-white mb-2">Sale Paused</h3>
        <p className="text-slate-400 mb-4">
          Token sales are currently paused. Please check back later.
        </p>
      </div>
    );
  }

  if (step === "success") {
    return (
      <div className="glass-card p-8 text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-emerald-500/20 flex items-center justify-center animate-pulse-glow">
          <CheckIcon className="w-8 h-8 text-emerald-400" />
        </div>
        <h3 className="text-xl font-bold text-white mb-2">Purchase Complete!</h3>
        <p className="text-slate-400 mb-4">
          You successfully purchased {amount} FRPE tokens
        </p>
        <div className="p-4 bg-navy-700/50 rounded-xl mb-4">
          <p className="text-sm text-slate-400 mb-1">Transaction Hash</p>
          <a 
            href={`https://sepolia.basescan.org/tx/${txHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-mono text-electric-400 break-all hover:underline"
          >
            {txHash}
          </a>
        </div>
        <button
          onClick={() => {
            setStep("input");
            setAmount("");
            reset();
          }}
          className="btn-primary"
        >
          Make Another Purchase
        </button>
      </div>
    );
  }

  return (
    <div className="glass-card p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold text-white">Purchase Tokens</h3>
          <p className="text-sm text-slate-400">{fund.name}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
          <span className="text-xs text-emerald-400">Sale Active</span>
        </div>
      </div>

      {/* Your Balances */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="p-3 bg-navy-700/30 rounded-xl">
          <p className="text-xs text-slate-500">Your ETH</p>
          <p className="text-lg font-bold text-white number-display">
            {ethBalance ? parseFloat(formatEther(ethBalance.value)).toFixed(4) : "0"} ETH
          </p>
        </div>
        <div className="p-3 bg-navy-700/30 rounded-xl">
          <p className="text-xs text-slate-500">Your FRPE</p>
          <p className="text-lg font-bold text-electric-400 number-display">
            {parseFloat(formattedBalance).toLocaleString()}
          </p>
        </div>
      </div>

      {step === "input" && (
        <>
          {/* Token Price Info */}
          <div className="p-3 bg-electric-500/10 border border-electric-500/30 rounded-xl mb-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-300">Token Price</span>
              <span className="text-sm font-bold text-white">{formattedPrice} ETH/FRPE</span>
            </div>
            <div className="flex justify-between items-center mt-1">
              <span className="text-xs text-slate-400">Available</span>
              <span className="text-xs text-slate-400">{parseFloat(formattedAvailable).toLocaleString()} FRPE</span>
            </div>
          </div>

          {/* Amount Input */}
          <div className="mb-6">
            <label className="block text-sm text-slate-400 mb-2">
              Token Amount
            </label>
            <div className="relative">
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
                min="0"
                step="any"
                className="w-full px-4 py-4 bg-navy-700/50 border border-navy-600 rounded-xl text-white text-xl font-mono placeholder:text-slate-600 focus:outline-none focus:border-electric-500 transition-colors"
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
                <span className="text-slate-400 font-medium">FRPE</span>
              </div>
            </div>
            
            {/* Quick amounts */}
            <div className="flex gap-2 mt-3">
              {["100", "500", "1000", "5000"].map((preset) => (
                <button
                  key={preset}
                  onClick={() => setAmount(preset)}
                  className="px-3 py-1.5 text-sm bg-navy-700/50 border border-navy-600 rounded-lg text-slate-300 hover:border-electric-500/50 hover:text-white transition-all"
                >
                  {parseInt(preset).toLocaleString()}
                </button>
              ))}
            </div>
          </div>

          {/* Summary */}
          <div className="p-4 bg-navy-700/30 rounded-xl mb-6 space-y-3">
            <div className="flex justify-between">
              <span className="text-slate-400">Tokens</span>
              <span className="text-white number-display">
                {parseFloat(amount || "0").toLocaleString()} FRPE
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Price per token</span>
              <span className="text-white number-display">{formattedPrice} ETH</span>
            </div>
            <div className="border-t border-navy-600 pt-3 flex justify-between">
              <span className="text-slate-300 font-medium">Total Cost</span>
              <div className="text-right">
                <p className="text-xl font-bold text-gold-400 number-display">
                  {parseFloat(ethCostFormatted).toFixed(6)} ETH
                </p>
                <p className="text-xs text-slate-400">≈ ${parseFloat(usdValue).toLocaleString()}</p>
              </div>
            </div>
          </div>

          {/* Purchase Button */}
          <button
            onClick={() => setStep("confirm")}
            disabled={!amount || parseFloat(amount) <= 0 || ethCost > (ethBalance?.value || BigInt(0))}
            className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {ethCost > (ethBalance?.value || BigInt(0)) 
              ? "Insufficient ETH" 
              : "Review Purchase"}
          </button>
        </>
      )}

      {step === "confirm" && (
        <>
          {/* Confirmation View */}
          <div className="p-6 bg-navy-700/30 rounded-xl mb-6 text-center">
            <p className="text-sm text-slate-400 mb-2">You are purchasing</p>
            <p className="text-4xl font-bold text-white mb-2 number-display">
              {parseFloat(amount).toLocaleString()} FRPE
            </p>
            <p className="text-lg text-gold-400 number-display">
              for {parseFloat(ethCostFormatted).toFixed(6)} ETH
            </p>
            <p className="text-sm text-slate-400 mt-1">≈ ${parseFloat(usdValue).toLocaleString()}</p>
          </div>

          <div className="p-4 bg-electric-500/10 border border-electric-500/30 rounded-xl mb-6">
            <div className="flex items-start gap-3">
              <InfoIcon className="w-5 h-5 text-electric-400 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-slate-300">
                By confirming, you'll send ETH to the sale contract and receive FRPE tokens.
                These tokens represent fractional ownership in a tokenized SPV.
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setStep("input")}
              className="flex-1 btn-secondary"
            >
              Back
            </button>
            <button
              onClick={handlePurchase}
              className="flex-1 btn-primary"
            >
              Confirm & Pay
            </button>
          </div>
        </>
      )}

      {step === "pending" && (
        <div className="py-8 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-electric-500/20 flex items-center justify-center animate-pulse">
            <LoadingSpinner className="w-8 h-8 text-electric-400" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">
            {isWritePending ? "Confirm in Wallet" : "Processing Transaction"}
          </h3>
          <p className="text-slate-400">
            {isWritePending
              ? "Please confirm the transaction in your wallet"
              : isConfirming
              ? "Waiting for confirmation..."
              : "Preparing transaction..."}
          </p>
          {ethCost > BigInt(0) && (
            <p className="text-sm text-gold-400 mt-2">
              Sending {parseFloat(ethCostFormatted).toFixed(6)} ETH
            </p>
          )}
        </div>
      )}
    </div>
  );
}

// Icons
function WalletIcon({ className = "" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
      <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
      <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
    </svg>
  );
}

function ShieldIcon({ className = "" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

function PauseIcon({ className = "" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="6" y="4" width="4" height="16" />
      <rect x="14" y="4" width="4" height="16" />
    </svg>
  );
}

function CheckIcon({ className = "" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function InfoIcon({ className = "" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </svg>
  );
}

function LoadingSpinner({ className = "" }) {
  return (
    <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}
