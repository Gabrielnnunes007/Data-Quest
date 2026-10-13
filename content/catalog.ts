/**
 * Static game catalog: tuning values, subjects/territories, titles,
 * achievements, items and the default reward shop. Edit here and run
 * `npm run content:build` to regenerate supabase/seed.sql.
 */

import { equipment, RARITY_MIN_LEVEL, RARITY_PRICE, type Slot } from './equipment.ts'

export const gameConfig: Record<string, { value: number; description: string }> = {
  xp_per_30_min: { value: 20, description: 'XP por 30 minutos de estudo registrado' },
  xp_logged_exercise: { value: 5, description: 'XP por exercício registrado manualmente (fora da plataforma)' },
  xp_exercise: { value: 10, description: 'XP por exercício verificado' },
  xp_exercise_medium: { value: 15, description: 'XP por exercício verificado de dificuldade média' },
  xp_exercise_hard: { value: 25, description: 'XP por desafio difícil verificado' },
  xp_mission: { value: 50, description: 'XP por missão completada' },
  xp_exam_pass: { value: 60, description: 'XP por passar no Modo Prova' },
  xp_project: { value: 250, description: 'XP por projeto concluído' },
  xp_project_published: { value: 100, description: 'XP por projeto publicado no GitHub' },
  xp_daily_minimum: { value: 5, description: 'XP de uma sessão em modo Daily Minimum' },
  xp_recovery_quest: { value: 30, description: 'XP por Recovery Quest concluída' },
  coins_per_10_min: { value: 1, description: 'Moedas por 10 minutos de estudo' },
  coins_exercise: { value: 3, description: 'Moedas por exercício verificado' },
  coins_mission: { value: 20, description: 'Moedas por missão' },
  coins_exam_pass: { value: 25, description: 'Moedas por passar no Modo Prova' },
  coins_daily_minimum: { value: 5, description: 'Bônus de moedas ao cumprir o mínimo diário' },
  coins_level_up: { value: 50, description: 'Moedas por subir de nível' },
  coins_project: { value: 100, description: 'Moedas por projeto concluído' },
  daily_minimum_minutes: { value: 15, description: 'Minutos que cumprem o mínimo diário' },
  daily_minimum_exercises: { value: 1, description: 'Exercícios que cumprem o mínimo diário' },
  streak_grace_every_days: { value: 7, description: 'Um dia perdido é perdoado automaticamente a cada N dias' },
  boss_misses_before_recovery: { value: 2, description: 'Tentativas sem dano antes de sugerir uma Recovery Quest' },
  recovery_required_exercises: { value: 2, description: 'Exercícios de revisão exigidos por Recovery Quest' },
  xp_boost_multiplier_pct: { value: 150, description: 'Multiplicador do XP Boost (150 = +50%)' },
  max_session_minutes: { value: 600, description: 'Duração máxima de uma sessão registrada' },
  xp_review: { value: 5, description: 'XP por card acertado no Grimório de Revisão' },
  coins_review: { value: 1, description: 'Moedas por card acertado no Grimório de Revisão' },
  review_daily_rewarded: { value: 30, description: 'Cards do Grimório que rendem XP por dia (os demais só contam para a revisão)' },
  xp_mock_correct: { value: 15, description: 'XP por acerto no Simulado de Teste Técnico' },
  coins_mock_correct: { value: 3, description: 'Moedas por acerto no Simulado' },
  xp_mock_pass_bonus: { value: 50, description: 'Bônus de XP ao passar no Simulado' },
  mock_pass_pct: { value: 70, description: 'Percentual de acertos para passar no Simulado' },
  mock_daily_rewarded: { value: 3, description: 'Simulados por dia que rendem XP e moedas' },
  xp_daily_challenge: { value: 40, description: 'XP por resolver o Desafio Diário' },
  coins_daily_challenge: { value: 15, description: 'Moedas por resolver o Desafio Diário' },
  xp_daily_streak_step: { value: 5, description: 'XP extra por dia de sequência no Desafio Diário (até +10 dias)' },
  max_daily_study_minutes: { value: 600, description: 'Minutos de estudo registrado por dia que rendem XP' },
  max_project_rewards_per_day: { value: 1, description: 'Projetos recompensados a cada 24 horas' },
  boss_attempt_cooldown_seconds: { value: 3, description: 'Intervalo mínimo entre dois ataques ao mesmo boss' },
  exam_retry_cooldown_seconds: { value: 0, description: 'Espera depois de reprovar no Modo Prova (0 = pode tentar de novo na hora)' },
  exam_questions_per_attempt: { value: 5, description: 'Questões sorteadas em cada tentativa do Modo Prova' },
  exam_pass_percent: { value: 80, description: 'Percentual de acertos para passar no Modo Prova' },
  timezone_change_days: { value: 7, description: 'Dias entre duas trocas de fuso horário' },
  daily_minimum_attempt_minutes: { value: 5, description: 'Minutos medidos que, com uma tentativa errada, também cumprem o mínimo diário' },
  study_backdate_days: { value: 7, description: 'Dias para trás em que um estudo externo pode ser registrado' },
  study_edit_hours: { value: 24, description: 'Horas em que um estudo registrado pode ser editado' },
  item_price_common: { value: RARITY_PRICE.common, description: 'Preço de um equipamento comum (e valor dele em espólio repetido)' },
  item_price_rare: { value: RARITY_PRICE.rare, description: 'Preço de um equipamento raro' },
  item_price_epic: { value: RARITY_PRICE.epic, description: 'Preço de um equipamento épico' },
  item_price_legendary: { value: RARITY_PRICE.legendary, description: 'Preço de um equipamento lendário' },
  loot_duplicate_pct: { value: 25, description: 'Percentual do valor do item pago em moedas quando o espólio já é do jogador' },
}

