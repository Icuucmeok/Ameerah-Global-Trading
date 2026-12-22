import { LogIn, LogOut } from 'lucide-react';
import {
  AdCampaign,
  AuthSession,
  CategoryDefinition,
  CmsContent,
  CountryConfig,
  CurrencyCode,
  ExporterProfile,
  ImporterAccount,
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
  WholesaleProduct,
} from '../types/marketplace';
import { AdminWorkspace } from './AdminWorkspace';
import { ExporterWorkspace } from './ExporterWorkspace';
import { ImporterWorkspace } from './ImporterWorkspace';

interface WorkspacesViewProps {
  activeRole: UserRole;
  onChangeRole: (role: UserRole) => void;
  authSession: AuthSession | null;
  onOpenAuth: () => void;
  onSignOut: () => void;
  currency: CurrencyCode;
  countries: CountryConfig[];
  categories: CategoryDefinition[];
  products: WholesaleProduct[];
  exporters: ExporterProfile[];
  importers: ImporterAccount[];
  rfqs: RfqItem[];
  orders: TradeOrderRecord[];
  samples: SampleRequestItem[];
  messageThreads: MessageThread[];
  payments: PaymentRecord[];
  ads: AdCampaign[];
  reviewsDisputes: ReviewOrComplaint[];
  staff: StaffMember[];
  cmsContent: CmsContent;
  revenueConfig: RevenueConfig;
  favoriteProductIds: string[];
  favoriteExporterIds: string[];
  onToggleFavoriteProduct: (id: string) => void;
  onToggleFavoriteExporter: (id: string) => void;
  onInspectProduct: (product: WholesaleProduct) => void;
  onRequestQuote: (product: WholesaleProduct) => void;
  onAddProduct: (product: WholesaleProduct) => void;
  onUpdateProductStatus: (
    productId: string,
    status: WholesaleProduct['approvalStatus']
  ) => void;
  onUpdateProductStock: (productId: string, nextStock: number) => void;
  onToggleProductFeatured: (productId: string) => void;
  onDeleteProduct: (productId: string) => void;
  onQuoteRfq: (rfqId: string, quote: RfqQuoteOption) => void;
  onAcceptQuote: (rfq: RfqItem, quote: RfqQuoteOption) => void;
  onToggleRfqPremium: (rfqId: string) => void;
  onRequestSample: (sample: SampleRequestItem) => void;
  onUpdateSampleStatus: (
    sampleId: string,
    status: SampleRequestItem['status'],
    courierRef?: string
  ) => void;
  onSendMessage: (
    threadId: string,
    text: string,
    senderRole: 'importer' | 'exporter',
    senderName: string
  ) => void;
  onUpdateOrder: (orderId: string, patch: Partial<TradeOrderRecord>) => void;
  onToggleOrderDocument: (
    orderId: string,
    docKey:
      | 'commercialInvoice'
      | 'packingList'
      | 'certificateOfOrigin'
      | 'transportDocUploaded'
  ) => void;
  onToggleOrderDocsVerified: (orderId: string) => void;
  onUpdateExporter: (exporterId: string, patch: Partial<ExporterProfile>) => void;
  onUpdateImporterStatus: (
    importerId: string,
    status: ImporterAccount['status']
  ) => void;
  onAddCountry: (country: CountryConfig) => void;
  onToggleCountryActive: (countryId: string) => void;
  onUpdateCategories: (next: CategoryDefinition[]) => void;
  onAddPayment: (record: PaymentRecord) => void;
  onUpdateRevenueConfig: (next: RevenueConfig) => void;
  onAddAdCampaign: (ad: AdCampaign) => void;
  onToggleAdStatus: (adId: string) => void;
  onAddReviewOrComplaint: (entry: ReviewOrComplaint) => void;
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
  onOpenRegistration: (role: 'exporter' | 'importer') => void;
}

