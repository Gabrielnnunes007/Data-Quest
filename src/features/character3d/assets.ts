// 3D files of the Personagem screen. Vite gives each one a hashed URL, so the
// Netlify cache keeps them for a year and a new version is downloaded only when it changes.
// Source: KayKit Adventurers (Kay Lousberg, CC0), packed with scripts/authoring/pack-glb.py.
import knight from './assets/knight.glb?url'
import axe from './assets/axe_1handed.glb?url'
import greataxe from './assets/axe_2handed.glb?url'
import dagger from './assets/dagger.glb?url'
import staff from './assets/staff.glb?url'
import type { StageAssets } from './scene'

export const STAGE_ASSETS: StageAssets = { knight, weapons: { axe, greataxe, dagger, staff } }
