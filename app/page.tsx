'use client';

import { useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useFinance } from '@/context/FinanceContext';

export default function Home() {
  const { user, isLoading, logout } = useAuth();
  const {
    transactions,
    metas,
    totalEntradas,
    totalSaidas,
    saldo,
    isHydrated,
  } = useFinance();

  const router = useRouter();

  // Protege a rota principal
  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/login');
    }
  }, [isLoading, user, router]);

  const isLoadingPage =
    isLoading || !isHydrated || (!user && typeof window !== 'undefined');

  const rendaAppsAtual = useMemo(
    () =>
      transactions
        .filter(
          (t) =>
            t.type === 'ENTRADA' &&
            (t.source === 'APPS' || t.source === 'CORRIDAS' || t.source === 'DIGITAL'),
        )
        .reduce((acc, t) => acc + t.value, 0),
    [transactions],
  );

  const progressoSobra = useMemo(() => {
    const alvo = metas.metaSobraMensal || 1;
    return Math.min(100, Math.max(0, Math.round((saldo / alvo) * 100)));
  }, [saldo, metas.metaSobraMensal]);

  const progressoRendaApps = useMemo(() => {
    const alvo = metas.metaRendaApps || 1;
    return Math.min(100, Math.max(0, Math.round((rendaAppsAtual / alvo) * 100)));
  }, [rendaAppsAtual, metas.metaRendaApps]);

  const ultimasTransacoes = useMemo(
    () => transactions.slice(0, 6),
    [transactions],
  );

  const jobShortLabel = (() => {
    if (!user) return '';
    switch (user.jobType) {
      case 'CLT_BICOS':
        return 'fixo + bicos em apps';
      case 'APENAS_APPS':
        return 'apps (Uber, iFood, 99, etc.)';
      case 'DIGITAL':
        return 'trampo digital';
      case 'OUTROS':
      default:
        return 'sua rotina atual';
    }
  })();

  const firstName = user?.name?.split(' ')[0] || 'por aqui';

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

  if (isLoadingPage) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-50">
        <p className="text-sm text-slate-300">
          Montando seu painel do turno extra...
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
        {/* Topbar com ícone de dashboard, sino e perfil */}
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

        {/* Cabeçalho principal */}
        <header className="flex flex-col justify-between gap-4 border-b border-slate-800/60 pb-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-emerald-400">
              Turno Extra · Painel de finanças
            </p>
            <h1 className="mt-1 text-2xl font-semibold text-slate-50 sm:text-3xl">
              Boa, {firstName}. Vamos ver se o seu extra está valendo a pena.
            </h1>
            <p className="mt-1 max-w-xl text-xs text-slate-400 sm:text-sm">
              Aqui você acompanha, em poucos cards, como está o dinheiro do seu
              trabalho de {jobShortLabel}: o que entrou, o que saiu, o quanto está
              chegando dos apps e quanto isso conversa com as metas que você
              definiu.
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
              <p className="font-medium text-slate-300">Modo demonstração</p>
              <p>Seus dados estão salvos apenas neste navegador.</p>
            </div>
          </div>
        </header>

        {/* Cards principais */}
        <section className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 shadow-sm">
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
              Saldo do turno extra
            </p>
            <p
              className={`mt-3 text-3xl font-semibold ${
                saldo >= 0 ? 'text-emerald-300' : 'text-rose-300'
              }`}
            >
              R$ {saldo.toFixed(2).replace('.', ',')}
            </p>
            <p className="mt-2 text-[11px] text-slate-400">
              Entradas menos saídas das transações que você registrou. Esse é o
              número que mostra se o extra está ajudando ou apertando.
            </p>
            <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
              <span>
                Entradas:{' '}
                <span className="font-medium text-emerald-300">
                  R$ {totalEntradas.toFixed(2).replace('.', ',')}
                </span>
              </span>
              <span>
                Saídas:{' '}
                <span className="font-medium text-rose-300">
                  R$ {totalSaidas.toFixed(2).replace('.', ',')}
                </span>
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 shadow-sm">
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
              Renda com apps e digital
            </p>
            <p className="mt-3 text-3xl font-semibold text-emerald-300">
              R$ {rendaAppsAtual.toFixed(2).replace('.', ',')}
            </p>
            <p className="mt-2 text-[11px] text-slate-400">
              Soma do que você marcou como entrada de apps, corridas e trabalhos
              digitais. Esse é o coração do seu turno extra.
            </p>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-sky-400"
                style={{ width: `${progressoRendaApps}%` }}
              />
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
              Com base na meta de renda com apps, você está em torno de{' '}
              <span className="font-medium text-emerald-300">
                {isFinite(progressoRendaApps) ? progressoRendaApps : 0}%
              </span>{' '}
              do que definiu para o mês.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 shadow-sm">
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
              Progresso de sobra do mês
            </p>
            <p className="mt-3 text-3xl font-semibold text-slate-50">
              {isFinite(progressoSobra) ? progressoSobra : 0}%
            </p>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-emerald-300"
                style={{ width: `${progressoSobra}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] text-slate-400">
              A meta de sobra é de{' '}
              <span className="font-medium text-emerald-300">
                R$ {metas.metaSobraMensal.toFixed(2).replace('.', ',')}
              </span>{' '}
              por mês. O painel cruza o saldo atual com esse alvo para te mostrar
              se você está chegando lá.
            </p>
          </div>
        </section>

        {/* Conteúdo principal: lado esquerdo = histórico, direito = próximos passos */}
        <section className="mt-6 grid gap-4 lg:grid-cols-3">
          {/* Histórico rápido */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-sm lg:col-span-2">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-sm font-semibold text-slate-50">
                  Últimas movimentações
                </h2>
                <p className="mt-1 text-[11px] text-slate-400">
                  Um resumo rápido do que você tem registrado recentemente. Use
                  isso para sentir se está entrando mais do que saindo.
                </p>
              </div>
              <Link
                href="/transacoes"
                className="text-[11px] font-medium text-emerald-400 underline-offset-2 hover:underline"
              >
                Ver todas as transações
              </Link>
            </div>

            <div className="mt-4 space-y-2 text-xs">
              {ultimasTransacoes.length === 0 && (
                <p className="text-[11px] text-slate-500">
                  Nenhuma transação registrada ainda. Comece adicionando sua
                  primeira entrada ou saída na tela de Transações.
                </p>
              )}

              {ultimasTransacoes.map((t) => {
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
              No futuro, esse bloco pode virar um gráfico de linha ou barras com
              o histórico das suas entradas e saídas por dia ou por semana.
            </div>
          </div>

          {/* Próximos passos e atalhos */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-sm lg:col-span-1">
            <h2 className="text-sm font-semibold text-slate-50">
              Próximos passos dentro do painel
            </h2>
            <p className="mt-1 text-[11px] text-slate-400">
              Use esses atalhos para manter o turno extra sob controle sem
              precisar abrir mil telas.
            </p>

            <div className="mt-4 space-y-3 text-[11px]">
              <Link
                href="/transacoes"
                className="block rounded-2xl border border-slate-800 bg-slate-950/70 px-3 py-3 text-slate-200 hover:bg-slate-900"
              >
                <p className="font-medium">Registrar novas entradas e saídas</p>
                <p className="mt-1 text-[10px] text-slate-500">
                  Anote o que entrou dos apps, corridas and digital, e o que saiu
                  em contas e cartão.
                </p>
              </Link>

              <Link
                href="/metas"
                className="block rounded-2xl border border-slate-800 bg-slate-950/70 px-3 py-3 text-slate-200 hover:bg-slate-900"
              >
                <p className="font-medium">Revisar metas do mês</p>
                <p className="mt-1 text-[10px] text-slate-500">
                  Ajuste quanto quer tirar de apps e quanto quer ver sobrando de
                  verdade.
                </p>
              </Link>

              <Link
                href="/notificacoes"
                className="block rounded-2xl border border-slate-800 bg-slate-950/70 px-3 py-3 text-slate-200 hover:bg-slate-900"
              >
                <p className="font-medium">Configurar alertas inteligentes</p>
                <p className="mt-1 text-[10px] text-slate-500">
                  Combine o painel para te lembrar quando estiver muitos dias sem
                  registrar nada ou distante das metas.
                </p>
              </Link>

              <Link
                href="/suporte"
                className="block rounded-2xl border border-slate-800 bg-slate-950/70 px-3 py-3 text-slate-200 hover:bg-slate-900"
              >
                <p className="font-medium">Falar com o suporte (demo)</p>
                <p className="mt-1 text-[10px] text-slate-500">
                  Quando bater qualquer dúvida, você pode abrir um chamado rápido
                  e pedir ajuda nos seus números.
                </p>
              </Link>
            </div>

            <div className="mt-4 border-t border-slate-800 pt-3 text-[11px] text-slate-500">
              Na versão SaaS, este dashboard também pode mostrar comparativos por
              mês, metas batidas, dias de maior movimento e muito mais.
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
