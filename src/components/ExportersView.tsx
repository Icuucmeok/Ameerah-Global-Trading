import { useMemo, useState } from 'react';
import { ArrowLeft, Bookmark, Check, Search } from 'lucide-react';
import { formatTradePrice } from '../data/marketplaceData';
import {
  CountryConfig,
  CurrencyCode,
  ExporterProfile,
  WholesaleProduct,
} from '../types/marketplace';
import { ProductVisual } from './ProductVisual';

interface ExportersViewProps {
  exporters: ExporterProfile[];
  products: WholesaleProduct[];
  countries: CountryConfig[];
  currency: CurrencyCode;
  selectedExporterId: string | null;
  onSelectExporter: (id: string | null) => void;
  favoriteExporterIds: string[];
  onToggleFavoriteExporter: (id: string) => void;
  onInspectProduct: (product: WholesaleProduct) => void;
  onRequestQuote: (product: WholesaleProduct) => void;
  onContactExporter: (exporterId: string, subject?: string) => void;
  onOpenRegistration: (role: 'exporter' | 'importer') => void;
}

export function ExportersView({
  exporters,
  products,
  countries,
  currency,
  selectedExporterId,
  onSelectExporter,
  favoriteExporterIds,
  onToggleFavoriteExporter,
  onInspectProduct,
  onRequestQuote,
  onContactExporter,
  onOpenRegistration,
}: ExportersViewProps) {
  const [originFilter, setOriginFilter] = useState<string>('all');
  const [search, setSearch] = useState('');

  const exportingCountries = useMemo(
    () => countries.filter((c) => c.role === 'exporting' && c.active),
    [countries]
  );

  const countryName = (id: string) =>
    countries.find((c) => c.id === id)?.name ?? id;

  const filteredExporters = useMemo(() => {
    const q = search.trim().toLowerCase();
    return exporters.filter((exp) => {
      if (originFilter !== 'all' && exp.countryId !== originFilter) return false;
      if (q) {
        const hay = `${exp.companyName} ${exp.city} ${exp.categories.join(' ')} ${exp.summary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [exporters, originFilter, search]);

  const activeExporter = exporters.find((e) => e.id === selectedExporterId) ?? null;

  // Dedicated Exporter Company Profile View
  if (activeExporter) {
    const exporterProducts = products.filter(
      (p) => p.exporterId === activeExporter.id && p.approvalStatus === 'Approved'
    );
    const isFav = favoriteExporterIds.includes(activeExporter.id);

    return (
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 py-10">
        <button
          type="button"
          onClick={() => onSelectExporter(null)}
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 hover:text-[#0B1F33] mb-6 cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Verified Exporters Directory</span>
        </button>

        {/* Company Header */}
        <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2">
                <span className="font-semibold text-[#15803D] inline-flex items-center gap-1">
                  <Check className="h-3.5 w-3.5" /> Verified Manufacturer
                </span>
                <span>·</span>
                <span>
                  {activeExporter.city}, {countryName(activeExporter.countryId)}
                </span>
                <span>·</span>
                <span className="font-mono tabular-nums">
                  License {activeExporter.exportLicenseNo}
                </span>
                <span>·</span>
                <span className="tabular-nums">
                  Est. {activeExporter.establishedYear}
                </span>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B1F33]">
                {activeExporter.companyName}
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed max-w-3xl mt-3">
                {activeExporter.summary}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onToggleFavoriteExporter(activeExporter.id)}
                className={`px-4 py-2.5 text-xs font-medium rounded-md border inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isFav
                    ? 'bg-[#0B1F33] text-white border-[#0B1F33]'
                    : 'bg-white text-slate-700 border-slate-300 hover:border-[#0B1F33]'
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" fill={isFav ? 'currentColor' : 'none'} />
                <span>{isFav ? 'Saved Supplier' : 'Save Exporter'}</span>
              </button>
              <button
                type="button"
                onClick={() => onContactExporter(activeExporter.id)}
                className="px-5 py-2.5 text-xs font-semibold text-white bg-[#0B1F33] hover:bg-[#132F4C] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Contact Export Desk
              </button>
            </div>
          </div>

          {/* Structured Capability Grid */}
          <div className="mt-8 pt-6 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-xs">
            <div>
              <p className="text-slate-500 mb-1">Annual Export Capacity</p>
              <p className="font-semibold text-[#0B1F33]">
                {activeExporter.annualCapacity}
              </p>
            </div>
            <div>
              <p className="text-slate-500 mb-1">Minimum Order Value</p>
              <p className="font-mono font-semibold text-[#0B1F33] tabular-nums">
                {formatTradePrice(activeExporter.minOrderValueUsd, currency)}
              </p>
            </div>
            <div>
              <p className="text-slate-500 mb-1">Typical RFQ Response</p>
              <p className="font-semibold text-[#0B1F33]">
                {activeExporter.responseTime}
              </p>
            </div>
            <div>
              <p className="text-slate-500 mb-1">Buyer Rating</p>
              <p className="font-mono font-semibold text-[#0B1F33] tabular-nums">
                {activeExporter.rating.toFixed(1)} / 5.0 ({activeExporter.reviewCount} reviews)
              </p>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
            <div>
              <p className="text-slate-500 mb-1">Export Categories</p>
              <p className="text-slate-900 font-medium">
                {activeExporter.categories.join(' · ')}
              </p>
            </div>
            <div>
              <p className="text-slate-500 mb-1">Active Gulf Destinations</p>
              <p className="text-slate-900 font-medium">
                {activeExporter.primaryDestinations.join(', ')}
              </p>
            </div>
            <div>
              <p className="text-slate-500 mb-1">Audited Certifications</p>
              <p className="text-slate-900 font-medium">
                {activeExporter.certifications.join(' · ')}
              </p>
            </div>
          </div>
        </div>

        {/* Exporter's Listed Products */}
        <div className="mt-10">
          <h2 className="font-display text-2xl font-semibold text-[#0B1F33] mb-5">
            Active Wholesale Catalog ({exporterProducts.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {exporterProducts.map((product) => (
              <article
                key={product.id}
                className="group bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => onInspectProduct(product)}
                  className="aspect-[4/3] w-full block text-start cursor-pointer"
                >
                  <ProductVisual product={product} className="h-full w-full" />
                </button>
                <div className="p-5 flex-1 flex flex-col">
                  <p className="text-xs text-slate-500 mb-1">
                    {product.category} · HS {product.hsCode}
                  </p>
                  <h3 className="text-base font-semibold text-[#0B1F33] leading-snug">
                    {product.title}
                  </h3>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-baseline justify-between">
                    <span className="font-mono text-base font-semibold text-[#0B1F33] tabular-nums">
                      {formatTradePrice(product.fobPriceUsd, currency)}
                    </span>
                    <span className="text-xs text-slate-500">
                      FOB / {product.unit}
                    </span>
                  </div>
                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onRequestQuote(product)}
                      className="flex-1 py-2 px-3 text-xs font-semibold text-white bg-[#0B1F33] hover:bg-[#132F4C] rounded-md cursor-pointer"
                    >
                      Request Quote
                    </button>
                    <button
                      type="button"
                      onClick={() => onInspectProduct(product)}
                      className="py-2 px-3 text-xs font-medium text-slate-700 border border-slate-200 hover:border-slate-400 rounded-md cursor-pointer"
                    >
                      Inspect
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Gulf Buyer Reviews */}
        {activeExporter.reviews.length > 0 && (
          <div className="mt-12 pt-8 border-t border-slate-200">
            <h2 className="font-display text-2xl font-semibold text-[#0B1F33] mb-5">
              Verified Gulf Buyer Reviews
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {activeExporter.reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-white border border-slate-200 rounded-lg p-5"
                >
                  <p className="text-xs text-slate-500 mb-2">
                    <span className="font-semibold text-[#0B1F33]">
                      {rev.buyerName}
                    </span>{' '}
                    · {rev.buyerCompany} · {rev.buyerCountry} · {rev.date}
                  </p>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    “{rev.comment}”
                  </p>
                  <p className="mt-3 font-mono text-xs font-semibold text-[#9A651F] tabular-nums">
                    Rating {rev.rating}.0 / 5.0
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Main Exporters Directory
  return (
    <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs font-medium text-[#9A651F] mb-1.5">
            Audited Asian Manufacturers &amp; Export Houses
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#0B1F33]">
            Verified Exporters Directory
          </h1>
          <p className="text-sm text-slate-600 mt-2 max-w-2xl">
            Every listed manufacturer holds verified export registration in Pakistan, India, China, Nepal, or Bangladesh with active GCC customs documentation capabilities.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenRegistration('exporter')}
          className="px-4 py-2.5 text-xs font-semibold text-white bg-[#0B1F33] hover:bg-[#132F4C] rounded-md whitespace-nowrap shrink-0 cursor-pointer self-start lg:self-auto"
        >
          Apply as Verified Exporter
        </button>
      </div>

      {/* Filter Bar */}
      <div className="mt-6 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOriginFilter('all')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
              originFilter === 'all'
                ? 'bg-[#0B1F33] text-white border-[#0B1F33]'
                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
            }`}
          >
            All 5 Exporting Countries
          </button>
          {exportingCountries.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setOriginFilter(c.id)}
              className={`px-3.5 py-2 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                originFilter === c.id
                  ? 'bg-[#0B1F33] text-white border-[#0B1F33]'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="relative min-w-[260px]">
          <Search className="h-4 w-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search factory, city, or commodity..."
            className="w-full h-10 ps-9 pe-3 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-[#0B1F33]"
          />
        </div>
      </div>

      {/* Exporter Cards Grid */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredExporters.map((exp) => {
          const isFav = favoriteExporterIds.includes(exp.id);
          const count = products.filter((p) => p.exporterId === exp.id).length;

          return (
            <article
              key={exp.id}
              className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between hover:border-slate-300 transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-500">
                      <span className="font-semibold text-slate-800">
                        {countryName(exp.countryId)}
                      </span>{' '}
                      · {exp.city} · Est. {exp.establishedYear}
                      {exp.featured && (
                        <>
                          {' '}
                          · <span className="text-[#9A651F] font-medium">Featured Exporter</span>
                        </>
                      )}
                    </p>
                    <button
                      type="button"
                      onClick={() => onSelectExporter(exp.id)}
                      className="text-start cursor-pointer"
                    >
                      <h2 className="text-lg font-semibold text-[#0B1F33] hover:text-[#9A651F] transition-colors mt-1">
                        {exp.companyName}
                      </h2>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleFavoriteExporter(exp.id)}
                    aria-label={isFav ? 'Remove exporter from favorites' : 'Save exporter'}
                    className={`h-9 w-9 rounded-md border flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                      isFav
                        ? 'bg-[#0B1F33] border-[#0B1F33] text-[#E6C080]'
                        : 'border-slate-200 text-slate-500 hover:text-[#0B1F33]'
                    }`}
                  >
                    <Bookmark className="h-4 w-4" fill={isFav ? 'currentColor' : 'none'} />
                  </button>
                </div>

                <p className="text-xs leading-relaxed text-slate-600 mt-3">
                  {exp.summary}
                </p>

                <dl className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                  <div>
                    <dt className="text-slate-500">Categories</dt>
                    <dd className="font-medium text-slate-900 mt-0.5 truncate">
                      {exp.categories.join(', ')}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Export License</dt>
                    <dd className="font-mono font-medium text-slate-900 mt-0.5 tabular-nums">
                      {exp.exportLicenseNo}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Response SLA</dt>
                    <dd className="font-medium text-slate-900 mt-0.5">
                      {exp.responseTime}
                    </dd>
                  </div>
                </dl>

                <p className="mt-3 text-[11px] text-slate-500">
                  Gulf Coverage: {exp.primaryDestinations.join(' · ')}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <span className="text-xs text-slate-500 font-mono tabular-nums">
                  {count} Active Listings · ★ {exp.rating.toFixed(1)}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectExporter(exp.id)}
                    className="px-3.5 py-2 text-xs font-semibold text-white bg-[#0B1F33] hover:bg-[#132F4C] rounded-md cursor-pointer whitespace-nowrap shrink-0"
                  >
                    View Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => onContactExporter(exp.id)}
                    className="px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-200 hover:border-[#0B1F33] rounded-md cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Contact
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
