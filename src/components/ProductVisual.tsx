import { useState } from 'react';
import { WholesaleProduct } from '../types/marketplace';

interface ProductVisualProps {
  product: WholesaleProduct;
  className?: string;
}

export function ProductVisual({ product, className = '' }: ProductVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (product.imageUrl && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#EEF2F6] ${className}`}>
        <img
          src={product.imageUrl}
          alt={`${product.title} — ${product.category} wholesale export from ${product.originCity}`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-[#0F2439] text-white flex flex-col justify-between p-5 ${className}`}
      aria-label={`${product.title} technical trade plate`}
    >
      {/* Subtle architectural technical grid */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.12]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id={`grid-${product.id}`}
            width="28"
            height="28"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 28 0 L 0 0 0 28"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.75"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#grid-${product.id})`} />
      </svg>

      {/* Top spec bar */}
      <div className="relative z-10 flex items-center justify-between text-[11px] text-slate-300 font-mono tabular-nums">
        <span>HS {product.hsCode}</span>
        <span>{product.originCity}</span>
      </div>

      {/* Bespoke minimal architectural motif */}
      <div className="relative z-10 my-auto flex items-center justify-center py-3">
        {product.visualVariant === 'machinery' && (
          <svg viewBox="0 0 120 72" className="h-20 w-32 text-[#D4A459]" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="16" y="14" width="88" height="44" rx="2" />
            <circle cx="44" cy="36" r="12" />
            <circle cx="44" cy="36" r="4" />
            <path d="M66 24h28M66 36h28M66 48h18" />
            <path d="M24 58v6M96 58v6" />
          </svg>
        )}
        {product.visualVariant === 'tea' && (
          <svg viewBox="0 0 120 72" className="h-20 w-32 text-[#D4A459]" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M22 52c22-4 38-18 46-36 16 14 26 24 30 36H22z" />
            <path d="M36 52c8-12 20-20 32-26" />
            <line x1="16" y1="58" x2="104" y2="58" />
          </svg>
        )}
        {product.visualVariant === 'electronics' && (
          <svg viewBox="0 0 120 72" className="h-20 w-32 text-[#D4A459]" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="20" y="18" width="80" height="36" rx="3" />
            <line x1="34" y1="28" x2="86" y2="28" />
            <line x1="34" y1="36" x2="86" y2="36" />
            <line x1="34" y1="44" x2="86" y2="44" />
            <path d="M40 12v6M60 12v6M80 12v6M40 54v6M60 54v6M80 54v6" />
          </svg>
        )}
        {product.visualVariant === 'packaging' && (
          <svg viewBox="0 0 120 72" className="h-20 w-32 text-[#D4A459]" fill="none" stroke="currentColor" strokeWidth="1.5">
            <polygon points="60,10 98,24 98,52 60,64 22,52 22,24" />
            <polyline points="22,24 60,38 98,24" />
            <line x1="60" y1="38" x2="60" y2="64" />
          </svg>
        )}
        {product.visualVariant === 'furniture' && (
          <svg viewBox="0 0 120 72" className="h-20 w-32 text-[#D4A459]" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M22 42V22h76v20" />
            <rect x="16" y="42" width="88" height="12" rx="2" />
            <line x1="26" y1="54" x2="26" y2="64" />
            <line x1="94" y1="54" x2="94" y2="64" />
            <line x1="60" y1="22" x2="60" y2="42" />
          </svg>
        )}
        {product.visualVariant === 'garments' && (
          <svg viewBox="0 0 120 72" className="h-20 w-32 text-[#D4A459]" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M36 16l12-4h24l12 4 14 14-12 10-8-6v26H42V34l-8 6-12-10 14-14z" />
            <path d="M48 12c4 6 20 6 24 0" />
          </svg>
        )}
        {(!product.visualVariant || product.visualVariant === 'dryfruits') && (
          <svg viewBox="0 0 120 72" className="h-20 w-32 text-[#D4A459]" fill="none" stroke="currentColor" strokeWidth="1.5">
            <ellipse cx="44" cy="38" rx="18" ry="12" transform="rotate(-18 44 38)" />
            <ellipse cx="76" cy="36" rx="18" ry="12" transform="rotate(18 76 36)" />
            <path d="M30 42c10-2 18-6 26-12M64 30c8 6 16 10 26 12" />
          </svg>
        )}
      </div>

      {/* Bottom commodity classification */}
      <div className="relative z-10 border-t border-white/15 pt-2.5 flex items-center justify-between text-xs">
        <span className="font-medium text-white truncate max-w-[68%]">{product.category}</span>
        <span className="font-mono text-[#D4A459] tabular-nums">{product.shippingTerms.join(' / ')}</span>
      </div>
    </div>
  );
}
