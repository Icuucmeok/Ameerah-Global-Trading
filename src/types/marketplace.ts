export type LanguageCode = 'en' | 'ar' | 'ur' | 'zh' | 'hi';

export type CurrencyCode =
  | 'USD'
  | 'AED'
  | 'SAR'
  | 'QAR'
  | 'KWD'
  | 'BHD'
  | 'OMR'
  | 'PKR'
  | 'INR'
  | 'CNY'
  | 'NPR'
  | 'BDT';

export type Incoterm = 'FOB' | 'CIF' | 'EXW';

export type FreightMode = 'Sea Freight' | 'Air Freight' | 'Land Freight';

export type UserRole = 'importer' | 'exporter' | 'admin';

export type AccountRoleLabel =
  | 'Super Admin'
  | 'Admin / Staff'
  | 'Exporter / Manufacturer'
  | 'Importer / Wholesaler'
  | 'Distributor / Retail Buyer';

export interface AuthSession {
  name: string;
  email: string;
  companyName: string;
  country: string;
  role: UserRole;
  roleLabel: AccountRoleLabel;
  provider: 'google' | 'email';
}

export type ViewId =
  | 'marketplace'
  | 'exporters'
  | 'corridors'
  | 'trade-hub'
  | 'workspaces';

export interface CountryConfig {
  id: string;
  name: string;
  code: string;
  role: 'exporting' | 'importing';
  currency: CurrencyCode;
  cities: string[];
  primaryPorts: string[];
  flagshipExports?: string[];
  transitToGulf?: string;
  complianceNote?: string;
  active: boolean;
}

