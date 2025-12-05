"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";

interface ConnectWalletProps {
  className?: string;
}

/**
 * Custom wallet connect button with FractionalPE styling
 */
export function ConnectWallet({ className = "" }: ConnectWalletProps) {
  return (
    <ConnectButton.Custom>
      {({
        account,
        chain,
        openAccountModal,
        openChainModal,
        openConnectModal,
        mounted,
      }) => {
        const ready = mounted;
        const connected = ready && account && chain;

        return (
          <div
            {...(!ready && {
              "aria-hidden": true,
              style: {
                opacity: 0,
                pointerEvents: "none",
                userSelect: "none",
              },
            })}
            className={className}
          >
            {(() => {
              if (!connected) {
                return (
                  <button
                    onClick={openConnectModal}
                    className="btn-primary flex items-center gap-2"
                  >
                    <WalletIcon />
                    Connect Wallet
                  </button>
                );
              }

              if (chain.unsupported) {
                return (
                  <button
                    onClick={openChainModal}
                    className="px-6 py-3 bg-red-500/20 border border-red-500 text-red-400 font-semibold rounded-xl hover:bg-red-500/30 transition-all"
                  >
                    Wrong Network
                  </button>
                );
              }

              return (
                <div className="flex items-center gap-3">
                  <button
                    onClick={openChainModal}
                    className="flex items-center gap-2 px-4 py-2.5 bg-navy-700 border border-navy-600 rounded-xl hover:border-electric-500/50 transition-all"
                  >
                    {chain.hasIcon && chain.iconUrl && (
                      <img
                        alt={chain.name ?? "Chain icon"}
                        src={chain.iconUrl}
                        className="w-5 h-5 rounded-full"
                      />
                    )}
                    <span className="text-sm font-medium text-slate-300">
                      {chain.name}
                    </span>
                  </button>

                  <button
                    onClick={openAccountModal}
                    className="flex items-center gap-2 px-4 py-2.5 bg-navy-700 border border-navy-600 rounded-xl hover:border-electric-500/50 transition-all"
                  >
                    <div className="w-5 h-5 rounded-full bg-gradient-to-br from-electric-500 to-gold-500" />
                    <span className="text-sm font-medium text-slate-200">
                      {account.displayName}
                    </span>
                    {account.displayBalance && (
                      <span className="text-sm text-slate-400">
                        ({account.displayBalance})
                      </span>
                    )}
                  </button>
                </div>
              );
            })()}
          </div>
        );
      }}
    </ConnectButton.Custom>
  );
}

function WalletIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
      <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
      <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
    </svg>
  );
}

