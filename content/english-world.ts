import type { CampaignDef, ExamQuestionDef, StageDef } from './types.ts'
import {
  behavioralWitch, boardroomMask, changelogGolem, inboxSerpent, interviewBoss, lexiconWraith, syntaxAutomaton,
} from './bosses-english.ts'

function exam(stage: string, items: Omit<ExamQuestionDef, 'id'>[]): ExamQuestionDef[] {
  return items.map((it, i) => ({ ...it, id: `${stage}-q${i + 1}` }))
}

const vocabulary: StageDef = {
  id: 'en-vocabulary',
  name: 'Vocabulary',
  subtitle: 'O Léxico dos Dados',
  description: 'Domine o vocabulário que aparece todo dia num time de dados (dataset, query, outlier, pipeline, stakeholder, KPI, insight) e desarme os falsos cognatos.',
  narrative: 'Nos portões do English World, cada palavra é uma chave. Algumas abrem portas; outras, os falsos amigos, parecem familiares e levam direto para a armadilha.',
  artKey: 'book',
  published: true,
  xpReward: 80,
  coinReward: 30,
  examPassScore: 4,
  boss: lexiconWraith,
  missions: [
    {
      id: 'en-vocabulary-m1',
      title: 'Palavras de Poder',
      briefing: 'O primeiro dia no time internacional. Todo mundo fala rápido e usa termos técnicos sem explicar. Aprenda os essenciais.',
      difficulty: 'easy',
      exercises: [
        {
          id: 'en-vocabulary-m1-e1', kind: 'choice',
          prompt: 'O que significa "outlier" na frase abaixo?',
          context: { text: '"The query returned three outliers in the revenue column, so I excluded them from the average."' },
          options: [
            'A row with a missing value (NULL)',
            'A duplicated record that appears twice in the table',
            'A value that is far away from the rest of the data',
            'A column that was renamed in the last release',
          ],
          correct: 2,
          explanation: 'Outlier é um valor muito distante dos demais (atípico). Ele pode distorcer médias, por isso costuma ser investigado ou tratado à parte.',
        },
        {
          id: 'en-vocabulary-m1-e2', kind: 'answer',
          prompt: 'Complete a frase com UMA palavra em inglês: a pessoa ou área interessada no resultado de um projeto.',
          context: { text: '"The marketing director is a key ________: she will use the dashboard to decide next quarter\'s budget."' },
          answers: ['stakeholder', 'stakeholders'],
          explanation: 'Stakeholder é qualquer pessoa ou grupo com interesse no resultado do trabalho: quem pede, quem usa ou quem é afetado pela análise.',
        },
      ],
    },
    {
      id: 'en-vocabulary-m2',
      title: 'Os Falsos Amigos',
      briefing: 'Palavras que parecem português, mas significam outra coisa. Um analista que confunde "actually" com "atualmente" muda o sentido de um relatório inteiro.',
      difficulty: 'easy',
      exercises: [
        {
          id: 'en-vocabulary-m2-e1', kind: 'choice',
          prompt: 'Qual é a tradução correta da mensagem abaixo, enviada por um colega no Slack?',
          context: { text: '"Actually, the numbers went down in March. I\'ll eventually update the slide."' },
          options: [
            'Atualmente, os números caíram em março. Eventualmente (talvez) vou atualizar o slide.',
            'Atualmente, os números caíram em março. Vou atualizar o slide agora.',
            'Na verdade, os números subiram em março. Vou atualizar o slide de vez em quando.',
            'Na verdade, os números caíram em março. Em algum momento vou atualizar o slide.',
          ],
          correct: 3,
          explanation: '"Actually" = na verdade (atualmente é "currently"). "Eventually" = em algum momento, por fim (eventualmente/talvez é "possibly" ou "occasionally").',
        },
        {
          id: 'en-vocabulary-m2-e2', kind: 'answer',
          prompt: 'Traduza a palavra "Atualmente" na frase abaixo com UMA palavra em inglês (cuidado com o falso cognato).',
          context: { text: '"Atualmente, usamos o BigQuery como data warehouse."' },
          answers: ['currently', 'nowadays', 'presently'],
          explanation: '"Atualmente" no sentido de "hoje em dia" é currently (ou nowadays/presently). "Actually" significa "na verdade".',
        },
      ],
    },
    {
      id: 'en-vocabulary-m3',
      title: 'O Glossário do Pipeline',
      briefing: 'A documentação interna do time usa termos que não aparecem no dicionário escolar. Decifre-os antes de mexer em qualquer tabela.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'en-vocabulary-m3-e1', kind: 'choice',
          prompt: 'O que a nota abaixo, da documentação do data warehouse, quer dizer?',
          context: { text: '"The legacy_sales table is deprecated and will be dropped next quarter. Please migrate your queries to fct_sales."' },
          options: [
            'A tabela legacy_sales ainda existe, mas está obsoleta e será apagada no próximo trimestre',
            'A tabela legacy_sales foi depreciada contabilmente e perdeu valor',
            'A tabela legacy_sales já foi apagada e as consultas vão falhar hoje',
            'A tabela legacy_sales vai ser renomeada para fct_sales automaticamente',
          ],
          correct: 0,
          explanation: 'Deprecated = descontinuado: ainda funciona, mas não deve mais ser usado e tem data para sair. "Dropped" aqui é o DROP TABLE do SQL: a tabela será apagada.',
        },
        {
          id: 'en-vocabulary-m3-e2', kind: 'answer',
          prompt: 'Qual VERBO do texto significa "cancelar a assinatura / deixar de ser cliente"? Escreva como aparece no texto.',
          context: { text: '"The main insight from the analysis is that customers who use the mobile app churn 30% less than web-only customers. This KPI should be on the executive dashboard."' },
          answers: ['churn'],
          explanation: 'Churn (verbo ou substantivo) é a perda de clientes. Insight é a conclusão útil da análise; KPI é o indicador-chave acompanhado pela gestão.',
        },
      ],
    },
  ],
  exam: exam('en-vocabulary', [
    { prompt: 'Seu gestor escreve: "I pretend to finish the report today". O que ele (provavelmente por engano) quis dizer, e qual seria o verbo correto?', options: ['Ele finge que vai terminar; o correto seria "fake"', 'Ele pretende terminar; o correto seria "intend" ou "plan"', 'Ele já terminou; o correto seria "finished"', 'Ele não vai terminar; o correto seria "pretend not"'], correct: 1, skill: 'Falsos cognatos', explanation: '"Pretend" significa fingir. "Pretender" em português é intend / plan to / be going to.' },
    { prompt: 'Qual é a diferença entre "dataset" e "database"?', options: ['São sinônimos exatos', 'Dataset é um software; database é um arquivo CSV', 'Dataset é um conjunto de dados para uma análise; database é o sistema que armazena e organiza dados', 'Database é sempre menor que um dataset'], correct: 2, skill: 'Vocabulário técnico', explanation: 'Database é o sistema (Postgres, BigQuery...). Dataset é um conjunto de dados específico, que pode vir de um banco, de um CSV ou de uma API.' },
    { prompt: 'Num PR de Python, alguém comenta: "Which library did you use for this?". O que é "library" aqui?', options: ['Livraria', 'Biblioteca de código (pacote como pandas)', 'Pasta de documentos', 'Licença de software'], correct: 1, skill: 'Falsos cognatos', explanation: 'Library = biblioteca (de código, neste caso). Livraria em inglês é bookstore.' },
    { prompt: '"We need a baseline before launching the A/B test." O que é baseline?', options: ['O valor de referência atual, para comparar com o depois', 'A linha de código principal do projeto', 'O prazo final do teste', 'O grupo de clientes que recebeu a novidade'], correct: 0, skill: 'Vocabulário técnico', explanation: 'Baseline é o ponto de partida/referência: sem ele não dá para medir o efeito de uma mudança.' },
    { prompt: 'Qual frase usa "data" de forma correta e natural no inglês de trabalho?', options: ['"I received many datas from the client."', '"The datas is ready."', '"I need a data about sales."', '"The data is ready for review."'], correct: 3, skill: 'Uso de "data"', explanation: '"Data" não tem plural com -s. No inglês de negócios é tratado como incontável ("the data is"); "a piece of data" ou "a data point" para um item.' },
  ]),
}