export interface BulkPriceTier {
  minQty: number;
  maxQty: number | null;
  unitPriceUsd: number;
  label: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface CategoryDefinition {
  name: string;
  originHighlight: string;
  subcategories: string[];
}

export interface WholesaleProduct {
  id: string;
  title: string;
  category: string;
  subcategory?: string;
  originCountryId: string;
  originCity: string;
  exporterId: string;
  exporterName: string;
  exporterVerified: boolean;
  description: string;
  imageUrl?: string;
  galleryImages?: string[];
  videoLabel?: string;
  visualVariant?:
    | 'machinery'
    | 'tea'
    | 'electronics'
    | 'packaging'
    | 'furniture'
    | 'dryfruits'
    | 'garments';
  hsCode: string;
  unit: string;
  fobPriceUsd: number;
  cifPriceUsd: number;
  exwPriceUsd: number;
  moq: number;
  availableQuantity: number;
  bulkTiers: BulkPriceTier[];
  exportDestinations: string[];
  packagingDetails: string;
  specifications: ProductSpec[];
  shippingTerms: Incoterm[];
  certifications: string[];
  sampleAvailable: boolean;
  samplePriceUsd: number;
  leadTimeDays: string;
  featured?: boolean;
  approvalStatus: 'Approved' | 'Pending Review' | 'Rejected';
  adminOwned?: boolean;
}

export interface ExporterProfile {
  id: string;
  companyName: string;
  countryId: string;
  city: string;
  establishedYear: number;
  verified: boolean;
  accountStatus?: 'Active' | 'Pending Verification' | 'Suspended';
  exportLicenseNo: string;
  categories: string[];
  primaryDestinations: string[];
  annualCapacity: string;
  responseTime: string;
  minOrderValueUsd: number;
  certifications: string[];
  summary: string;
  rating: number;
  reviewCount: number;
  featured: boolean;
  subscriptionPlan: 'Enterprise Annual' | 'Growth Monthly' | 'Standard Verified';
  reviews: {
    id: string;
    buyerName: string;
    buyerCompany: string;
    buyerCountry: string;
    rating: number;
    comment: string;
    date: string;
  }[];
}

export interface ImporterAccount {
  id: string;
  companyName: string;
  contactName: string;
  buyerType: 'Importer / Wholesaler' | 'Distributor / Retail Buyer';
  country: string;
  city: string;
  crNumber: string;
  preferredPort: string;
  status: 'Verified' | 'Pending Review' | 'Suspended';
  ordersCount: number;
  joinedDate: string;
}

export interface RfqQuoteOption {
  id: string;
  exporterName: string;
  originCountry: string;
  unitPriceUsd: number;
  incoterm: Incoterm;
  leadTimeDays: string;
  samplePriceUsd: number;
  notes: string;
}

export interface RfqItem {
  id: string;
  productId?: string;
  productTitle: string;
  buyerCompany: string;
  buyerCountry: string;
  destinationPort: string;
  exporterName: string;
  originCountry: string;
  quantity: number;
  unit: string;
  incoterm: Incoterm;
  targetPriceUsd?: number;
  quotedPriceUsd?: number;
  sampleRequested: boolean;
  premiumLead?: boolean;
  status: 'Open' | 'Quoted' | 'Negotiation' | 'Order Placed';
  createdAt: string;
  notes: string;
  quotes?: RfqQuoteOption[];
}

export interface SampleRequestItem {
  id: string;
  productTitle: string;
  buyerCompany: string;
  buyerCountry: string;
  exporterName: string;
  samplePriceUsd: number;
  courierRef?: string;
  status: 'Requested' | 'Approved' | 'Dispatched' | 'Delivered' | 'Declined';
  requestedDate: string;
}

export interface TradeMessage {
  id: string;
  senderRole: 'importer' | 'exporter';
  senderName: string;
  text: string;
  timestamp: string;
}

export interface MessageThread {
  id: string;
  subject: string;
  buyerCompany: string;
  exporterName: string;
  corridor: string;
  messages: TradeMessage[];
}

export interface TradeOrderRecord {
  id: string;
  productTitle: string;
  exporterName: string;
  importerCompany: string;
  corridor: string;
  quantityLabel: string;
  totalUsd: number;
  incoterm: Incoterm;
  freightMode: FreightMode;
  forwarderName?: string;
  status:
    | 'Confirmed'
    | 'Export Docs Ready'
    | 'In Transit'
    | 'Customs Clearance'
    | 'Delivered';
  documents: {
    commercialInvoice: boolean;
    packingList: boolean;
    certificateOfOrigin: boolean;
    transportDoc: 'Bill of Lading' | 'Air Waybill' | 'CMR Consignment';
    transportDocUploaded: boolean;
    adminVerified?: boolean;
  };
  recordedDate: string;
}

export interface PaymentRecord {
  id: string;
  date: string;
  partyName: string;
  type:
    | 'Exporter Subscription'
    | 'Featured Promotion'
    | 'Order Commission'
    | 'Trade Facilitation Fee'
    | 'Paid Advertising';
  reference: string;
  amountUsd: number;
  status: 'Recorded' | 'Pending Bank LC' | 'Overdue';
}

export interface AdCampaign {
  id: string;
  title: string;
  advertiser: string;
  placement: 'Homepage Spotlight' | 'Category Top Banner' | 'Exporters Featured Strip';
  corridorTarget: string;
  feeUsd: number;
  status: 'Active' | 'Paused' | 'Scheduled';
  durationLabel: string;
}

export interface ReviewOrComplaint {
  id: string;
  type: 'Supplier Review' | 'Trade Complaint';
  authorCompany: string;
  authorCountry: string;
  targetExporter: string;
  orderRef?: string;
  rating?: number;
  summary: string;
  status: 'Published' | 'Pending Moderation' | 'Open Dispute' | 'Resolved';
  date: string;
  adminNote?: string;
}

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  roleTitle: 'Super Admin' | 'Verification Officer' | 'Catalog Moderator' | 'Finance & Billing' | 'Logistics Coordinator';
  permissions: {
    verifyAccounts: boolean;
    approveProducts: boolean;
    manageOrders: boolean;
    manageFinance: boolean;
    editCms: boolean;
  };
  active: boolean;
}

export interface CmsContent {
  heroHeadline: string;
  heroSubtitle: string;
  announcementBar: string;
  qatarRegistrationLine: string;
}

export interface LogisticsPartner {
  id: string;
  name: string;
  type: 'Freight Forwarder' | 'Customs Clearance';
  modes: FreightMode[];
  corridors: string[];
  headquarters: string;
  licenseRef: string;
  services: string[];
}

export interface RevenueConfig {
  exporterMonthlyUsd: number;
  exporterAnnualUsd: number;
  featuredProductUsd: number;
  featuredExporterUsd: number;
  paidBannerAdUsd: number;
  premiumLeadFeeUsd: number;
  orderCommissionPct: number;
  tradeFacilitationPct: number;
  logisticsPartnerPct: number;
}
