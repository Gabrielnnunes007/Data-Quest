import { Logo } from '@/components/art/Emblems'

/** Shown when the build has no Neon env vars: explains how to configure it. */
export function SetupPage() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-6 px-5 py-10">
      <Logo />
      <div className="panel space-y-4 p-6">
        <p className="eyebrow">Configuração necessária</p>
        <h1 className="title-display text-2xl font-bold">O portal ainda não está conectado</h1>
        <p className="text-sm text-mist">
          Defina as variáveis de ambiente do Neon e reinicie o servidor (ou faça um novo deploy no Netlify).
        </p>
        <pre className="overflow-x-auto rounded-xl bg-void p-4 font-mono text-xs text-arcane-light ring-1 ring-white/5">
{`# .env.local
VITE_NEON_AUTH_URL=https://<endpoint>.neonauth.<região>.aws.neon.tech/neondb/auth
VITE_NEON_DATA_API_URL=https://<endpoint>.apirest.<região>.aws.neon.tech/neondb/rest/v1`}
        </pre>
        <p className="text-sm text-mist">O passo a passo completo está no README do projeto.</p>
      </div>
    </div>
  )
}