const reading: StageDef = {
  id: 'en-reading',
  name: 'Reading',
  subtitle: 'A Biblioteca dos Manuais',
  description: 'Leia documentação, READMEs, mensagens de erro e respostas do Stack Overflow em inglês e extraia exatamente a informação de que você precisa.',
  narrative: 'Na Biblioteca dos Manuais, todo conhecimento está escrito, mas em outra língua. Quem aprende a ler a documentação deixa de depender de tutoriais traduzidos e passa a resolver os próprios problemas.',
  artKey: 'library',
  published: true,
  xpReward: 90,
  coinReward: 33,
  examPassScore: 4,
  boss: changelogGolem,
  missions: [
    {
      id: 'en-reading-m1',
      title: 'O README Antigo',
      briefing: 'Você herdou um projeto de ETL de um colega que saiu da empresa. A única pista é o README.',
      difficulty: 'easy',
      exercises: [
        {
          id: 'en-reading-m1-e1', kind: 'choice',
          prompt: 'Segundo o README, o que acontece se você rodar "python main.py" sem o argumento --date?',
          context: {
            code: {
              language: 'text',
              source: `# sales-etl

## Requirements
- Python 3.10+
- A .env file with DB_URL set

## Usage
Run: python main.py --date YYYY-MM-DD
If --date is omitted, the script defaults to yesterday.

## Notes
The --full-refresh flag drops and recreates all tables.
Use it with caution: it may take several hours.`,
            },
          },
          options: [
            'O script falha e pede a data',
            'O script processa todas as datas desde o início',
            'O script executa um full refresh',
            'O script processa os dados de ontem',
          ],
          correct: 3,
          explanation: '"Defaults to yesterday" = se nada for informado, o valor padrão é ontem. "Default" é o valor usado quando você não especifica outro.',
        },
        {
          id: 'en-reading-m1-e2', kind: 'answer',
          prompt: 'No mesmo README, qual variável de ambiente precisa estar definida no arquivo .env? Escreva o nome exato.',
          context: {
            code: {
              language: 'text',
              source: `## Requirements
- Python 3.10+
- A .env file with DB_URL set`,
            },
          },
          answers: ['DB_URL'],
          explanation: '"A .env file with DB_URL set" = um arquivo .env com a variável DB_URL definida (normalmente a string de conexão do banco).',
        },
      ],
    },
    {
      id: 'en-reading-m2',
      title: 'Mensagens de Erro',
      briefing: 'O terminal grita em inglês. Em vez de copiar o erro inteiro para um tradutor, aprenda a ler o que ele diz.',
      difficulty: 'easy',
      exercises: [
        {
          id: 'en-reading-m2-e1', kind: 'choice',
          prompt: 'O que o banco está sugerindo nesta mensagem de erro?',
          context: {
            code: {
              language: 'text',
              source: `ERROR:  column "total_amount" does not exist
LINE 1: SELECT order_id, total_amount FROM orders
                         ^
HINT:  Perhaps you meant to reference the column "orders.total_amt".`,
            },
          },
          options: [
            'Que a tabela orders não existe',
            'Que você talvez quisesse usar a coluna total_amt',
            'Que você não tem permissão para ler a coluna',
            'Que a coluna total_amount está vazia',
          ],
          correct: 1,
          explanation: '"Does not exist" = não existe; "Perhaps you meant" = talvez você quisesse dizer. A dica aponta o nome real da coluna.',
        },
        {
          id: 'en-reading-m2-e2', kind: 'answer',
          prompt: 'Qual caractere do valor impede a conversão para número? Responda com o nome dele em inglês (uma palavra).',
          context: {
            code: {
              language: 'text',
              source: `ValueError: could not convert string to float: '1,234.50'`,
            },
          },
          answers: ['comma', ','],
          explanation: '"Could not convert string to float" = não foi possível converter texto em número decimal. A vírgula (comma) do separador de milhar precisa ser removida antes.',
        },
      ],
    },
    {
      id: 'en-reading-m3',
      title: 'O Oráculo do Stack Overflow',
      briefing: 'Metade das respostas que você procura já foi respondida em inglês no Stack Overflow ou na documentação oficial. Aprenda a extrair a resposta certa.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'en-reading-m3-e1', kind: 'choice',
          prompt: 'De acordo com a resposta aceita, qual é a explicação e a solução?',
          context: {
            text: `Question: "Why does COUNT(email) return 940 when my table has 1,000 rows? Is this a bug?"

Accepted answer (312 upvotes):
"Not a bug. COUNT(column) only counts non-null values, so 60 of your rows have a NULL email. If you want to count all rows, including those with NULLs, use COUNT(*) instead. This behavior is defined by the SQL standard, so you'll see it in every major database."`,
          },
          options: [
            'É um bug do banco; a solução é atualizar a versão',
            'COUNT ignora duplicados; use COUNT(DISTINCT email)',
            'COUNT(coluna) ignora NULLs; para contar todas as linhas, use COUNT(*)',
            'A tabela tem 60 linhas corrompidas que devem ser apagadas',
          ],
          correct: 2,
          explanation: '"Only counts non-null values" = conta só valores não nulos. "Instead" = em vez disso: a resposta indica COUNT(*) para contar todas as linhas.',
        },
        {
          id: 'en-reading-m3-e2', kind: 'answer',
          prompt: 'Você precisa ler só as primeiras 1000 linhas de um CSV enorme. Qual parâmetro da documentação resolve? Escreva só o nome.',
          context: {
            code: {
              language: 'text',
              source: `pandas.read_csv(filepath_or_buffer, *, sep=',', ...)

parse_dates : bool or list of int or names, default False
    If True, try parsing the index. If a list, try parsing each column as a date.

nrows : int, optional
    Number of rows of file to read. Useful for reading pieces of large files.

skiprows : list-like, int or callable, optional
    Line numbers to skip (0-indexed) or number of lines to skip at the start of the file.`,
            },
          },
          answers: ['nrows', 'nrows=1000'],
          explanation: '"Number of rows of file to read. Useful for reading pieces of large files." descreve exatamente o nrows. Skiprows pula linhas, não limita a leitura.',
        },
      ],
    },
  ],
  exam: exam('en-reading', [
    { prompt: 'Na documentação: "timeout: int, optional, default 30". O que isso significa?', options: ['O parâmetro é obrigatório e vale 30', 'O parâmetro pode ser omitido; se for, vale 30', 'O parâmetro foi removido na versão 30', 'O parâmetro só aceita valores acima de 30'], correct: 1, skill: 'Documentação de parâmetros', explanation: 'Optional = não obrigatório. Default = valor usado quando você não informa nenhum.' },
    { prompt: 'Um comentário no GitHub diz: "As a workaround, you can cast the column to text before the join." O que é workaround?', options: ['A solução definitiva do bug', 'Uma nova versão da biblioteca', 'Um erro de compilação', 'Uma solução provisória que contorna o problema'], correct: 3, skill: 'Vocabulário de fóruns', explanation: 'Workaround é um "jeitinho" para contornar o problema enquanto a correção oficial não chega.' },
    { prompt: 'Uma resposta no Stack Overflow começa com "TL;DR: use merge, not concat." O que é TL;DR?', options: ['Um resumo curto da resposta (too long; didn\'t read)', 'Um aviso de que a resposta está desatualizada', 'Um pedido de mais detalhes', 'Uma indicação de que o código tem bug'], correct: 0, skill: 'Siglas comuns', explanation: 'TL;DR = "too long; didn\'t read": o resumo para quem não vai ler tudo.' },
    { prompt: 'Release notes: "As of version 2.0, the default encoding is UTF-8." Qual é a leitura correta?', options: ['Até a versão 2.0, o encoding padrão era UTF-8', 'A partir da versão 2.0, o encoding padrão é UTF-8', 'A versão 2.0 não suporta UTF-8', 'O UTF-8 será padrão só depois da 2.0'], correct: 1, skill: 'Leitura de release notes', explanation: '"As of" + data/versão = a partir de. Indica quando a mudança passou a valer.' },
    { prompt: 'O log mostra "WARNING: 12 rows were skipped due to malformed dates." O que aconteceu?', options: ['O processo falhou e nada foi carregado', '12 datas foram corrigidas automaticamente', '12 linhas foram ignoradas porque tinham datas mal formatadas', 'Há 12 avisos de segurança'], correct: 2, skill: 'Leitura de logs', explanation: '"Skipped" = puladas/ignoradas; "due to" = por causa de; "malformed" = em formato inválido. É um aviso, não um erro fatal, mas você perdeu 12 linhas.' },
  ]),
}

