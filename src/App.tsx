import { useEffect, useRef, useState } from 'react';
import { AuthModal } from './components/AuthModal';
import { CorridorsView } from './components/CorridorsView';
import { ExportersView } from './components/ExportersView';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { MarketplaceView } from './components/MarketplaceView';
import { ProductDetailModal } from './components/ProductDetailModal';
import { TradeHubView } from './components/TradeHubView';
import {
  ContactExporterModal,
  RegistrationModal,
  RfqModal,
} from './components/TradeModals';
import { WorkspacesView } from './components/WorkspacesView';
import {
  CATEGORY_DIRECTORY,
  INITIAL_ADS,
  INITIAL_CMS,
  INITIAL_COUNTRIES,
  INITIAL_EXPORTERS,
  INITIAL_IMPORTERS,
  INITIAL_MESSAGES,
  INITIAL_ORDERS,
  INITIAL_PAYMENTS,
  INITIAL_PRODUCTS,
  INITIAL_REVENUE_CONFIG,
  INITIAL_REVIEWS_DISPUTES,
  INITIAL_RFQS,
  INITIAL_SAMPLES,
  INITIAL_STAFF,
  LANGUAGES,
  TRANSLATIONS,
} from './data/marketplaceData';
import {
  AdCampaign,
  AuthSession,
  CategoryDefinition,
  CmsContent,
  CountryConfig,
  CurrencyCode,
  ExporterProfile,
  ImporterAccount,
  Incoterm,
  LanguageCode,
  MessageThread,
  PaymentRecord,
  RevenueConfig,
  ReviewOrComplaint,
  RfqItem,
  RfqQuoteOption,
  SampleRequestItem,
  StaffMember,
  TradeOrderRecord,
  UserRole,
  ViewId,
  WholesaleProduct,
} from './types/marketplace';
import {
  DEFAULT_COUNTRY_ID,
  DEFAULT_CURRENCY,
  detectVisitorCountryCode,
  resolveCountryByIso,
} from './utils/ipGeo';
import {
  clearAllPersistedState,
  loadPersistedState,
  savePersistedState,
} from './utils/storage';

