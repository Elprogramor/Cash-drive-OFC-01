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

export type TransactionType = 'ENTRADA' | 'SAIDA';
export type TransactionSource = 'SALARIO' | 'APPS' | 'CORRIDAS' | 'DIGITAL' | 'OUTROS';

export interface Transaction {
  id: string;
  type: TransactionType;
  source: TransactionSource;
  category: string;
  description: string;
  value: number;
  date: string; // yyyy-mm-dd
}

export interface MetasState {
  metaSobraMensal: number;
  metaRendaApps: number;
  metaReserva: number;
}

interface FinanceContextValue {
  transactions: Transaction[];
  metas: MetasState;
  addTransaction: (input: Omit<Transaction, 'id'>) => void;
  setMetas: (metas: MetasState) => void;
  totalEntradas: number;
  totalSaidas: number;
  saldo: number;
  isHydrated: boolean;
}

const FinanceContext = createContext<FinanceContextValue | undefined>(undefined);

const STORAGE_KEY = 'turnoextra_finance_demo';

const DEFAULT_TRANSACTIONS: Transaction[] = [
  {
    id: '1',
    type: 'ENTRADA',
    source: 'APPS',
    category: 'Entrega iFood',
    description: 'Sequência de entregas no jantar',
    value: 120,
    date: '2025-11-21',
  },
  {
    id: '2',
    type: 'SAIDA',
    source: 'CORRIDAS',
    category: 'Gasolina',
    description: 'Abastecimento da semana',
    value: 150,
    date: '2025-11-20',
  },
  {
    id: '3',
    type: 'ENTRADA',
    source: 'DIGITAL',
    category: 'Freela social media',
    description: 'Gestão de redes para pequeno negócio',
    value: 450,
    date: '2025-11-18',
  },
  {
    id: '4',
    type: 'SAIDA',
    source: 'OUTROS',
    category: 'Cartão de crédito',
    description: 'Fatura do mês',
    value: 380,
    date: '2025-11-17',
  },
];

const DEFAULT_METAS: MetasState = {
  metaSobraMensal: 3500,
  metaRendaApps: 2000,
  metaReserva: 1000,
};

interface PersistedFinanceState {
  transactions: Transaction[];
  metas: MetasState;
}

export function FinanceProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>(
    DEFAULT_TRANSACTIONS,
  );
  const [metas, setMetasState] = useState<MetasState>(DEFAULT_METAS);
  const [isHydrated, setIsHydrated] = useState(false);

  // Hidrata a partir do localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        setIsHydrated(true);
        return;
      }

      const parsed = JSON.parse(raw) as PersistedFinanceState | null;
      if (parsed?.transactions && Array.isArray(parsed.transactions)) {
        setTransactions(parsed.transactions);
      }
      if (parsed?.metas) {
        setMetasState(parsed.metas);
      }
    } catch (error) {
      console.error('Erro ao carregar finanças do localStorage', error);
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Persiste no localStorage sempre que mudar
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const payload: PersistedFinanceState = {
      transactions,
      metas,
    };

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (error) {
      console.error('Erro ao salvar finanças no localStorage', error);
    }
  }, [transactions, metas]);

  const addTransaction = useCallback((input: Omit<Transaction, 'id'>) => {
    setTransactions((prev) => [
      {
        ...input,
        id: String(Date.now()),
      },
      ...prev,
    ]);
  }, []);

  const setMetas = useCallback((next: MetasState) => {
    setMetasState(next);
  }, []);

  const { totalEntradas, totalSaidas, saldo } = useMemo(() => {
    const entradas = transactions
      .filter((t) => t.type === 'ENTRADA')
      .reduce((acc, t) => acc + t.value, 0);
    const saidas = transactions
      .filter((t) => t.type === 'SAIDA')
      .reduce((acc, t) => acc + t.value, 0);

    return {
      totalEntradas: entradas,
      totalSaidas: saidas,
      saldo: entradas - saidas,
    };
  }, [transactions]);

  const value: FinanceContextValue = useMemo(
    () => ({
      transactions,
      metas,
      addTransaction,
      setMetas,
      totalEntradas,
      totalSaidas,
      saldo,
      isHydrated,
    }),
    [
      transactions,
      metas,
      addTransaction,
      setMetas,
      totalEntradas,
      totalSaidas,
      saldo,
      isHydrated,
    ],
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance(): FinanceContextValue {
  const ctx = useContext(FinanceContext);
  if (!ctx) {
    throw new Error('useFinance deve ser usado dentro de FinanceProvider');
  }
  return ctx;
}
