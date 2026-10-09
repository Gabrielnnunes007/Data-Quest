import type { BossDef } from './types.ts'

/**
 * Modo Pesadelo: optional rematches of the 7 final bosses. Each one unlocks
 * after its base boss falls, has 150 HP, no hints and never gates progression.
 * Beating all of them grants the "Lenda dos Dados" achievement and title.
 */

const NIGHTMARE = { difficulty: 'hard', maxHp: 150, xpReward: 800, coinReward: 300 } as const

export const sovereignNightmare: BossDef = {
  ...NIGHTMARE,
  id: 'the-sovereign-nightmare',
  name: 'O Soberano Desperto',
  epithet: 'Pesadelo do SQL Kingdom',
  theme: 'Receita líquida, janelas móveis, rankings e aquisição de clientes',
  artKey: 'dragon:nightmare:SQL',
  dataset: 'kingdom',
  hints: [],
  description: 'O Soberano voltou do apagão sem coroa e sem paciência. Ele cobra o relatório de diretoria, sem nenhuma pista.',
  lore: 'Derrotado uma vez, o Soberano mergulhou nos registros esquecidos: devoluções, clientes que só passaram uma vez e vendedores que ninguém comparou. Agora ele só cai diante de quem domina o reino inteiro.',
  problem: `O conselho quer o relatório de diretoria. Não há dicas no Modo Pesadelo.

• Por loja (store_id): a participação da loja na receita LÍQUIDA total do reino, em % (0 a 100). Receita líquida = total da venda menos o reembolso da devolução, quando houver.
• Por mês (mes, 'YYYY-MM'): a média móvel de 3 meses do faturamento (o mês atual e até 2 meses anteriores disponíveis).
• Por cliente (customer_id), entre os que compraram: quantos dias se passaram entre a primeira e a última compra.
• Por vendedor (seller_id): a posição dele no ranking de faturamento DENTRO da própria loja (1 = maior faturamento; use RANK).
• Por categoria de produto (category): o percentual do faturamento que veio de clientes do tier 'ouro' (0 a 100).
• Por loja (store_id), todas as 6 lojas: quantos clientes fizeram a PRIMEIRA compra do reino naquela loja (se dois registros empatarem na data, vale o de menor sale_id). Lojas sem nenhum cliente conquistado aparecem com 0.`,
  objectives: [
    { id: 'nm-sovereign-net-share', label: 'Fatia líquida', description: '% da receita líquida do reino, por loja.', damage: 25, mode: 'column', keyColumns: ['store_id'], skill: 'LEFT JOIN + percentual do total', recoveryStage: 'sql-business', solution: 'WITH l AS (SELECT s.store_id, s.total - COALESCE(r.refund, 0) AS liq FROM sales s LEFT JOIN returns r ON r.sale_id = s.sale_id) SELECT store_id, 100.0 * SUM(liq) / (SELECT SUM(liq) FROM l) AS v FROM l GROUP BY store_id', solutionColumn: 'v' },
    { id: 'nm-sovereign-moving-avg', label: 'Média móvel', description: 'Média móvel de 3 meses, por mês.', damage: 25, mode: 'column', keyColumns: ['mes'], skill: 'Janela com ROWS BETWEEN', recoveryStage: 'sql-window-functions', solution: "WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS fat FROM sales GROUP BY 1) SELECT mes, AVG(fat) OVER (ORDER BY mes ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS v FROM m", solutionColumn: 'v' },
    { id: 'nm-sovereign-lifespan', label: 'Tempo de casa', description: 'Dias entre a primeira e a última compra, por cliente.', damage: 25, mode: 'column', keyColumns: ['customer_id'], skill: 'Aritmética de datas', recoveryStage: 'sql-dates', solution: 'SELECT customer_id, MAX(sale_date) - MIN(sale_date) AS v FROM sales GROUP BY customer_id', solutionColumn: 'v' },
    { id: 'nm-sovereign-seller-rank', label: 'Ranking interno', description: 'Posição do vendedor na própria loja.', damage: 25, mode: 'column', keyColumns: ['seller_id'], skill: 'RANK com PARTITION BY', recoveryStage: 'sql-window-functions', solution: 'WITH f AS (SELECT store_id, seller_id, SUM(total) AS fat FROM sales GROUP BY 1, 2) SELECT seller_id, RANK() OVER (PARTITION BY store_id ORDER BY fat DESC) AS v FROM f', solutionColumn: 'v' },
    { id: 'nm-sovereign-gold-share', label: 'Peso do ouro', description: "% do faturamento vindo do tier 'ouro', por categoria.", damage: 25, mode: 'column', keyColumns: ['category'], skill: 'JOIN triplo + FILTER', recoveryStage: 'sql-join', solution: "SELECT p.category, 100.0 * COALESCE(SUM(s.total) FILTER (WHERE c.tier = 'ouro'), 0) / SUM(s.total) AS v FROM sales s JOIN products p ON p.product_id = s.product_id JOIN customers c ON c.customer_id = s.customer_id GROUP BY p.category", solutionColumn: 'v' },
    { id: 'nm-sovereign-acquisition', label: 'Portas de entrada', description: 'Clientes conquistados na primeira compra, por loja.', damage: 25, mode: 'column', keyColumns: ['store_id'], skill: 'Primeiro evento por entidade', recoveryStage: 'sql-cte', solution: 'WITH f AS (SELECT customer_id, store_id, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY sale_date, sale_id) AS rn FROM sales) SELECT st.store_id, COUNT(f.customer_id) AS v FROM stores st LEFT JOIN f ON f.store_id = st.store_id AND f.rn = 1 GROUP BY st.store_id', solutionColumn: 'v' },
  ],
}

