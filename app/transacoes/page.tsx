'use client';

import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  useFinance,
  type TransactionType,
  type TransactionSource,
} from '@/context/FinanceContext';

export default function TransacoesPage() {
  const { user, isLoading, logout } = useAuth();
  const {
    transactions,
    addTransaction,
    totalEntradas,
    totalSaidas,
    isHydrated,
  } = useFinance();

  const router = useRouter();

  // Estado do formulário
  const [type, setType] = useState<TransactionType>('ENTRADA');
  const [source, setSource] = useState<TransactionSource>('APPS');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [value, setValue] = useState('');
  const [date, setDate] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Protege rota
  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/login');
    }
  }, [isLoading, user, router]);

  const isLoadingPage =
    isLoading || !isHydrated || (!user && typeof window !== 'undefined');

  const profileInitials = (() => {
    if (!user?.name) return 'TE';
    const parts = user.name.trim().split(/\s+/);
    if (parts.length === 1) {
      return parts[0].charAt(0).toUpperCase();
    }
    return `${parts[0].charAt(0)}${
      parts[parts.length - 1].charAt(0) || ''
    }`.toUpperCase();
  })();

  const parseCurrency = (raw: string) => {
    const numeric = Number(raw.replace(/\./g, '').replace(',', '.'));
    return Number.isNaN(numeric) || numeric <= 0 ? 0 : numeric;
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setFeedback(null);

    const numericValue = parseCurrency(value);

    if (!date) {
      setError('Escolha a data da movimentação.');
      return;
    }

    if (numericValue <= 0) {
      setError('Informe um valor maior que zero.');
      return;
    }

    const defaultCategory =
      type === 'ENTRADA'
        ? source === 'SALARIO'
          ? 'Salário do mês'
          : 'Entrada de apps / extra'
        : 'Gasto geral';

    const defaultDescription =
      type === 'ENTRADA'
        ? 'Entrada registrada no painel'
        : 'Saída registrada no painel';

    addTransaction({
      type,
      source,
      category: category || defaultCategory,
      description: description || defaultDescription,
      value: numericValue,
      date,
    });

    setCategory('');
    setDescription('');
    setValue('');
    setDate('');

    setFeedback(
      'Transação adicionada. Na versão completa, esse valor já entra em gráficos, metas e notificações em tempo real.',
    );
  };

  if (isLoadingPage) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-50">
        <p className="text-sm text-slate-300">
          Carregando suas transações do painel...
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-50">
        <p className="text-sm text-slate-300">Redirecionando para o login...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-4 py-6 md:px-6 lg:px-10">
        {/* Topbar com botão de dashboard, sino e perfil */}
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-950/80 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-900"
              aria-label="Ir para o dashboard"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500/15 text-[13px] font-semibold text-emerald-300">
                ◈
              </span>
              <span>Dashboard</span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-slate-800 bg-slate-950/80 text-sm text-slate-200 hover:bg-slate-900"
              aria-label="Ver notificações"
            >
              <span aria-hidden>🔔</span>
              <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-emerald-400" />
            </button>

            <Link
              href="/perfil"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-xs font-semibold text-slate-100 hover:bg-slate-800"
              aria-label="Abrir perfil"
            >
              {profileInitials}
            </Link>

            <button
              type="button"
              onClick={() => {
                logout();
                router.push('/login');
              }}
              className="hidden rounded-full border border-slate-700 bg-slate-900 px-3 py-1.5 text-[11px] font-medium text-slate-200 hover:bg-slate-800 sm:inline-flex"
            >
              Sair
            </button>
          </div>
        </div>

        {/* Cabeçalho da página */}
        <header className="flex flex-col justify-between gap-4 border-b border-slate-800/60 pb-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-emerald-400">
              Turno Extra · Transações
            </p>
            <h1 className="mt-1 text-xl font-semibold text-slate-50 sm:text-2xl">
              Registre o que entra e o que sai do seu turno extra
            </h1>
            <p className="mt-1 max-w-xl text-xs text-slate-400 sm:text-sm">
              Aqui é onde você alimenta o painel com a realidade: entradas do
              fixo, apps, corridas, digital e saídas do dia a dia. Quanto mais
              fiel você for, mais preciso o painel fica para te mostrar se o
              seu extra está funcionando.
            </p>
          </div>

          <div className="flex flex-col items-end gap-2 text-[11px] text-slate-400">
            <button
              type="button"
              onClick={() => {
                logout();
                router.push('/login');
              }}
              className="inline-flex rounded-full border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 sm:hidden"
            >
              Sair
            </button>
            <div className="text-right text-[11px] text-slate-500">
              <p className="font-medium text-slate-300">
                Resumo rápido deste mês
              </p>
              <p>
                Entradas: R{'$ '}
                {totalEntradas.toFixed(2).replace('.', ',')} · Saídas: R{'$ '}
                {totalSaidas.toFixed(2).replace('.', ',')}
              </p>
            </div>
          </div>
        </header>

        {/* Conteúdo principal: formulário + lista */}
        <section className="mt-6 grid gap-4 lg:grid-cols-3">
          {/* Formulário */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-sm lg:col-span-1">
            <h2 className="text-sm font-semibold text-slate-50">
              Adicionar nova movimentação
            </h2>
            <p className="mt-1 text-[11px] text-slate-400">
              Em poucos campos você registra uma entrada ou saída e já vê o
              impacto no saldo e nas metas.
            </p>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-200">
                    Tipo
                  </label>
                  <select
                    value={type}
                    onChange={(e) =>
                      setType(e.target.value as TransactionType)
                    }
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="ENTRADA">Entrada</option>
                    <option value="SAIDA">Saída</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-200">
                    Origem
                  </label>
                  <select
                    value={source}
                    onChange={(e) =>
                      setSource(e.target.value as TransactionSource)
                    }
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="SALARIO">Salário fixo</option>
                    <option value="APPS">Apps de entrega</option>
                    <option value="CORRIDAS">Corridas</option>
                    <option value="DIGITAL">Digital / freelas</option>
                    <option value="OUTROS">Outros</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-200">
                  Categoria
                </label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Ex: gasolina, mercado, pedido iFood, corrida Uber"
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
                <p className="mt-1 text-[10px] text-slate-500">
                  Nome curto que te ajude a lembrar o tipo de gasto ou entrada.
                </p>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-200">
                  Descrição (opcional)
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ex: Corrida extra no sábado à noite"
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
                <p className="mt-1 text-[10px] text-slate-500">
                  Se quiser, anote algum detalhe que faça diferença quando
                  olhar o histórico.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-200">
                    Valor (R$)
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    placeholder="Ex: 99,00"
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                  <p className="mt-1 text-[10px] text-slate-500">
                    Você pode digitar com vírgula ou ponto. O painel converte
                    automaticamente.
                  </p>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-200">
                    Data
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                  <p className="mt-1 text-[10px] text-slate-500">
                    Use a data em que a movimentação realmente aconteceu.
                  </p>
                </div>
              </div>

              {error && (
                <p className="mt-1 rounded-lg bg-rose-500/10 px-3 py-2 text-[11px] text-rose-200">
                  {error}
                </p>
              )}

              {feedback && (
                <p className="mt-1 rounded-lg bg-emerald-500/10 px-3 py-2 text-[11px] text-emerald-200">
                  {feedback}
                </p>
              )}

              <button
                type="submit"
                className="mt-2 inline-flex w-full items-center justify-center rounded-full border border-emerald-500/70 bg-emerald-500/90 px-4 py-2 text-[11px] font-semibold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400"
              >
                Salvar movimentação
              </button>

              <p className="mt-2 text-[10px] text-slate-500">
                Nesta versão de demonstração, tudo fica salvo no seu navegador.
                Na versão SaaS, as transações vão direto para o servidor e
                alimentam gráficos, metas e notificações em todos os seus
                dispositivos.
              </p>
            </form>
          </div>

          {/* Lista de transações */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-sm lg:col-span-2">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-sm font-semibold text-slate-50">
                  Histórico de movimentações
                </h2>
                <p className="mt-1 text-[11px] text-slate-400">
                  Acompanhe as últimas entradas e saídas para entender como o
                  dinheiro do seu turno extra está se movimentando.
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-2 text-xs">
              {transactions.length === 0 && (
                <p className="text-[11px] text-slate-500">
                  Nenhuma transação registrada ainda. Comece cadastrando sua
                  primeira movimentação no formulário ao lado.
                </p>
              )}

              {transactions.map((t) => {
                const isEntrada = t.type === 'ENTRADA';
                const sinal = isEntrada ? '+' : '-';
                const corValor = isEntrada ? 'text-emerald-400' : 'text-rose-400';
                const badgeBg = isEntrada
                  ? 'bg-emerald-500/15 text-emerald-200 border-emerald-500/30'
                  : 'bg-rose-500/15 text-rose-200 border-rose-500/30';

                const sourceLabelMap = {
                  SALARIO: 'Salário fixo',
                  APPS: 'Apps de entrega',
                  CORRIDAS: 'Corridas',
                  DIGITAL: 'Digital / freelas',
                  OUTROS: 'Outros',
                } as const;

                return (
                  <div
                    key={t.id}
                    className="flex items-start justify-between gap-3 rounded-2xl bg-slate-950/80 px-3 py-2"
                  >
                    <div className="flex flex-1 flex-col">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-slate-100">
                          {t.category || 'Transação'}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] ${badgeBg}`}
                        >
                          {isEntrada ? 'Entrada' : 'Saída'} ·{' '}
                          {sourceLabelMap[t.source]}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {t.description}
                      </p>
                      <p className="mt-1 text-[10px] text-slate-500">
                        {new Date(t.date).toLocaleDateString('pt-BR', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                        })}
                      </p>
                    </div>

                    <p className={`text-sm font-semibold ${corValor}`}>
                      {sinal} R${' '}
                      {t.value.toFixed(2).replace('.', ',')}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-3 border-t border-slate-800 pt-3 text-[11px] text-slate-500">
              Em versões futuras, você vai poder filtrar por período, origem,
              categoria e exportar esse histórico para planilhas.
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
