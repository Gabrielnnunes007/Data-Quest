import type { BossDef } from './types.ts'

/** Bosses of English World. All quiz bosses: a case in English + questions. */

export const lexiconWraith: BossDef = {
  id: 'en-lexicon-wraith',
  kind: 'quiz',
  name: 'The Lexicon Wraith',
  epithet: 'Devorador de Significados',
  theme: 'Vocabulário técnico de dados e falsos cognatos',
  artKey: 'wraith:english:ABC',
  difficulty: 'easy',
  xpReward: 200,
  coinReward: 80,
  description:
    'Um espectro feito de palavras mal traduzidas. Ele sussurra "eventually" e o aventureiro entende "talvez"; diz "actually" e ouvem "atualmente".',
  lore:
    'Contam que o Wraith nasceu de mil reuniões em que ninguém teve coragem de perguntar o que um termo significava. Cada mal-entendido o deixou mais forte.',
  problem: `Você acaba de entrar num time de dados internacional. Sua líder, Laura, postou a mensagem abaixo no canal do time no Slack. O Wraith vai testar se você entendeu exatamente o que ela disse, sem cair nos falsos cognatos.

Leia o texto e responda cada pergunta. Cada resposta correta causa dano ao boss.`,
  context: {
    text: `Laura (Data Lead) — #data-team

Hi team! Quick update on the churn project.

The pipeline broke last night because the upstream API changed its schema, so yesterday's data is missing from the daily_orders table. Eventually we'll backfill it, but for now please don't use that table in any report.

Also, I noticed a few outliers in the order_value column: some orders above $50,000, which is weird for a retail store whose average order is around $80. Can someone look into it?

Our main stakeholder, the CFO, wants the KPI report by Friday. Actually, she asked for one extra metric: retention rate by cohort.

Thanks!`,
  },
  objectives: [
    {
      id: 'en-lexicon-wraith-eventually',
      label: 'Eventually',
      description: 'Entender o falso cognato "eventually".',
      damage: 20,
      skill: 'Falsos cognatos',
      recoveryStage: 'en-vocabulary',
      mode: 'choice',
      question: 'Na frase "Eventually we\'ll backfill it", o que Laura promete?',
      options: [
        'Talvez, se der tempo, os dados sejam recuperados',
        'Os dados já foram recuperados hoje de manhã',
        'Os dados de ontem nunca serão recuperados',
        'Em algum momento (mais tarde) os dados faltantes serão preenchidos retroativamente',
      ],
      correct: 3,
    },
    {
      id: 'en-lexicon-wraith-cause',
      label: 'A causa da falha',
      description: 'Entender o que quebrou o pipeline.',
      damage: 20,
      skill: 'Vocabulário de pipeline',
      recoveryStage: 'en-vocabulary',
      mode: 'choice',
      question: 'Segundo Laura, por que o pipeline quebrou?',
      options: [
        'A fonte de dados anterior ao pipeline (a API) mudou a estrutura dos dados',
        'A tabela daily_orders foi apagada por engano',
        'O CFO pediu uma métrica nova',
        'Os outliers de order_value travaram a carga',
      ],
      correct: 0,
    },
    {
      id: 'en-lexicon-wraith-outlier',
      label: 'O limiar do outlier',
      description: 'Ler no texto o valor que Laura considera anormal.',
      damage: 20,
      skill: 'Outliers',
      recoveryStage: 'en-vocabulary',
      mode: 'answer',
      question: 'Acima de qual valor em dólares Laura viu pedidos que considera outliers? Responda só o número.',
      answers: [50000],
      format: 'number',
    },
    {
      id: 'en-lexicon-wraith-actually',
      label: 'Actually',
      description: 'Entender o falso cognato "actually".',
      damage: 20,
      skill: 'Falsos cognatos',
      recoveryStage: 'en-vocabulary',
      mode: 'choice',
      question: 'Qual é a melhor tradução de "Actually, she asked for one extra metric"?',
      options: [
        'Atualmente, ela pede uma métrica extra',
        'Na verdade, ela pediu uma métrica a mais',
        'Ela pediu, de fato, para tirar uma métrica',
        'Eventualmente ela vai pedir uma métrica extra',
      ],
      correct: 1,
    },
    {
      id: 'en-lexicon-wraith-stakeholder',
      label: 'O stakeholder',
      description: 'Identificar quem é o principal interessado no relatório.',
      damage: 20,
      skill: 'Stakeholders',
      recoveryStage: 'en-vocabulary',
      mode: 'answer',
      question: 'Quem é o principal stakeholder do relatório de KPIs? Escreva a sigla do cargo, como no texto.',
      answers: ['CFO', 'the CFO'],
    },
  ],
  hints: [
    { title: 'Leia duas vezes', body: 'Primeiro leia a mensagem inteira para entender o contexto; depois volte em cada frase citada na pergunta.', cost: 10 },
    { title: 'Os traidores', body: '"Eventually" e "actually" são falsos cognatos clássicos. Nenhum dos dois significa o que parece em português.', cost: 20 },
    { title: 'Upstream', body: '"Upstream" é tudo o que vem antes do seu pipeline (fontes, APIs). "Schema" é a estrutura: nomes e tipos de colunas.', cost: 30 },
    { title: 'Quase lá', body: '"Eventually" = em algum momento, no fim das contas. "Actually" = na verdade. O valor do outlier e o cargo do stakeholder estão escritos literalmente no texto.', cost: 60 },
  ],
}

