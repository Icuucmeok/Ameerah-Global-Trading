import { ChangeEvent, FormEvent, useState } from 'react';
import {
  BarChart3,
  Check,
  FileCheck2,
  FileText,
  FlaskConical,
  ImagePlus,
  MessageSquare,
  Package,
  Plus,
  Send,
  ShoppingBag,
  Trash2,
  Upload,
  Video,
} from 'lucide-react';
import { PRODUCT_IMAGES, formatTradePrice } from '../data/marketplaceData';
import {
  AuthSession,
  BulkPriceTier,
  CategoryDefinition,
  CountryConfig,
  CurrencyCode,
  Incoterm,
  MessageThread,
  RevenueConfig,
  RfqItem,
  RfqQuoteOption,
  SampleRequestItem,
  TradeOrderRecord,
  WholesaleProduct,
} from '../types/marketplace';

interface ExporterWorkspaceProps {
  currency: CurrencyCode;
  countries: CountryConfig[];
  categories: CategoryDefinition[];
  products: WholesaleProduct[];
  rfqs: RfqItem[];
  samples: SampleRequestItem[];
  orders: TradeOrderRecord[];
  messageThreads: MessageThread[];
  revenueConfig: RevenueConfig;
  authSession: AuthSession | null;
  onAddProduct: (product: WholesaleProduct) => void;
  onUpdateProductStock: (productId: string, nextStock: number) => void;
  onToggleProductFeatured: (productId: string) => void;
  onDeleteProduct: (productId: string) => void;
  onQuoteRfq: (rfqId: string, quote: RfqQuoteOption) => void;
  onUpdateSampleStatus: (
    sampleId: string,
    status: SampleRequestItem['status'],
    courierRef?: string
  ) => void;
  onUpdateOrderStatus: (
    orderId: string,
    status: TradeOrderRecord['status']
  ) => void;
  onToggleOrderDocument: (
    orderId: string,
    docKey:
      | 'commercialInvoice'
      | 'packingList'
      | 'certificateOfOrigin'
      | 'transportDocUploaded'
  ) => void;
  onSendMessage: (threadId: string, text: string, senderName: string) => void;
  onOpenRegistration: (role: 'exporter' | 'importer') => void;
}

type ExporterTab =
  | 'products'
  | 'add-product'
  | 'rfqs'
  | 'samples'
  | 'orders'
  | 'messages'
  | 'profile-analytics';

const PRESET_STUDIO_IMAGES = [
  { label: 'Basmati Grain Lot', url: PRODUCT_IMAGES.rice },
  { label: 'Export Spices', url: PRODUCT_IMAGES.spices },
  { label: 'Textile Fabric Bolts', url: PRODUCT_IMAGES.textiles },
  { label: 'Architectural Marble', url: PRODUCT_IMAGES.marble },
  { label: 'Sialkot Leather Goods', url: PRODUCT_IMAGES.leather },
];