export const pythonNightmare: BossDef = {
  ...NIGHTMARE,
  id: 'python-final-nightmare',
  kind: 'python',
  name: 'A Raiz do Pesadelo',
  epithet: 'Pesadelo da Python Forest',
  theme: 'Dados órfãos, concat de períodos, mediana, razões e crescimento',
  artKey: 'dragon:nightmare:py',
  dataset: 'forest',
  hints: [],
  description: 'Sob a Árvore-Mãe curada havia uma raiz mais antiga. Ela se alimenta de espécies sem cadastro e de entregas que nunca chegaram.',
  lore: 'A Raiz do Pesadelo guarda o arquivo de 2025 e todos os registros que ninguém quis limpar. Ela só se rende a quem junta períodos, trata o que falta e compara grupos sem se perder.',
  problem: `O Conselho quer a auditoria completa da floresta. Não há dicas no Modo Pesadelo.

• Por zona (zone): o percentual do valor colhido (value) que veio de espécies que NÃO estão no catálogo species (0 a 100).
• Por coletor (collector_id), todos os coletores do cadastro: quantas espécies diferentes ele colheu. Quem nunca colheu aparece com 0.
• Por mês (mes, 'YYYY-MM'), juntando o arquivo harvests_2025 com harvests: o total de kg colhido.
• Por cliente (client), só pedidos entregues: a mediana de dias entre ordered_on e delivered_on.
• Por guilda (guild): o valor por kg da guilda (soma de value dividida pela soma de kg).
• Por categoria do catálogo (category): o crescimento do valor de junho sobre janeiro de 2026, em %.`,
  objectives: [
    { id: 'nm-root-orphans', label: 'Espécies órfãs', description: '% do valor sem cadastro, por zona.', damage: 25, mode: 'column', keyColumns: ['zone'], skill: 'isin + agregação condicional', recoveryStage: 'py-merge', solution: "orfa = ~harvests['species_id'].isin(species['species_id'])\ng = harvests.assign(vo=harvests['value'].where(orfa, 0)).groupby('zone', as_index=False)[['vo', 'value']].sum()\nresultado = g.assign(v=100 * g['vo'] / g['value'])[['zone', 'v']]", solutionColumn: 'v' },
    { id: 'nm-root-variety', label: 'Variedade', description: 'Espécies distintas, por coletor (com zeros).', damage: 25, mode: 'column', keyColumns: ['collector_id'], skill: 'merge left + nunique', recoveryStage: 'py-merge', solution: "n = harvests.groupby('collector_id', as_index=False).agg(v=('species_id', 'nunique'))\nresultado = collectors[['collector_id']].merge(n, on='collector_id', how='left').fillna({'v': 0})", solutionColumn: 'v' },
    { id: 'nm-root-timeline', label: 'Linha do tempo', description: 'kg por mês, 2025 e 2026 juntos.', damage: 25, mode: 'column', keyColumns: ['mes'], skill: 'pd.concat + datas', recoveryStage: 'py-dates', solution: "h = pd.concat([harvests_2025, harvests], ignore_index=True)\nh['harvest_date'] = pd.to_datetime(h['harvest_date'])\nresultado = h.assign(mes=h['harvest_date'].dt.strftime('%Y-%m')).groupby('mes', as_index=False).agg(v=('kg', 'sum'))", solutionColumn: 'v' },
    { id: 'nm-root-median-delivery', label: 'Entrega típica', description: 'Mediana de dias até a entrega, por client.', damage: 25, mode: 'column', keyColumns: ['client'], skill: 'dropna + median', recoveryStage: 'py-dates', solution: "o = orders.dropna(subset=['delivered_on'])\nresultado = o.assign(d=(o['delivered_on'] - o['ordered_on']).dt.days).groupby('client', as_index=False).agg(v=('d', 'median'))", solutionColumn: 'v' },
    { id: 'nm-root-guild-price', label: 'Preço da guilda', description: 'Valor por kg, por guild.', damage: 25, mode: 'column', keyColumns: ['guild'], skill: 'Razão de somas', recoveryStage: 'py-groupby', solution: "g = harvests.merge(collectors, on='collector_id').groupby('guild', as_index=False)[['value', 'kg']].sum()\nresultado = g.assign(v=g['value'] / g['kg'])[['guild', 'v']]", solutionColumn: 'v' },
    { id: 'nm-root-growth', label: 'Janeiro contra junho', description: '% de crescimento do valor, por categoria.', damage: 25, mode: 'column', keyColumns: ['category'], skill: 'pivot_table + comparação', recoveryStage: 'py-reshape', solution: "m = harvests.merge(species, on='species_id')\nm = m[m['harvest_date'].dt.month.isin([1, 6])].assign(mes=lambda d: np.where(d['harvest_date'].dt.month == 1, 'jan', 'jun'))\np = m.pivot_table(index='category', columns='mes', values='value', aggfunc='sum').reset_index()\nresultado = p.assign(v=100 * (p['jun'] - p['jan']) / p['jan'])[['category', 'v']]", solutionColumn: 'v' },
  ],
}

