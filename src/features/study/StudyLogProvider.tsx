import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { StudyLogModal } from './StudyLogModal'

interface StudyLogContextValue {
  open: (options?: { minimum?: boolean; subjectId?: string }) => void
}

const StudyLogContext = createContext<StudyLogContextValue | null>(null)

export function StudyLogProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ open: boolean; minimum: boolean; subjectId?: string }>({ open: false, minimum: false })
  const open = useCallback((options?: { minimum?: boolean; subjectId?: string }) => {
    setState({ open: true, minimum: options?.minimum ?? false, subjectId: options?.subjectId })
  }, [])
  const value = useMemo(() => ({ open }), [open])

  return (
    <StudyLogContext.Provider value={value}>
      {children}
      {state.open && (
        <StudyLogModal
          initialMinimum={state.minimum}
          initialSubject={state.subjectId}
          onClose={() => setState((s) => ({ ...s, open: false }))}
        />
      )}
    </StudyLogContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStudyLog(): StudyLogContextValue {
  const ctx = useContext(StudyLogContext)
  if (!ctx) throw new Error('useStudyLog must be used inside <StudyLogProvider>')
  return ctx
}
