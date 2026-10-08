import { useEffect, useRef } from 'react'
import { EditorView, keymap, placeholder as placeholderExt, lineNumbers, highlightActiveLine } from '@codemirror/view'
import { EditorState } from '@codemirror/state'
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import { sql, PostgreSQL } from '@codemirror/lang-sql'
import { python } from '@codemirror/lang-python'
import { HighlightStyle, syntaxHighlighting, bracketMatching, indentUnit } from '@codemirror/language'
import { tags as t } from '@lezer/highlight'
import type { TableSchema } from '@/lib/sql/sandbox'

const theme = EditorView.theme({
  '&': { backgroundColor: 'transparent', color: '#e8eaf7', fontSize: '13.5px', height: '100%' },
  '.cm-content': { fontFamily: 'var(--font-mono)', caretColor: '#8b98ff', padding: '12px 0' },
  '.cm-gutters': { backgroundColor: 'transparent', color: '#4b5378', border: 'none' },
  '.cm-activeLine': { backgroundColor: 'rgba(91,108,255,0.07)' },
  '.cm-activeLineGutter': { backgroundColor: 'transparent', color: '#8b98ff' },
  '&.cm-focused': { outline: 'none' },
  '.cm-selectionBackground, &.cm-focused .cm-selectionBackground, ::selection': { backgroundColor: 'rgba(91,108,255,0.35) !important' },
  '.cm-cursor': { borderLeftColor: '#8b98ff' },
  '.cm-placeholder': { color: '#4b5378' },
  '.cm-tooltip': { backgroundColor: '#121935', border: '1px solid #24305c', color: '#e8eaf7' },
  '.cm-tooltip-autocomplete ul li[aria-selected]': { backgroundColor: 'rgba(91,108,255,0.35)' },
  '.cm-scroller': { overflow: 'auto' },
}, { dark: true })

const highlight = HighlightStyle.define([
  { tag: t.keyword, color: '#c58bff', fontWeight: '600' },
  { tag: [t.string, t.special(t.string)], color: '#7ee0b0' },
  { tag: [t.number, t.bool, t.null], color: '#f5c542' },
  { tag: t.comment, color: '#5a6390', fontStyle: 'italic' },
  { tag: [t.function(t.variableName), t.standard(t.name)], color: '#7cc7ff' },
  { tag: t.operator, color: '#ff8ab3' },
  { tag: [t.typeName, t.className], color: '#ff8a4c' },
])

/**
 * CodeMirror 6 editor for SQL (PostgreSQL dialect, schema-aware autocomplete)
 * and Python.
 * The editor owns its document while the player types; `value` is only pushed
 * into it when `docVersion` changes (draft restored, previous attempt loaded).
 * Syncing on every render would race with fast typing and drop keystrokes.
 */
export function CodeEditor({
  value, docVersion = 0, onChange, onRun, schema, language = 'sql', placeholder, minHeight = 180,
}: {
  value: string
  language?: 'sql' | 'python'
  docVersion?: number
  onChange: (value: string) => void
  onRun?: () => void
  schema?: TableSchema[]
  placeholder?: string
  minHeight?: number
}) {
  const host = useRef<HTMLDivElement>(null)
  const view = useRef<EditorView | null>(null)
  const callbacks = useRef({ onChange, onRun })
  callbacks.current = { onChange, onRun }

  useEffect(() => {
    if (!host.current) return
    const schemaMap = Object.fromEntries((schema ?? []).map((tbl) => [tbl.name, tbl.columns.map((c) => c.name)]))
    view.current = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: value,
        extensions: [
          lineNumbers(),
          highlightActiveLine(),
          history(),
          bracketMatching(),
          language === 'python' ? [python(), indentUnit.of('    ')] : sql({ dialect: PostgreSQL, schema: schemaMap, upperCaseKeywords: true }),
          syntaxHighlighting(highlight),
          theme,
          placeholderExt(placeholder ?? (language === 'python' ? 'Escreva seu código Python aqui...' : 'Escreva sua consulta SQL aqui...')),
          EditorView.lineWrapping,
          keymap.of([
            { key: 'Mod-Enter', run: () => { callbacks.current.onRun?.(); return true } },
            ...defaultKeymap, ...historyKeymap, indentWithTab,
          ]),
          EditorView.updateListener.of((u) => {
            if (u.docChanged) callbacks.current.onChange(u.state.doc.toString())
          }),
        ],
      }),
    })
    return () => view.current?.destroy()
    // Recreate only when the schema changes; `value` is synced below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schema, placeholder, language])

  useEffect(() => {
    const v = view.current
    if (v && v.state.doc.toString() !== value) {
      v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: value } })
    }
    // Only external loads (docVersion) may overwrite what the player typed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [docVersion])

  return <div ref={host} className="h-full overflow-hidden rounded-xl bg-void/80 ring-1 ring-white/10 focus-within:ring-arcane/50" style={{ minHeight }} />
}
