import type { CampaignDef } from './types.ts'
import { sqlKingdom } from './sql-kingdom.ts'
import { pythonForest } from './python-forest.ts'
import { powerbiCity } from './powerbi-city.ts'
import { projectRealm } from './project-realm.ts'
import { englishWorld } from './english-world.ts'
import { careerRealm } from './career-realm.ts'
import { applyExtras } from './extra/apply.ts'
import { extra as sql1 } from './extra/sql-1.ts'
import { extra as sql2 } from './extra/sql-2.ts'
import { extra as py1 } from './extra/py-1.ts'
import { extra as py2 } from './extra/py-2.ts'
import { extra as powerbi } from './extra/powerbi.ts'
import { extra as project } from './extra/project.ts'
import { extra as english } from './extra/english.ts'
import { extra as career } from './extra/career.ts'

/** Every playable campaign, in map order, with the extra exercises and exam questions merged in. */
export const campaigns: CampaignDef[] = [
  applyExtras(sqlKingdom, sql1, sql2),
  applyExtras(pythonForest, py1, py2),
  applyExtras(powerbiCity, powerbi),
  applyExtras(projectRealm, project),
  applyExtras(englishWorld, english),
  applyExtras(careerRealm, career),
]