const emails: StageDef = {
  id: 'en-emails',
  name: 'E-mails',
  subtitle: 'O Correio dos Corvos',
  description: 'Escreva pedidos, follow-ups e avisos de prazo em inglês com o tom certo, no e-mail e no Slack.',
  narrative: 'Os corvos carregam mensagens entre os reinos. Uma mensagem rude, vaga ou atrasada pode iniciar uma guerra; uma mensagem clara e educada abre portas que nem a melhor análise abriria.',
  artKey: 'mail',
  published: true,
  xpReward: 100,
  coinReward: 36,
  examPassScore: 4,
  boss: inboxSerpent,
  missions: [
    {
      id: 'en-emails-m1',
      title: 'O Pedido Educado',
      briefing: 'Você precisa de acesso ao banco de vendas para o relatório do trimestre. O dono do acesso é o líder de engenharia de dados, que você nunca conheceu.',
      difficulty: 'easy',
      exercises: [
        {
          id: 'en-emails-m1-e1', kind: 'choice',
          prompt: 'Qual mensagem é a mais adequada para pedir o acesso?',
          options: [
            '"Give me access to the sales database now."',
            '"Hi! I want access. Thanks."',
            '"Hi Daniel, could you please grant me read access to the sales database? I need it for the Q3 revenue report, due next Friday. Thanks in advance!"',
            '"URGENT!!! Access needed to database ASAP ASAP"',
          ],
          correct: 2,
          explanation: 'Um bom pedido tem saudação, pedido educado e específico ("could you please" + o que exatamente), o motivo, o prazo e um agradecimento.',
        },
        {
          id: 'en-emails-m1-e2', kind: 'answer',
          prompt: 'Uma semana depois, sem resposta, você escreve de novo. Complete com UMA palavra.',
          context: { text: '"Hi Daniel, I\'m writing to ________ up on my previous email about access to the sales database."' },
          answers: ['follow'],
          explanation: '"Follow up on" = retomar/dar seguimento a um assunto. É a expressão padrão para cobrar uma resposta com educação.',
        },
      ],
    },
    {
      id: 'en-emails-m2',
      title: 'Prazos e Siglas',
      briefing: 'E-mails de gestores vêm cheios de siglas e prazos. Ler errado um "EOD" pode custar uma noite inteira.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'en-emails-m2-e1', kind: 'choice',
          prompt: 'O que Ana deve fazer, segundo o e-mail?',
          context: { text: `Hi Ana,

Could you send me the churn analysis by EOD Thursday? If that's not feasible, let me know by tomorrow morning and we'll find another date.

Thanks,
Paul` },
          options: [
            'Entregar a análise até o fim do dia de quinta; se não for possível, avisar Paul até amanhã de manhã',
            'Entregar a análise amanhã de manhã, sem exceção',
            'Entregar até quinta de manhã e marcar uma reunião',
            'Avisar até quinta se a análise for viável',
          ],
          correct: 0,
          explanation: 'EOD = end of day (fim do expediente). "Feasible" = viável. Paul dá uma saída: se não der, avisar até amanhã de manhã.',
        },
        {
          id: 'en-emails-m2-e2', kind: 'answer',
          prompt: 'O que significa a sigla FYI, comum no início de e-mails encaminhados? Escreva por extenso em inglês.',
          context: { text: '"FYI - the finance team changed the definition of active customer starting this month. See the thread below."' },
          answers: ['for your information'],
          explanation: 'FYI = for your information: "só para você saber". Indica que a mensagem é informativa e não pede ação imediata.',
        },
      ],
    },
    {
      id: 'en-emails-m3',
      title: 'A Mensagem no Slack',
      briefing: 'Você encontrou um erro no dashboard de receita que já foi visto pela diretoria. Precisa avisar o canal, e depois pedir mais prazo para uma entrega.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'en-emails-m3-e1', kind: 'choice',
          prompt: 'Qual mensagem no canal #analytics tem o tom e o conteúdo mais adequados?',
          options: [
            '"oops, dashboard was wrong. fixed now"',
            '"The dashboard numbers were wrong because the finance team sent me bad data."',
            '"I am extremely sorry, I am terrible at this, I deeply apologize for my unacceptable mistake..."',
            '"Heads-up: I found an error in the revenue dashboard. Q2 numbers were double-counting refunds. I\'ve fixed the query and the dashboard is updated. Sorry for the confusion, and let me know if you have any questions!"',
          ],
          correct: 3,
          explanation: 'A melhor mensagem avisa ("heads-up"), diz o que estava errado, o que já foi feito e se desculpa na medida certa, sem culpar ninguém nem exagerar.',
        },
        {
          id: 'en-emails-m3-e2', kind: 'deliverable',
          prompt: 'Escreva em inglês um e-mail curto (5 a 8 linhas) para um stakeholder pedindo mais prazo para uma análise. Invente o contexto (por exemplo: os dados de uma fonte chegaram atrasados). Cole o texto completo como evidência.',
          checklist: [
            'Tem uma linha de assunto (Subject) clara',
            'Abre com saudação e lembra qual é a entrega',
            'Explica o motivo do atraso em uma frase, sem culpar ninguém',
            'Propõe uma nova data concreta (e, se possível, uma entrega parcial antes)',
            'Fecha com tom educado (ex.: "Let me know if this works for you. Best,")',
          ],
          evidence: 'text',
        },
      ],
    },
  ],
  exam: exam('en-emails', [
    { prompt: 'Qual frase é a forma padrão de dizer que há um arquivo anexo?', options: ['"I attached you the file."', '"Follow the file in attachment."', '"Please find attached the Q3 report."', '"Segue anexo the report."'], correct: 2, skill: 'Frases de e-mail', explanation: '"Please find attached..." (ou "I\'ve attached...") é o padrão. "Follow attached" é tradução literal de "segue anexo" e não existe em inglês.' },
    { prompt: 'Para um e-mail a um diretor que você não conhece, qual fechamento é mais adequado?', options: ['"Cheers mate!"', '"Kind regards,"', '"xoxo"', '"Bye bye"'], correct: 1, skill: 'Tom', explanation: '"Kind regards" ou "Best regards" são neutros e profissionais. "Cheers" é informal e funciona com colegas próximos.' },
    { prompt: 'Seu gestor escreve: "Can you loop in Carla on this?". O que fazer?', options: ['Incluir Carla na conversa (cc ou na thread)', 'Tirar Carla do e-mail', 'Mandar a análise só para Carla', 'Marcar uma reunião semanal com Carla'], correct: 0, skill: 'Expressões de trabalho', explanation: '"Loop someone in" = incluir alguém na conversa para que fique a par.' },
    { prompt: 'Qual opção soa mais educada para pedir algo a um colega de outro time?', options: ['"Send me the file."', '"You must send the file today."', '"I need the file. Send it."', '"Would you mind sending me the file when you have a moment?"'], correct: 3, skill: 'Pedidos educados', explanation: '"Would you mind + -ing" e "Could you please" suavizam o pedido. Imperativos diretos soam rudes em inglês de trabalho.' },
    { prompt: 'Você recebeu um e-mail com 20 pessoas em cópia e quer só agradecer ao remetente. O que fazer?', options: ['"Reply all" com "Thanks!"', 'Responder só ao remetente ("Reply")', 'Encaminhar para o seu time', 'Não responder nunca'], correct: 1, skill: 'Etiqueta de e-mail', explanation: 'Reply all só quando a resposta interessa a todos. Um agradecimento vai apenas para quem enviou.' },
  ]),
}

