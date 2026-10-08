import type { CampaignDef } from './types.ts'
import { sqlKingdom } from './sql-kingdom.ts'
import { pythonForest } from './python-forest.ts'
import { powerbiCity } from './powerbi-city.ts'
import { projectRealm } from './project-realm.ts'
import { englishWorld } from './english-world.ts'
import { careerRealm } from './career-realm.ts'

/** Every playable campaign, in map order. */
export const campaigns: CampaignDef[] = [sqlKingdom, pythonForest, powerbiCity, projectRealm, englishWorld, careerRealm]