export const changelogGolem: BossDef = {
  id: 'en-changelog-golem',
  kind: 'quiz',
  name: 'The Changelog Golem',
  epithet: 'Guardião das Notas de Versão',
  theme: 'Leitura de documentação técnica',
  artKey: 'golem:english:v3.0',
  difficulty: 'medium',
  xpReward: 220,
  coinReward: 85,
  description:
    'Um colosso de pedra gravado com notas de versão. Quem atualiza uma biblioteca sem ler o que está escrito nele vê o pipeline desmoronar.',
  lore:
    'O Golem não ataca: ele apenas espera. Mais cedo ou mais tarde, alguém roda "pip install --upgrade" numa sexta-feira à tarde sem ler o changelog.',
  problem: `Seu time usa a biblioteca fictícia tablekit no pipeline de vendas. O servidor roda Python 3.9 e o código tem estas linhas:

    t = read_table('vendas.csv', sep=';')
    t.to_excel('relatorio.xlsx')
    resultado = t.merge(clientes)   # tabelas com ~50 milhões de linhas

Alguém propôs atualizar para a tablekit 3.0.0. Leia as notas de versão e responda o que vai acontecer.`,
  context: {
    code: {
      language: 'text',
      source: `## tablekit 3.0.0 (2026-09-01)

### Breaking changes
- read_table() no longer accepts the "sep" argument. Use "delimiter" instead.
- Python 3.8 and 3.9 are no longer supported. The minimum version is now 3.10.

### Deprecations
- Table.to_excel() is deprecated and will be removed in 4.0.
  Use Table.export(format="xlsx") instead.

### Fixes
- Fixed a bug where dropna() ignored the "subset" argument on empty tables.

### Known issues
- merge() may be up to 2x slower on tables with more than 10 million rows.
  A fix is planned for 3.0.1.`,
    },
  },
  objectives: [
    {
      id: 'en-changelog-golem-install',
      label: 'O servidor',
      description: 'Entender o impacto da versão mínima de Python.',
      damage: 20,
      skill: 'Breaking changes',
      recoveryStage: 'en-reading',
      mode: 'choice',
      question: 'O que acontece se o time tentar usar a tablekit 3.0.0 no servidor atual?',
      options: [
        'Funciona, mas com um aviso de deprecation',
        'Funciona normalmente, porque só o 3.8 deixou de ser suportado',
        'Não é suportado: é preciso atualizar o Python para 3.10 ou mais antes',
        'Funciona até a versão 4.0',
      ],
      correct: 2,
    },
    {
      id: 'en-changelog-golem-sep',
      label: 'O argumento removido',
      description: 'Encontrar o substituto do argumento removido.',
      damage: 20,
      skill: 'Leitura de changelog',
      recoveryStage: 'en-reading',
      mode: 'answer',
      question: 'Qual argumento deve substituir sep na chamada de read_table? Escreva só o nome.',
      answers: ['delimiter', 'delimiter='],
    },
    {
      id: 'en-changelog-golem-deprecated',
      label: 'O método obsoleto',
      description: 'Entender a diferença entre deprecated e removed.',
      damage: 20,
      skill: 'Deprecations',
      recoveryStage: 'en-reading',
      mode: 'choice',
      question: 'E a linha t.to_excel(\'relatorio.xlsx\') na versão 3.0.0?',
      options: [
        'Ainda funciona, mas deve ser migrada para export(format="xlsx") antes da 4.0',
        'Quebra imediatamente na 3.0.0',
        'Foi corrigida e agora é mais rápida',
        'Precisa do argumento subset para funcionar',
      ],
      correct: 0,
    },
    {
      id: 'en-changelog-golem-merge',
      label: 'O problema conhecido',
      description: 'Avaliar o risco do known issue no caso do time.',
      damage: 20,
      skill: 'Known issues',
      recoveryStage: 'en-reading',
      mode: 'choice',
      question: 'O known issue do merge() afeta o pipeline do time?',
      options: [
        'Não, porque ele só afeta tabelas vazias',
        'Não, porque já foi corrigido na 3.0.0',
        'Só se o time usar Python 3.8',
        'Sim: as tabelas têm mais de 10 milhões de linhas, então o merge pode ficar até 2x mais lento',
      ],
      correct: 3,
    },
    {
      id: 'en-changelog-golem-fix',
      label: 'A correção planejada',
      description: 'Ler a versão em que a lentidão será corrigida.',
      damage: 20,
      skill: 'Leitura de changelog',
      recoveryStage: 'en-reading',
      mode: 'answer',
      question: 'Em qual versão a correção da lentidão do merge está planejada?',
      answers: ['3.0.1', 'v3.0.1', 'tablekit 3.0.1'],
    },
  ],
  hints: [
    { title: 'Seções', body: 'Changelogs separam o que quebra (Breaking changes), o que vai sair no futuro (Deprecations), o que foi consertado (Fixes) e o que ainda está errado (Known issues).', cost: 10 },
    { title: 'Compare com o caso', body: 'Para cada linha do código do time, procure a seção do changelog que fala daquela função. Não esqueça a versão do Python do servidor.', cost: 20 },
    { title: 'Deprecated não é removed', body: 'Algo deprecated ainda existe e funciona, mas tem data para sumir. Removed (ou "no longer accepts") quebra agora.', cost: 30 },
    { title: 'Quase lá', body: 'O servidor tem 3.9, que saiu da lista de suportados. sep foi trocado por outro nome escrito na mesma linha. 50 milhões é mais que 10 milhões. A correção vem num patch logo depois da 3.0.0.', cost: 60 },
  ],
}

