import { Check } from 'lucide-react'
import { InlineText } from '@/features/content/ContextBlock'
import { cx } from '@/utils/format'

const LETTERS = 'ABCDEFGH'

/** Single-choice options rendered as cards. */
export function ChoiceList({
  options, value, onChange, disabled, locked,
}: {
  options: string[]
  value: number | null
  onChange: (index: number) => void
  disabled?: boolean
  /** Index shown as confirmed correct. */
  locked?: number | null
}) {
  return (
    <div className="grid gap-2" role="radiogroup">
      {options.map((opt, i) => {
        const selected = value === i
        const isLocked = locked === i
        return (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled}
            onClick={() => onChange(i)}
            className={cx(
              'flex items-start gap-3 rounded-xl px-4 py-3 text-left text-sm ring-1 transition',
              isLocked ? 'bg-life/10 text-ink ring-life/50'
                : selected ? 'bg-arcane/15 text-ink ring-arcane/60'
                  : 'bg-void/40 text-mist ring-white/10 hover:bg-white/5 hover:text-ink',
              disabled && !isLocked && 'opacity-70',
            )}
          >
            <span className={cx('grid size-6 shrink-0 place-items-center rounded-md text-[11px] font-bold',
              isLocked ? 'bg-life text-void' : selected ? 'bg-arcane text-white' : 'bg-white/5 text-fog')}>
              {isLocked ? <Check size={13} strokeWidth={3} /> : LETTERS[i]}
            </span>
            <span className="pt-0.5"><InlineText text={opt} /></span>
          </button>
        )
      })}
    </div>
  )
}

export function answerPlaceholder(format: string | null | undefined): string {
  return format === 'number' ? 'Digite o número (ex.: 1520.5)' : 'Digite sua resposta'
}

export function answerHint(format: string | null | undefined): string {
  return format === 'number'
    ? 'Use ponto ou vírgula para decimais, sem separador de milhar. "R$" e "%" são ignorados.'
    : 'Maiúsculas, acentos e espaços extras não importam.'
}
