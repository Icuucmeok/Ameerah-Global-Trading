import { useState } from 'react';
import {
  EXPORT_DOCUMENT_GUIDE,
  INITIAL_LOGISTICS_PARTNERS,
  formatTradePrice,
} from '../data/marketplaceData';
import {
  CurrencyCode,
  FreightMode,
  RevenueConfig,
} from '../types/marketplace';

interface TradeHubViewProps {
  currency: CurrencyCode;
  revenueConfig: RevenueConfig;
  onOpenQuickRfq: () => void;
  onOpenRegistration: (role: 'exporter' | 'importer') => void;
}

export function TradeHubView({
  currency,
  revenueConfig,
  onOpenQuickRfq,
  onOpenRegistration,
}: TradeHubViewProps) {
  const [partnerFilter, setPartnerFilter] = useState<'all' | 'Freight Forwarder' | 'Customs Clearance'>('all');
  const [modeFilter, setModeFilter] = useState<'all' | FreightMode>('all');
  const [contactedPartnerId, setContactedPartnerId] = useState<string | null>(null);

  const filteredPartners = INITIAL_LOGISTICS_PARTNERS.filter((partner) => {
    if (partnerFilter !== 'all' && partner.type !== partnerFilter) return false;
    if (modeFilter !== 'all' && !partner.modes.includes(modeFilter)) return false;
    return true;
  });

  return (
    <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 py-10 space-y-14">
      {/* Page Header */}
      <div className="pb-6 border-b border-slate-200 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <p className="text-xs font-medium text-[#9A651F] mb-1.5">
            International Trade Module
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#0B1F33]">
            Logistics, Customs &amp; Trade Plans
          </h1>
          <p className="text-sm text-slate-600 mt-2 max-w-2xl">
            Accredited freight forwarders, GCC customs clearance brokers, mandatory export documentation standards, and transparent exporter membership schedules.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenQuickRfq}
          className="px-4 py-2.5 text-xs font-semibold text-white bg-[#0B1F33] hover:bg-[#132F4C] rounded-md whitespace-nowrap shrink-0 cursor-pointer self-start lg:self-auto"
        >
          Submit Import &amp; Freight RFQ
        </button>
      </div>

      {/* Section 1: Freight Forwarder & Customs Clearance Directory */}
      <section>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#0B1F33]">
              Freight Forwarders &amp; Customs Clearance Directory
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Vetted maritime, air cargo, and GCC customs specialists operating across all five Asian export origins.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(['all', 'Freight Forwarder', 'Customs Clearance'] as const).map(
              (type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setPartnerFilter(type)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                    partnerFilter === type
                      ? 'bg-[#0B1F33] text-white border-[#0B1F33]'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {type === 'all' ? 'All Services' : type}
                </button>
              )
            )}

            <select
              value={modeFilter}
              onChange={(e) => setModeFilter(e.target.value as 'all' | FreightMode)}
              aria-label="Filter by freight mode"
              className="h-8 px-2.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md focus:outline-none focus:border-[#0B1F33]"
            >
              <option value="all">All Freight Modes</option>
              <option value="Sea Freight">Sea Freight</option>
              <option value="Air Freight">Air Freight</option>
              <option value="Land Freight">Land Freight</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredPartners.map((partner) => {
            const requested = contactedPartnerId === partner.id;
            return (
              <div
                key={partner.id}
                className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs text-slate-500">
                        <span className="font-semibold text-[#9A651F]">
                          {partner.type}
                        </span>{' '}
                        · {partner.headquarters}
                      </p>
                      <h3 className="text-base font-semibold text-[#0B1F33] mt-1">
                        {partner.name}
                      </h3>
                    </div>
                    <span className="font-mono text-[11px] text-slate-500 tabular-nums shrink-0">
                      {partner.licenseRef}
                    </span>
                  </div>

                  <dl className="mt-4 pt-4 border-t border-slate-100 space-y-2.5 text-xs">
                    <div>
                      <dt className="text-slate-500">Supported Modes</dt>
                      <dd className="font-medium text-slate-900 mt-0.5">
                        {partner.modes.join(' · ')}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Active Lanes</dt>
                      <dd className="text-slate-700 mt-0.5">
                        {partner.corridors.join(' / ')}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">Capabilities</dt>
                      <dd className="text-slate-700 mt-0.5">
                        {partner.services.join(' · ')}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                  {requested ? (
                    <span className="text-xs font-medium text-[#15803D]">
                      Inquiry draft logged — ready for carrier rate sheet once backend is active.
                    </span>
                  ) : (
                    <span className="text-[11px] text-slate-500">
                      Verified GCC / Asia logistics partner
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => setContactedPartnerId(partner.id)}
                    className="px-3.5 py-2 text-xs font-semibold text-[#0B1F33] border border-slate-300 hover:border-[#0B1F33] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {requested ? 'Requested' : 'Request Rate Card'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 2: Standardized Export & Customs Documentation */}
      <section className="pt-4 border-t border-slate-200">
        <div className="mb-6">
          <h2 className="font-display text-2xl font-semibold text-[#0B1F33]">
            Export &amp; Customs Documentation Standards
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Structured document slots uploaded per order by verified exporters and inspected by Gulf importers prior to port clearance.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {EXPORT_DOCUMENT_GUIDE.map((doc) => (
            <div
              key={doc.code}
              className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-baseline justify-between gap-2 mb-2">
                  <h3 className="text-sm font-semibold text-[#0B1F33]">
                    {doc.title}
                  </h3>
                  <span className="font-mono text-xs font-semibold text-[#9A651F]">
                    {doc.code}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {doc.purpose}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between gap-2">
                <span>Issuer: {doc.issuer}</span>
                <span className="text-slate-700 font-medium">{doc.requiredFor}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 3: Commercial Membership Plans & Platform Commissions */}
      <section className="pt-4 border-t border-slate-200">
        <div className="mb-6">
          <h2 className="font-display text-2xl font-semibold text-[#0B1F33]">
            Exporter Memberships &amp; Trade Fee Schedule
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            All subscription fees, promotional packages, and order commission rates are dynamically controlled by the Admin Panel.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Monthly Plan */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">
                For growing Asian export houses
              </p>
              <h3 className="text-lg font-semibold text-[#0B1F33] mt-1">
                Growth Monthly Exporter
              </h3>
              <p className="font-mono text-3xl font-semibold text-[#0B1F33] tabular-nums mt-4">
                {formatTradePrice(revenueConfig.exporterMonthlyUsd, currency)}
                <span className="text-xs font-sans font-normal text-slate-500 ms-1">
                  / month
                </span>
              </p>

              <ul className="mt-5 pt-5 border-t border-slate-100 space-y-2.5 text-xs text-slate-700">
                <li>Unlimited wholesale product listings &amp; bulk tiers</li>
                <li>Direct Gulf importer RFQ inbox &amp; quote builder</li>
                <li>Commercial Invoice, Packing List &amp; B/L uploads</li>
                <li>Multi-currency FOB, CIF &amp; EXW price matrices</li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => onOpenRegistration('exporter')}
              className="mt-6 w-full py-2.5 px-4 text-xs font-semibold text-[#0B1F33] border border-slate-300 hover:border-[#0B1F33] rounded-md cursor-pointer"
            >
              Register Monthly Account
            </button>
          </div>

          {/* Annual Enterprise Plan */}
          <div className="bg-[#0B1F33] text-white rounded-lg p-6 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-[#E6C080]">
                For high-volume manufacturers &amp; mills
              </p>
              <h3 className="text-lg font-semibold text-white mt-1">
                Enterprise Annual Exporter
              </h3>
              <p className="font-mono text-3xl font-semibold text-white tabular-nums mt-4">
                {formatTradePrice(revenueConfig.exporterAnnualUsd, currency)}
                <span className="text-xs font-sans font-normal text-slate-300 ms-1">
                  / year
                </span>
              </p>

              <ul className="mt-5 pt-5 border-t border-white/15 space-y-2.5 text-xs text-slate-200">
                <li>Everything in Growth Monthly plus priority verification</li>
                <li>Featured Exporter directory placement included quarterly</li>
                <li>Access to Premium Gulf Buyer Tenders &amp; Bulk Leads</li>
                <li>Dedicated export analytics &amp; multi-staff sub-accounts</li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => onOpenRegistration('exporter')}
              className="mt-6 w-full py-2.5 px-4 text-xs font-semibold text-[#0B1F33] bg-[#E6C080] hover:bg-[#d7ae6a] rounded-md cursor-pointer"
            >
              Apply for Enterprise Annual
            </button>
          </div>

          {/* Transparent Trade & Promotion Schedule */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Admin-configurable rates
              </p>
              <h3 className="text-lg font-semibold text-[#0B1F33] mt-1">
                Promotions &amp; Trade Fees
              </h3>

              <dl className="mt-5 pt-4 border-t border-slate-100 divide-y divide-slate-100 text-xs">
                <div className="py-2.5 flex items-center justify-between">
                  <dt className="text-slate-600">Featured Product Promotion</dt>
                  <dd className="font-mono font-semibold text-[#0B1F33] tabular-nums">
                    {formatTradePrice(revenueConfig.featuredProductUsd, currency)}
                  </dd>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <dt className="text-slate-600">Featured Exporter Spotlight</dt>
                  <dd className="font-mono font-semibold text-[#0B1F33] tabular-nums">
                    {formatTradePrice(revenueConfig.featuredExporterUsd, currency)}
                  </dd>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <dt className="text-slate-600">Completed Order Commission</dt>
                  <dd className="font-mono font-semibold text-[#0B1F33] tabular-nums">
                    {revenueConfig.orderCommissionPct.toFixed(2)}%
                  </dd>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <dt className="text-slate-600">Trade Facilitation Fee</dt>
                  <dd className="font-mono font-semibold text-[#0B1F33] tabular-nums">
                    {revenueConfig.tradeFacilitationPct.toFixed(2)}%
                  </dd>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <dt className="text-slate-600">Logistics Partner Commission</dt>
                  <dd className="font-mono font-semibold text-[#0B1F33] tabular-nums">
                    {revenueConfig.logisticsPartnerPct.toFixed(2)}%
                  </dd>
                </div>
              </dl>
            </div>

            <p className="mt-4 text-[11px] text-slate-500">
              Gulf Importer &amp; Wholesaler accounts register at zero subscription cost.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
