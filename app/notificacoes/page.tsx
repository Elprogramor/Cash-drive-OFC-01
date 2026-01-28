'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

type NotificationType = 'LEMBRETE' | 'META' | 'OFERTA';

type FilterOption = 'TODAS' | NotificationType;

interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  createdAt: string; // ISO
  read: boolean;
  relatedPath?: string;
}

const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: '1',
    type: 'LEMBRETE',
    title: 'Você está há alguns dias sem registrar nada',
    message:
      'Faz 7 dias que você não registra entradas ou saídas. Anotar rápido evita perder o controle do que entrou dos apps e do fixo.',
    createdAt: '2025-11-21T20:30:00Z',
    read: false,
    relatedPath: '/transacoes',
  },
  {
    id: '2',
    type: 'META',
    title: 'Meta de renda com apps quase batida',
    message:
      'Você já estaria em cerca de 85% da meta de renda com apps e digital usando os valores exemplo. Um pouco mais de corridas e entregas e você bate o alvo.',
    createdAt: '2025-11-20T16:10:00Z',
    read: false,
    relatedPath: '/metas',
  },
  {
    id: '3',
    type: 'META',
    title: 'Sobra do mês abaixo do que você definiu',
    message:
      'Pelas simulações, a sobra do mês ainda está abaixo da meta. Vale revisar algumas saídas e ver o que dá para reduzir sem apertar demais.',
    createdAt: '2025-11-18T09:05:00Z',
    read: true,
    relatedPath: '/',
  },
  {
    id: '4',
    type: 'OFERTA',
    title: 'Teste antecipado das notificações inteligentes',
    message:
      'Em breve, o painel vai enviar alertas automáticos quando você se afastar das metas ou ficar muitos dias sem registrar nada. Você poderá liberar isso no plano completo.',
    createdAt: '2025-11-17T12:45:00Z',
    read: true,
    relatedPath: '/suporte',
  },
];

