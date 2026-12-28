export type UserRole = 'super_admin' | 'admin' | 'editor';

export type ActivityCategory =
  | 'Milad KPA'
  | 'KR'
  | 'BBQ'
  | 'OTA HAQ'
  | 'OTA DYP'
  | 'Ruwad'
  | 'Penyaluran Langsung Musim Dingin'
  | 'Penyaluran Langsung Sumur Bor Aceh Tamiang'
  | 'Raker Komunitas Adara'
  | 'Raker KPA'
  | 'Aksi Solidaritas Palestina';

export const ACTIVITY_CATEGORIES: ActivityCategory[] = [
  'Milad KPA',
  'KR',
  'BBQ',
  'OTA HAQ',
  'OTA DYP',
  'Ruwad',
  'Penyaluran Langsung Musim Dingin',
  'Penyaluran Langsung Sumur Bor Aceh Tamiang',
  'Raker Komunitas Adara',
  'Raker KPA',
  'Aksi Solidaritas Palestina',
];

export interface OrganizationValue {
  title: string;
  description: string;
}

export interface PaymentAccount {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

export interface PaymentInfo {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  qrisImageUrl: string;
  instructions: string;
  accounts?: PaymentAccount[];
  confirmationName?: string;
  confirmationWhatsapp?: string;
}

export interface BaselineStats {
  extraActivities: number;
  extraVolunteers: number;
  extraDonors: number;
  extraPartners: number;
  extraProgramsCompleted: number;
}

export interface OrganizationProfile {
  name: string;
  vision: string;
  mission: string[];
  aboutHeadline: string;
  aboutSummary: string;
  history: string;
  objectives: string[];
  values: OrganizationValue[];
  secretariatAddress: string;
  whatsappNumber: string;
  instagramUrl: string;
  facebookUrl: string;
  wakafOrbitUrl: string;
  adaraWebsiteUrl: string;
  email: string;
  paymentInfo: PaymentInfo;
  baselineStats: BaselineStats;
}

export interface ProgramContactPerson {
  name: string;
  whatsapp: string;
}

export interface ProgramCoordinator {
  id: string;
  programName: string;
  categoryTag: string;
  coverImage?: string;
  description: string;
  contacts: ProgramContactPerson[];
  order: number;
}

export interface OrgMember {
  id: string;
  name: string;
  roleTitle: string;
  division: string;
  parentId: string | null;
  photoUrl: string;
  bio: string;
  order: number;
  isDummy: boolean;
  contacts?: ProgramContactPerson[];
}

export interface Activity {
  id: string;
  title: string;
  category: ActivityCategory;
  date: string;
  year: number;
  location: string;
  coverImage: string;
  description: string;
  objective: string;
  impact: string;
  galleryImages: string[];
  videoUrl: string;
  isDummy: boolean;
}

export interface AdaraActivity {
  id: string;
  title: string;
  category: string;
  date: string;
  location: string;
  coverImage: string;
  summary: string;
  content: string;
  galleryImages: string[];
  externalUrl: string;
  isDummy: boolean;
}

export type FundraisingStatus = 'Aktif' | 'Tercapai' | 'Selesai' | 'Draft';

export interface FundraisingProgram {
  id: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  coverImage: string;
  targetAmount: number;
  collectedAmount: number;
  status: FundraisingStatus;
  deadline: string;
  category: string;
  beneficiaries: string;
  isDummy: boolean;
}

export interface SuccessStory {
  id: string;
  title: string;
  programName: string;
  impactMetric: string;
  narrative: string;
  beneficiaryQuote: string;
  beneficiaryName: string;
  beneficiaryRole: string;
  coverImage: string;
  date: string;
  isDummy: boolean;
}

export interface Award {
  id: string;
  title: string;
  issuer: string;
  year: string;
  description: string;
  imageUrl: string;
  isDummy: boolean;
}

export type DonorEntityType =
  | 'Donatur Individu'
  | 'Donatur Komunitas'
  | 'Mitra Lembaga'
  | 'Mitra Korporasi'
  | 'Mitra Masjid/Sekolah';

export interface DonorPartner {
  id: string;
  name: string;
  entityType: DonorEntityType;
  phone: string;
  email: string;
  contributionHistory: string;
  programSupported: string;
  totalAmount: number;
  joinedDate: string;
  publicConsent: boolean;
  notes: string;
  isDummy: boolean;
}

export interface PublicSupporter {
  id: string;
  name: string;
  entityType: DonorEntityType;
  programSupported: string;
  joinedDate: string;
  isDummy: boolean;
}

export type VolunteerContributionType =
  | 'Relawan Kegiatan'
  | 'Duta KPA'
  | 'Penggerak Komunitas'
  | 'Kolaborator Program'
  | 'Mitra Organisasi';

export type VolunteerStatus = 'Menunggu Review' | 'Diterima' | 'Aktif' | 'Arsip';

export interface VolunteerApplication {
  id: string;
  fullName: string;
  whatsapp: string;
  email: string;
  domicile: string;
  contributionType: VolunteerContributionType;
  reason: string;
  orgExperience: string;
  privacyConsent: boolean;
  status: VolunteerStatus;
  submittedAt: string;
  isDummy: boolean;
}

export interface WakafStep {
  step: string;
  title: string;
  detail: string;
}

export interface WakafOrbitContent {
  headline: string;
  subheadline: string;
  description: string;
  objectives: string[];
  benefits: string[];
  participationSteps: WakafStep[];
  heroImage: string;
  galleryImages: string[];
  whatsappConsultMessage: string;
  contactPerson: string;
  isDummy: boolean;
}

export type DocumentCategory =
  | 'Galeri Foto'
  | 'Galeri Video'
  | 'Materi PDF'
  | 'Laporan Pertanggungjawaban';

export interface DocumentItem {
  id: string;
  title: string;
  category: DocumentCategory;
  subCategory: string;
  year: number;
  fileUrl: string;
  thumbnailUrl: string;
  description: string;
  isPublic: boolean;
  allowDownload: boolean;
  uploadedAt: string;
  isDummy: boolean;
}

export interface InstagramPost {
  id: string;
  postUrl: string;
  mediaType: 'photo' | 'video' | 'reels';
  mediaUrl: string;
  caption: string;
  postedAt: string;
  isDummy: boolean;
}

export interface FacebookPost {
  id: string;
  postUrl: string;
  mediaType: 'photo' | 'video' | 'article';
  mediaUrl: string;
  caption: string;
  postedAt: string;
  isDummy: boolean;
}

export interface NewsArticle {
  id: string;
  title: string;
  sourceName: string;
  sourceDomain: string;
  sourceType: 'adara' | 'external';
  articleUrl: string;
  coverImage: string;
  summary: string;
  publishedAt: string;
  isDummy: boolean;
}

export interface YouTubeChannelVideo {
  videoId: string;
  title: string;
  publishedAt: string;
  thumbnailUrl: string;
  link: string;
  isShort: boolean;
}

export interface AdminUserRecord {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  passwordHash: string;
  createdAt: string;
  lastLoginAt: string | null;
}

export interface PublicAdminUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
  lastLoginAt: string | null;
}

