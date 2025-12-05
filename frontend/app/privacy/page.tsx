import Link from "next/link";

export default function PrivacyPage() {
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
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Privacy Policy</h1>
            <p className="text-slate-400 mb-8">Last updated: {new Date().toLocaleDateString()}</p>

            <div className="prose prose-invert prose-slate max-w-none space-y-6">
              <section>
                <h2 className="text-xl font-semibold text-white mb-3">1. Information We Collect</h2>
                <p className="text-slate-300">
                  We collect information you provide directly, including wallet addresses, email addresses, 
                  and KYC/AML verification data. We also collect blockchain transaction data and usage 
                  analytics to improve our services.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold text-white mb-3">2. Wallet Information</h2>
                <p className="text-slate-300">
                  When you connect your wallet, we receive your public wallet address. We do not have access 
                  to your private keys or seed phrases. All blockchain transactions are publicly visible on 
                  the Base network.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold text-white mb-3">3. KYC/AML Compliance</h2>
                <p className="text-slate-300">
                  As a securities platform, we are required to collect identity verification information 
                  including government-issued ID, proof of address, and other documentation. This information 
                  is securely stored and used solely for compliance purposes.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold text-white mb-3">4. How We Use Your Information</h2>
                <p className="text-slate-300">
                  We use collected information to: process transactions, verify identity for whitelist approval, 
                  comply with legal obligations, communicate important updates, and improve our platform.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold text-white mb-3">5. Data Sharing</h2>
                <p className="text-slate-300">
                  We do not sell your personal information. We may share data with: regulatory authorities as 
                  required by law, service providers who assist our operations, and in connection with business 
                  transfers or legal proceedings.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold text-white mb-3">6. Blockchain Data</h2>
                <p className="text-slate-300">
                  Transactions on the Base network are permanent and publicly visible. This includes token 
                  purchases, transfers, and wallet balances. We cannot delete or modify blockchain data.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold text-white mb-3">7. Data Security</h2>
                <p className="text-slate-300">
                  We implement industry-standard security measures to protect your information. However, no 
                  method of transmission over the internet is 100% secure. You are responsible for maintaining 
                  the security of your wallet credentials.
                </p>
              </section>

              <section>
                <h2 className="text-xl font-semibold text-white mb-3">8. Contact Us</h2>
                <p className="text-slate-300">
                  For privacy-related inquiries, contact us at{" "}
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

