import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { db } from '@/lib/db'

type Session = Awaited<ReturnType<typeof db.auth.getSession>>['data']['session']

interface AuthContextValue {
  session: Session | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string, displayName: string) => Promise<{ needsConfirmation: boolean }>
  resetPassword: (email: string) => Promise<void>
  completePasswordReset: (token: string, newPassword: string) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

const MESSAGES: Record<string, string> = {
  'Invalid login credentials': 'E-mail ou senha incorretos.',
  'Email not confirmed': 'Confirme seu e-mail antes de entrar (veja sua caixa de entrada).',
  'User already registered': 'Este e-mail já tem uma conta. Tente entrar.',
  // Mensagens do Neon Auth (Better Auth)
  'Invalid email or password': 'E-mail ou senha incorretos.',
  'User already exists': 'Este e-mail já tem uma conta. Tente entrar.',
  'User already exists. Use another email.': 'Este e-mail já tem uma conta. Tente entrar.',
  'Password too short': 'A senha precisa ter pelo menos 8 caracteres.',
}

function translate(message: string): string {
  return MESSAGES[message] ?? message
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    db.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })
    const { data } = db.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => data.subscription.unsubscribe()
  }, [])

  const value = useMemo<AuthContextValue>(() => ({
    session,
    loading,
    async signIn(email, password) {
      const { error } = await db.auth.signInWithPassword({ email, password })
      if (error) throw new Error(translate(error.message))
    },
    async signUp(email, password, displayName) {
      const { data, error } = await db.auth.signUp({
        email,
        password,
        // Neon Auth lê `displayName` (vira o "name" do usuário); display_name fica por compatibilidade.
        options: { data: { displayName, display_name: displayName }, emailRedirectTo: window.location.origin },
      })
      if (error) throw new Error(translate(error.message))
      return { needsConfirmation: !data.session }
    },
    async resetPassword(email) {
      // O link do e-mail volta para o app com ?token=...; a LoginPage mostra o campo de nova senha.
      const { error } = await db.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/` })
      if (error) throw new Error(translate(error.message))
    },
    async completePasswordReset(token, newPassword) {
      const { error } = await db.auth.getBetterAuthInstance().resetPassword({ token, newPassword })
      if (error) throw new Error(translate(error.message ?? 'Link inválido ou expirado. Peça um novo.'))
    },
    async signOut() {
      await db.auth.signOut()
    },
  }), [session, loading])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
