import { FormEvent, useState } from 'react';
import {
  Building2,
  Check,
  FileText,
  FlaskConical,
  Heart,
  MessageSquare,
  Printer,
  Send,
  ShoppingBag,
  Star,
  UserCheck,
  X,
} from 'lucide-react';
import { formatTradePrice } from '../data/marketplaceData';
import {
  AuthSession,
  CountryConfig,
  CurrencyCode,
  ExporterProfile,
  MessageThread,
  ReviewOrComplaint,
  RfqItem,
  RfqQuoteOption,
  SampleRequestItem,
  TradeOrderRecord,
  WholesaleProduct,
} from '../types/marketplace';

interface ImporterWorkspaceProps {
  currency: CurrencyCode;
  countries: CountryConfig[];
  products: WholesaleProduct[];
  exporters: ExporterProfile[];
  rfqs: RfqItem[];
  orders: TradeOrderRecord[];
  samples: SampleRequestItem[];
  messageThreads: MessageThread[];
  favoriteProductIds: string[];
  favoriteExporterIds: string[];
  authSession: AuthSession | null;
  onAcceptQuote: (rfq: RfqItem, quote: RfqQuoteOption) => void;
  onRequestSample: (sample: SampleRequestItem) => void;
  onSendMessage: (threadId: string, text: string, senderName: string) => void;
  onToggleFavoriteProduct: (id: string) => void;
  onToggleFavoriteExporter: (id: string) => void;
  onAddReviewOrComplaint: (entry: ReviewOrComplaint) => void;
  onInspectProduct: (product: WholesaleProduct) => void;
  onRequestQuote: (product: WholesaleProduct) => void;
  onOpenRegistration: (role: 'exporter' | 'importer') => void;
}

type ImporterTab =
  | 'rfqs'
  | 'orders'
  | 'samples'
  | 'messages'
  | 'saved'
  | 'reviews-profile';

const ORDER_MILESTONES: TradeOrderRecord['status'][] = [
  'Confirmed',
  'Export Docs Ready',
  'In Transit',
  'Customs Clearance',
  'Delivered',
];