export const mayorNightmare: BossDef = {
  ...NIGHTMARE,
  id: 'powerbi-final-nightmare',
  kind: 'quiz',
  name: 'O Prefeito Sem Rosto',
  epithet: 'Pesadelo de Power BI City',
  theme: 'Modelo com metas, contexto de filtro, inteligência de tempo e RLS',
  artKey: 'serpent:nightmare:DAX',
  hints: [],
  description: 'Depois da derrota, o Prefeito apagou o próprio rosto de todos os painéis. Agora cada número da cidade pode estar mentindo.',
  lore: 'O Prefeito Sem Rosto conhece cada armadilha de DAX: o filtro que sobrescreve, o ALL que esquece o ano e a role que soma em vez de cortar. Ele só respeita quem sabe explicar o porquê de cada número.',
  problem: 'A diretoria da Rede Aurora quer confiar de novo no painel comercial. Leia o modelo e os números, e responda ao Prefeito. Não há dicas no Modo Pesadelo.',
  context: {
    text: `**Modelo atual**
• fVendas (data, id_cliente, id_produto, id_loja, receita), uma linha por item vendido.
• dCalendario, dCliente, dProduto e dLoja (com a coluna Regiao), relacionadas a fVendas em 1:N.
• fMetas (mes, regiao, meta), uma linha por mês e região. Ainda sem relacionamento.

**Receita da rede**
• Março/2025: R$ 75000. Março/2026: R$ 90000.

**Receita por região em 2026**
• Norte R$ 400000, Sul R$ 250000, Leste R$ 150000, Oeste R$ 200000.`,
  },
  objectives: [
    { id: 'nm-mayor-targets', label: 'Metas no modelo', description: 'Relacionar a tabela de metas.', damage: 25, mode: 'choice', skill: 'Granularidade diferente', recoveryStage: 'pbi-model', question: 'fMetas está no nível mês x região. Qual é a forma correta de colocá-la no modelo?', options: ['Relacionar fMetas direto com fVendas em N:N pela coluna de região', 'Mesclar fMetas dentro de fVendas no Power Query, repetindo a meta em cada linha de venda', 'Criar uma dimensão dRegiao ligada a dLoja e a fMetas, e ligar fMetas ao calendário por uma chave de mês, filtrando as duas fatos pelas mesmas dimensões', 'Deixar fMetas solta e digitar as metas nas medidas'], correct: 2 },
    { id: 'nm-mayor-yoy', label: 'Ano contra ano', description: 'Calcular o YoY de março.', damage: 25, mode: 'answer', skill: 'SAMEPERIODLASTYEAR', recoveryStage: 'pbi-time', question: 'Qual é o crescimento de março/2026 sobre março/2025, em %? Responda só com o número.', answers: [20], format: 'number' },
    { id: 'nm-mayor-all', label: 'O ALL traiçoeiro', description: 'Ler o efeito do ALL.', damage: 25, mode: 'choice', skill: 'ALL e contexto de filtro', recoveryStage: 'pbi-calculate', question: 'A medida % Categoria = DIVIDE([Receita], CALCULATE([Receita], ALL(dProduto))) está numa matriz por categoria, com uma segmentação de ano = 2026. Qual é o denominador?', options: ['A receita de todos os anos e de todos os produtos', 'A receita de todos os produtos, só em 2026, porque ALL(dProduto) remove apenas os filtros de produto', 'A receita da própria categoria', 'Sempre 1, então a medida retorna a própria receita'], correct: 1 },
    { id: 'nm-mayor-override', label: 'O filtro que sobrescreve', description: 'Prever o valor na linha Norte.', damage: 25, mode: 'choice', skill: 'CALCULATE com filtro de coluna', recoveryStage: 'pbi-calculate', question: 'Receita Sul = CALCULATE([Receita], dLoja[Regiao] = "Sul") é colocada numa tabela com uma linha por região. O que aparece na linha Norte?', options: ['R$ 250000, porque o filtro da medida substitui o filtro de região vindo da linha', 'R$ 400000', 'Em branco', 'R$ 650000'], correct: 0 },
    { id: 'nm-mayor-rls', label: 'Duas roles', description: 'Somar o que a RLS libera.', damage: 25, mode: 'answer', skill: 'RLS', recoveryStage: 'pbi-final', question: 'Um gerente está ao mesmo tempo na role Sul e na role Leste. Quanto ele vê no cartão Receita 2026, em reais? Responda só com o número, sem pontos.', answers: [400000], format: 'number' },
    { id: 'nm-mayor-calendar', label: 'O calendário quebrado', description: 'Corrigir a inteligência de tempo.', damage: 25, mode: 'choice', skill: 'Tabela de datas', recoveryStage: 'pbi-time', question: 'A medida de acumulado no ano (TOTALYTD) mostra valores errados em alguns meses. A dCalendario foi criada com DISTINCT(fVendas[data]). Qual é a correção?', options: ['Trocar TOTALYTD por SUM', 'Criar a dCalendario com datas contínuas cobrindo anos completos (CALENDAR ou CALENDARAUTO) e marcá-la como tabela de datas', 'Remover o relacionamento com fVendas', 'Filtrar a matriz só pelos meses com venda'], correct: 1 },
  ],
}

