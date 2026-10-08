import { supabase, unwrap } from '@/lib/supabase'
import type { Reward, RewardRedemption } from '@/types/database'

export type RewardInput = Pick<Reward, 'name' | 'description' | 'cost' | 'category' | 'icon'> & { image_url?: string | null }

export const shop = {
  async listRewards(): Promise<Reward[]> {
    return unwrap(await supabase.from('rewards').select('*').eq('status', 'active').order('cost'))
  },
  async createReward(input: RewardInput): Promise<void> {
    unwrap(await supabase.from('rewards').insert(input))
  },
  async updateReward(id: string, input: Partial<RewardInput>): Promise<void> {
    unwrap(await supabase.from('rewards').update(input).eq('id', id))
  },
  /** Archive instead of delete so the redemption history keeps its link. */
  async archiveReward(id: string): Promise<void> {
    unwrap(await supabase.from('rewards').update({ status: 'archived' }).eq('id', id))
  },
  async listRedemptions(): Promise<RewardRedemption[]> {
    return unwrap(await supabase.from('reward_redemptions').select('*').order('redeemed_at', { ascending: false }).limit(100))
  },
}
