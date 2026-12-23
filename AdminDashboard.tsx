import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Building2,
  Calendar,
  DatabaseBackup,
  ExternalLink,
  FileCheck2,
  GraduationCap,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Navigation,
  Settings,
  Shield,
  Users,
  X,
} from 'lucide-react';
import type {
  AdminUserPublic,
  AdmissionEnquiry,
  AuditLogEntry,
  ContactMessage,
  PublicSiteData,
} from '../../types/school.ts';
import type { PermissionModule } from '../../../server/security.ts';
import type { AdminSessionState } from './AdminAuthScreen.tsx';
import { SchoolCrest } from '../SchoolCrest.tsx';
import {
  AcademicsManager,
  CoCurricularManager,
  GalleryManager,
  NewsEventsManager,
  PagesMenusManager,
  TeachersManager,
  ToppersManager,
  type AdminApiHelpers,
} from './AdminModulesPart1.tsx';
import {
  BackupPhpDeploymentManager,
  CbseDisclosureManager,
  CommitteesManager,
  EnquiriesManager,
  InfrastructureManager,
  SettingsSeoManager,
  UsersRbacManager,
} from './AdminModulesPart2.tsx';

interface AdminDashboardPayload {
  permissions: PermissionModule[];
  siteData: PublicSiteData;
  enquiries: AdmissionEnquiry[];
  contactMessages: ContactMessage[];
  adminUsers: AdminUserPublic[];
  auditLogs: AuditLogEntry[];
  backups: Array<{ filename: string; sizeBytes: number; createdAt: string }>;
}

