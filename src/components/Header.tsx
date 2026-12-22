import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { UiCopy } from '../data/marketplaceData';
import { ViewId } from '../types/marketplace';

interface HeaderProps {
  activeView: ViewId;
  onNavigate: (view: ViewId) => void;
  onOpenQuickRfq: () => void;
  copy: UiCopy;
}

export function Header({
  activeView,
  onNavigate,
  onOpenQuickRfq,
  copy,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { id: ViewId; label: string }[] = [
    { id: 'marketplace', label: copy.navMarketplace },
    { id: 'exporters', label: copy.navExporters },
    { id: 'corridors', label: copy.navCorridors },
    { id: 'trade-hub', label: copy.navTradeHub },
    { id: 'workspaces', label: copy.navWorkspaces },
  ];

  const handleSelect = (id: ViewId) => {
    onNavigate(id);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('marketplace')}
          className="font-display text-xl font-semibold tracking-tight text-[#0B1F33] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B47B2B]"
        >
          {copy.brand}
        </button>

        {/* Zone 2: 5 clean single-line navigation links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B47B2B] ${
                  isActive
                    ? 'text-[#0B1F33] font-semibold'
                    : 'text-slate-600 hover:text-[#0B1F33]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-[21px] h-[2px] transition-opacity duration-150 ${
                    isActive ? 'bg-[#B47B2B] opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA + mobile drawer button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenQuickRfq}
            className="px-4 py-2 text-sm font-medium text-white bg-[#0B1F33] hover:bg-[#132F4C] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B47B2B]"
          >
            {copy.ctaRequestQuote}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center h-10 w-10 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3">
          <nav className="flex flex-col gap-1" aria-label="Mobile Navigation">
            {navItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`w-full text-start px-3 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#0B1F33]/5 text-[#0B1F33] font-semibold'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-[#0B1F33]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
