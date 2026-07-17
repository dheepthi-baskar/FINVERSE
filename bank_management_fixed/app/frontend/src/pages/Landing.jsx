import React from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiShield, FiTrendingUp, FiCpu, FiUsers } from 'react-icons/fi';

const Landing = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans overflow-hidden">
      {/* Header */}
      <header className="max-w-7xl mx-auto w-full px-6 h-20 flex items-center justify-between z-10">
        <div className="flex items-center space-x-2">
          <span className="text-3xl">🏦</span>
          <span className="font-extrabold text-2xl tracking-wider bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
            FinVerse
          </span>
        </div>
        <div className="flex items-center space-x-4">
          <Link to="/login" className="px-5 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors">
            Login
          </Link>
          <Link to="/register" className="px-5 py-2.5 text-sm font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 rounded-full shadow-lg shadow-blue-500/25 transition-all hover:scale-105">
            Open Account
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative flex-1 max-w-7xl mx-auto w-full px-6 py-20 flex flex-col lg:flex-row items-center justify-between gap-12 z-10">
        {/* Left Col */}
        <div className="flex-1 text-center lg:text-left space-y-6 max-w-2xl">
          <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-semibold text-blue-400 tracking-wide">
            <span>✨</span>
            <span>Welcome to the Future of Banking</span>
          </div>
          <h2 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight">
            Banking evolved. <br />
            <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
              Wealth simplified.
            </span>
          </h2>
          <p className="text-slate-400 text-lg leading-relaxed">
            Experience next-generation banking with FinVerse. Send instant payments, automate savings, download statement audits, and monitor your wealth in real-time. Beautifully designed, tightly secured.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4">
            <Link to="/register" className="w-full sm:w-auto px-8 py-4 font-bold bg-blue-600 hover:bg-blue-500 rounded-full flex items-center justify-center space-x-2 shadow-lg shadow-blue-500/30 transition-all hover:scale-105 group">
              <span>Get Started Now</span>
              <FiArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/login" className="w-full sm:w-auto px-8 py-4 font-semibold bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-full flex items-center justify-center hover:text-white transition-colors">
              Access Dashboard
            </Link>
          </div>
        </div>

        {/* Right Col - Card graphic */}
        <div className="flex-1 w-full max-w-md lg:max-w-none relative flex justify-center">
          {/* Ambient Glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-full blur-3xl opacity-20" />
          
          {/* Card Frame */}
          <div className="relative w-80 h-52 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 p-6 flex flex-col justify-between shadow-2xl shadow-indigo-500/20 border border-white/10 hover:rotate-2 transition-transform duration-500">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-medium text-white/70 uppercase tracking-widest">FinVerse Gold</p>
                <p className="text-lg font-bold tracking-wider mt-1">Premium Debit</p>
              </div>
              <span className="text-3xl">💳</span>
            </div>
            <div>
              <p className="text-sm font-semibold tracking-widest">4000 1289 9031 8219</p>
              <div className="flex justify-between items-end mt-4">
                <div>
                  <p className="text-[9px] uppercase text-white/50 tracking-widest">Card Holder</p>
                  <p className="text-xs font-semibold uppercase mt-0.5">John Doe</p>
                </div>
                <div>
                  <p className="text-[9px] uppercase text-white/50 tracking-widest">Expires</p>
                  <p className="text-xs font-semibold mt-0.5">12 / 29</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="bg-slate-900 border-t border-slate-850 py-20 px-6">
        <div className="max-w-7xl mx-auto w-full">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <h3 className="text-3xl font-extrabold tracking-tight">Engineered for Modern Living</h3>
            <p className="text-slate-400 text-sm">FinVerse equips you with all the power, audit transparency, and intelligence of modern financial technology.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="p-6 rounded-2xl bg-slate-950 border border-slate-850 hover:border-blue-500/50 transition-colors duration-300 space-y-4">
              <div className="w-12 h-12 rounded-xl bg-blue-600/10 text-blue-400 flex items-center justify-center">
                <FiShield className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold">Secure Audited Vaults</h4>
              <p className="text-slate-400 text-sm">Industrial-grade BCrypt encryption and JWT tokens protect your financial privacy at all scales.</p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-950 border border-slate-850 hover:border-blue-500/50 transition-colors duration-300 space-y-4">
              <div className="w-12 h-12 rounded-xl bg-indigo-600/10 text-indigo-400 flex items-center justify-center">
                <FiTrendingUp className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold">Real-time Analytics</h4>
              <p className="text-slate-400 text-sm">Track income and expenditure trends instantly through beautiful dynamic charts and ledgers.</p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-950 border border-slate-850 hover:border-blue-500/50 transition-colors duration-300 space-y-4">
              <div className="w-12 h-12 rounded-xl bg-purple-600/10 text-purple-400 flex items-center justify-center">
                <FiCpu className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold">Instant Transfers</h4>
              <p className="text-slate-400 text-sm">Wire funds directly to registered beneficiaries within seconds, complete with detailed receipt logs.</p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-950 border border-slate-850 hover:border-blue-500/50 transition-colors duration-300 space-y-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-600/10 text-emerald-400 flex items-center justify-center">
                <FiUsers className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold">Dual Dashboard Support</h4>
              <p className="text-slate-400 text-sm">Includes dedicated Customer views for banking and administrative portals for client management.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-slate-850 text-center text-slate-500 text-xs mt-auto">
        <p>&copy; {new Date().getFullYear()} FinVerse Banking Management System. Built to enterprise standards.</p>
      </footer>
    </div>
  );
};

export default Landing;