export const repositoryNightmare: BossDef = {
  ...NIGHTMARE,
  id: 'portfolio-boss-nightmare',
  kind: 'quiz',
  name: 'The Leaking Repository',
  epithet: 'Serpente dos Segredos Expostos',
  theme: 'Segurança, histórico do Git e um portfólio que se sustenta',
  artKey: 'serpent:nightmare:git',
  hints: [],
  description: 'A serpente voltou pelo histórico de commits. Ela procura chaves esquecidas, arquivos gigantes e READMEs que não dizem nada.',
  lore: 'Cada segredo publicado alimenta a serpente, e apagar o arquivo no último commit não a mata: ela vive no histórico. Só quem cuida do repositório de ponta a ponta a derrota.',
  problem: 'A Júlia está preparando o portfólio para candidaturas de Analista de Dados. O repositório tem alguns problemas sérios. Ajude a Júlia a resolver cada um. Não há dicas no Modo Pesadelo.',
  context: {
    text: `**Situação do repositório**
• Ontem a Júlia fez push de um arquivo .env com a chave da API do banco de dados em um repositório público.
• Ela fez 3 commits na main que deveriam estar em uma branch de feature. Eles ainda não foram enviados.
• Um CSV de 250 MB com os dados brutos está na pasta data/.
• A análise usa dados reais de clientes da empresa onde ela fez estágio.`,
  },
  objectives: [
    { id: 'nm-repo-secret', label: 'A chave vazada', description: 'Responder ao vazamento.', damage: 25, mode: 'choice', skill: 'Segurança', recoveryStage: 'proj-portfolio', question: 'Qual é a primeira ação correta sobre o .env publicado?', options: ['Apagar o arquivo em um novo commit e seguir em frente', 'Tornar o repositório privado por uma semana', 'Revogar e trocar a chave imediatamente; depois remover o arquivo do histórico e colocar .env no .gitignore', 'Renomear o arquivo para .env.old'], correct: 2 },
    { id: 'nm-repo-branch', label: 'Commits no lugar errado', description: 'Mover commits para uma branch.', damage: 25, mode: 'choice', skill: 'Branches', recoveryStage: 'car-github', question: 'Como mover os 3 commits locais da main para uma nova branch feature?', options: ['git branch feature e depois, na main, git reset --hard HEAD~3', 'git push --force na main', 'Apagar a pasta e clonar de novo', 'git revert nos 3 commits e criar a branch vazia'], correct: 0 },
    { id: 'nm-repo-size', label: 'O arquivo gigante', description: 'Conhecer o limite do GitHub.', damage: 25, mode: 'answer', skill: 'Arquivos grandes', recoveryStage: 'proj-portfolio', question: 'Acima de quantos MB o GitHub bloqueia um arquivo no push, por padrão? Responda só com o número.', answers: [100], format: 'number' },
    { id: 'nm-repo-data', label: 'Dados de clientes', description: 'Publicar sem expor ninguém.', damage: 25, mode: 'choice', skill: 'Ética e LGPD', recoveryStage: 'proj-data', question: 'O que fazer com os dados reais de clientes do estágio?', options: ['Publicar, porque o projeto ficou melhor com eles', 'Trocar só o nome das colunas', 'Não publicar: refazer com dados públicos ou sintéticos com a mesma estrutura e explicar isso no README', 'Publicar e pedir desculpas se alguém reclamar'], correct: 2 },
    { id: 'nm-repo-commit', label: 'Mensagem de commit', description: 'Escrever um histórico legível.', damage: 25, mode: 'choice', skill: 'Commits', recoveryStage: 'car-github', question: 'Qual mensagem de commit é a melhor?', options: ['update', 'feat: adiciona análise de retenção por coorte mensal', 'mudanças finais agora vai', 'arquivos'], correct: 1 },
    { id: 'nm-repo-readme', label: 'O README que convence', description: 'Ordenar o README.', damage: 25, mode: 'choice', skill: 'README', recoveryStage: 'proj-portfolio', question: 'Qual estrutura de README um recrutador entende mais rápido?', options: ['Lista de bibliotecas instaladas e depois o código', 'Problema de negócio, dados usados, abordagem, resultados com números, como rodar e próximos passos', 'Só um link para o notebook', 'A história pessoal de como a Júlia aprendeu Python'], correct: 1 },
  ],
}

