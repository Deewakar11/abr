import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import type {
  AcademicWing,
  AdminRole,
  AdminUserPublic,
  AdmissionEnquiry,
  AuditLogEntry,
  CbseBoardResultRow,
  CbseDocumentItem,
  CbseGeneralField,
  CbseInfrastructureRow,
  CbseStaffSummaryRow,
  CoCurricularActivity,
  CommitteeMember,
  ContactMessage,
  CustomPage,
  GalleryItem,
  InfrastructureFacility,
  NavMenuItem,
  NewsEventItem,
  PublicSiteData,
  SiteSettings,
  TeacherRecord,
  TopperAchievement,
} from '../src/types/school.ts';

export interface StoredAdminUser extends AdminUserPublic {
  passwordHash: string;
}

export interface DatabaseSchema extends PublicSiteData {
  version: number;
  adminUsers: StoredAdminUser[];
  enquiries: AdmissionEnquiry[];
  contactMessages: ContactMessage[];
  auditLogs: AuditLogEntry[];
}

export const DATA_DIR = path.resolve(process.cwd(), 'data');
export const DB_FILE = path.join(DATA_DIR, 'school_db.json');
export const BACKUPS_DIR = path.join(DATA_DIR, 'backups');
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
export const PDF_UPLOADS_DIR = path.join(UPLOADS_DIR, 'pdfs');
export const IMAGE_UPLOADS_DIR = path.join(UPLOADS_DIR, 'images');

export function ensureDirectories(): void {
  for (const dir of [DATA_DIR, BACKUPS_DIR, UPLOADS_DIR, PDF_UPLOADS_DIR, IMAGE_UPLOADS_DIR]) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }
}

