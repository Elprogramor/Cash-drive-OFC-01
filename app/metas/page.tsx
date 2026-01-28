'use client';

import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useFinance } from '@/context/FinanceContext';

export default function MetasPage() {
  const { user, isLoading, logout } = useAuth();
  const { metas, setMetas, transactions, saldo, isHydrated } = useFinance();
  const router = useRouter();

  const [metaSobraMensal, setMetaSobraMensal] = useState('3500');
  const [metaRendaApps, setMetaRendaApps] = useState('2000');
  const [metaReserva, setMetaReserva] = useState('1000');
  const [feedback, setFeedback] = useState<string | null>(null);

  // Assim que as finanças estiverem hidratadas, sincroniza o formulário com as metas salvas
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (!isHydrated) return;

    setMetaSobraMensal(metas.metaSobraMensal.toFixed(2).replace('.', ','));
    setMetaRendaApps(metas.metaRendaApps.toFixed(2).replace('.', ','));
    setMetaReserva(metas.metaReserva.toFixed(2).replace('.', ','));
  }, [isHydrated, metas]);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Protege a rota
  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/login');
    }
  }, [isLoading, user, router]);

  const isLoadingPage =
    isLoading || !isHydrated || (!user && typeof window !== 'undefined');

  if (isLoadingPage) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-50">
        <p className="text-sm text-slate-300">
          Carregando suas metas do painel...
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

  const parseCurrency = (value: string) => {
    const numeric = Number(value.replace(/\./g, '').replace(',', '.'));
    return Number.isNaN(numeric) || numeric <= 0 ? 0 : numeric;
  };

  const metaSobraMensalNumber = parseCurrency(metaSobraMensal) || 1;
  const metaRendaAppsNumber = parseCurrency(metaRendaApps) || 1;
  const metaReservaNumber = parseCurrency(metaReserva) || 1;

  // Valores atuais calculados a partir das transações reais
  const sobraAtual = saldo; // entradas - saídas

  const rendaAppsAtual = transactions
    .filter(
      (t) =>
        t.type === 'ENTRADA' &&
        (t.source === 'APPS' || t.source === 'CORRIDAS' || t.source === 'DIGITAL'),
    )
    .reduce((acc, t) => acc + t.value, 0);

  // Reserva ainda é um indicador ilustrativo nesta versão demo.
  // No futuro, vamos permitir marcar transações como "reserva" para alimentar esse número.
  const reservaAtual = 0;

  const progressoSobra = Math.min(
    100,
    Math.round((sobraAtual / metaSobraMensalNumber) * 100),
  );
  const progressoRendaApps = Math.min(
    100,
    Math.round((rendaAppsAtual / metaRendaAppsNumber) * 100),
  );
  const progressoReserva = Math.min(
    100,
    Math.round((reservaAtual / metaReservaNumber) * 100),
  );

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const nextMetas = {
      metaSobraMensal: parseCurrency(metaSobraMensal),
      metaRendaApps: parseCurrency(metaRendaApps),
      metaReserva: parseCurrency(metaReserva),
    };

    setMetas(nextMetas);

    setFeedback(
      'Metas atualizadas. Na versão SaaS, o painel vai usar esses números em todos os cálculos, gráficos e notificações.',
    );
  };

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

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-4 py-6 md:px-6 lg:px-10">
        {/* Topbar com Dashboard, sino e perfil */}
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
          </div>
        </div>

        {/* Cabeçalho */}
        <header className="flex flex-col justify-between gap-4 border-b border-slate-800/60 pb-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-emerald-400">
              Metas do painel
            </p>
            <h1 className="mt-1 text-xl font-semibold text-slate-50 sm:text-2xl">
              Defina quanto quer fazer e quanto quer ver sobrando de verdade
            </h1>
            <p className="mt-1 max-w-xl text-xs text-slate-400 sm:text-sm">
              Aqui você escolhe os números que fazem sentido pra sua realidade:
              quanto quer que sobre, quanto quer tirar dos apps e quanto pretende
              separar para reserva ou quitação de dívidas. O painel cruza isso
              com o que você registra em Transações.
            </p>
          </div>

          <div className="flex flex-col items-end gap-2 text-[11px] text-slate-400">
            <button
              type="button"
              onClick={() => {
                logout();
                router.push('/login');
              }}
              className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
            >
              Sair
            </button>
            <Link
              href="/"
              className="text-[11px] font-medium text-emerald-400 underline-offset-2 hover:underline"
            >
              Voltar para o dashboard
            </Link>
          </div>
        </header>

        {/* Resumo das metas x progresso atual */}
        <section className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 shadow-sm">
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
              Meta de sobra
            </p>
            <p className="mt-3 text-2xl font-semibold text-slate-50">
              R$ {metaSobraMensalNumber.toFixed(2).replace('.', ',')}
            </p>
            <p className="mt-2 text-[11px] text-slate-400">
              Quanto você quer ver sobrando depois de pagar contas e gastos do
              dia a dia, considerando tudo que entra do fixo e dos apps.
            </p>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-sky-400"
                style={{ width: `${progressoSobra}%` }}
              />
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
              Com base nas transações registradas, você estaria em torno de{' '}
              <span className="font-medium text-emerald-300">
                {isFinite(progressoSobra) ? progressoSobra : 0}% da meta
              </span>{' '}
              de sobra.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 shadow-sm">
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
              Meta de renda com apps e digital
            </p>
            <p className="mt-3 text-2xl font-semibold text-emerald-300">
              R$ {metaRendaAppsNumber.toFixed(2).replace('.', ',')}
            </p>
            <p className="mt-2 text-[11px] text-slate-400">
              Quanto você quer tirar só dos bicos: Uber, iFood, 99 e trampos
              digitais, além do fixo.
            </p>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-sky-400"
                style={{ width: `${progressoRendaApps}%` }}
              />
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
              Somando o que você marcou como entrada de apps, corridas e digital,
              você está em aproximadamente{' '}
              <span className="font-medium text-emerald-300">
                {isFinite(progressoRendaApps) ? progressoRendaApps : 0}% da meta
              </span>{' '}
              de renda extra.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 shadow-sm">
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
              Meta de reserva / quitação
            </p>
            <p className="mt-3 text-2xl font-semibold text-sky-300">
              R$ {metaReservaNumber.toFixed(2).replace('.', ',')}
            </p>
            <p className="mt-2 text-[11px] text-slate-400">
              Quanto você quer separar para reserva, investimentos ou pagar
              dívidas. Esse indicador será alimentado assim que você começar a
              marcar valores destinados a reserva dentro do painel.
            </p>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 via-emerald-400 to-emerald-300"
                style={{ width: `${progressoReserva}%` }}
              />
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
              Por enquanto, usamos esse campo como referência. Em breve, você
              verá aqui o quanto já conseguiu guardar mês a mês.
            </p>
          </div>
        </section>

        {/* Conteúdo principal */}
        <section className="mt-6 grid gap-4 lg:grid-cols-3">
          {/* Formulário de metas */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-sm lg:col-span-1">
            <h2 className="text-sm font-semibold text-slate-50">
              Ajustar metas do seu turno extra
            </h2>
            <p className="mt-1 text-[11px] text-slate-400">
              Pense em metas que são desafiadoras, mas possíveis de bater com a
              sua rotina atual de trabalho fixo + bicos.
            </p>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-200">
                  Meta de sobra (R$)
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={metaSobraMensal}
                  onChange={(e) => setMetaSobraMensal(e.target.value)}
                  placeholder="Ex: 3.500,00"
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
                <p className="mt-1 text-[10px] text-slate-500">
                  Quanto você quer ver sobrando depois de pagar tudo. Essa meta
                  conversa direto com o saldo calculado a partir das transações.
                </p>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-200">
                  Meta de renda com apps e digital (R$)
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={metaRendaApps}
                  onChange={(e) => setMetaRendaApps(e.target.value)}
                  placeholder="Ex: 2.000,00"
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
                <p className="mt-1 text-[10px] text-slate-500">
                  Quanto você quer tirar só dos bicos (Uber, iFood, 99, digital).
                  Ajuda a saber se o esforço extra está virando resultado.
                </p>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-200">
                  Meta de reserva / quitação (R$)
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={metaReserva}
                  onChange={(e) => setMetaReserva(e.target.value)}
                  placeholder="Ex: 1.000,00"
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
                <p className="mt-1 text-[10px] text-slate-500">
                  Quanto você quer separar para ficar mais leve: reserva de
                  emergência, investir ou sair de dívidas.
                </p>
              </div>

              {feedback && (
                <p className="mt-1 rounded-lg bg-emerald-500/10 px-3 py-2 text-[11px] text-emerald-200">
                  {feedback}
                </p>
              )}

              <button
                type="submit"
                className="mt-2 inline-flex w-full items-center justify-center rounded-full border border-emerald-500/70 bg-emerald-500/90 px-4 py-2 text-[11px] font-semibold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400"
              >
                Salvar metas
              </button>

              <p className="mt-2 text-[10px] text-slate-500">
                Nesta versão de demonstração, as metas ficam salvas no seu
                navegador. Quando o painel estiver 100% SaaS, essas metas vão
                para o servidor e serão usadas em todos os gráficos e alertas.
              </p>
            </form>
          </div>

          {/* Orientações e próximos passos */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-sm lg:col-span-2">
            <h2 className="text-sm font-semibold text-slate-50">
              Como usar essas metas no seu dia a dia
            </h2>
            <p className="mt-1 text-[11px] text-slate-400">
              A ideia é simples: você trabalha no fixo, corre atrás nos apps e
              talvez faça algo no digital. Essas metas servem como um placar
              para saber se o esforço está virando resultado na prática.
            </p>

            <div className="mt-4 grid gap-3 md:grid-cols-2 text-xs">
              <div className="rounded-2xl bg-slate-950/70 px-3 py-3">
                <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                  Conectando metas com transações
                </p>
                <p className="mt-2 text-slate-100">
                  Toda vez que você registrar uma entrada ou saída lá em
                  Transações, o painel usa esses valores como base para saber
                  como está o seu saldo and a renda extra.
                </p>
                <p className="mt-1 text-[10px] text-slate-500">
                  Exemplo: se sua meta de renda com apps é R$ 2.000,00 e você já
                  registrou R$ 1.200,00 vindo de apps e corridas, o painel mostra
                  que você está em 60%.
                </p>
              </div>

              <div className="rounded-2xl bg-slate-950/70 px-3 py-3">
                <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                  Ajuste sempre que a sua rotina mudar
                </p>
                <p className="mt-2 text-slate-100">
                  Mudou de escala? Pegou mais dias de app? Entrou um novo freela?
                  Volte aqui, ajuste os valores de meta e deixe o painel
                  alinhado com a sua realidade.
                </p>
                <p className="mt-1 text-[10px] text-slate-500">
                  Metas altas demais desanimam. Metas baixas demais não tiram você
                  da zona de conforto. Encontre o meio-termo.
                </p>
              </div>

              <div className="rounded-2xl bg-slate-950/70 px-3 py-3">
                <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                  Pensando em metas semanais
                </p>
                <p className="mt-2 text-slate-100">
                  Uma boa prática é quebrar a meta em metas semanais. Se sua meta
                  é R$ 2.000,00 de apps, por exemplo, pense em algo como R$
                  500,00 por semana.
                </p>
                <p className="mt-1 text-[10px] text-slate-500">
                  No futuro, o painel poderá mostrar metas semanais
                  automaticamente, com base no seu histórico.
                </p>
              </div>

              <div className="rounded-2xl bg-slate-950/70 px-3 py-3">
                <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                  Próximos passos no painel
                </p>
                <ul className="mt-2 space-y-1 text-[11px] text-slate-300">
                  <li>• Registrar suas entradas e saídas em Transações.</li>
                  <li>
                    • Acompanhar o saldo e o progresso das metas no dashboard
                    principal.
                  </li>
                  <li>
                    • Usar Notificações para ser lembrado quando estiver se
                    afastando das metas.
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-4 border-t border-slate-800 pt-3 text-[11px] text-slate-500">
              Quando conectarmos o backend, você poderá ter metas diferentes por
              mês, salvar históricos e comparar a evolução da sua grana ao longo
              do tempo.
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
