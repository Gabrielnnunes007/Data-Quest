import { db, unwrap } from '@/lib/db'
import type { Reward, RewardRedemption } from '@/types/database'

export type RewardInput = Pick<Reward, 'name' | 'description' | 'cost' | 'category' | 'icon'> & { image_url?: string | null }

export const shop = {
  async listRewards(): Promise<Reward[]> {
    return unwrap(await db.from('rewards').select('*').eq('status', 'active').order('cost'))
  },
  async createReward(input: RewardInput): Promise<void> {
    unwrap(await db.from('rewards').insert(input))
  },
  async updateReward(id: string, input: Partial<RewardInput>): Promise<void> {
    unwrap(await db.from('rewards').update(input).eq('id', id))
  },
  /** Archive instead of delete so the redemption history keeps its link. */
  async archiveReward(id: string): Promise<void> {
    unwrap(await db.from('rewards').update({ status: 'archived' }).eq('id', id))
  },
  async listRedemptions(): Promise<RewardRedemption[]> {
    return unwrap(await db.from('reward_redemptions').select('*').order('redeemed_at', { ascending: false }).limit(100))
  },
}
