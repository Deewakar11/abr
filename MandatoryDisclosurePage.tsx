import React from 'react';
import { Download, ExternalLink, FileCheck2, FileClock, ShieldCheck } from 'lucide-react';
import type { PublicSiteData } from '../../types/school.ts';

interface MandatoryDisclosurePageProps {
  data: PublicSiteData;
  anchorSection?: string;
}

export const MandatoryDisclosurePage: React.FC<MandatoryDisclosurePageProps> = ({ data }) => {
  const { cbse, teachers, settings } = data;
  const sectionBDocs = cbse.documents.filter((d) => d.section === 'B_DOCUMENTS');
  const sectionCDocs = cbse.documents.filter((d) => d.section === 'C_ACADEMICS');
  const classXResults = cbse.boardResults.filter((r) => r.examClass === 'Class X');
  const classXIIResults = cbse.boardResults.filter((r) => r.examClass === 'Class XII');

  const isExternalHttpUrl = (val: string) => /^https?:\/\//i.test(val.trim());

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Page Banner */}
      <div className="bg-[#0E1F3D] text-white border-b-4 border-[#C89B3C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#E7C675]">
            CBSE Appendix IX · Revised Format
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold mt-2">
            Mandatory Public Disclosure
          </h1>
          <p className="text-sm text-slate-300 mt-2 max-w-3xl">
            Official statutory disclosure portal for {settings.schoolName}, {settings.locationLine}. All records and PDF certificates below are dynamically managed by the school compliance office.
          </p>

          {/* Section Quick Jump Links */}
          <div className="flex flex-wrap items-center gap-2 mt-6">
            {[
              { id: 'section-a', label: 'A. General Information' },
              { id: 'section-b', label: 'B. Documents & Certificates' },
              { id: 'section-c', label: 'C. Result & Academics' },
              { id: 'section-d', label: 'D. Staff (Teaching)' },
              { id: 'section-e', label: 'E. School Infrastructure' },
            ].map((sec) => (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                className="px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-[#7A1120] text-xs font-medium text-white transition-colors whitespace-nowrap"
              >
                {sec.label}
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        {/* SECTION A: GENERAL INFORMATION */}
        <section id="section-a" className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-4">
            <h2 className="font-serif text-xl font-bold text-[#0E1F3D]">
              A. General Information
            </h2>
            <span className="text-xs text-slate-500 font-mono">APPENDIX-IX · SEC A</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#0E1F3D] text-white text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3 w-20">Sl. No.</th>
                  <th className="px-5 py-3">Information</th>
                  <th className="px-5 py-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {cbse.generalInfo.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono tabular-nums text-slate-500">{row.slNo}</td>
                    <td className="px-5 py-3.5 font-semibold text-[#0E1F3D]">{row.information}</td>
                    <td className="px-5 py-3.5 text-slate-700">
                      {row.details}
                      {row.isPlaceholder && (
                        <span className="ml-2 text-xs text-amber-700 font-medium">
                          (Editable Placeholder)
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* SECTION B: DOCUMENTS AND INFORMATION */}
        <section id="section-b" className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-4">
            <h2 className="font-serif text-xl font-bold text-[#0E1F3D]">
              B. Documents and Information
            </h2>
            <span className="text-xs text-slate-500 font-mono">VERIFIED PDF CERTIFICATES</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#0E1F3D] text-white text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3 w-20">Sl. No.</th>
                  <th className="px-5 py-3">Documents / Information</th>
                  <th className="px-5 py-3 w-44">Status</th>
                  <th className="px-5 py-3 w-48 text-right">Document Link</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {sectionBDocs.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono tabular-nums text-slate-500">{doc.slNo}</td>
                    <td className="px-5 py-3.5 font-medium text-[#0E1F3D]">{doc.title}</td>
                    <td className="px-5 py-3.5 text-xs">
                      {doc.pdfUrl ? (
                        <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                          <FileCheck2 className="w-4 h-4" />
                          <span>Uploaded</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 font-medium text-amber-700">
                          <FileClock className="w-4 h-4" />
                          <span>Pending Upload</span>
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {doc.pdfUrl ? (
                        <a
                          href={doc.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#7A1120] hover:bg-[#5C0B17] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>View PDF</span>
                        </a>
                      ) : (
                        <span className="text-xs text-slate-400">Awaiting Admin PDF</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* SECTION C: RESULT AND ACADEMICS */}
        <section id="section-c" className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-4">
            <h2 className="font-serif text-xl font-bold text-[#0E1F3D]">
              C. Result and Academics
            </h2>
            <span className="text-xs text-slate-500 font-mono">APPENDIX-IX · SEC C</span>
          </div>

          {/* C.1 Academic Documents */}
          <div className="overflow-x-auto border-b border-slate-200">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#0E1F3D] text-white text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3 w-20">Sl. No.</th>
                  <th className="px-5 py-3">Documents / Information</th>
                  <th className="px-5 py-3 w-44">Status</th>
                  <th className="px-5 py-3 w-48 text-right">Document Link</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {sectionCDocs.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono tabular-nums text-slate-500">{doc.slNo}</td>
                    <td className="px-5 py-3.5 font-medium text-[#0E1F3D]">{doc.title}</td>
                    <td className="px-5 py-3.5 text-xs">
                      {doc.pdfUrl ? (
                        <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                          <FileCheck2 className="w-4 h-4" />
                          <span>Uploaded</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 font-medium text-amber-700">
                          <FileClock className="w-4 h-4" />
                          <span>Pending Upload</span>
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {doc.pdfUrl ? (
                        <a
                          href={doc.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#7A1120] hover:bg-[#5C0B17] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>View PDF</span>
                        </a>
                      ) : (
                        <span className="text-xs text-slate-400">Awaiting Admin PDF</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* C.2 Board Results Class X & Class XII */}
          <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-bold text-[#0E1F3D] mb-3">
                Result Class: X (Last Three Years)
              </h3>
              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100 text-[#0E1F3D] font-semibold">
                    <tr>
                      <th className="px-3 py-2.5">Year</th>
                      <th className="px-3 py-2.5 text-right">Registered</th>
                      <th className="px-3 py-2.5 text-right">Passed</th>
                      <th className="px-3 py-2.5 text-right">Pass %</th>
                      <th className="px-3 py-2.5">Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {classXResults.map((row) => (
                      <tr key={row.id}>
                        <td className="px-3 py-2.5 font-mono tabular-nums font-medium">{row.year}</td>
                        <td className="px-3 py-2.5 text-right font-mono tabular-nums">{row.registeredStudents}</td>
                        <td className="px-3 py-2.5 text-right font-mono tabular-nums">{row.passedStudents}</td>
                        <td className="px-3 py-2.5 text-right font-mono tabular-nums font-semibold text-[#7A1120]">
                          {row.passPercentage}
                        </td>
                        <td className="px-3 py-2.5 text-slate-600">{row.remarks}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-[#0E1F3D] mb-3">
                Result Class: XII (Last Three Years)
              </h3>
              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100 text-[#0E1F3D] font-semibold">
                    <tr>
                      <th className="px-3 py-2.5">Year</th>
                      <th className="px-3 py-2.5 text-right">Registered</th>
                      <th className="px-3 py-2.5 text-right">Passed</th>
                      <th className="px-3 py-2.5 text-right">Pass %</th>
                      <th className="px-3 py-2.5">Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {classXIIResults.map((row) => (
                      <tr key={row.id}>
                        <td className="px-3 py-2.5 font-mono tabular-nums font-medium">{row.year}</td>
                        <td className="px-3 py-2.5 text-right font-mono tabular-nums">{row.registeredStudents}</td>
                        <td className="px-3 py-2.5 text-right font-mono tabular-nums">{row.passedStudents}</td>
                        <td className="px-3 py-2.5 text-right font-mono tabular-nums font-semibold text-[#7A1120]">
                          {row.passPercentage}
                        </td>
                        <td className="px-3 py-2.5 text-slate-600">{row.remarks}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION D: STAFF (TEACHING) */}
        <section id="section-d" className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-4">
            <h2 className="font-serif text-xl font-bold text-[#0E1F3D]">
              D. Staff (Teaching)
            </h2>
            <span className="text-xs text-slate-500 font-mono">APPENDIX-IX · SEC D</span>
          </div>

          <div className="overflow-x-auto border-b border-slate-200">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#0E1F3D] text-white text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3 w-20">Sl. No.</th>
                  <th className="px-5 py-3">Information</th>
                  <th className="px-5 py-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {cbse.staffSummary.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono tabular-nums text-slate-500">{row.slNo}</td>
                    <td className="px-5 py-3.5 font-semibold text-[#0E1F3D]">{row.information}</td>
                    <td className="px-5 py-3.5 text-slate-700">
                      {row.details}
                      {row.isPlaceholder && (
                        <span className="ml-2 text-xs text-amber-700 font-medium">
                          (Editable Placeholder)
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Faculty Directory */}
          <div className="p-6">
            <h3 className="text-sm font-bold text-[#0E1F3D] mb-4">
              Faculty Directory ({teachers.length} Records)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {teachers.map((t) => (
                <div key={t.id} className="rounded-lg border border-slate-200 p-4 bg-slate-50 space-y-1.5">
                  <p className="text-xs font-mono text-[#7A1120] font-semibold">{t.category}</p>
                  <p className="text-sm font-bold text-[#0E1F3D]">{t.name}</p>
                  <p className="text-xs text-slate-600">{t.designation}</p>
                  <p className="text-xs text-slate-500 pt-1 border-t border-slate-200">
                    {t.qualification} · {t.subjects}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION E: SCHOOL INFRASTRUCTURE */}
        <section id="section-e" className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-4">
            <h2 className="font-serif text-xl font-bold text-[#0E1F3D]">
              E. School Infrastructure
            </h2>
            <span className="text-xs text-slate-500 font-mono">APPENDIX-IX · SEC E</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#0E1F3D] text-white text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3 w-20">Sl. No.</th>
                  <th className="px-5 py-3">Information</th>
                  <th className="px-5 py-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {cbse.infrastructureSummary.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono tabular-nums text-slate-500">{row.slNo}</td>
                    <td className="px-5 py-3.5 font-semibold text-[#0E1F3D]">{row.information}</td>
                    <td className="px-5 py-3.5 text-slate-700">
                      {isExternalHttpUrl(row.details) ? (
                        <a
                          href={row.details}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[#7A1120] font-semibold hover:underline"
                        >
                          <span>Watch Campus Inspection Video</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <>
                          <span>{row.details}</span>
                          {row.isPlaceholder && (
                            <span className="ml-2 text-xs text-amber-700 font-medium">
                              (Editable Placeholder)
                            </span>
                          )}
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="rounded-xl border border-slate-200 bg-white p-5 flex items-center gap-3 text-xs text-slate-600">
          <ShieldCheck className="w-5 h-5 text-[#7A1120] shrink-0" />
          <p>
            Verification Note: Unverified placeholder cells are explicitly marked until the school administration uploads official certificates and board data through the Admin Compliance module.
          </p>
        </div>
      </div>
    </div>
  );
};
