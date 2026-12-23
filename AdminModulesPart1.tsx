import React, { useState } from 'react';
import {
  FileText,
  Plus,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  AcademicWing,
  CoCurricularActivity,
  CustomPage,
  GalleryItem,
  NavMenuItem,
  NewsEventItem,
  TeacherRecord,
  TopperAchievement,
} from '../../types/school.ts';

export interface AdminApiHelpers {
  apiJson: <T = unknown>(url: string, method: string, body?: unknown) => Promise<T>;
  apiUpload: (url: string, file: File) => Promise<{ url: string; fileName: string; fileSizeBytes: number }>;
  notify: (msg: string, isError?: boolean) => void;
  refreshAll: () => Promise<void>;
}

// ============================================================================
// 1. PAGES & MENUS MANAGER
// ============================================================================
export const PagesMenusManager: React.FC<{
  menus: NavMenuItem[];
  pages: CustomPage[];
  api: AdminApiHelpers;
}> = ({ menus, pages, api }) => {
  const [localMenus, setLocalMenus] = useState<NavMenuItem[]>(menus);
  const [newPage, setNewPage] = useState({
    title: '',
    slug: '',
    sectionCategory: 'general' as CustomPage['sectionCategory'],
    subtitle: '',
    bodyText: '',
    highlightsText: '',
  });
  const [editingPage, setEditingPage] = useState<CustomPage | null>(null);

  const handleSaveMenus = async () => {
    await api.apiJson('/api/admin/menus', 'PUT', { menus: localMenus });
    api.notify('Navigation menu structure updated.');
    await api.refreshAll();
  };

  const handleCreatePage = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.apiJson('/api/admin/pages', 'POST', {
      title: newPage.title,
      slug: newPage.slug,
      sectionCategory: newPage.sectionCategory,
      subtitle: newPage.subtitle,
      bodyParagraphs: newPage.bodyText.split('\n').filter(Boolean),
      highlights: newPage.highlightsText.split('\n').filter(Boolean),
      published: true,
      isPlaceholder: false,
    });
    setNewPage({ title: '', slug: '', sectionCategory: 'general', subtitle: '', bodyText: '', highlightsText: '' });
    api.notify('Custom page created and published.');
    await api.refreshAll();
  };

  const handleUpdatePage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPage) return;
    await api.apiJson(`/api/admin/pages/${editingPage.id}`, 'PUT', editingPage);
    setEditingPage(null);
    api.notify('Page updated.');
    await api.refreshAll();
  };

  const handleDeletePage = async (id: string) => {
    await api.apiJson(`/api/admin/pages/${id}`, 'DELETE');
    api.notify('Page deleted.');
    await api.refreshAll();
  };

  return (
    <div className="space-y-8">
      {/* Menu Editor */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#0E1F3D]">Top Navigation Menu & Submenus</h2>
            <p className="text-xs text-slate-500">Rename links, reorder items, or toggle visibility on the public header.</p>
          </div>
          <button
            type="button"
            onClick={handleSaveMenus}
            className="px-4 py-2 rounded-lg bg-[#7A1120] hover:bg-[#5C0B17] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Menu Order</span>
          </button>
        </div>

        <div className="space-y-3">
          {localMenus.map((m, idx) => (
            <div key={m.id} className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                <input
                  type="number"
                  value={m.order}
                  onChange={(e) => {
                    const copy = [...localMenus];
                    copy[idx] = { ...m, order: Number(e.target.value) || 1 };
                    setLocalMenus(copy);
                  }}
                  className="sm:col-span-2 rounded border border-slate-300 px-2.5 py-1.5 text-xs font-mono bg-white"
                  title="Order"
                />
                <input
                  type="text"
                  value={m.label}
                  onChange={(e) => {
                    const copy = [...localMenus];
                    copy[idx] = { ...m, label: e.target.value };
                    setLocalMenus(copy);
                  }}
                  className="sm:col-span-4 rounded border border-slate-300 px-2.5 py-1.5 text-xs font-semibold bg-white"
                />
                <input
                  type="text"
                  value={m.slug}
                  onChange={(e) => {
                    const copy = [...localMenus];
                    copy[idx] = { ...m, slug: e.target.value };
                    setLocalMenus(copy);
                  }}
                  className="sm:col-span-4 rounded border border-slate-300 px-2.5 py-1.5 text-xs font-mono bg-white"
                />
                <label className="sm:col-span-2 inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={m.visible}
                    onChange={(e) => {
                      const copy = [...localMenus];
                      copy[idx] = { ...m, visible: e.target.checked };
                      setLocalMenus(copy);
                    }}
                  />
                  <span>Visible</span>
                </label>
              </div>
              {m.subItems.length > 0 && (
                <div className="pl-4 flex flex-wrap gap-3 pt-1">
                  {m.subItems.map((sub, sIdx) => (
                    <label key={sub.id} className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                      <input
                        type="checkbox"
                        checked={sub.visible}
                        onChange={(e) => {
                          const copy = [...localMenus];
                          const subs = [...m.subItems];
                          subs[sIdx] = { ...sub, visible: e.target.checked };
                          copy[idx] = { ...m, subItems: subs };
                          setLocalMenus(copy);
                        }}
                      />
                      <span>{sub.label}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Custom Pages */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6">
          <h3 className="font-serif text-lg font-bold text-[#0E1F3D] mb-4">
            {editingPage ? 'Edit Custom Page' : 'Create Custom Page'}
          </h3>
          {editingPage ? (
            <form onSubmit={handleUpdatePage} className="space-y-3">
              <input
                type="text"
                required
                value={editingPage.title}
                onChange={(e) => setEditingPage({ ...editingPage, title: e.target.value })}
                placeholder="Page Title"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                value={editingPage.slug}
                onChange={(e) => setEditingPage({ ...editingPage, slug: e.target.value })}
                placeholder="Slug (e.g. info/transport)"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
              />
              <input
                type="text"
                value={editingPage.subtitle}
                onChange={(e) => setEditingPage({ ...editingPage, subtitle: e.target.value })}
                placeholder="Subtitle"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <textarea
                rows={4}
                value={editingPage.bodyParagraphs.join('\n')}
                onChange={(e) =>
                  setEditingPage({ ...editingPage, bodyParagraphs: e.target.value.split('\n') })
                }
                placeholder="Body paragraphs (one per line)"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <textarea
                rows={3}
                value={editingPage.highlights.join('\n')}
                onChange={(e) =>
                  setEditingPage({ ...editingPage, highlights: e.target.value.split('\n') })
                }
                placeholder="Bullet highlights (one per line)"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#7A1120] text-white text-xs font-semibold cursor-pointer"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => setEditingPage(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleCreatePage} className="space-y-3">
              <input
                type="text"
                required
                value={newPage.title}
                onChange={(e) => setNewPage({ ...newPage, title: e.target.value })}
                placeholder="Page Title *"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                value={newPage.slug}
                onChange={(e) => setNewPage({ ...newPage, slug: e.target.value })}
                placeholder="URL Slug (e.g. transport-rules) *"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
              />
              <select
                value={newPage.sectionCategory}
                onChange={(e) =>
                  setNewPage({
                    ...newPage,
                    sectionCategory: e.target.value as CustomPage['sectionCategory'],
                  })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="general">General</option>
                <option value="about">About</option>
                <option value="academics">Academics</option>
                <option value="cocurricular">Co-curricular</option>
                <option value="admission">Admission</option>
              </select>
              <input
                type="text"
                value={newPage.subtitle}
                onChange={(e) => setNewPage({ ...newPage, subtitle: e.target.value })}
                placeholder="Subtitle"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <textarea
                rows={4}
                required
                value={newPage.bodyText}
                onChange={(e) => setNewPage({ ...newPage, bodyText: e.target.value })}
                placeholder="Page paragraphs (separate with newline) *"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                value={newPage.highlightsText}
                onChange={(e) => setNewPage({ ...newPage, highlightsText: e.target.value })}
                placeholder="Key highlights (one per line)"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#7A1120] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Page</span>
              </button>
            </form>
          )}
        </div>

        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6">
          <h3 className="font-serif text-lg font-bold text-[#0E1F3D] mb-4">
            Published Custom Pages ({pages.length})
          </h3>
          <div className="divide-y divide-slate-200">
            {pages.map((p) => (
              <div key={p.id} className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-sm text-[#0E1F3D]">{p.title}</p>
                  <p className="text-xs font-mono text-slate-500">
                    /{p.slug} · {p.sectionCategory}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditingPage(p)}
                    className="px-3 py-1.5 rounded border border-slate-300 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeletePage(p.id)}
                    className="p-1.5 rounded text-red-600 hover:bg-red-50 cursor-pointer"
                    title="Delete page"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 2. TEACHERS MANAGER
// ============================================================================
export const TeachersManager: React.FC<{
  teachers: TeacherRecord[];
  api: AdminApiHelpers;
}> = ({ teachers, api }) => {
  const [form, setForm] = useState({
    name: '',
    designation: '',
    category: 'TGT' as TeacherRecord['category'],
    qualification: '',
    subjects: '',
    experience: '',
    photoUrl: '',
    isPlaceholder: false,
  });
  const [editingId, setEditingId] = useState<string | null>(null);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const uploaded = await api.apiUpload('/api/admin/upload/image', file);
    setForm((prev) => ({ ...prev, photoUrl: uploaded.url }));
    api.notify('Teacher photo uploaded.');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      await api.apiJson(`/api/admin/teachers/${editingId}`, 'PUT', { ...form, visible: true });
      api.notify('Faculty record updated.');
      setEditingId(null);
    } else {
      await api.apiJson('/api/admin/teachers', 'POST', { ...form, visible: true });
      api.notify('Faculty member added.');
    }
    setForm({
      name: '',
      designation: '',
      category: 'TGT',
      qualification: '',
      subjects: '',
      experience: '',
      photoUrl: '',
      isPlaceholder: false,
    });
    await api.refreshAll();
  };

  const startEdit = (t: TeacherRecord) => {
    setEditingId(t.id);
    setForm({
      name: t.name,
      designation: t.designation,
      category: t.category,
      qualification: t.qualification,
      subjects: t.subjects,
      experience: t.experience,
      photoUrl: t.photoUrl,
      isPlaceholder: t.isPlaceholder,
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="font-serif text-lg font-bold text-[#0E1F3D] mb-4">
          {editingId ? 'Edit Faculty Record' : 'Add Faculty Member'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Full Name *"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={form.designation}
              onChange={(e) => setForm({ ...form, designation: e.target.value })}
              placeholder="Designation *"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value as TeacherRecord['category'] })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              {['Principal', 'PGT', 'TGT', 'PRT', 'PET', 'Special Educator', 'Counsellor', 'Admin Staff'].map(
                (c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                )
              )}
            </select>
          </div>
          <input
            type="text"
            value={form.qualification}
            onChange={(e) => setForm({ ...form, qualification: e.target.value })}
            placeholder="Qualification (e.g. M.Sc., B.Ed.)"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={form.subjects}
            onChange={(e) => setForm({ ...form, subjects: e.target.value })}
            placeholder="Subjects Taught"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={form.experience}
            onChange={(e) => setForm({ ...form, experience: e.target.value })}
            placeholder="Experience (e.g. 8 Years)"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <label className="block text-xs text-slate-600">
            <span className="font-semibold block mb-1">Optional Photo (JPG/PNG/WEBP)</span>
            <input type="file" accept="image/*" onChange={handlePhotoUpload} className="text-xs" />
          </label>
          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#7A1120] text-white text-xs font-semibold cursor-pointer"
            >
              {editingId ? 'Save Faculty Update' : 'Add Faculty Member'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <h3 className="font-serif text-lg font-bold text-[#0E1F3D]">
            Faculty Directory ({teachers.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#0E1F3D] text-white uppercase">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Qualification</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {teachers.map((t) => (
                <tr key={t.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#0E1F3D]">{t.name}</p>
                    <p className="text-slate-500">{t.designation}</p>
                  </td>
                  <td className="px-4 py-3 font-mono">{t.category}</td>
                  <td className="px-4 py-3">{t.qualification}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => startEdit(t)}
                      className="text-[#0E1F3D] font-semibold hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await api.apiJson(`/api/admin/teachers/${t.id}`, 'DELETE');
                        api.notify('Faculty member removed.');
                        await api.refreshAll();
                      }}
                      className="text-red-600 font-semibold hover:underline cursor-pointer"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 3. ACADEMICS MANAGER
// ============================================================================
export const AcademicsManager: React.FC<{
  academics: AcademicWing[];
  api: AdminApiHelpers;
}> = ({ academics, api }) => {
  const [wings, setWings] = useState<AcademicWing[]>(academics);

  const handleSave = async () => {
    await api.apiJson('/api/admin/academics', 'PUT', { academics: wings });
    api.notify('Academic wings updated.');
    await api.refreshAll();
  };

  const handlePdfUpload = async (idx: number, file: File) => {
    const res = await api.apiUpload('/api/admin/upload/pdf', file);
    const copy = [...wings];
    copy[idx] = { ...copy[idx], curriculumPdfUrl: res.url, isPlaceholder: false };
    setWings(copy);
    api.notify('Curriculum PDF uploaded. Click Save All Wings to persist.');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between bg-white rounded-xl border border-slate-200 p-5">
        <div>
          <h2 className="font-serif text-xl font-bold text-[#0E1F3D]">Academic Wings & Curriculum PDFs</h2>
          <p className="text-xs text-slate-500">Edit Pre-Primary through Senior Secondary subjects and attach syllabus PDFs.</p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          className="px-4 py-2 rounded-lg bg-[#7A1120] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          <span>Save All Wings</span>
        </button>
      </div>

      {wings.map((w, idx) => (
        <div key={w.id} className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={w.title}
              onChange={(e) => {
                const copy = [...wings];
                copy[idx] = { ...w, title: e.target.value };
                setWings(copy);
              }}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold"
            />
            <input
              type="text"
              value={w.gradeRange}
              onChange={(e) => {
                const copy = [...wings];
                copy[idx] = { ...w, gradeRange: e.target.value };
                setWings(copy);
              }}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <textarea
            rows={2}
            value={w.description}
            onChange={(e) => {
              const copy = [...wings];
              copy[idx] = { ...w, description: e.target.value, isPlaceholder: false };
              setWings(copy);
            }}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={w.subjects.join(', ')}
            onChange={(e) => {
              const copy = [...wings];
              copy[idx] = {
                ...w,
                subjects: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
              };
              setWings(copy);
            }}
            placeholder="Comma-separated subjects"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
            <label className="inline-flex items-center gap-2 cursor-pointer text-[#0E1F3D] font-semibold">
              <Upload className="w-3.5 h-3.5 text-[#7A1120]" />
              <span>Upload Syllabus PDF</span>
              <input
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handlePdfUpload(idx, f);
                }}
              />
            </label>
            {w.curriculumPdfUrl && (
              <a href={w.curriculumPdfUrl} target="_blank" rel="noopener noreferrer" className="text-[#7A1120] underline">
                View Uploaded Syllabus PDF
              </a>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

// ============================================================================
// 4. CO-CURRICULAR, NEWS/EVENTS, GALLERY, TOPPERS MANAGERS
// ============================================================================
export const CoCurricularManager: React.FC<{
  items: CoCurricularActivity[];
  api: AdminApiHelpers;
}> = ({ items, api }) => {
  const [form, setForm] = useState({
    title: '',
    category: 'Sports & Athletics' as CoCurricularActivity['category'],
    schedule: '',
    description: '',
    coordinator: '',
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.apiJson('/api/admin/cocurricular', 'POST', { ...form, isPlaceholder: false });
    setForm({ title: '', category: 'Sports & Athletics', schedule: '', description: '', coordinator: '' });
    api.notify('Co-curricular activity added.');
    await api.refreshAll();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="font-serif text-lg font-bold text-[#0E1F3D] mb-4">Add Co-Curricular Programme</h2>
        <form onSubmit={handleAdd} className="space-y-3">
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Activity Title *"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value as CoCurricularActivity['category'] })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            {['Sports & Athletics', 'Clubs & Societies', 'Performing & Visual Arts', 'Competitions & Houses'].map(
              (c) => (
                <option key={c} value={c}>{c}</option>
              )
            )}
          </select>
          <input
            type="text"
            value={form.schedule}
            onChange={(e) => setForm({ ...form, schedule: e.target.value })}
            placeholder="Schedule / Timings"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={form.coordinator}
            onChange={(e) => setForm({ ...form, coordinator: e.target.value })}
            placeholder="Faculty Coordinator"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Description"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <button type="submit" className="px-4 py-2 rounded-lg bg-[#7A1120] text-white text-xs font-semibold cursor-pointer">
            Add Programme
          </button>
        </form>
      </div>

      <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6 divide-y divide-slate-200">
        {items.map((c) => (
          <div key={c.id} className="py-3.5 flex items-start justify-between gap-4">
            <div>
              <p className="text-xs text-[#7A1120] font-semibold">{c.category} · {c.schedule}</p>
              <p className="font-bold text-sm text-[#0E1F3D]">{c.title}</p>
              <p className="text-xs text-slate-600 mt-1">{c.description}</p>
            </div>
            <button
              type="button"
              onClick={async () => {
                await api.apiJson(`/api/admin/cocurricular/${c.id}`, 'DELETE');
                api.notify('Activity removed.');
                await api.refreshAll();
              }}
              className="text-red-600 hover:bg-red-50 p-1.5 rounded cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export const NewsEventsManager: React.FC<{
  items: NewsEventItem[];
  api: AdminApiHelpers;
}> = ({ items, api }) => {
  const [form, setForm] = useState({
    title: '',
    type: 'News' as NewsEventItem['type'],
    date: new Date().toISOString().slice(0, 10),
    summary: '',
    content: '',
    attachmentPdfUrl: '',
    published: true,
  });

  const handleUploadPdf = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const res = await api.apiUpload('/api/admin/upload/pdf', f);
    setForm((prev) => ({ ...prev, attachmentPdfUrl: res.url }));
    api.notify('Circular PDF uploaded.');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.apiJson('/api/admin/news-events', 'POST', { ...form, isPlaceholder: false });
    setForm({
      title: '',
      type: 'News',
      date: new Date().toISOString().slice(0, 10),
      summary: '',
      content: '',
      attachmentPdfUrl: '',
      published: true,
    });
    api.notify('Notice/Event published.');
    await api.refreshAll();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="font-serif text-lg font-bold text-[#0E1F3D] mb-4">Publish News, Circular or Event</h2>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Headline / Circular Title *"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value as NewsEventItem['type'] })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="News">News</option>
              <option value="Circular">Circular</option>
              <option value="Event">Event</option>
            </select>
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
            />
          </div>
          <input
            type="text"
            value={form.summary}
            onChange={(e) => setForm({ ...form, summary: e.target.value })}
            placeholder="Short summary"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <textarea
            rows={4}
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            placeholder="Full circular or event details"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <label className="block text-xs text-slate-600">
            <span className="font-semibold block mb-1">Optional Circular PDF Attachment</span>
            <input type="file" accept="application/pdf" onChange={handleUploadPdf} className="text-xs" />
          </label>
          <button type="submit" className="px-4 py-2 rounded-lg bg-[#7A1120] text-white text-xs font-semibold cursor-pointer">
            Publish Now
          </button>
        </form>
      </div>

      <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6 divide-y divide-slate-200">
        {items.map((n) => (
          <div key={n.id} className="py-3.5 flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-mono text-slate-500">
                {n.date} · {n.type} · {n.published ? 'Published' : 'Draft'}
              </p>
              <p className="font-bold text-sm text-[#0E1F3D] mt-0.5">{n.title}</p>
              <p className="text-xs text-slate-600 mt-1">{n.summary}</p>
              {n.attachmentPdfUrl && (
                <a href={n.attachmentPdfUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-[#7A1120] font-semibold mt-1">
                  <FileText className="w-3.5 h-3.5" /> PDF Attached
                </a>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={async () => {
                  await api.apiJson(`/api/admin/news-events/${n.id}`, 'PUT', {
                    ...n,
                    published: !n.published,
                  });
                  await api.refreshAll();
                }}
                className="px-2.5 py-1 rounded border border-slate-300 text-xs cursor-pointer"
              >
                {n.published ? 'Unpublish' : 'Publish'}
              </button>
              <button
                type="button"
                onClick={async () => {
                  await api.apiJson(`/api/admin/news-events/${n.id}`, 'DELETE');
                  api.notify('Item deleted.');
                  await api.refreshAll();
                }}
                className="text-red-600 p-1.5 rounded hover:bg-red-50 cursor-pointer"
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

export const GalleryManager: React.FC<{
  items: GalleryItem[];
  api: AdminApiHelpers;
}> = ({ items, api }) => {
  const [form, setForm] = useState({
    title: '',
    mediaType: 'photo' as 'photo' | 'video',
    category: 'Campus' as GalleryItem['category'],
    mediaUrl: '',
    caption: '',
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const res = await api.apiUpload('/api/admin/upload/image', f);
    setForm((prev) => ({ ...prev, mediaUrl: res.url }));
    api.notify('Photo uploaded to server.');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.apiJson('/api/admin/gallery', 'POST', { ...form, isPlaceholder: false });
    setForm({ title: '', mediaType: 'photo', category: 'Campus', mediaUrl: '', caption: '' });
    api.notify('Gallery item saved.');
    await api.refreshAll();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="font-serif text-lg font-bold text-[#0E1F3D] mb-4">Add Photo or Video</h2>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Title *"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={form.mediaType}
              onChange={(e) => setForm({ ...form, mediaType: e.target.value as 'photo' | 'video' })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="photo">Photo</option>
              <option value="video">Video Link</option>
            </select>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value as GalleryItem['category'] })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              {['Campus', 'Classrooms & Labs', 'Events & Celebrations', 'Sports', 'Achievements'].map(
                (c) => (
                  <option key={c} value={c}>{c}</option>
                )
              )}
            </select>
          </div>
          {form.mediaType === 'photo' ? (
            <label className="block text-xs text-slate-600">
              <span className="font-semibold block mb-1">Upload Image (JPG/PNG/WEBP)</span>
              <input type="file" accept="image/*" onChange={handleImageUpload} className="text-xs" />
            </label>
          ) : (
            <input
              type="url"
              value={form.mediaUrl}
              onChange={(e) => setForm({ ...form, mediaUrl: e.target.value })}
              placeholder="Video URL (https://...)"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          )}
          <input
            type="text"
            value={form.caption}
            onChange={(e) => setForm({ ...form, caption: e.target.value })}
            placeholder="Caption"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <button type="submit" className="px-4 py-2 rounded-lg bg-[#7A1120] text-white text-xs font-semibold cursor-pointer">
            Add to Gallery
          </button>
        </form>
      </div>

      <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {items.map((g) => (
          <div key={g.id} className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col justify-between gap-2">
            <div>
              {g.mediaUrl && g.mediaType === 'photo' && (
                <img src={g.mediaUrl} alt={g.title} className="w-full h-32 object-cover rounded-lg mb-2" />
              )}
              <p className="text-xs font-mono text-slate-500">{g.mediaType} · {g.category}</p>
              <p className="font-bold text-sm text-[#0E1F3D]">{g.title}</p>
              <p className="text-xs text-slate-600 mt-0.5">{g.caption}</p>
            </div>
            <button
              type="button"
              onClick={async () => {
                await api.apiJson(`/api/admin/gallery/${g.id}`, 'DELETE');
                api.notify('Gallery item deleted.');
                await api.refreshAll();
              }}
              className="self-end text-xs text-red-600 font-semibold hover:underline cursor-pointer"
            >
              Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ToppersManager: React.FC<{
  toppers: TopperAchievement[];
  api: AdminApiHelpers;
}> = ({ toppers, api }) => {
  const [form, setForm] = useState({
    studentName: '',
    examClass: 'Class X' as TopperAchievement['examClass'],
    academicYear: '',
    scoreOrRank: '',
    streamOrSubject: '',
    photoUrl: '',
  });

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const res = await api.apiUpload('/api/admin/upload/image', f);
    setForm((prev) => ({ ...prev, photoUrl: res.url }));
    api.notify('Student photo uploaded.');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.apiJson('/api/admin/toppers', 'POST', { ...form, isPlaceholder: false });
    setForm({ studentName: '', examClass: 'Class X', academicYear: '', scoreOrRank: '', streamOrSubject: '', photoUrl: '' });
    api.notify('Achievement / topper saved.');
    await api.refreshAll();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="font-serif text-lg font-bold text-[#0E1F3D] mb-4">Add Topper or Achievement</h2>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="text"
            required
            value={form.studentName}
            onChange={(e) => setForm({ ...form, studentName: e.target.value })}
            placeholder="Student Name or Award Title *"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={form.examClass}
              onChange={(e) => setForm({ ...form, examClass: e.target.value as TopperAchievement['examClass'] })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="Class X">Class X</option>
              <option value="Class XII">Class XII</option>
              <option value="Co-Curricular Award">Co-Curricular Award</option>
              <option value="Institutional Honour">Institutional Honour</option>
            </select>
            <input
              type="text"
              value={form.academicYear}
              onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
              placeholder="Year (e.g. 2025-26)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <input
            type="text"
            value={form.scoreOrRank}
            onChange={(e) => setForm({ ...form, scoreOrRank: e.target.value })}
            placeholder="Verified Percentage / Rank"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={form.streamOrSubject}
            onChange={(e) => setForm({ ...form, streamOrSubject: e.target.value })}
            placeholder="Stream / Competition"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <label className="block text-xs text-slate-600">
            <span className="font-semibold block mb-1">Optional Photo</span>
            <input type="file" accept="image/*" onChange={handlePhotoUpload} className="text-xs" />
          </label>
          <button type="submit" className="px-4 py-2 rounded-lg bg-[#7A1120] text-white text-xs font-semibold cursor-pointer">
            Save Record
          </button>
        </form>
      </div>

      <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6 divide-y divide-slate-200">
        {toppers.map((t) => (
          <div key={t.id} className="py-3.5 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs text-slate-500">{t.examClass} · {t.academicYear}</p>
              <p className="font-bold text-sm text-[#0E1F3D]">{t.studentName}</p>
              <p className="text-xs text-[#7A1120] font-mono font-semibold">{t.scoreOrRank} — {t.streamOrSubject}</p>
            </div>
            <button
              type="button"
              onClick={async () => {
                await api.apiJson(`/api/admin/toppers/${t.id}`, 'DELETE');
                api.notify('Record deleted.');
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
