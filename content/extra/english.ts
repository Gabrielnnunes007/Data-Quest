import type { ContentExtra } from './apply.ts'

export const extra: ContentExtra = {
  exercises: {
    // ───────────── Vocabulary ─────────────
    'en-vocabulary-m1': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: `O que significa "pipeline" na mensagem do Slack abaixo?`,
        context: { text: `"Heads-up: the nightly pipeline failed, so the sales dashboard is still showing Monday's numbers. I'm rerunning it now."` },
        options: [
          `A lista de negociações em andamento do time comercial`,
          `Uma sequência automatizada de etapas que extrai, transforma e carrega dados`,
          `Um cano de rede que liga o escritório ao data center`,
          `A agenda de reuniões noturnas do time de dados`,
        ],
        correct: 1,
        explanation: `Em dados, pipeline é o fluxo automatizado que leva os dados da origem até o destino (extração, transformação, carga). "Sales pipeline" existe, mas é o funil comercial: aqui o contexto (failed, rerunning, dashboard) deixa claro que é o processo de dados.`,
      },
      {
        kind: 'answer', difficulty: 'medium',
        prompt: `Complete a mensagem com UMA palavra em inglês: o código SQL usado para buscar os dados.`,
        context: { text: `"Nice chart! Could you share the ________ you used to pull these numbers? I'd like to run it in BigQuery myself."` },
        answers: ['query', 'queries', 'script', 'sql'],
        explanation: `Query é a consulta (o código SQL) que busca os dados. "Pull the numbers" = puxar/extrair os números do banco.`,
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: `Qual é a melhor tradução da atualização abaixo, enviada pela sua líder?`,
        context: { text: `"Quick update: I pulled the raw data and the dataset has about 2M rows. After removing duplicates, the main insight is that 80% of revenue comes from 15% of customers. I'll add it to the deck for Thursday."` },
        options: [
          `Extraí os dados brutos e o conjunto de dados tem cerca de 2 milhões de linhas. Depois de remover duplicados, a principal conclusão é que 80% da receita vem de 15% dos clientes. Vou colocar isso na apresentação de quinta.`,
          `Extraí os dados crus e o banco de dados tem 2 milhões de colunas. Depois de remover duplicados, a principal ideia é que 15% da receita vem de 80% dos clientes. Vou colocar isso no deck do navio na quinta.`,
          `Extraí os dados brutos e a planilha tem 2 mil linhas. A principal dúvida é se 80% da receita vem de 15% dos clientes. Vou colocar isso no relatório de quinta.`,
          `Recebi os dados tratados e o dataset tem 2 milhões de linhas duplicadas. O principal problema é que 80% da receita vem de 15% dos clientes. Vou apagar isso da apresentação de quinta.`,
        ],
        correct: 0,
        explanation: `Raw data = dados brutos (sem tratamento); dataset = conjunto de dados; 2M = 2 million; insight = conclusão/descoberta útil; deck = apresentação de slides. Atenção também à ordem dos números: 80% da receita vem de 15% dos clientes.`,
      },
    ],
    'en-vocabulary-m2': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: `Você quer avisar que vai participar da reunião de amanhã. Qual verbo completa corretamente: "I will ______ the meeting tomorrow."?`,
        options: ['assist', 'attend', 'watch', 'frequent'],
        correct: 1,
        explanation: `"Attend" = participar/comparecer (a uma reunião, aula, evento). "Assist" é falso cognato: significa ajudar. "Watch" é assistir a algo como um vídeo.`,
      },
      {
        kind: 'answer', difficulty: 'medium',
        prompt: `Traduza o verbo "realized" na frase abaixo com UMA palavra em português (cuidado: não é "realizei").`,
        context: { text: `"When I opened the file, I realized the dates were in US format (MM/DD/YYYY)."` },
        answers: ['percebi', 'notei', 'reparei', 'constatei', 'vi'],
        explanation: `"Realize" = perceber, se dar conta. "Realizar" (executar) em inglês é carry out, do ou accomplish: "we carried out the analysis".`,
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: `Qual destas mensagens NÃO tem nenhum erro de falso cognato?`,
        options: [
          `"Actually we use Snowflake, but we pretend to migrate to BigQuery next year."`,
          `"The salary data is very sensible, so please don't share the spreadsheet."`,
          `"We intend to present the final numbers at the review meeting, which the CFO will attend."`,
          `"Could you assist the daily meeting tomorrow? I eventually can't go."`,
        ],
        correct: 2,
        explanation: `Intend = pretender; attend = comparecer. Nas outras: "pretend" é fingir (use intend/plan); "sensible" é sensato (sensível é sensitive); "assist" é ajudar e "eventually" é "por fim" (talvez é maybe/possibly). Na primeira, "currently" seria o "atualmente".`,
      },
    ],
    'en-vocabulary-m3': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: `Segundo a documentação, o que é uma "incremental load"?`,
        context: { text: `"fct_orders is updated hourly through an incremental load: only rows created or modified since the last run are processed. dim_customer uses a full refresh once a day."` },
        options: [
          `Uma carga que apaga a tabela e recarrega todo o histórico`,
          `Uma carga que processa apenas as linhas novas ou alteradas desde a última execução`,
          `Uma carga que aumenta o preço dos pedidos a cada hora`,
          `Uma carga manual feita apenas quando alguém pede`,
        ],
        correct: 1,
        explanation: `"Only rows created or modified since the last run" define a carga incremental. O oposto é o "full refresh", que reprocessa tudo.`,
      },
      {
        kind: 'answer', difficulty: 'medium',
        prompt: `Qual palavra do texto descreve a camada com os dados brutos, ainda sem tratamento? Escreva como aparece no texto.`,
        context: { text: `"Never query the raw layer directly. Use the staging models, which are cleaned and deduplicated, or the marts, which contain business-ready tables for each team."` },
        answers: ['raw', 'raw layer'],
        explanation: `Raw = bruto. Staging é a camada intermediária (limpa e sem duplicados) e marts são as tabelas prontas para o negócio.`,
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: `Na documentação da tabela abaixo, o que significa "grain"?`,
        context: { text: `"fct_order_items: the grain of this table is one row per order line (one product in one order). order_date is nullable for legacy orders. customer_id is a foreign key to dim_customer."` },
        options: [
          `O tamanho da tabela em gigabytes`,
          `A frequência com que a tabela é atualizada`,
          `O nível de detalhe que cada linha representa: aqui, um item de um pedido`,
          `A coluna que identifica o cliente`,
        ],
        correct: 2,
        explanation: `Grain (granularidade) é o que uma linha representa. Saber o grain evita erros como somar o valor do pedido várias vezes. "Nullable" = aceita NULL; "foreign key" = chave estrangeira.`,
      },
    ],

    // ───────────── Reading ─────────────
    'en-reading-m1': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: `Segundo o README, o que faz a flag --full-refresh e qual é o alerta?`,
        context: {
          code: {
            language: 'text',
            source: `## Notes
The --full-refresh flag drops and recreates all tables.
Use it with caution: it may take several hours.`,
          },
        },
        options: [
          `Atualiza só as tabelas novas; é rápida e segura`,
          `Apaga e recria todas as tabelas; deve ser usada com cuidado porque pode levar várias horas`,
          `Faz backup de todas as tabelas; pode ocupar muito espaço`,
          `Atualiza o README automaticamente; só funciona à noite`,
        ],
        correct: 1,
        explanation: `"Drops and recreates" = apaga e recria. "Use it with caution" = use com cuidado; "it may take several hours" = pode levar várias horas.`,
      },
      {
        kind: 'answer', difficulty: 'medium',
        prompt: `Segundo este outro README, qual comando deve ser executado antes de abrir um pull request? Escreva só o comando.`,
        context: {
          code: {
            language: 'text',
            source: `## Setup
1. Clone the repository
2. Run pip install -r requirements.txt
3. Copy .env.example to .env and fill in your credentials

## Contributing
Run pytest before opening a pull request.
Pull requests without passing tests will not be reviewed.`,
          },
        },
        answers: ['pytest'],
        explanation: `"Run pytest before opening a pull request" = rode o pytest antes de abrir o PR. A frase seguinte avisa que PRs com testes falhando não serão revisados.`,
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: `Qual é a leitura correta da seção "Known issues" do README?`,
        context: {
          code: {
            language: 'text',
            source: `## Known issues
The scheduler does not handle daylight saving time changes.
On those days, runs scheduled between 00:00 and 01:00 may
process the same hour twice. Until this is fixed, check the
row counts the next morning and, if needed, rerun manually
with --date.`,
          },
        },
        options: [
          `O script não roda em dias de horário de verão; é preciso desligá-lo`,
          `O problema já foi corrigido; basta rodar com --date para confirmar`,
          `Em dias de mudança de horário, execuções entre 0h e 1h podem processar a mesma hora duas vezes; enquanto não corrigem, confira as contagens na manhã seguinte e, se preciso, rode de novo manualmente com --date`,
          `Todas as execuções entre 0h e 1h processam os dados duas vezes, todos os dias`,
        ],
        correct: 2,
        explanation: `"Known issues" = problemas conhecidos. "May process the same hour twice" = pode processar a mesma hora duas vezes; "until this is fixed" = até ser corrigido; "if needed" = se necessário. O problema só ocorre "on those days".`,
      },
    ],
    'en-reading-m2': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: `O que a mensagem de erro abaixo indica?`,
        context: {
          code: {
            language: 'text',
            source: `ERROR:  permission denied for table salaries`,
          },
        },
        options: [
          `A tabela salaries não existe no banco`,
          `A consulta tem um erro de sintaxe`,
          `Seu usuário não tem permissão para acessar a tabela salaries`,
          `A tabela salaries está vazia`,
        ],
        correct: 2,
        explanation: `"Permission denied" = permissão negada. O caminho é pedir acesso ao dono dos dados (e entender se você realmente deve ter acesso a dados sensíveis como salários).`,
      },
      {
        kind: 'answer', difficulty: 'medium',
        prompt: `O pandas não encontrou a coluna pedida. Olhando a lista de colunas, qual nome você deveria usar no código? Escreva exatamente.`,
        context: {
          code: {
            language: 'text',
            source: `>>> df.columns
Index(['order_date', 'region', 'total_revenue'], dtype='object')
>>> df['revenue'].sum()
Traceback (most recent call last):
  ...
KeyError: 'revenue'`,
          },
        },
        answers: ['total_revenue'],
        explanation: `KeyError indica que a chave (aqui, o nome da coluna) não existe. A lista de colunas mostra que o nome correto é total_revenue.`,
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: `O que aconteceu e qual é o caminho mais adequado?`,
        context: {
          code: {
            language: 'text',
            source: `ERROR:  duplicate key value violates unique constraint "customers_pkey"
DETAIL:  Key (customer_id)=(1042) already exists.`,
          },
        },
        options: [
          `A tabela customers está corrompida e precisa ser recriada`,
          `Você tentou inserir um customer_id que já existe na chave primária; é preciso tratar os duplicados (ou usar um upsert) antes de carregar`,
          `O customer_id 1042 foi apagado e precisa ser restaurado`,
          `O banco está sem espaço para novas linhas`,
        ],
        correct: 1,
        explanation: `"Violates unique constraint" = viola a restrição de unicidade; "already exists" = já existe. A chave primária (pkey) não aceita valores repetidos: deduplique os dados ou use INSERT ... ON CONFLICT (upsert).`,
      },
    ],
    'en-reading-m3': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: `De acordo com a resposta do Stack Overflow, o que é verdade?`,
        context: {
          text: `Question: "Why do I get SettingWithCopyWarning when I create a new column?"

Accepted answer:
"You're getting this warning because you're modifying a slice of the original DataFrame. Use .loc to make the assignment explicit, or call .copy() if you intend to work on a separate DataFrame. Note that this is a warning, not an error: your code ran, but the result may not be what you expect."`,
        },
        options: [
          `O código não rodou; é preciso reinstalar o pandas`,
          `É um aviso, não um erro: o código rodou, mas o resultado pode não ser o esperado; use .loc ou .copy()`,
          `O aviso pode ser ignorado sempre, porque o resultado está certo`,
          `O DataFrame original foi apagado pelo pandas`,
        ],
        correct: 1,
        explanation: `"This is a warning, not an error" e "the result may not be what you expect" são a chave. "Slice" = fatia/recorte; "if you intend to" = se você pretende.`,
      },
      {
        kind: 'answer', difficulty: 'hard',
        prompt: `Você quer remover duplicados mantendo a ÚLTIMA ocorrência de cada linha (a mais recente). Segundo a documentação, qual valor do parâmetro keep você deve usar? Escreva só o valor.`,
        context: {
          code: {
            language: 'text',
            source: `DataFrame.drop_duplicates(subset=None, *, keep='first', inplace=False)

keep : {'first', 'last', False}, default 'first'
    Determines which duplicates (if any) to keep.
    - 'first' : Drop duplicates except for the first occurrence.
    - 'last' : Drop duplicates except for the last occurrence.
    - False : Drop all duplicates.`,
          },
        },
        answers: ['last', `keep='last'`, `keep="last"`, `'last'`],
        explanation: `"Drop duplicates except for the last occurrence" = remove os duplicados, exceto a última ocorrência. O padrão (default) é 'first'; False remove todas as cópias.`,
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: `Seu projeto usa pandas 2.1 e o código antigo tem df.append(...). Segundo as release notes, o que acontece?`,
        context: {
          code: {
            language: 'text',
            source: `Deprecations (1.4.0)
DataFrame.append and Series.append are deprecated and will be
removed in a future version. Use pandas.concat instead.

Removal of prior version deprecations (2.0.0)
Removed DataFrame.append and Series.append. Use pandas.concat.`,
          },
        },
        options: [
          `O código funciona normalmente, só exibe um aviso de depreciação`,
          `O código funciona até a versão 3.0`,
          `O código falha, porque o método foi removido na 2.0; é preciso trocar por pandas.concat`,
          `O pandas troca append por concat automaticamente`,
        ],
        correct: 2,
        explanation: `Deprecated (1.4) = ainda funciona, com aviso; removed (2.0) = não existe mais. Na 2.1, df.append gera AttributeError: use pd.concat.`,
      },
    ],

    // ───────────── E-mails ─────────────
    'en-emails-m1': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: `Qual é a melhor linha de assunto (Subject) para o e-mail pedindo acesso ao banco de vendas?`,
        options: [
          `"Hello"`,
          `"URGENT!!!"`,
          `"Request: read access to the sales database (Q3 report, due Oct 17)"`,
          `"Question"`,
        ],
        correct: 2,
        explanation: `Um bom assunto diz o que você precisa e por quê, para que a pessoa entenda o pedido sem abrir o e-mail. Assuntos vagos ou alarmistas são ignorados ou irritam.`,
      },
      {
        kind: 'answer', difficulty: 'medium',
        prompt: `Complete o pedido educado com UM verbo.`,
        context: { text: `"Hi Laura, I'd really ________ it if you could share the link to the marketing dashboard. Thanks!"` },
        answers: ['appreciate'],
        explanation: `"I'd appreciate it if you could..." = eu agradeceria se você pudesse... É uma forma muito educada de pedir algo. Note o "it" depois do verbo.`,
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: `Daniel respondeu o seu pedido. Qual é a melhor resposta para ele?`,
        context: { text: `"Hi! I can't grant access to the production database, but I can give you read access to the read replica by Wednesday. It has the same data with a delay of a few minutes. Would that work for you?"` },
        options: [
          `"Ok."`,
          `"That works perfectly, thank you! A few minutes of delay is fine for the Q3 report. I'll keep an eye out for the access on Wednesday."`,
          `"No, I really need production access. Please give it to me today."`,
          `"Why can't you give me production access? Everyone else has it."`,
        ],
        correct: 1,
        explanation: `Daniel ofereceu uma alternativa ("read replica" = cópia somente leitura). A boa resposta aceita, confirma que atende ao objetivo e agradece. "Keep an eye out for" = ficar atento a.`,
      },
    ],
    'en-emails-m2': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: `Você recebeu a resposta automática abaixo. O que ela significa?`,
        context: { text: `"Thanks for your email. I'm OOO until Monday, Oct 14, with limited access to email. For urgent matters, please reach out to João Lima."` },
        options: [
          `A pessoa saiu da empresa; fale com João a partir de agora`,
          `A pessoa está fora do escritório até segunda (14/10), com pouco acesso ao e-mail; para urgências, procure João Lima`,
          `A pessoa está em reunião e responde em uma hora`,
          `A pessoa está de folga, mas responde tudo normalmente`,
        ],
        correct: 1,
        explanation: `OOO = out of office (fora do escritório: férias, viagem, folga). "Limited access to email" = acesso limitado; "reach out to" = entrar em contato com.`,
      },
      {
        kind: 'answer', difficulty: 'medium',
        prompt: `O que significa a sigla ETA na mensagem abaixo? Escreva por extenso em inglês.`,
        context: { text: `"Hey, what's the ETA on the churn dashboard? Leadership wants to see it this week."` },
        answers: ['estimated time of arrival', 'estimated time of completion', 'estimated time'],
        explanation: `ETA = estimated time of arrival: no trabalho, significa "previsão de entrega". Responder com uma data concreta ("I expect to have it ready by Thursday") é o ideal.`,
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: `Você está em São Paulo. Até que horas, no horário de Brasília, precisa enviar os números?`,
        context: { text: `"Hi team, please submit your Q3 numbers by 3 p.m. ET on Friday. Late submissions won't make it into the board deck.
(Note: ET is currently UTC-4; Brasília is UTC-3.)"` },
        options: ['14h', '15h', '16h', '18h'],
        correct: 2,
        explanation: `ET (Eastern Time) está em UTC-4 e Brasília em UTC-3: Brasília está 1 hora à frente. 3 p.m. ET = 16h em Brasília. Prazos com fuso horário ("ET", "PT", "CET") são uma armadilha clássica em times internacionais.`,
      },
    ],
    'en-emails-m3': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: `Você tem uma dúvida para uma engenheira de dados de outro time. Qual mensagem no Slack é a mais adequada?`,
        options: [
          `"Hi" (e esperar ela responder antes de perguntar)`,
          `"Hi Priya! Quick question about the orders table: is order_date stored in UTC or local time? I'm reconciling it with the finance report. No rush, sometime today is fine."`,
          `"Priya, the orders table is confusing. Explain it to me."`,
          `"Hello Priya, how are you? I hope you are fine. I have a question. Can I ask it?"`,
        ],
        correct: 1,
        explanation: `No Slack, mande a pergunta completa de uma vez: saudação, contexto, a dúvida específica e a urgência. Mandar só "Hi" e esperar ("no hello") faz a pessoa perder tempo.`,
      },
      {
        kind: 'answer', difficulty: 'medium',
        prompt: `Complete com UMA palavra para pedir desculpas por avisar em cima da hora.`,
        context: { text: `"Sorry for the ________ notice, but could we move our 1:1 to 4 p.m. today? Something urgent came up with the board deck."` },
        answers: ['short', 'late'],
        explanation: `"Sorry for the short notice" = desculpe avisar em cima da hora. "Something came up" = surgiu um imprevisto.`,
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: `Um diretor escreve no canal público. Qual é a melhor resposta?`,
        context: { text: `Mark (Sales Director): "The revenue dashboard is wrong AGAIN. The board meeting is in 2 hours!!"` },
        options: [
          `"It's not wrong, you're probably using the wrong filter."`,
          `"Sorry, sorry, sorry. I don't know what happened. I'm so bad at this."`,
          `"Thanks for flagging, Mark. I'm looking into it right now and will post an update here within 30 minutes. Could you tell me which number looks off?"`,
          `Não responder no canal e esperar ele mandar mensagem privada`,
        ],
        correct: 2,
        explanation: `Mesmo sob pressão: agradeça o alerta ("thanks for flagging"), mostre ação imediata, dê um prazo para a atualização e peça o detalhe que falta. "Looks off" = parece estranho/errado.`,
      },
    ],

    // ───────────── Meetings ─────────────
    'en-meetings-m1': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: `Qual frase descreve corretamente os usuários ativos semanais?`,
        context: {
          table: {
            caption: 'Weekly active users',
            columns: ['Week', 'Users'],
            rows: [['W1', '10,000'], ['W2', '10,200'], ['W3', '9,900'], ['W4', '10,100'], ['W5', '10,000']],
          },
        },
        options: [
          `Weekly active users skyrocketed over the period.`,
          `Weekly active users plummeted after week 2.`,
          `Weekly active users remained roughly flat, fluctuating slightly around 10,000.`,
          `Weekly active users doubled between week 1 and week 5.`,
        ],
        correct: 2,
        explanation: `Variações de 1% a 3% em torno do mesmo valor = "remained flat/stable" ou "fluctuated slightly". Skyrocket (disparar) e plummet (despencar) são para mudanças grandes.`,
      },
      {
        kind: 'answer', difficulty: 'medium',
        prompt: `Complete com UM verbo no passado que significa "despencou, caiu de forma brusca".`,
        context: { text: `"After the price change, weekly sign-ups ________ from 800 to 200 in a single week."` },
        answers: ['plummeted', 'plunged', 'crashed', 'collapsed', 'tumbled', 'nosedived', 'dropped', 'fell'],
        explanation: `Plummet / plunge = despencar. Uma queda de 75% em uma semana pede um verbo forte; "dropped" e "fell" estão corretos, mas são neutros.`,
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: `Qual frase descreve a receita com precisão?`,
        context: {
          table: {
            caption: 'Monthly revenue',
            columns: ['Month', 'Revenue ($k)'],
            rows: [['Jan', 50], ['Feb', 55], ['Mar', 61], ['Apr', 66], ['May', 73]],
          },
        },
        options: [
          `Revenue grew steadily, by roughly 10% month over month, from $50k in January to $73k in May.`,
          `Revenue grew by 23% from January to May and peaked in March.`,
          `Revenue doubled every month from January to May.`,
          `Revenue fluctuated sharply, with a big drop in April.`,
        ],
        correct: 0,
        explanation: `Cada mês cresce entre 8% e 11% sobre o anterior: "steadily, roughly 10% month over month". De 50 para 73 o aumento total é de 46% (não 23%, que é a diferença em $k). Não houve pico em março nem queda em abril.`,
      },
    ],
    'en-meetings-m2': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: `Qual frase compara corretamente o churn das regiões?`,
        context: {
          table: {
            columns: ['Region', 'Monthly churn'],
            rows: [['South', '4%'], ['North', '8%']],
          },
        },
        options: [
          `The South churn is more low than the North.`,
          `The South's churn rate is half that of the North.`,
          `The South churn is the half of the North.`,
          `The North churn is two times lower than the South.`,
        ],
        correct: 1,
        explanation: `"Half that of" = metade do (churn) de. Comparativo de adjetivo curto é "lower than", nunca "more low"; "the half of" é tradução literal; e o North tem o churn maior, não menor.`,
      },
      {
        kind: 'answer', difficulty: 'hard',
        prompt: `Segundo a fala abaixo, em quantos por cento o ticket médio do app é maior que o do site? Responda só o número.`,
        context: { text: `"The average ticket on the app is $80, versus $64 on the website, so app users spend noticeably more per order."` },
        answers: [25],
        format: 'number',
        explanation: `(80 - 64) / 64 = 0.25 = 25%. A diferença relativa é calculada sobre a base da comparação (o site). Diríamos: "The app's average ticket is 25% higher than the website's."`,
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: `Qual frase resume corretamente a tabela?`,
        context: {
          table: {
            caption: 'Traffic by channel (last month)',
            columns: ['Channel', 'Visits', 'Conversion rate'],
            rows: [['Paid search', '50,000', '2.0%'], ['Email', '8,000', '5.5%'], ['Social', '30,000', '1.2%'], ['Organic', '40,000', '3.0%']],
          },
        },
        options: [
          `Social has the highest conversion rate, and email brings the most visits.`,
          `Organic converts better than email, but paid search brings the fewest visits.`,
          `Paid search brings the most visits and also has the highest conversion rate.`,
          `Email converts best but brings the fewest visits, while paid search drives the most traffic.`,
        ],
        correct: 3,
        explanation: `Email tem a maior taxa (5.5%) e o menor volume (8,000); paid search tem o maior volume (50,000). Superlativos: the highest/the most/the fewest; "converts best" = converte melhor.`,
      },
    ],
    'en-meetings-m3': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: `O que o gestor quer dizer com "Can we take this offline?"`,
        context: { text: `Manager: "This discussion about the attribution model is getting pretty detailed. Can we take this offline? Let's move on to the next item."` },
        options: [
          `Que a reunião deve ser feita sem internet`,
          `Que o assunto deve ser discutido depois, fora desta reunião, só com quem tem interesse`,
          `Que o assunto está encerrado e não será mais discutido`,
          `Que o modelo de atribuição deve ser desligado`,
        ],
        correct: 1,
        explanation: `"Take it offline" = continuar a conversa separadamente, para não tomar o tempo de todos. "Move on to" = passar para o próximo assunto.`,
      },
      {
        kind: 'answer', difficulty: 'hard',
        prompt: `Segundo a transcrição, em que dia Priya vai entregar os números de coorte? Responda o dia da semana em inglês.`,
        context: { text: `Sarah: "Priya, when can you have the cohort numbers ready?"
Priya: "I'm swamped until Tuesday, but I can have them by Thursday at the latest."
Sarah: "Could we say Wednesday EOD?"
Priya: "Hmm, that's tight. Thursday morning is more realistic."
Sarah: "Fine, Thursday morning it is."` },
        answers: ['Thursday', 'Thursday morning', 'on Thursday', 'on Thursday morning'],
        explanation: `Sarah tenta antecipar para quarta, mas aceita a contraproposta: "Thursday morning it is" = fica combinado quinta de manhã. "Swamped" = atolada de trabalho; "tight" = apertado.`,
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: `O que foi decidido sobre o relatório semanal?`,
        context: { text: `Head of Analytics: "Honestly, almost nobody opens the weekly PDF report anymore. We're leaning towards dropping it in favor of the live dashboard, but let's not pull the plug until we hear back from Sales. They might still rely on it for their Monday meeting."` },
        options: [
          `O relatório já foi cancelado e substituído pelo dashboard`,
          `O time de vendas vai cancelar o relatório na segunda`,
          `O relatório será mantido porque vendas depende dele`,
          `A tendência é cancelar o relatório, mas só depois da resposta do time de vendas`,
        ],
        correct: 3,
        explanation: `"Leaning towards" = inclinados a (ainda não decidido); "pull the plug" = encerrar algo; "until we hear back from" = até termos resposta de. A decisão final depende de vendas.`,
      },
    ],

    // ───────────── Grammar ─────────────
    'en-grammar-m1': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: `Complete: "We ______ on the new pipeline since Monday, and it's almost done."`,
        options: ['work', 'are working', 'have been working', 'worked'],
        correct: 2,
        explanation: `Ação que começou no passado, continua até agora e enfatiza a duração: present perfect continuous (have been working). "Since Monday" é o marcador.`,
      },
      {
        kind: 'answer', difficulty: 'medium',
        prompt: `Complete com o verbo migrate no futuro (um plano já decidido): "Next month, we ________ the dashboards to Power BI."`,
        answers: ['will migrate', 'are going to migrate', 'are migrating', "'re going to migrate", "'ll migrate"],
        explanation: `Para planos futuros: will migrate, are going to migrate (intenção/plano) ou are migrating (algo já agendado). "Next month" pede futuro.`,
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: `Qual parágrafo de relatório usa TODOS os tempos verbais corretamente?`,
        options: [
          `"Last month we have migrated the ETL to Airflow. Since then, query times dropped by 40%. We currently test the new alerts and we roll them out next quarter."`,
          `"Last month we migrated the ETL to Airflow. Since then, query times have dropped by 40%. We are currently testing the new alerts and will roll them out next quarter."`,
          `"Last month we migrate the ETL to Airflow. Since then, query times are dropping by 40%. We have currently tested the new alerts and rolled them out next quarter."`,
          `"Last month we had migrated the ETL to Airflow. Since then, query times drop by 40%. We are currently test the new alerts and will rolled them out next quarter."`,
        ],
        correct: 1,
        explanation: `Last month → past simple (migrated); since then → present perfect (have dropped); currently → present continuous (are testing); next quarter → futuro (will roll out).`,
      },
    ],
    'en-grammar-m2': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: `Complete: "We'll release the new dashboard ___ the end of the month, probably ___ the 28th."`,
        options: ['in / in', 'at / on', 'on / at', 'in / at'],
        correct: 1,
        explanation: `"At the end of" = no fim de (um período); datas usam on (on the 28th). Cuidado: "in the end" significa "no fim das contas, finalmente".`,
      },
      {
        kind: 'answer', difficulty: 'medium',
        prompt: `Complete com UMA preposição (cuidado com a tradução literal de "depende de").`,
        context: { text: `"The final number depends ___ the date range you choose in the filter."` },
        answers: ['on', 'upon'],
        explanation: `Em inglês é "depend on" (ou "depend upon"), nunca "depend of". Outros pares comuns: "responsible for", "interested in", "based on".`,
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: `Qual frase NÃO tem erro de preposição?`,
        options: [
          `"Let's discuss about the results on Monday."`,
          `"I've been responsible of the ETL since 2023."`,
          `"I'll send the report to you on Friday at noon."`,
          `"The KPI depends of the region, so we arrived in a different conclusion."`,
        ],
        correct: 2,
        explanation: `Discuss não leva preposição (discuss the results); é "responsible for"; "depend on" e "arrive at a conclusion". A frase correta usa "to you", "on Friday" (dia) e "at noon" (horário).`,
      },
    ],
    'en-grammar-m3': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: `Complete a instrução do runbook: "If the job ______, check the logs before rerunning it."`,
        options: ['fail', 'fails', 'will fail', 'would fail'],
        correct: 1,
        explanation: `Em condicionais de regra geral/instrução, a oração com if fica no presente simples (fails, com -s na 3ª pessoa). "If the job will fail" é um erro comum.`,
      },
      {
        kind: 'answer', difficulty: 'hard',
        prompt: `Complete com o verbo load na voz passiva, no passado.`,
        context: { text: `"The data ________ last night, but the dashboard was not refreshed, so it still shows old numbers."` },
        answers: ['was loaded', 'got loaded'],
        explanation: `Passiva no passado = was/were + particípio: was loaded. "Data" no inglês de negócios é tratado como singular (the data was).`,
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: `No post-mortem de um incidente, qual frase está correta para falar de algo que NÃO aconteceu no passado?`,
        options: [
          `"If we validated the data, we would catch the error before the release."`,
          `"If we had validated the data, we would have caught the error before the release."`,
          `"If we have validated the data, we will have caught the error before the release."`,
          `"If we would have validated the data, we had caught the error before the release."`,
        ],
        correct: 1,
        explanation: `Terceira condicional (hipótese sobre o passado): if + past perfect (had validated), would have + particípio (would have caught). É a estrutura típica de post-mortems e lições aprendidas.`,
      },
    ],

    // ───────────── Interview ─────────────
    'en-interview-m1': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: `Qual é a melhor primeira frase para o seu "Tell me about yourself"?`,
        options: [
          `"My name is Ana, I'm 27 years old and I was born in Recife."`,
          `"As you can see on my resume, I have many experiences."`,
          `"I'm a data analyst with two years of experience in e-commerce, working mostly with SQL, Python and Power BI."`,
          `"I'm very passionate about everything related to technology and people."`,
        ],
        correct: 2,
        explanation: `Comece pelo presente profissional: quem você é, onde atua e com quais ferramentas. Idade e cidade natal não são relevantes; "experiences" no plural para experiência profissional é erro comum (use "experience").`,
      },
      {
        kind: 'answer', difficulty: 'medium',
        prompt: `Complete com UMA palavra terminada em -ing para dizer que você está em transição de carreira.`,
        context: { text: `"I worked in finance for five years, and I'm currently ________ into data analytics."` },
        answers: ['transitioning', 'moving', 'switching', 'shifting', 'pivoting', 'changing'],
        explanation: `"Transitioning into" / "moving into" / "pivoting into" = fazendo transição para. Mencionar a área anterior como vantagem (conhecimento de negócio) fortalece a narrativa.`,
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: `Qual é o melhor fechamento (a parte "futuro") para o seu "Tell me about yourself"?`,
        options: [
          `"So that's why I'm here: I really need a new job."`,
          `"That's why this role caught my attention: your team uses data to drive pricing decisions, which is exactly the kind of problem I want to work on next."`,
          `"I don't know much about the company yet, but I'm open to anything."`,
          `"And in the future, I want to earn more money and work less."`,
        ],
        correct: 1,
        explanation: `O fechamento conecta sua trajetória à vaga, mostrando que você pesquisou a empresa. "Caught my attention" = chamou minha atenção; "drive decisions" = orientar decisões.`,
      },
    ],
    'en-interview-m2': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: `A qual parte do STAR corresponde esta frase?`,
        context: { text: `"My goal was to cut the time to produce the weekly report from three hours to under 30 minutes, without changing the numbers the finance team was used to."` },
        options: ['Situation', 'Task', 'Action', 'Result'],
        correct: 1,
        explanation: `É a Task: o objetivo ou a responsabilidade que você tinha. A Situation dá o contexto, a Action diz o que você fez e o Result traz o impacto.`,
      },
      {
        kind: 'answer', difficulty: 'hard',
        prompt: `Na parte Action, complete com o verbo build no passado (verbo irregular).`,
        context: { text: `"First, I mapped every manual step with the analysts. Then I ________ a Python script that pulled the data from the API and loaded it into our warehouse every morning."` },
        answers: ['built'],
        explanation: `Build é irregular: build, built, built. Na Action, use verbos no passado e em primeira pessoa (I mapped, I built, I tested) para mostrar a sua contribuição.`,
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: `Interviewer: "Tell me about a time you disagreed with a stakeholder." Qual resposta é a mais forte?`,
        options: [
          `"I never disagree with stakeholders. I always do what they ask."`,
          `"Once a manager wanted a stupid metric, so I told him it was wrong and refused to build it."`,
          `"The marketing lead wanted to measure the campaign by clicks. I believed revenue per visitor was a better metric, so I pulled last quarter's data and showed that high-click campaigns had the lowest sales. We agreed to track both, and the next campaign was optimized for revenue, which grew 12%."`,
          `"We disagreed about a metric, but in the end it worked out fine."`,
        ],
        correct: 2,
        explanation: `A melhor resposta segue o STAR completo, discorda com dados e respeito, chega a um acordo e termina com resultado mensurável. "Never disagree" soa falso; a resposta rude mostra falta de colaboração; a vaga não tem ação nem resultado.`,
      },
    ],
    'en-interview-m3': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: `Interviewer: "What's the difference between an INNER JOIN and a LEFT JOIN?". Qual resposta é a mais clara e correta?`,
        options: [
          `"An inner join keeps only the rows that match in both tables. A left join keeps all rows from the left table and fills the columns from the right table with NULL when there's no match."`,
          `"They are the same, but the left join is faster."`,
          `"An inner join keeps all rows from both tables, and a left join deletes the rows from the right table."`,
          `"A left join joins the tables on the left side of the screen."`,
        ],
        correct: 0,
        explanation: `Uma resposta curta e precisa: "only the rows that match" (inner) x "all rows from the left table... NULL when there's no match" (left). Se quiser, dê um exemplo: clientes sem pedidos aparecem no left join.`,
      },
      {
        kind: 'answer', difficulty: 'hard',
        prompt: `Complete a resposta do candidato com UMA palavra.`,
        context: { text: `Interviewer: "Ice cream sales and sunburn cases rise together every summer. Does ice cream cause sunburn?"
Candidate: "No. Correlation does not imply ________. Both are driven by a third factor, hot sunny weather."` },
        answers: ['causation', 'causality'],
        explanation: `"Correlation does not imply causation" = correlação não implica causalidade. O "third factor" é uma variável de confusão (confounder).`,
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: `Interviewer: "How would you explain the result of an A/B test to a non-technical manager?". Qual resposta é a melhor?`,
        options: [
          `"I would show the p-value, the confidence interval and the test statistic, and let the manager interpret them."`,
          `"I'd lead with the decision: the new checkout increased conversion from 3.0% to 3.4%, and the difference is very unlikely to be due to chance. If we roll it out, that's roughly 400 extra orders a month. Then I'd mention any caveats, like the test only covering mobile users."`,
          `"I'd say the test was positive and they should trust me."`,
          `"A/B tests are too technical for managers, so I'd just send the notebook."`,
        ],
        correct: 1,
        explanation: `Para quem não é técnico: comece pela decisão, traduza a estatística em linguagem simples ("unlikely to be due to chance"), mostre o impacto no negócio e cite as ressalvas (caveats).`,
      },
    ],

    // ───────────── Final ─────────────
    'en-final-m1': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: `Segundo o briefing, quando é a entrega da versão final?`,
        context: { text: `"The deliverables are a short slide deck (max. 10 slides) and the SQL queries you used. We'd like to see a first draft by June 30 and the final version two weeks later."` },
        options: ['June 30', 'June 16', 'July 14', 'July 30'],
        correct: 2,
        explanation: `"Two weeks later" = duas semanas depois do primeiro rascunho (June 30): July 14. "First draft" = primeira versão/rascunho.`,
      },
      {
        kind: 'answer', difficulty: 'hard',
        prompt: `Quantos meses de dados a análise deve cobrir, contando o mês inicial e o final? Responda só o número.`,
        context: { text: `"The analysis should cover our US stores only, from January 2025 to June 2026, and focus on customers with at least two orders."` },
        answers: [18],
        format: 'number',
        explanation: `Janeiro a dezembro de 2025 são 12 meses, mais janeiro a junho de 2026 (6 meses): 18 meses. "From... to..." inclui os dois extremos.`,
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: `Antes de começar, você quer mandar UMA pergunta de esclarecimento para Karen. Qual é a mais útil?`,
        context: { text: `"We'd like your help understanding why repeat purchases dropped this year. The analysis should cover our US stores only, from January 2025 to June 2026, and focus on customers with at least two orders. Out of scope for now: online orders, demand forecasting, and any changes to our CRM."` },
        options: [
          `"Should we include online orders in the analysis?"`,
          `"Do you want us to build a demand forecast too?"`,
          `"Should the 'at least two orders' rule be applied within the analysis period (Jan 2025 to Jun 2026) or across each customer's full purchase history?"`,
          `"Which country should we analyze?"`,
        ],
        correct: 2,
        explanation: `Boas perguntas de esclarecimento atacam o que o briefing deixou ambíguo. As outras já estão respondidas no texto (online e forecasting estão "out of scope"; o país é "US stores only"), e perguntá-las mostra leitura desatenta.`,
      },
    ],
    'en-final-m2': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: `Qual é o melhor título para o slide principal da apresentação aos executivos?`,
        options: [
          `"Repeat purchases analysis"`,
          `"Chart 3: data"`,
          `"Repeat purchases fell 18% after loyalty coupons stopped in three states"`,
          `"Some interesting findings about our customers"`,
        ],
        correct: 2,
        explanation: `Um "action title" diz a conclusão do slide numa frase, com número. Quem lê só os títulos já entende a história. Títulos genéricos obrigam o executivo a decifrar o gráfico.`,
      },
      {
        kind: 'answer', difficulty: 'hard',
        prompt: `O CFO pergunta: "How confident are you in the $2M figure?". Complete a resposta com UMA palavra (um substantivo).`,
        context: { text: `"It's a rough ________ based on last year's coupon redemption rates, so I'd treat it as a ballpark figure rather than a forecast."` },
        answers: ['estimate', 'estimation', 'approximation'],
        explanation: `"Rough estimate" = estimativa aproximada; "ballpark figure" = número de ordem de grandeza. Ser transparente sobre a incerteza aumenta a confiança na análise.`,
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: `Durante a apresentação, um diretor diz: "That can't be right. Our loyalty program is growing!". Qual é a melhor resposta?`,
        options: [
          `"With all due respect, the data doesn't lie. You're wrong."`,
          `"You're right, I'll remove that slide."`,
          `"That's a fair point: loyalty sign-ups did grow 12% this year. What we're seeing is a drop in repeat purchases among existing members in three states. I'm happy to walk you through the breakdown after the meeting."`,
          `"I'm not sure. Maybe the data is wrong."`,
        ],
        correct: 2,
        explanation: `Reconheça o que é verdade no comentário, esclareça a diferença entre as métricas (novos cadastros x recompra de membros existentes) e ofereça o detalhamento sem travar a reunião. Não confronte nem abandone a conclusão sem motivo.`,
      },
    ],
    'en-final-m3': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: `Karen pergunta: "Could we get the final deck on July 7 instead of July 14?". Qual resposta negocia melhor?`,
        options: [
          `"No, that's not possible."`,
          `"Sure!" (sabendo que a qualidade vai cair)`,
          `"We could deliver on July 7 if we focus on the top three findings and leave the state-level breakdown for a follow-up. Otherwise, July 14 gives us time for the full analysis. Which would you prefer?"`,
          `"Why do you always change the dates?"`,
        ],
        correct: 2,
        explanation: `Negociar é oferecer trocas (trade-offs): prazo menor em troca de escopo menor, ou o escopo completo no prazo original. "Which would you prefer?" devolve a decisão ao cliente.`,
      },
      {
        kind: 'answer', difficulty: 'hard',
        prompt: `Complete com UMA palavra: o conjunto de tarefas combinadas no início do projeto.`,
        context: { text: `"Adding online orders is outside the agreed ________, so we'd need to discuss the timeline and budget before including it."` },
        answers: ['scope'],
        explanation: `Scope = escopo. "Outside the agreed scope" = fora do escopo combinado. Pedidos que vão crescendo sem renegociação são o "scope creep".`,
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: `Depois da ligação com Karen, você manda um e-mail de confirmação. Qual é o melhor?`,
        options: [
          `"Hi Karen, thanks for the call. Talk soon!"`,
          `"Hi Karen, as discussed, we will do everything you asked."`,
          `"Hi Karen, thanks for the call. To confirm what we agreed: we'll deliver the in-store analysis on July 14 as planned, and cover online orders in a follow-up phase, with a first draft by August 4. Please let me know if I missed anything."`,
          `"Hi Karen, I'm attaching the recording of the call so you can check what we said."`,
        ],
        correct: 2,
        explanation: `O e-mail de recap registra por escrito o que foi decidido (o quê, quando, o que ficou para depois) e convida a correções ("let me know if I missed anything"). Isso evita mal-entendidos e protege as duas partes.`,
      },
    ],
  },

  exam: {
    'en-vocabulary': [
      { prompt: `Seu colega pede: "Can you pull the latest changes from the repo before you start?". O que ele quer que você faça?`, options: ['Enviar suas alterações para o repositório', 'Baixar as alterações mais recentes do repositório para a sua máquina', 'Apagar o repositório e criar outro', 'Revisar o código de outra pessoa'], correct: 1, skill: 'Vocabulário técnico', explanation: 'Pull = puxar (trazer as mudanças do repositório remoto). Push = empurrar (enviar as suas). É um par que muitos brasileiros confundem por causa do som.' },
      { prompt: `No convite da reunião: "Agenda: 1) Q3 results 2) Roadmap 3) AOB". O que é "agenda" aqui?`, options: ['O calendário pessoal de cada participante', 'A lista de tópicos (pauta) da reunião', 'O horário da reunião', 'A ata da reunião anterior'], correct: 1, skill: 'Falsos cognatos', explanation: 'Agenda = pauta da reunião. A "agenda" do dia a dia em inglês é calendar ou schedule. AOB = any other business (outros assuntos).' },
      { prompt: `"This is an ad hoc request from the CEO, so it won't become a weekly report." O que é um ad hoc request?`, options: ['Um pedido recorrente, que se repete toda semana', 'Um pedido pontual, feito para uma necessidade específica', 'Um pedido ilegal', 'Um pedido automático do sistema'], correct: 1, skill: 'Vocabulário técnico', explanation: 'Ad hoc = para um fim específico, pontual, fora da rotina. Análises ad hoc são comuns em times de dados e costumam competir com o trabalho planejado.' },
      { prompt: `"Can you send me a sample of the data before the full export?" O que é "sample"?`, options: ['Uma amostra: uma pequena parte dos dados', 'Um exemplo de código', 'Um resumo estatístico', 'Um backup completo'], correct: 0, skill: 'Vocabulário técnico', explanation: 'Sample = amostra. Pedir um sample antes do export completo ajuda a checar formato, colunas e qualidade sem esperar o arquivo inteiro.' },
      { prompt: `"Let's benchmark our churn against the industry average." O que a frase propõe?`, options: ['Reduzir o churn até a média do mercado', 'Excluir o churn do relatório', 'Comparar o nosso churn com uma referência (a média do setor)', 'Calcular a média do churn por banco de dados'], correct: 2, skill: 'Vocabulário técnico', explanation: 'Benchmark (verbo ou substantivo) = comparar com uma referência ou a própria referência. Diferente de baseline, que é o seu próprio ponto de partida.' },
    ],
    'en-reading': [
      { prompt: `Na documentação: "Column names are case-sensitive." O que isso significa?`, options: ['Os nomes das colunas não podem ter espaços', 'Maiúsculas e minúsculas fazem diferença: Revenue e revenue são colunas diferentes', 'Os nomes das colunas são confidenciais', 'As colunas são ordenadas alfabeticamente'], correct: 1, skill: 'Documentação técnica', explanation: 'Case-sensitive = diferencia maiúsculas de minúsculas. O oposto é case-insensitive.' },
      { prompt: `Release notes: "Breaking change: the date parameter now expects ISO format (YYYY-MM-DD)." Por que essa nota exige atenção?`, options: ['Porque é só uma melhoria de desempenho', 'Porque a biblioteca foi descontinuada', 'Porque é uma mudança incompatível: código que passa datas em outro formato pode parar de funcionar', 'Porque a nova versão tem bugs conhecidos'], correct: 2, skill: 'Leitura de release notes', explanation: 'Breaking change = mudança que quebra compatibilidade com o código existente. Antes de atualizar, revise onde você usa o recurso.' },
      { prompt: `Na documentação de um método: "Returns: DataFrame or None. Returns None if inplace=True." O que acontece com df = df.dropna(inplace=True)?`, options: ['df recebe o DataFrame sem NULLs', 'df passa a ser None, porque com inplace=True o método não retorna o DataFrame', 'O código gera erro de sintaxe', 'df é duplicado'], correct: 1, skill: 'Documentação de parâmetros', explanation: '"Returns None if inplace=True": o método altera o objeto no lugar e devolve None. Atribuir o retorno a df apaga a sua referência ao DataFrame.' },
      { prompt: `O conector mostra: "Connection timed out after 30 seconds." Qual é a leitura correta?`, options: ['A senha está errada', 'O servidor recusou a conexão imediatamente', 'A conexão esperou 30 segundos sem resposta e desistiu', 'A consulta retornou 30 linhas'], correct: 2, skill: 'Leitura de logs', explanation: 'Timed out = o tempo de espera esgotou. Costuma indicar rede, firewall ou servidor fora do ar; senha errada gera "authentication failed".' },
      { prompt: `Numa issue do GitHub, o mantenedor escreve: "Closing as a duplicate of #482." O que aconteceu?`, options: ['O bug foi corrigido na versão 482', 'A issue foi fechada porque o mesmo problema já está relatado na issue #482', 'A issue foi apagada por ser spam', 'O mantenedor pediu 482 votos para reabrir'], correct: 1, skill: 'Vocabulário de fóruns', explanation: '"Closing as a duplicate of" = fechando por ser duplicata de. Acompanhe a issue #482 para saber da correção.' },
    ],
    'en-emails': [
      { prompt: `Um e-mail termina com "Please advise." O que o remetente espera?`, options: ['Que você não responda', 'Que você dê uma orientação ou decisão sobre o assunto', 'Que você encaminhe o e-mail', 'Que você marque uma reunião'], correct: 1, skill: 'Expressões de trabalho', explanation: '"Please advise" = por favor, me oriente/diga como proceder. Pede uma resposta com decisão ou instrução.' },
      { prompt: `Qual frase abre corretamente um e-mail retomando o que foi combinado numa reunião?`, options: ['"Like we talked, follow the numbers."', '"As discussed in today\'s meeting, here are the updated numbers."', '"Conform we spoke, the numbers is below."', '"As we combined, here the numbers."'], correct: 1, skill: 'Frases de e-mail', explanation: '"As discussed" / "As per our conversation" = conforme conversamos. "Combinar" no sentido de acordar é agree, não combine.' },
      { prompt: `Você quer avisar 40 clientes sobre uma manutenção sem expor o e-mail de um para o outro. Qual campo usar?`, options: ['To', 'Cc', 'Bcc', 'Reply-to'], correct: 2, skill: 'Etiqueta de e-mail', explanation: 'Bcc (blind carbon copy) = cópia oculta: ninguém vê os outros destinatários. Também evita uma avalanche de "reply all".' },
      { prompt: `Você precisa cobrar pela terceira vez um colega que não enviou os dados. Qual mensagem é mais eficaz e educada?`, options: ['"Hello??? I asked THREE times."', '"Hi Leo, just following up on the customer export. I need it by Wednesday to finish the board report. Is there anything blocking you that I can help with?"', '"Forget it, I\'ll do it myself."', '"Hi Leo, whenever you can, no worries at all, no deadline."'], correct: 1, skill: 'Follow-up', explanation: 'Um bom follow-up é educado, lembra o pedido, dá o prazo e o motivo e oferece ajuda ("anything blocking you?"). Sem prazo, o pedido continua sem prioridade.' },
      { prompt: `Num canal grande do Slack, alguém fez uma pergunta e você quer responder. Qual é a melhor prática?`, options: ['Responder dentro da thread da pergunta', 'Postar uma nova mensagem solta no canal', 'Mandar @channel com a resposta', 'Responder só com um emoji'], correct: 0, skill: 'Etiqueta de Slack', explanation: 'Responder na thread mantém a conversa organizada e não notifica o canal inteiro. @channel é para avisos que realmente interessam a todos.' },
    ],
    'en-meetings': [
      { prompt: `"Let's touch base next week about the dashboard." O que a pessoa propõe?`, options: ['Cancelar o projeto do dashboard', 'Conversar rapidamente na semana que vem para alinhar o andamento', 'Entregar o dashboard na semana que vem', 'Trocar a base de dados do dashboard'], correct: 1, skill: 'Expressões de reunião', explanation: 'Touch base = fazer um contato rápido para alinhar/atualizar. Parecido com "check in" ou "catch up".' },
      { prompt: `No slide: "Revenue +15% YoY". O que significa YoY?`, options: ['Comparado com o mesmo período do ano anterior', 'Comparado com o mês anterior', 'Acumulado do ano até hoje', 'Média dos últimos anos'], correct: 0, skill: 'Siglas de métricas', explanation: 'YoY = year over year. MoM = month over month; YTD = year to date (acumulado no ano).' },
      { prompt: `Um diretor pergunta: "Could you elaborate on that?". O que ele quer?`, options: ['Que você encerre a apresentação', 'Que você dê mais detalhes ou explique melhor o ponto', 'Que você refaça o gráfico', 'Que você mude de assunto'], correct: 1, skill: 'Frases de reunião', explanation: 'Elaborate on = desenvolver, detalhar. Responda com o porquê ou um exemplo concreto.' },
      { prompt: `"Q3 results came in line with expectations." Qual é a leitura correta?`, options: ['Os resultados ficaram bem acima do esperado', 'Os resultados ficaram bem abaixo do esperado', 'Os resultados ficaram de acordo com o esperado', 'Os resultados ainda não saíram'], correct: 2, skill: 'Descrever resultados', explanation: 'In line with = em linha com, de acordo com. Acima seria "beat/exceeded expectations"; abaixo, "fell short of/missed expectations".' },
      { prompt: `O tráfego do site foi de 5 mil visitas por dia para 40 mil na Black Friday e voltou ao normal no dia seguinte. Qual palavra descreve esse movimento?`, options: ['a dip', 'a plateau', 'a spike', 'a decline'], correct: 2, skill: 'Verbos de tendência', explanation: 'Spike = pico súbito e curto. Dip = queda pequena e temporária; plateau = estabilização; decline = queda gradual.' },
    ],
    'en-grammar': [
      { prompt: `Qual frase usa "fewer" e "less" corretamente?`, options: ['"This version has less errors and uses fewer memory."', '"This version has fewer errors and uses less memory."', '"This version has less errors and uses less memory."', '"This version has fewer errors and uses fewer memory."'], correct: 1, skill: 'Fewer x less', explanation: 'Fewer para contáveis (errors, rows, users); less para incontáveis (memory, time, data).' },
      { prompt: `Complete: "How ______ rows does the table have?"`, options: ['much', 'many', 'more', 'lot'], correct: 1, skill: 'Much x many', explanation: 'Many com substantivos contáveis no plural (rows); much com incontáveis (how much data, how much time).' },
      { prompt: `No code review, alguém escreve: "You should have checked the filters before publishing." O que a frase expressa?`, options: ['Uma instrução para o futuro', 'Uma crítica: era melhor ter checado os filtros, mas isso não foi feito', 'Um elogio pelo cuidado com os filtros', 'Uma pergunta sobre os filtros'], correct: 1, skill: 'Modais no passado', explanation: 'Should have + particípio = deveria ter feito (e não fez). Usado para críticas ou arrependimentos sobre o passado.' },
      { prompt: `Qual pergunta direta está correta?`, options: ['"Where the file is stored?"', '"Where is stored the file?"', '"Where is the file stored?"', '"Where stored is the file?"'], correct: 2, skill: 'Formação de perguntas', explanation: 'Em perguntas diretas, o auxiliar vem antes do sujeito: Where IS the file stored? Em perguntas indiretas a ordem volta ao normal: "Do you know where the file is stored?"' },
      { prompt: `Complete: "The table lost ___ index after the migration, and ___ now much slower."`, options: ["it's / its", "its / it's", "its / its", "it's / it's"], correct: 1, skill: "Its x it's", explanation: "Its = possessivo (dele/dela); it's = it is. \"Its index\" e \"it's (it is) much slower\"." },
    ],
    'en-interview': [
      { prompt: `"What's your greatest weakness?" Qual resposta é mais eficaz?`, options: ['"I\'m a perfectionist and I work too hard."', '"I don\'t have weaknesses."', '"I used to struggle with presenting to large groups, so I started volunteering to present our team\'s monthly results. It\'s still a growth area, but I\'m much more confident now."', '"I\'m always late for meetings."'], correct: 2, skill: 'Perguntas comportamentais', explanation: 'Fraqueza real, não crítica para a vaga, com o que você está fazendo para melhorar. Clichês como "perfectionist" soam ensaiados.' },
      { prompt: `"Why are you leaving your current job?" Qual resposta é mais profissional?`, options: ['"My boss is terrible and the company is a mess."', '"I\'ve learned a lot there, but I\'m looking for a role where I can work more deeply with data and grow into analytics engineering."', '"I just want more money."', '"I got bored."'], correct: 1, skill: 'Perguntas de motivação', explanation: 'Foque no que você busca, não no que você quer evitar. Nunca critique o empregador atual na entrevista.' },
      { prompt: `O entrevistador diz: "Walk me through a project you're proud of." O que ele espera?`, options: ['Que você descreva o projeto passo a passo: contexto, o que você fez, as decisões e o resultado', 'Que você mostre o código-fonte inteiro', 'Que você fale só do resultado em uma frase', 'Que você faça um tour pelo escritório'], correct: 0, skill: 'Perguntas de projeto', explanation: '"Walk me through" = me explique passo a passo. Estruture como um STAR e destaque suas decisões e o impacto.' },
      { prompt: `Uma recrutadora pergunta: "What's your notice period?". O que ela quer saber?`, options: ['Quanto tempo de férias você quer', 'Quanto tempo de aviso prévio você precisa cumprir antes de começar', 'Em que horário você prefere trabalhar', 'Quanto tempo você levou para se formar'], correct: 1, skill: 'Vocabulário de contratação', explanation: 'Notice period = aviso prévio. Exemplo de resposta: "I need to give 30 days\' notice, so I could start in early November."' },
      { prompt: `Depois da entrevista, qual e-mail de agradecimento é o melhor?`, options: ['"Thanks. When will I hear back?"', '"Hi Sam, thank you for your time today. I enjoyed learning about how your team is rebuilding the pricing dashboards, and it made me even more excited about the role. Please let me know if you need anything else from me. Best regards,"', '"Hi Sam, I think I did great. Hire me!"', 'Não mandar nada para não incomodar'], correct: 1, skill: 'E-mail pós-entrevista', explanation: 'Um follow-up curto, enviado no mesmo dia, que agradece, cita um ponto específico da conversa e reforça o interesse deixa uma ótima impressão.' },
    ],
    'en-final': [
      { prompt: `Na apresentação final, o cliente pergunta: "Could you walk us through your methodology?". Qual é o próximo passo?`, options: ['Explicar passo a passo como a análise foi feita: dados usados, filtros, definições e limitações', 'Mostrar de novo o slide de conclusão', 'Dizer que a metodologia é confidencial', 'Pedir que leiam as consultas SQL sozinhos'], correct: 0, skill: 'Apresentação de resultados', explanation: '"Walk us through" = explicar passo a passo. Tenha um slide de apoio (appendix) com fontes, definições e limitações para essa pergunta.' },
      { prompt: `O cliente vai acrescentando "só mais uma análise" a cada semana, sem mudar prazo nem orçamento. Como isso se chama em inglês?`, options: ['Scope creep', 'Deadline', 'Sign-off', 'Kickoff'], correct: 0, skill: 'Gestão de escopo', explanation: 'Scope creep = crescimento gradual e não controlado do escopo. Kickoff é a reunião de início; sign-off é a aprovação formal.' },
      { prompt: `Karen escreve: "We need sign-off from Legal before sharing the deck externally." O que isso significa?`, options: ['O jurídico precisa assinar o deck como autor', 'É preciso a aprovação formal do jurídico antes de compartilhar o deck fora da empresa', 'O jurídico vai desligar o acesso ao deck', 'O deck deve ser enviado só para o jurídico'], correct: 1, skill: 'Vocabulário de projeto', explanation: 'Sign-off = aprovação formal. "Externally" = fora da empresa.' },
      { prompt: `Você termina o e-mail para o cliente com "I'll keep you posted." O que você está prometendo?`, options: ['Enviar o relatório pelo correio', 'Manter o cliente informado sobre o andamento', 'Publicar o resultado nas redes sociais', 'Encerrar o projeto'], correct: 1, skill: 'Expressões de trabalho', explanation: '"Keep you posted" = manter você atualizado. Depois de dizer isso, mande de fato as atualizações.' },
      { prompt: `Qual frase está correta para falar de um plano que depende da aprovação do cliente?`, options: ['"If the client will approve the scope, we start on Monday."', '"If the client approves the scope, we will start on Monday."', '"If the client approved the scope, we will start on Monday."', '"If the client approve the scope, we would started on Monday."'], correct: 1, skill: 'Condicionais', explanation: 'Primeira condicional (possibilidade real): if + presente simples (approves), will + verbo (will start). Nunca "will" na oração com if.' },
    ],
  },
}
