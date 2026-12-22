import { useMemo, useState } from 'react';
import { ArrowRight, Plane, Ship, Truck } from 'lucide-react';
import { formatTradePrice } from '../data/marketplaceData';
import {
  CountryConfig,
  CurrencyCode,
  FreightMode,
  ViewId,
} from '../types/marketplace';

interface CorridorsViewProps {
  countries: CountryConfig[];
  currency: CurrencyCode;
  onNavigate: (view: ViewId) => void;
  onOpenQuickRfq: () => void;
}

const SEA_BASE_RATE_USD: Record<string, number> = {
  pakistan: 820,
  india: 940,
  china: 1850,
  nepal: 1620,
  bangladesh: 1340,
};

const AIR_PER_KG_USD: Record<string, number> = {
  pakistan: 2.35,
  india: 2.6,
  china: 4.4,
  nepal: 3.1,
  bangladesh: 2.95,
};

export function CorridorsView({
  countries,
  currency,
  onNavigate,
  onOpenQuickRfq,
}: CorridorsViewProps) {
  const exportingCountries = useMemo(
    () => countries.filter((c) => c.role === 'exporting' && c.active),
    [countries]
  );
  const importingCountries = useMemo(
    () => countries.filter((c) => c.role === 'importing' && c.active),
    [countries]
  );

  const [originId, setOriginId] = useState(exportingCountries[0]?.id ?? 'pakistan');
  const [destId, setDestId] = useState(importingCountries[1]?.id ?? 'uae');
  const [mode, setMode] = useState<FreightMode>('Sea Freight');
  const [containersOrKg, setContainersOrKg] = useState(2);
  const [cargoValueUsd, setCargoValueUsd] = useState(45000);

  const originObj = exportingCountries.find((c) => c.id === originId) ?? exportingCountries[0];
  const destObj = importingCountries.find((c) => c.id === destId) ?? importingCountries[0];

  const estimate = useMemo(() => {
    const baseSea = SEA_BASE_RATE_USD[originId] ?? 1250;
    const baseAir = AIR_PER_KG_USD[originId] ?? 3.2;

    let freightUsd = 0;
    let transitDays = '';

    if (mode === 'Sea Freight') {
      freightUsd = baseSea * Math.max(1, containersOrKg);
      transitDays =
        originId === 'pakistan'
          ? '3–5 days'
          : originId === 'india'
          ? '4–7 days'
          : originId === 'china'
          ? '14–19 days'
          : '10–16 days';
    } else if (mode === 'Air Freight') {
      const weightKg = Math.max(50, containersOrKg * 250);
      freightUsd = weightKg * baseAir;
      transitDays = originId === 'china' ? '2–3 days airport-to-airport' : '1–2 days airport-to-airport';
    } else {
      // GCC Cross-Border Land Freight (onward port-to-inland distribution)
      freightUsd = 680 * Math.max(1, containersOrKg);
      transitDays = '2–4 days GCC bonded trucking (post-port arrival)';
    }

    const marineInsuranceUsd = Math.round(cargoValueUsd * 0.0045);
    const exportDocsUsd = 260;
    const cifLandedEstimateUsd = cargoValueUsd + freightUsd + marineInsuranceUsd + exportDocsUsd;

    return {
      freightUsd: Math.round(freightUsd),
      marineInsuranceUsd,
      exportDocsUsd,
      cifLandedEstimateUsd: Math.round(cifLandedEstimateUsd),
      transitDays,
    };
  }, [originId, mode, containersOrKg, cargoValueUsd]);

  return (
    <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Header */}
      <div className="pb-6 border-b border-slate-200">
        <p className="text-xs font-medium text-[#9A651F] mb-1.5">
          Regional Trade Architecture
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#0B1F33]">
          Asia to Gulf Export Corridors
        </h1>
        <p className="text-sm text-slate-600 mt-2 max-w-3xl">
          Dedicated maritime, air cargo, and GCC bonded land lanes linking five designated Asian manufacturing hubs with six Gulf Cooperation Council importing nations. Additional countries can be activated anytime through the Admin Console.
        </p>
      </div>

      {/* 5 Exporting Countries */}
      <section>
        <div className="flex items-baseline justify-between mb-5">
          <h2 className="font-display text-2xl font-semibold text-[#0B1F33]">
            Exporting Origins ({exportingCountries.length} Asian Countries)
          </h2>
          <span className="text-xs text-slate-500">
            Exclusive exporter registration zone
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {exportingCountries.map((country) => (
            <div
              key={country.id}
              className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-baseline justify-between">
                  <h3 className="text-base font-semibold text-[#0B1F33]">
                    {country.name}
                  </h3>
                  <span className="font-mono text-xs text-slate-500 tabular-nums">
                    {country.code} · {country.currency}
                  </span>
                </div>
                {country.transitToGulf && (
                  <p className="text-xs text-[#9A651F] font-medium mt-1">
                    Typical GCC Transit: {country.transitToGulf}
                  </p>
                )}

                <div className="mt-4 pt-3 border-t border-slate-100 space-y-2.5 text-xs">
                  <div>
                    <span className="text-slate-500 block">Primary Ports &amp; Air Hubs</span>
                    <span className="text-slate-900 font-medium">
                      {country.primaryPorts.join(' · ')}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Industrial Cities</span>
                    <span className="text-slate-700">
                      {country.cities.join(', ')}
                    </span>
                  </div>
                  {country.flagshipExports && (
                    <div>
                      <span className="text-slate-500 block">Key Wholesale Exports</span>
                      <span className="text-slate-800">
                        {country.flagshipExports.join(' · ')}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6 Gulf Importing Countries */}
      <section>
        <div className="flex items-baseline justify-between mb-5">
          <h2 className="font-display text-2xl font-semibold text-[#0B1F33]">
            Importing Destinations ({importingCountries.length} Gulf Countries)
          </h2>
          <span className="text-xs text-slate-500">
            Wholesalers, importers &amp; retail distributors
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {importingCountries.map((country) => (
            <div
              key={country.id}
              className="bg-white border border-slate-200 rounded-lg p-5"
            >
              <div className="flex items-baseline justify-between">
                <h3 className="text-base font-semibold text-[#0B1F33]">
                  {country.name}
                </h3>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  {country.code} · {country.currency}
                </span>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 space-y-2.5 text-xs">
                <div>
                  <span className="text-slate-500 block">Major Entry Ports</span>
                  <span className="text-slate-900 font-medium">
                    {country.primaryPorts.join(' · ')}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Commercial Distribution Cities</span>
                  <span className="text-slate-700">
                    {country.cities.join(', ')}
                  </span>
                </div>
                {country.complianceNote && (
                  <div>
                    <span className="text-slate-500 block">Customs &amp; Standards Note</span>
                    <span className="text-slate-600 leading-relaxed">
                      {country.complianceNote}
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Indicative Freight & CIF Landed Cost Calculator */}
      <section className="bg-[#0B1F33] text-white rounded-lg p-6 sm:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-[#E6C080] mb-2">
              Indicative Planning Calculator
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white">
              FOB to CIF Freight Estimator
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed mt-2.5">
              Model indicative Sea Freight (20ft FCL), Air Freight, or GCC Land onward transit costs between any exporting hub and Gulf destination before requesting a binding forwarder quotation.
            </p>

            {/* Freight Mode Switch */}
            <div className="mt-6 grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'Sea Freight', icon: Ship },
                  { id: 'Air Freight', icon: Plane },
                  { id: 'Land Freight', icon: Truck },
                ] as { id: FreightMode; icon: typeof Ship }[]
              ).map(({ id, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setMode(id)}
                  className={`px-3 py-2.5 rounded-md border text-xs font-medium flex flex-col items-center gap-1.5 transition-colors cursor-pointer ${
                    mode === id
                      ? 'bg-white text-[#0B1F33] border-white'
                      : 'bg-white/5 text-slate-200 border-white/15 hover:bg-white/10'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="whitespace-nowrap">{id}</span>
                </button>
              ))}
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-slate-300 mb-1.5">Origin Country</label>
                <select
                  value={originId}
                  onChange={(e) => setOriginId(e.target.value)}
                  className="w-full h-10 px-3 rounded-md bg-white/10 border border-white/20 text-white focus:outline-none focus:border-[#E6C080]"
                >
                  {exportingCountries.map((c) => (
                    <option key={c.id} value={c.id} className="text-slate-900">
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-slate-300 mb-1.5">Gulf Destination</label>
                <select
                  value={destId}
                  onChange={(e) => setDestId(e.target.value)}
                  className="w-full h-10 px-3 rounded-md bg-white/10 border border-white/20 text-white focus:outline-none focus:border-[#E6C080]"
                >
                  {importingCountries.map((c) => (
                    <option key={c.id} value={c.id} className="text-slate-900">
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-slate-300 mb-1.5">
                  {mode === 'Air Freight'
                    ? 'Air Cargo Lots (× 250 kg)'
                    : mode === 'Land Freight'
                    ? 'Bonded Trucks (40ft)'
                    : 'Containers (20ft FCL)'}
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={containersOrKg}
                  onChange={(e) =>
                    setContainersOrKg(Math.max(1, Number(e.target.value) || 1))
                  }
                  className="w-full h-10 px-3 rounded-md bg-white/10 border border-white/20 text-white font-mono tabular-nums focus:outline-none focus:border-[#E6C080]"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1.5">
                  FOB Cargo Value (USD)
                </label>
                <input
                  type="number"
                  min={1000}
                  step={1000}
                  value={cargoValueUsd}
                  onChange={(e) =>
                    setCargoValueUsd(Math.max(1000, Number(e.target.value) || 1000))
                  }
                  className="w-full h-10 px-3 rounded-md bg-white/10 border border-white/20 text-white font-mono tabular-nums focus:outline-none focus:border-[#E6C080]"
                />
              </div>
            </div>
          </div>

          {/* Right Estimate Breakdown */}
          <div className="lg:col-span-7 bg-white text-[#0F172A] rounded-lg p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200">
              <div>
                <p className="text-xs text-slate-500">Estimated Trade Lane</p>
                <p className="text-sm font-semibold text-[#0B1F33] flex items-center gap-2 mt-0.5">
                  <span>{originObj?.primaryPorts[0]}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#9A651F]" />
                  <span>{destObj?.primaryPorts[0]}</span>
                </p>
              </div>
              <span className="font-mono text-xs font-medium text-[#9A651F]">
                {mode}
              </span>
            </div>

            <dl className="divide-y divide-slate-100 text-xs mt-2">
              <div className="py-3 flex items-center justify-between">
                <dt className="text-slate-600">FOB Goods Valuation</dt>
                <dd className="font-mono font-medium text-slate-900 tabular-nums">
                  {formatTradePrice(cargoValueUsd, currency)}
                </dd>
              </div>
              <div className="py-3 flex items-center justify-between">
                <dt className="text-slate-600">Indicative {mode} Cost</dt>
                <dd className="font-mono font-medium text-slate-900 tabular-nums">
                  {formatTradePrice(estimate.freightUsd, currency)}
                </dd>
              </div>
              <div className="py-3 flex items-center justify-between">
                <dt className="text-slate-600">Marine / Cargo Insurance (0.45%)</dt>
                <dd className="font-mono font-medium text-slate-900 tabular-nums">
                  {formatTradePrice(estimate.marineInsuranceUsd, currency)}
                </dd>
              </div>
              <div className="py-3 flex items-center justify-between">
                <dt className="text-slate-600">
                  Export Documentation (COO, B/L or AWB, Attestation)
                </dt>
                <dd className="font-mono font-medium text-slate-900 tabular-nums">
                  {formatTradePrice(estimate.exportDocsUsd, currency)}
                </dd>
              </div>
              <div className="py-4 flex items-center justify-between">
                <dt className="text-sm font-semibold text-[#0B1F33]">
                  Indicative CIF Port Arrival Total
                </dt>
                <dd className="font-mono text-xl font-semibold text-[#0B1F33] tabular-nums">
                  {formatTradePrice(estimate.cifLandedEstimateUsd, currency)}
                </dd>
              </div>
            </dl>

            <div className="mt-4 pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-[11px] text-slate-500">
                Typical transit window: <strong className="text-slate-800">{estimate.transitDays}</strong>. Indicative planning estimate only; binding carrier rates are issued on formal RFQ.
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onNavigate('trade-hub')}
                  className="px-3.5 py-2 text-xs font-medium text-slate-700 border border-slate-300 hover:border-[#0B1F33] rounded-md cursor-pointer whitespace-nowrap"
                >
                  Freight Directory
                </button>
                <button
                  type="button"
                  onClick={onOpenQuickRfq}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#0B1F33] hover:bg-[#132F4C] rounded-md cursor-pointer whitespace-nowrap"
                >
                  Request Formal Quote
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
