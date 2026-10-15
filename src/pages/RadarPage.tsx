import { useMemo, useState } from 'react'
import { BriefcaseBusiness, ExternalLink, Info, Pencil, Plus, Radar, Sparkles, Trash2 } from 'lucide-react'
import { useGame } from '@/features/game/GameProvider'
import { useAsync } from '@/hooks/useAsync'
import { engine } from '@/services/engine'
import { radar, type JobPostingInput } from '@/services/radar'
import { localDate } from '@/services/player'
import {
  RADAR_COMPANIES, RADAR_GROUP_LABEL, RADAR_SKILLS, RADAR_BY_ID, SIGNAL_LABEL, buildRadar, countedPostings, newThisWeek, sampleLabel, addDays,
  type JobPosting, type PostingStatus, type RadarGroup, type RadarRow, type Seniority, type Signal, type WorkMode,
} from '@/lib/radar'
import { EmptyState, ErrorNote, FullScreenLoader, Spinner } from '@/components/ui/Misc'
import { Modal } from '@/components/ui/Modal'
import { PageTitle } from '@/components/ui/PageTitle'
import { cx, fmtDate, fmtMinutes } from '@/utils/format'

const SENIORITY_LABEL: Record<Seniority, string> = { estagio: 'Estágio', junior: 'Júnior', pleno: 'Pleno', senior: 'Sênior', desconhecida: 'Nível não informado' }
const MODE_LABEL: Record<WorkMode, string> = { remoto: 'Remoto', hibrido: 'Híbrido', presencial: 'Presencial', desconhecido: 'Modalidade não informada' }
const STATUS_LABEL: Record<PostingStatus, string> = {
  salva: 'Salva', vou_aplicar: 'Vou me candidatar', aplicada: 'Candidatura enviada', entrevista: 'Em processo', encerrada: 'Encerrada', descartada: 'Descartada',
}
const SIGNAL_STYLE: Record<Signal, string> = {
  lacuna: 'bg-blood/15 text-[#ff8a96] ring-blood/50',
  pouco: 'bg-ember/10 text-ember ring-ember/40',
  em_dia: 'bg-life/10 text-life ring-life/40',
  pouco_pedido: 'bg-white/5 text-mist ring-white/15',
  formal: 'bg-arcane/10 text-arcane-light ring-arcane/40',
  sem_dados: 'bg-transparent text-fog ring-white/10',
}

export default function RadarPage() {
  const { player } = useGame()
  const today = localDate(player.profile.timezone)
  const data = useAsync(async () => {
    const [postings, sessions, mastery] = await Promise.all([
      radar.list(),
      radar.externalStudy(),
      engine.getMastery().catch(() => ({ stages: [], skills: [] })),
    ])
    return { postings, sessions, practice: mastery.skills }
  }, [])
  const [editing, setEditing] = useState<JobPosting | 'new' | null>(null)

  const rows = useMemo(() => data.data ? buildRadar(data.data.postings, data.data.practice, data.data.sessions, today) : [], [data.data, today])

  if (data.loading && !data.data) return <FullScreenLoader inline label="Abrindo o radar..." />
  if (data.error) {
    const missing = /job_postings/.test(data.error)
    return <ErrorNote message={missing ? 'O Radar precisa da migration 20261015001600_job_radar.sql no Supabase.' : data.error} onRetry={data.reload} />
  }
  const { postings } = data.data!
  const sample = countedPostings(postings)

  function saved(p: JobPosting) {
    data.setData((d) => d && { ...d, postings: [p, ...d.postings.filter((x) => x.id !== p.id)].sort((a, b) => b.found_on.localeCompare(a.found_on)) })
    setEditing(null)
  }
  function removed(id: string) {
    data.setData((d) => d && { ...d, postings: d.postings.filter((x) => x.id !== id) })
  }

  return (
    <div className="space-y-5">
      <PageTitle section="Radar de vagas" title="O que o mercado pede x o que você estuda"
        description="Cadastre vagas reais, marque o que cada uma pede e compare com o seu progresso no Data Quest e com o estudo externo que você registra (curso, documentação, vídeos).">
        <button className="btn btn-primary" onClick={() => setEditing('new')}><Plus size={16} /> Cadastrar vaga</button>
      </PageTitle>

      {postings.length === 0 ? (
        <EmptyState icon={<Radar size={24} />} title="Nenhuma vaga ainda"
          text="Comece com 5 a 10 vagas de entrada (Analista de Dados, BI, Reporting) de empresas diferentes. Dica: cole a descrição para o Claude e peça os requisitos obrigatórios e desejáveis."
          action={<button className="btn btn-primary" onClick={() => setEditing('new')}><Plus size={16} /> Cadastrar a primeira</button>} />
      ) : (
        <>
          <WeekSummary rows={rows} postings={postings} sampleSize={sample.length} today={today} />
          <ComparisonTable rows={rows} sampleSize={sample.length} />
          <PostingList postings={postings} onEdit={setEditing} onSaved={saved} onRemoved={removed} />
        </>
      )}

      {editing && (
        <PostingForm initial={editing === 'new' ? null : editing} today={today} onClose={() => setEditing(null)} onSaved={saved} />
      )}
    </div>
  )
}