export default function App() {
  const [activeView, setActiveView] = useState<ViewId>('marketplace');
  const [activeWorkspaceRole, setActiveWorkspaceRole] =
    useState<UserRole>('importer');
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [activeCountryId, setActiveCountryId] =
    useState<string>(DEFAULT_COUNTRY_ID);
  const [currency, setCurrency] = useState<CurrencyCode>(DEFAULT_CURRENCY);
  const userOverrodeRegionRef = useRef(false);

  // Auth & Core Platform State (persisted automatically in localStorage)
  const [authSession, setAuthSession] = useState<AuthSession | null>(() =>
    loadPersistedState<AuthSession | null>('authSession', null)
  );
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [countries, setCountries] = useState<CountryConfig[]>(() =>
    loadPersistedState<CountryConfig[]>('countries', INITIAL_COUNTRIES)
  );
  const [categories, setCategories] = useState<CategoryDefinition[]>(() =>
    loadPersistedState<CategoryDefinition[]>('categories', CATEGORY_DIRECTORY)
  );
  const [products, setProducts] = useState<WholesaleProduct[]>(() =>
    loadPersistedState<WholesaleProduct[]>('products', INITIAL_PRODUCTS)
  );
  const [exporters, setExporters] = useState<ExporterProfile[]>(() =>
    loadPersistedState<ExporterProfile[]>('exporters', INITIAL_EXPORTERS)
  );
  const [importers, setImporters] = useState<ImporterAccount[]>(() =>
    loadPersistedState<ImporterAccount[]>('importers', INITIAL_IMPORTERS)
  );
  const [rfqs, setRfqs] = useState<RfqItem[]>(() =>
    loadPersistedState<RfqItem[]>('rfqs', INITIAL_RFQS)
  );
  const [orders, setOrders] = useState<TradeOrderRecord[]>(() =>
    loadPersistedState<TradeOrderRecord[]>('orders', INITIAL_ORDERS)
  );
  const [samples, setSamples] = useState<SampleRequestItem[]>(() =>
    loadPersistedState<SampleRequestItem[]>('samples', INITIAL_SAMPLES)
  );
  const [messageThreads, setMessageThreads] = useState<MessageThread[]>(() =>
    loadPersistedState<MessageThread[]>('messageThreads', INITIAL_MESSAGES)
  );
  const [payments, setPayments] = useState<PaymentRecord[]>(() =>
    loadPersistedState<PaymentRecord[]>('payments', INITIAL_PAYMENTS)
  );
  const [ads, setAds] = useState<AdCampaign[]>(() =>
    loadPersistedState<AdCampaign[]>('ads', INITIAL_ADS)
  );
  const [reviewsDisputes, setReviewsDisputes] = useState<ReviewOrComplaint[]>(
    () =>
      loadPersistedState<ReviewOrComplaint[]>(
        'reviewsDisputes',
        INITIAL_REVIEWS_DISPUTES
      )
  );
  const [staff, setStaff] = useState<StaffMember[]>(() =>
    loadPersistedState<StaffMember[]>('staff', INITIAL_STAFF)
  );
  const [cmsContent, setCmsContent] = useState<CmsContent>(() =>
    loadPersistedState<CmsContent>('cmsContent', INITIAL_CMS)
  );
  const [revenueConfig, setRevenueConfig] = useState<RevenueConfig>(() =>
    loadPersistedState<RevenueConfig>('revenueConfig', INITIAL_REVENUE_CONFIG)
  );

  const [favoriteProductIds, setFavoriteProductIds] = useState<string[]>(() =>
    loadPersistedState<string[]>('favoriteProductIds', ['prod-1121-basmati'])
  );
  const [favoriteExporterIds, setFavoriteExporterIds] = useState<string[]>(() =>
    loadPersistedState<string[]>('favoriteExporterIds', ['exp-indus-mills'])
  );
  const [selectedExporterId, setSelectedExporterId] = useState<string | null>(
    null
  );

  // Modals State
  const [inspectedProduct, setInspectedProduct] =
    useState<WholesaleProduct | null>(null);
  const [rfqModalState, setRfqModalState] = useState<{
    open: boolean;
    product: WholesaleProduct | null;
    defaultTerm: Incoterm;
    defaultSample: boolean;
  }>({
    open: false,
    product: null,
    defaultTerm: 'CIF',
    defaultSample: false,
  });
  const [contactModalState, setContactModalState] = useState<{
    open: boolean;
    exporterId: string | null;
    subjectHint?: string;
  }>({
    open: false,
    exporterId: null,
  });
  const [registrationModalState, setRegistrationModalState] = useState<{
    open: boolean;
    role: 'exporter' | 'importer';
  }>({
    open: false,
    role: 'importer',
  });

  // Sync HTML dir & lang attributes for authentic Arabic / Urdu RTL support
  useEffect(() => {
    const langMeta = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];
    document.documentElement.dir = langMeta.dir;
    document.documentElement.lang = langMeta.code;
  }, [language]);

  // Detect visitor country & local currency via IP; default to Qatar (QAR) if not in list
  useEffect(() => {
    let cancelled = false;
    detectVisitorCountryCode().then((isoCode) => {
      if (cancelled || userOverrodeRegionRef.current) return;
      const { country } = resolveCountryByIso(isoCode, INITIAL_COUNTRIES);
      setActiveCountryId(country.id);
      setCurrency(country.currency);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const activeCountry =
    countries.find((c) => c.id === activeCountryId && c.active) ??
    countries.find((c) => c.id === DEFAULT_COUNTRY_ID) ??
    countries[0];

  const handleSelectRegionCountry = (countryId: string) => {
    userOverrodeRegionRef.current = true;
    const found = countries.find((c) => c.id === countryId);
    if (!found) return;
    setActiveCountryId(found.id);
    setCurrency(found.currency);
  };

  const handleSelectCurrency = (nextCurrency: CurrencyCode) => {
    userOverrodeRegionRef.current = true;
    setCurrency(nextCurrency);
  };

  // Persist workspace and catalog changes automatically in localStorage
  useEffect(() => {
    savePersistedState('authSession', authSession);
    savePersistedState('countries', countries);
    savePersistedState('categories', categories);
    savePersistedState('products', products);
    savePersistedState('exporters', exporters);
    savePersistedState('importers', importers);
    savePersistedState('rfqs', rfqs);
    savePersistedState('orders', orders);
    savePersistedState('samples', samples);
    savePersistedState('messageThreads', messageThreads);
    savePersistedState('payments', payments);
    savePersistedState('ads', ads);
    savePersistedState('reviewsDisputes', reviewsDisputes);
    savePersistedState('staff', staff);
    savePersistedState('cmsContent', cmsContent);
    savePersistedState('revenueConfig', revenueConfig);
    savePersistedState('favoriteProductIds', favoriteProductIds);
    savePersistedState('favoriteExporterIds', favoriteExporterIds);
  }, [
    authSession,
    countries,
    categories,
    products,
    exporters,
    importers,
    rfqs,
    orders,
    samples,
    messageThreads,
    payments,
    ads,
    reviewsDisputes,
    staff,
    cmsContent,
    revenueConfig,
    favoriteProductIds,
    favoriteExporterIds,
  ]);

  const handleResetDemoData = () => {
    clearAllPersistedState();
    setCountries(INITIAL_COUNTRIES);
    setCategories(CATEGORY_DIRECTORY);
    setProducts(INITIAL_PRODUCTS);
    setExporters(INITIAL_EXPORTERS);
    setImporters(INITIAL_IMPORTERS);
    setRfqs(INITIAL_RFQS);
    setOrders(INITIAL_ORDERS);
    setSamples(INITIAL_SAMPLES);
    setMessageThreads(INITIAL_MESSAGES);
    setPayments(INITIAL_PAYMENTS);
    setAds(INITIAL_ADS);
    setReviewsDisputes(INITIAL_REVIEWS_DISPUTES);
    setStaff(INITIAL_STAFF);
    setCmsContent(INITIAL_CMS);
    setRevenueConfig(INITIAL_REVENUE_CONFIG);
    setFavoriteProductIds(['prod-1121-basmati']);
    setFavoriteExporterIds(['exp-indus-mills']);
  };

  const copy = TRANSLATIONS[language];

  const handleSignIn = (session: AuthSession) => {
    setAuthSession(session);
    setActiveWorkspaceRole(session.role);
    setActiveView('workspaces');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignOut = () => {
    setAuthSession(null);
  };

  const handleToggleFavoriteProduct = (id: string) => {
    setFavoriteProductIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleFavoriteExporter = (id: string) => {
    setFavoriteExporterIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleOpenProductRfq = (
    product: WholesaleProduct,
    preferredTerm: Incoterm = 'CIF',
    sample = false
  ) => {
    setInspectedProduct(null);
    setRfqModalState({
      open: true,
      product,
      defaultTerm: preferredTerm,
      defaultSample: sample,
    });
  };

  const handleOpenQuickRfq = () => {
    setRfqModalState({
      open: true,
      product: null,
      defaultTerm: 'CIF',
      defaultSample: false,
    });
  };

  const handleSubmitRfq = (newRfq: RfqItem) => {
    setRfqs((prev) => [newRfq, ...prev]);
  };

  const handleContactExporter = (exporterId: string, subjectHint?: string) => {
    setInspectedProduct(null);
    setContactModalState({
      open: true,
      exporterId,
      subjectHint,
    });
  };

  const handleViewExporterProfile = (exporterId: string) => {
    setSelectedExporterId(exporterId);
    setActiveView('exporters');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Product Actions
  const handleAddProduct = (product: WholesaleProduct) => {
    setProducts((prev) => [product, ...prev]);
  };

  const handleUpdateProductStatus = (
    productId: string,
    status: WholesaleProduct['approvalStatus']
  ) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, approvalStatus: status } : p))
    );
  };

  const handleUpdateProductStock = (productId: string, nextStock: number) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId ? { ...p, availableQuantity: nextStock } : p
      )
    );
  };

  const handleToggleProductFeatured = (productId: string) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, featured: !p.featured } : p))
    );
  };

  const handleDeleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
  };

  // RFQ & Quote Comparison Actions
  const handleQuoteRfq = (rfqId: string, quote: RfqQuoteOption) => {
    setRfqs((prev) =>
      prev.map((r) =>
        r.id === rfqId
          ? {
              ...r,
              quotedPriceUsd: quote.unitPriceUsd,
              status: 'Quoted',
              quotes: [quote, ...(r.quotes ?? [])],
            }
          : r
      )
    );
  };

  const handleAcceptQuote = (rfq: RfqItem, quote: RfqQuoteOption) => {
    setRfqs((prev) =>
      prev.map((r) =>
        r.id === rfq.id
          ? { ...r, status: 'Order Placed', quotedPriceUsd: quote.unitPriceUsd }
          : r
      )
    );
    const createdOrder: TradeOrderRecord = {
      id: `ORD-2026-${Math.floor(8860 + Math.random() * 130)}`,
      productTitle: rfq.productTitle,
      exporterName: quote.exporterName,
      importerCompany: rfq.buyerCompany,
      corridor: `${quote.originCountry} → ${rfq.destinationPort}`,
      quantityLabel: `${rfq.quantity.toLocaleString()} ${rfq.unit}`,
      totalUsd: Math.round(quote.unitPriceUsd * rfq.quantity),
      incoterm: quote.incoterm,
      freightMode: 'Sea Freight',
      forwarderName: 'Arabian Sea Maritime Freight LLC',
      status: 'Confirmed',
      documents: {
        commercialInvoice: true,
        packingList: false,
        certificateOfOrigin: false,
        transportDoc: 'Bill of Lading',
        transportDocUploaded: false,
        adminVerified: false,
      },
      recordedDate: new Date().toISOString().slice(0, 10),
    };
    setOrders((prev) => [createdOrder, ...prev]);
  };

  const handleToggleRfqPremium = (rfqId: string) => {
    setRfqs((prev) =>
      prev.map((r) =>
        r.id === rfqId ? { ...r, premiumLead: !r.premiumLead } : r
      )
    );
  };

  // Sample Actions
  const handleRequestSample = (sample: SampleRequestItem) => {
    setSamples((prev) => [sample, ...prev]);
  };

  const handleUpdateSampleStatus = (
    sampleId: string,
    status: SampleRequestItem['status'],
    courierRef?: string
  ) => {
    setSamples((prev) =>
      prev.map((s) =>
        s.id === sampleId
          ? { ...s, status, courierRef: courierRef ?? s.courierRef }
          : s
      )
    );
  };

  // Messaging Actions
  const handleSendMessage = (
    threadId: string,
    text: string,
    senderRole: 'importer' | 'exporter',
    senderName: string
  ) => {
    const now = new Date();
    const stamp = `${now.toISOString().slice(0, 10)} ${now
      .toTimeString()
      .slice(0, 5)}`;
    setMessageThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              messages: [
                ...t.messages,
                {
                  id: `msg-${Date.now()}`,
                  senderRole,
                  senderName,
                  text,
                  timestamp: stamp,
                },
              ],
            }
          : t
      )
    );
  };

  // Order & Export Documents Actions
  const handleUpdateOrder = (
    orderId: string,
    patch: Partial<TradeOrderRecord>
  ) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, ...patch } : o))
    );
  };

  const handleToggleOrderDocument = (
    orderId: string,
    docKey:
      | 'commercialInvoice'
      | 'packingList'
      | 'certificateOfOrigin'
      | 'transportDocUploaded'
  ) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              documents: {
                ...o.documents,
                [docKey]: !o.documents[docKey],
              },
            }
          : o
      )
    );
  };

  const handleToggleOrderDocsVerified = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              documents: {
                ...o.documents,
                adminVerified: !o.documents.adminVerified,
              },
            }
          : o
      )
    );
  };

  // Admin Governance Actions
  const handleUpdateExporter = (
    exporterId: string,
    patch: Partial<ExporterProfile>
  ) => {
    setExporters((prev) =>
      prev.map((e) => (e.id === exporterId ? { ...e, ...patch } : e))
    );
  };

  const handleUpdateImporterStatus = (
    importerId: string,
    status: ImporterAccount['status']
  ) => {
    setImporters((prev) =>
      prev.map((i) => (i.id === importerId ? { ...i, status } : i))
    );
  };

  const handleAddCountry = (country: CountryConfig) => {
    setCountries((prev) => [...prev, country]);
  };

  const handleToggleCountryActive = (countryId: string) => {
    setCountries((prev) =>
      prev.map((c) => (c.id === countryId ? { ...c, active: !c.active } : c))
    );
  };

  const handleAddPayment = (record: PaymentRecord) => {
    setPayments((prev) => [record, ...prev]);
  };

  const handleAddAdCampaign = (ad: AdCampaign) => {
    setAds((prev) => [ad, ...prev]);
  };

  const handleToggleAdStatus = (adId: string) => {
    setAds((prev) =>
      prev.map((a) =>
        a.id === adId
          ? { ...a, status: a.status === 'Active' ? 'Paused' : 'Active' }
          : a
      )
    );
  };

  const handleAddReviewOrComplaint = (entry: ReviewOrComplaint) => {
    setReviewsDisputes((prev) => [entry, ...prev]);
  };

  const handleUpdateReviewDispute = (
    id: string,
    patch: Partial<ReviewOrComplaint>
  ) => {
    setReviewsDisputes((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ...patch } : r))
    );
  };

  const handleAddStaffMember = (member: StaffMember) => {
    setStaff((prev) => [...prev, member]);
  };

  const handleToggleStaffPermission = (
    staffId: string,
    key: keyof StaffMember['permissions']
  ) => {
    setStaff((prev) =>
      prev.map((m) =>
        m.id === staffId
          ? {
              ...m,
              permissions: {
                ...m.permissions,
                [key]: !m.permissions[key],
              },
            }
          : m
      )
    );
  };

  const handleToggleStaffActive = (staffId: string) => {
    setStaff((prev) =>
      prev.map((m) => (m.id === staffId ? { ...m, active: !m.active } : m))
    );
  };

  const contactExporterObj =
    exporters.find((e) => e.id === contactModalState.exporterId) ?? null;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Header
        activeView={activeView}
        onNavigate={(view) => {
          if (view !== 'exporters') setSelectedExporterId(null);
          setActiveView(view);
        }}
        onOpenQuickRfq={handleOpenQuickRfq}
        copy={copy}
      />

      <main className="flex-1">
        {activeView === 'marketplace' && (
          <MarketplaceView
            products={products}
            countries={countries}
            activeCountry={activeCountry}
            categories={categories}
            cmsContent={cmsContent}
            authSession={authSession}
            language={language}
            currency={currency}
            onLanguageChange={setLanguage}
            onCountryChange={handleSelectRegionCountry}
            onCurrencyChange={handleSelectCurrency}
            favoriteProductIds={favoriteProductIds}
            onToggleFavoriteProduct={handleToggleFavoriteProduct}
            onInspectProduct={(product) => setInspectedProduct(product)}
            onRequestQuote={(product) => handleOpenProductRfq(product)}
            onContactExporter={handleContactExporter}
            onOpenRegistration={(role) =>
              setRegistrationModalState({ open: true, role })
            }
            onOpenAuth={() => setAuthModalOpen(true)}
            onSignOut={handleSignOut}
            onNavigate={setActiveView}
            copy={copy}
          />
        )}

        {activeView === 'exporters' && (
          <ExportersView
            exporters={exporters}
            products={products}
            countries={countries}
            currency={currency}
            selectedExporterId={selectedExporterId}
            onSelectExporter={setSelectedExporterId}
            favoriteExporterIds={favoriteExporterIds}
            onToggleFavoriteExporter={handleToggleFavoriteExporter}
            onInspectProduct={(product) => setInspectedProduct(product)}
            onRequestQuote={(product) => handleOpenProductRfq(product)}
            onContactExporter={handleContactExporter}
            onOpenRegistration={(role) =>
              setRegistrationModalState({ open: true, role })
            }
          />
        )}

        {activeView === 'corridors' && (
          <CorridorsView
            countries={countries}
            currency={currency}
            onNavigate={setActiveView}
            onOpenQuickRfq={handleOpenQuickRfq}
          />
        )}

        {activeView === 'trade-hub' && (
          <TradeHubView
            currency={currency}
            revenueConfig={revenueConfig}
            onOpenQuickRfq={handleOpenQuickRfq}
            onOpenRegistration={(role) =>
              setRegistrationModalState({ open: true, role })
            }
          />
        )}

        {activeView === 'workspaces' && (
          <WorkspacesView
            activeRole={activeWorkspaceRole}
            onChangeRole={setActiveWorkspaceRole}
            authSession={authSession}
            onOpenAuth={() => setAuthModalOpen(true)}
            onSignOut={handleSignOut}
            currency={currency}
            countries={countries}
            categories={categories}
            products={products}
            exporters={exporters}
            importers={importers}
            rfqs={rfqs}
            orders={orders}
            samples={samples}
            messageThreads={messageThreads}
            payments={payments}
            ads={ads}
            reviewsDisputes={reviewsDisputes}
            staff={staff}
            cmsContent={cmsContent}
            revenueConfig={revenueConfig}
            favoriteProductIds={favoriteProductIds}
            favoriteExporterIds={favoriteExporterIds}
            onToggleFavoriteProduct={handleToggleFavoriteProduct}
            onToggleFavoriteExporter={handleToggleFavoriteExporter}
            onInspectProduct={(product) => setInspectedProduct(product)}
            onRequestQuote={(product) => handleOpenProductRfq(product)}
            onAddProduct={handleAddProduct}
            onUpdateProductStatus={handleUpdateProductStatus}
            onUpdateProductStock={handleUpdateProductStock}
            onToggleProductFeatured={handleToggleProductFeatured}
            onDeleteProduct={handleDeleteProduct}
            onQuoteRfq={handleQuoteRfq}
            onAcceptQuote={handleAcceptQuote}
            onToggleRfqPremium={handleToggleRfqPremium}
            onRequestSample={handleRequestSample}
            onUpdateSampleStatus={handleUpdateSampleStatus}
            onSendMessage={handleSendMessage}
            onUpdateOrder={handleUpdateOrder}
            onToggleOrderDocument={handleToggleOrderDocument}
            onToggleOrderDocsVerified={handleToggleOrderDocsVerified}
            onUpdateExporter={handleUpdateExporter}
            onUpdateImporterStatus={handleUpdateImporterStatus}
            onAddCountry={handleAddCountry}
            onToggleCountryActive={handleToggleCountryActive}
            onUpdateCategories={setCategories}
            onAddPayment={handleAddPayment}
            onUpdateRevenueConfig={setRevenueConfig}
            onAddAdCampaign={handleAddAdCampaign}
            onToggleAdStatus={handleToggleAdStatus}
            onAddReviewOrComplaint={handleAddReviewOrComplaint}
            onUpdateReviewDispute={handleUpdateReviewDispute}
            onUpdateCms={setCmsContent}
            onAddStaffMember={handleAddStaffMember}
            onToggleStaffPermission={handleToggleStaffPermission}
            onToggleStaffActive={handleToggleStaffActive}
            onResetDemoData={handleResetDemoData}
            onOpenRegistration={(role) =>
              setRegistrationModalState({ open: true, role })
            }
          />
        )}
      </main>

      <Footer
        countries={countries}
        onNavigate={setActiveView}
        onOpenRegistration={(role) =>
          setRegistrationModalState({ open: true, role })
        }
      />

      {/* Interactive Modals */}
      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSignIn={handleSignIn}
        onOpenRegistration={(role) => {
          setAuthModalOpen(false);
          setRegistrationModalState({ open: true, role });
        }}
      />

      <ProductDetailModal
        key={inspectedProduct?.id ?? 'closed'}
        product={inspectedProduct}
        countries={countries}
        currency={currency}
        isFavorite={
          inspectedProduct
            ? favoriteProductIds.includes(inspectedProduct.id)
            : false
        }
        onToggleFavorite={handleToggleFavoriteProduct}
        onClose={() => setInspectedProduct(null)}
        onRequestQuote={handleOpenProductRfq}
        onContactExporter={handleContactExporter}
        onViewExporterProfile={handleViewExporterProfile}
      />

      <RfqModal
        key={`${rfqModalState.open}-${rfqModalState.product?.id ?? 'general'}-${rfqModalState.defaultTerm}-${rfqModalState.defaultSample}-${activeCountry.id}`}
        open={rfqModalState.open}
        product={rfqModalState.product}
        defaultTerm={rfqModalState.defaultTerm}
        defaultSample={rfqModalState.defaultSample}
        defaultCountryName={
          activeCountry.role === 'importing' ? activeCountry.name : 'Qatar'
        }
        countries={countries}
        onClose={() =>
          setRfqModalState((prev) => ({ ...prev, open: false }))
        }
        onSubmitRfq={handleSubmitRfq}
      />

      <ContactExporterModal
        open={contactModalState.open}
        exporter={contactExporterObj}
        subjectHint={contactModalState.subjectHint}
        onClose={() =>
          setContactModalState({ open: false, exporterId: null })
        }
      />

      <RegistrationModal
        key={`${registrationModalState.open}-${registrationModalState.role}-${activeCountry.id}`}
        open={registrationModalState.open}
        initialRole={registrationModalState.role}
        defaultCountryId={activeCountry.id}
        countries={countries}
        onClose={() =>
          setRegistrationModalState((prev) => ({ ...prev, open: false }))
        }
      />
    </div>
  );
}