export function WorkspacesView(props: WorkspacesViewProps) {
  const {
    activeRole,
    onChangeRole,
    authSession,
    onOpenAuth,
    onSignOut,
  } = props;

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-8">
      {/* Top Role Switcher & Google/Email Account Bar */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
            <span className="font-semibold text-[#9A651F]">
              Ameerah Global Trading · Doha, Qatar
            </span>
            {authSession ? (
              <>
                <span className="text-slate-300">·</span>
                <span className="text-slate-700 font-medium">
                  Signed in via{' '}
                  {authSession.provider === 'google' ? 'Google' : 'Email'} as{' '}
                  <strong className="text-[#0B1F33]">{authSession.name}</strong> (
                  {authSession.roleLabel})
                </span>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1 text-slate-500 hover:text-[#B91C1C] font-medium cursor-pointer"
                >
                  <LogOut className="h-3 w-3" />
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <span className="text-slate-300">·</span>
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="inline-flex items-center gap-1 font-semibold text-[#0B1F33] hover:text-[#9A651F] underline underline-offset-4 cursor-pointer"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  Sign In with Google or Email
                </button>
              </>
            )}
          </div>
          <h1 className="font-display text-2xl font-semibold text-[#0B1F33]">
            {activeRole === 'importer'
              ? 'Gulf Importer & Buyer Control Panel'
              : activeRole === 'exporter'
              ? 'Asian Exporter & Factory Control Panel'
              : 'Super Admin Full Marketplace Control Panel'}
          </h1>
        </div>

        <div
          className="inline-flex items-center p-1 bg-slate-100 rounded-md self-start lg:self-auto"
          role="tablist"
          aria-label="Workspace role switcher"
        >
          {(
            [
              { id: 'importer', label: 'Gulf Importer' },
              { id: 'exporter', label: 'Asian Exporter' },
              { id: 'admin', label: 'Super Admin Panel' },
            ] as { id: UserRole; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={activeRole === item.id}
              onClick={() => onChangeRole(item.id)}
              className={`px-3.5 py-2 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeRole === item.id
                  ? 'bg-[#0B1F33] text-white'
                  : 'text-slate-600 hover:text-[#0B1F33]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Active Role Panel */}
      {activeRole === 'importer' && (
        <ImporterWorkspace
          currency={props.currency}
          countries={props.countries}
          products={props.products}
          exporters={props.exporters}
          rfqs={props.rfqs}
          orders={props.orders}
          samples={props.samples}
          messageThreads={props.messageThreads}
          favoriteProductIds={props.favoriteProductIds}
          favoriteExporterIds={props.favoriteExporterIds}
          authSession={props.authSession}
          onAcceptQuote={props.onAcceptQuote}
          onRequestSample={props.onRequestSample}
          onSendMessage={(threadId, text, senderName) =>
            props.onSendMessage(threadId, text, 'importer', senderName)
          }
          onToggleFavoriteProduct={props.onToggleFavoriteProduct}
          onToggleFavoriteExporter={props.onToggleFavoriteExporter}
          onAddReviewOrComplaint={props.onAddReviewOrComplaint}
          onInspectProduct={props.onInspectProduct}
          onRequestQuote={props.onRequestQuote}
          onOpenRegistration={props.onOpenRegistration}
        />
      )}

      {activeRole === 'exporter' && (
        <ExporterWorkspace
          currency={props.currency}
          countries={props.countries}
          categories={props.categories}
          products={props.products}
          rfqs={props.rfqs}
          samples={props.samples}
          orders={props.orders}
          messageThreads={props.messageThreads}
          revenueConfig={props.revenueConfig}
          authSession={props.authSession}
          onAddProduct={props.onAddProduct}
          onUpdateProductStock={props.onUpdateProductStock}
          onToggleProductFeatured={props.onToggleProductFeatured}
          onDeleteProduct={props.onDeleteProduct}
          onQuoteRfq={props.onQuoteRfq}
          onUpdateSampleStatus={props.onUpdateSampleStatus}
          onUpdateOrderStatus={(orderId, status) =>
            props.onUpdateOrder(orderId, { status })
          }
          onToggleOrderDocument={props.onToggleOrderDocument}
          onSendMessage={(threadId, text, senderName) =>
            props.onSendMessage(threadId, text, 'exporter', senderName)
          }
          onOpenRegistration={props.onOpenRegistration}
        />
      )}

      {activeRole === 'admin' && (
        <AdminWorkspace
          currency={props.currency}
          countries={props.countries}
          categories={props.categories}
          products={props.products}
          exporters={props.exporters}
          importers={props.importers}
          rfqs={props.rfqs}
          orders={props.orders}
          payments={props.payments}
          ads={props.ads}
          reviewsDisputes={props.reviewsDisputes}
          staff={props.staff}
          cmsContent={props.cmsContent}
          revenueConfig={props.revenueConfig}
          onAddProduct={props.onAddProduct}
          onUpdateProductStatus={props.onUpdateProductStatus}
          onToggleProductFeatured={props.onToggleProductFeatured}
          onDeleteProduct={props.onDeleteProduct}
          onUpdateExporter={props.onUpdateExporter}
          onUpdateImporterStatus={props.onUpdateImporterStatus}
          onAddCountry={props.onAddCountry}
          onToggleCountryActive={props.onToggleCountryActive}
          onUpdateCategories={props.onUpdateCategories}
          onToggleRfqPremium={props.onToggleRfqPremium}
          onUpdateOrder={props.onUpdateOrder}
          onToggleOrderDocsVerified={props.onToggleOrderDocsVerified}
          onAddPayment={props.onAddPayment}
          onUpdateRevenueConfig={props.onUpdateRevenueConfig}
          onAddAdCampaign={props.onAddAdCampaign}
          onToggleAdStatus={props.onToggleAdStatus}
          onUpdateReviewDispute={props.onUpdateReviewDispute}
          onUpdateCms={props.onUpdateCms}
          onAddStaffMember={props.onAddStaffMember}
          onToggleStaffPermission={props.onToggleStaffPermission}
          onToggleStaffActive={props.onToggleStaffActive}
          onResetDemoData={props.onResetDemoData}
        />
      )}
    </div>
  );
}
