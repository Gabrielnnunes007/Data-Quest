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
import { extra as sqlMissionsA } from './extra/missions-sql-a.ts'
import { extra as sqlMissionsB } from './extra/missions-sql-b.ts'
import { extra as pyMissionsA } from './extra/missions-py-a.ts'
import { extra as pyMissionsB } from './extra/missions-py-b.ts'
import { extra as powerbiMissions } from './extra/missions-powerbi.ts'
import { extra as projectMissions } from './extra/missions-project.ts'
import { extra as englishMissions } from './extra/missions-english.ts'
import { extra as careerMissions } from './extra/missions-career.ts'
import { extensions, insertions } from './expansion/index.ts'
import { insertStages } from './expansion/helpers.ts'

/** Every playable campaign, in map order, with the extra exercises and exam questions merged in. */
export const campaigns: CampaignDef[] = [
  insertStages(applyExtras(sqlKingdom, sql1, sql2, sqlMissionsA, sqlMissionsB, ...extensions['sql-kingdom']), insertions['sql-kingdom']),
  insertStages(applyExtras(pythonForest, py1, py2, pyMissionsA, pyMissionsB, ...extensions['python-forest']), insertions['python-forest']),
  insertStages(applyExtras(powerbiCity, powerbi, powerbiMissions, ...extensions['powerbi-city']), insertions['powerbi-city']),
  applyExtras(projectRealm, project, projectMissions),
  applyExtras(englishWorld, english, englishMissions),
  applyExtras(careerRealm, career, careerMissions),
]