export const inboxSerpent: BossDef = {
  id: 'en-inbox-serpent',
  kind: 'quiz',
  name: 'The Inbox Serpent',
  epithet: 'A Caixa de Entrada Sem Fim',
  theme: 'E-mails de trabalho, prazos e tom',
  artKey: 'serpent:english:@',
  difficulty: 'medium',
  xpReward: 240,
  coinReward: 90,
  description:
    'Uma serpente que se enrola em threads intermináveis. Cada resposta mal escrita gera mais três e-mails, e ela cresce mais um anel.',
  lore:
    'A Serpente se alimenta de "reply all" desnecessários, prazos mal lidos e respostas defensivas. Só um e-mail claro, educado e no prazo a faz recuar.',
  problem: `Você é Lucas, analista de dados. Na segunda de manhã chega o e-mail abaixo do Head of Sales. Ele está irritado e com pressa.

Entenda o pedido, o prazo e quem precisa entrar na conversa, e escolha a melhor forma de responder.`,
  context: {
    text: `From: Mark Turner (Head of Sales)
To: Lucas Silva
Subject: Weekly report vs CRM - numbers don't match

Hi Lucas,

The numbers in the weekly report don't match the CRM. The report says we closed 412 deals in August, but the CRM shows 398.

I'm presenting to the board next Monday at 10 a.m., so I need this sorted out by Friday noon at the latest. Can you look into it and get back to me?

Also, please loop in Priya from Finance, since she owns the revenue figures.

Thanks,
Mark`,
  },
  objectives: [
    {
      id: 'en-inbox-serpent-gap',
      label: 'A diferença',
      description: 'Calcular a divergência citada no e-mail.',
      damage: 20,
      skill: 'Leitura de e-mail',
      recoveryStage: 'en-emails',
      mode: 'answer',
      question: 'Quantos negócios (deals) de diferença existem entre o relatório e o CRM?',
      answers: [14],
      format: 'number',
    },
    {
      id: 'en-inbox-serpent-deadline',
      label: 'O prazo real',
      description: 'Identificar até quando Lucas precisa entregar.',
      damage: 20,
      skill: 'Prazos',
      recoveryStage: 'en-emails',
      mode: 'choice',
      question: 'Até quando, no máximo, Lucas precisa resolver o problema?',
      options: [
        'Segunda-feira às 10h',
        'Sexta-feira ao meio-dia',
        'Sexta-feira no fim do dia',
        'Até o fim de agosto',
      ],
      correct: 1,
    },
    {
      id: 'en-inbox-serpent-loop',
      label: 'Loop in',
      description: 'Entender a expressão "loop in".',
      damage: 20,
      skill: 'Expressões de e-mail',
      recoveryStage: 'en-emails',
      mode: 'choice',
      question: 'O que Mark pede com "please loop in Priya from Finance"?',
      options: [
        'Que Lucas deixe Priya fora da conversa',
        'Que Lucas peça a Priya para refazer o relatório',
        'Que Lucas inclua Priya na conversa (por exemplo, em cópia no e-mail)',
        'Que Lucas marque uma reunião recorrente com Priya',
      ],
      correct: 2,
    },
    {
      id: 'en-inbox-serpent-reply',
      label: 'A resposta',
      description: 'Escolher a primeira resposta com o melhor tom.',
      damage: 20,
      skill: 'Tom profissional',
      recoveryStage: 'en-emails',
      mode: 'choice',
      question: 'Qual é a melhor primeira resposta de Lucas?',
      options: [
        'np, will check lol',
        'Hi Mark, the report is correct. The CRM is probably wrong, as usual.',
        'Hi Mark, I will fix everything in five minutes, don\'t worry!!!',
        'Hi Mark, thanks for flagging this. I\'m looking into the discrepancy now and will get back to you by Thursday EOD with an explanation. I\'ve cc\'d Priya. Best, Lucas',
      ],
      correct: 3,
    },
    {
      id: 'en-inbox-serpent-owner',
      label: 'O dono dos números',
      description: 'Identificar quem é responsável pelos números de receita.',
      damage: 20,
      skill: 'Leitura de e-mail',
      recoveryStage: 'en-emails',
      mode: 'answer',
      question: 'Quem é o "owner" dos números de receita? Escreva o primeiro nome.',
      answers: ['Priya'],
    },
  ],
  hints: [
    { title: 'Os números', body: 'O e-mail cita dois totais de deals. A divergência é a diferença entre eles.', cost: 10 },
    { title: 'Prazo x evento', body: 'A apresentação ao board é uma data; o prazo que Mark dá a Lucas é outra. "At the latest" marca o limite.', cost: 20 },
    { title: 'Tom', body: 'Uma boa resposta agradece, confirma que você está investigando, dá um prazo realista antes do limite e não culpa ninguém.', cost: 30 },
    { title: 'Quase lá', body: 'Subtraia 398 de 412. O limite é "Friday noon". "Loop in" = colocar alguém na conversa. O owner é a pessoa de Finance citada no último parágrafo.', cost: 60 },
  ],
}