export interface MovementStats {
  totalActivities: number;
  totalVolunteers: number;
  totalDonors: number;
  totalPartners: number;
  totalProgramsCompleted: number;
}

export interface PublicSitePayload {
  profile: OrganizationProfile;
  orgMembers: OrgMember[];
  programCoordinators: ProgramCoordinator[];
  activities: Activity[];
  adaraActivities: AdaraActivity[];
  fundraisingPrograms: FundraisingProgram[];
  successStories: SuccessStory[];
  awards: Award[];
  publicSupporters: PublicSupporter[];
  wakafOrbit: WakafOrbitContent;
  documents: DocumentItem[];
  instagramPosts: InstagramPost[];
  facebookPosts: FacebookPost[];
  newsArticles: NewsArticle[];
  stats: MovementStats;
}

export interface VisitorStats {
  totalVisits: number;
  uniqueVisitors: number;
  todayVisits: number;
  lastVisitAt: string | null;
  dailyCounts: Record<string, number>;
}

export type VisitorContactSource =
  | 'Buku Tamu Website'
  | 'Pendaftaran Relawan / Pengurus'
  | 'Store KPA'
  | 'Kontak Cepat WA';

export interface VisitorContact {
  id: string;
  name: string;
  whatsapp: string;
  source: VisitorContactSource;
  message: string;
  submittedAt: string;
}

export interface KpaDatabaseSchema {
  profile: OrganizationProfile;
  orgMembers: OrgMember[];
  programCoordinators?: ProgramCoordinator[];
  activities: Activity[];
  adaraActivities: AdaraActivity[];
  fundraisingPrograms: FundraisingProgram[];
  successStories: SuccessStory[];
  awards: Award[];
  donors: DonorPartner[];
  volunteers: VolunteerApplication[];
  wakafOrbit: WakafOrbitContent;
  documents: DocumentItem[];
  instagramPosts: InstagramPost[];
  facebookPosts: FacebookPost[];
  newsArticles: NewsArticle[];
  users: AdminUserRecord[];
  visitorStats?: VisitorStats;
  uniqueVisitorIds?: string[];
  visitorContacts?: VisitorContact[];
}