const meetings: StageDef = {
  id: 'en-meetings',
  name: 'Meetings',
  subtitle: 'O Conselho das Tendências',
  description: 'Apresente resultados em inglês: descreva tendências (increase, decrease, peak), compare números, use phrasal verbs de reunião e entenda transcrições.',
  narrative: 'No Conselho das Tendências, ninguém quer ver a tabela: querem ouvir a história que ela conta. Quem descreve um gráfico com precisão ganha a palavra; quem diz "the number went up a lot" perde a cadeira.',
  artKey: 'mic',
  published: true,
  xpReward: 110,
  coinReward: 39,
  examPassScore: 4,
  boss: boardroomMask,
  missions: [
    {
      id: 'en-meetings-m1',
      title: 'Descrevendo Tendências',
      briefing: 'O CEO pediu que você comente o gráfico de receita na reunião mensal. Você tem 30 segundos.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'en-meetings-m1-e1', kind: 'choice',
          prompt: 'Qual frase descreve corretamente a receita mensal?',
          context: {
            table: {
              caption: 'Monthly revenue',
              columns: ['Month', 'Revenue ($k)'],
              rows: [['Jan', 120], ['Feb', 135], ['Mar', 180], ['Apr', 150], ['May', 151]],
            },
          },
          options: [
            'Revenue fell steadily from January to May.',
            'Revenue rose from January to March, peaked in March at $180k, dropped in April and remained roughly stable in May.',
            'Revenue peaked in May after a sharp increase in April.',
            'Revenue fluctuated, reaching its lowest point in March.',
          ],
          correct: 1,
          explanation: 'Rose = subiu; peaked = atingiu o pico; dropped = caiu; remained stable = ficou estável. De abril (150) para maio (151) a variação é mínima.',
        },
        {
          id: 'en-meetings-m1-e2', kind: 'answer',
          prompt: 'Complete com UM verbo no passado que significa "atingiu o ponto mais alto".',
          context: { text: '"Revenue ________ in March at $180k, then dropped by about 17% in April."' },
          answers: ['peaked'],
          explanation: '"Peak" (pico) também é verbo: "revenue peaked in March". O oposto é "bottomed out" (atingiu o fundo).',
        },
      ],
    },
    {
      id: 'en-meetings-m2',
      title: 'Comparações',
      briefing: 'O time de produto quer saber se o app converte melhor que o site. Compare os números com a estrutura certa.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'en-meetings-m2-e1', kind: 'choice',
          prompt: 'Qual frase compara corretamente as taxas de conversão?',
          context: {
            table: {
              columns: ['Channel', 'Conversion rate'],
              rows: [['Mobile app', '6%'], ['Website', '3%']],
            },
          },
          options: [
            'The app conversion is more high than the website.',
            'The app conversion is two times higher that the website.',
            'The website conversion is the double of the app.',
            'The app\'s conversion rate is twice as high as the website\'s.',
          ],
          correct: 3,
          explanation: '"Twice as high as" (duas vezes maior que) é a forma natural. Comparativo de adjetivos curtos é "higher than", nunca "more high"; e "than", não "that".',
        },
        {
          id: 'en-meetings-m2-e2', kind: 'answer',
          prompt: 'De acordo com a transcrição, quantos pontos percentuais o churn caiu de Q1 para Q2? Responda só o número.',
          context: { text: '"Good news on retention: churn went down from 8.5% in Q1 to 6% in Q2, mainly thanks to the new onboarding emails."' },
          answers: [2.5],
          format: 'number',
          explanation: '8.5% - 6% = 2.5 percentage points. Em percentual relativo seria uma queda de cerca de 29%, por isso a distinção "percent" x "percentage points" importa.',
        },
      ],
    },
    {
      id: 'en-meetings-m3',
      title: 'Ouvindo a Transcrição',
      briefing: 'A reunião foi rápida e cheia de phrasal verbs. A gravação foi transcrita; descubra o que foi decidido e quem faz o quê.',
      difficulty: 'hard',
      exercises: [
        {
          id: 'en-meetings-m3-e1', kind: 'choice',
          prompt: 'Na fala abaixo, o que Sarah quer dizer com "we can\'t put off the migration any longer"?',
          context: { text: `Sarah: "Let's circle back to the pricing question next week. In the meantime, Diego, can you look into why the Northeast numbers dropped off? And we really can't put off the migration any longer, so let's set a date today."` },
          options: [
            'Não podemos cancelar a migração',
            'Não podemos mais adiar a migração',
            'Não podemos desligar o sistema durante a migração',
            'Não podemos iniciar a migração ainda',
          ],
          correct: 1,
          explanation: '"Put off" = adiar. Outros phrasal verbs da fala: "circle back" = voltar ao assunto depois; "look into" = investigar; "drop off" = cair.',
        },
        {
          id: 'en-meetings-m3-e2', kind: 'answer',
          prompt: 'Segundo o resumo final, quem vai redigir e enviar a ata (minutes) da reunião? Escreva o nome.',
          context: { text: `Sarah: "OK, to wrap up: Diego, you'll look into the drop in the Northeast region. Mei, can you follow up with IT about the access issue?"
Mei: "Sure, I'll ping them today."
Sarah: "Great. I'll set up a call with the vendor for Thursday. Tom, could you write up the minutes and send them out by tomorrow?"
Tom: "Will do."` },
          answers: ['Tom'],
          explanation: '"Write up the minutes" = redigir a ata; "send them out" = distribuir. Quem aceita é Tom ("Will do").',
        },
      ],
    },
  ],
  exam: exam('en-meetings', [
    { prompt: 'A taxa de conversão foi de 10% para 12%. Qual frase é precisa?', options: ['Conversion increased by 2%.', 'Conversion increased by 20 percentage points.', 'Conversion increased by 2 percentage points (a 20% relative increase).', 'Conversion doubled.'], correct: 2, skill: 'Percent x percentage points', explanation: 'A diferença absoluta entre taxas é 2 percentage points; a variação relativa é (12-10)/10 = 20%.' },
    { prompt: 'Uma métrica parou de crescer e ficou estável por vários meses num patamar. Qual verbo descreve isso?', options: ['plateaued', 'skyrocketed', 'plummeted', 'peaked'], correct: 0, skill: 'Verbos de tendência', explanation: 'Plateau = estabilizar num patamar. Skyrocket = disparar; plummet = despencar; peak = atingir o pico.' },
    { prompt: 'Alguém faz uma pergunta que você não sabe responder na hora. Qual é a melhor resposta?', options: ['"I don\'t know."', '"That\'s not my area."', '"Probably yes, I think, maybe."', '"Good question. I don\'t have that number with me, but I\'ll look into it and get back to you by tomorrow."'], correct: 3, skill: 'Frases de reunião', explanation: 'Reconhecer, não inventar e se comprometer com um retorno ("get back to you") com prazo mostra profissionalismo.' },
    { prompt: '"The project is on track." O que isso significa?', options: ['O projeto está atrasado', 'O projeto está dentro do cronograma', 'O projeto foi cancelado', 'O projeto mudou de rumo'], correct: 1, skill: 'Expressões de status', explanation: '"On track" = no caminho certo, dentro do prazo. O oposto é "behind schedule" ou "off track".' },
    { prompt: 'Qual frase introduz bem um gráfico durante a apresentação?', options: ['"As you can see on this slide, sign-ups doubled after the campaign."', '"Look the graphic."', '"This slide shows numbers."', '"Here is a graphic of many datas."'], correct: 0, skill: 'Apresentação de resultados', explanation: '"As you can see on this slide" + a mensagem principal guia a atenção da audiência. Em inglês, gráfico é "chart" ou "graph"; "graphic" é outra coisa.' },
  ]),
}