export const boardroomMask: BossDef = {
  id: 'en-boardroom-mask',
  kind: 'quiz',
  name: 'The Boardroom Mask',
  epithet: 'O Rosto Impassível do Conselho',
  theme: 'Apresentar resultados e descrever tendências',
  artKey: 'mask:english:KPI',
  difficulty: 'medium',
  xpReward: 260,
  coinReward: 95,
  description:
    'Uma máscara sem expressão que preside o conselho. Ela não reage a slides bonitos: só a frases precisas sobre o que os números mostram.',
  lore:
    'Dizem que por trás da Máscara há um diretor que já ouviu "the numbers went up a lot" vezes demais. Agora ele exige percentuais, pontos percentuais e verbos certos.',
  problem: `Você vai apresentar os resultados do ano ao board de uma startup de assinaturas. A tabela abaixo está no seu slide principal.

Responda as perguntas da Máscara usando o vocabulário certo para tendências e comparações. Percentuais podem ser digitados com ou sem o símbolo %.`,
  context: {
    table: {
      caption: 'Annual results by quarter',
      columns: ['Quarter', 'Revenue ($k)', 'Active users', 'Churn rate'],
      rows: [
        ['Q1', 800, 10000, '5.0%'],
        ['Q2', 920, 11500, '4.0%'],
        ['Q3', 900, 12400, '4.5%'],
        ['Q4', 1150, 13000, '3.5%'],
      ],
    },
  },
  objectives: [
    {
      id: 'en-boardroom-mask-revenue',
      label: 'A frase da receita',
      description: 'Descrever corretamente a tendência da receita.',
      damage: 20,
      skill: 'Descrever tendências',
      recoveryStage: 'en-meetings',
      mode: 'choice',
      question: 'Qual frase descreve corretamente a receita ao longo do ano?',
      options: [
        'Revenue grew in Q2, dipped slightly in Q3 and peaked in Q4.',
        'Revenue increased steadily every quarter.',
        'Revenue peaked in Q2 and then declined.',
        'Revenue remained flat throughout the year.',
      ],
      correct: 0,
    },
    {
      id: 'en-boardroom-mask-churn-peak',
      label: 'O pico do churn',
      description: 'Identificar o trimestre de maior churn.',
      damage: 20,
      skill: 'Peak',
      recoveryStage: 'en-meetings',
      mode: 'answer',
      question: 'In which quarter did the churn rate peak? Responda como na tabela.',
      answers: ['Q1', 'first quarter', 'the first quarter'],
    },
    {
      id: 'en-boardroom-mask-growth',
      label: 'Crescimento anual',
      description: 'Calcular a variação percentual da receita de Q1 para Q4.',
      damage: 20,
      skill: 'Variação percentual',
      recoveryStage: 'en-meetings',
      mode: 'answer',
      question: 'By what percentage did revenue increase from Q1 to Q4? Responda só o número (ex.: 12.5).',
      answers: [43.75],
      format: 'number',
    },
    {
      id: 'en-boardroom-mask-pp',
      label: 'Pontos percentuais',
      description: 'Descrever a variação do churn de Q2 para Q3.',
      damage: 20,
      skill: 'Percent x percentage points',
      recoveryStage: 'en-meetings',
      mode: 'choice',
      question: 'Qual frase descreve corretamente o churn de Q2 para Q3?',
      options: [
        'Churn fell by 0.5 percentage points.',
        'Churn rose by 0.5%.',
        'Churn rose by 0.5 percentage points.',
        'Churn rose by 12.5 percentage points.',
      ],
      correct: 2,
    },
    {
      id: 'en-boardroom-mask-walk',
      label: 'Walk us through',
      description: 'Entender o pedido de um membro do board.',
      damage: 20,
      skill: 'Phrasal verbs de reunião',
      recoveryStage: 'en-meetings',
      mode: 'choice',
      question: 'Um membro do board diz: "Can you walk us through the Q3 dip?". O que ele quer?',
      options: [
        'Que você pule o assunto do Q3',
        'Que você explique, passo a passo, o que causou a pequena queda no Q3',
        'Que você caminhe até o slide do Q4',
        'Que você mande o arquivo do Q3 por e-mail depois',
      ],
      correct: 1,
    },
  ],
  hints: [
    { title: 'Olhe a linha inteira', body: 'Antes de escolher a frase, acompanhe a coluna de receita trimestre a trimestre: sobe, desce ou fica igual?', cost: 10 },
    { title: 'Peak', body: '"Peak" é o ponto mais alto da série. Para churn, o pico é o maior percentual da coluna.', cost: 20 },
    { title: 'Percent x points', body: 'Variação percentual = (novo - antigo) / antigo x 100. Diferença entre duas taxas em % se diz em percentage points.', cost: 30 },
    { title: 'Quase lá', body: 'Receita: (1150 - 800) / 800. Churn de 4.0% para 4.5% é uma subida de meio ponto percentual. "Walk through" = explicar passo a passo.', cost: 60 },
  ],
}