export const subjects = [
  { id: 'sql', name: 'SQL', icon: 'database', color: '#4f8cff', targetHours: 80, sort: 1 },
  { id: 'python', name: 'Python', icon: 'python', color: '#3fd68f', targetHours: 100, sort: 2 },
  { id: 'powerbi', name: 'Power BI', icon: 'chart', color: '#f5c542', targetHours: 60, sort: 3 },
  { id: 'projects', name: 'Projetos', icon: 'hammer', color: '#b07cff', targetHours: 80, sort: 4 },
  { id: 'english', name: 'Inglês', icon: 'globe', color: '#ff6fb5', targetHours: 120, sort: 5 },
  { id: 'career', name: 'Carreira', icon: 'briefcase', color: '#ff8a4c', targetHours: 40, sort: 6 },
]

export const topics: Record<string, string[]> = {
  sql: ['SELECT', 'Filtros', 'ORDER BY', 'GROUP BY', 'JOIN', 'CASE e NULL', 'Datas', 'Subqueries', 'CTE', 'Window Functions', 'Business SQL', 'Modelagem'],
  python: ['Fundamentos', 'Pandas', 'Limpeza de dados', 'Visualização', 'APIs', 'Automação'],
  powerbi: ['Power Query', 'Modelagem', 'DAX', 'Visuais', 'Storytelling'],
  projects: ['Planejamento', 'Análise', 'Dashboard', 'README', 'Publicação'],
  english: ['Leitura técnica', 'Listening', 'Speaking', 'Vocabulário', 'Entrevista'],
  career: ['GitHub', 'Portfólio', 'Currículo', 'LinkedIn', 'Entrevistas', 'Networking'],
}