interface AdminDashboardProps {
  session: AdminSessionState;
  onLogout: () => void;
  onViewPublicSite: () => void;
  onSiteDataUpdated: () => Promise<void>;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  session,
  onLogout,
  onViewPublicSite,
  onSiteDataUpdated,
}) => {
  const [activeTab, setActiveTab] = useState<PermissionModule>('overview');
  const [data, setData] = useState<AdminDashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toast, setToast] = useState<{ text: string; isError: boolean } | null>(null);

  const notify = useCallback((text: string, isError = false) => {
    setToast({ text, isError });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  }, []);

  const fetchDashboard = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/dashboard', {
        headers: { Authorization: `Bearer ${session.token}` },
      });
      if (res.status === 401) {
        onLogout();
        return;
      }
      const json = await res.json();
      setData(json);
    } catch {
      notify('Unable to load dashboard data.', true);
    } finally {
      setLoading(false);
    }
  }, [session.token, onLogout, notify]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const api: AdminApiHelpers = {
    apiJson: async (url, method, body) => {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.token}`,
          'X-CSRF-Token': session.csrfToken,
        },
        body: method !== 'GET' && body !== undefined ? JSON.stringify(body) : undefined,
      });
      const json = await res.json();
      if (!res.ok) {
        notify(json.error || 'Request failed.', true);
        throw new Error(json.error || 'Request failed');
      }
      return json;
    },
    apiUpload: async (url, file) => {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${session.token}`,
          'X-CSRF-Token': session.csrfToken,
        },
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) {
        notify(json.error || 'Upload failed.', true);
        throw new Error(json.error || 'Upload failed');
      }
      return json;
    },
    notify,
    refreshAll: async () => {
      await fetchDashboard();
      await onSiteDataUpdated();
    },
  };

  const navItems: Array<{
    key: PermissionModule;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { key: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
    { key: 'enquiries', label: 'Admission Enquiries', icon: Inbox },
    { key: 'cbse', label: 'CBSE Disclosure & PDFs', icon: FileCheck2 },
    { key: 'pages_menus', label: 'Pages & Menus', icon: Navigation },
    { key: 'teachers', label: 'Teacher Management', icon: GraduationCap },
    { key: 'academics', label: 'Academics & Syllabus', icon: BookOpen },
    { key: 'cocurricular', label: 'Co-Curricular', icon: Award },
    { key: 'news_events', label: 'Events & News', icon: Calendar },
    { key: 'gallery', label: 'Photo & Video Gallery', icon: ImageIcon },
    { key: 'toppers', label: 'Toppers & Achievements', icon: Award },
    { key: 'committees', label: 'PTA & SMC Committee', icon: Users },
    { key: 'infrastructure', label: 'Infrastructure', icon: Building2 },
    { key: 'settings_seo', label: 'Website Settings & SEO', icon: Settings },
    { key: 'users_rbac', label: 'Admin Roles (RBAC)', icon: Shield },
    { key: 'backup_restore', label: 'Backup & PHP/MySQL Kit', icon: DatabaseBackup },
  ];

  const allowedNav = navItems.filter((item) =>
    (data?.permissions || session.user.permissions).includes(item.key)
  );

  const currentTabLabel = navItems.find((i) => i.key === activeTab)?.label || 'Overview';

  return (
    <div className="min-h-screen bg-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-68 bg-[#0E1F3D] text-slate-200 border-r border-[#C89B3C]/30 shrink-0">
        <div className="p-5 border-b border-white/10 flex items-center gap-3">
          <SchoolCrest className="w-10 h-10 shrink-0" />
          <div className="min-w-0">
            <p className="font-serif text-sm font-bold text-white truncate">
              ST. A.B.R. Admin
            </p>
            <p className="text-[11px] text-[#E7C675] font-mono truncate">
              {session.user.role}
            </p>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {allowedNav.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveTab(item.key)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-medium flex items-center gap-2.5 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#7A1120] text-white'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 text-xs space-y-2">
          <p className="text-slate-400 truncate">{session.user.email}</p>
          <button
            type="button"
            onClick={onLogout}
            className="w-full py-2 px-3 rounded-lg bg-white/10 hover:bg-white/15 text-white font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 bg-[#0E1F3D] text-white h-full flex flex-col p-4">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <span className="font-serif font-bold">ST. A.B.R. Admin</span>
              <button type="button" onClick={() => setMobileNavOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-3 space-y-1">
              {allowedNav.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.key);
                      setMobileNavOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-medium flex items-center gap-2.5 ${
                      activeTab === item.key ? 'bg-[#7A1120] text-white' : 'text-slate-300'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex-1 bg-black/50" onClick={() => setMobileNavOpen(false)} />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-1.5 rounded-lg border border-slate-200"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5 text-[#0E1F3D]" />
            </button>
            <div className="text-xs sm:text-sm font-semibold text-[#0E1F3D] truncate">
              <span className="text-slate-400">Admin Console / </span>
              <span>{currentTabLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onViewPublicSite}
              className="px-3.5 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-[#0E1F3D] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>View Public Website</span>
            </button>
          </div>
        </header>

        {toast && (
          <div
            className={`mx-4 sm:mx-6 mt-4 px-4 py-3 rounded-lg border text-xs font-semibold ${
              toast.isError
                ? 'bg-red-50 border-red-200 text-red-700'
                : 'bg-emerald-50 border-emerald-200 text-emerald-800'
            }`}
          >
            {toast.text}
          </div>
        )}

        <main className="p-4 sm:p-6 flex-1">
          {loading || !data ? (
            <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-500">
              Loading administration workspace...
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                    <div className="bg-white rounded-xl border border-slate-200 p-5">
                      <p className="text-xs text-slate-500">Admission Enquiries</p>
                      <p className="text-2xl font-bold text-[#0E1F3D] font-mono tabular-nums mt-1">
                        {data.enquiries.length}
                      </p>
                      <p className="text-xs text-[#7A1120] mt-1 font-medium">
                        {data.enquiries.filter((e) => e.status === 'New').length} pending review
                      </p>
                    </div>
                    <div className="bg-white rounded-xl border border-slate-200 p-5">
                      <p className="text-xs text-slate-500">CBSE Disclosure PDFs</p>
                      <p className="text-2xl font-bold text-[#0E1F3D] font-mono tabular-nums mt-1">
                        {data.siteData.cbse.documents.filter((d) => Boolean(d.pdfUrl)).length} /{' '}
                        {data.siteData.cbse.documents.length}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">Uploaded certificates</p>
                    </div>
                    <div className="bg-white rounded-xl border border-slate-200 p-5">
                      <p className="text-xs text-slate-500">Faculty Records</p>
                      <p className="text-2xl font-bold text-[#0E1F3D] font-mono tabular-nums mt-1">
                        {data.siteData.teachers.length}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">Active teaching staff entries</p>
                    </div>
                    <div className="bg-white rounded-xl border border-slate-200 p-5">
                      <p className="text-xs text-slate-500">News, Circulars & Gallery</p>
                      <p className="text-2xl font-bold text-[#0E1F3D] font-mono tabular-nums mt-1">
                        {data.siteData.newsEvents.length + data.siteData.gallery.length}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">Published media & notices</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6">
                      <h2 className="font-serif text-lg font-bold text-[#0E1F3D] mb-3">
                        Verification & Content Readiness Checklist
                      </h2>
                      <p className="text-xs text-slate-600 mb-4">
                        Placeholder entries are marked across the database until your verified school data is saved. Use the modules on the left to replace placeholders with official records.
                      </p>
                      <div className="space-y-2 text-xs">
                        <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200">
                          <span className="font-medium text-[#0E1F3D]">School Identity, Affiliation No. & Address</span>
                          <button
                            type="button"
                            onClick={() => setActiveTab('settings_seo')}
                            className="text-[#7A1120] font-semibold hover:underline cursor-pointer"
                          >
                            Edit Settings
                          </button>
                        </div>
                        <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200">
                          <span className="font-medium text-[#0E1F3D]">CBSE Mandatory Disclosure PDFs (Appendix IX)</span>
                          <button
                            type="button"
                            onClick={() => setActiveTab('cbse')}
                            className="text-[#7A1120] font-semibold hover:underline cursor-pointer"
                          >
                            Upload PDFs
                          </button>
                        </div>
                        <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200">
                          <span className="font-medium text-[#0E1F3D]">PHP 8+ & MySQL Deployment Bundle</span>
                          <button
                            type="button"
                            onClick={() => setActiveTab('backup_restore')}
                            className="text-[#7A1120] font-semibold hover:underline cursor-pointer"
                          >
                            Inspect Code & Docs
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6">
                      <h2 className="font-serif text-lg font-bold text-[#0E1F3D] mb-3">
                        Recent Admin Audit Trail
                      </h2>
                      {data.auditLogs.length === 0 ? (
                        <p className="text-xs text-slate-500">No actions logged yet.</p>
                      ) : (
                        <div className="divide-y divide-slate-200 max-h-64 overflow-y-auto">
                          {data.auditLogs.slice(0, 12).map((log) => (
                            <div key={log.id} className="py-2.5 text-xs">
                              <p className="font-semibold text-[#0E1F3D]">
                                {log.action} · <span className="text-[#7A1120]">{log.target}</span>
                              </p>
                              <p className="text-slate-500 font-mono">
                                {log.actorEmail} ({log.actorRole}) · {new Date(log.timestamp).toLocaleString()}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'pages_menus' && (
                <PagesMenusManager menus={data.siteData.menus} pages={data.siteData.pages} api={api} />
              )}
              {activeTab === 'teachers' && (
                <TeachersManager teachers={data.siteData.teachers} api={api} />
              )}
              {activeTab === 'academics' && (
                <AcademicsManager academics={data.siteData.academics} api={api} />
              )}
              {activeTab === 'cocurricular' && (
                <CoCurricularManager items={data.siteData.cocurricular} api={api} />
              )}
              {activeTab === 'news_events' && (
                <NewsEventsManager items={data.siteData.newsEvents} api={api} />
              )}
              {activeTab === 'gallery' && (
                <GalleryManager items={data.siteData.gallery} api={api} />
              )}
              {activeTab === 'toppers' && (
                <ToppersManager toppers={data.siteData.toppers} api={api} />
              )}
              {activeTab === 'enquiries' && (
                <EnquiriesManager
                  enquiries={data.enquiries}
                  contactMessages={data.contactMessages}
                  api={api}
                />
              )}
              {activeTab === 'cbse' && (
                <CbseDisclosureManager cbse={data.siteData.cbse} api={api} />
              )}
              {activeTab === 'committees' && (
                <CommitteesManager committees={data.siteData.committees} api={api} />
              )}
              {activeTab === 'infrastructure' && (
                <InfrastructureManager facilities={data.siteData.facilities} api={api} />
              )}
              {activeTab === 'settings_seo' && (
                <SettingsSeoManager settings={data.siteData.settings} api={api} />
              )}
              {activeTab === 'users_rbac' && (
                <UsersRbacManager users={data.adminUsers} api={api} />
              )}
              {activeTab === 'backup_restore' && (
                <BackupPhpDeploymentManager backups={data.backups} token={session.token} api={api} />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
};
