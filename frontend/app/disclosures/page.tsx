import Link from "next/link";

export default function DisclosuresPage() {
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
        </div>
      </nav>

      <main className="pt-24 pb-12 px-6">
        <div className="max-w-4xl mx-auto">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors mb-6"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            Back to Home
          </Link>

          <div className="glass-card p-8 md:p-12">
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Investment Disclosures</h1>
            <p className="text-slate-400 mb-8">Last updated: {new Date().toLocaleDateString()}</p>

            <div className="prose prose-invert prose-slate max-w-none space-y-6">
              {/* Risk Warning Banner */}
              <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl mb-8">
                <div className="flex items-start gap-3">
                  <svg className="w-6 h-6 text-red-400 flex-shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                    <line x1="12" y1="9" x2="12" y2="13"/>
                    <line x1="12" y1="17" x2="12.01" y2="17"/>
                  </svg>
                  <div>
                    <h3 className="text-red-400 font-semibold mb-1">Important Risk Warning</h3>
                    <p className="text-red-300/80 text-sm">
                      Investing in private equity and security tokens involves substantial risk. You could lose 
                      some or all of your investment. Only invest money you can afford to lose.
                    </p>
                  </div>
                </div>
              </div>

              <section>
                <h2 className="text-xl font-semibold text-white mb-3">Securities Offering</h2>
                <p className="text-slate-300">
                  FRPE tokens are securities offered pursuant to SEC Regulation A+ (Tier 2). This offering has 
                  been qualified by the U.S. Securities and Exchange Commission. However, SEC qualification does 
                  not mean that the SEC has approved, passed upon the merits, or recommended these securities.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold text-white mb-3">Investment Risks</h2>
                <ul className="list-disc pl-6 text-slate-300 space-y-2">
                  <li><strong>Loss of Capital:</strong> You may lose your entire investment.</li>
                  <li><strong>Illiquidity:</strong> There may be no market for resale of tokens.</li>
                  <li><strong>No Dividends:</strong> Returns depend on asset appreciation, not income.</li>
                  <li><strong>Regulatory Risk:</strong> Laws affecting security tokens may change.</li>
                  <li><strong>Technology Risk:</strong> Smart contracts may contain vulnerabilities.</li>
                  <li><strong>Market Risk:</strong> Cryptocurrency and token values are volatile.</li>
                  <li><strong>Concentration Risk:</strong> Investments are in specific private companies.</li>
                </ul>
              </section>

              <section>
                <h2 className="text-xl font-semibold text-white mb-3">Transfer Restrictions</h2>
                <p className="text-slate-300">
                  FRPE tokens may only be transferred between KYC/AML verified, whitelisted addresses. Transfers 
                  to non-whitelisted addresses will be rejected by the smart contract. There may be holding 
                  periods before tokens can be transferred or sold.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold text-white mb-3">No FDIC Insurance</h2>
                <p className="text-slate-300">
                  FRPE tokens are not bank deposits and are not insured by the FDIC, SIPC, or any other 
                  government agency. Your investment is not guaranteed by any financial institution.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold text-white mb-3">Forward-Looking Statements</h2>
                <p className="text-slate-300">
                  Any projections, estimates, or forward-looking statements are speculative and subject to 
                  significant uncertainty. Actual results may differ materially from any projections. Past 
                  performance of similar investments does not guarantee future results.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold text-white mb-3">Smart Contract Addresses</h2>
                <div className="bg-navy-800/50 p-4 rounded-lg font-mono text-sm">
                  <p className="text-slate-400 mb-2">Token Contract (Base Sepolia):</p>
                  <p className="text-electric-400 break-all">0xdBAF39777A34A57562c97c484f312d3e5C547700</p>
                  <p className="text-slate-400 mb-2 mt-4">Sale Contract (Base Sepolia):</p>
                  <p className="text-electric-400 break-all">0xf36688BC28725c67A5Fea5fac712752E81511A9C</p>
                </div>
              </section>

              <section>
                <h2 className="text-xl font-semibold text-white mb-3">Seek Professional Advice</h2>
                <p className="text-slate-300">
                  Before investing, consult with qualified legal, tax, and financial advisors. This information 
                  is not investment advice and should not be relied upon for making investment decisions.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold text-white mb-3">Contact</h2>
                <p className="text-slate-300">
                  For additional disclosures or questions, contact:{" "}
                  <a href="mailto:kylespragg@ku.edu" className="text-electric-400 hover:underline">
                    kylespragg@ku.edu
                  </a>
                </p>
              </section>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

