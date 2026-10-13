import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import type { StudySession } from '@/types/database'
import { StudyLogModal } from './StudyLogModal'

interface StudyLogContextValue {
  open: (options?: { minimum?: boolean; subjectId?: string; editing?: StudySession }) => void
}

const StudyLogContext = createContext<StudyLogContextValue | null>(null)

export function StudyLogProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ open: boolean; minimum: boolean; subjectId?: string; editing?: StudySession }>({ open: false, minimum: false })
  const open = useCallback((options?: { minimum?: boolean; subjectId?: string; editing?: StudySession }) => {
    setState({ open: true, minimum: options?.minimum ?? false, subjectId: options?.subjectId, editing: options?.editing })
  }, [])
  const value = useMemo(() => ({ open }), [open])

  return (
    <StudyLogContext.Provider value={value}>
      {children}
      {state.open && (
        <StudyLogModal
          initialMinimum={state.minimum}
          initialSubject={state.subjectId}
          editing={state.editing}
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