export const syntaxAutomaton: BossDef = {
  id: 'en-syntax-automaton',
  kind: 'quiz',
  name: 'The Syntax Automaton',
  epithet: 'A Máquina que Corrige',
  theme: 'Gramática de relatórios',
  artKey: 'automaton:english:Aa',
  difficulty: 'medium',
  xpReward: 270,
  coinReward: 100,
  description:
    'Um autômato de engrenagens que lê cada relatório com uma lupa. Para cada erro de gramática, uma engrenagem gira e o texto inteiro perde credibilidade.',
  lore:
    'Foi construído por um editor que cansou de ver "since six months" em relatórios trimestrais. Ele não descansa até cada verbo estar no tempo certo.',
  problem: `Antes de enviar o relatório mensal para a matriz em Londres, você pediu a um colega para revisar o rascunho. Ele marcou cinco frases com erro.

Corrija cada uma. Nas perguntas abertas, escreva só a palavra ou forma verbal corrigida.`,
  context: {
    text: `DRAFT - Monthly churn report

(1) Last month, the churn rate has decreased from 6% to 4.8%.
(2) The decrease was mainly drove by the new onboarding flow, which launched on March 3.
(3) We have been tracking this metric since six months.
(4) If the trend continues, we reach our annual target in October.
(5) Less customers contacted support in April than in March.`,
  },
  objectives: [
    {
      id: 'en-syntax-automaton-past',
      label: 'Frase 1',
      description: 'Tempo verbal com marcador de passado.',
      damage: 20,
      skill: 'Past simple x present perfect',
      recoveryStage: 'en-grammar',
      mode: 'answer',
      question: 'Frase (1): qual a forma verbal correta para substituir "has decreased"?',
      answers: ['decreased'],
    },
    {
      id: 'en-syntax-automaton-participle',
      label: 'Frase 2',
      description: 'Particípio na voz passiva.',
      damage: 20,
      skill: 'Voz passiva',
      recoveryStage: 'en-grammar',
      mode: 'answer',
      question: 'Frase (2): qual palavra deve substituir "drove"?',
      answers: ['driven'],
    },
    {
      id: 'en-syntax-automaton-for',
      label: 'Frase 3',
      description: 'Since x for.',
      damage: 20,
      skill: 'Preposições de tempo',
      recoveryStage: 'en-grammar',
      mode: 'choice',
      question: 'Frase (3): qual é a versão correta?',
      options: [
        'We are tracking this metric since six months.',
        'We have been tracking this metric during six months ago.',
        'We tracked this metric since six months.',
        'We have been tracking this metric for six months.',
      ],
      correct: 3,
    },
    {
      id: 'en-syntax-automaton-conditional',
      label: 'Frase 4',
      description: 'Primeira condicional.',
      damage: 20,
      skill: 'Condicionais',
      recoveryStage: 'en-grammar',
      mode: 'choice',
      question: 'Frase (4): qual é a versão correta?',
      options: [
        'If the trend continues, we will reach our annual target in October.',
        'If the trend will continue, we reach our annual target in October.',
        'If the trend continued, we will reach our annual target in October.',
        'If the trend continues, we would have reached our annual target in October.',
      ],
      correct: 0,
    },
    {
      id: 'en-syntax-automaton-fewer',
      label: 'Frase 5',
      description: 'Less x fewer.',
      damage: 20,
      skill: 'Contáveis e incontáveis',
      recoveryStage: 'en-grammar',
      mode: 'answer',
      question: 'Frase (5): qual palavra deve substituir "Less"?',
      answers: ['fewer'],
    },
  ],
  hints: [
    { title: 'Marcadores', body: 'Procure palavras que "travam" o tempo verbal: last month, since, for, if.', cost: 10 },
    { title: 'Tempo fechado', body: 'Com um período terminado no passado (last month, yesterday, in 2024), o inglês usa past simple, não present perfect.', cost: 20 },
    { title: 'Passiva e condicional', body: 'Voz passiva = be + particípio (drive, drove, ...). Primeira condicional = if + presente, will + verbo.', cost: 30 },
    { title: 'Quase lá', body: 'Since vem com um ponto no tempo (since March); duração usa outra preposição. Customers é contável: less serve para incontáveis, e para contáveis usa-se a outra palavra.', cost: 60 },
  ],
}