function WeekSummary({ rows, postings, sampleSize, today }: { rows: RadarRow[]; postings: JobPosting[]; sampleSize: number; today: string }) {
  const weekStart = addDays(today, -6)
  const thisWeek = postings.filter((p) => p.found_on >= weekStart).length
  const fresh = newThisWeek(rows, today)
  const gaps = rows.filter((r) => r.signal === 'lacuna' || r.signal === 'pouco').sort((a, b) => b.share - a.share).slice(0, 3)
  const strong = rows.filter((r) => r.signal === 'em_dia' && r.share >= 30).sort((a, b) => b.share - a.share).slice(0, 3)
  const active = postings.filter((p) => ['vou_aplicar', 'aplicada', 'entrevista'].includes(p.status)).length
  const firstWeek = fresh.length > 0 && fresh.length === rows.filter((r) => r.postings > 0).length

  return (
    <section className="grid gap-4 md:grid-cols-3">
      <article className="panel space-y-2 p-5">
        <p className="eyebrow">Esta semana</p>
        <p className="title-display text-3xl font-extrabold tabular-nums">{thisWeek} <span className="text-base font-semibold text-mist">{thisWeek === 1 ? 'vaga nova' : 'vagas novas'}</span></p>
        <p className="text-sm text-mist">{sampleSize} na comparação{active > 0 && ` · ${active} em candidatura`}</p>
        <p className="flex gap-1.5 text-xs text-fog"><Info size={14} className="mt-px shrink-0" /> {sampleLabel(sampleSize)}</p>
      </article>

      <article className="panel panel-blood space-y-2 p-5">
        <p className="eyebrow text-blood">Onde focar</p>
        {gaps.length === 0 ? (
          <p className="text-sm text-mist">Nenhuma lacuna clara: o que suas vagas pedem com frequência você já está estudando.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {gaps.map((r) => (
              <li key={r.skill.id}>
                <span className="font-semibold text-ink">{r.skill.label}</span>
                <span className="text-mist"> · em {r.share}% das vagas{r.required > 0 && ` (${r.required} como obrigatório)`}. </span>
                <span className="text-fog">{r.signal === 'lacuna' ? 'Você ainda não estudou.' : `Praticou ${r.dqPracticed} de ${r.dqTotal} tópicos no Data Quest.`}</span>
              </li>
            ))}
          </ul>
        )}
      </article>

      <article className="panel space-y-2 p-5">
        <p className="eyebrow">O que mudou</p>
        {fresh.length === 0 ? (
          <p className="text-sm text-mist">Nenhuma competência nova apareceu nas vagas desta semana.</p>
        ) : firstWeek ? (
          <p className="text-sm text-mist">Primeira semana do radar: tudo é novo. A partir da próxima, aqui aparece o que surgir de diferente.</p>
        ) : (
          <p className="flex gap-1.5 text-sm text-mist"><Sparkles size={15} className="mt-0.5 shrink-0 text-gold" />
            <span>Apareceu pela primeira vez: <span className="text-ink">{fresh.map((r) => r.skill.label).join(', ')}</span></span></p>
        )}
        {strong.length > 0 && (
          <p className="text-sm text-mist">No caminho certo: <span className="text-life">{strong.map((r) => r.skill.label).join(', ')}</span> aparecem bastante e você está estudando.</p>
        )}
      </article>
    </section>
  )
}