export default function NotificacoesPage() {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();

  const [notifications, setNotifications] = useState<Notification[]>(
    MOCK_NOTIFICATIONS,
  );
  const [filter, setFilter] = useState<FilterOption>('TODAS');

  const [remindInactivity, setRemindInactivity] = useState(true);
  const [remindMetaSobra, setRemindMetaSobra] = useState(true);
  const [remindRendaApps, setRemindRendaApps] = useState(true);
  const [marketingOffers, setMarketingOffers] = useState(true);

  // Protege a rota
  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/login');
    }
  }, [isLoading, user, router]);

  const filteredNotifications = useMemo(() => {
    if (filter === 'TODAS') return notifications;
    return notifications.filter((n) => n.type === filter);
  }, [notifications, filter]);

  if (isLoading || (!user && typeof window !== 'undefined')) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-50">
        <p className="text-sm text-slate-300">
          Carregando suas notificações...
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

  const unreadCount = notifications.filter((n) => !n.read).length;

  const jobShortLabel = (() => {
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

  function handleNotificationClick(notification: Notification) {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notification.id ? { ...n, read: true } : n)),
    );

    if (notification.relatedPath) {
      router.push(notification.relatedPath);
    }
  }

  function handleMarkAllAsRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }

  function handleClearDemo() {
    setNotifications([]);
  }

  const typeLabel: Record<NotificationType, string> = {
    LEMBRETE: 'Lembrete',
    META: 'Meta',
    OFERTA: 'Oferta',
  };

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
              {unreadCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-emerald-400" />
              )}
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
              Notificações inteligentes
            </p>
            <h1 className="mt-1 text-xl font-semibold text-slate-50 sm:text-2xl">
              Alertas para você não perder o controle do turno extra
            </h1>
            <p className="mt-1 max-w-xl text-xs text-slate-400 sm:text-sm">
              Aqui você visualiza os avisos que o painel te envia com base na
              sua rotina de {jobShortLabel}. Lembretes de registro, metas e
              oportunidades de organizar melhor o dinheiro.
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

        {/* Resumo e filtros */}
        <section className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 shadow-sm md:col-span-1">
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
              Resumo das notificações
            </p>
            <p className="mt-3 text-2xl font-semibold text-slate-50">
              {unreadCount} não lida{unreadCount === 1 ? '' : 's'}
            </p>
            <p className="mt-2 text-[11px] text-slate-400">
              São lembretes e avisos pensados para não te encher de mensagem, mas
              te ajudar a não perder o controle do dinheiro.
            </p>

            <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
              <button
                type="button"
                onClick={() => setFilter('TODAS')}
                className={`rounded-full border px-3 py-1 ${
                  filter === 'TODAS'
                    ? 'border-emerald-500/70 bg-emerald-500/20 text-emerald-100'
                    : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
                }`}
              >
                Todas
              </button>
              <button
                type="button"
                onClick={() => setFilter('LEMBRETE')}
                className={`rounded-full border px-3 py-1 ${
                  filter === 'LEMBRETE'
                    ? 'border-emerald-500/70 bg-emerald-500/20 text-emerald-100'
                    : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
                }`}
              >
                Lembretes
              </button>
              <button
                type="button"
                onClick={() => setFilter('META')}
                className={`rounded-full border px-3 py-1 ${
                  filter === 'META'
                    ? 'border-emerald-500/70 bg-emerald-500/20 text-emerald-100'
                    : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
                }`}
              >
                Metas
              </button>
              <button
                type="button"
                onClick={() => setFilter('OFERTA')}
                className={`rounded-full border px-3 py-1 ${
                  filter === 'OFERTA'
                    ? 'border-emerald-500/70 bg-emerald-500/20 text-emerald-100'
                    : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
                }`}
              >
                Ofertas
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-slate-300">
              <button
                type="button"
                onClick={handleMarkAllAsRead}
                className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 hover:bg-slate-800"
              >
                Marcar todas como lidas (demo)
              </button>
              <button
                type="button"
                onClick={handleClearDemo}
                className="rounded-full border border-slate-800 bg-slate-950 px-3 py-1 text-slate-400 hover:bg-slate-900"
              >
                Limpar lista demo
              </button>
            </div>

            <p className="mt-3 text-[10px] text-slate-500">
              Na versão SaaS, você vai poder receber esses avisos por push,
              e-mail ou WhatsApp — e escolher o horário preferido.
            </p>
          </div>

          {/* Preferências de notificação */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 shadow-sm md:col-span-2">
            <h2 className="text-sm font-semibold text-slate-50">
              Preferências do que o painel deve te avisar
            </h2>
            <p className="mt-1 text-[11px] text-slate-400">
              Ajuste os tipos de alerta que fazem sentido pra você agora. A ideia
              é ser útil, não encher o seu celular de notificação.
            </p>

            <div className="mt-4 grid gap-3 md:grid-cols-2 text-xs">
              <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-slate-950/70 px-3 py-3">
                <input
                  type="checkbox"
                  checked={remindInactivity}
                  onChange={(e) => setRemindInactivity(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-700 bg-slate-950 text-emerald-500 focus:ring-emerald-500"
                />
                <div>
                  <p className="text-[11px] font-medium text-slate-100">
                    Avisar quando eu ficar muitos dias sem registrar nada
                  </p>
                  <p className="mt-1 text-[10px] text-slate-500">
                    Exemplo: se passar 5–7 dias sem registrar entradas ou saídas,
                    o painel te lembra de anotar para não perder o controle.
                  </p>
                </div>
              </label>

              <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-slate-950/70 px-3 py-3">
                <input
                  type="checkbox"
                  checked={remindMetaSobra}
                  onChange={(e) => setRemindMetaSobra(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-700 bg-slate-950 text-emerald-500 focus:ring-emerald-500"
                />
                <div>
                  <p className="text-[11px] font-medium text-slate-100">
                    Avisar quando a sobra do mês estiver longe da meta
                  </p>
                  <p className="mt-1 text-[10px] text-slate-500">
                    Usamos o que você definiu em Metas + o que está em
                    Transações para te avisar quando a sobra estiver bem abaixo
                    do que você queria.
                  </p>
                </div>
              </label>

              <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-slate-950/70 px-3 py-3">
                <input
                  type="checkbox"
                  checked={remindRendaApps}
                  onChange={(e) => setRemindRendaApps(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-700 bg-slate-950 text-emerald-500 focus:ring-emerald-500"
                />
                <div>
                  <p className="text-[11px] font-medium text-slate-100">
                    Avisar sobre a meta de renda com apps e digital
                  </p>
                  <p className="mt-1 text-[10px] text-slate-500">
                    Exemplo: se você estiver muito abaixo ou muito acima da meta,
                    o painel pode te avisar para ajustar o ritmo das corridas ou
                    dos freelas.
                  </p>
                </div>
              </label>

              <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-slate-950/70 px-3 py-3">
                <input
                  type="checkbox"
                  checked={marketingOffers}
                  onChange={(e) => setMarketingOffers(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-700 bg-slate-950 text-emerald-500 focus:ring-emerald-500"
                />
                <div>
                  <p className="text-[11px] font-medium text-slate-100">
                    Receber ofertas e novidades do painel
                  </p>
                  <p className="mt-1 text-[10px] text-slate-500">
                    Lançamento de novos módulos, upgrades de plano e conteúdos
                    que ajudam a organizar melhor o dinheiro do turno extra.
                  </p>
                </div>
              </label>
            </div>

            <p className="mt-3 text-[10px] text-slate-500">
              Nesta versão de demonstração, essas opções não são salvas ainda.
              Na versão SaaS, elas vão determinar exatamente que tipo de
              notificação você recebe e em qual canal.
            </p>
          </div>
        </section>

        {/* Lista de notificações */}
        <section className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-sm">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-sm font-semibold text-slate-50">
                Caixa de notificações (modo demo)
              </h2>
              <p className="mt-1 text-[11px] text-slate-400">
                Essas notificações simulam o comportamento real do painel: avisar
                sobre metas, lembretes de registro e oportunidades de usar melhor
                o turno extra.
              </p>
            </div>
            <p className="text-[10px] text-slate-500">
              Clique em uma notificação para marcá-la como lida e, quando tiver
              um caminho associado, ir direto para a tela relacionada.
            </p>
          </div>

          <div className="mt-4 max-h-[360px] space-y-2 overflow-y-auto pr-1 text-xs">
            {filteredNotifications.length === 0 && (
              <p className="text-[11px] text-slate-500">
                Nenhuma notificação para mostrar com os filtros atuais. Na
                versão completa, você verá aqui o histórico real dos últimos
                avisos.
              </p>
            )}

            {filteredNotifications.map((n) => {
              const isUnread = !n.read;

              const typeColors: Record<NotificationType, string> = {
                LEMBRETE:
                  'border-emerald-500/40 bg-emerald-500/10 text-emerald-100',
                META: 'border-sky-500/40 bg-sky-500/10 text-sky-100',
                OFERTA: 'border-violet-500/40 bg-violet-500/10 text-violet-100',
              };

              return (
                <button
                  type="button"
                  key={n.id}
                  onClick={() => handleNotificationClick(n)}
                  className={`flex w-full items-start justify-between gap-3 rounded-2xl border px-3 py-2 text-left transition hover:bg-slate-900 ${
                    isUnread
                      ? 'border-slate-700 bg-slate-950/80'
                      : 'border-slate-800 bg-slate-950/40'
                  }`}
                >
                  <div className="flex flex-1 flex-col">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-slate-100">
                        {n.title}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] ${typeColors[n.type]}`}
                      >
                        {typeLabel[n.type]}
                        {isUnread ? ' · Nova' : ''}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-300">
                      {n.message}
                    </p>
                    <p className="mt-1 text-[10px] text-slate-500">
                      {new Date(n.createdAt).toLocaleString('pt-BR', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>

                  {isUnread && (
                    <span className="mt-1 h-2 w-2 rounded-full bg-emerald-400" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-3 border-t border-slate-800 pt-3 text-[11px] text-slate-500">
            Quando o backend estiver conectado, essa área passa a ser alimentada
            automaticamente pelos eventos reais do painel: dias sem registro,
            metas batidas ou não, mudanças de plano e novidades importantes.
          </div>
        </section>
      </div>
    </div>
  );
}
