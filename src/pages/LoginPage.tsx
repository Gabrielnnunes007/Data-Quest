import { useState, type FormEvent } from 'react'
import { Database, Leaf, ChartColumn, Hammer, Globe, Briefcase } from 'lucide-react'
import { useAuth } from '@/features/auth/AuthProvider'
import { TerritoryArt } from '@/components/art/TerritoryArt'
import { Logo } from '@/components/art/Emblems'
import { Spinner } from '@/components/ui/Misc'
import { cx } from '@/utils/format'

type Mode = 'signin' | 'signup' | 'reset' | 'newpass'

/** Token do link "Esqueci minha senha" (Neon Auth devolve ?token=... na URL). */
const resetToken = new URLSearchParams(window.location.search).get('token')

const REALMS = [
  { icon: Database, label: 'SQL', color: 'text-arcane-light' },
  { icon: Leaf, label: 'Python', color: 'text-life' },
  { icon: ChartColumn, label: 'Power BI', color: 'text-gold' },
  { icon: Hammer, label: 'Projetos', color: 'text-[#c58bff]' },
  { icon: Globe, label: 'Inglês', color: 'text-[#ff6fb5]' },
  { icon: Briefcase, label: 'Carreira', color: 'text-ember' },
]

export function LoginPage() {
  const { signIn, signUp, resetPassword, completePasswordReset } = useAuth()
  const [mode, setMode] = useState<Mode>(resetToken ? 'newpass' : 'signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    setInfo(null)
    try {
      if (mode === 'signin') await signIn(email, password)
      if (mode === 'signup') {
        const { needsConfirmation } = await signUp(email, password, name)
        if (needsConfirmation) setInfo('Conta criada! Confirme pelo link enviado ao seu e-mail e depois entre.')
      }
      if (mode === 'reset') {
        await resetPassword(email)
        setInfo('Se o e-mail existir, você receberá um link para redefinir a senha.')
      }
      if (mode === 'newpass' && resetToken) {
        await completePasswordReset(resetToken, password)
        window.history.replaceState(null, '', '/')
        setMode('signin')
        setPassword('')
        setInfo('Senha alterada! Entre com a nova senha.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid grid-cols-1 min-h-dvh lg:grid-cols-[1.15fr_1fr]">
      {/* Hero */}
      <section className="relative isolate flex min-h-[46dvh] flex-col justify-end overflow-hidden px-6 pb-8 pt-10 lg:min-h-dvh lg:px-14 lg:pb-14">
        <div className="absolute inset-0 -z-10">
          <TerritoryArt territory="sql-kingdom" />
          <div className="absolute inset-0 bg-gradient-to-t from-abyss via-abyss/40 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-abyss/60 lg:block" />
        </div>
        <div className="particles pointer-events-none absolute inset-0 -z-10">
          {Array.from({ length: 14 }, (_, i) => (
            <span key={i} style={{ left: `${(i * 37) % 100}%`, animationDuration: `${6 + (i % 5)}s`, animationDelay: `${i * 0.6}s` }} />
          ))}
        </div>
        <Logo className="mb-6 scale-125 origin-left lg:mb-10 lg:scale-150" />
        <h1 className="title-display text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
          Aprenda. Resolva. <span className="text-gradient-gold">Evolua.</span>
        </h1>
        <p className="mt-3 max-w-lg text-sm text-mist sm:text-base">
          Transforme seus estudos em uma jornada épica. Derrote os guardiões do DATA REALM e conquiste seu
          <span className="font-semibold text-ink"> primeiro emprego em Dados</span>.
        </p>
        <div className="mt-6 flex flex-wrap gap-4 lg:mt-10">
          {REALMS.map(({ icon: IconCmp, label, color }) => (
            <div key={label} className="flex flex-col items-center gap-1.5">
              <span className={cx('grid size-11 place-items-center rounded-xl bg-night/80 ring-1 ring-white/10 backdrop-blur', color)}>
                <IconCmp size={20} />
              </span>
              <span className="text-[11px] font-medium text-mist">{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Form */}
      <section className="flex items-center justify-center px-4 py-10 sm:px-10">
        <div className="panel w-full max-w-md p-6 sm:p-8">
          <p className="eyebrow">Portal do Aventureiro</p>
          <h2 className="title-display mt-1 text-2xl font-bold">
            {mode === 'signin' ? 'Continue sua jornada' : mode === 'signup' ? 'Comece sua jornada' : mode === 'newpass' ? 'Nova senha' : 'Recuperar acesso'}
          </h2>

          {(mode === 'signin' || mode === 'signup') && (
            <div className="mt-5 grid grid-cols-2 gap-1 rounded-xl bg-void/60 p-1 ring-1 ring-white/5">
              {(['signin', 'signup'] as const).map((m) => (
                <button key={m} type="button" onClick={() => { setMode(m); setError(null); setInfo(null) }}
                  className={cx('rounded-lg py-2 text-sm font-semibold transition', mode === m ? 'bg-arcane/25 text-ink ring-1 ring-arcane/50' : 'text-mist hover:text-ink')}>
                  {m === 'signin' ? 'Entrar' : 'Criar conta'}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={submit} className="mt-5 space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="label" htmlFor="name">Nome do aventureiro</label>
                <input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} required maxLength={40} autoComplete="nickname" />
              </div>
            )}
            {mode !== 'newpass' && (
              <div>
                <label className="label" htmlFor="email">E-mail</label>
                <input id="email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
              </div>
            )}
            {mode !== 'reset' && (
              <div>
                <label className="label" htmlFor="password">Senha</label>
                <input id="password" type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)}
                  required minLength={8} autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} />
              </div>
            )}
            {error && <p className="rounded-lg bg-blood/10 p-3 text-sm text-[#ff9aa4] ring-1 ring-blood/30">{error}</p>}
            {info && <p className="rounded-lg bg-life/10 p-3 text-sm text-life ring-1 ring-life/30">{info}</p>}
            <button className="btn btn-primary w-full py-3" disabled={busy}>
              {busy && <Spinner />}
              {mode === 'signin' ? 'Entrar no reino' : mode === 'signup' ? 'Começar agora' : mode === 'newpass' ? 'Salvar nova senha' : 'Enviar link'}
            </button>
          </form>

          <div className="mt-4 text-center text-sm">
            {mode === 'reset' || mode === 'newpass' ? (
              <button className="text-arcane-light hover:underline" onClick={() => setMode('signin')}>Voltar para o login</button>
            ) : (
              <button className="text-mist hover:text-ink" onClick={() => setMode('reset')}>Esqueci minha senha</button>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
