import React, { useState } from 'react';
import {
  CheckCircle2,
  DatabaseBackup,
  Download,
  FileCode2,
  FileText,
  Save,
  Shield,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  AdminRole,
  AdminUserPublic,
  AdmissionEnquiry,
  CbseBoardResultRow,
  CbseDocumentItem,
  CbseGeneralField,
  CbseInfrastructureRow,
  CbseStaffSummaryRow,
  CommitteeMember,
  ContactMessage,
  InfrastructureFacility,
  SiteSettings,
} from '../../types/school.ts';
import type { AdminApiHelpers } from './AdminModulesPart1.tsx';

// ============================================================================
// 5. ADMISSION ENQUIRIES & CONTACT MESSAGES MANAGER
// ============================================================================
export const EnquiriesManager: React.FC<{
  enquiries: AdmissionEnquiry[];
  contactMessages: ContactMessage[];
  api: AdminApiHelpers;
}> = ({ enquiries, contactMessages, api }) => {
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');

  const filtered = enquiries.filter((e) => {
    const matchStatus = statusFilter === 'All' || e.status === statusFilter;
    const q = search.toLowerCase();
    const matchQuery =
      !q ||
      e.studentName.toLowerCase().includes(q) ||
      e.parentName.toLowerCase().includes(q) ||
      e.phone.includes(q) ||
      e.id.toLowerCase().includes(q);
    return matchStatus && matchQuery;
  });

  const exportCsv = () => {
    const headers = ['ID', 'Student', 'Parent', 'Class', 'Session', 'Phone', 'Email', 'Status', 'Submitted'];
    const rows = filtered.map((e) =>
      [e.id, e.studentName, e.parentName, e.applyingForClass, e.academicSession, e.phone, e.email, e.status, e.submittedAt]
        .map((v) => `"${String(v || '').replace(/"/g, '""')}"`)
        .join(',')
    );
    const blob = new Blob([[headers.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stabr_enquiries_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#0E1F3D]">
              Admission Enquiries ({enquiries.length})
            </h2>
            <p className="text-xs text-slate-500">Track applicants from online enquiry submission through admission.</p>
          </div>
          <button
            type="button"
            onClick={exportCsv}
            className="px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-slate-50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-3 items-center justify-between">
          <div className="flex flex-wrap gap-1.5">
            {['All', 'New', 'Contacted', 'Scheduled', 'Admitted', 'Archived'].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  statusFilter === s
                    ? 'bg-[#7A1120] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student, parent, phone..."
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs w-64"
          />
        </div>

        {filtered.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500 border border-dashed border-slate-200 rounded-lg">
            No admission enquiries match this filter yet.
          </div>
        ) : (
          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#0E1F3D] text-white uppercase">
                <tr>
                  <th className="px-4 py-3">Ref ID</th>
                  <th className="px-4 py-3">Applicant & Parent</th>
                  <th className="px-4 py-3">Class</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filtered.map((enq) => (
                  <tr key={enq.id}>
                    <td className="px-4 py-3 font-mono font-semibold text-[#0E1F3D]">{enq.id}</td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-[#0E1F3D]">{enq.studentName}</p>
                      <p className="text-slate-500">Parent: {enq.parentName}</p>
                      {enq.message && <p className="text-slate-600 mt-1 italic">"{enq.message}"</p>}
                    </td>
                    <td className="px-4 py-3 font-medium">
                      {enq.applyingForClass} ({enq.academicSession})
                    </td>
                    <td className="px-4 py-3 font-mono">
                      <p>{enq.phone}</p>
                      <p className="text-slate-500 font-sans">{enq.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={enq.status}
                        onChange={async (e) => {
                          await api.apiJson(`/api/admin/enquiries/${enq.id}`, 'PATCH', {
                            status: e.target.value,
                          });
                          api.notify(`Updated ${enq.id} status.`);
                          await api.refreshAll();
                        }}
                        className="rounded border border-slate-300 px-2 py-1 text-xs bg-white font-semibold"
                      >
                        {['New', 'Contacted', 'Scheduled', 'Admitted', 'Archived'].map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={async () => {
                          await api.apiJson(`/api/admin/enquiries/${enq.id}`, 'DELETE');
                          api.notify('Enquiry deleted.');
                          await api.refreshAll();
                        }}
                        className="text-red-600 hover:underline cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Contact Messages */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <h3 className="font-serif text-lg font-bold text-[#0E1F3D] mb-4">
          Contact Desk Messages ({contactMessages.length})
        </h3>
        {contactMessages.length === 0 ? (
          <p className="text-xs text-slate-500">No messages submitted via Contact Us yet.</p>
        ) : (
          <div className="divide-y divide-slate-200">
            {contactMessages.map((m) => (
              <div key={m.id} className="py-3.5 flex items-start justify-between gap-4 text-xs">
                <div>
                  <p className="font-bold text-sm text-[#0E1F3D]">{m.subject}</p>
                  <p className="text-slate-500">
                    From {m.name} · {m.phone} {m.email ? `· ${m.email}` : ''}
                  </p>
                  <p className="text-slate-700 mt-1">{m.message}</p>
                </div>
                <select
                  value={m.status}
                  onChange={async (e) => {
                    await api.apiJson(`/api/admin/contact-messages/${m.id}`, 'PATCH', {
                      status: e.target.value,
                    });
                    await api.refreshAll();
                  }}
                  className="rounded border border-slate-300 px-2 py-1 bg-white"
                >
                  <option value="Unread">Unread</option>
                  <option value="Replied">Replied</option>
                  <option value="Archived">Archived</option>
                </select>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// 6. CBSE MANDATORY PUBLIC DISCLOSURE MANAGER
// ============================================================================
export const CbseDisclosureManager: React.FC<{
  cbse: {
    generalInfo: CbseGeneralField[];
    documents: CbseDocumentItem[];
    boardResults: CbseBoardResultRow[];
    staffSummary: CbseStaffSummaryRow[];
    infrastructureSummary: CbseInfrastructureRow[];
  };
  api: AdminApiHelpers;
}> = ({ cbse, api }) => {
  const [tab, setTab] = useState<'A' | 'B' | 'C' | 'D' | 'E'>('B');
  const [generalRows, setGeneralRows] = useState(cbse.generalInfo);
  const [resultRows, setResultRows] = useState(cbse.boardResults);
  const [staffRows, setStaffRows] = useState(cbse.staffSummary);
  const [infraRows, setInfraRows] = useState(cbse.infrastructureSummary);

  const uploadCbsePdf = async (docId: string, file: File) => {
    await api.apiUpload(`/api/admin/cbse/documents/${docId}/upload`, file);
    api.notify('CBSE disclosure PDF uploaded and published.');
    await api.refreshAll();
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h2 className="font-serif text-xl font-bold text-[#0E1F3D]">
            CBSE Mandatory Public Disclosure (Appendix IX)
          </h2>
          <p className="text-xs text-slate-500">
            Upload verified PDF certificates, manage general info, board results, staff counts, and infrastructure compliance.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            { k: 'A', label: 'A. General Info' },
            { k: 'B', label: 'B & C. PDF Documents' },
            { k: 'C', label: 'C. Board Results' },
            { k: 'D', label: 'D. Staff Summary' },
            { k: 'E', label: 'E. Infrastructure' },
          ].map((t) => (
            <button
              key={t.k}
              type="button"
              onClick={() => setTab(t.k as typeof tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                tab === t.k ? 'bg-[#7A1120] text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'A' && (
        <div className="space-y-4">
          {generalRows.map((row, i) => (
            <div key={row.id} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              <span className="md:col-span-5 text-xs font-semibold text-[#0E1F3D]">{row.slNo}. {row.information}</span>
              <input
                type="text"
                value={row.details}
                onChange={(e) => {
                  const copy = [...generalRows];
                  copy[i] = { ...row, details: e.target.value, isPlaceholder: false };
                  setGeneralRows(copy);
                }}
                className="md:col-span-7 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          ))}
          <button
            type="button"
            onClick={async () => {
              await api.apiJson('/api/admin/cbse/general', 'PUT', { rows: generalRows });
              api.notify('CBSE Section A saved.');
              await api.refreshAll();
            }}
            className="px-4 py-2 rounded-lg bg-[#7A1120] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" /> Save Section A
          </button>
        </div>
      )}

      {tab === 'B' && (
        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#0E1F3D] text-white uppercase">
              <tr>
                <th className="px-4 py-3">Section</th>
                <th className="px-4 py-3">Document Title</th>
                <th className="px-4 py-3">Current Status</th>
                <th className="px-4 py-3 text-right">Upload / Replace PDF</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {cbse.documents.map((doc) => (
                <tr key={doc.id}>
                  <td className="px-4 py-3 font-mono">
                    {doc.section === 'B_DOCUMENTS' ? 'Sec B' : 'Sec C'} #{doc.slNo}
                  </td>
                  <td className="px-4 py-3 font-medium text-[#0E1F3D] max-w-md">{doc.title}</td>
                  <td className="px-4 py-3">
                    {doc.pdfUrl ? (
                      <div className="space-y-1">
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" /> {doc.fileName}
                        </span>
                        <div>
                          <a href={doc.pdfUrl} target="_blank" rel="noopener noreferrer" className="text-[#7A1120] underline">
                            Preview PDF
                          </a>
                        </div>
                      </div>
                    ) : (
                      <span className="text-amber-700 font-medium">Pending Upload</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#7A1120] text-white font-semibold cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{doc.pdfUrl ? 'Replace PDF' : 'Upload PDF'}</span>
                      <input
                        type="file"
                        accept="application/pdf"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) uploadCbsePdf(doc.id, f);
                        }}
                      />
                    </label>
                    {doc.pdfUrl && (
                      <button
                        type="button"
                        onClick={async () => {
                          await api.apiJson(`/api/admin/cbse/documents/${doc.id}/file`, 'DELETE');
                          api.notify('Document PDF cleared.');
                          await api.refreshAll();
                        }}
                        className="px-2.5 py-1.5 rounded border border-slate-300 text-red-600 cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'C' && (
        <div className="space-y-4">
          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#0E1F3D] text-white uppercase">
                <tr>
                  <th className="px-3 py-2.5">Exam</th>
                  <th className="px-3 py-2.5">Year</th>
                  <th className="px-3 py-2.5">Registered</th>
                  <th className="px-3 py-2.5">Passed</th>
                  <th className="px-3 py-2.5">Pass %</th>
                  <th className="px-3 py-2.5">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {resultRows.map((row, i) => (
                  <tr key={row.id}>
                    <td className="px-3 py-2 font-semibold">{row.examClass}</td>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={row.year}
                        onChange={(e) => {
                          const copy = [...resultRows];
                          copy[i] = { ...row, year: e.target.value, isPlaceholder: false };
                          setResultRows(copy);
                        }}
                        className="w-24 rounded border border-slate-300 px-2 py-1 font-mono"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={row.registeredStudents}
                        onChange={(e) => {
                          const copy = [...resultRows];
                          copy[i] = { ...row, registeredStudents: e.target.value, isPlaceholder: false };
                          setResultRows(copy);
                        }}
                        className="w-24 rounded border border-slate-300 px-2 py-1 font-mono"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={row.passedStudents}
                        onChange={(e) => {
                          const copy = [...resultRows];
                          copy[i] = { ...row, passedStudents: e.target.value, isPlaceholder: false };
                          setResultRows(copy);
                        }}
                        className="w-24 rounded border border-slate-300 px-2 py-1 font-mono"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={row.passPercentage}
                        onChange={(e) => {
                          const copy = [...resultRows];
                          copy[i] = { ...row, passPercentage: e.target.value, isPlaceholder: false };
                          setResultRows(copy);
                        }}
                        className="w-24 rounded border border-slate-300 px-2 py-1 font-mono"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={row.remarks}
                        onChange={(e) => {
                          const copy = [...resultRows];
                          copy[i] = { ...row, remarks: e.target.value, isPlaceholder: false };
                          setResultRows(copy);
                        }}
                        className="w-full rounded border border-slate-300 px-2 py-1"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button
            type="button"
            onClick={async () => {
              await api.apiJson('/api/admin/cbse/results', 'PUT', { rows: resultRows });
              api.notify('Board results table updated.');
              await api.refreshAll();
            }}
            className="px-4 py-2 rounded-lg bg-[#7A1120] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" /> Save Board Results
          </button>
        </div>
      )}

      {tab === 'D' && (
        <div className="space-y-4">
          {staffRows.map((row, i) => (
            <div key={row.id} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              <span className="md:col-span-5 text-xs font-semibold text-[#0E1F3D]">{row.slNo}. {row.information}</span>
              <input
                type="text"
                value={row.details}
                onChange={(e) => {
                  const copy = [...staffRows];
                  copy[i] = { ...row, details: e.target.value, isPlaceholder: false };
                  setStaffRows(copy);
                }}
                className="md:col-span-7 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          ))}
          <button
            type="button"
            onClick={async () => {
              await api.apiJson('/api/admin/cbse/staff', 'PUT', { rows: staffRows });
              api.notify('CBSE Section D staff summary saved.');
              await api.refreshAll();
            }}
            className="px-4 py-2 rounded-lg bg-[#7A1120] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" /> Save Section D
          </button>
        </div>
      )}

      {tab === 'E' && (
        <div className="space-y-4">
          {infraRows.map((row, i) => (
            <div key={row.id} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              <span className="md:col-span-5 text-xs font-semibold text-[#0E1F3D]">{row.slNo}. {row.information}</span>
              <input
                type="text"
                value={row.details}
                onChange={(e) => {
                  const copy = [...infraRows];
                  copy[i] = { ...row, details: e.target.value, isPlaceholder: false };
                  setInfraRows(copy);
                }}
                className="md:col-span-7 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          ))}
          <button
            type="button"
            onClick={async () => {
              await api.apiJson('/api/admin/cbse/infrastructure', 'PUT', { rows: infraRows });
              api.notify('CBSE Section E infrastructure summary saved.');
              await api.refreshAll();
            }}
            className="px-4 py-2 rounded-lg bg-[#7A1120] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" /> Save Section E
          </button>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 7. COMMITTEES (SMC & PTA) + INFRASTRUCTURE FACILITIES MANAGERS
// ============================================================================
export const CommitteesManager: React.FC<{
  committees: CommitteeMember[];
  api: AdminApiHelpers;
}> = ({ committees, api }) => {
  const [form, setForm] = useState({
    committeeType: 'SMC' as 'SMC' | 'PTA',
    name: '',
    designation: '',
    representation: '',
    contactOrNotes: '',
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.apiJson('/api/admin/committees', 'POST', { ...form, isPlaceholder: false });
    setForm({ committeeType: 'SMC', name: '', designation: '', representation: '', contactOrNotes: '' });
    api.notify('Committee member added.');
    await api.refreshAll();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="font-serif text-lg font-bold text-[#0E1F3D] mb-4">Add SMC / PTA Member</h2>
        <form onSubmit={handleAdd} className="space-y-3">
          <select
            value={form.committeeType}
            onChange={(e) => setForm({ ...form, committeeType: e.target.value as 'SMC' | 'PTA' })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="SMC">School Management Committee (SMC)</option>
            <option value="PTA">Parent-Teacher Association (PTA)</option>
          </select>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Member Full Name *"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={form.designation}
            onChange={(e) => setForm({ ...form, designation: e.target.value })}
            placeholder="Designation (Chairperson, Secretary...)"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={form.representation}
            onChange={(e) => setForm({ ...form, representation: e.target.value })}
            placeholder="Representation (Parent / Teacher / Management)"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={form.contactOrNotes}
            onChange={(e) => setForm({ ...form, contactOrNotes: e.target.value })}
            placeholder="Notes / Term"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <button type="submit" className="px-4 py-2 rounded-lg bg-[#7A1120] text-white text-xs font-semibold cursor-pointer">
            Add Member
          </button>
        </form>
      </div>

      <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6 divide-y divide-slate-200">
        {committees.map((c) => (
          <div key={c.id} className="py-3.5 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-mono text-[#7A1120] font-semibold">{c.committeeType} · {c.designation}</p>
              <p className="font-bold text-sm text-[#0E1F3D]">{c.name}</p>
              <p className="text-xs text-slate-500">{c.representation} · {c.contactOrNotes}</p>
            </div>
            <button
              type="button"
              onClick={async () => {
                await api.apiJson(`/api/admin/committees/${c.id}`, 'DELETE');
                api.notify('Member removed.');
                await api.refreshAll();
              }}
              className="text-red-600 p-1.5 rounded hover:bg-red-50 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export const InfrastructureManager: React.FC<{
  facilities: InfrastructureFacility[];
  api: AdminApiHelpers;
}> = ({ facilities, api }) => {
  const [items, setItems] = useState(facilities);

  const handleImageUpload = async (idx: number, file: File) => {
    const res = await api.apiUpload('/api/admin/upload/image', file);
    const updated = { ...items[idx], imageUrl: res.url, isPlaceholder: false };
    await api.apiJson(`/api/admin/facilities/${updated.id}`, 'PUT', updated);
    const copy = [...items];
    copy[idx] = updated;
    setItems(copy);
    api.notify('Facility photo uploaded.');
    await api.refreshAll();
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <h2 className="font-serif text-xl font-bold text-[#0E1F3D]">Campus Infrastructure & Facilities</h2>
        <p className="text-xs text-slate-500">Update facility descriptions, capacity specs, and upload real facility photographs.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((fac, idx) => (
          <div key={fac.id} className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
            <input
              type="text"
              value={fac.title}
              onChange={(e) => {
                const copy = [...items];
                copy[idx] = { ...fac, title: e.target.value };
                setItems(copy);
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold"
            />
            <textarea
              rows={2}
              value={fac.description}
              onChange={(e) => {
                const copy = [...items];
                copy[idx] = { ...fac, description: e.target.value, isPlaceholder: false };
                setItems(copy);
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={fac.capacityOrSpecs}
              onChange={(e) => {
                const copy = [...items];
                copy[idx] = { ...fac, capacityOrSpecs: e.target.value, isPlaceholder: false };
                setItems(copy);
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
            />
            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <label className="text-xs font-semibold text-[#0E1F3D] cursor-pointer inline-flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5 text-[#7A1120]" />
                <span>Upload Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleImageUpload(idx, f);
                  }}
                />
              </label>
              <button
                type="button"
                onClick={async () => {
                  await api.apiJson(`/api/admin/facilities/${fac.id}`, 'PUT', items[idx]);
                  api.notify(`Saved ${fac.title}.`);
                  await api.refreshAll();
                }}
                className="px-3 py-1.5 rounded bg-[#7A1120] text-white text-xs font-semibold cursor-pointer"
              >
                Save Facility
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// 8. WEBSITE SETTINGS & SEO MANAGER
// ============================================================================
export const SettingsSeoManager: React.FC<{
  settings: SiteSettings;
  api: AdminApiHelpers;
}> = ({ settings, api }) => {
  const [form, setForm] = useState<SiteSettings>(settings);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.apiJson('/api/admin/settings', 'PUT', form);
    api.notify('Website settings and SEO metadata updated.');
    await api.refreshAll();
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#0E1F3D]">School Identity, Contact & Hero</h2>
            <p className="text-xs text-slate-500">All updates immediately propagate to the public website.</p>
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-[#7A1120] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" /> Save Settings
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <label className="block text-xs font-semibold mb-1">School Name</label>
            <input
              type="text"
              value={form.schoolName}
              onChange={(e) => setForm({ ...form, schoolName: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Official Domain</label>
            <input
              type="text"
              value={form.domain}
              onChange={(e) => setForm({ ...form, domain: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Affiliation Number</label>
            <input
              type="text"
              value={form.affiliationNo}
              onChange={(e) => setForm({ ...form, affiliationNo: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">School Code</label>
            <input
              type="text"
              value={form.schoolCode}
              onChange={(e) => setForm({ ...form, schoolCode: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Primary Phone</label>
            <input
              type="text"
              value={form.phonePrimary}
              onChange={(e) => setForm({ ...form, phonePrimary: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Primary Email</label>
            <input
              type="email"
              value={form.emailPrimary}
              onChange={(e) => setForm({ ...form, emailPrimary: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold mb-1">Complete Campus Address</label>
            <input
              type="text"
              value={form.fullAddress}
              onChange={(e) => setForm({ ...form, fullAddress: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Academic Session</label>
            <input
              type="text"
              value={form.currentSession}
              onChange={(e) => setForm({ ...form, currentSession: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <label className="flex items-center gap-2 text-xs font-semibold pt-6 cursor-pointer">
            <input
              type="checkbox"
              checked={form.admissionsOpen}
              onChange={(e) => setForm({ ...form, admissionsOpen: e.target.checked })}
            />
            <span>Display "Admissions Open" Callout Banner on Public Homepage</span>
          </label>
        </div>

        {/* 4 Summary Statistics */}
        <div className="pt-4 border-t border-slate-200 space-y-3">
          <h3 className="text-sm font-bold text-[#0E1F3D]">Homepage 4-Column Statistics Strip</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {form.stats.map((st, idx) => (
              <div key={st.id} className="p-3 rounded-lg border border-slate-200 bg-slate-50 space-y-2">
                <input
                  type="text"
                  value={st.value}
                  onChange={(e) => {
                    const copy = [...form.stats];
                    copy[idx] = { ...st, value: e.target.value, isPlaceholder: false };
                    setForm({ ...form, stats: copy });
                  }}
                  placeholder="Verified Stat Value"
                  className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-sm font-bold bg-white"
                />
                <input
                  type="text"
                  value={st.label}
                  onChange={(e) => {
                    const copy = [...form.stats];
                    copy[idx] = { ...st, label: e.target.value };
                    setForm({ ...form, stats: copy });
                  }}
                  placeholder="Label"
                  className="w-full rounded border border-slate-300 px-2.5 py-1.5 text-xs bg-white"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Principal & SEO */}
        <div className="pt-4 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <label className="block text-xs font-semibold mb-1">Principal Name</label>
            <input
              type="text"
              value={form.principalName}
              onChange={(e) => setForm({ ...form, principalName: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Principal Qualification</label>
            <input
              type="text"
              value={form.principalQualification}
              onChange={(e) => setForm({ ...form, principalQualification: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold mb-1">Principal Message</label>
            <textarea
              rows={3}
              value={form.principalMessage}
              onChange={(e) => setForm({ ...form, principalMessage: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">SEO Meta Title</label>
            <input
              type="text"
              value={form.seoTitle}
              onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">SEO Keywords</label>
            <input
              type="text"
              value={form.seoKeywords}
              onChange={(e) => setForm({ ...form, seoKeywords: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold mb-1">SEO Meta Description</label>
            <textarea
              rows={2}
              value={form.seoDescription}
              onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
        </div>
      </div>
    </form>
  );
};

// ============================================================================
// 9. ROLE-BASED ADMIN USERS (RBAC) + BACKUP & RECOVERY + PHP/MYSQL PACKAGE
// ============================================================================
export const UsersRbacManager: React.FC<{
  users: AdminUserPublic[];
  api: AdminApiHelpers;
}> = ({ users, api }) => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'content_editor' as AdminRole,
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.apiJson('/api/admin/users', 'POST', form);
    setForm({ name: '', email: '', password: '', role: 'content_editor' });
    api.notify('Admin staff account created.');
    await api.refreshAll();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="font-serif text-lg font-bold text-[#0E1F3D] mb-4">Create Staff Admin Account</h2>
        <form onSubmit={handleCreate} className="space-y-3">
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Staff Full Name *"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="Official Email *"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="password"
            required
            minLength={8}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="Initial Password (min. 8 chars) *"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <select
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value as AdminRole })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="super_admin">Super Admin (Full System Access)</option>
            <option value="content_editor">Content Editor (Pages, News, Gallery, Toppers)</option>
            <option value="admission_officer">Admission Officer (Enquiries & Academics)</option>
            <option value="compliance_officer">Compliance Officer (CBSE PDFs, Staff, SMC/PTA, Infra)</option>
          </select>
          <button type="submit" className="px-4 py-2 rounded-lg bg-[#7A1120] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
            <Shield className="w-3.5 h-3.5" /> Create Staff Account
          </button>
        </form>
      </div>

      <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6 divide-y divide-slate-200">
        {users.map((u) => (
          <div key={u.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-bold text-sm text-[#0E1F3D]">{u.name}</p>
              <p className="text-xs font-mono text-slate-500">{u.email}</p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={u.role}
                onChange={async (e) => {
                  await api.apiJson(`/api/admin/users/${u.id}`, 'PATCH', { role: e.target.value });
                  api.notify('Role updated.');
                  await api.refreshAll();
                }}
                className="rounded border border-slate-300 px-2 py-1 text-xs bg-white"
              >
                <option value="super_admin">super_admin</option>
                <option value="content_editor">content_editor</option>
                <option value="admission_officer">admission_officer</option>
                <option value="compliance_officer">compliance_officer</option>
              </select>
              <button
                type="button"
                onClick={async () => {
                  await api.apiJson(`/api/admin/users/${u.id}`, 'PATCH', { active: !u.active });
                  await api.refreshAll();
                }}
                className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                  u.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-200 text-slate-600'
                }`}
              >
                {u.active ? 'Active' : 'Suspended'}
              </button>
              <button
                type="button"
                onClick={async () => {
                  await api.apiJson(`/api/admin/users/${u.id}`, 'DELETE');
                  api.notify('Account deleted.');
                  await api.refreshAll();
                }}
                className="text-red-600 p-1 rounded hover:bg-red-50 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const BackupPhpDeploymentManager: React.FC<{
  backups: Array<{ filename: string; sizeBytes: number; createdAt: string }>;
  token: string;
  api: AdminApiHelpers;
}> = ({ backups, token, api }) => {
  const [phpFiles, setPhpFiles] = useState<Array<{ path: string; content: string }>>([]);
  const [selectedPhp, setSelectedPhp] = useState<{ path: string; content: string } | null>(null);

  const handleLoadPhpPackage = async () => {
    const res = await api.apiJson<{ files: Array<{ path: string; content: string }> }>(
      '/api/admin/php-package-files',
      'GET'
    );
    setPhpFiles(res.files || []);
    if (res.files?.length) setSelectedPhp(res.files[0]);
  };

  const handleDownloadBackup = async (filename: string) => {
    const res = await fetch(`/api/admin/backups/download/${encodeURIComponent(filename)}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleUploadRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const parsed = JSON.parse(text);
    await api.apiJson('/api/admin/backups/restore', 'POST', { backupData: parsed });
    api.notify('Database restored from uploaded JSON backup.');
    await api.refreshAll();
  };

  return (
    <div className="space-y-8">
      {/* Backup & Recovery */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#0E1F3D]">Database Backup & Recovery</h2>
            <p className="text-xs text-slate-500">Create full snapshots, download archives, or restore a previous point-in-time backup.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={async () => {
                await api.apiJson('/api/admin/backups/create', 'POST', {});
                api.notify('New database snapshot created.');
                await api.refreshAll();
              }}
              className="px-4 py-2 rounded-lg bg-[#7A1120] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <DatabaseBackup className="w-3.5 h-3.5" /> Create Snapshot
            </button>
            <label className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-slate-50">
              <Upload className="w-3.5 h-3.5" /> Restore JSON File
              <input type="file" accept="application/json" className="hidden" onChange={handleUploadRestore} />
            </label>
          </div>
        </div>

        {backups.length === 0 ? (
          <p className="text-xs text-slate-500">No snapshots recorded yet. Click Create Snapshot above.</p>
        ) : (
          <div className="divide-y divide-slate-200">
            {backups.map((b) => (
              <div key={b.filename} className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <p className="font-mono font-semibold text-[#0E1F3D]">{b.filename}</p>
                  <p className="text-slate-500 tabular-nums">
                    {(b.sizeBytes / 1024).toFixed(1)} KB · {new Date(b.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleDownloadBackup(b.filename)}
                    className="px-3 py-1.5 rounded border border-slate-300 font-semibold hover:bg-slate-50 cursor-pointer"
                  >
                    Download
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await api.apiJson('/api/admin/backups/restore', 'POST', { filename: b.filename });
                      api.notify(`Restored from ${b.filename}`);
                      await api.refreshAll();
                    }}
                    className="px-3 py-1.5 rounded bg-[#0E1F3D] text-white font-semibold cursor-pointer"
                  >
                    Restore
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* PHP 8+ / MySQL / Bootstrap 5 Deployment Kit Inspector */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#0E1F3D]">
              PHP 8+ / MySQL / Bootstrap 5 Deployment Edition
            </h2>
            <p className="text-xs text-slate-500">
              Complete modular PHP 8+ source files, MySQL `schema.sql`, installation guide, and hosting instructions included in `php-mysql-edition/`.
            </p>
          </div>
          <button
            type="button"
            onClick={handleLoadPhpPackage}
            className="px-4 py-2 rounded-lg bg-[#0E1F3D] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <FileCode2 className="w-3.5 h-3.5" /> Inspect PHP/MySQL Package Files
          </button>
        </div>

        {phpFiles.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-4 border border-slate-200 rounded-lg divide-y divide-slate-100 max-h-96 overflow-y-auto">
              {phpFiles.map((f) => (
                <button
                  key={f.path}
                  type="button"
                  onClick={() => setSelectedPhp(f)}
                  className={`w-full text-left px-3 py-2 text-xs font-mono flex items-center gap-2 cursor-pointer ${
                    selectedPhp?.path === f.path ? 'bg-[#7A1120] text-white' : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{f.path}</span>
                </button>
              ))}
            </div>
            <div className="lg:col-span-8 border border-slate-200 rounded-lg bg-slate-950 text-slate-100 p-4 max-h-96 overflow-auto">
              {selectedPhp && (
                <>
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3 text-xs font-mono text-[#E7C675]">
                    <span>{selectedPhp.path}</span>
                    <button
                      type="button"
                      onClick={() => {
                        const blob = new Blob([selectedPhp.content], { type: 'text/plain;charset=utf-8' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = selectedPhp.path.split('/').pop() || 'file.txt';
                        a.click();
                        URL.revokeObjectURL(url);
                      }}
                      className="text-white underline cursor-pointer"
                    >
                      Download File
                    </button>
                  </div>
                  <pre className="text-xs font-mono whitespace-pre-wrap leading-relaxed">
                    {selectedPhp.content}
                  </pre>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
