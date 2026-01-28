'use client';

import type { FormEvent } from 'react';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth, type JobType } from '@/context/AuthContext';

export default function RegistrarPage() {
  const { register } = useAuth();
  const router = useRouter();

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const formData = new FormData(e.currentTarget);
    const name = String(formData.get('name') || '').trim();
    const email = String(formData.get('email') || '').trim();
    const jobType = (formData.get('jobType') || 'CLT_BICOS') as JobType;
    const password = String(formData.get('password') || '').trim();
    const confirmPassword = String(
      formData.get('confirmPassword') || '',
    ).trim();
    const termsAccepted = formData.get('terms') === 'on';

    if (!name || !email || !password || !confirmPassword) {
      setError('Preencha todos os campos obrigatórios para criar sua conta.');
      setIsSubmitting(false);
      return;
    }

    if (password.length < 8) {
      setError('A senha deve ter pelo menos 8 caracteres.');
      setIsSubmitting(false);
      return;
    }

    if (password !== confirmPassword) {
      setError('As senhas não conferem. Verifique e tente novamente.');
      setIsSubmitting(false);
      return;
    }

    if (!termsAccepted) {
      setError('Você precisa aceitar os termos para usar o painel.');
      setIsSubmitting(false);
      return;
    }

    try {
      await register({
        name,
        email,
        password,
        jobType,
      });

      router.push('/');
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'N?o foi poss?vel criar sua conta agora. Tente novamente em alguns instantes.';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-8 text-slate-50">
      <div className="mx-auto flex min-h-[80vh] max-w-5xl flex-col items-center justify-center md:flex-row md:justify-between md:gap-12">
        {/* Lado esquerdo: card de cadastro */}
        <section className="w-full max-w-md">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6 shadow-[0_0_40px_rgba(15,23,42,0.8)] backdrop-blur">
            <div className="mb-5 flex flex-col gap-1">
              <h1 className="text-lg font-semibold text-slate-50">
                Criar conta no Turno Extra
              </h1>
              <p className="text-xs text-slate-400">
                Em poucos passos você configura seu painel para enxergar o
                dinheiro do seu fixo + bicos em um lugar só.
              </p>
              <p className="text-[10px] text-slate-500">
                Esta é uma conta de demonstração salva no seu navegador, para
                você sentir o fluxo de uso antes da versão oficial.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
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
                  required
                  autoComplete="name"
                  placeholder="Como aparece nos apps ou no trabalho"
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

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
                <label
                  htmlFor="jobType"
                  className="mb-1 block text-[11px] font-medium text-slate-200"
                >
                  Como você trabalha hoje?
                </label>
                <select
                  id="jobType"
                  name="jobType"
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  defaultValue="CLT_BICOS"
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
                  Isso ajuda o painel a sugerir metas e alertas mais parecidos
                  com a sua rotina.
                </p>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1 block text-[11px] font-medium text-slate-200"
                >
                  Senha
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  autoComplete="new-password"
                  placeholder="Mínimo de 8 caracteres"
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-1 block text-[11px] font-medium text-slate-200"
                >
                  Confirmar senha
                </label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  required
                  autoComplete="new-password"
                  placeholder="Repita a mesma senha"
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="flex items-start gap-2 text-[10px] text-slate-400">
                <input
                  id="terms"
                  name="terms"
                  type="checkbox"
                  required
                  className="mt-0.5 h-3 w-3 rounded border-slate-700 bg-slate-900 text-emerald-500 focus:ring-emerald-500"
                />
                <label htmlFor="terms" className="leading-snug">
                  Eu concordo em usar este painel apenas para controle
                  financeiro pessoal e entendo que os valores mostrados são
                  baseados nas informações que eu mesmo registrar.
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
                {isSubmitting
                  ? 'Criando sua conta...'
                  : 'Criar conta e acessar painel'}
              </button>

              <p className="mt-3 text-[10px] text-slate-500">
                Após criar sua conta demo, vamos salvar seus dados no navegador
                e já te direcionar para o dashboard, simulando a experiência da
                versão paga.
              </p>
            </form>

            <div className="mt-5 border-t border-slate-800 pt-4 text-[11px] text-slate-400">
              <p>
                Já tem conta?{' '}
                <Link
                  href="/login"
                  className="font-medium text-emerald-400 underline-offset-2 hover:underline"
                >
                  Fazer login
                </Link>
              </p>
            </div>
          </div>
        </section>

        {/* Lado direito: mensagem de apoio / explicação */}
        <section className="mt-8 w-full max-w-md md:mt-0 md:max-w-sm">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-500 to-cyan-400">
              <span className="text-xs font-semibold text-slate-950">PX</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                Turno Extra
              </span>
              <span className="text-sm font-semibold text-slate-50">
                Seu painel de grana paralela
              </span>
            </div>
          </div>

          <p className="mt-5 text-sm text-slate-300">
            A ideia aqui é simples: você trabalha no fixo, corre nos apps ou faz
            uns trampos no digital e, no fim, quer saber o que realmente sobrou.
          </p>

          <p className="mt-3 text-xs text-slate-400">
            O painel foi pensado para quem:
          </p>

          <ul className="mt-2 space-y-1 text-xs text-slate-400">
            <li>• Sai do trampo e ainda vai rodar de Uber ou fazer corrida.</li>
            <li>• Faz entrega no iFood para complementar a renda.</li>
            <li>• Faz freela de social media, design ou outros trampos digitais.</li>
          </ul>

          <p className="mt-4 text-xs text-slate-400">
            Em vez de se perder em prints, extratos e planilhas soltas, você
            coloca tudo aqui e acompanha metas claras de quanto quer fazer e
            quanto quer guardar.
          </p>
        </section>
      </div>
    </div>
  );
}
