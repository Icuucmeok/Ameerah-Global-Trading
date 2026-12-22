import { FormEvent, useState } from 'react';
import {
  Building2,
  Check,
  CreditCard,
  Download,
  FileCheck2,
  FileText,
  FolderTree,
  Globe2,
  LayoutDashboard,
  Megaphone,
  MessageSquareWarning,
  Package,
  Plus,
  RotateCcw,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Users,
} from 'lucide-react';
import {
  INITIAL_LOGISTICS_PARTNERS,
  formatTradePrice,
} from '../data/marketplaceData';
import {
  AdCampaign,
  CategoryDefinition,
  CmsContent,
  CountryConfig,
  CurrencyCode,
  ExporterProfile,
  ImporterAccount,
  Incoterm,
  PaymentRecord,
  RevenueConfig,
  ReviewOrComplaint,
  RfqItem,
  StaffMember,
  TradeOrderRecord,
  WholesaleProduct,
} from '../types/marketplace';

interface AdminWorkspaceProps {
  currency: CurrencyCode;
  countries: CountryConfig[];
  categories: CategoryDefinition[];
  products: WholesaleProduct[];
  exporters: ExporterProfile[];
  importers: ImporterAccount[];
  rfqs: RfqItem[];
  orders: TradeOrderRecord[];
  payments: PaymentRecord[];
  ads: AdCampaign[];
  reviewsDisputes: ReviewOrComplaint[];
  staff: StaffMember[];
  cmsContent: CmsContent;
  revenueConfig: RevenueConfig;
  onAddProduct: (product: WholesaleProduct) => void;
  onUpdateProductStatus: (
    productId: string,
    status: WholesaleProduct['approvalStatus']
  ) => void;
  onToggleProductFeatured: (productId: string) => void;
  onDeleteProduct: (productId: string) => void;
  onUpdateExporter: (exporterId: string, patch: Partial<ExporterProfile>) => void;
  onUpdateImporterStatus: (
    importerId: string,
    status: ImporterAccount['status']
  ) => void;
  onAddCountry: (country: CountryConfig) => void;
  onToggleCountryActive: (countryId: string) => void;
  onUpdateCategories: (next: CategoryDefinition[]) => void;
  onToggleRfqPremium: (rfqId: string) => void;
  onUpdateOrder: (
    orderId: string,
    patch: Partial<TradeOrderRecord>
  ) => void;
  onToggleOrderDocsVerified: (orderId: string) => void;
  onAddPayment: (record: PaymentRecord) => void;
  onUpdateRevenueConfig: (next: RevenueConfig) => void;
  onAddAdCampaign: (ad: AdCampaign) => void;
  onToggleAdStatus: (adId: string) => void;
  onUpdateReviewDispute: (
    id: string,
    patch: Partial<ReviewOrComplaint>
  ) => void;
  onUpdateCms: (next: CmsContent) => void;
  onAddStaffMember: (member: StaffMember) => void;
  onToggleStaffPermission: (
    staffId: string,
    key: keyof StaffMember['permissions']
  ) => void;
  onToggleStaffActive: (staffId: string) => void;
  onResetDemoData: () => void;
}

type AdminTab =
  | 'overview'
  | 'approvals'
  | 'admin-inventory'
  | 'exporters'
  | 'importers'
  | 'countries'
  | 'categories'
  | 'rfqs'
  | 'orders'
  | 'documents'
  | 'payments'
  | 'ads'
  | 'reviews'
  | 'cms-staff';

