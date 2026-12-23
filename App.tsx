import React, { useCallback, useEffect, useState } from 'react';
import type { PublicSiteData } from './types/school.ts';
import { SiteHeader } from './components/public/SiteHeader.tsx';
import { SiteFooter } from './components/public/SiteFooter.tsx';
import { HomePage } from './components/public/HomePage.tsx';
import { MandatoryDisclosurePage } from './components/public/MandatoryDisclosurePage.tsx';
import {
  AboutPage,
  AcademicsPage,
  AdmissionPage,
  CoCurricularPage,
  ContactPage,
  CustomDynamicPage,
  GalleryPage,
  NewsEventsPage,
} from './components/public/PublicSubpages.tsx';
import { AdminAuthScreen, type AdminSessionState } from './components/admin/AdminAuthScreen.tsx';
import { AdminDashboard } from './components/admin/AdminDashboard.tsx';

export default function App() {
  const [siteData, setSiteData] = useState<PublicSiteData | null>(null);
  const [loadError, setLoadError] = useState('');
  const [route, setRoute] = useState<string>(() => {
    const path = window.location.pathname.replace(/^\/+/, '');
    return path || 'home';
  });
  const [adminMode, setAdminMode] = useState<boolean>(() =>
    window.location.pathname.startsWith('/admin')
  );
  // Session stored strictly in React memory (never localStorage/sessionStorage)
  const [adminSession, setAdminSession] = useState<AdminSessionState | null>(null);

  const fetchSiteData = useCallback(async () => {
    try {
      const res = await fetch('/api/public/site-data');
      if (!res.ok) throw new Error('Failed to load site data');
      const data = (await res.json()) as PublicSiteData;
      setSiteData(data);
      document.title = data.settings.seoTitle || data.settings.schoolName;
    } catch {
      setLoadError('Unable to load school portal data.');
    }
  }, []);

  useEffect(() => {
    fetchSiteData();
  }, [fetchSiteData]);

  useEffect(() => {
    const onPopState = () => {
      const path = window.location.pathname.replace(/^\/+/, '');
      setAdminMode(path.startsWith('admin'));
      setRoute(path || 'home');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (nextRoute: string) => {
    const [cleanSlug, hash] = nextRoute.split('#');
    const normalized = cleanSlug.replace(/^\/+/, '') || 'home';
    setAdminMode(false);
    setRoute(normalized);
    const targetUrl = normalized === 'home' ? '/' : `/${normalized}${hash ? `#${hash}` : ''}`;
    window.history.pushState({}, '', targetUrl);

    if (hash) {
      setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const openAdmin = () => {
    setAdminMode(true);
    window.history.pushState({}, '', '/admin');
    window.scrollTo({ top: 0 });
  };

  if (loadError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
        <div className="bg-white border border-slate-200 rounded-xl p-8 max-w-md text-center space-y-4">
          <h1 className="font-serif text-xl font-bold text-[#0E1F3D]">Portal Unavailable</h1>
          <p className="text-sm text-slate-600">{loadError}</p>
          <button
            type="button"
            onClick={fetchSiteData}
            className="px-4 py-2 rounded-lg bg-[#7A1120] text-white text-xs font-semibold cursor-pointer"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  if (!siteData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center space-y-2">
          <p className="font-serif text-xl font-bold text-[#0E1F3D]">ST. A.B.R. PUBLIC SCHOOL</p>
          <p className="text-xs text-slate-500">Loading Renukoot Campus Portal...</p>
        </div>
      </div>
    );
  }

  if (adminMode) {
    if (!adminSession) {
      return (
        <AdminAuthScreen
          schoolName={siteData.settings.schoolName}
          onAuthenticated={(session) => setAdminSession(session)}
          onBackToSite={() => navigate('home')}
        />
      );
    }
    return (
      <AdminDashboard
        session={adminSession}
        onLogout={() => setAdminSession(null)}
        onViewPublicSite={() => navigate('home')}
        onSiteDataUpdated={fetchSiteData}
      />
    );
  }

  const baseRoute = route.split('/')[0];
  const matchedCustomPage = siteData.pages.find((p) => p.slug === route);

  const renderPage = () => {
    if (baseRoute === 'home' || route === '') {
      return <HomePage data={siteData} onNavigate={navigate} />;
    }
    if (baseRoute === 'about') {
      return <AboutPage data={siteData} route={route} onNavigate={navigate} />;
    }
    if (baseRoute === 'academics') {
      return <AcademicsPage data={siteData} route={route} onNavigate={navigate} />;
    }
    if (baseRoute === 'cocurricular') {
      return <CoCurricularPage data={siteData} route={route} onNavigate={navigate} />;
    }
    if (baseRoute === 'mandatory-disclosure') {
      return <MandatoryDisclosurePage data={siteData} />;
    }
    if (baseRoute === 'admission') {
      return <AdmissionPage data={siteData} route={route} onNavigate={navigate} />;
    }
    if (baseRoute === 'news') {
      return <NewsEventsPage data={siteData} route={route} onNavigate={navigate} />;
    }
    if (baseRoute === 'gallery') {
      return <GalleryPage data={siteData} route={route} onNavigate={navigate} />;
    }
    if (baseRoute === 'contact') {
      return <ContactPage data={siteData} route={route} onNavigate={navigate} />;
    }
    if (matchedCustomPage) {
      return <CustomDynamicPage page={matchedCustomPage} />;
    }
    return <HomePage data={siteData} onNavigate={navigate} />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SiteHeader
        settings={siteData.settings}
        menus={siteData.menus}
        currentRoute={route}
        onNavigate={navigate}
        onOpenAdmin={openAdmin}
      />
      <main className="flex-1">{renderPage()}</main>
      <SiteFooter
        settings={siteData.settings}
        onNavigate={navigate}
        onOpenAdmin={openAdmin}
      />
    </div>
  );
}