function ComparisonTable({ rows, sampleSize }: { rows: RadarRow[]; sampleSize: number }) {
  const [showAll, setShowAll] = useState(false)
  const visible = rows.filter((r) => showAll || r.postings > 0).sort((a, b) => b.share - a.share || b.required - a.required)
  const groups = (Object.keys(RADAR_GROUP_LABEL) as RadarGroup[])
    .map((g) => ({ g, items: visible.filter((r) => r.skill.group === g) })).filter((x) => x.items.length)

  return (
    <section className="panel space-y-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="eyebrow">Comparação</p>
          <h2 className="title-display text-lg font-bold">Mercado x seus estudos</h2>
        </div>
        <label className="flex items-center gap-2 text-xs text-mist">
          <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} /> Mostrar também o que nenhuma vaga pediu
        </label>
      </div>
      <p className="text-xs text-fog">
        "Nas vagas" conta vagas distintas ({sampleSize} no total, sem as descartadas). "Data Quest" mostra quantos tópicos ligados à competência você já praticou e o seu acerto neles: é prática, não prova de domínio. "Externo" soma o estudo registrado na área.
      </p>
      {groups.length === 0 && <p className="text-sm text-mist">Marque as competências nas vagas cadastradas para a comparação aparecer.</p>}
      {groups.map(({ g, items }) => (
        <div key={g} className="space-y-2">
          <p className="label">{RADAR_GROUP_LABEL[g]}</p>
          <ul className="divide-y divide-white/5 rounded-xl ring-1 ring-white/10">
            {items.map((r) => <ComparisonRow key={r.skill.id} row={r} sampleSize={sampleSize} />)}
          </ul>
        </div>
      ))}
    </section>
  )
}

function ComparisonRow({ row: r, sampleSize }: { row: RadarRow; sampleSize: number }) {
  return (
    <li className="grid gap-2 p-3 text-sm sm:grid-cols-[1.3fr_1fr_1.2fr_0.8fr_1.3fr] sm:items-center">
      <div className="font-semibold text-ink">{r.skill.label}</div>
      <div>
        <div className="flex items-center gap-2">
          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-white/10" aria-hidden>
            <div className="h-full rounded-full bg-arcane" style={{ width: `${r.share}%` }} />
          </div>
          <span className="tabular-nums text-ink">{r.postings}/{sampleSize}</span>
        </div>
        <p className="text-xs text-fog">{r.required} obrig. · {r.nice} desej.</p>
      </div>
      <div className="text-xs text-mist">
        <span className="sm:hidden text-fog">Data Quest: </span>
        {r.dqTotal === 0 ? <span className="text-fog">{r.skill.hint ?? 'Não está no Data Quest'}</span>
          : r.dqPracticed === 0 ? <span>0 de {r.dqTotal} tópicos praticados</span>
          : <span>{r.dqPracticed} de {r.dqTotal} tópicos · {r.answers} respostas · {r.accuracy}% de acerto</span>}
      </div>
      <div className="text-xs text-mist">
        <span className="sm:hidden text-fog">Externo: </span>
        {r.skill.subject ? (r.externalMinutes ? <>{fmtMinutes(r.externalMinutes)}{r.externalWeek > 0 && <span className="text-life"> · +{fmtMinutes(r.externalWeek)} na semana</span>}</> : '—') : <span className="text-fog">—</span>}
      </div>
      <div><span className={cx('inline-block rounded-full px-2.5 py-0.5 text-xs ring-1', SIGNAL_STYLE[r.signal])}>{SIGNAL_LABEL[r.signal]}</span></div>
    </li>
  )
}