export const behavioralWitch: BossDef = {
  id: 'en-behavioral-witch',
  kind: 'quiz',
  name: 'The Behavioral Witch',
  epithet: 'A Feiticeira das Perguntas Comportamentais',
  theme: 'Entrevista em inglês e método STAR',
  artKey: 'witch:english:STAR',
  difficulty: 'medium',
  xpReward: 280,
  coinReward: 110,
  description:
    'Uma feiticeira que lê histórias como quem lê cartas de tarô. Ela sabe quando uma resposta não tem resultado, quando o candidato diz "we" demais e quando ele está enrolando.',
  lore:
    'Seu feitiço favorito é "Tell me about a time when...". Candidatos sem uma história estruturada ficam presos no próprio silêncio.',
  problem: `Você está treinando para uma entrevista e gravou sua resposta para a pergunta comportamental "Tell me about a time you dealt with a difficult stakeholder." A transcrição está abaixo.

A Feiticeira vai analisar a estrutura da sua história e testar como você lida com as perguntas seguintes.`,
  context: {
    text: `Candidate:
"Last year, I was the only analyst supporting the marketing team at an e-commerce company. The marketing director wanted a new campaign dashboard in one week, but the data from our two ad platforms didn't match, and she was frustrated with the delays.

First, I scheduled a 15-minute call to understand which decisions the dashboard would support. Then I proposed delivering a first version with only the platform we trusted, and I documented the discrepancy so everyone knew the limitation. I also set up a weekly check-in with her.

We delivered the first version in five days. After I reconciled the two sources, the second version reduced manual reporting by 6 hours per week, and the director started using the dashboard in her Monday meetings."`,
  },
  objectives: [
    {
      id: 'en-behavioral-witch-task',
      label: 'Situation x Task',
      description: 'Identificar a tarefa/desafio da história.',
      damage: 20,
      skill: 'Método STAR',
      recoveryStage: 'en-interview',
      mode: 'choice',
      question: 'Qual trecho corresponde melhor ao T (Task) do STAR?',
      options: [
        '"Last year, I was the only analyst supporting the marketing team"',
        '"First, I scheduled a 15-minute call"',
        '"The marketing director wanted a new campaign dashboard in one week, but the data from our two ad platforms didn\'t match"',
        '"the second version reduced manual reporting by 6 hours per week"',
      ],
      correct: 2,
    },
    {
      id: 'en-behavioral-witch-days',
      label: 'Primeira entrega',
      description: 'Ler um dado do Result.',
      damage: 20,
      skill: 'Listening por transcrição',
      recoveryStage: 'en-interview',
      mode: 'answer',
      question: 'Em quantos dias a primeira versão foi entregue? Responda só o número.',
      answers: [5],
      format: 'number',
    },
    {
      id: 'en-behavioral-witch-hours',
      label: 'O impacto',
      description: 'Ler a métrica de impacto.',
      damage: 20,
      skill: 'Resultados quantificados',
      recoveryStage: 'en-interview',
      mode: 'answer',
      question: 'Quantas horas de trabalho manual por semana a segunda versão economizou?',
      answers: [6],
      format: 'number',
    },
    {
      id: 'en-behavioral-witch-differently',
      label: 'O que faria diferente',
      description: 'Responder bem a um follow-up comportamental.',
      damage: 20,
      skill: 'Perguntas comportamentais',
      recoveryStage: 'en-interview',
      mode: 'choice',
      question: 'A entrevistadora pergunta: "What would you do differently?". Qual é a melhor resposta?',
      options: [
        '"Nothing, honestly. It went perfectly."',
        '"I would have talked to the director in the first week instead of waiting until she was frustrated. Now I set expectations about data limitations at the start of every project."',
        '"I would have refused the project, because one week was not enough."',
        '"I don\'t know, maybe I would use another tool."',
      ],
      correct: 1,
    },
    {
      id: 'en-behavioral-witch-weakness',
      label: 'A fraqueza',
      description: 'Responder a "What is your biggest weakness?".',
      damage: 20,
      skill: 'Perguntas comportamentais',
      recoveryStage: 'en-interview',
      mode: 'choice',
      question: 'Em seguida vem: "What is your biggest weakness?". Qual resposta funciona melhor?',
      options: [
        '"I\'m a perfectionist and I work too hard."',
        '"I don\'t really have weaknesses."',
        '"I hate working with other people, so I prefer to be alone."',
        '"Public speaking used to make me nervous, so I started presenting our weekly metrics to the team. After a few months, I feel much more comfortable, and I keep practicing."',
      ],
      correct: 3,
    },
  ],
  hints: [
    { title: 'STAR', body: 'Situation = contexto; Task = o desafio ou objetivo; Action = o que VOCÊ fez; Result = o que mudou, de preferência com números.', cost: 10 },
    { title: 'Números', body: 'Os números do Result estão no último parágrafo da transcrição.', cost: 20 },
    { title: 'Follow-ups', body: 'Entrevistadores querem ver autocrítica com aprendizado concreto, não perfeição nem desculpas.', cost: 30 },
    { title: 'Quase lá', body: 'A Task é o trecho que diz o que precisava ser entregue e qual era o problema. Para fraqueza: uma fraqueza real + o que você faz para melhorar + evidência de progresso.', cost: 60 },
  ],
}

