'use client';

import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

interface SuporteFormState {
  topic: string;
  channel: 'EMAIL' | 'WHATSAPP';
  message: string;
}

export default function SuportePage() {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();

  const [form, setForm] = useState<SuporteFormState>({
    topic: 'DUVIDA_METAS',
    channel: 'WHATSAPP',
    message: '',
  });
  const [feedback, setFeedback] = useState<string | null>(null);

  // Protege a rota
  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/login');
    }
  }, [isLoading, user, router]);

  if (isLoading || (!user && typeof window !== 'undefined')) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-50">
        <p className="text-sm text-slate-300">Carregando área de suporte...</p>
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

  const initials = user.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFeedback(
      'Mensagem enviada aqui na interface (modo demo). Na versão SaaS, vamos encaminhar esse pedido direto para o suporte, no canal que você escolheu.',
    );
  }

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
              {initials || 'SP'}
            </Link>
          </div>
        </div>

        {/* Cabeçalho */}
        <header className="flex flex-col justify-between gap-4 border-b border-slate-800/60 pb-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-500 to-cyan-400 text-base font-semibold text-slate-950">
              {initials || 'SP'}
            </div>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-400">
                Suporte & dúvidas rápidas
              </p>
              <h1 className="mt-1 text-xl font-semibold text-slate-50 sm:text-2xl">
                Quando bater a dúvida, você não fica sozinho
              </h1>
              <p className="mt-1 max-w-xl text-xs text-slate-400 sm:text-sm">
                Use esta área para tirar dúvidas sobre metas, transações,
                notificações ou plano. A ideia é resolver rápido, sem burocracia.
              </p>
            </div>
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

        {/* Conteúdo principal */}
        <section className="mt-6 grid gap-4 lg:grid-cols-3">
          {/* Formulário de suporte */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-sm lg:col-span-1">
            <h2 className="text-sm font-semibold text-slate-50">Abrir um chamado rápido</h2>
            <p className="mt-1 text-[11px] text-slate-400">
              Explique o que está pegando e escolha o canal preferido. Na versão
              completa, nossa equipe responde direto por e-mail ou WhatsApp.
            </p>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-200">
                  Tipo de ajuda
                </label>
                <select
                  value={form.topic}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, topic: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="DUVIDA_METAS">Dúvida sobre metas e objetivos</option>
                  <option value="DUVIDA_TRANSACOES">
                    Dúvida sobre registros de transações
                  </option>
                  <option value="DUVIDA_NOTIFICACOES">Notificações e alertas</option>
                  <option value="PLANO_PAGAMENTO">Plano, pagamento e upgrade</option>
                  <option value="OUTROS">Outro tipo de dúvida</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-200">
                  Canal preferido para resposta
                </label>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({ ...prev, channel: 'WHATSAPP' }))
                    }
                    className={`rounded-xl border px-3 py-2 text-left ${
                      form.channel === 'WHATSAPP'
                        ? 'border-emerald-500/70 bg-emerald-500/20 text-emerald-100'
                        : 'border-slate-800 bg-slate-950 text-slate-300 hover:bg-slate-900'
                    }`}
                  >
                    WhatsApp
                    <span className="mt-1 block text-[10px] text-slate-400">
                      Ideal para respostas rápidas, como se fosse um amigo te
                      ajudando.
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({ ...prev, channel: 'EMAIL' }))
                    }
                    className={`rounded-xl border px-3 py-2 text-left ${
                      form.channel === 'EMAIL'
                        ? 'border-emerald-500/70 bg-emerald-500/20 text-emerald-100'
                        : 'border-slate-800 bg-slate-950 text-slate-300 hover:bg-slate-900'
                    }`}
                  >
                    E-mail
                    <span className="mt-1 block text-[10px] text-slate-400">
                      Bom para respostas mais completas, com passo a passo.
                    </span>
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-200">
                  Sua mensagem
                </label>
                <textarea
                  value={form.message}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, message: e.target.value }))
                  }
                  placeholder="Conte em poucas linhas qual é a situação. Ex: não entendi se bati a meta deste mês com os apps."
                  className="h-28 w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
                <p className="mt-1 text-[10px] text-slate-500">
                  Não precisa escrever algo formal. Fale do jeitinho que você
                  falaria no WhatsApp.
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
                Enviar mensagem para o suporte (demo)
              </button>

              <p className="mt-2 text-[10px] text-slate-500">
                Nesta versão de demonstração, a mensagem fica apenas aqui. Na
                versão SaaS, ela será enviada diretamente para a equipe de
                suporte, junto com seus dados de conta.
              </p>
            </form>
          </div>

          {/* FAQ e atalhos rápidos */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-sm lg:col-span-2">
            <h2 className="text-sm font-semibold text-slate-50">
              Perguntas frequentes de quem tem turno extra
            </h2>
            <p className="mt-1 text-[11px] text-slate-400">
              Dúvidas reais de quem trabalha no fixo e ainda corre atrás com
              apps ou digital. Use isso como guia rápido enquanto usa o painel.
            </p>

            <div className="mt-4 space-y-3 text-xs">
              <details className="group rounded-2xl bg-slate-950/70 px-3 py-3">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-[11px] font-medium text-slate-100">
                  Como o painel calcula se eu bati a meta do mês?
                  <span className="text-xs text-slate-500 group-open:rotate-90">
                    ›
                  </span>
                </summary>
                <p className="mt-2 text-[11px] text-slate-300">
                  A ideia é simples: o painel cruza as metas definidas na tela de
                  Metas com o que você registra em Transações. A partir daí, ele
                  mostra quanto falta para bater cada objetivo e gera alertas
                  quando você estiver muito distante do que escolheu.
                </p>
              </details>

              <details className="group rounded-2xl bg-slate-950/70 px-3 py-3">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-[11px] font-medium text-slate-100">
                  Preciso registrar tudo no detalhe para funcionar?
                  <span className="text-xs text-slate-500 group-open:rotate-90">
                    ›
                  </span>
                </summary>
                <p className="mt-2 text-[11px] text-slate-300">
                  Não. Quanto mais completo, melhor, mas você pode começar
                  registrando apenas os grandes números: quanto entrou de apps na
                  semana, quanto saiu em conta, cartão e combustível. O painel já
                  consegue te dar um norte com isso.
                </p>
              </details>

              <details className="group rounded-2xl bg-slate-950/70 px-3 py-3">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-[11px] font-medium text-slate-100">
                  As notificações vão ficar me incomodando toda hora?
                  <span className="text-xs text-slate-500 group-open:rotate-90">
                    ›
                  </span>
                </summary>
                <p className="mt-2 text-[11px] text-slate-300">
                  Não. Você escolhe o que quer receber na tela de Notificações.
                  A ideia é avisar quando fizer sentido, como muitos dias sem
                  registrar nada ou metas muito fora do ritmo, e não ficar
                  apitando o tempo todo.
                </p>
              </details>

              <details className="group rounded-2xl bg-slate-950/70 px-3 py-3">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-[11px] font-medium text-slate-100">
                  Posso usar o painel se eu ainda estiver enrolado em dívidas?
                  <span className="text-xs text-slate-500 group-open:rotate-90">
                    ›
                  </span>
                </summary>
                <p className="mt-2 text-[11px] text-slate-300">
                  Sim. Na verdade, ele foi pensado justamente para isso: te dar
                  clareza do que entra, do que sai e do que dá para separar todo
                  mês para ir saindo das dívidas com calma.
                </p>
              </details>

              <details className="group rounded-2xl bg-slate-950/70 px-3 py-3">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-[11px] font-medium text-slate-100">
                  Como funciona o plano pago e o que ele libera?
                  <span className="text-xs text-slate-500 group-open:rotate-90">
                    ›
                  </span>
                </summary>
                <p className="mt-2 text-[11px] text-slate-300">
                  No plano completo, você libera histórico avançado, mais
                  gráficos, notificações inteligentes e, se fizer sentido para
                  você, acompanhamento mais próximo da nossa equipe. Esta área de
                  suporte também ganha prioridade.
                </p>
              </details>
            </div>

            <div className="mt-4 border-t border-slate-800 pt-3 text-[11px] text-slate-500">
              Na versão SaaS, você verá aqui também atalhos para materiais de
              apoio (vídeos rápidos, passo a passo e checklists) para deixar a
              gestão do turno extra cada vez mais leve.
            </div>

            {/* Atalhos de ação */}
            <div className="mt-4 grid gap-3 md:grid-cols-3 text-[11px]">
              <Link
                href="/transacoes"
                className="rounded-2xl border border-slate-800 bg-slate-950/70 px-3 py-3 text-slate-200 hover:bg-slate-900"
              >
                <p className="font-medium">Ir para Transações</p>
                <p className="mt-1 text-[10px] text-slate-500">
                  Ver se você está registrando tudo o que entra e sai.
                </p>
              </Link>

              <Link
                href="/metas"
                className="rounded-2xl border border-slate-800 bg-slate-950/70 px-3 py-3 text-slate-200 hover:bg-slate-900"
              >
                <p className="font-medium">Revisar metas</p>
                <p className="mt-1 text-[10px] text-slate-500">
                  Ajustar valores se sua rotina de apps ou fixo mudou.
                </p>
              </Link>

              <Link
                href="/notificacoes"
                className="rounded-2xl border border-slate-800 bg-slate-950/70 px-3 py-3 text-slate-200 hover:bg-slate-900"
              >
                <p className="font-medium">Configurar alertas</p>
                <p className="mt-1 text-[10px] text-slate-500">
                  Ligar ou desligar notificações conforme a sua fase.
                </p>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
