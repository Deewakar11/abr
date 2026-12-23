export type AdminRole =
  | 'super_admin'
  | 'content_editor'
  | 'admission_officer'
  | 'compliance_officer';

export interface AdminUserPublic {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  active: boolean;
  createdAt: string;
  lastLoginAt?: string;
}

export interface SiteSettings {
  schoolName: string;
  shortName: string;
  domain: string;
  locationLine: string;
  fullAddress: string;
  phonePrimary: string;
  phoneSecondary: string;
  emailPrimary: string;
  emailSecondary: string;
  officeHours: string;
  affiliationNo: string;
  schoolCode: string;
  udiseCode: string;
  affiliatedBoard: string;
  currentSession: string;
  admissionsOpen: boolean;
  admissionsBannerText: string;
  heroTitle: string;
  heroHighlight: string;
  heroSubtitle: string;
  heroTagline: string;
  aboutHeading: string;
  aboutSummary: string;
  visionText: string;
  missionText: string;
  valuesText: string;
  principalName: string;
  principalQualification: string;
  principalMessage: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  socialLinks: {
    facebook: string;
    instagram: string;
    youtube: string;
    x: string;
    linkedin: string;
  };
  stats: Array<{
    id: string;
    label: string;
    value: string;
    isPlaceholder: boolean;
  }>;
}

export interface NavSubItem {
  id: string;
  label: string;
  slug: string;
  visible: boolean;
}

export interface NavMenuItem {
  id: string;
  label: string;
  slug: string;
  order: number;
  visible: boolean;
  subItems: NavSubItem[];
}

export interface CustomPage {
  id: string;
  slug: string;
  title: string;
  sectionCategory: 'about' | 'academics' | 'cocurricular' | 'admission' | 'general';
  subtitle: string;
  bodyParagraphs: string[];
  highlights: string[];
  published: boolean;
  isPlaceholder: boolean;
  updatedAt: string;
}

export interface TeacherRecord {
  id: string;
  name: string;
  designation: string;
  category: 'Principal' | 'PGT' | 'TGT' | 'PRT' | 'PET' | 'Special Educator' | 'Counsellor' | 'Admin Staff';
  qualification: string;
  subjects: string;
  experience: string;
  photoUrl: string;
  isPlaceholder: boolean;
  visible: boolean;
}

export interface AcademicWing {
  id: string;
  title: string;
  gradeRange: string;
  description: string;
  subjects: string[];
  pedagogyNote: string;
  curriculumPdfUrl: string;
  order: number;
  isPlaceholder: boolean;
}

export interface CoCurricularActivity {
  id: string;
  title: string;
  category: 'Sports & Athletics' | 'Clubs & Societies' | 'Performing & Visual Arts' | 'Competitions & Houses';
  schedule: string;
  description: string;
  coordinator: string;
  isPlaceholder: boolean;
}

export interface NewsEventItem {
  id: string;
  title: string;
  type: 'News' | 'Event' | 'Circular';
  date: string;
  summary: string;
  content: string;
  attachmentPdfUrl: string;
  published: boolean;
  isPlaceholder: boolean;
}

export interface GalleryItem {
  id: string;
  title: string;
  mediaType: 'photo' | 'video';
  category: 'Campus' | 'Classrooms & Labs' | 'Events & Celebrations' | 'Sports' | 'Achievements';
  mediaUrl: string;
  caption: string;
  date: string;
  isPlaceholder: boolean;
}

export interface TopperAchievement {
  id: string;
  studentName: string;
  examClass: 'Class X' | 'Class XII' | 'Co-Curricular Award' | 'Institutional Honour';
  academicYear: string;
  scoreOrRank: string;
  streamOrSubject: string;
  photoUrl: string;
  isPlaceholder: boolean;
}

export interface AdmissionEnquiry {
  id: string;
  studentName: string;
  parentName: string;
  applyingForClass: string;
  academicSession: string;
  phone: string;
  email: string;
  previousSchool: string;
  message: string;
  status: 'New' | 'Contacted' | 'Scheduled' | 'Admitted' | 'Archived';
  internalNotes: string;
  submittedAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  status: 'Unread' | 'Replied' | 'Archived';
  submittedAt: string;
}

export interface CbseGeneralField {
  id: string;
  slNo: number;
  information: string;
  details: string;
  isPlaceholder: boolean;
}

export interface CbseDocumentItem {
  id: string;
  slNo: number;
  section: 'B_DOCUMENTS' | 'C_ACADEMICS';
  title: string;
  documentCode: string;
  pdfUrl: string;
  fileName: string;
  fileSizeBytes: number;
  uploadedAt: string;
  verifiedStatus: 'Uploaded & Verified' | 'Pending Upload';
}

export interface CbseBoardResultRow {
  id: string;
  examClass: 'Class X' | 'Class XII';
  slNo: number;
  year: string;
  registeredStudents: string;
  passedStudents: string;
  passPercentage: string;
  remarks: string;
  isPlaceholder: boolean;
}

export interface CbseStaffSummaryRow {
  id: string;
  slNo: number;
  information: string;
  details: string;
  isPlaceholder: boolean;
}

export interface CbseInfrastructureRow {
  id: string;
  slNo: number;
  information: string;
  details: string;
  isPlaceholder: boolean;
}

export interface CommitteeMember {
  id: string;
  committeeType: 'SMC' | 'PTA';
  name: string;
  designation: string;
  representation: string;
  contactOrNotes: string;
  isPlaceholder: boolean;
}

export interface InfrastructureFacility {
  id: string;
  title: string;
  iconKey: 'smart_class' | 'science_lab' | 'computer_lab' | 'library' | 'sports' | 'art_zone' | 'transport' | 'medical';
  description: string;
  capacityOrSpecs: string;
  imageUrl: string;
  order: number;
  isPlaceholder: boolean;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  target: string;
}

export interface PublicSiteData {
  settings: SiteSettings;
  menus: NavMenuItem[];
  pages: CustomPage[];
  teachers: TeacherRecord[];
  academics: AcademicWing[];
  cocurricular: CoCurricularActivity[];
  newsEvents: NewsEventItem[];
  gallery: GalleryItem[];
  toppers: TopperAchievement[];
  cbse: {
    generalInfo: CbseGeneralField[];
    documents: CbseDocumentItem[];
    boardResults: CbseBoardResultRow[];
    staffSummary: CbseStaffSummaryRow[];
    infrastructureSummary: CbseInfrastructureRow[];
  };
  committees: CommitteeMember[];
  facilities: InfrastructureFacility[];
}