export function ImporterWorkspace({
  currency,
  countries,
  products,
  exporters,
  rfqs,
  orders,
  samples,
  messageThreads,
  favoriteProductIds,
  favoriteExporterIds,
  authSession,
  onAcceptQuote,
  onRequestSample,
  onSendMessage,
  onToggleFavoriteProduct,
  onToggleFavoriteExporter,
  onAddReviewOrComplaint,
  onInspectProduct,
  onRequestQuote,
  onOpenRegistration,
}: ImporterWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<ImporterTab>('rfqs');
  const [comparingRfqId, setComparingRfqId] = useState<string | null>(
    rfqs[0]?.id ?? null
  );
  const [orderPlacedBanner, setOrderPlacedBanner] = useState('');
  const [docPreviewOrder, setDocPreviewOrder] =
    useState<TradeOrderRecord | null>(null);

  // Sample Request Form
  const sampleProducts = products.filter(
    (p) => p.approvalStatus === 'Approved' && p.sampleAvailable
  );
  const [selectedSampleProdId, setSelectedSampleProdId] = useState(
    sampleProducts[0]?.id ?? ''
  );
  const [sampleBuyerCountry, setSampleBuyerCountry] = useState(
    authSession?.country || 'Qatar'
  );
  const [sampleConfirmMsg, setSampleConfirmMsg] = useState('');

  // Messages
  const [activeThreadId, setActiveThreadId] = useState(
    messageThreads[0]?.id ?? ''
  );
  const [replyText, setReplyText] = useState('');

  // Review / Complaint Form
  const [feedbackType, setFeedbackType] = useState<
    'Supplier Review' | 'Trade Complaint'
  >('Supplier Review');
  const [feedbackExporter, setFeedbackExporter] = useState(
    exporters[0]?.companyName ?? ''
  );
  const [feedbackOrderRef, setFeedbackOrderRef] = useState(orders[0]?.id ?? '');
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackSummary, setFeedbackSummary] = useState('');
  const [feedbackNotice, setFeedbackNotice] = useState('');

  // Buyer Company Profile
  const importingCountries = countries.filter(
    (c) => c.role === 'importing' && c.active
  );
  const [profileCompany, setProfileCompany] = useState(
    authSession?.companyName || 'Doha Provisions Wholesale W.L.L.'
  );
  const [profileBuyerType, setProfileBuyerType] = useState(
    'Importer / Wholesaler'
  );
  const [profileCountry, setProfileCountry] = useState(
    authSession?.country || 'Qatar'
  );
  const [profileCity, setProfileCity] = useState('Doha');
  const [profileCrNumber, setProfileCrNumber] = useState('QA-CR-109482');
  const [profilePort, setProfilePort] = useState('Hamad Port (Doha)');
  const [profileSaved, setProfileSaved] = useState(false);

  const selectedCountryObj = importingCountries.find(
    (c) => c.name === profileCountry
  );

  const comparingRfq = rfqs.find((r) => r.id === comparingRfqId) ?? null;
  const activeThread =
    messageThreads.find((t) => t.id === activeThreadId) ?? messageThreads[0];

  const handlePlaceOrderFromQuote = (rfq: RfqItem, quote: RfqQuoteOption) => {
    onAcceptQuote(rfq, quote);
    setOrderPlacedBanner(
      `Order created with ${quote.exporterName} for ${rfq.quantity} ${rfq.unit} (${quote.incoterm}). View it in Orders & Proforma Docs.`
    );
    setTimeout(() => setOrderPlacedBanner(''), 5000);
  };

  const handleSampleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const prod = sampleProducts.find((p) => p.id === selectedSampleProdId);
    if (!prod) return;
    const item: SampleRequestItem = {
      id: `SMP-2026-${Math.floor(310 + Math.random() * 680)}`,
      productTitle: prod.title,
      buyerCompany: profileCompany,
      buyerCountry: sampleBuyerCountry,
      exporterName: prod.exporterName,
      samplePriceUsd: prod.samplePriceUsd,
      status: 'Requested',
      requestedDate: new Date().toISOString().slice(0, 10),
    };
    onRequestSample(item);
    setSampleConfirmMsg(`Sample request ${item.id} sent to ${prod.exporterName}.`);
    setTimeout(() => setSampleConfirmMsg(''), 4000);
  };

  const handleReplySubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!activeThread || !replyText.trim()) return;
    onSendMessage(
      activeThread.id,
      replyText.trim(),
      authSession?.name || profileCompany
    );
    setReplyText('');
  };

  const handleFeedbackSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!feedbackSummary.trim()) return;
    onAddReviewOrComplaint({
      id: `${feedbackType === 'Supplier Review' ? 'rev' : 'cmp'}-${Date.now()}`,
      type: feedbackType,
      authorCompany: profileCompany,
      authorCountry: profileCountry,
      targetExporter: feedbackExporter,
      orderRef: feedbackOrderRef || undefined,
      rating: feedbackType === 'Supplier Review' ? feedbackRating : undefined,
      summary: feedbackSummary.trim(),
      status:
        feedbackType === 'Supplier Review'
          ? 'Pending Moderation'
          : 'Open Dispute',
      date: new Date().toISOString().slice(0, 10),
    });
    setFeedbackSummary('');
    setFeedbackNotice(
      feedbackType === 'Supplier Review'
        ? 'Supplier review submitted to Ameerah Global Trading moderation queue.'
        : 'Trade complaint logged with Doha Admin Dispute Desk.'
    );
    setTimeout(() => setFeedbackNotice(''), 4500);
  };

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 3000);
  };

  const navItems: {
    id: ImporterTab;
    label: string;
    count?: number;
    icon: typeof FileText;
  }[] = [
    { id: 'rfqs', label: 'RFQs & Quote Compare', count: rfqs.length, icon: FileText },
    { id: 'orders', label: 'Orders & Export Docs', count: orders.length, icon: ShoppingBag },
    { id: 'samples', label: 'Sample Requests', count: samples.length, icon: FlaskConical },
    { id: 'messages', label: 'Supplier Messages', count: messageThreads.length, icon: MessageSquare },
    {
      id: 'saved',
      label: 'Saved Shortlist',
      count: favoriteProductIds.length + favoriteExporterIds.length,
      icon: Heart,
    },
    { id: 'reviews-profile', label: 'Reviews & Buyer Profile', icon: UserCheck },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Sidebar */}
      <aside className="lg:col-span-3 bg-white border border-slate-200 rounded-lg p-4 space-y-1">
        <div className="px-3 pt-1 pb-3 border-b border-slate-100 mb-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9A651F]">
            Gulf Importer Panel
          </p>
          <p className="text-xs font-semibold text-[#0B1F33] mt-1 truncate">
            {profileCompany}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {profileCountry} · {profilePort}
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
              onClick={() => setActiveTab('rfqs')}
              className="w-full flex items-center justify-between text-start text-slate-700 hover:text-[#0B1F33] cursor-pointer"
            >
              <span>1. Compare Exporter Quotes</span>
              <span className="font-mono text-[#15803D]">
                {rfqs.some((r) => (r.quotes?.length ?? 0) > 0) ? 'Ready' : 'Open'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className="w-full flex items-center justify-between text-start text-slate-700 hover:text-[#0B1F33] cursor-pointer"
            >
              <span>2. View Proforma &amp; Docs</span>
              <span className="font-mono text-[#15803D]">{orders.length}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('samples')}
              className="w-full flex items-center justify-between text-start text-slate-700 hover:text-[#0B1F33] cursor-pointer"
            >
              <span>3. Request Quality Sample</span>
              <span className="font-mono text-[#9A651F]">{samples.length}</span>
            </button>
          </div>
          <button
            type="button"
            onClick={() => onOpenRegistration('importer')}
            className="pt-1 block text-xs font-semibold text-[#9A651F] hover:text-[#0B1F33] underline underline-offset-4 cursor-pointer"
          >
            Register Another Gulf Entity
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:col-span-9 bg-white border border-slate-200 rounded-lg p-6 min-h-[580px]">
        {/* TAB 1: RFQs & SIDE-BY-SIDE QUOTATION COMPARISON */}
        {activeTab === 'rfqs' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <p className="text-xs text-slate-500">
                  Gulf Buyer Desk / Quotation Comparison &amp; Order Placement
                </p>
                <h2 className="text-lg font-semibold text-[#0B1F33] mt-0.5">
                  Bulk RFQs &amp; Side-by-Side Exporter Quotes ({rfqs.length})
                </h2>
              </div>
              <span className="text-xs text-slate-500 font-mono tabular-nums">
                Currency: {currency}
              </span>
            </div>

            {orderPlacedBanner && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-md text-xs font-medium text-[#15803D] flex items-center justify-between gap-3">
                <span className="flex items-center gap-2">
                  <Check className="h-4 w-4 shrink-0" />
                  {orderPlacedBanner}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  className="underline font-semibold whitespace-nowrap cursor-pointer"
                >
                  Open Orders
                </button>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-start border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2.5 pe-4 text-start font-medium">RFQ Ref</th>
                    <th className="py-2.5 pe-4 text-start font-medium">Product &amp; Destination</th>
                    <th className="py-2.5 pe-4 text-end font-medium">Qty / Term</th>
                    <th className="py-2.5 pe-4 text-end font-medium">Quotes</th>
                    <th className="py-2.5 pe-4 text-end font-medium">Stage</th>
                    <th className="py-2.5 text-end font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rfqs.map((rfq) => {
                    const quoteCount = rfq.quotes?.length ?? 0;
                    const isSelected = comparingRfqId === rfq.id;
                    return (
                      <tr
                        key={rfq.id}
                        className={isSelected ? 'bg-slate-50' : 'hover:bg-slate-50/70'}
                      >
                        <td className="py-3.5 pe-4 font-mono text-slate-700 whitespace-nowrap tabular-nums">
                          {rfq.id}
                        </td>
                        <td className="py-3.5 pe-4">
                          <p className="font-semibold text-[#0B1F33]">{rfq.productTitle}</p>
                          <p className="text-slate-500 mt-0.5">
                            {rfq.destinationPort} · {rfq.originCountry}
                            {rfq.sampleRequested ? ' · Sample Requested' : ''}
                          </p>
                        </td>
                        <td className="py-3.5 pe-4 text-end font-mono tabular-nums whitespace-nowrap">
                          {rfq.quantity.toLocaleString()} {rfq.unit} · {rfq.incoterm}
                        </td>
                        <td className="py-3.5 pe-4 text-end font-mono tabular-nums whitespace-nowrap">
                          {quoteCount > 0
                            ? `${quoteCount} offers`
                            : rfq.quotedPriceUsd
                            ? formatTradePrice(rfq.quotedPriceUsd, currency)
                            : 'Awaiting'}
                        </td>
                        <td className="py-3.5 pe-4 text-end whitespace-nowrap">
                          <span
                            className={`font-medium ${
                              rfq.status === 'Order Placed' || rfq.status === 'Quoted'
                                ? 'text-[#15803D]'
                                : rfq.status === 'Negotiation'
                                ? 'text-[#B45309]'
                                : 'text-slate-600'
                            }`}
                          >
                            {rfq.status}
                          </span>
                        </td>
                        <td className="py-3.5 text-end whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setComparingRfqId(rfq.id)}
                            className={`px-2.5 py-1.5 rounded text-xs font-semibold cursor-pointer ${
                              isSelected
                                ? 'bg-[#0B1F33] text-white'
                                : 'border border-slate-300 text-[#0B1F33] hover:border-[#0B1F33]'
                            }`}
                          >
                            {isSelected ? 'Comparing' : 'Compare Quotes'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Side-by-Side Quotation Comparison Matrix */}
            {comparingRfq && (
              <div className="pt-5 border-t border-slate-200 space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9A651F]">
                      Side-by-Side Quotation Matrix · {comparingRfq.id}
                    </p>
                    <h3 className="text-sm font-semibold text-[#0B1F33] mt-0.5">
                      {comparingRfq.productTitle} — {comparingRfq.quantity.toLocaleString()}{' '}
                      {comparingRfq.unit} to {comparingRfq.destinationPort}
                    </h3>
                  </div>
                  {comparingRfq.targetPriceUsd && (
                    <span className="text-xs text-slate-600 font-mono tabular-nums">
                      Target: {formatTradePrice(comparingRfq.targetPriceUsd, currency)} /{' '}
                      {comparingRfq.unit}
                    </span>
                  )}
                </div>

                {!comparingRfq.quotes || comparingRfq.quotes.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4 bg-slate-50 border border-slate-200 rounded-md px-4">
                    No exporter offers received yet for {comparingRfq.id}. Switch to the Asian Exporter panel to submit a live quote and see it appear here immediately.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {comparingRfq.quotes.map((quote) => {
                      const estTotal = quote.unitPriceUsd * comparingRfq.quantity;
                      return (
                        <div
                          key={quote.id}
                          className="border border-slate-200 rounded-lg p-4 flex flex-col justify-between gap-4 bg-[#F8FAFC]"
                        >
                          <div className="space-y-2.5 text-xs">
                            <div>
                              <p className="font-semibold text-[#0B1F33] text-sm">
                                {quote.exporterName}
                              </p>
                              <p className="text-slate-500">
                                Origin: {quote.originCountry} · {quote.incoterm}
                              </p>
                            </div>

                            <div className="pt-2 border-t border-slate-200">
                              <p className="text-[11px] text-slate-500">Quoted Unit Price</p>
                              <p className="font-mono text-lg font-semibold text-[#0B1F33] tabular-nums">
                                {formatTradePrice(quote.unitPriceUsd, currency)}
                              </p>
                              <p className="font-mono text-[11px] text-slate-600 tabular-nums mt-0.5">
                                Est. Total: {formatTradePrice(estTotal, currency)}
                              </p>
                            </div>

                            <div className="space-y-1 text-[11px] text-slate-600 pt-2 border-t border-slate-200">
                              <p>
                                Lead Time: <strong className="text-slate-900">{quote.leadTimeDays}</strong>
                              </p>
                              <p>
                                Sample Fee:{' '}
                                <strong className="font-mono text-slate-900 tabular-nums">
                                  {formatTradePrice(quote.samplePriceUsd, currency)}
                                </strong>
                              </p>
                              <p className="text-slate-500 pt-1 leading-relaxed">{quote.notes}</p>
                            </div>
                          </div>

                          <button
                            type="button"
                            disabled={comparingRfq.status === 'Order Placed'}
                            onClick={() => handlePlaceOrderFromQuote(comparingRfq, quote)}
                            className={`w-full py-2 px-3 rounded-md text-xs font-semibold transition-colors ${
                              comparingRfq.status === 'Order Placed'
                                ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                                : 'bg-[#0B1F33] text-white hover:bg-[#132F4C] cursor-pointer'
                            }`}
                          >
                            {comparingRfq.status === 'Order Placed'
                              ? 'Bulk Order Placed'
                              : 'Accept Quote & Place Bulk Order'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ORDERS, MILESTONES & PROFORMA / EXPORT DOCUMENTS */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div className="pb-4 border-b border-slate-200">
              <p className="text-xs text-slate-500">
                Gulf Buyer Desk / Bulk Orders &amp; Customs Clearance Files
              </p>
              <h2 className="text-lg font-semibold text-[#0B1F33] mt-0.5">
                Recorded Wholesale Orders ({orders.length})
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Tracks recorded trade milestones, assigned freight forwarders, and verified export document uploads.
              </p>
            </div>

            <div className="divide-y divide-slate-200">
              {orders.map((order) => {
                const currentIdx = ORDER_MILESTONES.indexOf(order.status);
                return (
                  <div key={order.id} className="py-5 space-y-3.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <span className="font-mono text-xs text-slate-500 me-2 tabular-nums">
                          {order.id}
                        </span>
                        <span className="text-sm font-semibold text-[#0B1F33]">
                          {order.productTitle}
                        </span>
                      </div>
                      <span className="font-mono text-sm font-semibold text-[#0B1F33] tabular-nums">
                        {formatTradePrice(order.totalUsd, currency)} ({order.incoterm})
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                      <span>{order.exporterName}</span>
                      <span>·</span>
                      <span>{order.corridor}</span>
                      <span>·</span>
                      <span>{order.quantityLabel}</span>
                      <span>·</span>
                      <span>{order.freightMode}</span>
                      {order.forwarderName && (
                        <>
                          <span>·</span>
                          <span className="text-slate-700">Forwarder: {order.forwarderName}</span>
                        </>
                      )}
                    </div>

                    {/* Milestone Progress Strip */}
                    <div className="grid grid-cols-5 gap-1.5 pt-1">
                      {ORDER_MILESTONES.map((step, idx) => {
                        const reached = idx <= currentIdx;
                        return (
                          <div key={step} className="space-y-1">
                            <div
                              className={`h-1.5 rounded-full ${
                                reached ? 'bg-[#0B1F33]' : 'bg-slate-200'
                              }`}
                            />
                            <p
                              className={`text-[10px] leading-tight ${
                                idx === currentIdx
                                  ? 'font-semibold text-[#9A651F]'
                                  : reached
                                  ? 'text-slate-700'
                                  : 'text-slate-400'
                              }`}
                            >
                              {step}
                            </p>
                          </div>
                        );
                      })}
                    </div>

                    {/* Export Document Status + Viewer CTA */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-[11px] text-slate-600">
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                        <span>
                          Invoice:{' '}
                          <strong className={order.documents.commercialInvoice ? 'text-[#15803D]' : 'text-slate-400'}>
                            {order.documents.commercialInvoice ? 'Ready' : 'Pending'}
                          </strong>
                        </span>
                        <span>
                          Packing List:{' '}
                          <strong className={order.documents.packingList ? 'text-[#15803D]' : 'text-slate-400'}>
                            {order.documents.packingList ? 'Ready' : 'Pending'}
                          </strong>
                        </span>
                        <span>
                          COO:{' '}
                          <strong className={order.documents.certificateOfOrigin ? 'text-[#15803D]' : 'text-[#B45309]'}>
                            {order.documents.certificateOfOrigin ? 'Attested' : 'Awaiting'}
                          </strong>
                        </span>
                        <span>
                          {order.documents.transportDoc}:{' '}
                          <strong className={order.documents.transportDocUploaded ? 'text-[#15803D]' : 'text-slate-400'}>
                            {order.documents.transportDocUploaded ? 'Issued' : 'Pending'}
                          </strong>
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setDocPreviewOrder(order)}
                        className="px-3 py-1.5 text-xs font-semibold text-[#0B1F33] border border-slate-300 hover:border-[#0B1F33] rounded-md cursor-pointer"
                      >
                        View Proforma &amp; Docs
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: SAMPLE REQUESTS */}
        {activeTab === 'samples' && (
          <div className="space-y-6">
            <div className="pb-4 border-b border-slate-200">
              <p className="text-xs text-slate-500">
                Gulf Buyer Desk / Pre-Order Quality Inspection
              </p>
              <h2 className="text-lg font-semibold text-[#0B1F33] mt-0.5">
                Product Sample Requests ({samples.length})
              </h2>
            </div>

            {sampleConfirmMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-md text-xs font-medium text-[#15803D] flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0" />
                <span>{sampleConfirmMsg}</span>
              </div>
            )}

            <form
              onSubmit={handleSampleSubmit}
              className="p-4 bg-[#F8FAFC] border border-slate-200 rounded-lg grid grid-cols-1 md:grid-cols-12 gap-3 items-end text-xs"
            >
              <div className="md:col-span-6">
                <label className="block font-medium text-slate-700 mb-1">
                  Select Sample-Eligible Wholesale Product
                </label>
                <select
                  value={selectedSampleProdId}
                  onChange={(e) => setSelectedSampleProdId(e.target.value)}
                  className="w-full h-9 px-3 bg-white border border-slate-300 rounded-md"
                >
                  {sampleProducts.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({formatTradePrice(p.samplePriceUsd, currency)})
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-3">
                <label className="block font-medium text-slate-700 mb-1">
                  Gulf Delivery Country
                </label>
                <select
                  value={sampleBuyerCountry}
                  onChange={(e) => setSampleBuyerCountry(e.target.value)}
                  className="w-full h-9 px-3 bg-white border border-slate-300 rounded-md"
                >
                  {importingCountries.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-3">
                <button
                  type="submit"
                  className="w-full h-9 px-3 bg-[#0B1F33] hover:bg-[#132F4C] text-white font-semibold rounded-md cursor-pointer"
                >
                  Request Sample
                </button>
              </div>
            </form>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-start border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2.5 pe-4 text-start font-medium">Sample ID</th>
                    <th className="py-2.5 pe-4 text-start font-medium">Product &amp; Exporter</th>
                    <th className="py-2.5 pe-4 text-end font-medium">Sample Fee</th>
                    <th className="py-2.5 pe-4 text-start font-medium">Courier Ref</th>
                    <th className="py-2.5 text-end font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {samples.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50/70">
                      <td className="py-3 pe-4 font-mono text-slate-700 tabular-nums whitespace-nowrap">
                        {s.id}
                      </td>
                      <td className="py-3 pe-4">
                        <p className="font-semibold text-[#0B1F33]">{s.productTitle}</p>
                        <p className="text-slate-500 mt-0.5">
                          {s.exporterName} · To {s.buyerCountry} · {s.requestedDate}
                        </p>
                      </td>
                      <td className="py-3 pe-4 text-end font-mono font-semibold text-[#0B1F33] tabular-nums whitespace-nowrap">
                        {formatTradePrice(s.samplePriceUsd, currency)}
                      </td>
                      <td className="py-3 pe-4 font-mono text-slate-600 tabular-nums whitespace-nowrap">
                        {s.courierRef || 'Pending dispatch'}
                      </td>
                      <td className="py-3 text-end whitespace-nowrap">
                        <span
                          className={`font-medium ${
                            s.status === 'Dispatched' || s.status === 'Delivered' || s.status === 'Approved'
                              ? 'text-[#15803D]'
                              : s.status === 'Declined'
                              ? 'text-[#B91C1C]'
                              : 'text-[#B45309]'
                          }`}
                        >
                          {s.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: BUYER-EXPORTER MESSAGE INBOX */}
        {activeTab === 'messages' && (
          <div className="space-y-4">
            <div className="pb-4 border-b border-slate-200">
              <p className="text-xs text-slate-500">
                Gulf Buyer Desk / Direct Trade Correspondence
              </p>
              <h2 className="text-lg font-semibold text-[#0B1F33] mt-0.5">
                Exporter Message Inbox ({messageThreads.length})
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 min-h-[420px]">
              <div className="md:col-span-5 border border-slate-200 rounded-md divide-y divide-slate-100 overflow-hidden">
                {messageThreads.map((t) => {
                  const active = activeThread?.id === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setActiveThreadId(t.id)}
                      className={`w-full p-3.5 text-start transition-colors cursor-pointer ${
                        active ? 'bg-[#0B1F33] text-white' : 'bg-white hover:bg-slate-50'
                      }`}
                    >
                      <p className={`text-xs font-semibold truncate ${active ? 'text-white' : 'text-[#0B1F33]'}`}>
                        {t.exporterName}
                      </p>
                      <p className={`text-[11px] truncate mt-0.5 ${active ? 'text-slate-200' : 'text-slate-600'}`}>
                        {t.subject}
                      </p>
                      <p className={`text-[10px] mt-1 ${active ? 'text-[#E6C080]' : 'text-slate-400'}`}>
                        {t.corridor} · {t.messages.length} messages
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="md:col-span-7 border border-slate-200 rounded-md flex flex-col justify-between bg-[#F8FAFC]">
                {activeThread ? (
                  <>
                    <div className="p-3.5 bg-white border-b border-slate-200">
                      <p className="text-xs font-semibold text-[#0B1F33]">
                        {activeThread.subject}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {activeThread.exporterName} · {activeThread.corridor}
                      </p>
                    </div>

                    <div className="p-4 space-y-3 flex-1 overflow-y-auto max-h-[300px]">
                      {activeThread.messages.map((m) => (
                        <div
                          key={m.id}
                          className={`p-3 rounded-md text-xs max-w-[90%] ${
                            m.senderRole === 'importer'
                              ? 'ms-auto bg-[#0B1F33] text-white'
                              : 'bg-white border border-slate-200 text-slate-800'
                          }`}
                        >
                          <p
                            className={`text-[10px] font-medium mb-1 ${
                              m.senderRole === 'importer'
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
                        placeholder="Write message to exporter regarding specs, LC, or shipment..."
                        className="flex-1 h-9 px-3 text-xs border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1F33]"
                      />
                      <button
                        type="submit"
                        className="h-9 px-3.5 bg-[#0B1F33] hover:bg-[#132F4C] text-white text-xs font-semibold rounded-md inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Send className="h-3.5 w-3.5" />
                        Send
                      </button>
                    </form>
                  </>
                ) : (
                  <p className="p-6 text-xs text-slate-500">Select a conversation thread.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: SAVED PRODUCTS & EXPORTERS */}
        {activeTab === 'saved' && (
          <div className="space-y-6">
            <div className="pb-4 border-b border-slate-200">
              <p className="text-xs text-slate-500">
                Gulf Buyer Desk / Procurement Shortlist
              </p>
              <h2 className="text-lg font-semibold text-[#0B1F33] mt-0.5">
                Saved Wholesale Lots ({favoriteProductIds.length}) &amp; Verified Exporters ({favoriteExporterIds.length})
              </h2>
            </div>

            {favoriteProductIds.length === 0 && favoriteExporterIds.length === 0 ? (
              <p className="text-xs text-slate-500 py-8">
                Bookmark any product card in the Marketplace or manufacturer in the Exporters directory to build your procurement shortlist here.
              </p>
            ) : (
              <div className="space-y-6">
                {favoriteProductIds.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold text-slate-700 mb-2">
                      Saved Wholesale Lots
                    </h3>
                    <ul className="divide-y divide-slate-100 border-y border-slate-100 text-xs">
                      {products
                        .filter((p) => favoriteProductIds.includes(p.id))
                        .map((p) => (
                          <li
                            key={p.id}
                            className="py-3 flex flex-wrap items-center justify-between gap-4"
                          >
                            <div>
                              <p className="font-semibold text-[#0B1F33]">{p.title}</p>
                              <p className="text-slate-500 mt-0.5">
                                {p.exporterName} · {p.category} · MOQ {p.moq} {p.unit}
                              </p>
                            </div>
                            <div className="flex items-center gap-2.5">
                              <span className="font-mono font-semibold text-[#0B1F33] tabular-nums">
                                {formatTradePrice(p.fobPriceUsd, currency)} FOB
                              </span>
                              <button
                                type="button"
                                onClick={() => onInspectProduct(p)}
                                className="px-2.5 py-1 border border-slate-300 hover:border-[#0B1F33] rounded text-[#0B1F33] font-medium cursor-pointer"
                              >
                                Inspect
                              </button>
                              <button
                                type="button"
                                onClick={() => onRequestQuote(p)}
                                className="px-2.5 py-1 bg-[#0B1F33] text-white rounded font-semibold cursor-pointer"
                              >
                                Quote
                              </button>
                              <button
                                type="button"
                                onClick={() => onToggleFavoriteProduct(p.id)}
                                className="text-slate-400 hover:text-[#B91C1C] cursor-pointer"
                                aria-label="Remove product"
                              >
                                Remove
                              </button>
                            </div>
                          </li>
                        ))}
                    </ul>
                  </div>
                )}

                {favoriteExporterIds.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold text-slate-700 mb-2">
                      Saved Verified Exporters
                    </h3>
                    <ul className="divide-y divide-slate-100 border-y border-slate-100 text-xs">
                      {exporters
                        .filter((e) => favoriteExporterIds.includes(e.id))
                        .map((e) => (
                          <li
                            key={e.id}
                            className="py-3 flex flex-wrap items-center justify-between gap-4"
                          >
                            <div className="flex items-center gap-2.5">
                              <Building2 className="h-4 w-4 text-[#9A651F] shrink-0" />
                              <div>
                                <p className="font-semibold text-[#0B1F33]">{e.companyName}</p>
                                <p className="text-slate-500">
                                  {e.city} · {e.categories.join(', ')}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="font-mono text-slate-600 tabular-nums">
                                {e.exportLicenseNo}
                              </span>
                              <button
                                type="button"
                                onClick={() => onToggleFavoriteExporter(e.id)}
                                className="text-slate-400 hover:text-[#B91C1C] cursor-pointer"
                              >
                                Remove
                              </button>
                            </div>
                          </li>
                        ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 6: SUPPLIER REVIEWS, COMPLAINTS & BUYER PROFILE */}
        {activeTab === 'reviews-profile' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Review or Complaint Form */}
            <form onSubmit={handleFeedbackSubmit} className="space-y-4 text-xs">
              <div className="pb-3 border-b border-slate-200">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9A651F]">
                  Supplier Rating &amp; Dispute Desk
                </p>
                <h2 className="text-base font-semibold text-[#0B1F33] mt-0.5">
                  Review Supplier or Log Trade Complaint
                </h2>
              </div>

              {feedbackNotice && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-md text-[#15803D] font-medium flex items-center gap-2">
                  <Check className="h-4 w-4 shrink-0" />
                  <span>{feedbackNotice}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                {(['Supplier Review', 'Trade Complaint'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setFeedbackType(t)}
                    className={`py-2 px-3 rounded-md font-semibold border cursor-pointer ${
                      feedbackType === t
                        ? 'bg-[#0B1F33] text-white border-[#0B1F33]'
                        : 'bg-white text-slate-700 border-slate-300'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Exporter / Manufacturer
                </label>
                <select
                  value={feedbackExporter}
                  onChange={(e) => setFeedbackExporter(e.target.value)}
                  className="w-full h-9 px-3 bg-white border border-slate-300 rounded-md"
                >
                  {exporters.map((ex) => (
                    <option key={ex.id} value={ex.companyName}>
                      {ex.companyName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Order Ref (Optional)
                  </label>
                  <input
                    type="text"
                    value={feedbackOrderRef}
                    onChange={(e) => setFeedbackOrderRef(e.target.value)}
                    placeholder="ORD-2026-..."
                    className="w-full h-9 px-3 border border-slate-300 rounded-md font-mono"
                  />
                </div>
                {feedbackType === 'Supplier Review' && (
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Rating (1–5 Stars)
                    </label>
                    <div className="flex items-center gap-1 h-9">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setFeedbackRating(n)}
                          className="p-1 cursor-pointer"
                          aria-label={`${n} stars`}
                        >
                          <Star
                            className={`h-4 w-4 ${
                              n <= feedbackRating
                                ? 'fill-[#B47B2B] text-[#B47B2B]'
                                : 'text-slate-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  {feedbackType === 'Supplier Review'
                    ? 'Quality, Packaging & Delivery Feedback'
                    : 'Describe Issue (Docs, Delay, Spec Variance)'}
                </label>
                <textarea
                  rows={4}
                  required
                  value={feedbackSummary}
                  onChange={(e) => setFeedbackSummary(e.target.value)}
                  placeholder="Share verifiable order details for Doha Admin review..."
                  className="w-full p-3 border border-slate-300 rounded-md focus:outline-none focus:border-[#0B1F33]"
                />
              </div>

              <button
                type="submit"
                className="px-4 py-2.5 bg-[#0B1F33] hover:bg-[#132F4C] text-white font-semibold rounded-md cursor-pointer"
              >
                {feedbackType === 'Supplier Review'
                  ? 'Submit Verified Review'
                  : 'Submit Complaint to Admin'}
              </button>
            </form>

            {/* Buyer Company Profile Editor */}
            <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
              <div className="pb-3 border-b border-slate-200">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9A651F]">
                  Gulf Importer Account
                </p>
                <h2 className="text-base font-semibold text-[#0B1F33] mt-0.5">
                  Company Profile &amp; Port Preferences
                </h2>
              </div>

              {profileSaved && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-md text-[#15803D] font-medium flex items-center gap-2">
                  <Check className="h-4 w-4 shrink-0" />
                  <span>Buyer profile preferences updated.</span>
                </div>
              )}

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Registered Company Name
                </label>
                <input
                  type="text"
                  value={profileCompany}
                  onChange={(e) => setProfileCompany(e.target.value)}
                  className="w-full h-9 px-3 border border-slate-300 rounded-md"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Buyer Classification
                  </label>
                  <select
                    value={profileBuyerType}
                    onChange={(e) => setProfileBuyerType(e.target.value)}
                    className="w-full h-9 px-3 bg-white border border-slate-300 rounded-md"
                  >
                    <option>Importer / Wholesaler</option>
                    <option>Distributor / Retail Buyer</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Commercial Reg. (CR) No.
                  </label>
                  <input
                    type="text"
                    value={profileCrNumber}
                    onChange={(e) => setProfileCrNumber(e.target.value)}
                    className="w-full h-9 px-3 border border-slate-300 rounded-md font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Gulf Country
                  </label>
                  <select
                    value={profileCountry}
                    onChange={(e) => {
                      const next = e.target.value;
                      setProfileCountry(next);
                      const found = importingCountries.find((c) => c.name === next);
                      if (found) {
                        setProfileCity(found.cities[0] ?? '');
                        setProfilePort(found.primaryPorts[0] ?? '');
                      }
                    }}
                    className="w-full h-9 px-3 bg-white border border-slate-300 rounded-md"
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
                    City
                  </label>
                  <select
                    value={profileCity}
                    onChange={(e) => setProfileCity(e.target.value)}
                    className="w-full h-9 px-3 bg-white border border-slate-300 rounded-md"
                  >
                    {(selectedCountryObj?.cities ?? [profileCity]).map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Preferred Gulf Destination Port
                </label>
                <select
                  value={profilePort}
                  onChange={(e) => setProfilePort(e.target.value)}
                  className="w-full h-9 px-3 bg-white border border-slate-300 rounded-md"
                >
                  {(selectedCountryObj?.primaryPorts ?? [profilePort]).map((port) => (
                    <option key={port} value={port}>
                      {port}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="px-4 py-2.5 bg-[#0B1F33] hover:bg-[#132F4C] text-white font-semibold rounded-md cursor-pointer"
              >
                Save Gulf Buyer Profile
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Proforma & Export Document Preview Modal */}
      {docPreviewOrder && (
        <div
          className="fixed inset-0 z-50 bg-[#0B1F33]/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setDocPreviewOrder(null)}
        >
          <div
            className="bg-white border border-slate-200 rounded-lg max-w-xl w-full p-6 space-y-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9A651F]">
                  Ameerah Global Trading · Doha, Qatar
                </p>
                <h3 className="font-display text-xl font-semibold text-[#0B1F33] mt-0.5">
                  Proforma &amp; Export Document Packet
                </h3>
                <p className="text-xs text-slate-500 font-mono mt-0.5">
                  {docPreviewOrder.id} · Recorded {docPreviewOrder.recordedDate}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDocPreviewOrder(null)}
                className="p-1.5 text-slate-400 hover:text-[#0B1F33] cursor-pointer"
                aria-label="Close document preview"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs bg-[#F8FAFC] p-4 rounded-md border border-slate-200">
              <div>
                <p className="text-slate-500">Exporter</p>
                <p className="font-semibold text-[#0B1F33] mt-0.5">
                  {docPreviewOrder.exporterName}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Gulf Importer</p>
                <p className="font-semibold text-[#0B1F33] mt-0.5">
                  {docPreviewOrder.importerCompany}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Product &amp; Quantity</p>
                <p className="font-semibold text-[#0B1F33] mt-0.5">
                  {docPreviewOrder.productTitle} ({docPreviewOrder.quantityLabel})
                </p>
              </div>
              <div>
                <p className="text-slate-500">Contract Value</p>
                <p className="font-mono font-semibold text-[#0B1F33] tabular-nums mt-0.5">
                  {formatTradePrice(docPreviewOrder.totalUsd, currency)} ·{' '}
                  {docPreviewOrder.incoterm}
                </p>
              </div>
            </div>

            <div className="divide-y divide-slate-200 border-y border-slate-200 text-xs">
              {[
                {
                  name: 'Commercial Invoice (CI)',
                  ready: docPreviewOrder.documents.commercialInvoice,
                },
                {
                  name: 'Export Packing List (PL)',
                  ready: docPreviewOrder.documents.packingList,
                },
                {
                  name: 'Chamber Certificate of Origin (COO)',
                  ready: docPreviewOrder.documents.certificateOfOrigin,
                },
                {
                  name: docPreviewOrder.documents.transportDoc,
                  ready: docPreviewOrder.documents.transportDocUploaded,
                },
              ].map((doc) => (
                <div key={doc.name} className="py-3 flex items-center justify-between">
                  <span className="font-medium text-slate-800">{doc.name}</span>
                  <span
                    className={`font-semibold ${
                      doc.ready ? 'text-[#15803D]' : 'text-[#B45309]'
                    }`}
                  >
                    {doc.ready ? 'Uploaded & Ready' : 'Pending Exporter Upload'}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <p className="text-[11px] text-slate-500">
                Admin Verification:{' '}
                <strong
                  className={
                    docPreviewOrder.documents.adminVerified
                      ? 'text-[#15803D]'
                      : 'text-[#B45309]'
                  }
                >
                  {docPreviewOrder.documents.adminVerified
                    ? 'Verified by Doha Compliance Desk'
                    : 'Pending Compliance Audit'}
                </strong>
              </p>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3.5 py-2 bg-[#0B1F33] hover:bg-[#132F4C] text-white text-xs font-semibold rounded-md inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" />
                Print Packet
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
