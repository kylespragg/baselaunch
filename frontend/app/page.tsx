"use client";

import Link from "next/link";
import { ConnectWallet } from "@/components/ConnectWallet";
import { InvestmentCard, SAMPLE_FUNDS } from "@/components/InvestmentCard";
import { LiveStatsHero } from "@/components/LiveStatsHero";

export default function HomePage() {
  return (
    <div className="relative">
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

          <div className="hidden md:flex items-center gap-8">
            <Link
              href="#opportunities"
              className="text-sm text-slate-400 hover:text-white transition-colors"
            >
              Opportunities
            </Link>
            <Link
              href="#how-it-works"
              className="text-sm text-slate-400 hover:text-white transition-colors"
            >
              How It Works
            </Link>
            <Link
              href="#compliance"
              className="text-sm text-slate-400 hover:text-white transition-colors"
            >
              Compliance
            </Link>
          </div>

          <ConnectWallet />
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 bg-gradient-mesh pointer-events-none" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-electric-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gold-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-navy-800/50 border border-navy-600/50 rounded-full mb-6 animate-fade-in">
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
              <span className="text-sm text-slate-400">
                SEC Regulation A+ Compliant
              </span>
            </div>

            <h1 className="text-5xl md:text-7xl font-extrabold text-white mb-6 leading-tight animate-slide-up">
              Private Equity,
              <br />
              <span className="text-gradient">Democratized</span>
            </h1>

            <p
              className="text-xl text-slate-400 mb-8 max-w-2xl animate-slide-up"
              style={{ animationDelay: "0.1s" }}
            >
              Access high-grade seed rounds from top-tier startups with as
              little as $50. Tokenized SPV ownership on Base network, fully
              compliant with US securities law.
            </p>

            <div
              className="flex flex-col sm:flex-row gap-4 animate-slide-up"
              style={{ animationDelay: "0.2s" }}
            >
              <Link href="/invest" className="btn-primary text-center">
                Start Investing
              </Link>
              <Link href="#how-it-works" className="btn-secondary text-center">
                Learn More
              </Link>
            </div>
          </div>

          {/* Stats - Live when connected */}
          <div
            className="mt-20 animate-slide-up"
            style={{ animationDelay: "0.3s" }}
          >
            <LiveStatsHero />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 px-6 bg-navy-900/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              How It Works
            </h2>
            <p className="text-slate-400 max-w-2xl mx-auto">
              Invest in premium private equity opportunities in three simple
              steps
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "Complete KYC",
                description:
                  "Verify your identity through our secure KYC/AML process to get whitelisted for token purchases.",
                icon: (
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
                ),
              },
              {
                step: "02",
                title: "Choose a Fund",
                description:
                  "Browse curated PE opportunities, review fund details, and select investments that match your goals.",
                icon: (
                  <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2zM22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                ),
              },
              {
                step: "03",
                title: "Buy Tokens",
                description:
                  "Purchase FRPE tokens representing fractional SPV ownership. Tokens are held in your wallet.",
                icon: (
                  <>
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 6v12M6 12h12" />
                  </>
                ),
              },
            ].map((item, i) => (
              <div key={i} className="glass-card p-8 relative group">
                <div className="absolute -top-4 -left-4 w-12 h-12 bg-electric-500 rounded-xl flex items-center justify-center font-bold text-white shadow-lg shadow-electric-500/30">
                  {item.step}
                </div>
                <div className="w-14 h-14 rounded-xl bg-navy-700/50 flex items-center justify-center mb-6 mt-4 group-hover:bg-electric-500/20 transition-colors">
                  <svg
                    className="w-7 h-7 text-electric-400"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    {item.icon}
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-white mb-3">
                  {item.title}
                </h3>
                <p className="text-slate-400">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Investment Opportunities */}
      <section id="opportunities" className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Investment Opportunities
              </h2>
              <p className="text-slate-400">
                Curated PE funds available for fractional investment
              </p>
            </div>
            <Link
              href="/invest"
              className="btn-secondary mt-4 md:mt-0 text-center"
            >
              View All Funds
            </Link>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SAMPLE_FUNDS.map((fund) => (
              <InvestmentCard key={fund.id} fund={fund} />
            ))}
          </div>
        </div>
      </section>

      {/* Compliance Section */}
      <section id="compliance" className="py-20 px-6 bg-navy-900/30">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/30 rounded-full mb-6">
                <svg
                  className="w-4 h-4 text-emerald-400"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
                <span className="text-sm text-emerald-400">
                  Regulatory Compliant
                </span>
              </div>

              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                Built for Compliance,
                <br />
                <span className="text-gradient">Designed for Everyone</span>
              </h2>

              <p className="text-slate-400 mb-8">
                FractionalPE operates under SEC Regulation A+ (Tier 2), allowing
                both accredited and non-accredited investors to participate in
                private equity offerings. All tokens are treated as securities
                with enforced transfer restrictions.
              </p>

              <div className="space-y-4">
                {[
                  "SEC Regulation A+ (Tier 2) Qualified",
                  "KYC/AML Verified Investors Only",
                  "Whitelist-Enforced Token Transfers",
                  "Tokenized SPV Legal Structure",
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-electric-500/20 flex items-center justify-center">
                      <svg
                        className="w-4 h-4 text-electric-400"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </div>
                    <span className="text-slate-300">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="glass-card p-8">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-electric-500 to-gold-500 flex items-center justify-center">
                    <svg
                      className="w-6 h-6 text-white"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">
                      Security Token
                    </h3>
                    <p className="text-sm text-slate-400">ERC-20 + ERC-1404</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="p-4 bg-navy-700/50 rounded-xl">
                    <div className="flex justify-between mb-2">
                      <span className="text-sm text-slate-400">Contract</span>
                      <span className="text-sm text-electric-400 font-mono">
                        0x...deployed
                      </span>
                    </div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm text-slate-400">Network</span>
                      <span className="text-sm text-white">Base</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-slate-400">Standard</span>
                      <span className="text-sm text-white">ERC-20 / 1404</span>
                    </div>
                  </div>

                  <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-emerald-400 rounded-full" />
                      <span className="text-sm text-emerald-400">
                        Transfer restrictions enforced on-chain
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Decorative elements */}
              <div className="absolute -z-10 -top-4 -right-4 w-full h-full bg-gradient-to-br from-electric-500/20 to-gold-500/20 rounded-2xl blur-xl" />
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
            Ready to Access
            <br />
            <span className="text-gradient">Premium Private Equity?</span>
          </h2>
          <p className="text-xl text-slate-400 mb-8">
            Join thousands of investors building wealth through tokenized PE
            opportunities
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/invest" className="btn-primary text-lg px-8 py-4">
              Start Investing Today
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}