export const devourerNightmare: BossDef = {
  ...NIGHTMARE,
  id: 'project-final-nightmare',
  kind: 'quiz',
  name: 'The Endless Devourer',
  epithet: 'Pesadelo do Project Realm',
  theme: 'Métricas de assinatura, vazamento de dados e teste A/B',
  artKey: 'dragon:nightmare:END',
  hints: [],
  description: 'O Devorador renasceu maior. Agora ele come projetos que parecem completos, mas têm métricas erradas e conclusões apressadas.',
  lore: 'Ele aprendeu com a derrota: não ataca mais projetos sem README, e sim projetos com um número errado no slide principal. Só quem confere cada conta e cada hipótese passa por ele.',
  problem: 'A Lumen, uma plataforma de cursos por assinatura, contratou você para um projeto de churn. Leia os números e responda ao Devorador. Não há dicas no Modo Pesadelo.',
  context: {
    text: `**Janeiro/2026**
• Assinantes ativos em 1º de janeiro: 20000
• Cancelamentos em janeiro: 1000
• Novos assinantes em janeiro: 1500
• Preço da assinatura: R$ 50 por mês

**Teste A/B do e-mail de retenção (fevereiro)**
• Controle: 2000 assinantes, 200 cancelaram.
• Tratamento: 2000 assinantes, 150 cancelaram.`,
  },
  objectives: [
    { id: 'nm-devourer-churn', label: 'Churn de janeiro', description: 'Calcular o churn mensal.', damage: 25, mode: 'answer', skill: 'Métricas de assinatura', recoveryStage: 'proj-analysis', question: 'Qual foi o churn de janeiro, em % sobre a base do início do mês? Responda só com o número.', answers: [5], format: 'number' },
    { id: 'nm-devourer-mrr', label: 'MRR no fim do mês', description: 'Calcular a receita recorrente.', damage: 25, mode: 'answer', skill: 'Métricas de assinatura', recoveryStage: 'proj-analysis', question: 'Qual é o MRR no fim de janeiro, em reais? Responda só com o número, sem pontos.', answers: [1025000], format: 'number' },
    { id: 'nm-devourer-leak', label: 'O modelo bom demais', description: 'Encontrar o vazamento de dados.', damage: 25, mode: 'choice', skill: 'Vazamento de dados', recoveryStage: 'proj-data', question: 'Um modelo de previsão de churn acertou 99% no teste. Uma das variáveis é "dias desde o pedido de cancelamento". O que está acontecendo?', options: ['O modelo é excelente e pode ir para produção', 'Vazamento de dados: a variável só existe depois do resultado que queremos prever e precisa sair do modelo', 'Falta normalizar a variável', 'O conjunto de teste é grande demais'], correct: 1 },
    { id: 'nm-devourer-lift', label: 'Efeito do e-mail', description: 'Calcular a redução relativa.', damage: 25, mode: 'answer', skill: 'Teste A/B', recoveryStage: 'proj-analysis', question: 'Em quantos % o e-mail reduziu a taxa de cancelamento do tratamento em relação ao controle (redução relativa)? Responda só com o número.', answers: [25], format: 'number' },
    { id: 'nm-devourer-ab', label: 'Antes de comemorar', description: 'Ler o teste A/B com rigor.', damage: 25, mode: 'choice', skill: 'Teste A/B', recoveryStage: 'proj-analysis', question: 'Antes de recomendar o e-mail para todos, o que você deve confirmar?', options: ['Nada, o tratamento cancelou menos', 'Se a divisão dos grupos foi aleatória, se a diferença é estatisticamente significativa e se o efeito se mantém por mais de um mês', 'Se o e-mail tinha imagens', 'Se o controle recebeu o mesmo e-mail'], correct: 1 },
    { id: 'nm-devourer-story', label: 'O slide principal', description: 'Escolher a mensagem para a diretoria.', damage: 25, mode: 'choice', skill: 'Storytelling', recoveryStage: 'proj-dashboard', question: 'Qual título é o melhor para o slide principal da apresentação?', options: ['Análise de churn - janeiro', 'Gráficos do projeto', 'O e-mail de retenção reduziu o churn em 25% no teste; recomendamos ampliar para toda a base e acompanhar por 3 meses', 'Tabela com todas as métricas calculadas'], correct: 2 },
  ],
}