function PostingList({ postings, onEdit, onSaved, onRemoved }: {
  postings: JobPosting[]; onEdit: (p: JobPosting) => void; onSaved: (p: JobPosting) => void; onRemoved: (id: string) => void
}) {
  const [confirming, setConfirming] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function setStatus(p: JobPosting, status: PostingStatus) {
    setError(null)
    try { onSaved(await radar.update(p.id, { status })) } catch (e) { setError(e instanceof Error ? e.message : String(e)) }
  }
  async function remove(id: string) {
    setError(null)
    try { await radar.remove(id); onRemoved(id) } catch (e) { setError(e instanceof Error ? e.message : String(e)) }
    setConfirming(null)
  }

  return (
    <section className="panel space-y-3 p-5">
      <div>
        <p className="eyebrow">Histórico</p>
        <h2 className="title-display text-lg font-bold">Vagas cadastradas ({postings.length})</h2>
      </div>
      {error && <ErrorNote message={error} />}
      <ul className="space-y-3">
        {postings.map((p) => (
          <li key={p.id} className={cx('space-y-2 rounded-xl p-3 ring-1 ring-white/10', p.status === 'descartada' && 'opacity-60')}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-semibold text-ink">{p.title}</p>
                <p className="text-xs text-mist">{p.company} · {SENIORITY_LABEL[p.seniority]} · {MODE_LABEL[p.work_mode]} · {fmtDate(p.found_on)}</p>
              </div>
              <div className="flex items-center gap-1">
                {p.url && <a href={p.url} target="_blank" rel="noreferrer noopener" className="btn btn-ghost btn-sm" aria-label="Abrir anúncio"><ExternalLink size={14} /></a>}
                <button className="btn btn-ghost btn-sm" onClick={() => onEdit(p)} aria-label="Editar vaga"><Pencil size={14} /></button>
                {confirming === p.id ? (
                  <>
                    <button className="btn btn-sm bg-blood/20 text-[#ff8a96] ring-1 ring-blood/50" onClick={() => void remove(p.id)}>Excluir</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => setConfirming(null)}>Cancelar</button>
                  </>
                ) : (
                  <button className="btn btn-ghost btn-sm" onClick={() => setConfirming(p.id)} aria-label="Excluir vaga"><Trash2 size={14} /></button>
                )}
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {p.required.map((id) => <Chip key={id} id={id} kind="required" />)}
              {p.nice.map((id) => <Chip key={id} id={id} kind="nice" />)}
            </div>
            {p.other_requirements && <p className="text-xs text-mist">Outros: {p.other_requirements}</p>}
            <select className="input w-auto py-1 text-xs" value={p.status} aria-label="Status da vaga" onChange={(e) => void setStatus(p, e.target.value as PostingStatus)}>
              {(Object.keys(STATUS_LABEL) as PostingStatus[]).map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
            </select>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Chip({ id, kind }: { id: string; kind: 'required' | 'nice' }) {
  return (
    <span className={cx('rounded-full px-2 py-0.5 text-xs ring-1', kind === 'required' ? 'bg-arcane/15 text-arcane-light ring-arcane/40' : 'bg-white/5 text-mist ring-white/15')}>
      {RADAR_BY_ID.get(id)?.label ?? id}{kind === 'nice' && ' (desejável)'}
    </span>
  )
}

type Mark = 'none' | 'required' | 'nice'
const NEXT_MARK: Record<Mark, Mark> = { none: 'required', required: 'nice', nice: 'none' }

function PostingForm({ initial, today, onClose, onSaved }: { initial: JobPosting | null; today: string; onClose: () => void; onSaved: (p: JobPosting) => void }) {
  const [form, setForm] = useState<JobPostingInput>(() => initial ? {
    company: initial.company, title: initial.title, url: initial.url, seniority: initial.seniority, work_mode: initial.work_mode,
    required: initial.required, nice: initial.nice, other_requirements: initial.other_requirements, status: initial.status,
    notes: initial.notes, found_on: initial.found_on,
  } : {
    company: '', title: '', url: '', seniority: 'junior', work_mode: 'desconhecido', required: [], nice: [],
    other_requirements: '', status: 'salva', notes: '', found_on: today,
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const set = (patch: Partial<JobPostingInput>) => setForm((f) => ({ ...f, ...patch }))

  const markOf = (id: string): Mark => form.required.includes(id) ? 'required' : form.nice.includes(id) ? 'nice' : 'none'
  function cycle(id: string) {
    const next = NEXT_MARK[markOf(id)]
    set({
      required: next === 'required' ? [...form.required, id] : form.required.filter((x) => x !== id),
      nice: next === 'nice' ? [...form.nice, id] : form.nice.filter((x) => x !== id),
    })
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      onSaved(initial ? await radar.update(initial.id, form) : await radar.create(form))
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal open onClose={onClose} title={initial ? 'Editar vaga' : 'Cadastrar vaga'} className="sm:max-w-2xl">
      <form className="space-y-4" onSubmit={(e) => void submit(e)}>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="r-company">Empresa</label>
            <input id="r-company" className="input" list="r-companies" required maxLength={120} value={form.company} onChange={(e) => set({ company: e.target.value })} />
            <datalist id="r-companies">{RADAR_COMPANIES.map((c) => <option key={c} value={c} />)}</datalist>
          </div>
          <div>
            <label className="label" htmlFor="r-title">Cargo</label>
            <input id="r-title" className="input" required maxLength={160} placeholder="Analista de Dados Júnior" value={form.title} onChange={(e) => set({ title: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="r-url">Link do anúncio</label>
            <input id="r-url" className="input" type="url" maxLength={2000} placeholder="https://" value={form.url ?? ''} onChange={(e) => set({ url: e.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor="r-seniority">Nível</label>
            <select id="r-seniority" className="input" value={form.seniority} onChange={(e) => set({ seniority: e.target.value as Seniority })}>
              {(Object.keys(SENIORITY_LABEL) as Seniority[]).map((s) => <option key={s} value={s}>{SENIORITY_LABEL[s]}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="r-mode">Modalidade</label>
            <select id="r-mode" className="input" value={form.work_mode} onChange={(e) => set({ work_mode: e.target.value as WorkMode })}>
              {(Object.keys(MODE_LABEL) as WorkMode[]).map((s) => <option key={s} value={s}>{MODE_LABEL[s]}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="r-date">Encontrada em</label>
            <input id="r-date" className="input" type="date" required max={today} value={form.found_on} onChange={(e) => set({ found_on: e.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor="r-status">Status</label>
            <select id="r-status" className="input" value={form.status} onChange={(e) => set({ status: e.target.value as PostingStatus })}>
              {(Object.keys(STATUS_LABEL) as PostingStatus[]).map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
            </select>
          </div>
        </div>

        <fieldset className="space-y-2">
          <legend className="label">O que a vaga pede</legend>
          <p className="text-xs text-fog">Toque uma vez para obrigatório, de novo para desejável, mais uma para desmarcar. Na dúvida, marque como desejável.</p>
          {(Object.keys(RADAR_GROUP_LABEL) as RadarGroup[]).map((g) => (
            <div key={g}>
              <p className="mb-1 text-xs text-mist">{RADAR_GROUP_LABEL[g]}</p>
              <div className="flex flex-wrap gap-1.5">
                {RADAR_SKILLS.filter((s) => s.group === g).map((s) => {
                  const mark = markOf(s.id)
                  return (
                    <button key={s.id} type="button" onClick={() => cycle(s.id)} aria-pressed={mark !== 'none'}
                      className={cx('rounded-full px-2.5 py-1 text-xs ring-1 transition',
                        mark === 'required' && 'bg-arcane/25 text-ink ring-arcane/60',
                        mark === 'nice' && 'bg-white/10 text-ink ring-white/30',
                        mark === 'none' && 'text-mist ring-white/10 hover:text-ink')}>
                      {s.label}{mark === 'required' ? ' · obrigatório' : mark === 'nice' ? ' · desejável' : ''}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </fieldset>

        <div>
          <label className="label" htmlFor="r-other">Outros requisitos (o que não está na lista)</label>
          <input id="r-other" className="input" maxLength={2000} placeholder="Ex.: Airflow, Spark, SAS" value={form.other_requirements ?? ''} onChange={(e) => set({ other_requirements: e.target.value })} />
        </div>
        <div>
          <label className="label" htmlFor="r-notes">Observações</label>
          <textarea id="r-notes" className="input min-h-20" maxLength={4000} value={form.notes ?? ''} onChange={(e) => set({ notes: e.target.value })} />
        </div>

        {error && <ErrorNote message={error} />}
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn btn-primary" disabled={busy}>{busy && <Spinner />} <BriefcaseBusiness size={15} /> Salvar vaga</button>
        </div>
      </form>
    </Modal>
  )
}