const grammar: StageDef = {
  id: 'en-grammar',
  name: 'Grammar',
  subtitle: 'A Forja das Estruturas',
  description: 'A gramática que mais aparece no trabalho: tempos verbais para relatar resultados, preposições de tempo e lugar, condicionais e voz passiva em documentação.',
  narrative: 'Na Forja das Estruturas, cada frase é martelada até ficar firme. Um relatório com tempos verbais errados parece frágil, mesmo quando os números estão certos.',
  artKey: 'hammer',
  published: true,
  xpReward: 120,
  coinReward: 42,
  examPassScore: 4,
  boss: syntaxAutomaton,
  missions: [
    {
      id: 'en-grammar-m1',
      title: 'Tempos Verbais nos Relatórios',
      briefing: 'O relatório trimestral mistura o que já aconteceu, o que continua acontecendo e o que vai acontecer. Cada um tem seu tempo verbal.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'en-grammar-m1-e1', kind: 'choice',
          prompt: 'Complete corretamente: "Since January, we ______ three new data sources to the warehouse."',
          options: ['added', 'have added', 'are adding', 'had add'],
          correct: 1,
          explanation: '"Since" + ponto no passado que chega até agora pede present perfect: have added. Past simple ("added") exige um período já encerrado.',
        },
        {
          id: 'en-grammar-m1-e2', kind: 'answer',
          prompt: 'Complete com o verbo increase no tempo correto: "Last quarter, sales ________ by 12%."',
          answers: ['increased'],
          explanation: '"Last quarter" é um período encerrado: past simple (increased). Com "this quarter" ou "since", o present perfect seria natural.',
        },
      ],
    },
    {
      id: 'en-grammar-m2',
      title: 'Preposições de Tempo e Lugar',
      briefing: 'In, on, at: três palavras pequenas que entregam um não nativo em toda mensagem. Hora de domá-las.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'en-grammar-m2-e1', kind: 'choice',
          prompt: 'Complete: "The report is due ___ Friday ___ 5 p.m."',
          options: ['in / on', 'at / in', 'on / at', 'on / in'],
          correct: 2,
          explanation: 'On para dias e datas (on Friday, on May 15); at para horários (at 5 p.m.); in para meses, anos e períodos (in May, in 2024).',
        },
        {
          id: 'en-grammar-m2-e2', kind: 'answer',
          prompt: 'Complete com UMA preposição: "Our company was founded ___ 2019."',
          answers: ['in'],
          explanation: 'Anos, meses e estações usam in: in 2019, in March, in the summer.',
        },
      ],
    },
    {
      id: 'en-grammar-m3',
      title: 'Condicionais e Voz Passiva',
      briefing: 'A documentação técnica fala em voz passiva ("the table is refreshed") e em condicionais ("if the job fails..."). Escreva como ela.',
      difficulty: 'hard',
      exercises: [
        {
          id: 'en-grammar-m3-e1', kind: 'choice',
          prompt: 'Qual frase está correta para a documentação de uma tabela?',
          options: [
            'The table is refreshed every night at 2 a.m.',
            'The table refreshes itself is every night at 2 a.m.',
            'The table is refreshing every night at 2 a.m.',
            'The table has refresh every night at 2 a.m.',
          ],
          correct: 0,
          explanation: 'Voz passiva = be + particípio (is refreshed). Em documentação ela é comum porque o foco é o que acontece, não quem faz.',
        },
        {
          id: 'en-grammar-m3-e2', kind: 'answer',
          prompt: 'Complete com o verbo send na voz passiva: "If the pipeline fails, an alert ________ to the on-call engineer."',
          answers: ['is sent', 'will be sent', 'gets sent'],
          explanation: 'Primeira condicional/regra geral: if + presente, e o resultado no presente ou futuro. Na passiva: is sent ou will be sent.',
        },
      ],
    },
  ],
  exam: exam('en-grammar', [
    { prompt: 'Qual frase está correta?', options: ['"We have launched the dashboard yesterday."', '"We launched the dashboard yesterday."', '"We have launch the dashboard yesterday."', '"We did launched the dashboard yesterday."'], correct: 1, skill: 'Past simple x present perfect', explanation: 'Com marcadores de tempo encerrado (yesterday, last week, in 2024) usa-se past simple.' },
    { prompt: '"I have worked here ___ three years." / "I have worked here ___ 2023."', options: ['since / for', 'for / for', 'during / since', 'for / since'], correct: 3, skill: 'Since x for', explanation: 'For + duração (for three years); since + ponto de início (since 2023).' },
    { prompt: 'Qual frase expressa uma hipótese irreal no presente?', options: ['"If we had more data, we would build a better model."', '"If we have more data, we would build a better model."', '"If we had more data, we will build a better model."', '"If we would have more data, we build a better model."'], correct: 0, skill: 'Condicionais', explanation: 'Segunda condicional: if + past simple, would + verbo. Usada para situações hipotéticas.' },
    { prompt: 'Complete: "This change will ______ the monthly KPIs, so let the finance team know."', options: ['effect', 'affection', 'affect', 'effecting'], correct: 2, skill: 'Affect x effect', explanation: 'Affect é o verbo (afetar); effect é o substantivo (efeito): "the effect of the change".' },
    { prompt: 'Qual frase de documentação está na voz passiva correta?', options: ['"The data is validate before loading."', '"The data validated before loading."', '"The data are validating before loading."', '"The data is validated before loading."'], correct: 3, skill: 'Voz passiva', explanation: 'Be + particípio passado: is validated. Sem o "be" ou sem o particípio, a frase quebra.' },
  ]),
}

