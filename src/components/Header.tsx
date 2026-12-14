import { Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';

interface HeaderProps {
  bagCount: number;
  onNavigateCollection: () => void;
  onSelectOuterwear: () => void;
  onOpenSaved: () => void;
  onOpenOrders: () => void;
  onOpenSell: () => void;
  onOpenBag: () => void;
}

export function Header({
  bagCount,
  onNavigateCollection,
  onSelectOuterwear,
  onOpenSaved,
  onOpenOrders,
  onOpenSell,
  onOpenBag,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (action: () => void) => {
    setMobileMenuOpen(false);
    action();
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAFAFA]/95 backdrop-blur-sm border-b border-black/[0.08]">
      <div className="max-w-[1280px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="font-display text-xl font-semibold tracking-tight text-[#111315] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E40AF]"
        >
          Loom &amp; Market
        </a>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4B5563]"
        >
          <button
            type="button"
            onClick={onNavigateCollection}
            className="hover:text-[#111315] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2"
          >
            Collection
          </button>
          <button
            type="button"
            onClick={onSelectOuterwear}
            className="hover:text-[#111315] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2"
          >
            Outerwear
          </button>
          <button
            type="button"
            onClick={onOpenSaved}
            className="hover:text-[#111315] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2"
          >
            Saved
          </button>
          <button
            type="button"
            onClick={onOpenOrders}
            className="hover:text-[#111315] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2"
          >
            Orders
          </button>
          <button
            type="button"
            onClick={onOpenSell}
            className="hover:text-[#111315] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2"
          >
            Sell Piece
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenBag}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-sm font-medium text-white bg-[#111315] rounded-lg hover:bg-[#26292E] transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E40AF]"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>Bag ({bagCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 text-[#111315] rounded-lg hover:bg-black/5 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-black/[0.08] bg-white px-6 py-3 flex flex-col gap-1">
          <button
            type="button"
            onClick={() => handleLinkClick(onNavigateCollection)}
            className="text-left py-2.5 text-sm font-medium text-[#111315]"
          >
            Collection
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick(onSelectOuterwear)}
            className="text-left py-2.5 text-sm font-medium text-[#111315]"
          >
            Outerwear
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick(onOpenSaved)}
            className="text-left py-2.5 text-sm font-medium text-[#111315]"
          >
            Saved
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick(onOpenOrders)}
            className="text-left py-2.5 text-sm font-medium text-[#111315]"
          >
            Orders
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick(onOpenSell)}
            className="text-left py-2.5 text-sm font-medium text-[#111315]"
          >
            Sell Piece
          </button>
        </div>
      )}
    </header>
  );
}