/** Territories of the DATA REALM. First Data Job is the destination, not a campaign. */
export const territories = [
  {
    id: 'sql-kingdom', subjectId: 'sql', name: 'SQL Kingdom', published: true, sort: 1,
    tagline: 'O reino perdeu acesso aos seus registros.',
    narrative: '',
  },
  {
    id: 'python-forest', subjectId: 'python', name: 'Python Forest', published: true, sort: 2,
    tagline: 'Uma floresta viva onde os dados correm como rios.',
    narrative: 'Entre árvores ancestrais e laboratórios esquecidos, criaturas feitas de dados aguardam quem saiba domá-las com Python e Pandas.',
  },
  {
    id: 'powerbi-city', subjectId: 'powerbi', name: 'Power BI City', published: true, sort: 3,
    tagline: 'A cidade onde os números ganham forma.',
    narrative: 'Torres de vidro, hologramas e centros de controle. Em Power BI City, quem conta a melhor história com dados governa.',
  },
  {
    id: 'project-realm', subjectId: 'projects', name: 'Project Realm', published: true, sort: 4,
    tagline: 'A oficina onde o conhecimento vira artefato.',
    narrative: 'Ferramentas, forjas e construções inacabadas. Cada projeto concluído vira um artefato lendário no seu portfólio.',
  },
  {
    id: 'english-world', subjectId: 'english', name: 'English World', published: true, sort: 5,
    tagline: 'Rotas que conectam você ao mundo.',
    narrative: 'Bibliotecas, portos e mapas de rotas. Dominar a língua comum abre portas para todos os reinos.',
  },
  {
    id: 'career-realm', subjectId: 'career', name: 'Career Realm', published: true, sort: 6,
    tagline: 'A cidade das oportunidades.',
    narrative: 'Escritórios, guildas e conselhos. Aqui você prepara currículo, portfólio e coragem para as entrevistas.',
  },
  {
    id: 'first-data-job', subjectId: 'career', name: 'First Data Job', published: false, sort: 7,
    tagline: 'O fim da jornada. E o começo de outra.',
    narrative: 'Depois de derrotar todos os guardiões, a cidadela no topo da montanha se abre. Lá dentro está o seu primeiro emprego em Dados.',
  },
]

export const titles = [
  { id: 'data-apprentice', name: 'Data Apprentice', minLevel: 1 },
  { id: 'data-explorer', name: 'Data Explorer', minLevel: 4 },
  { id: 'junior-analyst', name: 'Junior Analyst', minLevel: 8 },
  { id: 'data-analyst', name: 'Data Analyst', minLevel: 13 },
  { id: 'advanced-analyst', name: 'Advanced Analyst', minLevel: 19 },
  { id: 'data-master', name: 'Data Master', minLevel: 26 },
]