const interview: StageDef = {
  id: 'en-interview',
  name: 'Interview',
  subtitle: 'O Salão dos Recrutadores',
  description: 'Prepare-se para entrevistas em inglês: "tell me about yourself", método STAR, perguntas comportamentais e perguntas técnicas leves.',
  narrative: 'No Salão dos Recrutadores, cada candidato tem minutos para provar quem é, em outra língua. Os que chegam com histórias prontas e números na ponta da língua saem com ofertas nas mãos.',
  artKey: 'briefcase',
  published: true,
  xpReward: 135,
  coinReward: 46,
  examPassScore: 4,
  boss: behavioralWitch,
  missions: [
    {
      id: 'en-interview-m1',
      title: 'Tell Me About Yourself',
      briefing: 'A primeira pergunta de quase toda entrevista. Ela define o tom de tudo que vem depois.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'en-interview-m1-e1', kind: 'choice',
          prompt: 'Qual estrutura funciona melhor para responder "Tell me about yourself" numa vaga de dados?',
          options: [
            'Contar a história de vida desde a infância, em ordem cronológica',
            'Ler o currículo em voz alta, item por item',
            'Falar só dos hobbies, para quebrar o gelo',
            'Presente (quem você é e o que faz), passado (uma conquista relevante com número) e futuro (por que esta vaga), em 60 a 90 segundos',
          ],
          correct: 3,
          explanation: 'Present-past-future mantém a resposta curta e relevante e termina conectando você à vaga, o que abre a conversa para o que importa.',
        },
        {
          id: 'en-interview-m1-e2', kind: 'deliverable',
          prompt: 'Escreva seu "Tell me about yourself" em inglês, para uma vaga de analista de dados (algo que você falaria em 60 a 90 segundos). Cole o texto como evidência. Dica: leia em voz alta e cronometre.',
          checklist: [
            'Começa dizendo quem você é hoje (cargo ou foco) e com quais ferramentas trabalha',
            'Cita pelo menos uma conquista concreta com número ou resultado',
            'Termina explicando por que essa vaga ou empresa faz sentido para você',
            'Tem entre 120 e 220 palavras, sem detalhes pessoais irrelevantes',
          ],
          evidence: 'text',
        },
      ],
    },
    {
      id: 'en-interview-m2',
      title: 'O Método STAR',
      briefing: 'Perguntas comportamentais ("Tell me about a time when...") pedem histórias com começo, meio e fim. O STAR dá a estrutura.',
      difficulty: 'hard',
      exercises: [
        {
          id: 'en-interview-m2-e1', kind: 'choice',
          prompt: 'O que está faltando na resposta abaixo, segundo o método STAR?',
          context: { text: `Interviewer: "Tell me about a time you automated a manual process."
Candidate: "At my last job, the finance team spent every Monday morning building a sales report in Excel. My manager asked me to make it faster. I wrote a SQL query to pull the data and built a Power BI dashboard that refreshed automatically."` },
          options: [
            'Situation',
            'Task',
            'Action',
            'Result',
          ],
          correct: 3,
          explanation: 'Há contexto (Situation), objetivo (Task) e o que foi feito (Action), mas falta o Result: quanto tempo foi economizado, quem passou a usar, o que mudou.',
        },
        {
          id: 'en-interview-m2-e2', kind: 'answer',
          prompt: 'A qual letra do STAR corresponde a frase abaixo? Responda a letra ou a palavra em inglês.',
          context: { text: '"As a result, the report that took 3 hours every Monday was ready at 8 a.m. automatically, and the team used the time for analysis instead."' },
          answers: ['R', 'Result'],
          explanation: 'É o Result: o impacto mensurável da ação. Sempre que possível, quantifique (horas, %, dinheiro, usuários).',
        },
      ],
    },
    {
      id: 'en-interview-m3',
      title: 'Perguntas Técnicas Leves',
      briefing: 'Muitas entrevistas em inglês incluem perguntas técnicas conversadas: sem código, mas exigindo raciocínio claro e vocabulário certo.',
      difficulty: 'hard',
      exercises: [
        {
          id: 'en-interview-m3-e1', kind: 'choice',
          prompt: 'Interviewer: "How would you handle missing values in a dataset?". Qual resposta é a melhor?',
          options: [
            '"I always delete all rows with missing values."',
            '"I always fill them with zero, so the totals work."',
            '"It depends on why they\'re missing. First I\'d check how many there are and whether there\'s a pattern. Then I\'d decide: drop them if they\'re few and random, impute them with a sensible value, or flag them and talk to the data owner."',
            '"Missing values are not a problem for modern tools."',
          ],
          correct: 2,
          explanation: 'Entrevistadores procuram raciocínio: investigar a causa e a quantidade antes de escolher entre remover, imputar ou sinalizar. Respostas com "always" costumam ser fracas.',
        },
        {
          id: 'en-interview-m3-e2', kind: 'answer',
          prompt: 'Complete a resposta do candidato com UMA palavra.',
          context: { text: `Interviewer: "In this salary table, the mean is much higher than the median. What does that tell you?"
Candidate: "It tells me the distribution is right-________: a few very high salaries are pulling the mean up, so the median is a better measure of a typical salary here."` },
          answers: ['skewed'],
          explanation: 'Right-skewed (assimétrica à direita): poucos valores muito altos puxam a média para cima. Nesse caso a mediana representa melhor o valor típico.',
        },
      ],
    },
  ],
  exam: exam('en-interview', [
    { prompt: 'No fim da entrevista: "Do you have any questions for us?". Qual é a melhor resposta?', options: ['"No, I think you covered everything."', '"What does success look like for this role in the first six months?"', '"How many vacation days do I get?" (como única pergunta)', '"Did I get the job?"'], correct: 1, skill: 'Perguntas ao entrevistador', explanation: 'Perguntas sobre expectativas, time e desafios mostram interesse genuíno. Não ter nenhuma pergunta passa desinteresse.' },
    { prompt: 'Em respostas STAR, por que é importante dizer "I" em vez de só "we"?', options: ['Porque "we" é gramaticalmente errado', 'Porque o entrevistador precisa saber qual foi a SUA contribuição', 'Porque trabalho em equipe é malvisto', 'Porque "I" soa mais formal'], correct: 1, skill: 'Método STAR', explanation: 'Contextualize o time, mas deixe claro o que você fez. O entrevistador avalia você, não o time.' },
    { prompt: '"What are your salary expectations?" Qual resposta é mais profissional?', options: ['"Based on my research for mid-level data analyst roles and my experience, I\'m looking for something in the range of X to Y, but I\'m open to discussing the full package."', '"As much as possible."', '"Whatever you want to pay."', '"I don\'t talk about money."'], correct: 0, skill: 'Negociação', explanation: 'Uma faixa baseada em pesquisa de mercado, com abertura para discutir o pacote completo, é clara sem fechar portas.' },
    { prompt: 'Qual frase mostra melhor uma qualidade com evidência?', options: ['"I\'m a fast learner."', '"I\'m very passionate about data."', '"I\'m a hard worker and a team player."', '"I learned Power BI in three weeks to deliver a dashboard my team needed, and it\'s still used by 30 people."'], correct: 3, skill: 'Evidências', explanation: 'Afirmações genéricas não convencem. Um exemplo concreto com resultado mostra a qualidade sem precisar dizer o adjetivo.' },
    { prompt: 'Você não entendeu a pergunta do entrevistador por causa do sotaque. O que fazer?', options: ['Responder qualquer coisa para não parecer perdido', 'Ficar em silêncio até ele repetir', '"Sorry, could you rephrase the question?" ou "Just to make sure I understood, are you asking about...?"', 'Pedir para trocar a entrevista para português'], correct: 2, skill: 'Clarificação', explanation: 'Pedir para reformular ou confirmar o entendimento é natural e profissional, até entre nativos.' },
  ]),
}