export const interviewNightmare: BossDef = {
  ...NIGHTMARE,
  id: 'interview-boss-nightmare',
  kind: 'quiz',
  name: 'The Silent Panel',
  epithet: 'Pesadelo do English World',
  theme: 'Entrevista técnica e comportamental em inglês, com números',
  artKey: 'dragon:nightmare:HIRE',
  hints: [],
  description: 'Uma banca inteira em silêncio, que só fala para fazer a próxima pergunta. Sem sorrisos e sem segunda chance.',
  lore: 'The Silent Panel entrevista em inglês e anota cada número errado e cada tempo verbal fora do lugar. Ela não exige sotaque perfeito: exige clareza, precisão e boas perguntas.',
  problem: 'You are in the final round for a Data Analyst role at a global company. The panel asks everything in English. There are no hints in Nightmare Mode.',
  objectives: [
    { id: 'nm-panel-tense', label: 'Present perfect', description: 'Falar da própria experiência.', damage: 25, mode: 'choice', skill: 'Grammar', recoveryStage: 'en-grammar', question: '"How long have you used SQL?" Which answer is correct?', options: ['I use SQL since two years.', 'I have been using SQL for two years.', 'I am using SQL since 2024 years.', 'I used SQL for two years ago.'], correct: 1 },
    { id: 'nm-panel-growth', label: 'Percentage increase', description: 'Calcular em voz alta.', damage: 25, mode: 'answer', skill: 'Numbers', recoveryStage: 'en-interview', question: '"Revenue went from 80 thousand to 100 thousand dollars. What was the percentage increase?" Answer with the number only.', answers: [25], format: 'number' },
    { id: 'nm-panel-points', label: 'Percentage points', description: 'Não confundir pontos com %.', damage: 25, mode: 'answer', skill: 'Numbers', recoveryStage: 'en-reading', question: '"Our conversion rate dropped from 4% to 3%. By how many percentage points did it drop?" Answer with the number only.', answers: [1], format: 'number' },
    { id: 'nm-panel-conflict', label: 'Disagreement', description: 'Contar uma história com STAR.', damage: 25, mode: 'choice', skill: 'Behavioral', recoveryStage: 'en-interview', question: '"Tell me about a time you disagreed with a stakeholder." Which answer is the strongest?', options: ['I never disagree with stakeholders.', 'My manager wanted a report that I thought was useless, so I did not do it.', 'A sales manager wanted to cut a region based on one bad month. I showed 12 months of data and seasonality, we agreed to wait one quarter, and the region recovered 15%.', 'I disagreed, but I don\'t remember what happened.'], correct: 2 },
    { id: 'nm-panel-explain', label: 'Explain it simply', description: 'Explicar algo técnico a um leigo.', damage: 25, mode: 'choice', skill: 'Communication', recoveryStage: 'en-meetings', question: '"Explain a LEFT JOIN to someone from marketing." Which answer works best?', options: ['It is a relational algebra operation on two sets.', 'Imagine your customer list and a list of purchases: a LEFT JOIN keeps every customer, and shows their purchases when they exist, or empty when they bought nothing.', 'It is like an INNER JOIN, but left.', 'You do not need to understand it.'], correct: 1 },
    { id: 'nm-panel-question', label: 'Your question', description: 'Fechar a entrevista bem.', damage: 25, mode: 'choice', skill: 'Interview', recoveryStage: 'en-interview', question: '"Do you have any questions for us?" Which question leaves the best impression?', options: ['How many vacation days do I get?', 'No, I think that\'s all.', 'What would success look like in the first 90 days for this role?', 'When can I get promoted?'], correct: 2 },
  ],
}

