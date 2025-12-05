"use client";

import { RainbowKitProvider, darkTheme } from "@rainbow-me/rainbowkit";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WagmiProvider } from "wagmi";
import { config } from "./wagmi";

import "@rainbow-me/rainbowkit/styles.css";

const queryClient = new QueryClient();

/**
 * Custom RainbowKit theme matching FractionalPE design
 */
const customTheme = darkTheme({
  accentColor: "#3b82f6",
  accentColorForeground: "white",
  borderRadius: "large",
  fontStack: "system",
  overlayBlur: "small",
});

// Override specific theme values
customTheme.colors.modalBackground = "#0d1424";
customTheme.colors.modalBorder = "#243352";
customTheme.colors.profileForeground = "#131c32";
customTheme.colors.actionButtonBorder = "#243352";

interface ProvidersProps {
  children: React.ReactNode;
}

/**
 * Web3 Providers wrapper
 * Provides wagmi, react-query, and RainbowKit context
 */
export function Providers({ children }: ProvidersProps) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider theme={customTheme} modalSize="compact">
          {children}
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}