type Rarity = 'common' | 'rare' | 'epic' | 'legendary'
export const achievements: {
  id: string; name: string; description: string; icon: string; rarity: Rarity
  condition: Record<string, unknown>; xp: number; coins: number
}[] = [
  { id: 'first-select', name: 'First SELECT', description: 'Complete a primeira missão do SQL Kingdom.', icon: 'scroll', rarity: 'common', condition: { type: 'mission_completed', mission_id: 'sql-select-m1' }, xp: 10, coins: 10 },
  { id: 'first-join', name: 'First JOIN', description: 'Complete a primeira missão de JOIN.', icon: 'link', rarity: 'common', condition: { type: 'mission_completed', mission_id: 'sql-join-m1' }, xp: 20, coins: 15 },
  { id: 'first-boss', name: 'First Boss', description: 'Derrote seu primeiro boss.', icon: 'skull', rarity: 'rare', condition: { type: 'bosses_defeated', gte: 1 }, xp: 50, coins: 30 },
  { id: 'merchant-slayer', name: 'Merchant Slayer', description: 'Derrote The Merchant.', icon: 'coins', rarity: 'rare', condition: { type: 'boss_defeated', boss_id: 'the-merchant' }, xp: 0, coins: 0 },
  { id: 'gate-breaker', name: 'Gate Breaker', description: 'Derrote The Gatekeeper.', icon: 'gate', rarity: 'epic', condition: { type: 'boss_defeated', boss_id: 'the-gatekeeper' }, xp: 0, coins: 0 },
  { id: 'window-master', name: 'Window Functions Master', description: 'Derrote The Oracle.', icon: 'eye', rarity: 'epic', condition: { type: 'boss_defeated', boss_id: 'the-oracle' }, xp: 0, coins: 0 },
  { id: 'ex-10', name: '10 Exercises', description: 'Resolva 10 exercícios verificados.', icon: 'target', rarity: 'common', condition: { type: 'exercises_solved', gte: 10 }, xp: 20, coins: 10 },
  { id: 'ex-50', name: '50 Exercises', description: 'Resolva 50 exercícios (verificados ou registrados).', icon: 'target', rarity: 'rare', condition: { type: 'exercises_total', gte: 50 }, xp: 50, coins: 30 },
  { id: 'ex-100', name: '100 Exercises', description: 'Resolva 100 exercícios (verificados ou registrados).', icon: 'target', rarity: 'epic', condition: { type: 'exercises_total', gte: 100 }, xp: 100, coins: 60 },
  { id: 'perfect-exam', name: 'Prova Perfeita', description: 'Acerte todas as questões de um Modo Prova.', icon: 'star', rarity: 'rare', condition: { type: 'perfect_exam' }, xp: 30, coins: 20 },
  { id: 'streak-7', name: '7 Day Streak', description: 'Mantenha uma sequência de 7 dias.', icon: 'flame', rarity: 'rare', condition: { type: 'streak', gte: 7 }, xp: 50, coins: 30 },
  { id: 'streak-30', name: '30 Day Streak', description: 'Mantenha uma sequência de 30 dias.', icon: 'flame', rarity: 'legendary', condition: { type: 'streak', gte: 30 }, xp: 200, coins: 120 },
  { id: 'study-10h', name: 'Primeiras 10 horas', description: 'Registre 10 horas de estudo.', icon: 'hourglass', rarity: 'common', condition: { type: 'study_minutes', gte: 600 }, xp: 30, coins: 20 },
  { id: 'study-50h', name: 'Cinquenta Horas', description: 'Registre 50 horas de estudo.', icon: 'hourglass', rarity: 'epic', condition: { type: 'study_minutes', gte: 3000 }, xp: 120, coins: 80 },
  { id: 'level-5', name: 'Explorador', description: 'Alcance o nível 5.', icon: 'crown', rarity: 'common', condition: { type: 'level', gte: 5 }, xp: 0, coins: 25 },
  { id: 'sql-master', name: 'SQL Master', description: 'Conclua todas as fases disponíveis do SQL Kingdom.', icon: 'castle', rarity: 'legendary', condition: { type: 'campaign_completed', campaign_id: 'sql-kingdom' }, xp: 300, coins: 150 },
  { id: 'python-explorer', name: 'Python Explorer', description: 'Registre 10 horas de estudo de Python.', icon: 'leaf', rarity: 'rare', condition: { type: 'subject_minutes', subject_id: 'python', gte: 600 }, xp: 50, coins: 30 },
  { id: 'dashboard-builder', name: 'Dashboard Builder', description: 'Registre 10 horas de estudo de Power BI.', icon: 'chart', rarity: 'rare', condition: { type: 'subject_minutes', subject_id: 'powerbi', gte: 600 }, xp: 50, coins: 30 },
  { id: 'grimoire-50', name: 'Guardião do Grimório', description: 'Acerte 50 revisões no Grimório de Revisão.', icon: 'scroll', rarity: 'rare', condition: { type: 'reviews_correct', gte: 50 }, xp: 60, coins: 40 },
  { id: 'grimoire-300', name: 'Memória de Arquimago', description: 'Acerte 300 revisões no Grimório de Revisão.', icon: 'scroll', rarity: 'epic', condition: { type: 'reviews_correct', gte: 300 }, xp: 150, coins: 100 },
  { id: 'mock-pass', name: 'Aprovado no Simulado', description: 'Passe em um Simulado de Teste Técnico.', icon: 'star', rarity: 'rare', condition: { type: 'mock_tests_passed', gte: 1 }, xp: 50, coins: 30 },
  { id: 'mock-10', name: 'Pronto para a Entrevista', description: 'Passe em 10 Simulados de Teste Técnico.', icon: 'crown', rarity: 'epic', condition: { type: 'mock_tests_passed', gte: 10 }, xp: 200, coins: 120 },
  { id: 'daily-7', name: 'Ritual Diário', description: 'Resolva o Desafio Diário 7 dias seguidos.', icon: 'flame', rarity: 'rare', condition: { type: 'daily_streak', gte: 7 }, xp: 80, coins: 50 },
  { id: 'daily-30', name: 'Mente Afiada', description: 'Resolva 30 Desafios Diários.', icon: 'target', rarity: 'epic', condition: { type: 'daily_solved', gte: 30 }, xp: 200, coins: 120 },
  { id: 'reviewer-5', name: 'Olho de Revisor', description: 'Conclua 5 treinos de Code Review de SQL.', icon: 'eye', rarity: 'rare', condition: { type: 'drills_completed', mode: 'review', gte: 5 }, xp: 100, coins: 60 },
  { id: 'stakeholder-5', name: 'Tradutor de Negócio', description: 'Conclua 5 Casos do Stakeholder.', icon: 'briefcase', rarity: 'epic', condition: { type: 'drills_completed', mode: 'stakeholder', gte: 5 }, xp: 150, coins: 80 },
  { id: 'nightmare-legend', name: 'Lenda dos Dados', description: 'Derrote os 7 bosses do Modo Pesadelo. Desbloqueia o título Lenda dos Dados.', icon: 'crown', rarity: 'legendary', condition: { type: 'bosses_all', boss_ids: ['the-sovereign-nightmare', 'python-final-nightmare', 'powerbi-final-nightmare', 'portfolio-boss-nightmare', 'project-final-nightmare', 'interview-boss-nightmare', 'career-final-nightmare'] }, xp: 500, coins: 300 },
  { id: 'first-project', name: 'First Project', description: 'Conclua seu primeiro projeto.', icon: 'hammer', rarity: 'rare', condition: { type: 'projects_completed', gte: 1 }, xp: 50, coins: 30 },
  { id: 'first-github', name: 'First GitHub Project', description: 'Publique um projeto no GitHub.', icon: 'git', rarity: 'rare', condition: { type: 'projects_published', gte: 1 }, xp: 50, coins: 30 },
  { id: 'portfolio-creator', name: 'Portfolio Creator', description: 'Publique 3 projetos.', icon: 'gem', rarity: 'epic', condition: { type: 'projects_published', gte: 3 }, xp: 150, coins: 80 },
  { id: 'python-master', name: 'Python Master', description: 'Conclua todas as fases da Python Forest.', icon: 'leaf', rarity: 'legendary', condition: { type: 'campaign_completed', campaign_id: 'python-forest' }, xp: 300, coins: 150 },
  { id: 'powerbi-master', name: 'Power BI Master', description: 'Conclua todas as fases de Power BI City.', icon: 'chart', rarity: 'legendary', condition: { type: 'campaign_completed', campaign_id: 'powerbi-city' }, xp: 300, coins: 150 },
  { id: 'project-master', name: 'Master Builder', description: 'Conclua todas as fases do Project Realm.', icon: 'hammer', rarity: 'legendary', condition: { type: 'campaign_completed', campaign_id: 'project-realm' }, xp: 300, coins: 150 },
  { id: 'english-master', name: 'Fluent Analyst', description: 'Conclua todas as fases do English World.', icon: 'globe', rarity: 'legendary', condition: { type: 'campaign_completed', campaign_id: 'english-world' }, xp: 300, coins: 150 },
  { id: 'career-master', name: 'Ready to Hire', description: 'Conclua todas as fases do Career Realm.', icon: 'briefcase', rarity: 'legendary', condition: { type: 'campaign_completed', campaign_id: 'career-realm' }, xp: 300, coins: 150 },
  { id: 'first-pandas', name: 'First DataFrame', description: 'Complete a primeira missão de DataFrames na Python Forest.', icon: 'leaf', rarity: 'common', condition: { type: 'mission_completed', mission_id: 'py-dataframes-m1' }, xp: 20, coins: 15 },
  { id: 'first-dax', name: 'First Measure', description: 'Complete a primeira missão de DAX em Power BI City.', icon: 'chart', rarity: 'common', condition: { type: 'mission_completed', mission_id: 'pbi-dax-basics-m1' }, xp: 20, coins: 15 },
  { id: 'first-email', name: 'Inbox Zero', description: 'Complete a primeira missão de e-mails no English World.', icon: 'mail', rarity: 'common', condition: { type: 'mission_completed', mission_id: 'en-emails-m1' }, xp: 20, coins: 15 },
  { id: 'boss-5', name: 'Caçador de Guardiões', description: 'Derrote 5 bosses.', icon: 'skull', rarity: 'rare', condition: { type: 'bosses_defeated', gte: 5 }, xp: 80, coins: 40 },
  { id: 'boss-10', name: 'Conquistador', description: 'Derrote 10 bosses.', icon: 'flag', rarity: 'epic', condition: { type: 'bosses_defeated', gte: 10 }, xp: 120, coins: 60 },
  { id: 'boss-20', name: 'Lenda do Reino', description: 'Derrote 20 bosses.', icon: 'skull', rarity: 'epic', condition: { type: 'bosses_defeated', gte: 20 }, xp: 200, coins: 100 },
  {
    id: 'final-boss', name: 'Final Boss', description: 'Derrote o guardião final de cada território e conquiste o First Data Job.', icon: 'crown', rarity: 'legendary',
    condition: { type: 'bosses_all', boss_ids: ['the-sovereign', 'python-final-boss', 'powerbi-final-boss', 'portfolio-boss', 'project-final-boss', 'interview-boss', 'career-final-boss'] },
    xp: 1000, coins: 500,
  },
]