const finalStage: StageDef = {
  id: 'en-final',
  name: 'Final Challenge',
  subtitle: 'A Torre de Babel dos Dados',
  description: 'Desafio final integrado: leia o briefing de um cliente, apresente resultados para executivos, negocie escopo e prazos, tudo em inglês.',
  narrative: 'No topo da Torre de Babel dos Dados, todas as línguas do English World se misturam: documentação, e-mails, reuniões e entrevistas. Lá em cima, o último guardião espera para decidir se você está pronto para trabalhar com o mundo.',
  artKey: 'globe',
  published: true,
  xpReward: 150,
  coinReward: 50,
  examPassScore: 4,
  boss: interviewBoss,
  missions: [
    {
      id: 'en-final-m1',
      title: 'O Briefing do Cliente',
      briefing: 'Um cliente americano mandou o briefing de um projeto de análise. Antes de começar, você precisa entender exatamente o que está dentro e fora do escopo.',
      difficulty: 'hard',
      exercises: [
        {
          id: 'en-final-m1-e1', kind: 'choice',
          prompt: 'Qual das tarefas abaixo está DENTRO do escopo do projeto?',
          context: { text: `Hi team,

We'd like your help understanding why repeat purchases dropped this year. The analysis should cover our US stores only, from January 2025 to June 2026, and focus on customers with at least two orders.

Out of scope for now: online orders, demand forecasting, and any changes to our CRM.

The deliverables are a short slide deck (max. 10 slides) and the SQL queries you used. We'd like to see a first draft by June 30 and the final version two weeks later.

Best,
Karen Lee - Head of Retail Analytics` },
          options: [
            'Criar um modelo de previsão de demanda para 2027',
            'Analisar pedidos online de clientes com duas compras ou mais',
            'Analisar compras repetidas nas lojas físicas dos EUA entre jan/2025 e jun/2026',
            'Reconfigurar os campos do CRM para melhorar a coleta de dados',
          ],
          correct: 2,
          explanation: '"Should cover our US stores only" define o recorte; "Out of scope" exclui pedidos online, previsão de demanda e mudanças no CRM.',
        },
        {
          id: 'en-final-m1-e2', kind: 'answer',
          prompt: 'No mesmo briefing, qual é o número máximo de slides da apresentação? Responda só o número.',
          context: { text: '"The deliverables are a short slide deck (max. 10 slides) and the SQL queries you used. We\'d like to see a first draft by June 30 and the final version two weeks later."' },
          answers: [10],
          format: 'number',
          explanation: '"Max." = maximum: no máximo 10 slides. Os entregáveis são o deck e as consultas SQL.',
        },
      ],
    },
    {
      id: 'en-final-m2',
      title: 'A Apresentação Final',
      briefing: 'A análise está pronta. Executivos têm pouco tempo: a conclusão precisa vir primeiro.',
      difficulty: 'hard',
      exercises: [
        {
          id: 'en-final-m2-e1', kind: 'choice',
          prompt: 'Qual frase é a melhor abertura para o resumo executivo (bottom line up front)?',
          options: [
            '"First, let me explain how we cleaned the data and which tables we joined."',
            '"Repeat purchases fell 18% this year, mostly because loyalty members in three states stopped receiving coupons after the CRM migration. Restoring the coupons could recover about $2M in annual revenue."',
            '"We did a lot of analysis and found many interesting things."',
            '"The data had some problems, so the results may not be accurate."',
          ],
          correct: 1,
          explanation: 'Bottom line up front: o que aconteceu (com número), por quê e o que fazer, logo na primeira frase. A metodologia vem depois, se perguntarem.',
        },
        {
          id: 'en-final-m2-e2', kind: 'deliverable',
          prompt: 'Escreva em inglês um resumo executivo de 3 a 5 frases para os resultados abaixo. Cole o texto como evidência.\n\nResultados: o ticket médio caiu de $64 para $58 no 2º trimestre; a queda está concentrada em clientes novos vindos de uma campanha de desconto; clientes antigos mantiveram o ticket estável; recomendação: limitar o desconto a compras acima de $50.',
          checklist: [
            'A primeira frase traz a principal conclusão com número (ex.: queda de cerca de 9% no ticket médio)',
            'Explica a causa (clientes novos da campanha de desconto) e o contraste com clientes antigos',
            'Termina com uma recomendação clara e acionável',
            'Usa verbos de tendência corretos (fell, dropped, remained stable) e tempos verbais adequados',
          ],
          evidence: 'text',
        },
      ],
    },
    {
      id: 'en-final-m3',
      title: 'A Negociação',
      briefing: 'Faltando uma semana para a entrega, o cliente pede "só mais uma coisinha". Hora de negociar escopo e prazo, em inglês e com elegância.',
      difficulty: 'hard',
      exercises: [
        {
          id: 'en-final-m3-e1', kind: 'choice',
          prompt: 'Karen pede para incluir os pedidos online, que estavam fora do escopo, sem mudar a data final. Qual é a melhor resposta?',
          options: [
            '"Sure, no problem!" (sabendo que não vai dar tempo)',
            '"No. That was not in the scope."',
            '"That\'s impossible, you should have asked before."',
            '"Happy to look into online orders. Adding them would take about one more week. We could either keep the current date and cover online orders in a follow-up, or move the final delivery by a week. Which option works better for you?"',
          ],
          correct: 3,
          explanation: 'Mostra boa vontade, explica o impacto com dados (uma semana a mais) e devolve a decisão ao cliente com opções. É assim que se trata scope creep.',
        },
        {
          id: 'en-final-m3-e2', kind: 'answer',
          prompt: 'Complete com UMA palavra para formar o phrasal verb que significa "adiar": "We need to ______ back the final delivery by one week."',
          answers: ['push', 'move'],
          explanation: '"Push back" ou "move back" = adiar uma data. "Bring forward" / "move up" é o oposto: antecipar.',
        },
      ],
    },
  ],
  exam: exam('en-final', [
    { prompt: 'Um stakeholder pergunta em inglês por que dois relatórios mostram números diferentes. Qual é o melhor primeiro passo?', options: ['Dizer que o outro relatório está errado', 'Esperar que ele esqueça', 'Pedir que ele escolha o número de que mais gosta', '"Thanks for flagging this. Let me check the definitions and filters behind each report and get back to you today."'], correct: 3, skill: 'Comunicação com stakeholders', explanation: 'Agradecer, investigar a causa (definições, filtros, datas) e dar um prazo de retorno é a resposta profissional.' },
    { prompt: 'Num README: "This script must not be run in production." O que isso significa?', options: ['O script não deve ser executado em produção', 'O script pode ser executado em produção, se quiser', 'O script precisa ser executado em produção', 'O script não foi testado em produção ainda'], correct: 0, skill: 'Leitura técnica', explanation: '"Must not" = proibição. Cuidado: "don\'t have to" significa "não precisa", que é bem diferente.' },
    { prompt: 'Qual frase descreve corretamente um dado?', options: ['"Sales has increased of 15% on last month."', '"Sales increased by 15% compared to last month."', '"Sales increased in 15% than last month."', '"Sales was increase 15% from last month."'], correct: 1, skill: 'Descrever resultados', explanation: '"Increase by" + variação e "compared to" / "from... to" para o período de comparação.' },
    { prompt: 'Num e-mail ao cliente, qual frase pede confirmação de forma educada?', options: ['"Confirm this now."', '"You need to answer me."', '"Could you confirm whether the June 30 date still works for you?"', '"Why didn\'t you answer?"'], correct: 2, skill: 'E-mails', explanation: '"Could you confirm whether..." é educado e específico sobre o que você precisa.' },
    { prompt: 'Numa entrevista, perguntam algo técnico que você não sabe. O que funciona melhor?', options: ['Inventar uma resposta confiante', '"I haven\'t worked with that directly, but here\'s how I would approach it..." e explicar seu raciocínio', 'Mudar de assunto', 'Dizer só "I don\'t know" e ficar em silêncio'], correct: 1, skill: 'Entrevista', explanation: 'Honestidade + raciocínio estruturado mostram como você pensa, que é o que o entrevistador quer avaliar.' },
  ]),
}

export const englishWorld: CampaignDef = {
  id: 'english-world',
  subjectId: 'english',
  name: 'English World',
  tagline: 'Leia, escreva, apresente e conquiste a vaga: o inglês de quem trabalha com dados.',
  narrative: 'Além das fronteiras do reino existe um mundo onde a documentação, os e-mails, as reuniões e as entrevistas falam outra língua. No English World, cada torre guarda uma habilidade: o vocabulário dos dados, a leitura dos manuais, as mensagens que abrem portas, as apresentações que convencem conselhos e as entrevistas que mudam carreiras. No topo, o Dragão da Última Entrevista espera para decidir se você está pronto para trabalhar com o mundo inteiro.',
  stages: [vocabulary, reading, emails, meetings, grammar, interview, finalStage],
}