export const committeeNightmare: BossDef = {
  ...NIGHTMARE,
  id: 'career-final-nightmare',
  kind: 'quiz',
  name: 'O Conselho das Sombras',
  epithet: 'Pesadelo do Career Realm',
  theme: 'Negociação, remuneração completa e sinais de alerta',
  artKey: 'knight:nightmare:JOB',
  hints: [],
  description: 'Atrás do Comitê havia um conselho escondido. Ele testa se você sabe quanto vale, o que aceitar e o que recusar.',
  lore: 'O Conselho das Sombras já viu boas carreiras começarem com uma oferta mal calculada e um teste técnico abusivo aceito por medo. Ele só abre o portão a quem decide com números e com respeito por si.',
  problem: 'A Bia recebeu uma proposta para Analista de Dados Pleno e está no meio de outro processo. Leia o caso e responda ao Conselho. Não há dicas no Modo Pesadelo.',
  context: {
    text: `**Proposta da empresa Atlas**
• CLT, salário de R$ 6000 por mês, com 13º salário e férias remuneradas com 1/3.
• A empresa deposita 8% de FGTS sobre os 12 salários, o 13º e as férias com 1/3.

**Outro processo, empresa Borealis**
• Pediu um "teste técnico" de 2 semanas que consiste em construir o dashboard real que a empresa vai usar, sem remuneração.`,
  },
  objectives: [
    { id: 'nm-council-annual', label: 'Bruto anual', description: 'Somar a remuneração da CLT.', damage: 25, mode: 'answer', skill: 'Comparar ofertas', recoveryStage: 'car-final', question: 'Qual é o total bruto anual da proposta da Atlas (12 salários, 13º e 1/3 de férias), em reais? Responda só com o número, sem pontos.', answers: [80000], format: 'number' },
    { id: 'nm-council-fgts', label: 'FGTS no ano', description: 'Calcular os depósitos.', damage: 25, mode: 'answer', skill: 'Comparar ofertas', recoveryStage: 'car-final', question: 'Quanto a Atlas deposita de FGTS no ano, em reais? Responda só com o número, sem pontos.', answers: [6400], format: 'number' },
    { id: 'nm-council-negotiate', label: 'Negociar', description: 'Pedir mais com base em dados.', damage: 25, mode: 'choice', skill: 'Negociação', recoveryStage: 'car-final', question: 'A Bia pesquisou e a faixa de mercado para a vaga é de R$ 6500 a R$ 7500. Como ela deve negociar?', options: ['Aceitar na hora com medo de perder a vaga', 'Dizer que tem outra oferta maior, mesmo sem ter', 'Agradecer, mostrar interesse e propor R$ 7000 com base na pesquisa de mercado e no que ela entrega, abrindo espaço para benefícios', 'Pedir R$ 12000 para ver no que dá'], correct: 2 },
    { id: 'nm-council-redflag', label: 'O teste abusivo', description: 'Reconhecer trabalho não pago.', damage: 25, mode: 'choice', skill: 'Teste técnico', recoveryStage: 'car-technical', question: 'Como a Bia deve responder ao teste de 2 semanas da Borealis?', options: ['Fazer tudo, afinal é uma oportunidade', 'Perguntar com educação se há um escopo menor com prazo de poucas horas ou um teste remunerado e, se não houver, recusar com cordialidade', 'Fazer e cobrar depois', 'Não responder mais a empresa'], correct: 1 },
    { id: 'nm-council-bullet', label: 'Linha de currículo', description: 'Mostrar impacto.', damage: 25, mode: 'choice', skill: 'Currículo', recoveryStage: 'car-resume', question: 'Qual linha de currículo mostra melhor o valor da Bia?', options: ['Responsável por relatórios', 'Conhecimento em Python, SQL e Power BI', 'Automatizei o relatório semanal de vendas em Python, eliminando 6 horas de trabalho manual por semana', 'Pessoa proativa e dedicada'], correct: 2 },
    { id: 'nm-council-headline', label: 'Título do LinkedIn', description: 'Ser encontrada por recrutadores.', damage: 25, mode: 'choice', skill: 'LinkedIn', recoveryStage: 'car-linkedin', question: 'Qual título do LinkedIn ajuda mais a Bia a ser encontrada?', options: ['Buscando oportunidades', 'Analista de Dados | SQL, Python e Power BI | Dashboards e automação de relatórios', 'Apaixonada por desafios', 'Estudante eterna'], correct: 1 },
  ],
}
