// 3D files. Vite gives each one a hashed URL, so the Netlify cache keeps them
// for a year and a new version is downloaded only when it changes.
// Sources: KayKit Adventurers and KayKit Skeletons (Kay Lousberg, CC0), packed
// with scripts/authoring/pack-glb.py. Each screen downloads only what it shows.
import warrior from './assets/body-knight.glb?url'
import mage from './assets/body-mage.glb?url'
import rogue from './assets/body-rogue.glb?url'
import ranger from './assets/body-ranger.glb?url'
import scholar from './assets/body-scholar.glb?url'
import knight from './assets/parts-knight.glb?url'
import barbarian from './assets/parts-barbarian.glb?url'
import mageParts from './assets/parts-mage.glb?url'
import rogueParts from './assets/parts-rogue.glb?url'
import poses from './assets/anims-poses.glb?url'
import minion from './assets/monster-minion.glb?url'
import skRogue from './assets/monster-rogue.glb?url'
import skWarrior from './assets/monster-warrior.glb?url'
import skMage from './assets/monster-mage.glb?url'
import axe from './assets/monster-gear-axe.glb?url'
import blade from './assets/monster-gear-blade.glb?url'
import staff from './assets/monster-gear-staff.glb?url'
import shield from './assets/monster-gear-shield.glb?url'
import monsterAnims from './assets/anims-monster.glb?url'
import type { BodyKey, StageAssets } from './scene'
import type { MonsterAssets } from './monster'

export const STAGE_ASSETS: StageAssets = {
  bodies: { warrior, mage, rogue, ranger, scholar },
  parts: { knight, barbarian, mage: mageParts, rogue: rogueParts },
  poses,
}

export const MONSTER_ASSETS: MonsterAssets = {
  bodies: { minion, rogue: skRogue, warrior: skWarrior, mage: skMage },
  gear: { axe, blade, staff, shield },
  anims: monsterAnims,
}

/** profiles.avatar → body. Unknown classes get the knight. */
export function bodyFor(avatar: string): BodyKey {
  return avatar === 'mage' || avatar === 'rogue' || avatar === 'ranger' || avatar === 'scholar' ? avatar : 'warrior'
}
