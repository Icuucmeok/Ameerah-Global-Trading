import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Globe,
  MapPin,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import {
  CURRENCIES,
  HERO_PORT_IMAGE,
  LANGUAGES,
  UiCopy,
  formatTradePrice,
} from '../data/marketplaceData';
import {
  AuthSession,
  CategoryDefinition,
  CmsContent,
  CountryConfig,
  CurrencyCode,
  Incoterm,
  LanguageCode,
  ViewId,
  WholesaleProduct,
} from '../types/marketplace';
import { CategorySidebar } from './CategorySidebar';
import { ProductVisual } from './ProductVisual';

interface MarketplaceViewProps {
  products: WholesaleProduct[];
  countries: CountryConfig[];
  activeCountry: CountryConfig;
  categories: CategoryDefinition[];
  cmsContent: CmsContent;
  authSession: AuthSession | null;
  language: LanguageCode;
  currency: CurrencyCode;
  onLanguageChange: (lang: LanguageCode) => void;
  onCountryChange: (countryId: string) => void;
  onCurrencyChange: (curr: CurrencyCode) => void;
  favoriteProductIds: string[];
  onToggleFavoriteProduct: (id: string) => void;
  onInspectProduct: (product: WholesaleProduct) => void;
  onRequestQuote: (product: WholesaleProduct) => void;
  onContactExporter: (exporterId: string, productTitle?: string) => void;
  onOpenRegistration: (defaultRole: 'exporter' | 'importer') => void;
  onOpenAuth: () => void;
  onSignOut: () => void;
  onNavigate: (view: ViewId) => void;
  copy: UiCopy;
}