const consumables = [
  { id: 'streak-shield', name: 'Streak Shield', description: 'Protege sua sequência em um dia sem estudo. É usado automaticamente.', icon: 'shield', price: 80, effect: { kind: 'streak_shield' } },
  { id: 'hint-token', name: 'Hint Token', description: 'Libera uma dica de boss sem gastar moedas.', icon: 'bulb', price: 40, effect: { kind: 'hint_token' } },
  { id: 'xp-boost', name: 'XP Boost', description: '+50% de XP por 24 horas a partir da ativação.', icon: 'bolt', price: 120, effect: { kind: 'xp_boost', hours: 24 } },
]

/** Consumables keep their effects; equipment (content/equipment.ts) is cosmetic and unique. */
export const inventoryItems: {
  id: string; name: string; description: string; icon: string; price: number | null; effect: { kind: string; hours?: number }
  slot: Slot | null; rarity: Rarity | null; unique: boolean; obtain: 'shop' | 'loot'; minLevel: number
}[] = [
  ...consumables.map((c) => ({ ...c, slot: null, rarity: null, unique: false, obtain: 'shop' as const, minLevel: 1 })),
  ...equipment.map((e) => ({
    id: e.id, name: e.name, description: e.description, icon: e.icon,
    price: e.obtain === 'shop' ? RARITY_PRICE[e.rarity] : null,
    effect: { kind: 'equipment' }, slot: e.slot, rarity: e.rarity, unique: true, obtain: e.obtain,
    minLevel: e.obtain === 'shop' ? RARITY_MIN_LEVEL[e.rarity] : 1,
  })),
]

/** Starter inventory for new players. */
export const starterInventory = [
  { itemId: 'streak-shield', quantity: 1 },
  { itemId: 'hint-token', quantity: 1 },
]

export const defaultRewards = [
  { name: 'Comer algo que gosto', description: 'Um lanche especial sem culpa.', cost: 60, category: 'comida', icon: 'burger' },
  { name: '1 hora de videogame', description: 'Uma hora inteira de jogo.', cost: 80, category: 'lazer', icon: 'gamepad' },
  { name: 'Café especial', description: 'Aquele café da cafeteria favorita.', cost: 40, category: 'comida', icon: 'coffee' },
  { name: 'Cinema', description: 'Um filme no cinema.', cost: 200, category: 'lazer', icon: 'film' },
  { name: 'Sair para comer', description: 'Jantar fora em um lugar que você gosta.', cost: 300, category: 'comida', icon: 'pizza' },
]