export function createInitialSeed(): DatabaseSchema {
  const now = new Date().toISOString();

  const settings: SiteSettings = {
    schoolName: 'ST. A.B.R. PUBLIC SCHOOL',
    shortName: 'ST. A.B.R. Public School',
    domain: 'stabrpublicschool.in',
    locationLine: 'Renukoot, Sonbhadra, Uttar Pradesh',
    fullAddress: '[Placeholder: Enter Complete Campus Street Address, Murdhwa / Colony], Renukoot, Sonbhadra, Uttar Pradesh — [PIN Code]',
    phonePrimary: '[Placeholder: +91-XXXXXXXXXX]',
    phoneSecondary: '[Placeholder: +91-XXXXXXXXXX]',
    emailPrimary: 'info@stabrpublicschool.in',
    emailSecondary: 'admissions@stabrpublicschool.in',
    officeHours: 'Monday – Saturday · 8:00 AM to 2:30 PM',
    affiliationNo: '[Placeholder — Enter Verified Affiliation No.]',
    schoolCode: '[Placeholder — Enter Verified School Code]',
    udiseCode: '[Placeholder — Enter Verified UDISE Code]',
    affiliatedBoard: 'Central Board of Secondary Education (CBSE)',
    currentSession: '2026 – 27',
    admissionsOpen: true,
    admissionsBannerText: 'Enrol your child at ST. A.B.R. Public School, Renukoot — Online admission enquiries are now open for the upcoming academic session.',
    heroTitle: 'Quality CBSE Education in',
    heroHighlight: 'Renukoot for Holistic Growth',
    heroSubtitle: 'Academic Excellence · Value-Based Learning · All-Round Development',
    heroTagline: 'CBSE Pattern Co-Educational Institution',
    aboutHeading: 'A Co-Educational Institution Dedicated to Excellence in Sonbhadra',
    aboutSummary:
      'ST. A.B.R. Public School, Renukoot, Sonbhadra (U.P.) is committed to nurturing disciplined, curious, and compassionate learners through structured academics, modern learning facilities, and character-first mentorship. (Update full school history and verified accreditation details from Admin Settings.)',
    visionText: 'To nurture confident, ethical, and lifelong learners prepared for a rapidly evolving world.',
    missionText: 'To deliver concept-driven CBSE education anchored in discipline, inquiry, and civic values.',
    valuesText: 'Integrity, Academic Rigour, Respect, Compassion, and Service.',
    principalName: '[Placeholder — Enter Principal Name]',
    principalQualification: '[Placeholder — Enter Qualifications, e.g., M.A., B.Ed.]',
    principalMessage:
      'Welcome to ST. A.B.R. Public School, Renukoot. Our mission is to provide a safe, intellectually stimulating campus where every student discovers their academic and co-curricular potential. Administrators can update this welcome message directly from the Website Settings module.',
    seoTitle: 'ST. A.B.R. Public School | Renukoot, Sonbhadra (U.P.)',
    seoDescription:
      'Official website, CBSE Mandatory Public Disclosure, academics, and online admission enquiry portal for ST. A.B.R. Public School, Renukoot, Sonbhadra, Uttar Pradesh.',
    seoKeywords:
      'ST. A.B.R. Public School, Renukoot School, Sonbhadra CBSE School, stabrpublicschool.in, Admissions Renukoot',
    socialLinks: {
      facebook: '',
      instagram: '',
      youtube: '',
      x: '',
      linkedin: '',
    },
    stats: [
      { id: 'stat-years', label: 'Years of Academic Service', value: 'Update in Admin', isPlaceholder: true },
      { id: 'stat-students', label: 'Enrolled Students', value: 'Update in Admin', isPlaceholder: true },
      { id: 'stat-faculty', label: 'Qualified Educators', value: 'Update in Admin', isPlaceholder: true },
      { id: 'stat-awards', label: 'Recognitions & Honours', value: 'Update in Admin', isPlaceholder: true },
    ],
  };

  const menus: NavMenuItem[] = [
    { id: 'menu-home', label: 'Home', slug: 'home', order: 1, visible: true, subItems: [] },
    {
      id: 'menu-about',
      label: 'About Us',
      slug: 'about',
      order: 2,
      visible: true,
      subItems: [
        { id: 'sub-about-school', label: 'About School', slug: 'about', visible: true },
        { id: 'sub-vision', label: 'Vision & Mission', slug: 'about/vision-mission', visible: true },
        { id: 'sub-principal', label: "Principal's Message", slug: 'about/principal', visible: true },
        { id: 'sub-smc', label: 'School Management Committee', slug: 'about/smc', visible: true },
        { id: 'sub-pta', label: 'Parent-Teacher Association', slug: 'about/pta', visible: true },
      ],
    },
    {
      id: 'menu-academics',
      label: 'Academics',
      slug: 'academics',
      order: 3,
      visible: true,
      subItems: [
        { id: 'sub-acad-overview', label: 'Academic Overview', slug: 'academics', visible: true },
        { id: 'sub-preprimary', label: 'Pre-Primary (Nursery – UKG)', slug: 'academics/pre-primary', visible: true },
        { id: 'sub-primary', label: 'Primary (Class I – V)', slug: 'academics/primary', visible: true },
        { id: 'sub-middle', label: 'Middle (Class VI – VIII)', slug: 'academics/middle', visible: true },
        { id: 'sub-secondary', label: 'Secondary (Class IX – X)', slug: 'academics/secondary', visible: true },
        { id: 'sub-sr-secondary', label: 'Senior Secondary (Class XI – XII)', slug: 'academics/senior-secondary', visible: true },
      ],
    },
    {
      id: 'menu-cocurricular',
      label: 'Co-curricular',
      slug: 'cocurricular',
      order: 4,
      visible: true,
      subItems: [
        { id: 'sub-sports', label: 'Sports & Athletics', slug: 'cocurricular/sports', visible: true },
        { id: 'sub-clubs', label: 'Clubs & Societies', slug: 'cocurricular/clubs', visible: true },
        { id: 'sub-arts', label: 'Performing & Visual Arts', slug: 'cocurricular/arts', visible: true },
        { id: 'sub-houses', label: 'Houses & Competitions', slug: 'cocurricular/houses', visible: true },
      ],
    },
    {
      id: 'menu-disclosure',
      label: 'Mandatory Disclosure',
      slug: 'mandatory-disclosure',
      order: 5,
      visible: true,
      subItems: [
        { id: 'sub-cbse-a', label: 'A. General Information', slug: 'mandatory-disclosure#section-a', visible: true },
        { id: 'sub-cbse-b', label: 'B. Documents & Certificates', slug: 'mandatory-disclosure#section-b', visible: true },
        { id: 'sub-cbse-c', label: 'C. Result & Academics', slug: 'mandatory-disclosure#section-c', visible: true },
        { id: 'sub-cbse-d', label: 'D. Teaching Staff', slug: 'mandatory-disclosure#section-d', visible: true },
        { id: 'sub-cbse-e', label: 'E. School Infrastructure', slug: 'mandatory-disclosure#section-e', visible: true },
      ],
    },
    {
      id: 'menu-admission',
      label: 'Admission',
      slug: 'admission',
      order: 6,
      visible: true,
      subItems: [
        { id: 'sub-adm-process', label: 'Admission Process', slug: 'admission', visible: true },
        { id: 'sub-adm-fees', label: 'Fee Structure & Documents', slug: 'admission/fees', visible: true },
        { id: 'sub-adm-enquiry', label: 'Online Admission Enquiry', slug: 'admission/enquiry', visible: true },
      ],
    },
    { id: 'menu-news', label: 'News', slug: 'news', order: 7, visible: true, subItems: [] },
    { id: 'menu-gallery', label: 'Gallery', slug: 'gallery', order: 8, visible: true, subItems: [] },
    { id: 'menu-contact', label: 'Contact Us', slug: 'contact', order: 9, visible: true, subItems: [] },
  ];

  const pages: CustomPage[] = [
    {
      id: 'page-admission-policy',
      slug: 'admission/fees',
      title: 'Fee Structure & Required Admission Documents',
      sectionCategory: 'admission',
      subtitle: 'Transparent fee schedule and mandatory verification checklist for new applicants.',
      bodyParagraphs: [
        '[Editable Placeholder: Enter the verified session-wise Tuition Fee, Admission Fee, and Annual Charges schedule from the Admin Page Manager or upload the official Fee Structure PDF inside Mandatory Disclosure -> Section C.]',
        'Parents are requested to carry original documents alongside self-attested photocopies at the time of admission verification at the school office in Renukoot.',
      ],
      highlights: [
        'Birth Certificate issued by Municipal Corporation / Gram Panchayat',
        'Transfer Certificate (TC) from the previous school (for Class II onwards)',
        'Previous academic year Progress Report Card',
        'Passport-size photographs of Student and Parents/Guardians',
        'Aadhaar Card copy of Student & Parents (for UDISE / APAAR records)',
      ],
      published: true,
      isPlaceholder: true,
      updatedAt: now,
    },
  ];

  const academics: AcademicWing[] = [
    {
      id: 'acad-preprimary',
      title: 'Pre-Primary Wing',
      gradeRange: 'Nursery – UKG',
      description: 'Foundational literacy, numeracy, motor-skill discovery, and joyful activity-based learning aligned with NCF-FS.',
      subjects: ['Phonics & Language', 'Number Readiness', 'Sensory & Motor Play', 'Art & Storytelling'],
      pedagogyNote: '[Placeholder: Update exact Pre-Primary curriculum summary in Admin -> Academics]',
      curriculumPdfUrl: '',
      order: 1,
      isPlaceholder: true,
    },
    {
      id: 'acad-primary',
      title: 'Primary Wing',
      gradeRange: 'Class I – V',
      description: 'Building core language fluency, mathematical reasoning, environmental awareness, and structured study habits.',
      subjects: ['English', 'Hindi', 'Mathematics', 'EVS', 'Computer Fundamentals', 'General Knowledge'],
      pedagogyNote: '[Placeholder: Update verified Primary Wing textbook list & assessment policy in Admin]',
      curriculumPdfUrl: '',
      order: 2,
      isPlaceholder: true,
    },
    {
      id: 'acad-middle',
      title: 'Middle Wing',
      gradeRange: 'Class VI – VIII',
      description: 'Transitioning to laboratory inquiry, analytical problem solving, coding basics, and project-based CBSE modules.',
      subjects: ['English', 'Hindi', 'Sanskrit / Third Language', 'Mathematics', 'Science', 'Social Science', 'Computer Science'],
      pedagogyNote: '[Placeholder: Update Middle Wing academic calendar & subject choices in Admin]',
      curriculumPdfUrl: '',
      order: 3,
      isPlaceholder: true,
    },
    {
      id: 'acad-secondary',
      title: 'Secondary Wing',
      gradeRange: 'Class IX – X',
      description: 'Comprehensive CBSE Board preparation combining conceptual mastery, practical lab work, and regular internal assessments.',
      subjects: ['English Language & Lit.', 'Hindi Course A/B', 'Mathematics (Std/Basic)', 'Science', 'Social Science', 'IT / Skill Subject'],
      pedagogyNote: '[Placeholder: Update verified CBSE Class IX–X subject codes in Admin]',
      curriculumPdfUrl: '',
      order: 4,
      isPlaceholder: true,
    },
    {
      id: 'acad-sr-secondary',
      title: 'Senior Secondary Wing',
      gradeRange: 'Class XI – XII',
      description: 'Focused academic streams preparing students for CBSE Class XII Board Examinations and higher education pathways.',
      subjects: ['Science (PCM / PCB)', 'Commerce (Accountancy, Business Studies, Economics)', 'Humanities / Electives'],
      pedagogyNote: '[Placeholder: Confirm active Senior Secondary streams & affiliation scope in Admin]',
      curriculumPdfUrl: '',
      order: 5,
      isPlaceholder: true,
    },
  ];

  const cocurricular: CoCurricularActivity[] = [
    {
      id: 'cc-sports',
      title: 'Outdoor Sports & Athletics Programme',
      category: 'Sports & Athletics',
      schedule: '[Placeholder: Update Sports Days / Timings]',
      description: 'Structured physical education, inter-house tournaments, track & field, basketball, badminton, and yoga.',
      coordinator: '[Placeholder: PET Coordinator Name]',
      isPlaceholder: true,
    },
    {
      id: 'cc-clubs',
      title: 'Science, Eco & Literary Clubs',
      category: 'Clubs & Societies',
      schedule: '[Placeholder: Weekly Activity Period]',
      description: 'Hands-on science exhibitions, debate & quiz forums, environmental stewardship, and reading circles.',
      coordinator: '[Placeholder: Club In-Charge]',
      isPlaceholder: true,
    },
    {
      id: 'cc-arts',
      title: 'Music, Classical Dance & Fine Arts',
      category: 'Performing & Visual Arts',
      schedule: '[Placeholder: Activity Schedule]',
      description: 'Creative expression through painting, craft, vocal/instrumental music, and annual stage productions.',
      coordinator: '[Placeholder: Cultural Coordinator]',
      isPlaceholder: true,
    },
    {
      id: 'cc-houses',
      title: 'Inter-House Competitions & Olympiads',
      category: 'Competitions & Houses',
      schedule: 'Throughout Academic Session',
      description: 'Fostering teamwork, leadership, and healthy competition across school houses and national academic olympiads.',
      coordinator: '[Placeholder: House Master / Coordinator]',
      isPlaceholder: true,
    },
  ];

  const teachers: TeacherRecord[] = [
    {
      id: 'tch-1',
      name: '[Placeholder Faculty — Principal]',
      designation: 'Principal',
      category: 'Principal',
      qualification: '[Verify Qualification]',
      subjects: 'Academic Leadership & Administration',
      experience: '[Verify Years]',
      photoUrl: '',
      isPlaceholder: true,
      visible: true,
    },
    {
      id: 'tch-2',
      name: '[Placeholder Faculty — Senior PGT]',
      designation: 'PGT (Subject Placeholder)',
      category: 'PGT',
      qualification: '[Verify M.Sc./M.A., B.Ed.]',
      subjects: '[Verify Subject]',
      experience: '[Verify Years]',
      photoUrl: '',
      isPlaceholder: true,
      visible: true,
    },
    {
      id: 'tch-3',
      name: '[Placeholder Faculty — TGT]',
      designation: 'TGT (Subject Placeholder)',
      category: 'TGT',
      qualification: '[Verify Graduate/PG, B.Ed.]',
      subjects: '[Verify Subject]',
      experience: '[Verify Years]',
      photoUrl: '',
      isPlaceholder: true,
      visible: true,
    },
    {
      id: 'tch-4',
      name: '[Placeholder Faculty — PRT]',
      designation: 'Primary Teacher (PRT)',
      category: 'PRT',
      qualification: '[Verify D.El.Ed. / B.Ed.]',
      subjects: 'Primary Core Subjects',
      experience: '[Verify Years]',
      photoUrl: '',
      isPlaceholder: true,
      visible: true,
    },
  ];

  const facilities: InfrastructureFacility[] = [
    {
      id: 'fac-smart-class',
      title: 'Smart Classrooms',
      iconKey: 'smart_class',
      description: 'Ventilated, well-lit classrooms equipped with audio-visual teaching aids for interactive conceptual learning.',
      capacityOrSpecs: '[Placeholder: Enter No. of Classrooms & Dimensions]',
      imageUrl: '',
      order: 1,
      isPlaceholder: true,
    },
    {
      id: 'fac-science-lab',
      title: 'Science Laboratories',
      iconKey: 'science_lab',
      description: 'Dedicated Physics, Chemistry, and Biology experimental setups supporting CBSE practical curricula.',
      capacityOrSpecs: '[Placeholder: Enter Lab Count & Workstation Capacity]',
      imageUrl: '',
      order: 2,
      isPlaceholder: true,
    },
    {
      id: 'fac-computer-lab',
      title: 'Computer & IT Lab',
      iconKey: 'computer_lab',
      description: 'Modern computing terminals with supervised internet access for coding, digital literacy, and project work.',
      capacityOrSpecs: '[Placeholder: Enter No. of Systems]',
      imageUrl: '',
      order: 3,
      isPlaceholder: true,
    },
    {
      id: 'fac-library',
      title: 'Library & Reading Room',
      iconKey: 'library',
      description: 'Curated collection of reference textbooks, literature, periodicals, and quiet study space.',
      capacityOrSpecs: '[Placeholder: Enter Total Book Volumes & Seating]',
      imageUrl: '',
      order: 4,
      isPlaceholder: true,
    },
    {
      id: 'fac-sports',
      title: 'Sports & Play Area',
      iconKey: 'sports',
      description: 'Outdoor courts and open athletic grounds supporting athletics, team games, and daily physical training.',
      capacityOrSpecs: '[Placeholder: Enter Playground Area in Sq. Mtr.]',
      imageUrl: '',
      order: 5,
      isPlaceholder: true,
    },
    {
      id: 'fac-art-zone',
      title: 'Activity & Art Zone',
      iconKey: 'art_zone',
      description: 'Dedicated studio spaces for fine arts, music, craft workshops, and co-curricular club sessions.',
      capacityOrSpecs: '[Placeholder: Enter Studio Details]',
      imageUrl: '',
      order: 6,
      isPlaceholder: true,
    },
  ];

  const toppers: TopperAchievement[] = [
    {
      id: 'top-1',
      studentName: '[Placeholder — Class X Topper]',
      examClass: 'Class X',
      academicYear: '[Verify Year]',
      scoreOrRank: 'Pending Verification',
      streamOrSubject: 'CBSE Board Examination (Editable in Admin)',
      photoUrl: '',
      isPlaceholder: true,
    },
    {
      id: 'top-2',
      studentName: '[Placeholder — Class XII Topper]',
      examClass: 'Class XII',
      academicYear: '[Verify Year]',
      scoreOrRank: 'Pending Verification',
      streamOrSubject: 'CBSE Board Examination (Editable in Admin)',
      photoUrl: '',
      isPlaceholder: true,
    },
  ];

  const newsEvents: NewsEventItem[] = [
    {
      id: 'news-1',
      title: 'Admissions Open — Online Enquiry Portal Active',
      type: 'News',
      date: now.slice(0, 10),
      summary: 'Parents seeking admission for the upcoming academic session may submit enquiries online or visit the school office in Renukoot.',
      content: 'Prospective parents can complete the Online Admission Enquiry form under the Admission tab. Our admissions office will review applications and coordinate campus visits and interaction schedules.',
      attachmentPdfUrl: '',
      published: true,
      isPlaceholder: false,
    },
    {
      id: 'news-2',
      title: '[Placeholder Notice: Annual Academic Calendar & PTM Schedule]',
      type: 'Circular',
      date: now.slice(0, 10),
      summary: 'Upload verified school circulars and PDF notices from the Admin Events & News module.',
      content: 'This sample circular slot demonstrates live dynamic publishing. Administrators can edit or replace this entry and attach a verified PDF circular.',
      attachmentPdfUrl: '',
      published: true,
      isPlaceholder: true,
    },
    {
      id: 'news-3',
      title: '[Placeholder Event: Annual Sports & Cultural Showcase]',
      type: 'Event',
      date: now.slice(0, 10),
      summary: 'Configure upcoming inter-house competitions, annual day celebrations, and parent workshops in Admin.',
      content: 'Event dates, schedules, and venues managed in the Admin Dashboard immediately reflect here on the public website.',
      attachmentPdfUrl: '',
      published: true,
      isPlaceholder: true,
    },
  ];

  const gallery: GalleryItem[] = [
    {
      id: 'gal-1',
      title: 'School Campus & Academic Block',
      mediaType: 'photo',
      category: 'Campus',
      mediaUrl: '',
      caption: '[Placeholder — Upload verified campus photograph via Admin Gallery]',
      date: now.slice(0, 10),
      isPlaceholder: true,
    },
    {
      id: 'gal-2',
      title: 'Science & Computer Laboratories',
      mediaType: 'photo',
      category: 'Classrooms & Labs',
      mediaUrl: '',
      caption: '[Placeholder — Upload laboratory session photograph via Admin Gallery]',
      date: now.slice(0, 10),
      isPlaceholder: true,
    },
    {
      id: 'gal-3',
      title: 'Annual Cultural & Sports Events',
      mediaType: 'photo',
      category: 'Events & Celebrations',
      mediaUrl: '',
      caption: '[Placeholder — Upload event photograph via Admin Gallery]',
      date: now.slice(0, 10),
      isPlaceholder: true,
    },
    {
      id: 'gal-4',
      title: 'Campus Walkthrough & Co-Curricular Highlights',
      mediaType: 'video',
      category: 'Sports',
      mediaUrl: '',
      caption: '[Placeholder — Add verified YouTube/Video link or upload media in Admin]',
      date: now.slice(0, 10),
      isPlaceholder: true,
    },
  ];

  const cbseGeneralInfo: CbseGeneralField[] = [
    { id: 'gi-1', slNo: 1, information: 'NAME OF THE SCHOOL', details: 'ST. A.B.R. PUBLIC SCHOOL', isPlaceholder: false },
    { id: 'gi-2', slNo: 2, information: 'AFFILIATION NO. (IF APPLICABLE)', details: '[Placeholder — Enter Verified Affiliation No.]', isPlaceholder: true },
    { id: 'gi-3', slNo: 3, information: 'SCHOOL CODE (IF APPLICABLE)', details: '[Placeholder — Enter Verified School Code]', isPlaceholder: true },
    { id: 'gi-4', slNo: 4, information: 'COMPLETE ADDRESS WITH PIN CODE', details: '[Placeholder — Enter Full Address], Renukoot, Sonbhadra, Uttar Pradesh', isPlaceholder: true },
    { id: 'gi-5', slNo: 5, information: 'PRINCIPAL NAME & QUALIFICATION', details: '[Placeholder — Enter Principal Name & Qualification]', isPlaceholder: true },
    { id: 'gi-6', slNo: 6, information: 'SCHOOL EMAIL ID', details: 'info@stabrpublicschool.in', isPlaceholder: false },
    { id: 'gi-7', slNo: 7, information: 'CONTACT DETAILS (LANDLINE/MOBILE)', details: '[Placeholder — Enter Verified Official Phone Number]', isPlaceholder: true },
  ];

  const cbseDocuments: CbseDocumentItem[] = [
    { id: 'doc-1', slNo: 1, section: 'B_DOCUMENTS', title: 'COPIES OF AFFILIATION/UPGRADATION LETTER AND RECENT EXTENSION OF AFFILIATION, IF ANY', documentCode: 'AFFILIATION_LETTER', pdfUrl: '', fileName: '', fileSizeBytes: 0, uploadedAt: '', verifiedStatus: 'Pending Upload' },
    { id: 'doc-2', slNo: 2, section: 'B_DOCUMENTS', title: 'COPIES OF SOCIETIES/TRUST/COMPANY REGISTRATION/RENEWAL CERTIFICATE, AS APPLICABLE', documentCode: 'TRUST_SOCIETY_REG', pdfUrl: '', fileName: '', fileSizeBytes: 0, uploadedAt: '', verifiedStatus: 'Pending Upload' },
    { id: 'doc-3', slNo: 3, section: 'B_DOCUMENTS', title: 'COPY OF NO OBJECTION CERTIFICATE (NOC) ISSUED, IF APPLICABLE, BY THE STATE GOVT./UT', documentCode: 'STATE_NOC', pdfUrl: '', fileName: '', fileSizeBytes: 0, uploadedAt: '', verifiedStatus: 'Pending Upload' },
    { id: 'doc-4', slNo: 4, section: 'B_DOCUMENTS', title: 'COPIES OF RECOGNITION CERTIFICATE UNDER RTE ACT, 2009, AND ITS RENEWAL IF APPLICABLE', documentCode: 'RTE_RECOGNITION', pdfUrl: '', fileName: '', fileSizeBytes: 0, uploadedAt: '', verifiedStatus: 'Pending Upload' },
    { id: 'doc-5', slNo: 5, section: 'B_DOCUMENTS', title: 'COPY OF VALID BUILDING SAFETY CERTIFICATE AS PER THE NATIONAL BUILDING CODE', documentCode: 'BUILDING_SAFETY', pdfUrl: '', fileName: '', fileSizeBytes: 0, uploadedAt: '', verifiedStatus: 'Pending Upload' },
    { id: 'doc-6', slNo: 6, section: 'B_DOCUMENTS', title: 'COPY OF VALID FIRE SAFETY CERTIFICATE ISSUED BY THE COMPETENT AUTHORITY', documentCode: 'FIRE_SAFETY', pdfUrl: '', fileName: '', fileSizeBytes: 0, uploadedAt: '', verifiedStatus: 'Pending Upload' },
    { id: 'doc-7', slNo: 7, section: 'B_DOCUMENTS', title: 'COPY OF THE SELF CERTIFICATION SUBMITTED BY THE SCHOOL FOR AFFILIATION/UPGRADATION/EXTENSION OF AFFILIATION', documentCode: 'DEO_SELF_CERT', pdfUrl: '', fileName: '', fileSizeBytes: 0, uploadedAt: '', verifiedStatus: 'Pending Upload' },
    { id: 'doc-8', slNo: 8, section: 'B_DOCUMENTS', title: 'COPIES OF VALID WATER, HEALTH AND SANITATION CERTIFICATES', documentCode: 'WATER_SANITATION', pdfUrl: '', fileName: '', fileSizeBytes: 0, uploadedAt: '', verifiedStatus: 'Pending Upload' },
    { id: 'doc-9', slNo: 1, section: 'C_ACADEMICS', title: 'FEE STRUCTURE OF THE SCHOOL', documentCode: 'FEE_STRUCTURE', pdfUrl: '', fileName: '', fileSizeBytes: 0, uploadedAt: '', verifiedStatus: 'Pending Upload' },
    { id: 'doc-10', slNo: 2, section: 'C_ACADEMICS', title: 'ANNUAL ACADEMIC CALENDAR', documentCode: 'ACADEMIC_CALENDAR', pdfUrl: '', fileName: '', fileSizeBytes: 0, uploadedAt: '', verifiedStatus: 'Pending Upload' },
    { id: 'doc-11', slNo: 3, section: 'C_ACADEMICS', title: 'LIST OF SCHOOL MANAGEMENT COMMITTEE (SMC)', documentCode: 'SMC_LIST', pdfUrl: '', fileName: '', fileSizeBytes: 0, uploadedAt: '', verifiedStatus: 'Pending Upload' },
    { id: 'doc-12', slNo: 4, section: 'C_ACADEMICS', title: 'LIST OF PARENTS TEACHERS ASSOCIATION (PTA) MEMBERS', documentCode: 'PTA_LIST', pdfUrl: '', fileName: '', fileSizeBytes: 0, uploadedAt: '', verifiedStatus: 'Pending Upload' },
    { id: 'doc-13', slNo: 5, section: 'C_ACADEMICS', title: 'LAST THREE-YEAR RESULT OF THE BOARD EXAMINATION AS PER APPLICABILITY', documentCode: 'BOARD_RESULTS_PDF', pdfUrl: '', fileName: '', fileSizeBytes: 0, uploadedAt: '', verifiedStatus: 'Pending Upload' },
  ];

  const boardResults: CbseBoardResultRow[] = [
    { id: 'br-x-1', examClass: 'Class X', slNo: 1, year: '[Year 1]', registeredStudents: '[Placeholder]', passedStudents: '[Placeholder]', passPercentage: '[Pending]', remarks: 'Edit in Admin -> CBSE Disclosure', isPlaceholder: true },
    { id: 'br-x-2', examClass: 'Class X', slNo: 2, year: '[Year 2]', registeredStudents: '[Placeholder]', passedStudents: '[Placeholder]', passPercentage: '[Pending]', remarks: 'Edit in Admin -> CBSE Disclosure', isPlaceholder: true },
    { id: 'br-x-3', examClass: 'Class X', slNo: 3, year: '[Year 3]', registeredStudents: '[Placeholder]', passedStudents: '[Placeholder]', passPercentage: '[Pending]', remarks: 'Edit in Admin -> CBSE Disclosure', isPlaceholder: true },
    { id: 'br-xii-1', examClass: 'Class XII', slNo: 1, year: '[Year 1]', registeredStudents: '[Placeholder]', passedStudents: '[Placeholder]', passPercentage: '[Pending]', remarks: 'Edit in Admin -> CBSE Disclosure', isPlaceholder: true },
    { id: 'br-xii-2', examClass: 'Class XII', slNo: 2, year: '[Year 2]', registeredStudents: '[Placeholder]', passedStudents: '[Placeholder]', passPercentage: '[Pending]', remarks: 'Edit in Admin -> CBSE Disclosure', isPlaceholder: true },
    { id: 'br-xii-3', examClass: 'Class XII', slNo: 3, year: '[Year 3]', registeredStudents: '[Placeholder]', passedStudents: '[Placeholder]', passPercentage: '[Pending]', remarks: 'Edit in Admin -> CBSE Disclosure', isPlaceholder: true },
  ];

  const staffSummary: CbseStaffSummaryRow[] = [
    { id: 'st-1', slNo: 1, information: 'PRINCIPAL', details: '[Placeholder — Enter Count / Name]', isPlaceholder: true },
    { id: 'st-2', slNo: 2, information: 'TOTAL NO. OF TEACHERS (PGT / TGT / PRT)', details: '[Placeholder — Enter Verified Count]', isPlaceholder: true },
    { id: 'st-3', slNo: 3, information: 'TEACHERS SECTION RATIO', details: '[Placeholder — e.g., 1:1.5]', isPlaceholder: true },
    { id: 'st-4', slNo: 4, information: 'DETAILS OF SPECIAL EDUCATOR', details: '[Placeholder — Enter Name & Qualification]', isPlaceholder: true },
    { id: 'st-5', slNo: 5, information: 'DETAILS OF COUNSELLOR AND WELLNESS TEACHER', details: '[Placeholder — Enter Name & Qualification]', isPlaceholder: true },
  ];

  const infrastructureSummary: CbseInfrastructureRow[] = [
    { id: 'inf-1', slNo: 1, information: 'TOTAL CAMPUS AREA OF THE SCHOOL (IN SQ MTR)', details: '[Placeholder — Enter Verified Area]', isPlaceholder: true },
    { id: 'inf-2', slNo: 2, information: 'NO. AND SIZE OF THE CLASS ROOMS (IN SQ MTR)', details: '[Placeholder — Enter Count & Size]', isPlaceholder: true },
    { id: 'inf-3', slNo: 3, information: 'NO. AND SIZE OF LABORATORIES INCLUDING COMPUTER LABS (IN SQ MTR)', details: '[Placeholder — Enter Labs & Size]', isPlaceholder: true },
    { id: 'inf-4', slNo: 4, information: 'INTERNET FACILITY (Y/N)', details: '[Placeholder — Yes / No]', isPlaceholder: true },
    { id: 'inf-5', slNo: 5, information: 'NO. OF GIRLS TOILETS', details: '[Placeholder — Enter Count]', isPlaceholder: true },
    { id: 'inf-6', slNo: 6, information: 'NO. OF BOYS TOILETS', details: '[Placeholder — Enter Count]', isPlaceholder: true },
    { id: 'inf-7', slNo: 7, information: 'LINK OF YOUTUBE VIDEO OF THE INSPECTION OF SCHOOL COVERING THE INFRASTRUCTURE OF THE SCHOOL', details: '[Placeholder — Add Verified Inspection Video URL]', isPlaceholder: true },
  ];

  const committees: CommitteeMember[] = [
    { id: 'com-smc-1', committeeType: 'SMC', name: '[Placeholder — SMC Chairperson]', designation: 'Chairperson', representation: 'Management Representative', contactOrNotes: 'Editable in Admin -> PTA & Committee', isPlaceholder: true },
    { id: 'com-smc-2', committeeType: 'SMC', name: '[Placeholder — Member Secretary]', designation: 'Member Secretary', representation: 'Principal (Ex-Officio)', contactOrNotes: 'Editable in Admin -> PTA & Committee', isPlaceholder: true },
    { id: 'com-pta-1', committeeType: 'PTA', name: '[Placeholder — PTA President]', designation: 'President', representation: 'Parent Representative', contactOrNotes: 'Editable in Admin -> PTA & Committee', isPlaceholder: true },
    { id: 'com-pta-2', committeeType: 'PTA', name: '[Placeholder — PTA Secretary]', designation: 'Secretary', representation: 'Teacher Representative', contactOrNotes: 'Editable in Admin -> PTA & Committee', isPlaceholder: true },
  ];

  return {
    version: 1,
    settings,
    menus,
    pages,
    teachers,
    academics,
    cocurricular,
    newsEvents,
    gallery,
    toppers,
    cbse: {
      generalInfo: cbseGeneralInfo,
      documents: cbseDocuments,
      boardResults,
      staffSummary,
      infrastructureSummary,
    },
    committees,
    facilities,
    adminUsers: [],
    enquiries: [],
    contactMessages: [],
    auditLogs: [],
  };
}

