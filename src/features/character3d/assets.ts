// 3D files of the Personagem screen. Vite gives each one a hashed URL, so the
// Netlify cache keeps them for a year and a new version is downloaded only when it changes.
// Source: KayKit Adventurers (Kay Lousberg, CC0), packed with scripts/authoring/pack-glb.py.
import warrior from './assets/body-knight.glb?url'
import mage from './assets/body-mage.glb?url'
import rogue from './assets/body-rogue.glb?url'
import ranger from './assets/body-ranger.glb?url'
import scholar from './assets/body-scholar.glb?url'
import knight from './assets/parts-knight.glb?url'
import barbarian from './assets/parts-barbarian.glb?url'
import mageParts from './assets/parts-mage.glb?url'
import rogueParts from './assets/parts-rogue.glb?url'
import type { BodyKey, StageAssets } from './scene'

export const STAGE_ASSETS: StageAssets = {
  bodies: { warrior, mage, rogue, ranger, scholar },
  parts: { knight, barbarian, mage: mageParts, rogue: rogueParts },
}

/** profiles.avatar → body. Unknown classes get the knight. */
export function bodyFor(avatar: string): BodyKey {
  return avatar === 'mage' || avatar === 'rogue' || avatar === 'ranger' || avatar === 'scholar' ? avatar : 'warrior'
}
