import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_HERO_SLIDES,
  DEFAULT_PUBLIC_SERVICES,
  getConfiguredApiUrl,
  STORAGE_KEYS,
} from '../config/constants';
import { api, registerUnauthorizedHandler } from '../services/api';
import type { ClientOrganization, PublicSiteData, UserAccount } from '../types';

interface AuthContextValue {
  user: UserAccount | null;
  organization: ClientOrganization | null;
  loadingAuth: boolean;
  isAuthenticated: boolean;
  isClient: boolean;
  isAnalystOrAdmin: boolean;
  isAdmin: boolean;
  publicData: PublicSiteData;
  publicDataLoaded: boolean;
  backendConfigured: boolean;
  refreshPublicData: () => Promise<void>;
  refreshUser: () => Promise<void>;
  login: (email: string, password: string) => Promise<UserAccount>;
  registerClient: (payload: Record<string, unknown>) => Promise<UserAccount>;
  bootstrapAdmin: (payload: { email: string; password: string; full_name: string }) => Promise<UserAccount>;
  logout: () => Promise<void>;
}

const DEFAULT_PUBLIC_DATA: PublicSiteData = {
  hasAdmin: true,
  services: DEFAULT_PUBLIC_SERVICES,
  heroSlides: DEFAULT_HERO_SLIDES,
  faqs: [],
  socialLinks: [],
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readStoredUser(): UserAccount | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.SESSION_USER);
    const tok = window.localStorage.getItem(STORAGE_KEYS.SESSION_TOKEN);
    if (!raw || !tok) return null;
    return JSON.parse(raw) as UserAccount;
  } catch {
    return null;
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserAccount | null>(() => readStoredUser());
  const [organization, setOrganization] = useState<ClientOrganization | null>(null);
  const [loadingAuth, setLoadingAuth] = useState<boolean>(true);
  const [publicData, setPublicData] = useState<PublicSiteData>(DEFAULT_PUBLIC_DATA);
  const [publicDataLoaded, setPublicDataLoaded] = useState<boolean>(false);

  const backendConfigured = Boolean(getConfiguredApiUrl());

  const clearSession = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEYS.SESSION_TOKEN);
    window.localStorage.removeItem(STORAGE_KEYS.SESSION_USER);
    setUser(null);
    setOrganization(null);
  }, []);

  const persistSession = useCallback((token: string, account: UserAccount) => {
    window.localStorage.setItem(STORAGE_KEYS.SESSION_TOKEN, token);
    window.localStorage.setItem(STORAGE_KEYS.SESSION_USER, JSON.stringify(account));
    setUser(account);
  }, []);

  const refreshPublicData = useCallback(async () => {
    if (!getConfiguredApiUrl()) {
      setPublicData(DEFAULT_PUBLIC_DATA);
      setPublicDataLoaded(true);
      return;
    }
    try {
      const data = await api.getPublicSiteData();
      setPublicData({
        hasAdmin: data.hasAdmin,
        services: data.services && data.services.length > 0 ? data.services : DEFAULT_PUBLIC_SERVICES,
        heroSlides: data.heroSlides && data.heroSlides.length > 0 ? data.heroSlides : DEFAULT_HERO_SLIDES,
        faqs: data.faqs || [],
        socialLinks: data.socialLinks || [],
      });
    } catch {
      // Keep default display metadata when backend is unreachable
    } finally {
      setPublicDataLoaded(true);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const tok = window.localStorage.getItem(STORAGE_KEYS.SESSION_TOKEN);
    if (!tok || !getConfiguredApiUrl()) {
      setLoadingAuth(false);
      return;
    }
    try {
      const res = await api.getMe();
      setUser(res.user);
      setOrganization(res.organization);
      window.localStorage.setItem(STORAGE_KEYS.SESSION_USER, JSON.stringify(res.user));
    } catch {
      clearSession();
    } finally {
      setLoadingAuth(false);
    }
  }, [clearSession]);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      clearSession();
    });
    void refreshUser();
    void refreshPublicData();
  }, [clearSession, refreshUser, refreshPublicData]);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await api.login(email, password);
      persistSession(res.token, res.user);
      await refreshUser();
      return res.user;
    },
    [persistSession, refreshUser]
  );

  const registerClient = useCallback(
    async (payload: Record<string, unknown>) => {
      const res = await api.registerClient(payload);
      persistSession(res.token, res.user);
      await refreshUser();
      return res.user;
    },
    [persistSession, refreshUser]
  );

  const bootstrapAdmin = useCallback(
    async (payload: { email: string; password: string; full_name: string }) => {
      const res = await api.bootstrapAdmin(payload);
      persistSession(res.token, res.user);
      await refreshPublicData();
      return res.user;
    },
    [persistSession, refreshPublicData]
  );

  const logout = useCallback(async () => {
    try {
      if (getConfiguredApiUrl() && window.localStorage.getItem(STORAGE_KEYS.SESSION_TOKEN)) {
        await api.logout();
      }
    } catch {
      // Always clear local session regardless of network outcome
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const role = user?.role || 'PUBLIC';
  const value: AuthContextValue = {
    user,
    organization,
    loadingAuth,
    isAuthenticated: Boolean(user),
    isClient: role === 'CLIENT',
    isAnalystOrAdmin: role === 'ANALYST' || role === 'ADMIN',
    isAdmin: role === 'ADMIN',
    publicData,
    publicDataLoaded,
    backendConfigured,
    refreshPublicData,
    refreshUser,
    login,
    registerClient,
    bootstrapAdmin,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider.');
  }
  return ctx;
}
