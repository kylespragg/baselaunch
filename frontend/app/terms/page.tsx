import Link from "next/link";

export default function TermsPage() {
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
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Terms of Service</h1>
            <p className="text-slate-400 mb-8">Last updated: {new Date().toLocaleDateString()}</p>

            <div className="prose prose-invert prose-slate max-w-none space-y-6">
              <section>
                <h2 className="text-xl font-semibold text-white mb-3">1. Acceptance of Terms</h2>
                <p className="text-slate-300">
                  By accessing or using the FractionalPE platform, you agree to be bound by these Terms of Service. 
                  If you do not agree to these terms, please do not use our services.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold text-white mb-3">2. Eligibility</h2>
                <p className="text-slate-300">
                  You must be at least 18 years old and capable of forming a binding contract to use our services. 
                  By using FractionalPE, you represent that you meet these requirements and are not prohibited from 
                  receiving services under applicable laws.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold text-white mb-3">3. Investment Risks</h2>
                <p className="text-slate-300">
                  Investing in private equity and security tokens involves substantial risk, including the possible 
                  loss of your entire investment. Past performance does not guarantee future results. You should 
                  carefully consider your investment objectives, risk tolerance, and financial circumstances before 
                  investing.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold text-white mb-3">4. Securities Compliance</h2>
                <p className="text-slate-300">
                  FRPE tokens are securities offered under SEC Regulation A+ (Tier 2). Transfer of tokens is 
                  restricted to KYC/AML verified addresses only. All investors must complete identity verification 
                  before participating in token sales or transfers.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold text-white mb-3">5. Whitelist Requirements</h2>
                <p className="text-slate-300">
                  Only whitelisted wallet addresses may hold or transfer FRPE tokens. Attempting to transfer tokens 
                  to non-whitelisted addresses will fail. The whitelist is maintained to ensure compliance with 
                  securities regulations.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold text-white mb-3">6. No Guarantee of Liquidity</h2>
                <p className="text-slate-300">
                  There is no guarantee that a secondary market will develop for FRPE tokens. You may not be able 
                  to sell your tokens when desired or at a favorable price. Security tokens may be subject to 
                  lock-up periods and transfer restrictions.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold text-white mb-3">7. Limitation of Liability</h2>
                <p className="text-slate-300">
                  FractionalPE shall not be liable for any indirect, incidental, special, consequential, or 
                  punitive damages arising from your use of the platform or any investment decisions made based 
                  on information provided through our services.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold text-white mb-3">8. Contact Information</h2>
                <p className="text-slate-300">
                  For questions about these Terms of Service, please contact us at{" "}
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

