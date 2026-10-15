import { useState, type FormEvent } from 'react'
import { Archive, Coins, Lock, Pencil, Plus, Store } from 'lucide-react'
import { useGame } from '@/features/game/GameProvider'
import { useAsync } from '@/hooks/useAsync'
import { shop, type RewardInput } from '@/services/shop'
import { engine } from '@/services/engine'
import { Icon, ICON_KEYS } from '@/components/ui/Icon'
import { Modal } from '@/components/ui/Modal'
import { EmptyState, ErrorNote, Spinner } from '@/components/ui/Misc'
import type { EquipmentSlot, Reward } from '@/types/database'
import { RARITY_CLASS, RARITY_ORDER, SLOTS, SLOT_LABEL } from '@/lib/equipment'
import { RarityBadge } from '@/components/ui/Misc'
import { cx, fmt, fmtDateTime } from '@/utils/format'
import { inventoryCount } from '@/lib/game'
import { PageTitle } from '@/components/ui/PageTitle'
import { TryOnButton } from '@/features/character3d/TryOnButton'

type Tab = 'rewards' | 'items' | 'history'

export default function ShopPage() {
  const [tab, setTab] = useState<Tab>('rewards')
  return (
    <div className="space-y-5">
      <PageTitle section="Loja" title="Recompensas e itens"
        description="Troque suas Data Coins por recompensas reais que você mesmo define." />
      <div className="inline-flex gap-1 rounded-xl bg-void/60 p-1 ring-1 ring-white/5">
        {([['rewards', 'Recompensas'], ['items', 'Itens'], ['history', 'Histórico']] as const).map(([k, label]) => (
          <button key={k} onClick={() => setTab(k)}
            className={cx('rounded-lg px-4 py-2 text-sm font-semibold transition', tab === k ? 'bg-gold/20 text-ink ring-1 ring-gold/50' : 'text-mist hover:text-ink')}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'rewards' && <RewardsTab />}
      {tab === 'items' && <ItemsTab />}
      {tab === 'history' && <HistoryTab />}
    </div>
  )
}

function RewardsTab() {
  const { player, act } = useGame()
  const { data, error, loading, reload } = useAsync(shop.listRewards, [])
  const [editing, setEditing] = useState<Reward | 'new' | null>(null)
  const [confirm, setConfirm] = useState<Reward | null>(null)
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  async function redeem(reward: Reward) {
    setBusy(true)
    setActionError(null)
    try {
      await act(() => engine.redeemReward(reward.id))
      setConfirm(null)
    } catch (err) {
      setActionError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      {error && <ErrorNote message={error} onRetry={reload} />}
      {loading && !data && <Spinner />}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data?.map((r) => {
          const affordable = player.profile.coins >= r.cost
          return (
            <div key={r.id} className="panel flex flex-col p-4">
              <div className="flex items-start gap-3">
                {r.image_url ? (
                  <img src={r.image_url} alt="" className="size-14 shrink-0 rounded-xl object-cover ring-1 ring-white/10" />
                ) : (
                  <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-gold/10 text-gold ring-1 ring-gold/30"><Icon name={r.icon} size={26} /></span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{r.name}</p>
                  <p className="text-xs capitalize text-fog">{r.category}</p>
                  <p className="mt-1 line-clamp-2 text-sm text-mist">{r.description}</p>
                </div>
                <button className="rounded-lg p-1.5 text-fog hover:bg-white/5 hover:text-ink" onClick={() => setEditing(r)} aria-label="Editar">
                  <Pencil size={14} />
                </button>
              </div>
              <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                <span className="flex items-center gap-1.5 font-bold text-gold"><Coins size={16} /> {fmt(r.cost)}</span>
                <button className={cx('btn btn-sm', affordable ? 'btn-gold' : 'btn-ghost')} disabled={!affordable} onClick={() => setConfirm(r)}>
                  {affordable ? 'Resgatar' : `Faltam ${fmt(r.cost - player.profile.coins)}`}
                </button>
              </div>
            </div>
          )
        })}
        <button onClick={() => setEditing('new')} className="panel flex min-h-40 flex-col items-center justify-center gap-2 border-dashed p-4 text-mist transition hover:text-ink">
          <Plus size={24} /> <span className="text-sm font-semibold">Nova recompensa</span>
        </button>
      </div>

      {editing && (
        <RewardForm reward={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); void reload() }} />
      )}
      <Modal open={!!confirm} onClose={() => setConfirm(null)} title="Resgatar recompensa">
        {confirm && (
          <div className="space-y-4">
            <p className="text-sm text-mist">
              Trocar <span className="font-semibold text-gold">{fmt(confirm.cost)} Data Coins</span> por <span className="font-semibold text-ink">{confirm.name}</span>?
            </p>
            {actionError && <p className="text-sm text-blood">{actionError}</p>}
            <div className="flex justify-end gap-2">
              <button className="btn btn-ghost" onClick={() => setConfirm(null)}>Cancelar</button>
              <button className="btn btn-gold" disabled={busy} onClick={() => void redeem(confirm)}>{busy && <Spinner />} Resgatar</button>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}

function RewardForm({ reward, onClose, onSaved }: { reward: Reward | null; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState<RewardInput>({
    name: reward?.name ?? '',
    description: reward?.description ?? '',
    cost: reward?.cost ?? 50,
    category: reward?.category ?? 'lazer',
    icon: reward?.icon ?? 'gift',
    image_url: reward?.image_url ?? null,
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const set = (patch: Partial<RewardInput>) => setForm((f) => ({ ...f, ...patch }))

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const payload = { ...form, image_url: form.image_url?.trim() || null }
      if (reward) await shop.updateReward(reward.id, payload)
      else await shop.createReward(payload)
      onSaved()
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  async function archive() {
    if (!reward) return
    setBusy(true)
    try {
      await shop.archiveReward(reward.id)
      onSaved()
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal open onClose={onClose} title={reward ? 'Editar recompensa' : 'Nova recompensa'}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label" htmlFor="r-name">Nome</label>
          <input id="r-name" className="input" required maxLength={60} value={form.name} onChange={(e) => set({ name: e.target.value })} />
        </div>
        <div>
          <label className="label" htmlFor="r-desc">Descrição</label>
          <input id="r-desc" className="input" maxLength={200} value={form.description} onChange={(e) => set({ description: e.target.value })} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="r-cost">Custo (coins)</label>
            <input id="r-cost" type="number" min={1} max={100000} className="input" required value={form.cost} onChange={(e) => set({ cost: Number(e.target.value) })} />
          </div>
          <div>
            <label className="label" htmlFor="r-cat">Categoria</label>
            <input id="r-cat" className="input" maxLength={30} value={form.category} onChange={(e) => set({ category: e.target.value })} />
          </div>
        </div>
        <div>
          <p className="label">Ícone</p>
          <div className="flex flex-wrap gap-1.5">
            {ICON_KEYS.slice(0, 24).map((k) => (
              <button key={k} type="button" onClick={() => set({ icon: k })} aria-label={k}
                className={cx('grid size-9 place-items-center rounded-lg ring-1', form.icon === k ? 'bg-gold/20 text-gold ring-gold/60' : 'bg-void/50 text-mist ring-white/10 hover:text-ink')}>
                <Icon name={k} size={16} />
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="label" htmlFor="r-img">Imagem (URL, opcional)</label>
          <input id="r-img" type="url" className="input" value={form.image_url ?? ''} onChange={(e) => set({ image_url: e.target.value })} placeholder="https://..." />
        </div>
        {error && <p className="text-sm text-blood">{error}</p>}
        <div className="flex items-center justify-between gap-2">
          {reward ? <button type="button" className="btn btn-ghost btn-sm" onClick={() => void archive()}><Archive size={14} /> Arquivar</button> : <span />}
          <div className="flex gap-2">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancelar</button>
            <button className="btn btn-primary" disabled={busy}>{busy && <Spinner />} Salvar</button>
          </div>
        </div>
      </form>
    </Modal>
  )
}

function ItemsTab() {
  const { content, player, act } = useGame()
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [slot, setSlot] = useState<EquipmentSlot | 'all'>('all')

  async function buy(id: string) {
    setBusy(id)
    setError(null)
    try {
      await act(() => engine.buyItem(id))
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(null)
    }
  }

  const forSale = content.items.filter((i) => i.price_coins !== null && (i.obtain ?? 'shop') === 'shop')
  const consumables = forSale.filter((i) => !i.slot)
  const gear = forSale
    .filter((i) => i.slot && (slot === 'all' || i.slot === slot))
    .sort((a, b) => RARITY_ORDER.indexOf(a.rarity ?? 'common') - RARITY_ORDER.indexOf(b.rarity ?? 'common'))
  const hasGear = forSale.some((i) => i.slot)
  const level = player.profile.level

  return (
    <>
      {error && <ErrorNote message={error} />}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {consumables.map((item) => (
          <div key={item.id} className="panel flex flex-col p-5 text-center">
            <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-arcane/10 text-arcane-light ring-1 ring-arcane/30 shadow-[0_0_30px_-10px_#5b6cff]">
              <Icon name={item.icon} size={30} />
            </span>
            <p className="title-display mt-3 font-bold">{item.name}</p>
            <p className="mt-1 text-sm text-mist">{item.description}</p>
            <p className="mt-2 text-xs text-fog">Você possui: {inventoryCount(player, item.id)}</p>
            <button className="btn btn-gold mt-4" disabled={busy !== null || player.profile.coins < (item.price_coins ?? 0)} onClick={() => void buy(item.id)}>
              {busy === item.id ? <Spinner /> : <Coins size={15} />} {item.price_coins}
            </button>
          </div>
        ))}
      </div>

      {hasGear && (
        <>
          <p className="eyebrow mt-2">Equipamentos</p>
          <div className="flex flex-wrap gap-2">
            {([{ key: 'all', label: 'Todos' }, ...SLOTS] as { key: EquipmentSlot | 'all'; label: string }[]).map((s) => (
              <button key={s.key} onClick={() => setSlot(s.key)} className={cx('rounded-full px-3 py-1 text-xs ring-1', slot === s.key ? 'bg-arcane/20 ring-arcane/60' : 'text-mist ring-white/10')}>{s.label}</button>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {gear.map((item) => {
              const owned = inventoryCount(player, item.id) > 0
              const locked = level < (item.min_level ?? 1)
              const poor = player.profile.coins < (item.price_coins ?? 0)
              return (
                <div key={item.id} className={cx('panel flex min-w-0 flex-col p-4 ring-1', item.rarity && RARITY_CLASS[item.rarity].ring, locked && 'opacity-60')}>
                  <div className="flex items-start gap-3">
                    <span className={cx('grid size-12 shrink-0 place-items-center rounded-xl', item.rarity && `${RARITY_CLASS[item.rarity].bg} ${RARITY_CLASS[item.rarity].text}`)}><Icon name={item.icon} size={24} /></span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{item.name}</p>
                      <div className="mt-1 flex items-center gap-2">{item.rarity && <RarityBadge rarity={item.rarity} />}<span className="text-xs text-fog">{SLOT_LABEL[item.slot as EquipmentSlot]}</span></div>
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-mist">{item.description}</p>
                  <div className="mt-3 grid grid-cols-[auto_1fr] gap-2">
                    <TryOnButton item={item} />
                    <button className="btn btn-gold" disabled={owned || locked || poor || busy !== null} onClick={() => void buy(item.id)}>
                      {busy === item.id ? <Spinner /> : owned ? null : locked ? <Lock size={15} /> : <Coins size={15} />}
                      {owned ? 'Já possui' : locked ? `Abre no nível ${item.min_level}` : fmt(item.price_coins ?? 0)}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}
    </>
  )
}

function HistoryTab() {
  const { player } = useGame()
  const { data, loading } = useAsync(shop.listRedemptions, [player.profile.coins])
  if (loading && !data) return <Spinner />
  if (!data?.length) return <EmptyState icon={<Store />} title="Nenhum resgate ainda" text="Cada recompensa resgatada fica registrada aqui." />
  return (
    <ul className="panel divide-y divide-white/5">
      {data.map((r) => (
        <li key={r.id} className="flex items-center justify-between gap-3 px-4 py-3">
          <div>
            <p className="font-medium">{r.reward_name}</p>
            <p className="text-xs text-fog">{fmtDateTime(r.redeemed_at)}</p>
          </div>
          <span className="flex items-center gap-1 text-sm font-semibold text-mist"><Coins size={14} className="text-gold" /> -{fmt(r.cost)}</span>
        </li>
      ))}
    </ul>
  )
}