let cachedDb: DatabaseSchema | null = null;

export function loadDb(): DatabaseSchema {
  ensureDirectories();
  if (cachedDb) return cachedDb;
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      const parsed = JSON.parse(raw) as DatabaseSchema;
      cachedDb = parsed;
      return parsed;
    } catch {
      // Fallback to fresh seed if corrupted
    }
  }
  const seed = createInitialSeed();
  saveDb(seed);
  return seed;
}

export function saveDb(db: DatabaseSchema): void {
  ensureDirectories();
  const tmpFile = `${DB_FILE}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpFile, DB_FILE);
  cachedDb = db;
}

export function createBackupSnapshot(reason = 'manual'): {
  filename: string;
  createdAt: string;
  sizeBytes: number;
} {
  ensureDirectories();
  const db = loadDb();
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const safeReason = reason.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) || 'snapshot';
  const filename = `stabr_backup_${stamp}_${safeReason}.json`;
  const target = path.join(BACKUPS_DIR, filename);
  const content = JSON.stringify(db, null, 2);
  fs.writeFileSync(target, content, 'utf8');
  return {
    filename,
    createdAt: new Date().toISOString(),
    sizeBytes: Buffer.byteLength(content, 'utf8'),
  };
}

export function listBackupSnapshots(): Array<{
  filename: string;
  sizeBytes: number;
  createdAt: string;
}> {
  ensureDirectories();
  const files = fs
    .readdirSync(BACKUPS_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .reverse();
  return files.map((filename) => {
    const full = path.join(BACKUPS_DIR, filename);
    const stat = fs.statSync(full);
    return {
      filename,
      sizeBytes: stat.size,
      createdAt: stat.mtime.toISOString(),
    };
  });
}

export function toPublicSiteData(db: DatabaseSchema): PublicSiteData {
  return {
    settings: db.settings,
    menus: [...db.menus].sort((a, b) => a.order - b.order),
    pages: db.pages.filter((p) => p.published),
    teachers: db.teachers.filter((t) => t.visible),
    academics: [...db.academics].sort((a, b) => a.order - b.order),
    cocurricular: db.cocurricular,
    newsEvents: db.newsEvents.filter((n) => n.published),
    gallery: db.gallery,
    toppers: db.toppers,
    cbse: db.cbse,
    committees: db.committees,
    facilities: [...db.facilities].sort((a, b) => a.order - b.order),
  };
}

export function appendAuditLog(
  db: DatabaseSchema,
  actorEmail: string,
  actorRole: AdminRole | string,
  action: string,
  target: string
): void {
  db.auditLogs.unshift({
    id: `log-${crypto.randomUUID().slice(0, 8)}`,
    timestamp: new Date().toISOString(),
    actorEmail,
    actorRole,
    action,
    target,
  });
  if (db.auditLogs.length > 200) {
    db.auditLogs = db.auditLogs.slice(0, 200);
  }
}
