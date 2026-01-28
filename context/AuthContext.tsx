'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { ReactNode } from 'react';

// Tipos básicos do usuário para este protótipo
export type JobType = 'CLT_BICOS' | 'APENAS_APPS' | 'DIGITAL' | 'OUTROS';

export interface AuthUser {
  name: string;
  email: string;
  jobType: JobType;
}

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: {
    name: string;
    email: string;
    password: string;
    jobType: JobType;
  }) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const STORAGE_KEY = 'turnoextra_user_demo';

// AVISO IMPORTANTE:
// Este auth é APENAS para protótipo/local. Não use este esquema
// (senha em localStorage, sem hash) em produção.

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Carrega usuário salvo no navegador (se existir)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        setIsLoading(false);
        return;
      }

      const parsed = JSON.parse(raw) as {
        user: AuthUser;
        password: string;
      } | null;

      if (parsed?.user) {
        setUser(parsed.user);
      }
    } catch (error) {
      console.error('Erro ao carregar usuário do localStorage', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    if (typeof window === 'undefined') return;

    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      throw new Error('Nenhuma conta demo encontrada. Crie uma conta primeiro.');
    }

    const parsed = JSON.parse(raw) as {
      user: AuthUser;
      password: string;
    } | null;

    if (!parsed?.user || !parsed.password) {
      throw new Error('Dados de conta inválidos. Crie uma nova conta.');
    }

    const emailOk = parsed.user.email.toLowerCase() === email.toLowerCase();
    const passwordOk = parsed.password === password;

    if (!emailOk || !passwordOk) {
      throw new Error('E-mail ou senha incorretos para esta conta demo.');
    }

    setUser(parsed.user);
  }, []);

  const register = useCallback(
    async (data: {
      name: string;
      email: string;
      password: string;
      jobType: JobType;
    }) => {
      if (typeof window === 'undefined') return;

      const payload = {
        user: {
          name: data.name,
          email: data.email,
          jobType: data.jobType,
        } satisfies AuthUser,
        // IMPORTANTE: isto é só para protótipo! Não armazene senha assim em produção.
        password: data.password,
      };

      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      setUser(payload.user);
    },
    [],
  );

  const logout = useCallback(() => {
    // Para este protótipo, apenas limpamos o usuário da sessão.
    // Mantemos a conta demo no localStorage para permitir novo login
    // sem precisar cadastrar tudo novamente.
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, isLoading, login, register, logout }),
    [user, isLoading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider');
  }
  return ctx;
}
