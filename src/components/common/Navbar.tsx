import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ArrowRight } from 'lucide-react';
import { useLeadModal } from '../../context/LeadModalContext';
import { siteConfig } from '../../config/site';
import { BrandLogo } from './BrandLogo';
import { ChristmasFairyLights, ChristmasTreeIcon, HollyIcon } from './ChristmasDecor';

export const Navbar: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const { openDemoModal } = useLeadModal();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  // Prevent background scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Services', path: '/services' },
    { name: 'Industries', path: '/industries' },
    { name: 'Our Work', path: '/portfolio' },
    { name: 'Pricing', path: '/pricing' },
    { name: 'About', path: '/about' },
    { name: 'Contact', path: '/contact' },
  ];

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isMobileMenuOpen
            ? 'bg-[#090D16] border-b border-emerald-500/30 shadow-2xl'
            : isScrolled
              ? 'bg-[#090D16]/95 backdrop-blur-md border-b border-emerald-500/25 shadow-xl shadow-red-950/20'
              : 'bg-[#090D16]/85 backdrop-blur-md border-b border-white/10'
        }`}
      >
      {/* Festive Christmas Top Ribbon */}
      <div className="bg-gradient-to-r from-red-950 via-red-800 to-emerald-950 border-b border-amber-300/25 px-4 py-1.5 text-center">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 text-[11px] sm:text-xs font-medium text-red-50 flex-wrap">
          <HollyIcon className="w-4 h-4 -mt-0.5 hidden sm:inline-block" />
          <span>
            <strong className="text-amber-200 font-bold">Merry Christmas Sale — Flat 50% OFF!</strong>{' '}
            <span className="hidden md:inline text-red-100/90">
              Websites from ₹22,499 &amp; AI Automation at ₹35,049 (Limited Holiday Offer).
            </span>
          </span>
          <Link
            to="/pricing"
            className="ml-1 inline-flex items-center px-2 py-0.5 rounded bg-amber-400/20 border border-amber-300/40 text-amber-200 hover:bg-amber-400/30 font-bold text-[10px] uppercase tracking-wider transition-colors"
          >
            View 50% Off →
          </Link>
          <ChristmasTreeIcon className="w-4 h-4 -mt-0.5" />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo with Official Uploaded Artwork */}
        <Link to="/" className="flex items-center group focus:outline-none">
          <BrandLogo variant="light" imgClassName="h-9 sm:h-11 w-auto" />
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
          {navLinks.map(link => {
            const active = isActive(link.path);
            return (
              <Link
                key={link.name}
                to={link.path}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  active 
                    ? 'text-white bg-red-600/20 border border-red-500/30 font-semibold' 
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/40'
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </nav>

        {/* Header Right Actions */}
        <div className="hidden lg:flex items-center gap-4">
          <button
            onClick={() => openDemoModal()}
            className="group relative inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-red-600 via-rose-600 to-emerald-600 hover:from-red-500 hover:via-rose-500 hover:to-emerald-500 shadow-md shadow-red-600/25 border border-amber-300/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <ChristmasTreeIcon className="w-4 h-4 -mt-0.5" />
            <span>Claim 50% Off</span>
            <ArrowRight className="w-4 h-4 text-white/80 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        {/* Mobile Hamburger Toggle */}
        <div className="flex lg:hidden items-center gap-3">
          <button
            onClick={() => openDemoModal()}
            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-red-600 to-emerald-600 hover:from-red-500 hover:to-emerald-500"
          >
            50% Off
          </button>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 text-white bg-slate-900/90 border border-slate-700/80 hover:bg-slate-800 rounded-lg focus:outline-none"
            aria-label="Toggle navigation menu"
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Hanging Christmas Fairy Lights */}
      {!isMobileMenuOpen && <ChristmasFairyLights />}

      {/* Mobile Drawer Menu (Solid opaque panel directly below navbar — never overlaps or merges with page content) */}
      {isMobileMenuOpen && (
        <div className="lg:hidden w-full bg-[#090D16] border-t border-slate-800 shadow-2xl max-h-[calc(100vh-110px)] overflow-y-auto px-5 py-6">
          <nav className="flex flex-col gap-2">
            {navLinks.map(link => {
              const active = isActive(link.path);
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`px-4 py-3.5 rounded-xl text-base font-semibold transition-colors ${
                    active
                      ? 'bg-red-600/25 text-white border border-red-400/50'
                      : 'bg-slate-900/80 text-slate-100 hover:text-white hover:bg-slate-800 border border-slate-800/80'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          <div className="mt-6 pt-5 border-t border-slate-800 flex flex-col gap-3">
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                openDemoModal();
              }}
              className="w-full flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-base font-bold text-white bg-gradient-to-r from-red-600 via-rose-600 to-emerald-600 shadow-lg shadow-red-600/30 border border-amber-300/25"
            >
              <ChristmasTreeIcon className="w-4 h-4 -mt-0.5" />
              <span>Claim 50% Christmas Offer</span>
            </button>
            <p className="text-center text-xs text-slate-400">
              🎄 Merry Christmas • Bengaluru, Karnataka • {siteConfig.tagline}
            </p>
          </div>
        </div>
      )}
      </header>

      {/* Dark backdrop scrim behind open mobile menu */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/80 backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}
    </>
  );
};