export function ExporterWorkspace({
  currency,
  countries,
  categories,
  products,
  rfqs,
  samples,
  orders,
  messageThreads,
  revenueConfig,
  authSession,
  onAddProduct,
  onUpdateProductStock,
  onToggleProductFeatured,
  onDeleteProduct,
  onQuoteRfq,
  onUpdateSampleStatus,
  onUpdateOrderStatus,
  onToggleOrderDocument,
  onSendMessage,
  onOpenRegistration,
}: ExporterWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<ExporterTab>('products');
  const [productSearch, setProductSearch] = useState('');
  const [stockDrafts, setStockDrafts] = useState<Record<string, string>>({});

  const exportingCountries = countries.filter(
    (c) => c.role === 'exporting' && c.active
  );
  const importingCountries = countries.filter(
    (c) => c.role === 'importing' && c.active
  );

  // Full Product Creator State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(categories[0]?.name ?? 'Rice');
  const currentCatDef = categories.find((c) => c.name === category);
  const [subcategory, setSubcategory] = useState(
    categories[0]?.subcategories[0] ?? ''
  );
  const [originCountryId, setOriginCountryId] = useState(
    exportingCountries[0]?.id ?? 'pakistan'
  );
  const currentOrigin = exportingCountries.find((c) => c.id === originCountryId);
  const [originCity, setOriginCity] = useState(
    exportingCountries[0]?.cities[0] ?? 'Karachi'
  );
  const [hsCode, setHsCode] = useState('1006.30.10');
  const [unit, setUnit] = useState('Metric Ton (MT)');
  const [fobPrice, setFobPrice] = useState('1120');
  const [cifPrice, setCifPrice] = useState('1210');
  const [exwPrice, setExwPrice] = useState('1080');
  const [moq, setMoq] = useState('20');
  const [availableQty, setAvailableQty] = useState('500');
  const [leadTime, setLeadTime] = useState('10–14 days from LC/TT');
  const [description, setDescription] = useState('');
  const [packagingDetails, setPackagingDetails] = useState(
    'Export-standard moisture-sealed packaging with bilingual Arabic & English shipping marks.'
  );
  const [certificationsText, setCertificationsText] = useState(
    'ISO 9001, Halal GCC, Certificate of Origin'
  );
  const [sampleAvailable, setSampleAvailable] = useState(true);
  const [samplePriceUsd, setSamplePriceUsd] = useState('45');
  const [selectedDestinations, setSelectedDestinations] = useState<string[]>(
    importingCountries.map((c) => c.name)
  );
  const [uploadedImages, setUploadedImages] = useState<string[]>([
    PRODUCT_IMAGES.rice,
  ]);
  const [videoLabel, setVideoLabel] = useState(
    'Factory Milling & Container Loading Walkthrough (1080p)'
  );
  const [bulkTiers, setBulkTiers] = useState<BulkPriceTier[]>([
    { minQty: 20, maxQty: 60, unitPriceUsd: 1120, label: '20–60 units (Standard FCL)' },
    { minQty: 61, maxQty: null, unitPriceUsd: 1065, label: '61+ units (Bulk Contract)' },
  ]);
  const [productSavedMsg, setProductSavedMsg] = useState('');

  // RFQ Quote Draft State
  const [quoteDrafts, setQuoteDrafts] = useState<
    Record<string, { price: string; leadTime: string; notes: string }>
  >({});

  // Sample Courier Input State
  const [courierDrafts, setCourierDrafts] = useState<Record<string, string>>({});

  // Messaging State
  const [activeThreadId, setActiveThreadId] = useState(
    messageThreads[0]?.id ?? ''
  );
  const [replyText, setReplyText] = useState('');

  // Company Export Profile & License Uploads
  const [companyName, setCompanyName] = useState(
    authSession?.companyName || 'Indus Heritage Agro Mills Pvt. Ltd.'
  );
  const [licenseNo, setLicenseNo] = useState('PK-REAP-48210');
  const [annualCapacity, setAnnualCapacity] = useState(
    '48,000 MT milled & color-sorted export volume'
  );
  const [companySummary, setCompanySummary] = useState(
    'Verified Asian export manufacturer supplying container-load wholesale commodities directly to Gulf distributors and hospitality groups.'
  );
  const [uploadedLicenseDocs, setUploadedLicenseDocs] = useState<string[]>([
    'Business_Registration_Certificate.pdf',
    'Chamber_Export_License_2026.pdf',
  ]);
  const [selectedPlan, setSelectedPlan] = useState<
    'Enterprise Annual' | 'Growth Monthly'
  >('Enterprise Annual');
  const [profileSaved, setProfileSaved] = useState(false);

  const activeThread =
    messageThreads.find((t) => t.id === activeThreadId) ?? messageThreads[0];

  const handleImageFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const urls = Array.from(files).map((f) => URL.createObjectURL(f));
    setUploadedImages((prev) => [...prev, ...urls].slice(0, 6));
  };

  const handleLicenseFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const names = Array.from(files).map((f) => f.name);
    setUploadedLicenseDocs((prev) => [...prev, ...names]);
  };

  const toggleDestination = (name: string) => {
    setSelectedDestinations((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const handleCreateProduct = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const fob = Math.max(1, Number(fobPrice) || 100);
    const cif = Math.max(fob, Number(cifPrice) || fob + 80);
    const exw = Math.max(1, Number(exwPrice) || Math.max(1, fob - 30));
    const parsedMoq = Math.max(1, Number(moq) || 1);
    const parsedStock = Math.max(parsedMoq, Number(availableQty) || parsedMoq * 10);

    const created: WholesaleProduct = {
      id: `prod-exp-${Date.now()}`,
      title: title.trim(),
      category,
      subcategory: subcategory || currentCatDef?.subcategories[0],
      originCountryId,
      originCity,
      exporterId: 'exp-indus-mills',
      exporterName: companyName,
      exporterVerified: true,
      description:
        description.trim() ||
        'Direct manufacturer export lot prepared for Gulf wholesale importers with FOB, CIF, and EXW shipping terms.',
      imageUrl: uploadedImages[0],
      galleryImages: uploadedImages,
      videoLabel: videoLabel.trim() || undefined,
      hsCode: hsCode.trim() || '8479.89.00',
      unit: unit.trim() || 'Unit',
      fobPriceUsd: fob,
      cifPriceUsd: cif,
      exwPriceUsd: exw,
      moq: parsedMoq,
      availableQuantity: parsedStock,
      bulkTiers:
        bulkTiers.length > 0
          ? bulkTiers
          : [{ minQty: parsedMoq, maxQty: null, unitPriceUsd: fob, label: `${parsedMoq}+ ${unit}` }],
      exportDestinations:
        selectedDestinations.length > 0
          ? selectedDestinations
          : importingCountries.map((c) => c.name),
      packagingDetails: packagingDetails.trim(),
      specifications: [
        { label: 'Export Origin', value: `${originCity}, ${currentOrigin?.name ?? originCountryId}` },
        { label: 'Port of Loading', value: currentOrigin?.primaryPorts[0] ?? 'Primary Export Port' },
        { label: 'HS Classification', value: hsCode.trim() || '8479.89.00' },
      ],
      shippingTerms: ['FOB', 'CIF', 'EXW'] as Incoterm[],
      certifications: certificationsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      sampleAvailable,
      samplePriceUsd: sampleAvailable ? Math.max(0, Number(samplePriceUsd) || 0) : 0,
      leadTimeDays: leadTime.trim() || '10–14 days',
      approvalStatus: 'Pending Review',
    };

    onAddProduct(created);
    setTitle('');
    setDescription('');
    setProductSavedMsg(
      'Product submitted to Doha Admin Approval Queue. Approve it inside the Admin Panel to publish live.'
    );
    setTimeout(() => setProductSavedMsg(''), 5000);
  };

  const handleSendQuote = (rfq: RfqItem) => {
    const draft = quoteDrafts[rfq.id];
    const price = Number(draft?.price);
    if (!price || price <= 0) return;

    const newQuote: RfqQuoteOption = {
      id: `qt-${Date.now()}`,
      exporterName: companyName,
      originCountry: currentOrigin?.name ?? 'Pakistan',
      unitPriceUsd: price,
      incoterm: rfq.incoterm,
      leadTimeDays: draft?.leadTime?.trim() || '10 days from LC/TT',
      samplePriceUsd: 45,
      notes:
        draft?.notes?.trim() ||
        'Direct export quote including Chamber COO & standard container loading.',
    };

    onQuoteRfq(rfq.id, newQuote);
    setQuoteDrafts((prev) => ({
      ...prev,
      [rfq.id]: { price: '', leadTime: '', notes: '' },
    }));
  };

  const handleReplySubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!activeThread || !replyText.trim()) return;
    onSendMessage(activeThread.id, replyText.trim(), `${companyName} (Export Desk)`);
    setReplyText('');
  };

  const filteredProducts = products.filter(
    (p) =>
      p.title.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.category.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.hsCode.toLowerCase().includes(productSearch.toLowerCase())
  );

  const totalOrderVolumeUsd = orders.reduce((acc, o) => acc + o.totalUsd, 0);

  const navItems: {
    id: ExporterTab;
    label: string;
    count?: number;
    icon: typeof Package;
  }[] = [
    { id: 'products', label: 'My Product Listings', count: products.length, icon: Package },
    { id: 'add-product', label: 'Add Wholesale Product', icon: Plus },
    { id: 'rfqs', label: 'Incoming Buyer RFQs', count: rfqs.length, icon: FileText },
    { id: 'samples', label: 'Sample Requests', count: samples.length, icon: FlaskConical },
    { id: 'orders', label: 'Export Orders & Docs', count: orders.length, icon: ShoppingBag },
    { id: 'messages', label: 'Buyer Messages', count: messageThreads.length, icon: MessageSquare },
    { id: 'profile-analytics', label: 'Company & Analytics', icon: BarChart3 },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Sidebar */}
      <aside className="lg:col-span-3 bg-white border border-slate-200 rounded-lg p-4 space-y-1">
        <div className="px-3 pt-1 pb-3 border-b border-slate-100 mb-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9A651F]">
            Asian Exporter Panel
          </p>
          <p className="text-xs font-semibold text-[#0B1F33] mt-1 truncate">
            {companyName}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5 font-mono">
            License: {licenseNo}
          </p>
        </div>

        {navItems.map(({ id, label, count, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-md text-xs font-medium text-start transition-colors cursor-pointer ${
                active
                  ? 'bg-[#0B1F33] text-white'
                  : 'text-slate-700 hover:bg-slate-50 hover:text-[#0B1F33]'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{label}</span>
              </span>
              {typeof count === 'number' && (
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    active ? 'text-[#E6C080]' : 'text-slate-400'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}

        <div className="pt-4 mt-4 border-t border-slate-100 px-3 space-y-2.5">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Quick-Start Checklist
          </p>
          <div className="space-y-1.5 text-[11px]">
            <button
              type="button"
              onClick={() => setActiveTab('profile-analytics')}
              className="w-full flex items-center justify-between text-start text-slate-700 hover:text-[#0B1F33] cursor-pointer"
            >
              <span>1. Trade License &amp; Profile</span>
              <span className="font-mono text-[#15803D]">
                {uploadedLicenseDocs.length} PDF
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('add-product')}
              className="w-full flex items-center justify-between text-start text-slate-700 hover:text-[#0B1F33] cursor-pointer"
            >
              <span>2. Add Wholesale Lot</span>
              <span className="font-mono text-[#15803D]">{products.length}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('rfqs')}
              className="w-full flex items-center justify-between text-start text-slate-700 hover:text-[#0B1F33] cursor-pointer"
            >
              <span>3. Quote Gulf Buyer RFQs</span>
              <span className="font-mono text-[#9A651F]">{rfqs.length}</span>
            </button>
          </div>
          <button
            type="button"
            onClick={() => onOpenRegistration('exporter')}
            className="pt-1 block text-xs font-semibold text-[#9A651F] hover:text-[#0B1F33] underline underline-offset-4 cursor-pointer"
          >
            Register Another Factory
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:col-span-9 bg-white border border-slate-200 rounded-lg p-6 min-h-[580px]">
        {/* TAB 1: PRODUCT INVENTORY */}
        {activeTab === 'products' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <p className="text-xs text-slate-500">
                  Exporter Desk / Catalog &amp; Stock Control
                </p>
                <h2 className="text-lg font-semibold text-[#0B1F33] mt-0.5">
                  Published &amp; Pending Export Lots ({filteredProducts.length})
                </h2>
              </div>
              <div className="flex items-center gap-2.5">
                <input
                  type="search"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Filter by title, category, HS..."
                  className="h-9 px-3 text-xs border border-slate-300 rounded-md w-52 focus:outline-none focus:border-[#0B1F33]"
                />
                <button
                  type="button"
                  onClick={() => setActiveTab('add-product')}
                  className="h-9 px-3.5 text-xs font-semibold text-white bg-[#0B1F33] hover:bg-[#132F4C] rounded-md cursor-pointer"
                >
                  + Add Product
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2.5 pe-4 text-start font-medium">Product &amp; HS</th>
                    <th className="py-2.5 pe-4 text-end font-medium">FOB / CIF / EXW</th>
                    <th className="py-2.5 pe-4 text-end font-medium">Available Stock</th>
                    <th className="py-2.5 pe-4 text-end font-medium">Status</th>
                    <th className="py-2.5 text-end font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/70">
                      <td className="py-3 pe-4">
                        <p className="font-semibold text-[#0B1F33]">
                          {p.title}
                          {p.featured && (
                            <span className="ms-2 text-[#9A651F] font-medium">· Featured</span>
                          )}
                        </p>
                        <p className="text-slate-500 mt-0.5">
                          {p.category}
                          {p.subcategory ? ` / ${p.subcategory}` : ''} · {p.originCity} · HS{' '}
                          {p.hsCode}
                        </p>
                      </td>
                      <td className="py-3 pe-4 text-end font-mono tabular-nums whitespace-nowrap">
                        {formatTradePrice(p.fobPriceUsd, currency)} /{' '}
                        {formatTradePrice(p.cifPriceUsd, currency)} /{' '}
                        {formatTradePrice(p.exwPriceUsd, currency)}
                      </td>
                      <td className="py-3 pe-4 text-end whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <input
                            type="number"
                            min={p.moq}
                            value={stockDrafts[p.id] ?? String(p.availableQuantity)}
                            onChange={(e) =>
                              setStockDrafts((prev) => ({
                                ...prev,
                                [p.id]: e.target.value,
                              }))
                            }
                            onBlur={() => {
                              const val = Number(stockDrafts[p.id]);
                              if (val > 0 && val !== p.availableQuantity) {
                                onUpdateProductStock(p.id, val);
                              }
                            }}
                            className="w-20 h-7 px-2 text-end font-mono tabular-nums border border-slate-300 rounded"
                          />
                        </div>
                      </td>
                      <td className="py-3 pe-4 text-end whitespace-nowrap">
                        <span
                          className={`font-medium ${
                            p.approvalStatus === 'Approved'
                              ? 'text-[#15803D]'
                              : p.approvalStatus === 'Pending Review'
                              ? 'text-[#B45309]'
                              : 'text-[#B91C1C]'
                          }`}
                        >
                          {p.approvalStatus}
                        </span>
                      </td>
                      <td className="py-3 text-end whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onToggleProductFeatured(p.id)}
                            className="text-[11px] font-medium text-[#9A651F] hover:text-[#0B1F33] cursor-pointer"
                          >
                            {p.featured ? 'Unfeature' : 'Promote'}
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteProduct(p.id)}
                            className="p-1 text-slate-400 hover:text-[#B91C1C] cursor-pointer"
                            aria-label="Delete product"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: FULL WHOLESALE PRODUCT CREATOR */}
        {activeTab === 'add-product' && (
          <form onSubmit={handleCreateProduct} className="space-y-6">
            <div className="pb-4 border-b border-slate-200">
              <p className="text-xs text-slate-500">
                Exporter Desk / Multi-Media Listing Builder
              </p>
              <h2 className="text-lg font-semibold text-[#0B1F33] mt-0.5">
                Add Wholesale Export Product
              </h2>
            </div>

            {productSavedMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-md text-xs font-medium text-[#15803D] flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0" />
                <span>{productSavedMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              <div className="sm:col-span-2">
                <label className="block font-medium text-slate-700 mb-1">
                  Product Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Grade-A1 1121 Steam Basmati Rice (24-Month Aged)"
                  className="w-full h-9 px-3 border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1F33]"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  HS Code
                </label>
                <input
                  type="text"
                  value={hsCode}
                  onChange={(e) => setHsCode(e.target.value)}
                  placeholder="1006.30.10"
                  className="w-full h-9 px-3 border border-slate-300 rounded-md font-mono"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => {
                    const next = e.target.value;
                    setCategory(next);
                    const def = categories.find((c) => c.name === next);
                    setSubcategory(def?.subcategories[0] ?? '');
                  }}
                  className="w-full h-9 px-3 bg-white border border-slate-300 rounded-md"
                >
                  {categories.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Sub-Category
                </label>
                <select
                  value={subcategory}
                  onChange={(e) => setSubcategory(e.target.value)}
                  className="w-full h-9 px-3 bg-white border border-slate-300 rounded-md"
                >
                  {(currentCatDef?.subcategories ?? ['Standard Wholesale']).map(
                    (sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Unit of Measure
                </label>
                <input
                  type="text"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-300 rounded-md"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Origin Country (Asian Hubs)
                </label>
                <select
                  value={originCountryId}
                  onChange={(e) => {
                    const next = e.target.value;
                    setOriginCountryId(next);
                    const found = exportingCountries.find((c) => c.id === next);
                    if (found) setOriginCity(found.cities[0] ?? '');
                  }}
                  className="w-full h-9 px-3 bg-white border border-slate-300 rounded-md"
                >
                  {exportingCountries.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Manufacturing / Export City
                </label>
                <select
                  value={originCity}
                  onChange={(e) => setOriginCity(e.target.value)}
                  className="w-full h-9 px-3 bg-white border border-slate-300 rounded-md"
                >
                  {(currentOrigin?.cities ?? [originCity]).map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Lead Time
                </label>
                <input
                  type="text"
                  value={leadTime}
                  onChange={(e) => setLeadTime(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-300 rounded-md"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  FOB Price (USD) *
                </label>
                <input
                  type="number"
                  required
                  value={fobPrice}
                  onChange={(e) => setFobPrice(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-300 rounded-md font-mono tabular-nums"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  CIF Gulf Price (USD) *
                </label>
                <input
                  type="number"
                  required
                  value={cifPrice}
                  onChange={(e) => setCifPrice(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-300 rounded-md font-mono tabular-nums"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  EXW Factory Price (USD) *
                </label>
                <input
                  type="number"
                  required
                  value={exwPrice}
                  onChange={(e) => setExwPrice(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-300 rounded-md font-mono tabular-nums"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Minimum Order Qty (MOQ) *
                </label>
                <input
                  type="number"
                  required
                  value={moq}
                  onChange={(e) => setMoq(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-300 rounded-md font-mono tabular-nums"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Available Quantity *
                </label>
                <input
                  type="number"
                  required
                  value={availableQty}
                  onChange={(e) => setAvailableQty(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-300 rounded-md font-mono tabular-nums"
                />
              </div>

              <div className="flex items-end gap-3">
                <label className="flex items-center gap-2 h-9 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sampleAvailable}
                    onChange={(e) => setSampleAvailable(e.target.checked)}
                    className="accent-[#0B1F33]"
                  />
                  <span className="font-medium text-slate-700">Sample Available</span>
                </label>
                {sampleAvailable && (
                  <input
                    type="number"
                    value={samplePriceUsd}
                    onChange={(e) => setSamplePriceUsd(e.target.value)}
                    placeholder="USD"
                    className="w-24 h-9 px-2.5 border border-slate-300 rounded-md font-mono tabular-nums"
                  />
                )}
              </div>
            </div>

            {/* Multiple Product Images & Factory Video Section */}
            <div className="p-4 bg-[#F8FAFC] border border-slate-200 rounded-lg space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-[#0B1F33] flex items-center gap-1.5">
                  <ImagePlus className="h-4 w-4 text-[#9A651F]" />
                  Product Images ({uploadedImages.length}/6) &amp; Factory Video
                </p>
                <label className="px-3 py-1.5 bg-white border border-slate-300 hover:border-[#0B1F33] rounded-md font-medium text-[#0B1F33] cursor-pointer inline-flex items-center gap-1.5">
                  <Upload className="h-3.5 w-3.5" />
                  Upload Photos
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageFileSelect}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] text-slate-500">Quick studio presets:</span>
                {PRESET_STUDIO_IMAGES.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() =>
                      setUploadedImages((prev) =>
                        prev.includes(preset.url)
                          ? prev
                          : [...prev, preset.url].slice(0, 6)
                      )
                    }
                    className="text-[11px] text-[#0B1F33] underline underline-offset-2 hover:text-[#9A651F] cursor-pointer"
                  >
                    + {preset.label}
                  </button>
                ))}
              </div>

              {uploadedImages.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                  {uploadedImages.map((src, idx) => (
                    <div
                      key={`${src}-${idx}`}
                      className="relative aspect-square rounded border border-slate-200 overflow-hidden bg-white"
                    >
                      <img
                        src={src}
                        alt={`Product upload ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setUploadedImages((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        className="absolute top-1 end-1 bg-[#0B1F33]/80 text-white text-[10px] px-1.5 py-0.5 rounded cursor-pointer"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-2 border-t border-slate-200 flex items-center gap-2">
                <Video className="h-4 w-4 text-[#9A651F] shrink-0" />
                <input
                  type="text"
                  value={videoLabel}
                  onChange={(e) => setVideoLabel(e.target.value)}
                  placeholder="Optional factory inspection / loading video title"
                  className="flex-1 h-8 px-2.5 bg-white border border-slate-300 rounded text-xs"
                />
              </div>
            </div>

            {/* Bulk Quantity Discount Tiers */}
            <div className="p-4 bg-[#F8FAFC] border border-slate-200 rounded-lg space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-[#0B1F33]">
                  Bulk Quantity Discount Tiers
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setBulkTiers((prev) => [
                      ...prev,
                      {
                        minQty: (prev[prev.length - 1]?.minQty ?? 10) + 50,
                        maxQty: null,
                        unitPriceUsd: Math.max(1, Number(fobPrice) - 60),
                        label: 'Container Volume Tier',
                      },
                    ])
                  }
                  className="text-xs font-semibold text-[#9A651F] hover:text-[#0B1F33] cursor-pointer"
                >
                  + Add Tier
                </button>
              </div>

              <div className="space-y-2">
                {bulkTiers.map((tier, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-12 gap-2 items-center"
                  >
                    <input
                      type="number"
                      value={tier.minQty}
                      onChange={(e) =>
                        setBulkTiers((prev) =>
                          prev.map((t, i) =>
                            i === idx ? { ...t, minQty: Number(e.target.value) } : t
                          )
                        )
                      }
                      placeholder="Min"
                      className="col-span-2 h-8 px-2 bg-white border border-slate-300 rounded font-mono tabular-nums"
                    />
                    <input
                      type="number"
                      value={tier.unitPriceUsd}
                      onChange={(e) =>
                        setBulkTiers((prev) =>
                          prev.map((t, i) =>
                            i === idx
                              ? { ...t, unitPriceUsd: Number(e.target.value) }
                              : t
                          )
                        )
                      }
                      placeholder="USD"
                      className="col-span-3 h-8 px-2 bg-white border border-slate-300 rounded font-mono tabular-nums"
                    />
                    <input
                      type="text"
                      value={tier.label}
                      onChange={(e) =>
                        setBulkTiers((prev) =>
                          prev.map((t, i) =>
                            i === idx ? { ...t, label: e.target.value } : t
                          )
                        )
                      }
                      placeholder="Tier description"
                      className="col-span-6 h-8 px-2 bg-white border border-slate-300 rounded"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setBulkTiers((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="col-span-1 text-slate-400 hover:text-[#B91C1C] cursor-pointer text-end"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Gulf Destinations + Packaging & Certifications */}
            <div className="space-y-4 text-xs">
              <div>
                <p className="font-medium text-slate-700 mb-2">
                  Available Gulf Destination Markets
                </p>
                <div className="flex flex-wrap gap-3">
                  {importingCountries.map((c) => (
                    <label
                      key={c.id}
                      className="inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedDestinations.includes(c.name)}
                        onChange={() => toggleDestination(c.name)}
                        className="accent-[#0B1F33]"
                      />
                      <span className="text-slate-700">{c.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Packaging Details
                  </label>
                  <input
                    type="text"
                    value={packagingDetails}
                    onChange={(e) => setPackagingDetails(e.target.value)}
                    className="w-full h-9 px-3 border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Certifications (comma separated)
                  </label>
                  <input
                    type="text"
                    value={certificationsText}
                    onChange={(e) => setCertificationsText(e.target.value)}
                    className="w-full h-9 px-3 border border-slate-300 rounded-md"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Export Specifications &amp; Commercial Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Specify grade, moisture/GSM/dimensions, port of loading, and Gulf compliance readiness..."
                  className="w-full p-3 border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1F33]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-semibold text-white bg-[#0B1F33] hover:bg-[#132F4C] rounded-md cursor-pointer"
            >
              Submit Product Listing for Admin Approval
            </button>
          </form>
        )}

        {/* TAB 3: INCOMING BUYER RFQS */}
        {activeTab === 'rfqs' && (
          <div className="space-y-5">
            <div className="pb-4 border-b border-slate-200">
              <p className="text-xs text-slate-500">
                Exporter Desk / Quotation Inbox
              </p>
              <h2 className="text-lg font-semibold text-[#0B1F33] mt-0.5">
                Respond to Gulf Buyer Quotation Requests ({rfqs.length})
              </h2>
            </div>

            <div className="divide-y divide-slate-200">
              {rfqs.map((rfq) => {
                const draft = quoteDrafts[rfq.id] ?? {
                  price: '',
                  leadTime: '',
                  notes: '',
                };
                return (
                  <div key={rfq.id} className="py-4 space-y-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <span className="font-mono text-xs text-slate-500 me-2">
                          {rfq.id}
                        </span>
                        <span className="text-sm font-semibold text-[#0B1F33]">
                          {rfq.productTitle}
                        </span>
                        {rfq.premiumLead && (
                          <span className="ms-2 text-[11px] font-semibold text-[#9A651F]">
                            · Premium Buyer Lead
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-xs font-semibold text-[#0B1F33] tabular-nums">
                        {rfq.quantity} {rfq.unit} · {rfq.incoterm} → {rfq.destinationPort}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600">
                      Buyer: <strong className="text-slate-900">{rfq.buyerCompany}</strong> ({rfq.buyerCountry}) · Notes: {rfq.notes}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                      <input
                        type="number"
                        placeholder="USD Unit Price"
                        value={draft.price}
                        onChange={(e) =>
                          setQuoteDrafts((prev) => ({
                            ...prev,
                            [rfq.id]: { ...draft, price: e.target.value },
                          }))
                        }
                        className="sm:col-span-3 h-9 px-3 text-xs font-mono border border-slate-300 rounded-md tabular-nums"
                      />
                      <input
                        type="text"
                        placeholder="Lead time (e.g. 9 days)"
                        value={draft.leadTime}
                        onChange={(e) =>
                          setQuoteDrafts((prev) => ({
                            ...prev,
                            [rfq.id]: { ...draft, leadTime: e.target.value },
                          }))
                        }
                        className="sm:col-span-3 h-9 px-3 text-xs border border-slate-300 rounded-md"
                      />
                      <input
                        type="text"
                        placeholder="Packaging / COO / loading terms"
                        value={draft.notes}
                        onChange={(e) =>
                          setQuoteDrafts((prev) => ({
                            ...prev,
                            [rfq.id]: { ...draft, notes: e.target.value },
                          }))
                        }
                        className="sm:col-span-4 h-9 px-3 text-xs border border-slate-300 rounded-md"
                      />
                      <button
                        type="button"
                        onClick={() => handleSendQuote(rfq)}
                        className="sm:col-span-2 h-9 px-3 text-xs font-semibold text-white bg-[#0B1F33] hover:bg-[#132F4C] rounded-md cursor-pointer"
                      >
                        Send Quote
                      </button>
                    </div>

                    {rfq.quotedPriceUsd && (
                      <p className="text-xs text-[#15803D] font-mono tabular-nums">
                        Latest Sent Quote: {formatTradePrice(rfq.quotedPriceUsd, currency)} ·{' '}
                        {rfq.quotes?.length ?? 1} total offer(s) visible in Buyer Comparison
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: SAMPLE REQUESTS MANAGER */}
        {activeTab === 'samples' && (
          <div className="space-y-5">
            <div className="pb-4 border-b border-slate-200">
              <p className="text-xs text-slate-500">
                Exporter Desk / Sample Dispatch Control
              </p>
              <h2 className="text-lg font-semibold text-[#0B1F33] mt-0.5">
                Incoming Gulf Sample Requests ({samples.length})
              </h2>
            </div>

            <div className="divide-y divide-slate-200 text-xs">
              {samples.map((s) => (
                <div
                  key={s.id}
                  className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-semibold text-[#0B1F33]">
                      <span className="font-mono text-slate-500 me-2">{s.id}</span>
                      {s.productTitle}
                    </p>
                    <p className="text-slate-500 mt-1">
                      Buyer: {s.buyerCompany} ({s.buyerCountry}) · Fee:{' '}
                      <span className="font-mono text-slate-700 tabular-nums">
                        {formatTradePrice(s.samplePriceUsd, currency)}
                      </span>{' '}
                      · Status:{' '}
                      <strong
                        className={
                          s.status === 'Dispatched' || s.status === 'Approved'
                            ? 'text-[#15803D]'
                            : s.status === 'Declined'
                            ? 'text-[#B91C1C]'
                            : 'text-[#B45309]'
                        }
                      >
                        {s.status}
                      </strong>
                      {s.courierRef ? ` · AWB ${s.courierRef}` : ''}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <input
                      type="text"
                      value={courierDrafts[s.id] ?? s.courierRef ?? ''}
                      onChange={(e) =>
                        setCourierDrafts((prev) => ({
                          ...prev,
                          [s.id]: e.target.value,
                        }))
                      }
                      placeholder="DHL / Aramex Ref"
                      className="h-8 w-36 px-2.5 border border-slate-300 rounded font-mono text-[11px]"
                    />
                    <button
                      type="button"
                      onClick={() => onUpdateSampleStatus(s.id, 'Approved')}
                      className="px-2.5 py-1.5 border border-slate-300 hover:border-[#0B1F33] text-[#0B1F33] font-medium rounded cursor-pointer"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSampleStatus(
                          s.id,
                          'Dispatched',
                          courierDrafts[s.id] || `DHL-GCC-${Math.floor(100000 + Math.random() * 899999)}`
                        )
                      }
                      className="px-2.5 py-1.5 bg-[#0B1F33] text-white font-semibold rounded cursor-pointer"
                    >
                      Mark Dispatched
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateSampleStatus(s.id, 'Declined')}
                      className="px-2.5 py-1.5 text-slate-500 hover:text-[#B91C1C] cursor-pointer"
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: EXPORT ORDERS & DOCUMENT UPLOADER */}
        {activeTab === 'orders' && (
          <div className="space-y-5">
            <div className="pb-4 border-b border-slate-200">
              <p className="text-xs text-slate-500">
                Exporter Desk / Fulfillment, Shipping Milestones &amp; Export Documents
              </p>
              <h2 className="text-lg font-semibold text-[#0B1F33] mt-0.5">
                Export Orders &amp; Customs Document Uploader ({orders.length})
              </h2>
            </div>

            <div className="divide-y divide-slate-200 text-xs">
              {orders.map((order) => (
                <div key={order.id} className="py-5 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-[#0B1F33] text-sm">
                        <span className="font-mono text-xs text-slate-500 me-2">
                          {order.id}
                        </span>
                        {order.productTitle}
                      </p>
                      <p className="text-slate-500 mt-0.5">
                        Importer: {order.importerCompany} · {order.corridor} ·{' '}
                        {order.quantityLabel} ·{' '}
                        <strong className="font-mono text-[#0B1F33] tabular-nums">
                          {formatTradePrice(order.totalUsd, currency)}
                        </strong>
                      </p>
                    </div>

                    <select
                      value={order.status}
                      onChange={(e) =>
                        onUpdateOrderStatus(
                          order.id,
                          e.target.value as TradeOrderRecord['status']
                        )
                      }
                      className="h-8 px-2.5 bg-white border border-slate-300 rounded-md font-semibold text-[#0B1F33]"
                    >
                      <option value="Confirmed">Confirmed</option>
                      <option value="Export Docs Ready">Export Docs Ready</option>
                      <option value="In Transit">In Transit</option>
                      <option value="Customs Clearance">Customs Clearance</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                    {(
                      [
                        {
                          key: 'commercialInvoice',
                          label: 'Commercial Invoice',
                          done: order.documents.commercialInvoice,
                        },
                        {
                          key: 'packingList',
                          label: 'Packing List',
                          done: order.documents.packingList,
                        },
                        {
                          key: 'certificateOfOrigin',
                          label: 'Certificate of Origin',
                          done: order.documents.certificateOfOrigin,
                        },
                        {
                          key: 'transportDocUploaded',
                          label: order.documents.transportDoc,
                          done: order.documents.transportDocUploaded,
                        },
                      ] as const
                    ).map((doc) => (
                      <button
                        key={doc.key}
                        type="button"
                        onClick={() => onToggleOrderDocument(order.id, doc.key)}
                        className={`p-2.5 rounded-md border text-start transition-colors cursor-pointer ${
                          doc.done
                            ? 'border-emerald-200 bg-emerald-50/70 text-[#15803D]'
                            : 'border-slate-200 bg-[#F8FAFC] text-slate-600 hover:border-[#0B1F33]'
                        }`}
                      >
                        <p className="font-semibold flex items-center gap-1.5">
                          <FileCheck2 className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{doc.label}</span>
                        </p>
                        <p className="text-[10px] mt-1">
                          {doc.done ? 'Uploaded (Click to replace)' : 'Click to Upload PDF'}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: BUYER MESSAGES */}
        {activeTab === 'messages' && (
          <div className="space-y-4">
            <div className="pb-4 border-b border-slate-200">
              <p className="text-xs text-slate-500">
                Exporter Desk / Buyer Inquiries
              </p>
              <h2 className="text-lg font-semibold text-[#0B1F33] mt-0.5">
                Gulf Buyer Conversations ({messageThreads.length})
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 min-h-[420px]">
              <div className="md:col-span-5 border border-slate-200 rounded-md divide-y divide-slate-100">
                {messageThreads.map((t) => {
                  const active = activeThread?.id === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActiveThreadId(t.id)}
                      className={`w-full p-3.5 text-start cursor-pointer ${
                        active ? 'bg-[#0B1F33] text-white' : 'bg-white hover:bg-slate-50'
                      }`}
                    >
                      <p className={`text-xs font-semibold truncate ${active ? 'text-white' : 'text-[#0B1F33]'}`}>
                        {t.buyerCompany}
                      </p>
                      <p className={`text-[11px] truncate mt-0.5 ${active ? 'text-slate-200' : 'text-slate-600'}`}>
                        {t.subject}
                      </p>
                      <p className={`text-[10px] mt-1 ${active ? 'text-[#E6C080]' : 'text-slate-400'}`}>
                        {t.corridor}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="md:col-span-7 border border-slate-200 rounded-md flex flex-col justify-between bg-[#F8FAFC]">
                {activeThread && (
                  <>
                    <div className="p-3.5 bg-white border-b border-slate-200">
                      <p className="text-xs font-semibold text-[#0B1F33]">
                        {activeThread.buyerCompany}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {activeThread.subject}
                      </p>
                    </div>

                    <div className="p-4 space-y-3 flex-1 overflow-y-auto max-h-[300px]">
                      {activeThread.messages.map((m) => (
                        <div
                          key={m.id}
                          className={`p-3 rounded-md text-xs max-w-[90%] ${
                            m.senderRole === 'exporter'
                              ? 'ms-auto bg-[#0B1F33] text-white'
                              : 'bg-white border border-slate-200 text-slate-800'
                          }`}
                        >
                          <p
                            className={`text-[10px] font-medium mb-1 ${
                              m.senderRole === 'exporter'
                                ? 'text-[#E6C080]'
                                : 'text-[#9A651F]'
                            }`}
                          >
                            {m.senderName} · {m.timestamp}
                          </p>
                          <p className="leading-relaxed">{m.text}</p>
                        </div>
                      ))}
                    </div>

                    <form
                      onSubmit={handleReplySubmit}
                      className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
                    >
                      <input
                        type="text"
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Reply to Gulf buyer..."
                        className="flex-1 h-9 px-3 text-xs border border-slate-300 rounded-md"
                      />
                      <button
                        type="submit"
                        className="h-9 px-3.5 bg-[#0B1F33] hover:bg-[#132F4C] text-white text-xs font-semibold rounded-md inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Send className="h-3.5 w-3.5" />
                        Reply
                      </button>
                    </form>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: COMPANY PROFILE, LICENSES & EXPORT SALES ANALYTICS */}
        {activeTab === 'profile-analytics' && (
          <div className="space-y-8">
            {/* Sales Analytics KPIs */}
            <div className="space-y-4">
              <div className="pb-3 border-b border-slate-200">
                <p className="text-xs text-slate-500">
                  Exporter Desk / Export Performance Summary
                </p>
                <h2 className="text-lg font-semibold text-[#0B1F33] mt-0.5">
                  Sales Analytics &amp; Gulf Corridor Breakdown
                </h2>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 border border-slate-200 rounded-md">
                  <p className="text-[11px] text-slate-500">Recorded Order Value</p>
                  <p className="font-mono text-xl font-semibold text-[#0B1F33] tabular-nums mt-1">
                    {formatTradePrice(totalOrderVolumeUsd, currency)}
                  </p>
                </div>
                <div className="p-4 border border-slate-200 rounded-md">
                  <p className="text-[11px] text-slate-500">Active Buyer RFQs</p>
                  <p className="font-mono text-xl font-semibold text-[#0B1F33] tabular-nums mt-1">
                    {rfqs.length}
                  </p>
                </div>
                <div className="p-4 border border-slate-200 rounded-md">
                  <p className="text-[11px] text-slate-500">Samples Requested</p>
                  <p className="font-mono text-xl font-semibold text-[#9A651F] tabular-nums mt-1">
                    {samples.length}
                  </p>
                </div>
                <div className="p-4 border border-slate-200 rounded-md">
                  <p className="text-[11px] text-slate-500">Order Commission Rate</p>
                  <p className="font-mono text-xl font-semibold text-[#0B1F33] tabular-nums mt-1">
                    {revenueConfig.orderCommissionPct.toFixed(2)}%
                  </p>
                </div>
              </div>
            </div>

            {/* Company Profile & Export Licenses + Subscription */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-2 border-t border-slate-200 text-xs">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setProfileSaved(true);
                  setTimeout(() => setProfileSaved(false), 3000);
                }}
                className="space-y-4"
              >
                <h3 className="text-sm font-semibold text-[#0B1F33]">
                  Company Export Profile &amp; Verification Docs
                </h3>

                {profileSaved && (
                  <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded text-[#15803D] font-medium">
                    Exporter profile saved.
                  </div>
                )}

                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Manufacturer / Exporter Legal Name
                  </label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full h-9 px-3 border border-slate-300 rounded-md"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Export License No.
                    </label>
                    <input
                      type="text"
                      value={licenseNo}
                      onChange={(e) => setLicenseNo(e.target.value)}
                      className="w-full h-9 px-3 border border-slate-300 rounded-md font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Annual Export Capacity
                    </label>
                    <input
                      type="text"
                      value={annualCapacity}
                      onChange={(e) => setAnnualCapacity(e.target.value)}
                      className="w-full h-9 px-3 border border-slate-300 rounded-md"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Factory Capabilities Summary
                  </label>
                  <textarea
                    rows={3}
                    value={companySummary}
                    onChange={(e) => setCompanySummary(e.target.value)}
                    className="w-full p-2.5 border border-slate-300 rounded-md"
                  />
                </div>

                <div className="p-3 bg-[#F8FAFC] border border-slate-200 rounded-md space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#0B1F33]">
                      Uploaded Business &amp; Export Documents
                    </span>
                    <label className="text-[#9A651F] font-semibold hover:underline cursor-pointer">
                      + Upload PDF
                      <input
                        type="file"
                        multiple
                        onChange={handleLicenseFileSelect}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <ul className="space-y-1 text-[11px] text-slate-600">
                    {uploadedLicenseDocs.map((doc, i) => (
                      <li key={i} className="flex items-center justify-between">
                        <span className="font-mono truncate">{doc}</span>
                        <span className="text-[#15803D] font-medium">On File</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="submit"
                  className="px-4 py-2 bg-[#0B1F33] hover:bg-[#132F4C] text-white font-semibold rounded-md cursor-pointer"
                >
                  Update Company Profile
                </button>
              </form>

              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-[#0B1F33]">
                  Membership Plan &amp; Featured Promotions
                </h3>
                <div className="space-y-3">
                  {(
                    [
                      {
                        plan: 'Enterprise Annual' as const,
                        price: revenueConfig.exporterAnnualUsd,
                        cadence: '/ year',
                        desc: 'Unlimited products, priority Gulf RFQ routing, Verified Export Seal.',
                      },
                      {
                        plan: 'Growth Monthly' as const,
                        price: revenueConfig.exporterMonthlyUsd,
                        cadence: '/ month',
                        desc: 'Unlimited products, FOB/CIF/EXW pricing, direct buyer messaging.',
                      },
                    ]
                  ).map((item) => (
                    <div
                      key={item.plan}
                      className={`p-4 rounded-md border ${
                        selectedPlan === item.plan
                          ? 'border-[#0B1F33] bg-[#F8FAFC]'
                          : 'border-slate-200'
                      }`}
                    >
                      <div className="flex items-baseline justify-between">
                        <p className="font-semibold text-[#0B1F33]">{item.plan}</p>
                        <p className="font-mono font-semibold text-[#0B1F33] tabular-nums">
                          {formatTradePrice(item.price, currency)} {item.cadence}
                        </p>
                      </div>
                      <p className="text-slate-600 mt-1">{item.desc}</p>
                      <button
                        type="button"
                        onClick={() => setSelectedPlan(item.plan)}
                        className={`mt-3 px-3 py-1.5 rounded text-xs font-semibold cursor-pointer ${
                          selectedPlan === item.plan
                            ? 'bg-[#0B1F33] text-white'
                            : 'border border-slate-300 text-[#0B1F33]'
                        }`}
                      >
                        {selectedPlan === item.plan ? 'Current Plan' : 'Select Plan'}
                      </button>
                    </div>
                  ))}
                </div>

                <div className="p-4 border border-slate-200 rounded-md space-y-2 text-[11px] text-slate-600">
                  <p className="font-semibold text-xs text-[#0B1F33]">
                    Optional Visibility Boosts (Admin-Configured Rates)
                  </p>
                  <p className="flex justify-between">
                    <span>Featured Product Promotion (30 days)</span>
                    <strong className="font-mono text-[#0B1F33] tabular-nums">
                      {formatTradePrice(revenueConfig.featuredProductUsd, currency)}
                    </strong>
                  </p>
                  <p className="flex justify-between">
                    <span>Featured Exporter Spotlight (30 days)</span>
                    <strong className="font-mono text-[#0B1F33] tabular-nums">
                      {formatTradePrice(revenueConfig.featuredExporterUsd, currency)}
                    </strong>
                  </p>
                  <p className="flex justify-between">
                    <span>Homepage Banner Ad Campaign</span>
                    <strong className="font-mono text-[#0B1F33] tabular-nums">
                      {formatTradePrice(revenueConfig.paidBannerAdUsd, currency)}
                    </strong>
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
