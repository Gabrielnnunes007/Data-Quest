import { projectRealm } from '../content/project-realm.ts'
const c=[0,0,0,0]
for (const s of projectRealm.stages){ for(const q of s.exam) c[q.correct]++; for(const m of s.missions) for(const e of m.exercises) if(e.kind==='choice') c[e.correct]++; for(const o of s.boss!.objectives) if(o.mode==='choice') c[o.correct]++ }
console.log(c)
