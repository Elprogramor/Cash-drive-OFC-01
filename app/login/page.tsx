'use client';

import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function LoginPage() {
  const { login, user, isLoading } = useAuth();
  const router = useRouter();

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Se já estiver logado, manda pro dashboard
  useEffect(() => {
    if (!isLoading && user) {
      router.push('/');
    }
  }, [isLoading, user, router]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const formData = new FormData(e.currentTarget);
    const email = String(formData.get('email') || '').trim();
    const password = String(formData.get('password') || '').trim();

    if (!email || !password) {
      setError('Preencha e-mail e senha para continuar.');
      setIsSubmitting(false);
      return;
    }

    try {
      await login(email, password);
      router.push('/');
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'N?o foi poss?vel fazer login. Verifique seus dados e tente novamente.';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  // Loading inicial do contexto (checando localStorage)
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-8 text-slate-50">
        <p className="text-sm text-slate-300">
          Carregando seu painel do Turno Extra...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-8 text-slate-50">
      <div className="mx-auto flex min-h-[80vh] max-w-5xl flex-col items-center justify-center md:flex-row md:justify-between md:gap-12">
        {/* Lado esquerdo: mensagem / branding */}
        <section className="mb-8 w-full max-w-md md:mb-0 md:max-w-sm">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-500 to-cyan-400">
              <span className="text-xs font-semibold text-slate-950">PX</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                Painel financeiro
              </span>
              <span className="text-sm font-semibold text-slate-50">
                Turno Extra
              </span>
            </div>
          </div>

          <h1 className="mt-6 text-2xl font-semibold leading-tight text-slate-50 md:text-3xl">
            Entre para ver o dinheiro do fixo + bicos em um só lugar
          </h1>

          <p className="mt-3 text-sm text-slate-400">
            Feito para quem trabalha CLT e ainda corre atrás no Uber, iFood e no
            digital. Ao entrar, você enxerga o que entrou, o que saiu e o que
            realmente sobrou no mês.
          </p>

          <ul className="mt-4 space-y-1 text-xs text-slate-400">
            <li>• Visão do salário + corridas + entregas em um painel só</li>
            <li>• Metas de grana para o mês e para os bicos</li>
            <li>• Alertas quando você fica muito tempo sem registrar nada</li>
          </ul>
        </section>

        {/* Lado direito: card de login */}
        <section className="w-full max-w-md">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6 shadow-[0_0_40px_rgba(15,23,42,0.8)] backdrop-blur">
            <div className="mb-5 flex flex-col gap-1">
              <h2 className="text-lg font-semibold text-slate-50">
                Fazer login
              </h2>
              <p className="text-xs text-slate-400">
                Use o e-mail que você já usa nos apps ou no seu trampo digital.
              </p>
              <p className="text-[10px] text-slate-500">
                Dica: primeiro crie sua conta em{' '}
                <span className="font-medium text-emerald-300">
                  “Criar conta agora”
                </span>{' '}
                para registrar um usuário demo no navegador.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label
                  htmlFor="email"
                  className="mb-1 block text-[11px] font-medium text-slate-200"
                >
                  E-mail
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="seuemail@exemplo.com"
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="text-[11px] font-medium text-slate-200"
                  >
                    Senha
                  </label>
                  <button
                    type="button"
                    className="text-[11px] font-medium text-emerald-400 hover:underline"
                  >
                    Esqueci minha senha
                  </button>
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder="Digite sua senha"
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    className="h-3 w-3 rounded border-slate-700 bg-slate-900 text-emerald-500 focus:ring-emerald-500"
                  />
                  <span>Lembrar de mim neste dispositivo</span>
                </label>
              </div>

              {error && (
                <p className="rounded-lg bg-rose-500/10 px-3 py-2 text-[11px] text-rose-200">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className={`mt-2 inline-flex w-full items-center justify-center rounded-full border border-emerald-500/70 px-4 py-2 text-[11px] font-semibold text-slate-950 shadow-lg shadow-emerald-500/25 transition ${
                  isSubmitting
                    ? 'cursor-not-allowed bg-emerald-500/60 opacity-70'
                    : 'bg-emerald-500/90 hover:bg-emerald-400'
                }`}
              >
                {isSubmitting ? 'Entrando...' : 'Entrar no painel'}
              </button>
            </form>

            <div className="mt-5 border-t border-slate-800 pt-4 text-[11px] text-slate-400">
              <p>
                Ainda não tem acesso?{' '}
                <Link
                  href="/registrar"
                  className="font-medium text-emerald-400 underline-offset-2 hover:underline"
                >
                  Criar conta agora
                </Link>
              </p>
              <p className="mt-2 text-[10px] text-slate-500">
                Ao criar sua conta, vamos salvar um usuário demo no seu
                navegador para você testar o painel, ajustar metas e visualizar
                alertas pensados para quem trabalha fixo e ainda corre nos apps.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