export const interviewBoss: BossDef = {
  id: 'interview-boss',
  kind: 'quiz',
  name: 'The Hiring Dragon',
  epithet: 'Senhor da Última Entrevista',
  theme: 'Entrevista completa em inglês para Data Analyst',
  artKey: 'dragon:final:HIRE',
  difficulty: 'hard',
  xpReward: 500,
  coinReward: 200,
  description:
    'O dragão que guarda a última porta do English World. Ele conduz a entrevista inteira em inglês: apresentação, requisitos, raciocínio com números, histórias e perguntas finais.',
  lore:
    'Do alto da torre, o Dragão já entrevistou milhares de analistas. Ele não procura inglês perfeito: procura clareza, honestidade e números certos. Quem passa por ele recebe a oferta.',
  problem: `Esta é a entrevista final para a vaga abaixo, com uma empresa americana. A entrevistadora é Rachel, Analytics Manager. Leia a descrição da vaga e responda cada momento da entrevista.

Você tem 2 anos de experiência com SQL e Power BI, usa Python em análises e nunca trabalhou com dbt.`,
  context: {
    text: `JOB POSTING - Data Analyst (Mid-level) - Remote (LATAM)

About the role: You will partner with Product and Marketing to turn data into decisions.

Requirements:
- 2+ years of experience with SQL
- Experience with Python or R
- Power BI or Tableau
- Advanced English for daily communication with US stakeholders

Nice to have:
- dbt
- A/B testing

INTERVIEW (excerpts)

Rachel: "Let's start. Tell me about yourself."
Rachel: "I see dbt in our posting. Have you used it?"
Rachel: "Quick one: our weekly active users went from 40,000 to 34,000 last month. What's the percentage decrease?"
Rachel: "Tell me about a time your analysis was wrong."
Rachel: "We'd like someone to start soon. How much notice do you need to give your current employer?"`,
  },
  objectives: [
    {
      id: 'interview-boss-intro',
      label: 'Tell me about yourself',
      description: 'Abrir a entrevista com um pitch relevante.',
      damage: 20,
      skill: 'Pitch pessoal',
      recoveryStage: 'en-interview',
      mode: 'choice',
      question: 'Qual é a melhor abertura para "Tell me about yourself"?',
      options: [
        '"I was born in Recife, I have two brothers and I love football. I studied engineering, then..."',
        '"Well, it\'s all on my resume, so you can read it there."',
        '"I\'m a data analyst with two years of experience in SQL and Power BI. In my current role, I built the sales dashboards used by 40 managers and cut reporting time by half. Now I\'m looking to work closer to Product, which is why this role caught my attention."',
        '"I need a remote job and your company pays in dollars."',
      ],
      correct: 2,
    },
    {
      id: 'interview-boss-dbt',
      label: 'O requisito que falta',
      description: 'Responder com honestidade sobre um "nice to have" que você não tem.',
      damage: 20,
      skill: 'Perguntas técnicas leves',
      recoveryStage: 'en-final',
      mode: 'choice',
      question: 'Como responder à pergunta sobre dbt?',
      options: [
        '"Not in production yet. But I write modular SQL with CTEs and version it in Git, which is the core idea of dbt, and I\'ve started the dbt Fundamentals course to get up to speed."',
        '"Yes, I\'m an expert in dbt." (mesmo sem nunca ter usado)',
        '"No." (e esperar a próxima pergunta)',
        '"dbt is not important, Power BI is enough for everything."',
      ],
      correct: 0,
    },
    {
      id: 'interview-boss-math',
      label: 'O cálculo ao vivo',
      description: 'Calcular a queda percentual de usuários ativos.',
      damage: 20,
      skill: 'Variação percentual',
      recoveryStage: 'en-meetings',
      mode: 'answer',
      question: 'Qual é a queda percentual de weekly active users? Responda só o número.',
      answers: [15],
      format: 'number',
    },
    {
      id: 'interview-boss-wrong',
      label: 'A análise errada',
      description: 'Contar uma história STAR sobre um erro próprio.',
      damage: 20,
      skill: 'Método STAR',
      recoveryStage: 'en-interview',
      mode: 'choice',
      question: 'Qual resposta funciona melhor para "Tell me about a time your analysis was wrong"?',
      options: [
        '"My analyses are never wrong, I always double-check."',
        '"Once the data team gave me wrong data, so it was their fault, not mine."',
        '"I don\'t remember any specific case."',
        '"Last year I reported a 20% increase in conversion, but I had double-counted returning users. I told my manager the same day, sent a corrected number, and added a duplicate check to my queries. Since then, every report I send has a validation step."',
      ],
      correct: 3,
    },
    {
      id: 'interview-boss-notice',
      label: 'Notice period',
      description: 'Conhecer o termo usado para o aviso prévio.',
      damage: 20,
      skill: 'Vocabulário de entrevista',
      recoveryStage: 'en-interview',
      mode: 'answer',
      question: 'Para responder, você diz: "My notice ______ is 30 days." Qual palavra completa a frase?',
      answers: ['period'],
    },
  ],
  hints: [
    { title: 'O que o Dragão quer', body: 'Em cada resposta: relevância para a vaga, honestidade e evidência concreta (números, ações).', cost: 10 },
    { title: 'Pitch', body: 'Um bom "tell me about yourself" segue presente, passado e futuro: quem você é hoje, uma conquista com número e por que essa vaga.', cost: 20 },
    { title: 'Requisito que falta', body: 'Nunca minta. Mostre o que você já faz de parecido e qual é seu plano para aprender. Para o cálculo: (novo - antigo) / antigo.', cost: 30 },
    { title: 'Quase lá', body: 'A queda é de 6.000 sobre 40.000. Na história de erro, a melhor resposta assume a culpa, corrige rápido e cria um processo. "Aviso prévio" em inglês é notice ___ (a palavra também significa "período").', cost: 60 },
  ],
}
