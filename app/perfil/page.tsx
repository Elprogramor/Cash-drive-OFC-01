'use client';

import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth, type JobType } from '@/context/AuthContext';

export default function PerfilPage() {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [jobType, setJobType] = useState<JobType>('CLT_BICOS');
  const [message, setMessage] = useState<string | null>(null);

  // Protege a rota: se não tiver usuário, manda para /login
  useEffect(() => {
    if (!isLoading && !user) {
      router.replace('/login');
    }
  }, [isLoading, user, router]);

  // Carrega dados do usuário no formulário
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
      setJobType(user.jobType || 'CLT_BICOS');
    }
  }, [user]);
  /* eslint-enable react-hooks/set-state-in-effect */

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage(null);

    // Nesta primeira versão, o formulário é apenas visual.
    // Depois vamos ligar com update de perfil no backend / localStorage.
    setMessage(
      'Dados atualizados aqui na interface. Na versão completa, essas mudanças também serão salvas de forma segura no servidor.',
    );
  }

  if (isLoading || (!user && typeof window !== 'undefined')) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-50">
        <p className="text-sm text-slate-300">
          Carregando suas informações de perfil...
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

  const initials = user.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  const jobTypeLabel: Record<JobType, string> = {
    CLT_BICOS: 'Trabalho fixo (CLT) + faço bicos em apps',
    APENAS_APPS: 'Só apps (Uber, iFood, 99, etc.)',
    DIGITAL: 'Trabalho com digital (freelas, social media, etc.)',
    OUTROS: 'Outro formato',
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
              <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-emerald-400" />
            </button>

            <Link
              href="/perfil"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-xs font-semibold text-slate-100 hover:bg-slate-800"
              aria-label="Abrir perfil"
            >
              {initials || 'PX'}
            </Link>
          </div>
        </div>

        {/* Cabeçalho */}
        <header className="flex flex-col justify-between gap-4 border-b border-slate-800/60 pb-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-500 to-cyan-400 text-base font-semibold text-slate-950">
              {initials || 'PX'}
            </div>
            <div className="flex flex-col">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-400">
                Perfil & preferências
              </p>
              <h1 className="mt-1 text-xl font-semibold text-slate-50 sm:text-2xl">
                Ajuste a cara do seu painel do turno extra
              </h1>
              <p className="mt-1 max-w-xl text-xs text-slate-400 sm:text-sm">
                Revise seu nome, e-mail e como você trabalha hoje. Essas
                informações ajudam o painel a sugerir metas e alertas mais
                parecidos com a sua rotina de fixo + bicos.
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
          {/* Formulário de dados pessoais */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-sm lg:col-span-2">
            <h2 className="text-sm font-semibold text-slate-50">
              Dados da sua conta
            </h2>
            <p className="mt-1 text-[11px] text-slate-400">
              Essas informações não precisam ser formais como de banco. Use o
              nome e o e-mail que você realmente acompanha no dia a dia.
            </p>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <label
                    htmlFor="name"
                    className="mb-1 block text-[11px] font-medium text-slate-200"
                  >
                    Nome completo
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Como você costuma se apresentar"
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="mb-1 block text-[11px] font-medium text-slate-200"
                  >
                    E-mail de acesso
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seuemail@exemplo.com"
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                  <p className="mt-1 text-[10px] text-slate-500">
                    Na versão completa, este será o e-mail usado para login e
                    recuperação de senha.
                  </p>
                </div>
              </div>

              <div>
                <label
                  htmlFor="jobType"
                  className="mb-1 block text-[11px] font-medium text-slate-200"
                >
                  Como você trabalha hoje?
                </label>
                <select
                  id="jobType"
                  name="jobType"
                  value={jobType}
                  onChange={(e) => setJobType(e.target.value as JobType)}
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="CLT_BICOS">
                    Trabalho fixo (CLT) + faço bicos em apps
                  </option>
                  <option value="APENAS_APPS">
                    Só apps (Uber, iFood, 99, etc.)
                  </option>
                  <option value="DIGITAL">
                    Trabalho com digital (freelas, social media, etc.)
                  </option>
                  <option value="OUTROS">Outro formato</option>
                </select>
                <p className="mt-1 text-[10px] text-slate-500">
                  Isso ajuda o painel a adaptar as metas e alertas para a sua
                  rotina de trabalho.
                </p>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-200">
                    Senha
                  </label>
                  <input
                    type="password"
                    disabled
                    value="********"
                    className="w-full cursor-not-allowed rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-400"
                  />
                  <p className="mt-1 text-[10px] text-slate-500">
                    A troca de senha será feita por um fluxo seguro na versão
                    oficial do painel.
                  </p>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-medium text-slate-200">
                    Idioma do painel
                  </label>
                  <input
                    type="text"
                    disabled
                    value="Português (Brasil)"
                    className="w-full cursor-not-allowed rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-400"
                  />
                  <p className="mt-1 text-[10px] text-slate-500">
                    No futuro, você poderá alternar entre outros idiomas.
                  </p>
                </div>
              </div>

              {message && (
                <p className="rounded-lg bg-emerald-500/10 px-3 py-2 text-[11px] text-emerald-200">
                  {message}
                </p>
              )}

              <button
                type="submit"
                className="mt-2 inline-flex items-center justify-center rounded-full border border-emerald-500/70 bg-emerald-500/90 px-4 py-2 text-[11px] font-semibold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400"
              >
                Salvar ajustes de perfil (visual)
              </button>

              <p className="mt-2 text-[10px] text-slate-500">
                Nesta versão de protótipo, as mudanças são aplicadas apenas na
                interface. Na versão SaaS, vamos salvar tudo com segurança no
                servidor e refletir esses dados em todo o painel.
              </p>
            </form>
          </div>

          {/* Resumo do seu jeito de trabalhar */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-50">
              Seu jeito de trabalhar hoje
            </h2>
            <p className="mt-1 text-[11px] text-slate-400">
              Usamos essas informações para criar sugestões de metas e alertas
              que façam sentido pra sua rotina.
            </p>

            <div className="mt-4 space-y-3 text-xs">
              <div className="rounded-2xl bg-slate-950/70 px-3 py-3">
                <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                  Tipo de trabalho
                </p>
                <p className="mt-2 text-slate-100">{jobTypeLabel[jobType]}</p>
                <p className="mt-1 text-[10px] text-slate-500">
                  Este é o cenário que vamos considerar como base para metas,
                  alertas e resumos do seu mês.
                </p>
              </div>

              <div className="rounded-2xl bg-slate-950/70 px-3 py-3">
                <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                  Foco do seu turno extra
                </p>
                <p className="mt-2 text-slate-100">
                  Organizar melhor o dinheiro que entra dos apps e do digital,
                  sem perder o controle das contas do fixo.
                </p>
                <p className="mt-1 text-[10px] text-slate-500">
                  No futuro, você poderá mudar o foco (quitar dívidas, montar
                  reserva, investir, etc.) e o painel adapta as sugestões.
                </p>
              </div>

              <div className="rounded-2xl bg-slate-950/70 px-3 py-3">
                <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                  Próximos passos
                </p>
                <ul className="mt-2 space-y-1 text-[11px] text-slate-300">
                  <li>• Definir ou revisar suas metas na tela de Metas.</li>
                  <li>
                    • Começar a registrar as entradas e saídas na tela de
                    Transações.
                  </li>
                  <li>
                    • Ativar lembretes de notificação assim que estiverem
                    disponíveis.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
