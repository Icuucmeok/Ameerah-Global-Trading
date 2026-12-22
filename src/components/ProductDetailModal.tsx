import { useState } from 'react';
import { Bookmark, Check, Film, Layers, Package, X } from 'lucide-react';
import { formatTradePrice } from '../data/marketplaceData';
import {
  CountryConfig,
  CurrencyCode,
  Incoterm,
  WholesaleProduct,
} from '../types/marketplace';
import { ProductVisual } from './ProductVisual';

interface ProductDetailModalProps {
  product: WholesaleProduct | null;
  countries: CountryConfig[];
  currency: CurrencyCode;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onClose: () => void;
  onRequestQuote: (
    product: WholesaleProduct,
    preferredTerm: Incoterm,
    sample: boolean
  ) => void;
  onContactExporter: (exporterId: string, productTitle: string) => void;
  onViewExporterProfile: (exporterId: string) => void;
}

export function ProductDetailModal({
  product,
  countries,
  currency,
  isFavorite,
  onToggleFavorite,
  onClose,
  onRequestQuote,
  onContactExporter,
  onViewExporterProfile,
}: ProductDetailModalProps) {
  const [selectedTerm, setSelectedTerm] = useState<Incoterm>('FOB');
  const [requestSample, setRequestSample] = useState(false);
  const [activeMediaTab, setActiveMediaTab] = useState<
    'photo' | 'packaging' | 'video'
  >('photo');
  const [orderQty, setOrderQty] = useState<number>(product?.moq ?? 1);

  if (!product) return null;

  const effectiveQty = Math.max(product.moq, orderQty);

  const originCountry =
    countries.find((c) => c.id === product.originCountryId)?.name ??
    product.originCountryId;

  const baseUnitPrice =
    selectedTerm === 'CIF'
      ? product.cifPriceUsd
      : selectedTerm === 'EXW'
      ? product.exwPriceUsd
      : product.fobPriceUsd;

  // Match active bulk tier discount ratio cleanly against selected Incoterm
  const matchedTier =
    [...product.bulkTiers]
      .reverse()
      .find((t) => effectiveQty >= t.minQty) ?? product.bulkTiers[0];

  const tierRatio =
    matchedTier && product.fobPriceUsd > 0
      ? matchedTier.unitPriceUsd / product.fobPriceUsd
      : 1;
  const effectiveUnitPriceUsd = Number((baseUnitPrice * tierRatio).toFixed(2));
  const estimatedSubtotalUsd = effectiveUnitPriceUsd * effectiveQty;

  const qtyPresets = [
    { label: `MOQ (${product.moq})`, qty: product.moq },
    { label: `2× Volume (${product.moq * 2})`, qty: product.moq * 2 },
    { label: `Bulk (${product.moq * 4})`, qty: product.moq * 4 },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F33]/55 backdrop-blur-[2px] p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={product.title}
    >
      <div className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto bg-white rounded-lg border border-slate-200 shadow-2xl">
        {/* Top Modal Bar */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-4 px-6 py-4 bg-white border-b border-slate-200">
          <div className="text-xs text-slate-500 truncate">
            <span className="font-medium text-slate-800">{originCountry}</span>
            <span className="mx-2">·</span>
            <span>{product.category}</span>
            {product.subcategory && (
              <>
                <span className="mx-2">/</span>
                <span>{product.subcategory}</span>
              </>
            )}
            <span className="mx-2">·</span>
            <span className="font-mono tabular-nums">HS {product.hsCode}</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleFavorite(product.id)}
              className={`h-9 px-3 rounded-md border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                isFavorite
                  ? 'border-[#0B1F33] bg-[#0B1F33] text-white'
                  : 'border-slate-200 text-slate-700 hover:border-slate-400'
              }`}
            >
              <Bookmark
                className="h-3.5 w-3.5"
                fill={isFavorite ? 'currentColor' : 'none'}
              />
              <span>{isFavorite ? 'Saved' : 'Save Lot'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close product specification"
              className="h-9 w-9 inline-flex items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Contiguous Two-Column PDP Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
          {/* Left Column: Multi-Media Gallery, Description, Specs & Packaging */}
          <div className="lg:col-span-7 p-6 space-y-5">
            {/* Main Media Viewport */}
            <div className="aspect-[4/3] w-full rounded-md overflow-hidden border border-slate-200 bg-[#0B1F33]">
              {activeMediaTab === 'photo' && (
                <ProductVisual product={product} className="h-full w-full" />
              )}

              {activeMediaTab === 'packaging' && (
                <div className="h-full w-full bg-[#F8FAFC] p-6 flex flex-col justify-between text-[#0B1F33]">
                  <div className="flex items-center justify-between text-xs text-slate-500 font-mono">
                    <span>EXPORT PACKAGING &amp; LOADING PLATE</span>
                    <span>HS {product.hsCode}</span>
                  </div>
                  <div className="my-auto space-y-3">
                    <Package className="h-10 w-10 text-[#9A651F]" />
                    <h3 className="font-display text-xl font-semibold">
                      Container &amp; Packaging Configuration
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed max-w-md">
                      {product.packagingDetails}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
                    <span>Certifications: {product.certifications.join(' · ')}</span>
                    <span className="font-mono font-semibold text-[#0B1F33]">
                      {product.leadTimeDays}
                    </span>
                  </div>
                </div>
              )}

              {activeMediaTab === 'video' && (
                <div className="h-full w-full bg-[#0B1F33] text-white p-6 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-xs font-mono text-[#E6C080]">
                    <span>FACTORY &amp; LOT INSPECTION PREVIEW</span>
                    <span>{product.originCity}, {originCountry}</span>
                  </div>
                  <div className="my-auto text-center space-y-2.5 max-w-md mx-auto">
                    <div className="mx-auto h-12 w-12 rounded-full border border-[#E6C080]/50 flex items-center justify-center text-[#E6C080]">
                      <Film className="h-5 w-5" />
                    </div>
                    <p className="font-display text-lg font-semibold">
                      {product.videoLabel || `${product.exporterName} Production Line Walkthrough`}
                    </p>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Exporter video slots support MP4 facility tours, quality sorting inspections, and container loading verification once media storage is connected in the backend phase.
                    </p>
                  </div>
                  <div className="pt-3 border-t border-white/15 flex items-center justify-between text-[11px] text-slate-300">
                    <span>Pre-Shipment SGS / FAT Video Supported</span>
                    <span className="font-mono">HD 1080p Slot</span>
                  </div>
                </div>
              )}
            </div>

            {/* Clean Multi-Media Thumbnail Switcher */}
            <div className="grid grid-cols-3 gap-2.5">
              {(
                [
                  { id: 'photo', label: 'Product Studio', icon: Layers },
                  { id: 'packaging', label: 'Packaging & Specs', icon: Package },
                  { id: 'video', label: 'Factory Video', icon: Film },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveMediaTab(id)}
                  className={`px-3 py-2.5 rounded-md border text-xs font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    activeMediaTab === id
                      ? 'bg-[#0B1F33] text-white border-[#0B1F33]'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{label}</span>
                </button>
              ))}
            </div>

            <div>
              <h2 className="font-display text-2xl font-semibold text-[#0B1F33] leading-snug">
                {product.title}
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 mt-3">
                {product.description}
              </p>
            </div>

            {/* Technical Specifications Table */}
            <div className="pt-4 border-t border-slate-200">
              <h3 className="text-sm font-semibold text-[#0B1F33] mb-3">
                Product Specifications
              </h3>
              <dl className="divide-y divide-slate-100 border-y border-slate-100 text-xs">
                {product.specifications.map((spec) => (
                  <div
                    key={spec.label}
                    className="py-2.5 grid grid-cols-12 gap-4"
                  >
                    <dt className="col-span-5 text-slate-500 font-medium">
                      {spec.label}
                    </dt>
                    <dd className="col-span-7 text-slate-900 font-medium">
                      {spec.value}
                    </dd>
                  </div>
                ))}
                <div className="py-2.5 grid grid-cols-12 gap-4">
                  <dt className="col-span-5 text-slate-500 font-medium">
                    Export Packaging
                  </dt>
                  <dd className="col-span-7 text-slate-900">
                    {product.packagingDetails}
                  </dd>
                </div>
                <div className="py-2.5 grid grid-cols-12 gap-4">
                  <dt className="col-span-5 text-slate-500 font-medium">
                    Certifications
                  </dt>
                  <dd className="col-span-7 text-slate-900">
                    {product.certifications.join(' · ')}
                  </dd>
                </div>
                <div className="py-2.5 grid grid-cols-12 gap-4">
                  <dt className="col-span-5 text-slate-500 font-medium">
                    Gulf Destinations
                  </dt>
                  <dd className="col-span-7 text-slate-900">
                    {product.exportDestinations.join(', ')}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Right Column: Contiguous Wholesale Pricing, Container Load Estimator & RFQ CTA */}
          <div className="lg:col-span-5 p-6 bg-[#F8FAFC] flex flex-col justify-between gap-6">
            <div className="space-y-5">
              {/* Incoterm Selector */}
              <div>
                <p className="text-xs font-medium text-slate-500 mb-2">
                  Select Export Trade Term
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {product.shippingTerms.map((term) => {
                    const priceForTerm =
                      term === 'CIF'
                        ? product.cifPriceUsd
                        : term === 'EXW'
                        ? product.exwPriceUsd
                        : product.fobPriceUsd;
                    const active = selectedTerm === term;
                    return (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setSelectedTerm(term)}
                        className={`p-3 rounded-md border text-start transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#0B1F33] text-white border-[#0B1F33]'
                            : 'bg-white text-slate-800 border-slate-200 hover:border-slate-400'
                        }`}
                      >
                        <span className="block font-mono text-xs font-semibold">
                          {term}
                        </span>
                        <span
                          className={`block font-mono text-xs mt-1 tabular-nums ${
                            active ? 'text-[#E6C080]' : 'text-slate-600'
                          }`}
                        >
                          {formatTradePrice(priceForTerm, currency)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Interactive Container / Quantity Estimator */}
              <div className="bg-white border border-slate-200 rounded-md p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#0B1F33]">
                    Quick Volume &amp; Price Estimator
                  </p>
                  <span className="font-mono text-[11px] text-[#9A651F] tabular-nums">
                    MOQ {product.moq} {product.unit}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  {qtyPresets.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setOrderQty(preset.qty)}
                      className={`py-1.5 px-2 text-[11px] font-medium rounded border transition-colors cursor-pointer truncate ${
                        effectiveQty === preset.qty
                          ? 'bg-[#0B1F33] text-white border-[#0B1F33]'
                          : 'bg-[#F8FAFC] text-slate-700 border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <label className="text-xs text-slate-500">
                    Quantity ({product.unit})
                  </label>
                  <input
                    type="number"
                    min={product.moq}
                    max={product.availableQuantity}
                    value={effectiveQty}
                    onChange={(e) =>
                      setOrderQty(
                        Math.max(product.moq, Number(e.target.value) || product.moq)
                      )
                    }
                    className="h-9 w-28 px-2.5 text-xs font-mono text-end border border-slate-300 rounded-md tabular-nums"
                  />
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-baseline justify-between">
                  <div>
                    <p className="text-[11px] text-slate-500">
                      Estimated {selectedTerm} Total
                    </p>
                    <p className="font-mono text-[11px] text-slate-600 tabular-nums">
                      {formatTradePrice(effectiveUnitPriceUsd, currency)} ×{' '}
                      {effectiveQty.toLocaleString()}
                    </p>
                  </div>
                  <p className="font-mono text-xl font-semibold text-[#0B1F33] tabular-nums">
                    {formatTradePrice(estimatedSubtotalUsd, currency)}
                  </p>
                </div>
              </div>

              {/* Bulk Quantity Discount Table */}
              <div>
                <h3 className="text-xs font-semibold text-[#0B1F33] mb-2">
                  Bulk Quantity Tiers (FOB Base)
                </h3>
                <div className="bg-white border border-slate-200 rounded-md divide-y divide-slate-100">
                  {product.bulkTiers.map((tier) => {
                    const isMatched = matchedTier?.label === tier.label;
                    return (
                      <div
                        key={tier.label}
                        className={`px-3.5 py-2.5 flex items-center justify-between text-xs ${
                          isMatched ? 'bg-[#0B1F33]/5' : ''
                        }`}
                      >
                        <span
                          className={
                            isMatched
                              ? 'font-semibold text-[#0B1F33]'
                              : 'text-slate-600'
                          }
                        >
                          {tier.label}
                        </span>
                        <span className="font-mono font-semibold text-[#0B1F33] tabular-nums">
                          {formatTradePrice(tier.unitPriceUsd, currency)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Sample Availability Toggle */}
              <div>
                {product.sampleAvailable ? (
                  <label className="flex items-start gap-3 p-3.5 bg-white border border-slate-200 rounded-md cursor-pointer">
                    <input
                      type="checkbox"
                      checked={requestSample}
                      onChange={(e) => setRequestSample(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-[#0B1F33]"
                    />
                    <span className="text-xs text-slate-700 leading-relaxed">
                      <strong className="text-[#0B1F33] block">
                        Include Evaluation Sample (
                        {formatTradePrice(product.samplePriceUsd, currency)})
                      </strong>
                      Dispatched via express air courier with batch lab report.
                    </span>
                  </label>
                ) : (
                  <p className="text-xs text-slate-500">
                    Factory Acceptance Test (FAT) video inspection provided for machinery lots.
                  </p>
                )}
              </div>

              {/* Exporter Profile Summary */}
              <div className="pt-4 border-t border-slate-200">
                <p className="text-[11px] font-medium text-slate-500">
                  Exporting Manufacturer
                </p>
                <div className="mt-1 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#0B1F33]">
                      {product.exporterName}
                    </p>
                    <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                      <span>
                        {product.originCity}, {originCountry}
                      </span>
                      {product.exporterVerified && (
                        <>
                          <span>·</span>
                          <span className="text-[#15803D] font-medium inline-flex items-center gap-1">
                            <Check className="h-3 w-3" /> Verified License
                          </span>
                        </>
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onViewExporterProfile(product.exporterId);
                    }}
                    className="text-xs font-medium text-[#9A651F] hover:text-[#0B1F33] underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Company Profile
                  </button>
                </div>
              </div>
            </div>

            {/* Primary Actions */}
            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                onClick={() =>
                  onRequestQuote(product, selectedTerm, requestSample)
                }
                className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#0B1F33] hover:bg-[#132F4C] rounded-md transition-colors cursor-pointer"
              >
                Request {selectedTerm} Bulk Quotation
              </button>
              <button
                type="button"
                onClick={() =>
                  onContactExporter(product.exporterId, product.title)
                }
                className="w-full py-2.5 px-4 text-xs font-semibold text-[#0B1F33] bg-white border border-slate-300 hover:border-[#0B1F33] rounded-md transition-colors cursor-pointer"
              >
                Message Exporter Directly
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
