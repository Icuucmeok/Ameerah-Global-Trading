import { FormEvent, useState } from 'react';
import { Check, Upload, X } from 'lucide-react';
import {
  CountryConfig,
  ExporterProfile,
  Incoterm,
  RfqItem,
  WholesaleProduct,
} from '../types/marketplace';

interface RfqModalProps {
  open: boolean;
  product: WholesaleProduct | null;
  defaultTerm?: Incoterm;
  defaultSample?: boolean;
  defaultCountryName?: string;
  countries: CountryConfig[];
  onClose: () => void;
  onSubmitRfq: (rfq: RfqItem) => void;
}

export function RfqModal({
  open,
  product,
  defaultTerm = 'CIF',
  defaultSample = false,
  defaultCountryName,
  countries,
  onClose,
  onSubmitRfq,
}: RfqModalProps) {
  const importingCountries = countries.filter((c) => c.role === 'importing' && c.active);
  const [buyerCompany, setBuyerCompany] = useState('');
  const [buyerCountry, setBuyerCountry] = useState(
    defaultCountryName && importingCountries.some((c) => c.name === defaultCountryName)
      ? defaultCountryName
      : importingCountries[0]?.name ?? 'Qatar'
  );
  const [customTitle, setCustomTitle] = useState('');
  const [quantity, setQuantity] = useState(product ? String(product.moq) : '24');
  const [incoterm, setIncoterm] = useState<Incoterm>(defaultTerm);
  const [sampleRequested, setSampleRequested] = useState(defaultSample);
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  const selectedGulf = importingCountries.find((c) => c.name === buyerCountry);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const originName = product
      ? countries.find((c) => c.id === product.originCountryId)?.name ??
        product.originCountryId
      : 'All Exporting Hubs';

    const newRfq: RfqItem = {
      id: `RFQ-2026-${Math.floor(4200 + Math.random() * 800)}`,
      productId: product?.id,
      productTitle: product?.title ?? (customTitle.trim() || 'Custom Wholesale Import Request'),
      buyerCompany: buyerCompany.trim() || 'Gulf Wholesale Buyer',
      buyerCountry,
      destinationPort: selectedGulf?.primaryPorts[0] ?? `${buyerCountry} Main Port`,
      exporterName: product?.exporterName ?? 'Matched Verified Exporters',
      originCountry: originName,
      quantity: Math.max(1, Number(quantity) || 1),
      unit: product?.unit ?? 'MT / Units',
      incoterm,
      sampleRequested,
      status: 'Open',
      createdAt: new Date().toISOString().slice(0, 10),
      notes: notes.trim() || 'Requesting formal export quotation with lead time and COO details.',
    };

    onSubmitRfq(newRfq);
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F33]/55 backdrop-blur-[2px] p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Request Wholesale Quotation"
    >
      <div className="w-full max-w-lg bg-white border border-slate-200 rounded-lg shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-medium text-[#9A651F]">
              International RFQ Desk
            </p>
            <h2 className="text-base font-semibold text-[#0B1F33]">
              Request Bulk Export Quotation
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              onClose();
            }}
            aria-label="Close RFQ modal"
            className="h-8 w-8 inline-flex items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {submitted ? (
          <div className="p-6 text-center space-y-3">
            <div className="mx-auto h-10 w-10 rounded-full bg-emerald-50 text-[#15803D] flex items-center justify-center">
              <Check className="h-5 w-5" />
            </div>
            <h3 className="text-base font-semibold text-[#0B1F33]">
              Quotation Request Recorded
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Your RFQ has been logged into the Importer &amp; Exporter Workspaces preview. You can inspect it immediately inside the Workspaces tab.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                onClose();
              }}
              className="mt-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#0B1F33] hover:bg-[#132F4C] rounded-md cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
            {product ? (
              <div className="p-3 bg-[#F8FAFC] border border-slate-200 rounded-md">
                <p className="font-semibold text-[#0B1F33]">{product.title}</p>
                <p className="text-slate-500 mt-0.5">
                  {product.exporterName} · MOQ {product.moq} {product.unit}
                </p>
              </div>
            ) : (
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Product / Commodity Needed
                </label>
                <input
                  type="text"
                  required
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="e.g. 20ft FCL 1121 Basmati Rice or 8mm Green Cardamom"
                  className="w-full h-10 px-3 border border-slate-300 rounded-md"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Importing Company Name
                </label>
                <input
                  type="text"
                  required
                  value={buyerCompany}
                  onChange={(e) => setBuyerCompany(e.target.value)}
                  placeholder="e.g. Al-Noor Trading WLL"
                  className="w-full h-10 px-3 border border-slate-300 rounded-md"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Gulf Destination Country
                </label>
                <select
                  value={buyerCountry}
                  onChange={(e) => setBuyerCountry(e.target.value)}
                  className="w-full h-10 px-3 border border-slate-300 rounded-md bg-white"
                >
                  {importingCountries.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Order Quantity ({product?.unit ?? 'MT / Units'})
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full h-10 px-3 border border-slate-300 rounded-md font-mono tabular-nums"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Preferred Incoterm
                </label>
                <select
                  value={incoterm}
                  onChange={(e) => setIncoterm(e.target.value as Incoterm)}
                  className="w-full h-10 px-3 border border-slate-300 rounded-md bg-white font-mono"
                >
                  <option value="CIF">CIF (Cost, Insurance &amp; Freight)</option>
                  <option value="FOB">FOB (Free on Board)</option>
                  <option value="EXW">EXW (Ex Works Factory)</option>
                </select>
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={sampleRequested}
                onChange={(e) => setSampleRequested(e.target.checked)}
                className="h-4 w-4 accent-[#0B1F33]"
              />
              <span>Request physical evaluation sample before container confirmation</span>
            </label>

            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Packaging, Labeling &amp; Certification Notes
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Specify bilingual Arabic/English packaging, SASO/SFDA/Halal requirements, or target delivery window..."
                className="w-full p-3 border border-slate-300 rounded-md resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-300 rounded-md cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-semibold text-white bg-[#0B1F33] hover:bg-[#132F4C] rounded-md cursor-pointer"
              >
                Submit Quotation Request
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

interface ContactExporterModalProps {
  open: boolean;
  exporter: ExporterProfile | null;
  subjectHint?: string;
  onClose: () => void;
}

export function ContactExporterModal({
  open,
  exporter,
  subjectHint,
  onClose,
}: ContactExporterModalProps) {
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  if (!open || !exporter) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F33]/55 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Contact ${exporter.companyName}`}
    >
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-lg shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-medium text-[#9A651F]">
              Direct Trade Messaging
            </p>
            <h2 className="text-base font-semibold text-[#0B1F33]">
              {exporter.companyName}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setSent(false);
              onClose();
            }}
            aria-label="Close message dialog"
            className="h-8 w-8 inline-flex items-center justify-center rounded-md border border-slate-200 text-slate-600 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {sent ? (
          <div className="p-6 text-center space-y-3">
            <p className="text-sm font-semibold text-[#0B1F33]">
              Inquiry Draft Sent
            </p>
            <p className="text-xs text-slate-600">
              {exporter.companyName} typically responds within {exporter.responseTime.toLowerCase()}.
            </p>
            <button
              type="button"
              onClick={() => {
                setSent(false);
                setMessage('');
                onClose();
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0B1F33] rounded-md cursor-pointer"
            >
              Close
            </button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
            className="p-6 space-y-4 text-xs"
          >
            {subjectHint && (
              <p className="text-slate-600">
                Regarding: <strong className="text-[#0B1F33]">{subjectHint}</strong>
              </p>
            )}
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Your Message to Export Sales Desk
              </label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Introduce your Gulf importing company, target port, and container volume inquiry..."
                className="w-full p-3 border border-slate-300 rounded-md resize-none"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-slate-300 rounded-md text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 font-semibold text-white bg-[#0B1F33] hover:bg-[#132F4C] rounded-md cursor-pointer"
              >
                Send Inquiry
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

interface RegistrationModalProps {
  open: boolean;
  initialRole: 'exporter' | 'importer';
  defaultCountryId?: string;
  countries: CountryConfig[];
  onClose: () => void;
}

export function RegistrationModal({
  open,
  initialRole,
  defaultCountryId,
  countries,
  onClose,
}: RegistrationModalProps) {
  const [accountType, setAccountType] = useState<'exporter' | 'importer'>(initialRole);
  const [buyerSubtype, setBuyerSubtype] = useState<'Importer / Wholesaler' | 'Distributor / Retail Buyer'>(
    'Importer / Wholesaler'
  );
  const [selectedCountryId, setSelectedCountryId] = useState<string>(
    defaultCountryId ?? ''
  );
  const [companyName, setCompanyName] = useState('');
  const [licenseNo, setLicenseNo] = useState('');
  const [docName, setDocName] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  const eligibleCountries = countries.filter((c) =>
    accountType === 'exporter'
      ? c.role === 'exporting' && c.active
      : c.role === 'importing' && c.active
  );

  const activeCountry =
    eligibleCountries.find((c) => c.id === selectedCountryId) ??
    eligibleCountries[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F33]/55 backdrop-blur-[2px] p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Business Registration"
    >
      <div className="w-full max-w-lg bg-white border border-slate-200 rounded-lg shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-medium text-[#9A651F]">
              Regional B2B Onboarding
            </p>
            <h2 className="text-base font-semibold text-[#0B1F33]">
              Register Verified Trade Account
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              onClose();
            }}
            aria-label="Close registration modal"
            className="h-8 w-8 inline-flex items-center justify-center rounded-md border border-slate-200 text-slate-600 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {submitted ? (
          <div className="p-6 text-center space-y-3">
            <div className="mx-auto h-10 w-10 rounded-full bg-emerald-50 text-[#15803D] flex items-center justify-center">
              <Check className="h-5 w-5" />
            </div>
            <h3 className="text-base font-semibold text-[#0B1F33]">
              Application Layout Validated
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {companyName || 'Your business'} ({activeCountry?.name}) meets regional eligibility for{' '}
              {accountType === 'exporter' ? 'Asian Exporter' : buyerSubtype}. Live account creation &amp; document verification will be powered by PostgreSQL authentication in the backend phase.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                onClose();
              }}
              className="px-5 py-2.5 text-xs font-semibold text-white bg-[#0B1F33] rounded-md cursor-pointer"
            >
              Return to Marketplace
            </button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSubmitted(true);
            }}
            className="p-6 space-y-4 text-xs"
          >
            {/* Role Toggle */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-md">
              <button
                type="button"
                onClick={() => {
                  setAccountType('exporter');
                  setSelectedCountryId('');
                }}
                className={`py-2 px-3 rounded text-xs font-semibold transition-colors cursor-pointer ${
                  accountType === 'exporter'
                    ? 'bg-[#0B1F33] text-white'
                    : 'text-slate-600 hover:text-[#0B1F33]'
                }`}
              >
                Exporter / Manufacturer
              </button>
              <button
                type="button"
                onClick={() => {
                  setAccountType('importer');
                  setSelectedCountryId('');
                }}
                className={`py-2 px-3 rounded text-xs font-semibold transition-colors cursor-pointer ${
                  accountType === 'importer'
                    ? 'bg-[#0B1F33] text-white'
                    : 'text-slate-600 hover:text-[#0B1F33]'
                }`}
              >
                Gulf Importer / Buyer
              </button>
            </div>

            <p className="text-[11px] text-slate-500">
              {accountType === 'exporter'
                ? 'Eligible exporting nations: Pakistan, India, China, Nepal, and Bangladesh.'
                : 'Eligible Gulf importing nations: Qatar, United Arab Emirates, Saudi Arabia, Kuwait, Bahrain, and Oman.'}
            </p>

            {accountType === 'importer' && (
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Buyer Business Type
                </label>
                <select
                  value={buyerSubtype}
                  onChange={(e) =>
                    setBuyerSubtype(e.target.value as typeof buyerSubtype)
                  }
                  className="w-full h-10 px-3 border border-slate-300 rounded-md bg-white"
                >
                  <option value="Importer / Wholesaler">Importer / Wholesaler</option>
                  <option value="Distributor / Retail Buyer">
                    Distributor / Retail Business Buyer
                  </option>
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Country ({accountType === 'exporter' ? 'Asian Hub' : 'Gulf Market'})
                </label>
                <select
                  value={activeCountry?.id ?? ''}
                  onChange={(e) => setSelectedCountryId(e.target.value)}
                  className="w-full h-10 px-3 border border-slate-300 rounded-md bg-white"
                >
                  {eligibleCountries.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  City
                </label>
                <select className="w-full h-10 px-3 border border-slate-300 rounded-md bg-white">
                  {(activeCountry?.cities ?? ['Primary City']).map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block font-medium text-slate-700 mb-1">
                  Legal Company Name
                </label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Registered trade entity name"
                  className="w-full h-10 px-3 border border-slate-300 rounded-md"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-medium text-slate-700 mb-1">
                  {accountType === 'exporter'
                    ? 'Export Registration / Chamber License Number'
                    : 'Commercial Registration (CR) / Trade License Number'}
                </label>
                <input
                  type="text"
                  required
                  value={licenseNo}
                  onChange={(e) => setLicenseNo(e.target.value)}
                  placeholder="e.g. CR-402918 or Chamber Export ID"
                  className="w-full h-10 px-3 border border-slate-300 rounded-md font-mono"
                />
              </div>
            </div>

            {/* Verification Document Upload Preview */}
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Business Registration &amp; Export/Import Document (PDF / JPG)
              </label>
              <label className="flex items-center justify-between gap-3 px-4 py-3 border border-dashed border-slate-300 rounded-md bg-[#F8FAFC] hover:border-[#0B1F33] cursor-pointer">
                <span className="flex items-center gap-2 text-slate-600 truncate">
                  <Upload className="h-4 w-4 text-slate-400 shrink-0" />
                  <span className="truncate">
                    {docName || 'Select commercial license or export certificate'}
                  </span>
                </span>
                <input
                  type="file"
                  className="sr-only"
                  onChange={(e) =>
                    setDocName(e.target.files?.[0]?.name ?? '')
                  }
                />
                <span className="font-semibold text-[#0B1F33] shrink-0">Browse</span>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-slate-300 rounded-md text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 font-semibold text-white bg-[#0B1F33] hover:bg-[#132F4C] rounded-md cursor-pointer"
              >
                Submit for Verification
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