export function MarketplaceView({
  products,
  countries,
  activeCountry,
  categories,
  cmsContent,
  authSession,
  language,
  currency,
  onLanguageChange,
  onCountryChange,
  onCurrencyChange,
  favoriteProductIds,
  onToggleFavoriteProduct,
  onInspectProduct,
  onRequestQuote,
  onContactExporter,
  onOpenRegistration,
  onOpenAuth,
  onSignOut,
  onNavigate,
  copy,
}: MarketplaceViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrigin, setSelectedOrigin] = useState<string>(() =>
    activeCountry.role === 'exporting' ? activeCountry.id : 'all'
  );
  const [selectedDestination, setSelectedDestination] = useState<string>(() =>
    activeCountry.role === 'importing' ? activeCountry.name : 'all'
  );
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('');
  const [selectedIncoterm, setSelectedIncoterm] = useState<Incoterm>('FOB');
  const [sortBy, setSortBy] = useState<
    'featured' | 'price-asc' | 'price-desc' | 'moq-asc'
  >('featured');
  const [minPriceInput, setMinPriceInput] = useState('');
  const [maxPriceInput, setMaxPriceInput] = useState('');
  const [sampleOnly, setSampleOnly] = useState(false);

  // Sync destination / origin corridor when IP detection or top Region switcher updates activeCountry
  useEffect(() => {
    if (activeCountry.role === 'importing') {
      setSelectedDestination(activeCountry.name);
      setSelectedOrigin('all');
    } else {
      setSelectedOrigin(activeCountry.id);
      setSelectedDestination('all');
    }
  }, [activeCountry.id, activeCountry.name, activeCountry.role]);

  const exportingCountries = useMemo(
    () => countries.filter((c) => c.role === 'exporting' && c.active),
    [countries]
  );

  const importingCountries = useMemo(
    () => countries.filter((c) => c.role === 'importing' && c.active),
    [countries]
  );

  const approvedProducts = useMemo(
    () => products.filter((p) => p.approvalStatus === 'Approved'),
    [products]
  );

  const getProductPrice = (p: WholesaleProduct): number => {
    if (selectedIncoterm === 'CIF') return p.cifPriceUsd;
    if (selectedIncoterm === 'EXW') return p.exwPriceUsd;
    return p.fobPriceUsd;
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = approvedProducts.filter((product) => {
      if (selectedOrigin !== 'all' && product.originCountryId !== selectedOrigin) {
        return false;
      }
      if (
        selectedDestination !== 'all' &&
        !product.exportDestinations.includes(selectedDestination)
      ) {
        return false;
      }
      if (selectedCategory !== 'all' && product.category !== selectedCategory) {
        return false;
      }
      if (
        selectedSubcategory &&
        product.subcategory !== selectedSubcategory
      ) {
        return false;
      }
      if (sampleOnly && !product.sampleAvailable) {
        return false;
      }
      const currencyRate =
        CURRENCIES.find((c) => c.code === currency)?.rateFromUsd ?? 1;
      const displayedPrice = getProductPrice(product) * currencyRate;
      if (minPriceInput && displayedPrice < Number(minPriceInput)) {
        return false;
      }
      if (maxPriceInput && displayedPrice > Number(maxPriceInput)) {
        return false;
      }
      if (q) {
        const hay = `${product.title} ${product.category} ${product.subcategory ?? ''} ${product.exporterName} ${product.originCity} ${product.hsCode} ${product.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return getProductPrice(a) - getProductPrice(b);
      if (sortBy === 'price-desc') return getProductPrice(b) - getProductPrice(a);
      if (sortBy === 'moq-asc') return a.moq - b.moq;
      return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
    });
  }, [
    approvedProducts,
    selectedOrigin,
    selectedDestination,
    selectedCategory,
    selectedSubcategory,
    searchQuery,
    sortBy,
    selectedIncoterm,
    sampleOnly,
    minPriceInput,
    maxPriceInput,
    currency,
  ]);

  const { categoryCounts, subcategoryCounts, totalMatching } = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const catMap: Record<string, number> = {};
    const subMap: Record<string, number> = {};
    let total = 0;

    for (const product of approvedProducts) {
      if (selectedOrigin !== 'all' && product.originCountryId !== selectedOrigin) {
        continue;
      }
      if (
        selectedDestination !== 'all' &&
        !product.exportDestinations.includes(selectedDestination)
      ) {
        continue;
      }
      if (q) {
        const hay = `${product.title} ${product.category} ${product.subcategory ?? ''} ${product.exporterName} ${product.originCity} ${product.hsCode} ${product.description}`.toLowerCase();
        if (!hay.includes(q)) continue;
      }
      total += 1;
      catMap[product.category] = (catMap[product.category] ?? 0) + 1;
      if (product.subcategory) {
        const key = `${product.category}::${product.subcategory}`;
        subMap[key] = (subMap[key] ?? 0) + 1;
      }
    }

    return {
      categoryCounts: catMap,
      subcategoryCounts: subMap,
      totalMatching: total,
    };
  }, [approvedProducts, selectedOrigin, selectedDestination, searchQuery]);

  const activeCategoryDef = useMemo(
    () => categories.find((c) => c.name === selectedCategory) ?? null,
    [selectedCategory, categories]
  );

  const originNameById = (id: string) =>
    countries.find((c) => c.id === id)?.name ?? id;

  const scrollToCatalog = () => {
    document
      .getElementById('catalog-section')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectCategoryFromSidebar = (
    category: string,
    subcategory = ''
  ) => {
    setSelectedCategory(category);
    setSelectedSubcategory(subcategory);
    if (category !== 'all') {
      scrollToCatalog();
    }
  };

  const resetAllFilters = () => {
    setSearchQuery('');
    setSelectedOrigin('all');
    setSelectedDestination('all');
    setSelectedCategory('all');
    setSelectedSubcategory('');
    setMinPriceInput('');
    setMaxPriceInput('');
    setSampleOnly(false);
  };

  return (
    <div className="bg-[#F8FAFC]">
      {/* Regional Trade Utility Strip (Language, Currency, Business Onboarding) */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <label className="inline-flex items-center gap-2">
              <Globe className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <span className="sr-only">Language</span>
              <select
                value={language}
                onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
                aria-label="Select marketplace language"
                className="bg-transparent font-medium text-slate-800 focus:outline-none cursor-pointer pr-1"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.nativeLabel}
                  </option>
                ))}
              </select>
            </label>

            <span className="text-slate-300" aria-hidden="true">
              /
            </span>

            <label className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#9A651F] shrink-0" />
              <span className="text-slate-500">Country</span>
              <select
                value={activeCountry.id}
                onChange={(e) => onCountryChange(e.target.value)}
                aria-label="Select regional country"
                className="bg-transparent font-medium text-slate-900 focus:outline-none cursor-pointer pr-1"
              >
                <optgroup label="Gulf Importing Markets">
                  {importingCountries.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.code})
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Asian Exporting Hubs">
                  {exportingCountries.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.code})
                    </option>
                  ))}
                </optgroup>
              </select>
            </label>

            <span className="text-slate-300" aria-hidden="true">
              /
            </span>

            <label className="inline-flex items-center gap-2">
              <span className="text-slate-500">Currency</span>
              <select
                value={currency}
                onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
                aria-label="Select display currency"
                className="bg-transparent font-mono font-medium text-slate-900 focus:outline-none cursor-pointer tabular-nums"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} — {c.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3.5">
            {authSession ? (
              <>
                <span className="text-slate-700 font-medium">
                  {authSession.name}{' '}
                  <span className="text-slate-400">· {authSession.roleLabel}</span>
                </span>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('workspaces')}
                  className="text-[#0B1F33] hover:text-[#9A651F] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open My Panel
                </button>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="text-slate-500 hover:text-[#0B1F33] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="text-[#0B1F33] hover:text-[#9A651F] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Sign In (Google / Email)
                </button>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => onOpenRegistration('exporter')}
                  className="text-slate-700 hover:text-[#0B1F33] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Register Exporter
                </button>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => onOpenRegistration('importer')}
                  className="text-[#9A651F] hover:text-[#0B1F33] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Register Gulf Importer
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Optional Slim CMS Announcement Strip managed from Admin */}
      {cmsContent.announcementBar.trim() && (
        <div className="bg-[#0B1F33] text-white border-b border-white/10">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-2 text-xs text-center text-slate-200">
            {cmsContent.announcementBar}
          </div>
        </div>
      )}

      {/* Main Full-Presence Marketplace Frame: Top-Left Categories + Hero & Catalog */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-6 pb-12">
        <div className="flex flex-col lg:flex-row items-start gap-7">
          {/* Persistent Left-Side Category & Sub-Category Directory Rail starting right at top */}
          <CategorySidebar
            categories={categories}
            selectedCategory={selectedCategory}
            selectedSubcategory={selectedSubcategory}
            categoryCounts={categoryCounts}
            subcategoryCounts={subcategoryCounts}
            totalCount={totalMatching}
            allCategoriesLabel={copy.filterAllCategories}
            categoriesHeading={copy.categoriesLabel}
            onSelectCategory={handleSelectCategoryFromSidebar}
          />

          {/* Main Right Content Column: Hero + Corridor Overview + Verified Catalog */}
          <div className="flex-1 min-w-0 w-full space-y-10">
            {/* Section 1: Balanced 2-Column Storefront Hero */}
            <section>
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-7 items-stretch">
                {/* Hero Copy & Search */}
                <div className="xl:col-span-6 flex flex-col justify-between py-1">
                  <div>
                    <p className="text-xs font-medium text-[#9A651F] tracking-wide mb-2.5">
                      {cmsContent.qatarRegistrationLine}
                    </p>
                    <h1 className="font-display text-[clamp(2rem,3.1vw,3.1rem)] leading-[1.08] font-semibold tracking-tight text-[#0B1F33] mb-4">
                      {language === 'en' ? cmsContent.heroHeadline : copy.heroHeadline}
                    </h1>
                    <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600 max-w-[58ch] mb-6">
                      {language === 'en' ? cmsContent.heroSubtitle : copy.heroSubtitle}
                    </p>

                    {/* Unified Wholesale Corridor Search Module */}
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        scrollToCatalog();
                      }}
                      className="bg-white border border-slate-200 rounded-lg p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
                    >
                      <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3 mb-3">
                        <Search className="h-4 w-4 text-slate-400 shrink-0" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder={copy.searchPlaceholder}
                          className="w-full text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <div>
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
                            Origin Country
                          </label>
                          <select
                            value={selectedOrigin}
                            onChange={(e) => setSelectedOrigin(e.target.value)}
                            className="w-full h-10 px-2.5 text-xs font-medium text-slate-900 bg-[#F8FAFC] border border-slate-200 rounded-md focus:outline-none focus:border-[#0B1F33]"
                          >
                            <option value="all">{copy.allOrigins}</option>
                            {exportingCountries.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.name} ({c.code})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">
                            Gulf Destination
                          </label>
                          <select
                            value={selectedDestination}
                            onChange={(e) => setSelectedDestination(e.target.value)}
                            className="w-full h-10 px-2.5 text-xs font-medium text-slate-900 bg-[#F8FAFC] border border-slate-200 rounded-md focus:outline-none focus:border-[#0B1F33]"
                          >
                            <option value="all">{copy.allDestinations}</option>
                            {importingCountries.map((c) => (
                              <option key={c.id} value={c.name}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="flex items-end">
                          <button
                            type="submit"
                            className="w-full h-10 px-3.5 text-xs font-semibold text-white bg-[#0B1F33] hover:bg-[#132F4C] rounded-md transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <span>{copy.searchButton}</span>
                            <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                          </button>
                        </div>
                      </div>
                    </form>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
                    <button
                      type="button"
                      onClick={() => onNavigate('corridors')}
                      className="font-medium text-[#0B1F33] hover:text-[#9A651F] underline underline-offset-4 transition-colors cursor-pointer"
                    >
                      Explore Sea, Air &amp; Land Corridors
                    </button>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() => onNavigate('workspaces')}
                      className="font-medium text-slate-700 hover:text-[#0B1F33] transition-colors cursor-pointer"
                    >
                      Preview Buyer, Exporter &amp; Admin Dashboards
                    </button>
                  </div>
                </div>

                {/* Hero Architectural Port Imagery */}
                <div className="xl:col-span-6 relative min-h-[280px] sm:min-h-[360px] xl:min-h-[430px] rounded-lg overflow-hidden bg-[#0B1F33]">
                  <img
                    src={HERO_PORT_IMAGE}
                    alt="Deep-water maritime container port connecting Asian exporting hubs with Gulf destination ports"
                    referrerPolicy="no-referrer"
                    className="h-full w-full xl:h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F33]/85 via-[#0B1F33]/25 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 text-white">
                    <p className="text-xs font-mono text-[#E6C080] tabular-nums mb-1">
                      Karachi · Nhava Sheva · Shenzhen · Kathmandu · Chittagong → Jebel Ali · Hamad · Dammam
                    </p>
                    <p className="text-sm font-medium text-white/95 max-w-md">
                      Structured container-load sourcing with pre-verified export licenses, Certificate of Origin workflows, and multi-currency FOB/CIF/EXW pricing.
                    </p>
                  </div>
                </div>
              </div>

              {/* Full-Width 4-Column Corridor Overview Strip below Hero Split */}
              <div className="mt-6 border border-slate-200 rounded-lg bg-white grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
                <div className="px-4 sm:px-5 py-4">
                  <p className="font-mono text-2xl font-semibold text-[#0B1F33] tabular-nums">
                    {exportingCountries.length}
                  </p>
                  <p className="text-xs font-medium text-slate-800 mt-0.5">
                    {copy.originHubsLabel}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    PK · IN · CN · NP · BD (Expandable)
                  </p>
                </div>
                <div className="px-4 sm:px-5 py-4">
                  <p className="font-mono text-2xl font-semibold text-[#0B1F33] tabular-nums">
                    {importingCountries.length}
                  </p>
                  <p className="text-xs font-medium text-slate-800 mt-0.5">
                    {copy.gulfMarketsLabel}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    QA · AE · SA · KW · BH · OM
                  </p>
                </div>
                <div className="px-4 sm:px-5 py-4">
                  <p className="font-mono text-2xl font-semibold text-[#0B1F33] tabular-nums">
                    {categories.length}
                  </p>
                  <p className="text-xs font-medium text-slate-800 mt-0.5">
                    {copy.categoriesLabel}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    90+ sub-categories ready to source
                  </p>
                </div>
                <div className="px-4 sm:px-5 py-4">
                  <p className="font-mono text-2xl font-semibold text-[#0B1F33] tabular-nums">
                    FOB / CIF / EXW
                  </p>
                  <p className="text-xs font-medium text-slate-800 mt-0.5">
                    {copy.tradeTermsLabel}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    12 currencies · 5 languages with RTL
                  </p>
                </div>
              </div>
            </section>

            {/* Section 2: Verified Export Catalog */}
            <section id="catalog-section" className="scroll-mt-20">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#0B1F33]">
                    {selectedCategory === 'all'
                      ? copy.featuredCatalogHeading
                      : selectedSubcategory
                      ? selectedSubcategory
                      : selectedCategory}
                  </h2>
                  <p className="text-sm text-slate-600 mt-1 max-w-2xl">
                    {selectedCategory === 'all'
                      ? copy.featuredCatalogSub
                      : activeCategoryDef
                      ? `Primary Asian exporting hubs: ${activeCategoryDef.originHighlight}. Compare verified FOB, CIF, and EXW factory pricing.`
                      : copy.featuredCatalogSub}
                  </p>
                </div>

                {/* Incoterm Pricing Toggle & Sort */}
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <div
                    className="inline-flex items-center p-1 bg-slate-200/70 rounded-md"
                    role="group"
                    aria-label="Incoterm price display"
                  >
                    {(['FOB', 'CIF', 'EXW'] as Incoterm[]).map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setSelectedIncoterm(term)}
                        className={`px-3 py-1.5 text-xs font-mono font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          selectedIncoterm === term
                            ? 'bg-white text-[#0B1F33] shadow-xs'
                            : 'text-slate-600 hover:text-[#0B1F33]'
                        }`}
                      >
                        {term}
                      </button>
                    ))}
                  </div>

                  <div className="inline-flex items-center gap-2 border border-slate-200 bg-white rounded-md px-3 h-9">
                    <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                      aria-label="Sort products"
                      className="text-xs font-medium text-slate-700 bg-transparent focus:outline-none cursor-pointer"
                    >
                      <option value="featured">Featured Lots</option>
                      <option value="price-asc">Unit Price: Low to High</option>
                      <option value="price-desc">Unit Price: High to Low</option>
                      <option value="moq-asc">Lowest MOQ First</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Active Category Sub-Category Quick Bar (when a category is selected) */}
              {activeCategoryDef && (
                <div className="mt-4 pb-4 border-b border-slate-200 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setSelectedSubcategory('')}
                    className={`py-1 font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      !selectedSubcategory
                        ? 'text-[#0B1F33] underline decoration-[#B47B2B] decoration-2 underline-offset-4 font-semibold'
                        : 'text-slate-500 hover:text-[#0B1F33]'
                    }`}
                  >
                    All {activeCategoryDef.name}
                  </button>
                  {activeCategoryDef.subcategories.map((sub) => (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => setSelectedSubcategory(sub)}
                      className={`py-1 font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        selectedSubcategory === sub
                          ? 'text-[#0B1F33] underline decoration-[#B47B2B] decoration-2 underline-offset-4 font-semibold'
                          : 'text-slate-500 hover:text-[#0B1F33]'
                      }`}
                    >
                      {sub}
                    </button>
                  ))}
                </div>
              )}

              {/* Exporting Origin Country Tabs + Price Range & Sample Filters */}
              <div className="mt-4 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedOrigin('all')}
                    className={`px-3.5 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selectedOrigin === 'all'
                        ? 'bg-[#0B1F33] text-white border-[#0B1F33]'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    All Exporting Hubs ({approvedProducts.length})
                  </button>
                  {exportingCountries.map((country) => {
                    const count = approvedProducts.filter(
                      (p) => p.originCountryId === country.id
                    ).length;
                    const active = selectedOrigin === country.id;
                    return (
                      <button
                        key={country.id}
                        type="button"
                        onClick={() => setSelectedOrigin(country.id)}
                        className={`px-3.5 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-[#0B1F33] text-white border-[#0B1F33]'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        {country.name}{' '}
                        <span className="font-mono opacity-75">({count})</span>
                      </button>
                    );
                  })}
                </div>

                {/* Compact Price Range & Sample Toggle */}
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <input
                    type="number"
                    min={0}
                    value={minPriceInput}
                    onChange={(e) => setMinPriceInput(e.target.value)}
                    placeholder={`Min ${currency}`}
                    aria-label={`Minimum price in ${currency}`}
                    className="h-9 w-24 px-2.5 bg-white border border-slate-200 rounded-md font-mono tabular-nums focus:outline-none focus:border-[#0B1F33]"
                  />
                  <span className="text-slate-400">–</span>
                  <input
                    type="number"
                    min={0}
                    value={maxPriceInput}
                    onChange={(e) => setMaxPriceInput(e.target.value)}
                    placeholder={`Max ${currency}`}
                    aria-label={`Maximum price in ${currency}`}
                    className="h-9 w-24 px-2.5 bg-white border border-slate-200 rounded-md font-mono tabular-nums focus:outline-none focus:border-[#0B1F33]"
                  />
                  <label className="inline-flex items-center gap-1.5 h-9 px-3 bg-white border border-slate-200 rounded-md text-slate-700 cursor-pointer whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={sampleOnly}
                      onChange={(e) => setSampleOnly(e.target.checked)}
                      className="h-3.5 w-3.5 accent-[#0B1F33]"
                    />
                    <span>Sample Available</span>
                  </label>
                </div>
              </div>

              {/* Active Breadcrumb & Filter Summary */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <p>
                  Showing{' '}
                  <strong className="font-mono text-[#0B1F33] tabular-nums">
                    {filteredProducts.length}
                  </strong>{' '}
                  verified wholesale{' '}
                  {filteredProducts.length === 1 ? 'lot' : 'lots'}
                  {selectedCategory !== 'all' && (
                    <>
                      {' '}
                      · <strong className="text-[#0B1F33]">{selectedCategory}</strong>
                    </>
                  )}
                  {selectedSubcategory && (
                    <>
                      {' '}
                      / <strong className="text-[#9A651F]">{selectedSubcategory}</strong>
                    </>
                  )}
                  {selectedOrigin !== 'all' && (
                    <>
                      {' '}
                      · From{' '}
                      <strong className="text-[#0B1F33]">
                        {originNameById(selectedOrigin)}
                      </strong>
                    </>
                  )}
                </p>
                {(selectedCategory !== 'all' ||
                  selectedSubcategory !== '' ||
                  selectedOrigin !== 'all' ||
                  selectedDestination !== 'all' ||
                  searchQuery.trim() !== '') && (
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="font-medium text-[#9A651F] hover:text-[#0B1F33] cursor-pointer"
                  >
                    Reset All Filters
                  </button>
                )}
              </div>

              {/* Product Grid */}
              {filteredProducts.length === 0 ? (
                <div className="py-16 text-center bg-white border border-slate-200 rounded-lg mt-5 px-6">
                  <p className="text-base font-semibold text-[#0B1F33]">
                    No export lots currently published under{' '}
                    {selectedSubcategory ||
                      (selectedCategory !== 'all'
                        ? selectedCategory
                        : 'these filters')}
                  </p>
                  <p className="text-sm text-slate-500 mt-1.5 max-w-md mx-auto">
                    Reset your filter to view all live catalog items, or explore other sub-categories in the left directory.
                  </p>
                  <div className="mt-5 flex items-center justify-center gap-3">
                    {selectedSubcategory && (
                      <button
                        type="button"
                        onClick={() => setSelectedSubcategory('')}
                        className="px-4 py-2 text-xs font-semibold text-white bg-[#0B1F33] hover:bg-[#132F4C] rounded-md cursor-pointer"
                      >
                        View All {selectedCategory}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={resetAllFilters}
                      className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
                    >
                      Show All Categories
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredProducts.map((product) => {
                    const priceUsd = getProductPrice(product);
                    const isFavorite = favoriteProductIds.includes(product.id);
                    return (
                      <article
                        key={product.id}
                        className="group bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_-14px_rgba(11,31,51,0.18)]"
                      >
                        {/* 4:3 Imagery Lead */}
                        <div className="relative aspect-[4/3] w-full">
                          <button
                            type="button"
                            onClick={() => onInspectProduct(product)}
                            className="block h-full w-full text-start cursor-pointer focus-visible:outline-2 focus-visible:outline-[#B47B2B]"
                            aria-label={`Inspect ${product.title}`}
                          >
                            <ProductVisual
                              product={product}
                              className="h-full w-full"
                            />
                          </button>

                          <button
                            type="button"
                            onClick={() => onToggleFavoriteProduct(product.id)}
                            aria-label={
                              isFavorite
                                ? 'Remove from saved products'
                                : 'Save product'
                            }
                            className={`absolute top-3 end-3 h-9 w-9 rounded-md flex items-center justify-center transition-colors cursor-pointer ${
                              isFavorite
                                ? 'bg-[#0B1F33] text-[#E6C080]'
                                : 'bg-white/90 text-slate-700 hover:bg-white'
                            }`}
                          >
                            <Bookmark
                              className="h-4 w-4"
                              fill={isFavorite ? 'currentColor' : 'none'}
                            />
                          </button>
                        </div>

                        {/* Card Body — Clean Unboxed Metadata & Tabular Pricing */}
                        <div className="p-5 flex-1 flex flex-col">
                          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1.5 truncate">
                            <span className="font-medium text-slate-700 shrink-0">
                              {originNameById(product.originCountryId)}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="truncate">
                              {product.subcategory || product.category}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => onInspectProduct(product)}
                            className="text-start cursor-pointer"
                          >
                            <h3 className="text-base font-semibold text-[#0B1F33] leading-snug group-hover:text-[#9A651F] transition-colors line-clamp-2">
                              {product.title}
                            </h3>
                          </button>

                          <p className="text-xs text-slate-500 mt-1.5 truncate">
                            {product.exporterName}
                            {product.exporterVerified
                              ? ` · ${copy.verifiedExporter}`
                              : ''}
                          </p>

                          {/* Pricing Baseline */}
                          <div className="mt-4 pt-4 border-t border-slate-100 flex items-baseline justify-between gap-2">
                            <div>
                              <span className="font-mono text-lg font-semibold text-[#0B1F33] tabular-nums">
                                {formatTradePrice(priceUsd, currency)}
                              </span>
                              <span className="text-xs text-slate-500 ms-1.5">
                                / {product.unit}
                              </span>
                            </div>
                            <span className="font-mono text-xs font-medium text-[#9A651F] tabular-nums">
                              {selectedIncoterm}
                            </span>
                          </div>

                          {/* MOQ, Stock & Destinations */}
                          <div className="mt-2.5 flex items-center justify-between text-xs text-slate-600 tabular-nums">
                            <span>
                              {copy.moqLabel}:{' '}
                              <strong className="font-mono font-medium text-slate-900">
                                {product.moq.toLocaleString()}
                              </strong>
                            </span>
                            <span>
                              {copy.availableLabel}:{' '}
                              <strong className="font-mono font-medium text-slate-900">
                                {product.availableQuantity.toLocaleString()}
                              </strong>
                            </span>
                          </div>

                          <p className="mt-2 text-[11px] text-slate-500 truncate">
                            Ships to: {product.exportDestinations.join(', ')}
                          </p>

                          {/* Dual Action Row */}
                          <div className="mt-5 pt-3 border-t border-slate-100 flex items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => onRequestQuote(product)}
                              className="flex-1 px-3 py-2 text-xs font-semibold text-white bg-[#0B1F33] hover:bg-[#132F4C] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              {copy.requestQuotation}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onContactExporter(
                                  product.exporterId,
                                  product.title
                                )
                              }
                              className="px-3 py-2 text-xs font-medium text-slate-700 border border-slate-200 hover:border-slate-400 hover:text-[#0B1F33] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              {copy.contactExporter}
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>

      {/* Section 3: Trade Architecture & Institutional Proof Band */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium text-[#9A651F] mb-2">
                Trade Assurance &amp; Customs Readiness
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#0B1F33]">
                Built for real container workflows, not retail checkouts.
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 mt-3">
                Every exporter registration is audited by country of origin, business license, and export capacity before listings reach Gulf procurement desks. Importers compare itemized FOB, CIF, and EXW quotations side by side with standardized commercial documentation.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('trade-hub')}
                  className="px-4 py-2.5 text-xs font-semibold text-white bg-[#0B1F33] hover:bg-[#132F4C] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open International Trade Hub
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('exporters')}
                  className="px-4 py-2.5 text-xs font-medium text-slate-800 border border-slate-300 hover:border-[#0B1F33] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Browse Verified Exporters
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-7">
              <div className="border-t border-slate-200 pt-4">
                <p className="text-sm font-semibold text-[#0B1F33]">
                  01. Role-Enforced Regional Onboarding
                </p>
                <p className="text-xs leading-relaxed text-slate-600 mt-1.5">
                  Exporters register exclusively from Pakistan, India, China, Nepal, and Bangladesh; Gulf importers register across Qatar, UAE, Saudi Arabia, Kuwait, Bahrain, and Oman—expandable via Admin country controls.
                </p>
              </div>
              <div className="border-t border-slate-200 pt-4">
                <p className="text-sm font-semibold text-[#0B1F33]">
                  02. Bulk Pricing &amp; Sample Workflows
                </p>
                <p className="text-xs leading-relaxed text-slate-600 mt-1.5">
                  Inspect tiered container discounts, request paid physical evaluation samples, and issue structured RFQs with destination port and Incoterm terms.
                </p>
              </div>
              <div className="border-t border-slate-200 pt-4">
                <p className="text-sm font-semibold text-[#0B1F33]">
                  03. Full Export Document Vault
                </p>
                <p className="text-xs leading-relaxed text-slate-600 mt-1.5">
                  Commercial Invoices, Packing Lists, Chamber Certificates of Origin, Bills of Lading, and Air Waybills organized per order for GCC customs clearance.
                </p>
              </div>
              <div className="border-t border-slate-200 pt-4">
                <p className="text-sm font-semibold text-[#0B1F33]">
                  04. Dedicated Role Dashboards
                </p>
                <p className="text-xs leading-relaxed text-slate-600 mt-1.5">
                  Purpose-built workspaces for Gulf wholesale buyers, Asian manufacturing exporters, and platform administrators managing inventory, approvals, and commissions.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Simple 3-Step How It Works & Doha Direct Trade Desk */}
      <section className="border-t border-slate-200 bg-[#F8FAFC]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
            <div>
              <p className="text-xs font-medium text-[#9A651F]">
                How Ameerah Global Trading Works
              </p>
              <h2 className="font-display text-2xl font-semibold text-[#0B1F33] mt-0.5">
                Three clear steps from Asian factory to Gulf port.
              </h2>
            </div>
            <p className="text-xs text-slate-600 max-w-md">
              Registered in Doha, State of Qatar — designed so wholesale buyers and exporters can inspect, quote, and verify documents without friction.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-7">
            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <p className="font-mono text-xs font-semibold text-[#9A651F]">
                STEP 01
              </p>
              <h3 className="text-sm font-semibold text-[#0B1F33] mt-1.5">
                Browse Verified Factories &amp; Live Local Prices
              </h3>
              <p className="text-xs leading-relaxed text-slate-600 mt-1.5">
                Filter 21 categories across Pakistan, India, China, Nepal, and Bangladesh with automatic IP-based currency conversion (defaulting to Qatar / QAR).
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <p className="font-mono text-xs font-semibold text-[#9A651F]">
                STEP 02
              </p>
              <h3 className="text-sm font-semibold text-[#0B1F33] mt-1.5">
                Request Samples &amp; Compare FOB / CIF Quotes
              </h3>
              <p className="text-xs leading-relaxed text-slate-600 mt-1.5">
                Submit a bulk RFQ for your Gulf destination port, order quality samples, and compare multiple exporter offers side by side inside your buyer panel.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <p className="font-mono text-xs font-semibold text-[#9A651F]">
                STEP 03
              </p>
              <h3 className="text-sm font-semibold text-[#0B1F33] mt-1.5">
                Confirm Order &amp; Verify Export Documents
              </h3>
              <p className="text-xs leading-relaxed text-slate-600 mt-1.5">
                Track Commercial Invoices, Packing Lists, Certificates of Origin, and Bills of Lading with our Doha compliance desk and GCC customs partners.
              </p>
            </div>
          </div>

          {/* Direct Doha Trade Desk Bar */}
          <div className="bg-[#0B1F33] text-white rounded-lg p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-medium text-[#E6C080]">
                Doha Trade Desk · Ameerah Global Trading W.L.L., State of Qatar
              </p>
              <p className="text-sm sm:text-base font-semibold mt-1">
                Need help matching a verified supplier or testing the Buyer, Exporter, and Admin panels?
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('workspaces')}
                className="px-4 py-2.5 text-xs font-semibold bg-white text-[#0B1F33] hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                Open Trade Dashboards
              </button>
              <button
                type="button"
                onClick={() => onOpenRegistration('importer')}
                className="px-4 py-2.5 text-xs font-semibold border border-white/30 text-white hover:bg-white/10 rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                Register Gulf Buyer
              </button>
              <button
                type="button"
                onClick={() => onOpenRegistration('exporter')}
                className="px-4 py-2.5 text-xs font-semibold border border-[#E6C080]/60 text-[#E6C080] hover:bg-white/10 rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                Register Asian Exporter
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