export function AdminWorkspace({
  currency,
  countries,
  categories,
  products,
  exporters,
  importers,
  rfqs,
  orders,
  payments,
  ads,
  reviewsDisputes,
  staff,
  cmsContent,
  revenueConfig,
  onAddProduct,
  onUpdateProductStatus,
  onToggleProductFeatured,
  onDeleteProduct,
  onUpdateExporter,
  onUpdateImporterStatus,
  onAddCountry,
  onToggleCountryActive,
  onUpdateCategories,
  onToggleRfqPremium,
  onUpdateOrder,
  onToggleOrderDocsVerified,
  onAddPayment,
  onUpdateRevenueConfig,
  onAddAdCampaign,
  onToggleAdStatus,
  onUpdateReviewDispute,
  onUpdateCms,
  onAddStaffMember,
  onToggleStaffPermission,
  onToggleStaffActive,
  onResetDemoData,
}: AdminWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  // Admin Direct Inventory Form
  const exportingCountries = countries.filter((c) => c.role === 'exporting');
  const importingCountries = countries.filter((c) => c.role === 'importing');
  const [invTitle, setInvTitle] = useState('');
  const [invCategory, setInvCategory] = useState(categories[0]?.name ?? 'Rice');
  const [invOriginId, setInvOriginId] = useState(
    exportingCountries[0]?.id ?? 'pakistan'
  );
  const [invFob, setInvFob] = useState('980');
  const [invCif, setInvCif] = useState('1065');
  const [invExw, setInvExw] = useState('940');
  const [invMoq, setInvMoq] = useState('10');
  const [invStock, setInvStock] = useState('400');
  const [invUnit, setInvUnit] = useState('Metric Ton (MT)');
  const [invSavedMsg, setInvSavedMsg] = useState('');

  // Add Country Form
  const [countryName, setCountryName] = useState('');
  const [countryCode, setCountryCode] = useState('');
  const [countryRole, setCountryRole] = useState<'exporting' | 'importing'>(
    'exporting'
  );
  const [countryCurrency, setCountryCurrency] = useState<CurrencyCode>('USD');
  const [countryCities, setCountryCities] = useState('');
  const [countryPort, setCountryPort] = useState('');
  const [countryMsg, setCountryMsg] = useState('');

  // Category & Sub-Category Manager Form
  const [newCatName, setNewCatName] = useState('');
  const [newCatOrigin, setNewCatOrigin] = useState('Pakistan · India · China');
  const [newSubInputs, setNewSubInputs] = useState<Record<string, string>>({});

  // Revenue & Payment Ledger State
  const [revDraft, setRevDraft] = useState<RevenueConfig>(revenueConfig);
  const [revSaved, setRevSaved] = useState(false);
  const [payParty, setPayParty] = useState('');
  const [payType, setPayType] = useState<PaymentRecord['type']>(
    'Exporter Subscription'
  );
  const [payRef, setPayRef] = useState('');
  const [payAmount, setPayAmount] = useState('1390');
  const [payFilter, setPayFilter] = useState<string>('all');

  // Advertising Form
  const [adTitle, setAdTitle] = useState('');
  const [adAdvertiser, setAdAdvertiser] = useState(
    exporters[0]?.companyName ?? ''
  );
  const [adPlacement, setAdPlacement] = useState<AdCampaign['placement']>(
    'Homepage Spotlight'
  );
  const [adCorridor, setAdCorridor] = useState('Qatar · UAE · Saudi Arabia');
  const [adFee, setAdFee] = useState(String(revenueConfig.paidBannerAdUsd));

  // Reviews/Disputes Admin Note Drafts
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  // CMS Draft
  const [cmsDraft, setCmsDraft] = useState<CmsContent>(cmsContent);
  const [cmsSaved, setCmsSaved] = useState(false);

  // Staff Member Add Form
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffRole, setStaffRole] = useState<StaffMember['roleTitle']>(
    'Catalog Moderator'
  );

  const handleExportCsvReport = () => {
    const rows = [
      ['Section', 'Reference', 'Entity', 'Detail', 'Amount_USD', 'Status'],
      ...orders.map((o) => [
        'ORDER',
        o.id,
        o.importerCompany,
        `${o.productTitle} (${o.corridor})`,
        String(o.totalUsd),
        o.status,
      ]),
      ...payments.map((p) => [
        'PAYMENT',
        p.id,
        p.partyName,
        `${p.type} (${p.reference})`,
        String(p.amountUsd),
        p.status,
      ]),
    ];
    const csv = rows
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ameerah-global-trading-report-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCreateAdminInventory = (e: FormEvent) => {
    e.preventDefault();
    if (!invTitle.trim()) return;
    const origin = countries.find((c) => c.id === invOriginId);
    const fob = Math.max(1, Number(invFob) || 100);
    const cif = Math.max(fob, Number(invCif) || fob + 80);
    const exw = Math.max(1, Number(invExw) || Math.max(1, fob - 30));
    const moq = Math.max(1, Number(invMoq) || 1);
    const stock = Math.max(moq, Number(invStock) || moq * 10);

    onAddProduct({
      id: `prod-admin-${Date.now()}`,
      title: invTitle.trim(),
      category: invCategory,
      subcategory: categories.find((c) => c.name === invCategory)?.subcategories[0],
      originCountryId: invOriginId,
      originCity: origin?.cities[0] ?? 'Doha Hub',
      exporterId: 'admin-inventory',
      exporterName: 'Ameerah Global Trading Direct Inventory',
      exporterVerified: true,
      description:
        'Direct house wholesale inventory curated and fulfilled by Ameerah Global Trading W.L.L., Doha, Qatar.',
      visualVariant: 'packaging',
      hsCode: '8479.89.00',
      unit: invUnit,
      fobPriceUsd: fob,
      cifPriceUsd: cif,
      exwPriceUsd: exw,
      moq,
      availableQuantity: stock,
      bulkTiers: [
        { minQty: moq, maxQty: moq * 3, unitPriceUsd: fob, label: `${moq}–${moq * 3} ${invUnit}` },
        { minQty: moq * 3 + 1, maxQty: null, unitPriceUsd: Math.round(fob * 0.94), label: `${moq * 3 + 1}+ ${invUnit}` },
      ],
      exportDestinations: importingCountries.map((c) => c.name),
      packagingDetails: 'Export-grade bilingual Arabic/English packaging managed by Doha warehouse.',
      specifications: [
        { label: 'Fulfillment', value: 'Ameerah Global Trading W.L.L. Direct Stock' },
        { label: 'Origin Hub', value: origin?.name ?? invOriginId },
      ],
      shippingTerms: ['FOB', 'CIF', 'EXW'] as Incoterm[],
      certifications: ['ISO 9001', 'Certificate of Origin', 'GCC Ready'],
      sampleAvailable: true,
      samplePriceUsd: 40,
      leadTimeDays: '5–8 days',
      featured: true,
      approvalStatus: 'Approved',
      adminOwned: true,
    });
    setInvTitle('');
    setInvSavedMsg('Admin direct inventory published immediately to live Marketplace.');
    setTimeout(() => setInvSavedMsg(''), 4000);
  };

  const handleAddCountrySubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!countryName.trim() || !countryCode.trim()) return;
    onAddCountry({
      id: countryName.trim().toLowerCase().replace(/\s+/g, '-'),
      name: countryName.trim(),
      code: countryCode.trim().toUpperCase().slice(0, 2),
      role: countryRole,
      currency: countryCurrency,
      cities: countryCities
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      primaryPorts: [countryPort.trim() || `${countryName.trim()} Main Port`],
      active: true,
    });
    setCountryName('');
    setCountryCode('');
    setCountryCities('');
    setCountryPort('');
    setCountryMsg('New country activated in marketplace corridor architecture.');
    setTimeout(() => setCountryMsg(''), 4000);
  };

  const handleAddCategory = (e: FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    if (categories.some((c) => c.name.toLowerCase() === newCatName.trim().toLowerCase())) {
      return;
    }
    onUpdateCategories([
      ...categories,
      {
        name: newCatName.trim(),
        originHighlight: newCatOrigin.trim() || 'Pakistan · India · China',
        subcategories: ['General Wholesale Lots'],
      },
    ]);
    setNewCatName('');
  };

  const handleAddSubcategory = (catName: string) => {
    const val = (newSubInputs[catName] ?? '').trim();
    if (!val) return;
    onUpdateCategories(
      categories.map((c) =>
        c.name === catName
          ? { ...c, subcategories: [...c.subcategories, val] }
          : c
      )
    );
    setNewSubInputs((prev) => ({ ...prev, [catName]: '' }));
  };

  const handleRemoveSubcategory = (catName: string, subName: string) => {
    onUpdateCategories(
      categories.map((c) =>
        c.name === catName
          ? { ...c, subcategories: c.subcategories.filter((s) => s !== subName) }
          : c
      )
    );
  };

  const handleDeleteCategory = (catName: string) => {
    onUpdateCategories(categories.filter((c) => c.name !== catName));
  };

  const handleRecordPayment = (e: FormEvent) => {
    e.preventDefault();
    if (!payParty.trim() || !Number(payAmount)) return;
    onAddPayment({
      id: `PAY-2026-${Math.floor(920 + Math.random() * 80)}`,
      date: new Date().toISOString().slice(0, 10),
      partyName: payParty.trim(),
      type: payType,
      reference: payRef.trim() || `REF-${Date.now().toString().slice(-4)}`,
      amountUsd: Number(payAmount),
      status: 'Recorded',
    });
    setPayParty('');
    setPayRef('');
  };

  const handleSaveRevenue = (e: FormEvent) => {
    e.preventDefault();
    onUpdateRevenueConfig(revDraft);
    setRevSaved(true);
    setTimeout(() => setRevSaved(false), 3000);
  };

  const handleCreateAd = (e: FormEvent) => {
    e.preventDefault();
    if (!adTitle.trim()) return;
    onAddAdCampaign({
      id: `ad-${Date.now()}`,
      title: adTitle.trim(),
      advertiser: adAdvertiser,
      placement: adPlacement,
      corridorTarget: adCorridor.trim() || 'All 6 GCC Markets',
      feeUsd: Number(adFee) || revenueConfig.paidBannerAdUsd,
      status: 'Active',
      durationLabel: '30 Days',
    });
    setAdTitle('');
  };

  const handleAddStaff = (e: FormEvent) => {
    e.preventDefault();
    if (!staffName.trim() || !staffEmail.trim()) return;
    onAddStaffMember({
      id: `stf-${Date.now()}`,
      name: staffName.trim(),
      email: staffEmail.trim(),
      roleTitle: staffRole,
      permissions: {
        verifyAccounts: staffRole === 'Super Admin' || staffRole === 'Verification Officer',
        approveProducts: staffRole !== 'Finance & Billing',
        manageOrders: staffRole === 'Super Admin' || staffRole === 'Logistics Coordinator',
        manageFinance: staffRole === 'Super Admin' || staffRole === 'Finance & Billing',
        editCms: staffRole === 'Super Admin',
      },
      active: true,
    });
    setStaffName('');
    setStaffEmail('');
  };

  const totalPaymentsUsd = payments.reduce((sum, p) => sum + p.amountUsd, 0);
  const totalGmvUsd = orders.reduce((sum, o) => sum + o.totalUsd, 0);
  const pendingProductsCount = products.filter(
    (p) => p.approvalStatus === 'Pending Review'
  ).length;
  const openDisputesCount = reviewsDisputes.filter(
    (r) => r.status === 'Open Dispute'
  ).length;

  const sidebarGroups: {
    groupLabel: string;
    items: { id: AdminTab; label: string; count?: number; icon: typeof ShieldCheck }[];
  }[] = [
    {
      groupLabel: 'Overview & Catalog',
      items: [
        { id: 'overview', label: 'Analytics & Reports', icon: LayoutDashboard },
        { id: 'approvals', label: 'Product Approvals', count: pendingProductsCount, icon: Package },
        { id: 'admin-inventory', label: 'Admin Own Inventory', icon: Plus },
      ],
    },
    {
      groupLabel: 'Users & Structure',
      items: [
        { id: 'exporters', label: 'Exporters Directory', count: exporters.length, icon: Building2 },
        { id: 'importers', label: 'Gulf Importers', count: importers.length, icon: Users },
        { id: 'countries', label: 'Countries & Corridors', count: countries.length, icon: Globe2 },
        { id: 'categories', label: 'Categories & Sub-Cats', count: categories.length, icon: FolderTree },
      ],
    },
    {
      groupLabel: 'Trade & Compliance',
      items: [
        { id: 'rfqs', label: 'RFQ & Premium Leads', count: rfqs.length, icon: FileText },
        { id: 'orders', label: 'Orders & Shipments', count: orders.length, icon: ShoppingBag },
        { id: 'documents', label: 'Export Docs Audit', icon: FileCheck2 },
      ],
    },
    {
      groupLabel: 'Revenue & Governance',
      items: [
        { id: 'payments', label: 'Payments & Fee Rates', icon: CreditCard },
        { id: 'ads', label: 'Advertising Manager', count: ads.length, icon: Megaphone },
        { id: 'reviews', label: 'Reviews & Complaints', count: openDisputesCount, icon: MessageSquareWarning },
        { id: 'cms-staff', label: 'Website CMS & Staff', icon: Settings },
      ],
    },
  ];

  const filteredPayments =
    payFilter === 'all' ? payments : payments.filter((p) => p.type === payFilter);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Grouped 14-Module Executive Sidebar */}
      <aside className="lg:col-span-3 bg-white border border-slate-200 rounded-lg p-4 space-y-4">
        <div className="px-2 pb-3 border-b border-slate-100">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9A651F]">
            Super Admin Control Panel
          </p>
          <p className="text-xs font-semibold text-[#0B1F33] mt-1">
            Ameerah Global Trading W.L.L.
          </p>
          <p className="text-[11px] text-slate-500">Doha, State of Qatar</p>
        </div>

        {sidebarGroups.map((group) => (
          <div key={group.groupLabel} className="space-y-1">
            <p className="px-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              {group.groupLabel}
            </p>
            {group.items.map(({ id, label, count, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-md text-xs font-medium text-start transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0B1F33] text-white'
                      : 'text-slate-700 hover:bg-slate-50 hover:text-[#0B1F33]'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{label}</span>
                  </span>
                  {typeof count === 'number' && count > 0 && (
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
          </div>
        ))}
      </aside>

      {/* Main Admin Workspace Canvas */}
      <div className="lg:col-span-9 bg-white border border-slate-200 rounded-lg p-6 min-h-[640px]">
        {/* 1. EXECUTIVE OVERVIEW & REPORTS */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <p className="text-xs text-slate-500">
                  Super Admin Console / Platform Intelligence
                </p>
                <h2 className="text-lg font-semibold text-[#0B1F33] mt-0.5">
                  Marketplace Governance &amp; Trade Analytics
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onResetDemoData}
                  className="px-3 py-2 border border-slate-300 hover:border-[#0B1F33] text-slate-700 hover:text-[#0B1F33] text-xs font-medium rounded-md inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Demo Data
                </button>
                <button
                  type="button"
                  onClick={handleExportCsvReport}
                  className="px-3.5 py-2 bg-[#0B1F33] hover:bg-[#132F4C] text-white text-xs font-semibold rounded-md inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export CSV Trade Report
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 border border-slate-200 rounded-md">
                <p className="text-[11px] text-slate-500">Recorded Trade GMV</p>
                <p className="font-mono text-xl font-semibold text-[#0B1F33] tabular-nums mt-1">
                  {formatTradePrice(totalGmvUsd, currency)}
                </p>
              </div>
              <div className="p-4 border border-slate-200 rounded-md">
                <p className="text-[11px] text-slate-500">Recorded Fee Revenue</p>
                <p className="font-mono text-xl font-semibold text-[#15803D] tabular-nums mt-1">
                  {formatTradePrice(totalPaymentsUsd, currency)}
                </p>
              </div>
              <div className="p-4 border border-slate-200 rounded-md">
                <p className="text-[11px] text-slate-500">Pending Product Reviews</p>
                <p className="font-mono text-xl font-semibold text-[#B45309] tabular-nums mt-1">
                  {pendingProductsCount}
                </p>
              </div>
              <div className="p-4 border border-slate-200 rounded-md">
                <p className="text-[11px] text-slate-500">Active Corridors</p>
                <p className="font-mono text-xl font-semibold text-[#0B1F33] tabular-nums mt-1">
                  {exportingCountries.filter((c) => c.active).length} →{' '}
                  {importingCountries.filter((c) => c.active).length}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs pt-2">
              <div className="p-4 border border-slate-200 rounded-md space-y-2">
                <p className="font-semibold text-[#0B1F33]">Accounts Summary</p>
                <p className="flex justify-between text-slate-600">
                  <span>Verified Exporters</span>
                  <strong className="font-mono text-[#0B1F33] tabular-nums">
                    {exporters.filter((e) => e.verified).length} / {exporters.length}
                  </strong>
                </p>
                <p className="flex justify-between text-slate-600">
                  <span>Gulf Importers</span>
                  <strong className="font-mono text-[#0B1F33] tabular-nums">
                    {importers.filter((i) => i.status === 'Verified').length} / {importers.length}
                  </strong>
                </p>
                <p className="flex justify-between text-slate-600">
                  <span>Admin Staff Active</span>
                  <strong className="font-mono text-[#0B1F33] tabular-nums">
                    {staff.filter((s) => s.active).length}
                  </strong>
                </p>
              </div>

              <div className="p-4 border border-slate-200 rounded-md space-y-2">
                <p className="font-semibold text-[#0B1F33]">Catalog &amp; Categories</p>
                <p className="flex justify-between text-slate-600">
                  <span>Approved Live Lots</span>
                  <strong className="font-mono text-[#0B1F33] tabular-nums">
                    {products.filter((p) => p.approvalStatus === 'Approved').length}
                  </strong>
                </p>
                <p className="flex justify-between text-slate-600">
                  <span>Admin Direct Inventory</span>
                  <strong className="font-mono text-[#9A651F] tabular-nums">
                    {products.filter((p) => p.adminOwned).length}
                  </strong>
                </p>
                <p className="flex justify-between text-slate-600">
                  <span>Wholesale Categories</span>
                  <strong className="font-mono text-[#0B1F33] tabular-nums">
                    {categories.length}
                  </strong>
                </p>
              </div>

              <div className="p-4 border border-slate-200 rounded-md space-y-2">
                <p className="font-semibold text-[#0B1F33]">Compliance &amp; Moderation</p>
                <p className="flex justify-between text-slate-600">
                  <span>Open Trade Disputes</span>
                  <strong className="font-mono text-[#B91C1C] tabular-nums">
                    {openDisputesCount}
                  </strong>
                </p>
                <p className="flex justify-between text-slate-600">
                  <span>Active Ad Campaigns</span>
                  <strong className="font-mono text-[#0B1F33] tabular-nums">
                    {ads.filter((a) => a.status === 'Active').length}
                  </strong>
                </p>
                <p className="flex justify-between text-slate-600">
                  <span>Order Commission</span>
                  <strong className="font-mono text-[#0B1F33] tabular-nums">
                    {revenueConfig.orderCommissionPct.toFixed(2)}%
                  </strong>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setActiveTab('categories')}
                className="p-4 border border-slate-200 hover:border-[#0B1F33] rounded-md text-start cursor-pointer"
              >
                <p className="font-semibold text-[#0B1F33]">
                  Manage 21 Categories &amp; Sub-Categories →
                </p>
                <p className="text-slate-500 mt-1">
                  Add or edit categories and sub-categories—changes reflect live on the Marketplace left sidebar.
                </p>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('cms-staff')}
                className="p-4 border border-slate-200 hover:border-[#0B1F33] rounded-md text-start cursor-pointer"
              >
                <p className="font-semibold text-[#0B1F33]">
                  Edit Homepage CMS &amp; Staff Permissions →
                </p>
                <p className="text-slate-500 mt-1">
                  Update the live storefront hero headline, announcement banner, and admin team RBAC permissions.
                </p>
              </button>
            </div>
          </div>
        )}

        {/* 2. PRODUCT APPROVALS & FEATURED CONTROL */}
        {activeTab === 'approvals' && (
          <div className="space-y-5">
            <div className="pb-4 border-b border-slate-200">
              <p className="text-xs text-slate-500">
                Admin Console / Catalog Moderation &amp; Featured Promotions
              </p>
              <h2 className="text-lg font-semibold text-[#0B1F33] mt-0.5">
                Product Approval &amp; Catalog Control ({products.length})
              </h2>
            </div>

            <div className="divide-y divide-slate-200 text-xs">
              {products.map((p) => (
                <div
                  key={p.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold text-[#0B1F33]">
                      {p.title}
                      {p.adminOwned && (
                        <span className="ms-2 text-[#9A651F]">· Admin Own Stock</span>
                      )}
                      {p.featured && (
                        <span className="ms-2 text-[#15803D]">· Featured</span>
                      )}
                    </p>
                    <p className="text-slate-500 mt-0.5">
                      {p.exporterName} · {p.category} · FOB{' '}
                      <span className="font-mono tabular-nums">
                        {formatTradePrice(p.fobPriceUsd, currency)}
                      </span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <span
                      className={`font-medium me-1 ${
                        p.approvalStatus === 'Approved'
                          ? 'text-[#15803D]'
                          : p.approvalStatus === 'Pending Review'
                          ? 'text-[#B45309]'
                          : 'text-[#B91C1C]'
                      }`}
                    >
                      {p.approvalStatus}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleProductFeatured(p.id)}
                      className="px-2.5 py-1 border border-slate-300 hover:border-[#9A651F] text-[#9A651F] font-medium rounded cursor-pointer"
                    >
                      {p.featured ? 'Unfeature' : 'Feature'}
                    </button>
                    {p.approvalStatus !== 'Approved' && (
                      <button
                        type="button"
                        onClick={() => onUpdateProductStatus(p.id, 'Approved')}
                        className="px-2.5 py-1 bg-[#0B1F33] text-white font-semibold rounded cursor-pointer"
                      >
                        Approve
                      </button>
                    )}
                    {p.approvalStatus !== 'Rejected' && (
                      <button
                        type="button"
                        onClick={() => onUpdateProductStatus(p.id, 'Rejected')}
                        className="px-2.5 py-1 border border-slate-300 text-slate-700 hover:text-[#B91C1C] hover:border-[#B91C1C] rounded cursor-pointer"
                      >
                        Reject
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onDeleteProduct(p.id)}
                      className="p-1 text-slate-400 hover:text-[#B91C1C] cursor-pointer"
                      aria-label="Delete product"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. ADMIN OWN DIRECT INVENTORY */}
        {activeTab === 'admin-inventory' && (
          <form onSubmit={handleCreateAdminInventory} className="space-y-5 max-w-2xl">
            <div className="pb-4 border-b border-slate-200">
              <p className="text-xs text-slate-500">
                Admin Console / House Direct Supply (Ameerah Global Trading W.L.L.)
              </p>
              <h2 className="text-lg font-semibold text-[#0B1F33] mt-0.5">
                Publish Admin Direct Inventory
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Listings created here publish immediately as Approved and Featured under Ameerah Global Trading Direct Inventory.
              </p>
            </div>

            {invSavedMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-md text-xs font-medium text-[#15803D] flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0" />
                <span>{invSavedMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="sm:col-span-2">
                <label className="block font-medium text-slate-700 mb-1">
                  Product Title *
                </label>
                <input
                  type="text"
                  required
                  value={invTitle}
                  onChange={(e) => setInvTitle(e.target.value)}
                  placeholder="e.g. Ameerah Reserve 1121 Golden Sella Basmati Container Lot"
                  className="w-full h-9 px-3 border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Category</label>
                <select
                  value={invCategory}
                  onChange={(e) => setInvCategory(e.target.value)}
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
                <label className="block font-medium text-slate-700 mb-1">Origin Country</label>
                <select
                  value={invOriginId}
                  onChange={(e) => setInvOriginId(e.target.value)}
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
                <label className="block font-medium text-slate-700 mb-1">FOB (USD)</label>
                <input
                  type="number"
                  value={invFob}
                  onChange={(e) => setInvFob(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-300 rounded-md font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">CIF Gulf (USD)</label>
                <input
                  type="number"
                  value={invCif}
                  onChange={(e) => setInvCif(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-300 rounded-md font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">EXW (USD)</label>
                <input
                  type="number"
                  value={invExw}
                  onChange={(e) => setInvExw(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-300 rounded-md font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Unit</label>
                <input
                  type="text"
                  value={invUnit}
                  onChange={(e) => setInvUnit(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">MOQ</label>
                <input
                  type="number"
                  value={invMoq}
                  onChange={(e) => setInvMoq(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-300 rounded-md font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Available Stock</label>
                <input
                  type="number"
                  value={invStock}
                  onChange={(e) => setInvStock(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-300 rounded-md font-mono tabular-nums"
                />
              </div>
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 bg-[#0B1F33] hover:bg-[#132F4C] text-white text-xs font-semibold rounded-md cursor-pointer"
            >
              Publish Direct Inventory to Marketplace
            </button>
          </form>
        )}

        {/* 4. EXPORTER MANAGEMENT */}
        {activeTab === 'exporters' && (
          <div className="space-y-5">
            <div className="pb-4 border-b border-slate-200">
              <p className="text-xs text-slate-500">
                Admin Console / Asian Manufacturer Verification &amp; Promotions
              </p>
              <h2 className="text-lg font-semibold text-[#0B1F33] mt-0.5">
                Exporters &amp; Manufacturers ({exporters.length})
              </h2>
            </div>

            <div className="divide-y divide-slate-200 text-xs">
              {exporters.map((ex) => {
                const status = ex.accountStatus ?? (ex.verified ? 'Active' : 'Pending Verification');
                return (
                  <div
                    key={ex.id}
                    className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-semibold text-[#0B1F33]">
                        {ex.companyName}
                        {ex.featured && (
                          <span className="ms-2 text-[#9A651F]">· Featured Exporter</span>
                        )}
                      </p>
                      <p className="text-slate-500 mt-0.5">
                        {ex.city} · License <span className="font-mono">{ex.exportLicenseNo}</span> ·{' '}
                        <strong
                          className={
                            status === 'Active'
                              ? 'text-[#15803D]'
                              : status === 'Suspended'
                              ? 'text-[#B91C1C]'
                              : 'text-[#B45309]'
                          }
                        >
                          {status}
                        </strong>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <select
                        value={ex.subscriptionPlan}
                        onChange={(e) =>
                          onUpdateExporter(ex.id, {
                            subscriptionPlan: e.target
                              .value as ExporterProfile['subscriptionPlan'],
                          })
                        }
                        className="h-8 px-2 bg-white border border-slate-300 rounded text-[11px]"
                      >
                        <option value="Enterprise Annual">Enterprise Annual</option>
                        <option value="Growth Monthly">Growth Monthly</option>
                        <option value="Standard Verified">Standard Verified</option>
                      </select>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateExporter(ex.id, { featured: !ex.featured })
                        }
                        className="px-2.5 py-1.5 border border-slate-300 text-[#9A651F] hover:border-[#9A651F] rounded font-medium cursor-pointer"
                      >
                        {ex.featured ? 'Unfeature' : 'Feature'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateExporter(ex.id, {
                            verified: status !== 'Active',
                            accountStatus: status === 'Active' ? 'Suspended' : 'Active',
                          })
                        }
                        className={`px-2.5 py-1.5 rounded font-semibold cursor-pointer ${
                          status === 'Active'
                            ? 'border border-slate-300 text-slate-700 hover:text-[#B91C1C]'
                            : 'bg-[#0B1F33] text-white'
                        }`}
                      >
                        {status === 'Active' ? 'Suspend' : 'Verify & Activate'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 5. GULF IMPORTERS MANAGEMENT */}
        {activeTab === 'importers' && (
          <div className="space-y-5">
            <div className="pb-4 border-b border-slate-200">
              <p className="text-xs text-slate-500">
                Admin Console / Gulf Buyer Verification (QA · AE · SA · KW · BH · OM)
              </p>
              <h2 className="text-lg font-semibold text-[#0B1F33] mt-0.5">
                Registered Gulf Importers &amp; Distributors ({importers.length})
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-start border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2.5 pe-4 text-start font-medium">Company &amp; CR No.</th>
                    <th className="py-2.5 pe-4 text-start font-medium">Gulf Market &amp; Port</th>
                    <th className="py-2.5 pe-4 text-end font-medium">Orders</th>
                    <th className="py-2.5 pe-4 text-end font-medium">Status</th>
                    <th className="py-2.5 text-end font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {importers.map((imp) => (
                    <tr key={imp.id} className="hover:bg-slate-50/70">
                      <td className="py-3 pe-4">
                        <p className="font-semibold text-[#0B1F33]">{imp.companyName}</p>
                        <p className="text-slate-500 mt-0.5">
                          {imp.contactName} · {imp.buyerType} ·{' '}
                          <span className="font-mono">{imp.crNumber}</span>
                        </p>
                      </td>
                      <td className="py-3 pe-4 text-slate-700">
                        <p>{imp.city}, {imp.country}</p>
                        <p className="text-[11px] text-slate-500">{imp.preferredPort}</p>
                      </td>
                      <td className="py-3 pe-4 text-end font-mono tabular-nums">
                        {imp.ordersCount}
                      </td>
                      <td className="py-3 pe-4 text-end whitespace-nowrap">
                        <span
                          className={`font-medium ${
                            imp.status === 'Verified'
                              ? 'text-[#15803D]'
                              : imp.status === 'Suspended'
                              ? 'text-[#B91C1C]'
                              : 'text-[#B45309]'
                          }`}
                        >
                          {imp.status}
                        </span>
                      </td>
                      <td className="py-3 text-end whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          {imp.status !== 'Verified' && (
                            <button
                              type="button"
                              onClick={() => onUpdateImporterStatus(imp.id, 'Verified')}
                              className="px-2.5 py-1 bg-[#0B1F33] text-white font-semibold rounded cursor-pointer"
                            >
                              Verify
                            </button>
                          )}
                          {imp.status !== 'Suspended' && (
                            <button
                              type="button"
                              onClick={() => onUpdateImporterStatus(imp.id, 'Suspended')}
                              className="px-2.5 py-1 border border-slate-300 text-slate-700 hover:text-[#B91C1C] rounded cursor-pointer"
                            >
                              Suspend
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 6. COUNTRY & CORRIDOR MANAGEMENT */}
        {activeTab === 'countries' && (
          <div className="space-y-6">
            <div className="pb-4 border-b border-slate-200">
              <p className="text-xs text-slate-500">
                Admin Console / Expandable 5+6 Corridor Architecture
              </p>
              <h2 className="text-lg font-semibold text-[#0B1F33] mt-0.5">
                Country Management ({exportingCountries.length} Exporting · {importingCountries.length} Importing)
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
              <div>
                <h3 className="font-semibold text-[#0B1F33] mb-2">Exporting Countries</h3>
                <ul className="divide-y divide-slate-100 border-y border-slate-100">
                  {exportingCountries.map((c) => (
                    <li key={c.id} className="py-2.5 flex items-center justify-between gap-2">
                      <div>
                        <span className="font-medium text-slate-900">{c.name}</span>
                        <span className="ms-2 font-mono text-slate-400">
                          {c.code} · {c.currency}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleCountryActive(c.id)}
                        className={`text-[11px] font-semibold cursor-pointer ${
                          c.active ? 'text-[#15803D]' : 'text-slate-400'
                        }`}
                      >
                        {c.active ? 'Active' : 'Paused'}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-semibold text-[#0B1F33] mb-2">Importing Countries</h3>
                <ul className="divide-y divide-slate-100 border-y border-slate-100">
                  {importingCountries.map((c) => (
                    <li key={c.id} className="py-2.5 flex items-center justify-between gap-2">
                      <div>
                        <span className="font-medium text-slate-900">{c.name}</span>
                        <span className="ms-2 font-mono text-slate-400">
                          {c.code} · {c.currency}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleCountryActive(c.id)}
                        className={`text-[11px] font-semibold cursor-pointer ${
                          c.active ? 'text-[#15803D]' : 'text-slate-400'
                        }`}
                      >
                        {c.active ? 'Active' : 'Paused'}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <form
              onSubmit={handleAddCountrySubmit}
              className="p-4 bg-[#F8FAFC] border border-slate-200 rounded-lg space-y-4 text-xs"
            >
              <h3 className="font-semibold text-[#0B1F33]">Add New Country to Platform</h3>
              {countryMsg && (
                <p className="text-[#15803D] font-medium">{countryMsg}</p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  value={countryName}
                  onChange={(e) => setCountryName(e.target.value)}
                  placeholder="Country name (e.g. Vietnam)"
                  className="h-9 px-3 bg-white border border-slate-300 rounded-md"
                />
                <input
                  type="text"
                  required
                  maxLength={2}
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  placeholder="ISO Code (VN)"
                  className="h-9 px-3 bg-white border border-slate-300 rounded-md font-mono uppercase"
                />
                <select
                  value={countryRole}
                  onChange={(e) =>
                    setCountryRole(e.target.value as 'exporting' | 'importing')
                  }
                  className="h-9 px-3 bg-white border border-slate-300 rounded-md"
                >
                  <option value="exporting">Exporting Origin Hub</option>
                  <option value="importing">Importing Destination</option>
                </select>
                <input
                  type="text"
                  value={countryCities}
                  onChange={(e) => setCountryCities(e.target.value)}
                  placeholder="Cities (comma separated)"
                  className="h-9 px-3 bg-white border border-slate-300 rounded-md"
                />
                <input
                  type="text"
                  value={countryPort}
                  onChange={(e) => setCountryPort(e.target.value)}
                  placeholder="Primary sea/air port"
                  className="h-9 px-3 bg-white border border-slate-300 rounded-md"
                />
                <select
                  value={countryCurrency}
                  onChange={(e) =>
                    setCountryCurrency(e.target.value as CurrencyCode)
                  }
                  className="h-9 px-3 bg-white border border-slate-300 rounded-md"
                >
                  {['USD', 'QAR', 'AED', 'SAR', 'KWD', 'BHD', 'OMR', 'PKR', 'INR', 'CNY', 'NPR', 'BDT'].map(
                    (curr) => (
                      <option key={curr} value={curr}>
                        {curr}
                      </option>
                    )
                  )}
                </select>
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-[#0B1F33] text-white font-semibold rounded-md cursor-pointer"
              >
                Activate Country
              </button>
            </form>
          </div>
        )}

        {/* 7. CATEGORY & SUB-CATEGORY MANAGER */}
        {activeTab === 'categories' && (
          <div className="space-y-6">
            <div className="pb-4 border-b border-slate-200">
              <p className="text-xs text-slate-500">
                Admin Console / Live Left-Sidebar Directory Manager
              </p>
              <h2 className="text-lg font-semibold text-[#0B1F33] mt-0.5">
                Categories ({categories.length}) &amp; Sub-Categories
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Changes made here immediately update the top-left Category &amp; Sub-Category directory on the live Marketplace.
              </p>
            </div>

            <form
              onSubmit={handleAddCategory}
              className="p-4 bg-[#F8FAFC] border border-slate-200 rounded-lg grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs"
            >
              <input
                type="text"
                required
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="New category name (e.g. Solar & Energy)"
                className="sm:col-span-5 h-9 px-3 bg-white border border-slate-300 rounded-md"
              />
              <input
                type="text"
                value={newCatOrigin}
                onChange={(e) => setNewCatOrigin(e.target.value)}
                placeholder="Origin hubs highlight"
                className="sm:col-span-4 h-9 px-3 bg-white border border-slate-300 rounded-md"
              />
              <button
                type="submit"
                className="sm:col-span-3 h-9 px-3 bg-[#0B1F33] text-white font-semibold rounded-md cursor-pointer"
              >
                + Add Category
              </button>
            </form>

            <div className="divide-y divide-slate-200 text-xs max-h-[440px] overflow-y-auto pe-1">
              {categories.map((cat) => (
                <div key={cat.name} className="py-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="font-semibold text-[#0B1F33] text-sm">
                        {cat.name}
                      </span>
                      <span className="ms-2 text-[11px] text-slate-500">
                        · {cat.originHighlight} · {cat.subcategories.length} sub-categories
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(cat.name)}
                      className="text-slate-400 hover:text-[#B91C1C] cursor-pointer"
                      aria-label={`Delete ${cat.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] text-slate-600">
                    {cat.subcategories.map((sub) => (
                      <span key={sub} className="inline-flex items-center gap-1.5">
                        <span>{sub}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveSubcategory(cat.name, sub)}
                          className="text-slate-400 hover:text-[#B91C1C] cursor-pointer"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="text"
                      value={newSubInputs[cat.name] ?? ''}
                      onChange={(e) =>
                        setNewSubInputs((prev) => ({
                          ...prev,
                          [cat.name]: e.target.value,
                        }))
                      }
                      placeholder={`Add sub-category to ${cat.name}...`}
                      className="h-8 px-2.5 border border-slate-300 rounded text-xs w-64"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddSubcategory(cat.name)}
                      className="h-8 px-3 border border-slate-300 hover:border-[#0B1F33] text-[#0B1F33] font-medium rounded cursor-pointer"
                    >
                      Add Sub-Category
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 8. RFQ MANAGEMENT & PREMIUM LEADS */}
        {activeTab === 'rfqs' && (
          <div className="space-y-5">
            <div className="pb-4 border-b border-slate-200">
              <p className="text-xs text-slate-500">
                Admin Console / Quotation Oversight &amp; Premium Buyer Leads
              </p>
              <h2 className="text-lg font-semibold text-[#0B1F33] mt-0.5">
                All Marketplace RFQs ({rfqs.length})
              </h2>
            </div>

            <div className="divide-y divide-slate-200 text-xs">
              {rfqs.map((r) => (
                <div
                  key={r.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold text-[#0B1F33]">
                      <span className="font-mono text-slate-500 me-2">{r.id}</span>
                      {r.productTitle}
                      {r.premiumLead && (
                        <span className="ms-2 text-[#9A651F]">· Premium Lead</span>
                      )}
                    </p>
                    <p className="text-slate-500 mt-0.5">
                      {r.buyerCompany} ({r.buyerCountry}) → {r.originCountry} ·{' '}
                      {r.quantity} {r.unit} ({r.incoterm}) · Stage:{' '}
                      <strong className="text-[#0B1F33]">{r.status}</strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleRfqPremium(r.id)}
                    className={`px-3 py-1.5 rounded font-semibold shrink-0 cursor-pointer ${
                      r.premiumLead
                        ? 'bg-[#9A651F] text-white'
                        : 'border border-slate-300 text-slate-700 hover:border-[#0B1F33]'
                    }`}
                  >
                    {r.premiumLead ? 'Premium Lead Active' : 'Mark Premium Lead'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 9. ORDERS & SHIPMENT MANAGEMENT */}
        {activeTab === 'orders' && (
          <div className="space-y-5">
            <div className="pb-4 border-b border-slate-200">
              <p className="text-xs text-slate-500">
                Admin Console / Order Status &amp; Freight Forwarder Assignment
              </p>
              <h2 className="text-lg font-semibold text-[#0B1F33] mt-0.5">
                Global Order &amp; Shipment Control ({orders.length})
              </h2>
            </div>

            <div className="divide-y divide-slate-200 text-xs">
              {orders.map((order) => (
                <div key={order.id} className="py-4 space-y-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <span className="font-mono text-slate-500 me-2">{order.id}</span>
                      <span className="font-semibold text-[#0B1F33] text-sm">
                        {order.productTitle}
                      </span>
                    </div>
                    <span className="font-mono font-semibold text-[#0B1F33] tabular-nums">
                      {formatTradePrice(order.totalUsd, currency)} ({order.incoterm})
                    </span>
                  </div>
                  <p className="text-slate-500">
                    {order.exporterName} → {order.importerCompany} · {order.corridor} ·{' '}
                    {order.quantityLabel}
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="flex items-center gap-2">
                      <span className="text-slate-500">Stage:</span>
                      <select
                        value={order.status}
                        onChange={(e) =>
                          onUpdateOrder(order.id, {
                            status: e.target.value as TradeOrderRecord['status'],
                          })
                        }
                        className="h-8 px-2.5 bg-white border border-slate-300 rounded font-semibold text-[#0B1F33]"
                      >
                        <option value="Confirmed">Confirmed</option>
                        <option value="Export Docs Ready">Export Docs Ready</option>
                        <option value="In Transit">In Transit</option>
                        <option value="Customs Clearance">Customs Clearance</option>
                        <option value="Delivered">Delivered</option>
                      </select>
                    </label>
                    <label className="flex items-center gap-2">
                      <span className="text-slate-500">Forwarder / Broker:</span>
                      <select
                        value={order.forwarderName ?? ''}
                        onChange={(e) =>
                          onUpdateOrder(order.id, { forwarderName: e.target.value })
                        }
                        className="h-8 px-2.5 bg-white border border-slate-300 rounded"
                      >
                        <option value="">Unassigned</option>
                        {INITIAL_LOGISTICS_PARTNERS.map((lp) => (
                          <option key={lp.id} value={lp.name}>
                            {lp.name} ({lp.type})
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 10. EXPORT DOCUMENTATION AUDIT */}
        {activeTab === 'documents' && (
          <div className="space-y-5">
            <div className="pb-4 border-b border-slate-200">
              <p className="text-xs text-slate-500">
                Admin Console / Customs Compliance Verification
              </p>
              <h2 className="text-lg font-semibold text-[#0B1F33] mt-0.5">
                Export Documentation Audit Desk ({orders.length})
              </h2>
            </div>

            <div className="divide-y divide-slate-200 text-xs">
              {orders.map((order) => (
                <div key={order.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <p className="font-semibold text-[#0B1F33]">
                      <span className="font-mono text-slate-500 me-2">{order.id}</span>
                      {order.productTitle}
                    </p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-600">
                      <span>
                        Invoice:{' '}
                        <strong className={order.documents.commercialInvoice ? 'text-[#15803D]' : 'text-[#B91C1C]'}>
                          {order.documents.commercialInvoice ? 'Uploaded' : 'Missing'}
                        </strong>
                      </span>
                      <span>
                        Packing List:{' '}
                        <strong className={order.documents.packingList ? 'text-[#15803D]' : 'text-[#B91C1C]'}>
                          {order.documents.packingList ? 'Uploaded' : 'Missing'}
                        </strong>
                      </span>
                      <span>
                        COO:{' '}
                        <strong className={order.documents.certificateOfOrigin ? 'text-[#15803D]' : 'text-[#B45309]'}>
                          {order.documents.certificateOfOrigin ? 'Attested' : 'Pending'}
                        </strong>
                      </span>
                      <span>
                        {order.documents.transportDoc}:{' '}
                        <strong className={order.documents.transportDocUploaded ? 'text-[#15803D]' : 'text-[#B45309]'}>
                          {order.documents.transportDocUploaded ? 'Issued' : 'Pending'}
                        </strong>
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleOrderDocsVerified(order.id)}
                    className={`px-3.5 py-2 rounded-md font-semibold shrink-0 cursor-pointer ${
                      order.documents.adminVerified
                        ? 'bg-emerald-50 border border-emerald-200 text-[#15803D]'
                        : 'bg-[#0B1F33] text-white hover:bg-[#132F4C]'
                    }`}
                  >
                    {order.documents.adminVerified
                      ? 'Docs Verified by Admin ✓'
                      : 'Mark Docs Verified'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 11. PAYMENT LEDGER & CONFIGURABLE REVENUE RATES */}
        {activeTab === 'payments' && (
          <div className="space-y-8">
            {/* Revenue Configurator */}
            <form onSubmit={handleSaveRevenue} className="space-y-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
                <div>
                  <p className="text-slate-500">Admin Console / Monetization Engine</p>
                  <h2 className="text-lg font-semibold text-[#0B1F33] mt-0.5">
                    Configurable Subscription Plans, Promotions &amp; Commissions
                  </h2>
                </div>
                {revSaved && (
                  <span className="text-[#15803D] font-semibold">
                    Rates updated across Trade Hub ✓
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                {(
                  [
                    { key: 'exporterMonthlyUsd', label: 'Exporter Monthly (USD)' },
                    { key: 'exporterAnnualUsd', label: 'Exporter Annual (USD)' },
                    { key: 'featuredProductUsd', label: 'Featured Product (USD)' },
                    { key: 'featuredExporterUsd', label: 'Featured Exporter (USD)' },
                    { key: 'paidBannerAdUsd', label: 'Paid Banner Ad (USD)' },
                    { key: 'premiumLeadFeeUsd', label: 'Premium Buyer Lead (USD)' },
                    { key: 'orderCommissionPct', label: 'Order Commission (%)' },
                    { key: 'tradeFacilitationPct', label: 'Trade Facilitation (%)' },
                    { key: 'logisticsPartnerPct', label: 'Logistics Partner (%)' },
                  ] as const
                ).map((field) => (
                  <div key={field.key}>
                    <label className="block font-medium text-slate-700 mb-1">
                      {field.label}
                    </label>
                    <input
                      type="number"
                      step="0.05"
                      value={revDraft[field.key]}
                      onChange={(e) =>
                        setRevDraft((prev) => ({
                          ...prev,
                          [field.key]: Number(e.target.value),
                        }))
                      }
                      className="w-full h-9 px-3 border border-slate-300 rounded-md font-mono tabular-nums"
                    />
                  </div>
                ))}
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-[#0B1F33] hover:bg-[#132F4C] text-white font-semibold rounded-md cursor-pointer"
              >
                Save All Fee &amp; Commission Rates
              </button>
            </form>

            {/* Payment Records Ledger */}
            <div className="space-y-4 pt-6 border-t border-slate-200 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-base font-semibold text-[#0B1F33]">
                  Recorded Payment Ledger ({filteredPayments.length})
                </h3>
                <select
                  value={payFilter}
                  onChange={(e) => setPayFilter(e.target.value)}
                  className="h-8 px-2.5 bg-white border border-slate-300 rounded"
                >
                  <option value="all">All Payment Types</option>
                  <option value="Exporter Subscription">Exporter Subscription</option>
                  <option value="Featured Promotion">Featured Promotion</option>
                  <option value="Order Commission">Order Commission</option>
                  <option value="Trade Facilitation Fee">Trade Facilitation Fee</option>
                  <option value="Paid Advertising">Paid Advertising</option>
                </select>
              </div>

              <form
                onSubmit={handleRecordPayment}
                className="p-3.5 bg-[#F8FAFC] border border-slate-200 rounded-md grid grid-cols-1 sm:grid-cols-12 gap-2.5"
              >
                <input
                  type="text"
                  required
                  value={payParty}
                  onChange={(e) => setPayParty(e.target.value)}
                  placeholder="Company / Exporter name"
                  className="sm:col-span-4 h-8 px-2.5 bg-white border border-slate-300 rounded"
                />
                <select
                  value={payType}
                  onChange={(e) =>
                    setPayType(e.target.value as PaymentRecord['type'])
                  }
                  className="sm:col-span-3 h-8 px-2 bg-white border border-slate-300 rounded"
                >
                  <option value="Exporter Subscription">Exporter Subscription</option>
                  <option value="Featured Promotion">Featured Promotion</option>
                  <option value="Order Commission">Order Commission</option>
                  <option value="Trade Facilitation Fee">Trade Facilitation Fee</option>
                  <option value="Paid Advertising">Paid Advertising</option>
                </select>
                <input
                  type="number"
                  required
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  placeholder="USD"
                  className="sm:col-span-2 h-8 px-2.5 bg-white border border-slate-300 rounded font-mono tabular-nums"
                />
                <button
                  type="submit"
                  className="sm:col-span-3 h-8 px-3 bg-[#0B1F33] text-white font-semibold rounded cursor-pointer"
                >
                  + Record Payment
                </button>
              </form>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-start border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 pe-3 text-start font-medium">ID / Date</th>
                      <th className="py-2 pe-3 text-start font-medium">Party &amp; Reference</th>
                      <th className="py-2 pe-3 text-start font-medium">Category</th>
                      <th className="py-2 pe-3 text-end font-medium">Amount</th>
                      <th className="py-2 text-end font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredPayments.map((p) => (
                      <tr key={p.id}>
                        <td className="py-2.5 pe-3 font-mono text-slate-600 tabular-nums whitespace-nowrap">
                          {p.id} · {p.date}
                        </td>
                        <td className="py-2.5 pe-3">
                          <span className="font-semibold text-[#0B1F33]">{p.partyName}</span>
                          <span className="ms-1.5 text-slate-400 font-mono">({p.reference})</span>
                        </td>
                        <td className="py-2.5 pe-3 text-slate-600">{p.type}</td>
                        <td className="py-2.5 pe-3 text-end font-mono font-semibold text-[#0B1F33] tabular-nums whitespace-nowrap">
                          {formatTradePrice(p.amountUsd, currency)}
                        </td>
                        <td className="py-2.5 text-end whitespace-nowrap">
                          <span
                            className={
                              p.status === 'Recorded'
                                ? 'text-[#15803D] font-medium'
                                : 'text-[#B45309] font-medium'
                            }
                          >
                            {p.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 12. ADVERTISING MANAGEMENT */}
        {activeTab === 'ads' && (
          <div className="space-y-6">
            <div className="pb-4 border-b border-slate-200">
              <p className="text-xs text-slate-500">
                Admin Console / Paid Exporter Sponsorships
              </p>
              <h2 className="text-lg font-semibold text-[#0B1F33] mt-0.5">
                Advertising Campaigns ({ads.length})
              </h2>
            </div>

            <form
              onSubmit={handleCreateAd}
              className="p-4 bg-[#F8FAFC] border border-slate-200 rounded-lg grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs"
            >
              <input
                type="text"
                required
                value={adTitle}
                onChange={(e) => setAdTitle(e.target.value)}
                placeholder="Campaign headline..."
                className="sm:col-span-5 h-9 px-3 bg-white border border-slate-300 rounded-md"
              />
              <select
                value={adAdvertiser}
                onChange={(e) => setAdAdvertiser(e.target.value)}
                className="sm:col-span-4 h-9 px-2.5 bg-white border border-slate-300 rounded-md"
              >
                {exporters.map((e) => (
                  <option key={e.id} value={e.companyName}>
                    {e.companyName}
                  </option>
                ))}
              </select>
              <select
                value={adPlacement}
                onChange={(e) =>
                  setAdPlacement(e.target.value as AdCampaign['placement'])
                }
                className="sm:col-span-3 h-9 px-2.5 bg-white border border-slate-300 rounded-md"
              >
                <option value="Homepage Spotlight">Homepage Spotlight</option>
                <option value="Category Top Banner">Category Top Banner</option>
                <option value="Exporters Featured Strip">Exporters Featured Strip</option>
              </select>
              <input
                type="text"
                value={adCorridor}
                onChange={(e) => setAdCorridor(e.target.value)}
                placeholder="Target Gulf markets"
                className="sm:col-span-6 h-9 px-3 bg-white border border-slate-300 rounded-md"
              />
              <input
                type="number"
                value={adFee}
                onChange={(e) => setAdFee(e.target.value)}
                placeholder="Fee USD"
                className="sm:col-span-3 h-9 px-3 bg-white border border-slate-300 rounded-md font-mono tabular-nums"
              />
              <button
                type="submit"
                className="sm:col-span-3 h-9 px-3 bg-[#0B1F33] text-white font-semibold rounded-md cursor-pointer"
              >
                + Launch Ad
              </button>
            </form>

            <div className="divide-y divide-slate-200 text-xs">
              {ads.map((ad) => (
                <div
                  key={ad.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold text-[#0B1F33]">{ad.title}</p>
                    <p className="text-slate-500 mt-0.5">
                      {ad.advertiser} · {ad.placement} · {ad.corridorTarget} ·{' '}
                      <span className="font-mono text-[#0B1F33] tabular-nums">
                        {formatTradePrice(ad.feeUsd, currency)}
                      </span>{' '}
                      ({ad.durationLabel})
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleAdStatus(ad.id)}
                    className={`px-3 py-1.5 rounded font-semibold shrink-0 cursor-pointer ${
                      ad.status === 'Active'
                        ? 'border border-emerald-200 bg-emerald-50 text-[#15803D]'
                        : 'border border-slate-300 text-slate-600'
                    }`}
                  >
                    {ad.status === 'Active' ? 'Active (Click to Pause)' : 'Paused (Activate)'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 13. REVIEWS & COMPLAINTS CENTER */}
        {activeTab === 'reviews' && (
          <div className="space-y-5">
            <div className="pb-4 border-b border-slate-200">
              <p className="text-xs text-slate-500">
                Admin Console / Trust, Moderation &amp; Dispute Resolution
              </p>
              <h2 className="text-lg font-semibold text-[#0B1F33] mt-0.5">
                Buyer Reviews &amp; Trade Complaints ({reviewsDisputes.length})
              </h2>
            </div>

            <div className="divide-y divide-slate-200 text-xs">
              {reviewsDisputes.map((item) => (
                <div key={item.id} className="py-4 space-y-2.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-semibold text-[#0B1F33]">
                      <span
                        className={
                          item.type === 'Trade Complaint'
                            ? 'text-[#B91C1C] me-2'
                            : 'text-[#9A651F] me-2'
                        }
                      >
                        [{item.type}]
                      </span>
                      {item.authorCompany} ({item.authorCountry}) → {item.targetExporter}
                    </p>
                    <span
                      className={`font-semibold ${
                        item.status === 'Published' || item.status === 'Resolved'
                          ? 'text-[#15803D]'
                          : item.status === 'Open Dispute'
                          ? 'text-[#B91C1C]'
                          : 'text-[#B45309]'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>

                  <p className="text-slate-700 leading-relaxed">{item.summary}</p>
                  {item.adminNote && (
                    <p className="text-[11px] text-slate-500">
                      Admin Note: <strong className="text-slate-800">{item.adminNote}</strong>
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <input
                      type="text"
                      value={noteDrafts[item.id] ?? item.adminNote ?? ''}
                      onChange={(e) =>
                        setNoteDrafts((prev) => ({
                          ...prev,
                          [item.id]: e.target.value,
                        }))
                      }
                      placeholder="Add resolution / moderation note..."
                      className="flex-1 min-w-[200px] h-8 px-2.5 border border-slate-300 rounded"
                    />
                    {item.type === 'Supplier Review' ? (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateReviewDispute(item.id, {
                            status:
                              item.status === 'Published'
                                ? 'Pending Moderation'
                                : 'Published',
                            adminNote: noteDrafts[item.id] ?? item.adminNote,
                          })
                        }
                        className="h-8 px-3 bg-[#0B1F33] text-white font-semibold rounded cursor-pointer"
                      >
                        {item.status === 'Published' ? 'Hide Review' : 'Approve & Publish'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateReviewDispute(item.id, {
                            status: 'Resolved',
                            adminNote:
                              noteDrafts[item.id] ??
                              item.adminNote ??
                              'Resolved by Doha Trade Desk.',
                          })
                        }
                        className="h-8 px-3 bg-[#0B1F33] text-white font-semibold rounded cursor-pointer"
                      >
                        Save Note &amp; Mark Resolved
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 14. LIVE WEBSITE CMS & STAFF ROLES (RBAC) */}
        {activeTab === 'cms-staff' && (
          <div className="space-y-8 text-xs">
            {/* Website CMS */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onUpdateCms(cmsDraft);
                setCmsSaved(true);
                setTimeout(() => setCmsSaved(false), 3000);
              }}
              className="space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
                <div>
                  <p className="text-slate-500">Admin Console / Storefront Content</p>
                  <h2 className="text-lg font-semibold text-[#0B1F33] mt-0.5">
                    Live Website CMS Editor
                  </h2>
                </div>
                {cmsSaved && (
                  <span className="text-[#15803D] font-semibold">
                    Live Storefront Updated ✓
                  </span>
                )}
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Top Announcement Bar (Leave blank to hide)
                </label>
                <input
                  type="text"
                  value={cmsDraft.announcementBar}
                  onChange={(e) =>
                    setCmsDraft((prev) => ({
                      ...prev,
                      announcementBar: e.target.value,
                    }))
                  }
                  placeholder="e.g. Ramadan 2027 Early Container Allocation Open — Book Karachi & Mundra Slots"
                  className="w-full h-9 px-3 border border-slate-300 rounded-md"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Qatar Registration &amp; Corridor Eyebrow Line
                </label>
                <input
                  type="text"
                  value={cmsDraft.qatarRegistrationLine}
                  onChange={(e) =>
                    setCmsDraft((prev) => ({
                      ...prev,
                      qatarRegistrationLine: e.target.value,
                    }))
                  }
                  className="w-full h-9 px-3 border border-slate-300 rounded-md"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Homepage Hero Headline
                </label>
                <input
                  type="text"
                  value={cmsDraft.heroHeadline}
                  onChange={(e) =>
                    setCmsDraft((prev) => ({
                      ...prev,
                      heroHeadline: e.target.value,
                    }))
                  }
                  className="w-full h-9 px-3 border border-slate-300 rounded-md"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Homepage Hero Subtitle
                </label>
                <textarea
                  rows={2}
                  value={cmsDraft.heroSubtitle}
                  onChange={(e) =>
                    setCmsDraft((prev) => ({
                      ...prev,
                      heroSubtitle: e.target.value,
                    }))
                  }
                  className="w-full p-2.5 border border-slate-300 rounded-md"
                />
              </div>

              <button
                type="submit"
                className="px-4 py-2 bg-[#0B1F33] hover:bg-[#132F4C] text-white font-semibold rounded-md cursor-pointer"
              >
                Publish CMS Changes to Storefront
              </button>
            </form>

            {/* Staff Roles & Permissions (RBAC) */}
            <div className="space-y-4 pt-6 border-t border-slate-200">
              <div>
                <p className="text-slate-500">Admin Console / Team Access Control</p>
                <h3 className="text-base font-semibold text-[#0B1F33] mt-0.5">
                  Staff Roles &amp; Permissions ({staff.length})
                </h3>
              </div>

              <form
                onSubmit={handleAddStaff}
                className="p-3.5 bg-[#F8FAFC] border border-slate-200 rounded-md grid grid-cols-1 sm:grid-cols-12 gap-2.5"
              >
                <input
                  type="text"
                  required
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                  placeholder="Staff full name"
                  className="sm:col-span-3 h-8 px-2.5 bg-white border border-slate-300 rounded"
                />
                <input
                  type="email"
                  required
                  value={staffEmail}
                  onChange={(e) => setStaffEmail(e.target.value)}
                  placeholder="staff@ameerahglobaltrading.qa"
                  className="sm:col-span-4 h-8 px-2.5 bg-white border border-slate-300 rounded"
                />
                <select
                  value={staffRole}
                  onChange={(e) =>
                    setStaffRole(e.target.value as StaffMember['roleTitle'])
                  }
                  className="sm:col-span-3 h-8 px-2 bg-white border border-slate-300 rounded"
                >
                  <option value="Verification Officer">Verification Officer</option>
                  <option value="Catalog Moderator">Catalog Moderator</option>
                  <option value="Finance & Billing">Finance &amp; Billing</option>
                  <option value="Logistics Coordinator">Logistics Coordinator</option>
                  <option value="Super Admin">Super Admin</option>
                </select>
                <button
                  type="submit"
                  className="sm:col-span-2 h-8 px-3 bg-[#0B1F33] text-white font-semibold rounded cursor-pointer"
                >
                  + Add Staff
                </button>
              </form>

              <div className="divide-y divide-slate-200 border-y border-slate-200">
                {staff.map((member) => (
                  <div key={member.id} className="py-3.5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-semibold text-[#0B1F33]">
                          {member.name}
                        </span>
                        <span className="ms-2 text-[#9A651F] font-medium">
                          · {member.roleTitle}
                        </span>
                        <span className="ms-2 font-mono text-slate-400">
                          {member.email}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleStaffActive(member.id)}
                        className={`text-[11px] font-semibold cursor-pointer ${
                          member.active ? 'text-[#15803D]' : 'text-[#B91C1C]'
                        }`}
                      >
                        {member.active ? 'Active' : 'Disabled'}
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-4 text-[11px] text-slate-600">
                      {(
                        [
                          { key: 'verifyAccounts', label: 'Verify Accounts' },
                          { key: 'approveProducts', label: 'Approve Products' },
                          { key: 'manageOrders', label: 'Manage Orders' },
                          { key: 'manageFinance', label: 'Finance & Rates' },
                          { key: 'editCms', label: 'Edit CMS' },
                        ] as const
                      ).map((perm) => (
                        <label
                          key={perm.key}
                          className="inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={member.permissions[perm.key]}
                            onChange={() =>
                              onToggleStaffPermission(member.id, perm.key)
                            }
                            className="accent-[#0B1F33]"
                          />
                          <span>{perm.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
