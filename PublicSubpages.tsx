import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Download,
  FileText,
  Mail,
  MapPin,
  Phone,
  Send,
  Users,
  X,
} from 'lucide-react';
import type { CustomPage, PublicSiteData } from '../../types/school.ts';
import { CampusBuildingIllustration } from '../CampusArtwork.tsx';

interface SubpageProps {
  data: PublicSiteData;
  route: string;
  onNavigate: (route: string) => void;
}

const PageBanner: React.FC<{ kicker: string; title: string; subtitle: string }> = ({
  kicker,
  title,
  subtitle,
}) => (
  <div className="bg-[#0E1F3D] text-white border-b-4 border-[#C89B3C]">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <p className="text-xs font-semibold uppercase tracking-widest text-[#E7C675]">{kicker}</p>
      <h1 className="font-serif text-3xl sm:text-4xl font-bold mt-2">{title}</h1>
      <p className="text-sm sm:text-base text-slate-300 mt-2 max-w-3xl">{subtitle}</p>
    </div>
  </div>
);

export const AboutPage: React.FC<SubpageProps> = ({ data, route, onNavigate }) => {
  const { settings, committees, teachers } = data;
  const sub = route.split('/')[1] || 'school';

  const tabs = [
    { key: 'school', label: 'About School', route: 'about' },
    { key: 'vision-mission', label: 'Vision & Mission', route: 'about/vision-mission' },
    { key: 'principal', label: "Principal's Desk", route: 'about/principal' },
    { key: 'smc', label: 'School Management Committee', route: 'about/smc' },
    { key: 'pta', label: 'Parent-Teacher Association', route: 'about/pta' },
  ];

  const smcMembers = committees.filter((c) => c.committeeType === 'SMC');
  const ptaMembers = committees.filter((c) => c.committeeType === 'PTA');

  return (
    <div className="bg-slate-50 min-h-screen">
      <PageBanner
        kicker={`About Us · ${settings.locationLine}`}
        title={settings.schoolName}
        subtitle={settings.aboutHeading}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-wrap gap-2 mb-8 border-b border-slate-200 pb-4">
          {tabs.map((tab) => {
            const active = (sub === 'school' && tab.key === 'school') || sub === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => onNavigate(tab.route)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#7A1120] text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:border-[#7A1120]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {(sub === 'school' || sub === 'vision-mission') && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5">
              <CampusBuildingIllustration
                schoolName={settings.schoolName}
                location={settings.locationLine}
              />
            </div>
            <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#0E1F3D]">
                  Institutional Profile
                </h2>
                <p className="text-slate-600 mt-3 leading-relaxed">{settings.aboutSummary}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-5 border-t border-slate-200">
                <div>
                  <h3 className="text-sm font-bold text-[#7A1120]">Our Vision</h3>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{settings.visionText}</p>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#7A1120]">Our Mission</h3>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{settings.missionText}</p>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#7A1120]">Core Values</h3>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{settings.valuesText}</p>
                </div>
              </div>
              <div className="pt-5 border-t border-slate-200">
                <h3 className="text-sm font-bold text-[#0E1F3D] mb-3">
                  Faculty Leadership & Teaching Staff ({teachers.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {teachers.map((t) => (
                    <div key={t.id} className="p-3.5 rounded-lg border border-slate-200 bg-slate-50">
                      <p className="text-sm font-bold text-[#0E1F3D]">{t.name}</p>
                      <p className="text-xs text-[#7A1120] font-medium">
                        {t.designation} · {t.qualification}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">{t.subjects}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {sub === 'principal' && (
          <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-10 max-w-4xl space-y-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#7A1120]">
              From the Principal's Desk
            </p>
            <h2 className="font-serif text-2xl font-bold text-[#0E1F3D]">
              {settings.principalName}
            </h2>
            <p className="text-xs text-slate-500 font-mono">{settings.principalQualification}</p>
            <p className="text-slate-700 leading-relaxed pt-3 border-t border-slate-200 whitespace-pre-line">
              {settings.principalMessage}
            </p>
          </div>
        )}

        {(sub === 'smc' || sub === 'pta') && (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h2 className="font-serif text-xl font-bold text-[#0E1F3D]">
                {sub === 'smc'
                  ? 'School Management Committee (SMC)'
                  : 'Parent-Teacher Association (PTA)'}
              </h2>
              <span className="text-xs text-slate-500 font-mono">STATUTORY BODY</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#0E1F3D] text-white text-xs uppercase">
                  <tr>
                    <th className="px-5 py-3">Member Name</th>
                    <th className="px-5 py-3">Designation</th>
                    <th className="px-5 py-3">Representation</th>
                    <th className="px-5 py-3">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {(sub === 'smc' ? smcMembers : ptaMembers).map((m) => (
                    <tr key={m.id}>
                      <td className="px-5 py-3.5 font-semibold text-[#0E1F3D]">{m.name}</td>
                      <td className="px-5 py-3.5 text-[#7A1120] font-medium">{m.designation}</td>
                      <td className="px-5 py-3.5 text-slate-700">{m.representation}</td>
                      <td className="px-5 py-3.5 text-xs text-slate-500">{m.contactOrNotes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const AcademicsPage: React.FC<SubpageProps> = ({ data, route }) => {
  const { academics, settings } = data;
  const wingFilter = route.split('/')[1] || '';

  return (
    <div className="bg-slate-50 min-h-screen">
      <PageBanner
        kicker={`Academics · ${settings.affiliatedBoard}`}
        title="Academic Programmes & CBSE Curriculum"
        subtitle="Structured learning wings designed to build strong conceptual foundations from Pre-Primary through Senior Secondary."
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        {academics.map((wing, idx) => {
          const isHighlighted =
            wingFilter && wing.title.toLowerCase().replace(/\s+/g, '-').includes(wingFilter);
          return (
            <div
              key={wing.id}
              className={`bg-white rounded-xl border p-6 sm:p-7 ${
                isHighlighted ? 'border-[#7A1120] ring-2 ring-[#7A1120]/15' : 'border-slate-200'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <span className="text-xs font-mono text-[#7A1120] font-semibold">
                    0{idx + 1} · {wing.gradeRange}
                  </span>
                  <h2 className="font-serif text-2xl font-bold text-[#0E1F3D] mt-1">
                    {wing.title}
                  </h2>
                </div>
                {wing.curriculumPdfUrl ? (
                  <a
                    href={wing.curriculumPdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#7A1120] text-white text-xs font-semibold whitespace-nowrap shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Syllabus PDF</span>
                  </a>
                ) : (
                  <span className="text-xs text-slate-400 font-mono">Syllabus PDF: Admin Editable</span>
                )}
              </div>

              <p className="text-sm text-slate-600 mt-4 leading-relaxed">{wing.description}</p>
              <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold text-[#0E1F3D] uppercase tracking-wider">
                    Core Subjects & Learning Areas
                  </p>
                  <p className="text-sm text-slate-700 mt-1.5">{wing.subjects.join(' · ')}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#0E1F3D] uppercase tracking-wider">
                    Curriculum Note
                  </p>
                  <p className="text-xs text-slate-500 mt-1.5">{wing.pedagogyNote}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const CoCurricularPage: React.FC<SubpageProps> = ({ data }) => {
  const [filter, setFilter] = useState<string>('All');
  const categories = [
    'All',
    'Sports & Athletics',
    'Clubs & Societies',
    'Performing & Visual Arts',
    'Competitions & Houses',
  ];

  const items =
    filter === 'All'
      ? data.cocurricular
      : data.cocurricular.filter((c) => c.category === filter);

  return (
    <div className="bg-slate-50 min-h-screen">
      <PageBanner
        kicker="Beyond the Classroom"
        title="Co-Curricular Activities & Student Clubs"
        subtitle="Developing teamwork, physical fitness, creative expression, and leadership alongside academic rigour."
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-wrap gap-2 mb-8">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                filter === cat
                  ? 'bg-[#7A1120] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:border-[#7A1120]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {items.map((item) => (
            <div key={item.id} className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-semibold text-[#7A1120]">{item.category}</span>
                <span>{item.schedule}</span>
              </div>
              <h2 className="font-serif text-xl font-bold text-[#0E1F3D]">{item.title}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
              <p className="text-xs text-slate-500 pt-2 border-t border-slate-100">
                Coordinator: {item.coordinator}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const AdmissionPage: React.FC<SubpageProps> = ({ data, route }) => {
  const { settings, pages } = data;
  const sub = route.split('/')[1] || 'process';
  const feePage = pages.find((p) => p.slug === 'admission/fees');

  const [csrfToken, setCsrfToken] = useState('');
  const [form, setForm] = useState({
    studentName: '',
    parentName: '',
    applyingForClass: 'Nursery',
    academicSession: settings.currentSession,
    phone: '',
    email: '',
    previousSchool: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [referenceId, setReferenceId] = useState('');

  useEffect(() => {
    fetch('/api/public/csrf')
      .then((r) => r.json())
      .then((d) => setCsrfToken(d.csrfToken || ''))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/public/enquiries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Public-CSRF': csrfToken,
        },
        body: JSON.stringify({ ...form, csrfToken }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Unable to submit enquiry.');
      } else {
        setReferenceId(json.referenceId);
        setForm({
          studentName: '',
          parentName: '',
          applyingForClass: 'Nursery',
          academicSession: settings.currentSession,
          phone: '',
          email: '',
          previousSchool: '',
          message: '',
        });
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      <PageBanner
        kicker={`Admissions · Session ${settings.currentSession}`}
        title="Admissions & Online Enquiry"
        subtitle={settings.admissionsBannerText}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Process & Checklist */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
            <h2 className="font-serif text-xl font-bold text-[#0E1F3D]">Admission Steps</h2>
            <ol className="space-y-3 text-sm text-slate-700">
              <li className="flex gap-3">
                <span className="font-mono font-bold text-[#7A1120]">01.</span>
                <span>Submit the Online Admission Enquiry form or collect the prospectus from the school office in Renukoot.</span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono font-bold text-[#7A1120]">02.</span>
                <span>Admissions desk contacts parents to schedule an interaction and campus visit.</span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono font-bold text-[#7A1120]">03.</span>
                <span>Verification of original Birth Certificate, Transfer Certificate, and report cards.</span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono font-bold text-[#7A1120]">04.</span>
                <span>Fee deposit confirmation and enrolment into the academic wing.</span>
              </li>
            </ol>
          </div>

          {feePage && (
            <div className={`bg-white rounded-xl border p-6 space-y-3 ${sub === 'fees' ? 'border-[#7A1120]' : 'border-slate-200'}`}>
              <h3 className="font-serif text-lg font-bold text-[#0E1F3D]">{feePage.title}</h3>
              {feePage.bodyParagraphs.map((p, i) => (
                <p key={i} className="text-xs text-slate-600 leading-relaxed">{p}</p>
              ))}
              {feePage.highlights.length > 0 && (
                <ul className="space-y-1.5 pt-2 border-t border-slate-100 text-xs text-slate-700">
                  {feePage.highlights.map((h, i) => (
                    <li key={i}>• {h}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Right Online Admission Enquiry Form */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6 sm:p-8">
          <h2 className="font-serif text-2xl font-bold text-[#0E1F3D]">
            Online Admission Enquiry Form
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            All enquiries are routed directly to the {settings.shortName} Admissions Office.
          </p>

          {referenceId ? (
            <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-6 space-y-3">
              <div className="flex items-center gap-2 text-emerald-800 font-bold">
                <CheckCircle2 className="w-5 h-5" />
                <span>Admission Enquiry Submitted Successfully</span>
              </div>
              <p className="text-sm text-emerald-900">
                Your enquiry reference number is{' '}
                <span className="font-mono font-bold">{referenceId}</span>. Our admissions office will contact you shortly.
              </p>
              <button
                type="button"
                onClick={() => setReferenceId('')}
                className="px-4 py-2 rounded-lg bg-[#0E1F3D] text-white text-xs font-semibold cursor-pointer"
              >
                Submit Another Enquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {error && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Student Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.studentName}
                    onChange={(e) => setForm({ ...form, studentName: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#7A1120]"
                    placeholder="Enter student name"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Parent / Guardian Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.parentName}
                    onChange={(e) => setForm({ ...form, parentName: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#7A1120]"
                    placeholder="Enter parent name"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Applying for Class *
                  </label>
                  <select
                    value={form.applyingForClass}
                    onChange={(e) => setForm({ ...form, applyingForClass: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:border-[#7A1120]"
                  >
                    {[
                      'Nursery',
                      'LKG',
                      'UKG',
                      'Class I',
                      'Class II',
                      'Class III',
                      'Class IV',
                      'Class V',
                      'Class VI',
                      'Class VII',
                      'Class VIII',
                      'Class IX',
                      'Class X',
                      'Class XI (Science)',
                      'Class XI (Commerce)',
                      'Class XI (Humanities)',
                      'Class XII',
                    ].map((cls) => (
                      <option key={cls} value={cls}>
                        {cls}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Academic Session
                  </label>
                  <input
                    type="text"
                    value={form.academicSession}
                    onChange={(e) => setForm({ ...form, academicSession: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#7A1120]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#7A1120]"
                    placeholder="10-digit mobile number"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#7A1120]"
                    placeholder="parent@example.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Previous School Attended (if applicable)
                </label>
                <input
                  type="text"
                  value={form.previousSchool}
                  onChange={(e) => setForm({ ...form, previousSchool: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#7A1120]"
                  placeholder="School name & city"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Questions or Additional Notes
                </label>
                <textarea
                  rows={3}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#7A1120]"
                  placeholder="Transport requirement, stream preference, or preferred call time..."
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-6 py-3 rounded-lg bg-[#7A1120] hover:bg-[#5C0B17] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'Submitting Enquiry...' : 'Submit Admission Enquiry'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export const NewsEventsPage: React.FC<SubpageProps> = ({ data }) => {
  const [filter, setFilter] = useState('All');
  const items =
    filter === 'All'
      ? data.newsEvents
      : data.newsEvents.filter((n) => n.type === filter);

  return (
    <div className="bg-slate-50 min-h-screen">
      <PageBanner
        kicker="Notices & Campus Updates"
        title="News, Circulars & Events"
        subtitle="Stay informed with official announcements, academic schedules, and school celebrations."
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-wrap gap-2 mb-8">
          {['All', 'News', 'Circular', 'Event'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilter(t)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                filter === t
                  ? 'bg-[#7A1120] text-white'
                  : 'bg-white border border-slate-200 text-slate-700'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {items.map((item) => (
            <article key={item.id} className="bg-white rounded-xl border border-slate-200 p-6 space-y-2.5">
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                  <Calendar className="w-3.5 h-3.5 text-[#7A1120]" />
                  {item.date}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#0E1F3D]">{item.type}</span>
              </div>
              <h2 className="font-serif text-xl font-bold text-[#0E1F3D]">{item.title}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{item.content || item.summary}</p>
              {item.attachmentPdfUrl && (
                <div className="pt-2">
                  <a
                    href={item.attachmentPdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#7A1120] text-white text-xs font-semibold"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Open Attached Circular PDF</span>
                  </a>
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};

export const GalleryPage: React.FC<SubpageProps> = ({ data }) => {
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState<{ title: string; caption: string; url: string } | null>(null);
  const categories = ['All', 'Campus', 'Classrooms & Labs', 'Events & Celebrations', 'Sports', 'Achievements'];

  const items =
    filter === 'All'
      ? data.gallery
      : data.gallery.filter((g) => g.category === filter);

  return (
    <div className="bg-slate-50 min-h-screen">
      <PageBanner
        kicker="Campus Showcase"
        title="Photo & Video Gallery"
        subtitle="Explore campus facilities, student activities, and annual school milestones."
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-wrap gap-2 mb-8">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                filter === cat
                  ? 'bg-[#7A1120] text-white'
                  : 'bg-white border border-slate-200 text-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <div key={item.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              {item.mediaUrl && item.mediaType === 'photo' ? (
                <button
                  type="button"
                  onClick={() => setSelected({ title: item.title, caption: item.caption, url: item.mediaUrl })}
                  className="w-full h-52 overflow-hidden cursor-pointer"
                >
                  <img
                    src={item.mediaUrl}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-200"
                  />
                </button>
              ) : (
                <div className="h-52 bg-gradient-to-br from-[#0E1F3D] to-[#7A1120] p-6 flex flex-col justify-between text-white">
                  <span className="text-xs font-mono text-[#E7C675] uppercase">
                    {item.mediaType === 'video' ? 'Video Entry' : 'Photo Slot'}
                  </span>
                  <div>
                    <h3 className="font-serif text-lg font-bold">{item.title}</h3>
                    {item.mediaType === 'video' && item.mediaUrl && (
                      <a
                        href={item.mediaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block mt-2 text-xs font-semibold text-[#E7C675] underline"
                      >
                        Open Video Link
                      </a>
                    )}
                  </div>
                </div>
              )}
              <div className="p-4">
                <p className="text-xs text-slate-500">
                  {item.category} · {item.date}
                </p>
                <p className="text-sm font-bold text-[#0E1F3D] mt-1">{item.title}</p>
                <p className="text-xs text-slate-600 mt-1">{item.caption}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white rounded-xl max-w-3xl w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200">
              <h3 className="font-bold text-sm text-[#0E1F3D]">{selected.title}</h3>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <img
              src={selected.url}
              alt={selected.title}
              referrerPolicy="no-referrer"
              className="w-full max-h-[70vh] object-contain bg-slate-950"
            />
            <p className="px-5 py-3 text-xs text-slate-600">{selected.caption}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export const ContactPage: React.FC<SubpageProps> = ({ data }) => {
  const { settings } = data;
  const [csrfToken, setCsrfToken] = useState('');
  const [form, setForm] = useState({ name: '', phone: '', email: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [sentRef, setSentRef] = useState('');

  useEffect(() => {
    fetch('/api/public/csrf')
      .then((r) => r.json())
      .then((d) => setCsrfToken(d.csrfToken || ''))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSending(true);
    try {
      const res = await fetch('/api/public/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Public-CSRF': csrfToken,
        },
        body: JSON.stringify({ ...form, csrfToken }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Could not send message.');
      } else {
        setSentRef(json.referenceId);
        setForm({ name: '', phone: '', email: '', subject: '', message: '' });
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      <PageBanner
        kicker="Campus Office"
        title="Contact Us"
        subtitle={`Reach out to ${settings.schoolName}, ${settings.locationLine} for academic, administrative, or transport enquiries.`}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
            <h2 className="font-serif text-xl font-bold text-[#0E1F3D]">School Address & Desk</h2>
            <div className="space-y-3 text-sm text-slate-700">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#7A1120] shrink-0 mt-0.5" />
                <span>{settings.fullAddress}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-[#7A1120] shrink-0" />
                <span className="tabular-nums">
                  {settings.phonePrimary} · {settings.phoneSecondary}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-[#7A1120] shrink-0" />
                <span>{settings.emailPrimary}</span>
              </div>
              <div className="flex items-center gap-3">
                <Users className="w-5 h-5 text-[#7A1120] shrink-0" />
                <span>{settings.officeHours}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6 sm:p-8">
          <h2 className="font-serif text-2xl font-bold text-[#0E1F3D]">Send a Message</h2>
          {sentRef ? (
            <div className="mt-5 p-5 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2">
              <p className="font-bold text-emerald-800">Message Received ({sentRef})</p>
              <p className="text-sm text-emerald-900">Thank you for contacting {settings.shortName}.</p>
              <button
                type="button"
                onClick={() => setSentRef('')}
                className="px-4 py-2 rounded-lg bg-[#0E1F3D] text-white text-xs font-semibold cursor-pointer"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {error && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                  {error}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your Name *"
                  className="rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#7A1120]"
                />
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="Phone Number"
                  className="rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#7A1120]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="Email Address"
                  className="rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#7A1120]"
                />
                <input
                  type="text"
                  required
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="Subject *"
                  className="rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#7A1120]"
                />
              </div>
              <textarea
                rows={4}
                required
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Write your message *"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#7A1120]"
              />
              <button
                type="submit"
                disabled={sending}
                className="px-6 py-3 rounded-lg bg-[#7A1120] hover:bg-[#5C0B17] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>{sending ? 'Sending...' : 'Send Message'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export const CustomDynamicPage: React.FC<{ page: CustomPage }> = ({ page }) => {
  return (
    <div className="bg-slate-50 min-h-screen">
      <PageBanner
        kicker={`Page · ${page.sectionCategory}`}
        title={page.title}
        subtitle={page.subtitle}
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-5">
          {page.bodyParagraphs.map((para, idx) => (
            <p key={idx} className="text-slate-700 leading-relaxed text-[15px]">
              {para}
            </p>
          ))}
          {page.highlights.length > 0 && (
            <div className="pt-4 border-t border-slate-200">
              <h2 className="text-sm font-bold text-[#0E1F3D] mb-2">Key Points</h2>
              <ul className="space-y-1.5 text-sm text-slate-700">
                {page.highlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <BookOpen className="w-4 h-4 text-[#7A1120] shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
