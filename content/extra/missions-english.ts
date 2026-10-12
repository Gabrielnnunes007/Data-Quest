import type { ContentExtra } from './apply.ts'

/** Two new missions per stage: an applied business case and a pitfalls mission. */
export const extra: ContentExtra = {
  missions: {
    // ───────────── Vocabulary ─────────────
    'en-vocabulary': [
      {
        title: 'O Pedido do Product Manager',
        briefing: 'Um product manager americano manda pedidos rápidos no Slack, cheios de jargão de dados. Entenda cada termo antes de abrir o SQL.',
        difficulty: 'medium',
        exercises: [
          {
            kind: 'choice', difficulty: 'medium',
            prompt: `O que o product manager está pedindo na mensagem abaixo?`,
            context: { text: `"The conversion numbers look off. Can you run a quick sanity check before we share them with leadership?"` },
            options: [
              `Que você desligue os números de conversão antes da reunião com a diretoria`,
              `Que você refaça a análise inteira do zero, com novos dados`,
              `Os números parecem estranhos; ele quer uma verificação rápida de coerência antes de mostrar à diretoria`,
              `Os números estão desatualizados; ele quer que você os atualize todo dia`,
            ],
            correct: 2,
            explanation: `"Look off" = parecem errados/estranhos. "Sanity check" é uma checagem rápida para ver se o resultado faz sentido (totais batem, sem valores absurdos) antes de compartilhar. "Leadership" = a liderança/diretoria.`,
          },
          {
            kind: 'answer', difficulty: 'medium',
            prompt: `Complete com UMA palavra em inglês: o valor numérico que é medido e agregado no relatório (o oposto de dimension).`,
            context: { text: `"In this report, revenue is a ________ and country is a dimension: we sum revenue and slice it by country."` },
            answers: ['metric', 'measure', 'metrics', 'measures'],
            explanation: `Metric (ou measure) é o número que você agrega (soma, média, contagem). Dimension é o atributo usado para fatiar ou agrupar esse número: país, canal, mês.`,
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: `O que você deve fazer, segundo a mensagem abaixo?`,
            context: { text: `"Please flag any accounts with more than 10 failed logins in the last 24 hours. Don't block them, the security team will review the list."` },
            options: [
              `Bloquear imediatamente as contas com mais de 10 falhas de login`,
              `Marcar/sinalizar as contas com mais de 10 falhas de login nas últimas 24 horas, sem bloqueá-las`,
              `Apagar as contas que falharam o login nas últimas 24 horas`,
              `Colocar uma bandeira do país em cada conta suspeita`,
            ],
            correct: 1,
            explanation: `"Flag" como verbo = sinalizar, marcar para atenção (por exemplo, numa coluna is_suspicious). A própria mensagem diz "don't block them": a revisão fica com o time de segurança.`,
          },
          {
            kind: 'answer', difficulty: 'hard',
            prompt: `Complete com UM verbo em inglês: preparar os dados removendo duplicados, corrigindo formatos e tratando valores faltantes.`,
            context: { text: `"Before building the model, we need to ________ the data: remove duplicates, fix the date formats and handle missing values."` },
            answers: ['clean', 'cleanse', 'wrangle', 'tidy', 'scrub', 'prepare', 'preprocess', 'pre-process'],
            explanation: `Clean (ou cleanse) the data = limpar os dados. "Data cleaning" e "data wrangling" são os nomes da etapa que costuma consumir boa parte do tempo de um projeto.`,
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: `Qual leitura do ticket abaixo está correta?`,
            context: { text: `Request: "We need a dashboard with a breakdown of revenue by channel, a YoY comparison and a drill-down from country to city level. Data freshness: D-1 is fine."` },
            options: [
              `Receita dividida por canal, comparada com o mesmo período do ano anterior, com a opção de detalhar de país para cidade; os dados podem ter até um dia de atraso (até ontem)`,
              `Receita total sem divisão, comparada com o mês anterior, filtrada só por cidade; os dados precisam ser em tempo real`,
              `Uma análise da queda (breakdown) da receita, comparando um canal com outro; os dados são atualizados uma vez por ano`,
              `Receita por cidade, comparada com a meta anual; o dashboard deve ser entregue em D-1 (um dia antes do prazo)`,
            ],
            correct: 0,
            explanation: `Breakdown = divisão/detalhamento por categoria (não "colapso"). YoY = year over year. Drill-down = descer de um nível agregado para um mais detalhado. D-1 = dados até o dia anterior.`,
          },
        ],
      },
      {
        title: 'Os Falsos Amigos Ocultos',
        briefing: 'Alguns falsos amigos se escondem nos números e nas planilhas. Eles parecem inofensivos, até mudarem o sentido de um relatório inteiro.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'answer', difficulty: 'medium',
            prompt: `Traduza "taxa" em "taxa de conversão" com UMA palavra em inglês (cuidado: não é "tax").`,
            context: { text: `"A taxa de conversão do app subiu em setembro." → "The app's conversion ________ went up in September."` },
            answers: ['rate'],
            explanation: `"Taxa" no sentido de proporção é rate (conversion rate, churn rate, growth rate). "Tax" é imposto; uma taxa cobrada por serviço é "fee".`,
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: `O que a colega quer dizer com a mensagem abaixo?`,
            context: { text: `"The server is back online, so you can resume the analysis after lunch."` },
            options: [
              `Que você faça um resumo da análise depois do almoço`,
              `Que você retome a análise depois do almoço, de onde parou`,
              `Que você cancele a análise e comece outra`,
              `Que você apresente a análise ao time depois do almoço`,
            ],
            correct: 1,
            explanation: `"Resume" = retomar, continuar depois de uma pausa. "Resumir" em inglês é summarize. Curiosidade: "résumé" (com acentos) é o currículo, no inglês americano.`,
          },
          {
            kind: 'answer', difficulty: 'medium',
            prompt: `Traduza "resumir" com UM verbo em inglês.`,
            context: { text: `"Você pode resumir os principais pontos da reunião em três tópicos?" → "Could you ________ the key points of the meeting in three bullets?"` },
            answers: ['summarize', 'summarise', 'recap'],
            explanation: `Resumir = summarize (grafia americana) ou summarise (britânica); recap também funciona no dia a dia. "Resume" significa retomar.`,
          },
          {
            kind: 'answer', difficulty: 'hard',
            format: 'number',
            prompt: `Quantas linhas o arquivo tem? Responda só o número, em algarismos.`,
            context: { text: `"The export has 1,500 rows and the average ticket is $45.50."` },
            answers: [1500],
            explanation: `No inglês a vírgula separa milhares e o ponto separa decimais, o contrário do português: 1,500 = mil e quinhentos, e $45.50 = 45 dólares e 50 centavos. Ler "1,500" como 1,5 é um erro clássico.`,
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: `Qual é a leitura correta do slide abaixo?`,
            context: { text: `"Annual revenue: $1.2B, up from $950M last year."` },
            options: [
              `A receita anual foi de 1,2 milhão de dólares, acima dos 950 mil do ano passado`,
              `A receita anual foi de 1,2 bilhão de dólares, abaixo dos 950 milhões do ano passado`,
              `A receita anual foi de 1,2 bilhão de dólares, acima dos 950 milhões do ano passado`,
              `A receita anual foi de 1,2 trilhão de dólares, acima dos 950 bilhões do ano passado`,
            ],
            correct: 2,
            explanation: `B = billion = bilhão (mil milhões); M = million = milhão; K/k = thousand = mil. "Up from" indica que o valor subiu a partir do número citado. Cuidado: "trillion" é trilhão, e em relatórios financeiros às vezes aparece "MM" para milhão.`,
          },
        ],
      },
    ],

    // ───────────── Reading ─────────────
    'en-reading': [
      {
        title: 'O Dossiê do Warehouse',
        briefing: 'Um gerente pediu um número "para ontem", e a resposta está espalhada pelo dicionário de dados, pela página de status e pela documentação da API. Leia com atenção antes de responder.',
        difficulty: 'medium',
        exercises: [
          {
            kind: 'choice', difficulty: 'medium',
            prompt: `Segundo o dicionário de dados, quando um cliente tem is_active = TRUE?`,
            context: {
              table: {
                caption: 'dim_customer: data dictionary',
                columns: ['Column', 'Type', 'Description'],
                rows: [
                  ['customer_id', 'string', 'Unique identifier. Primary key.'],
                  ['is_active', 'boolean', 'TRUE if the customer placed at least one order in the last 90 days. Updated nightly.'],
                  ['signup_date', 'date', 'Date the account was created. Nullable for customers migrated from the legacy CRM.'],
                ],
              },
            },
            options: [
              `Quando o cliente fez login no app nos últimos 90 dias`,
              `Quando o cliente fez pelo menos um pedido nos últimos 90 dias`,
              `Quando o cliente criou a conta nos últimos 90 dias`,
              `Quando o cliente fez mais de 90 pedidos`,
            ],
            correct: 1,
            explanation: `"Placed at least one order in the last 90 days" = fez pelo menos um pedido nos últimos 90 dias. "Updated nightly" indica que o campo é recalculado toda noite, e "nullable" (na outra linha) que a coluna pode ter NULL.`,
          },
          {
            kind: 'answer', difficulty: 'medium',
            format: 'number',
            prompt: `Segundo a documentação, qual é o atraso máximo esperado dos dados, em horas? Responda só o número.`,
            context: { text: `"Data is refreshed daily at 06:00 UTC. Depending on when you query it, expect a lag of up to 24 hours."` },
            answers: [24],
            explanation: `"Lag" = atraso; "up to" = até (é o máximo). Quem consulta às 05:59 UTC vê dados de quase um dia antes, por isso o atraso pode chegar a 24 horas.`,
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: `Qual é a leitura correta da página de status abaixo?`,
            context: { text: `Status: Degraded performance
"Queries on the analytics cluster may take longer than usual. No data loss is expected. Our engineers are investigating. Next update in 30 minutes."` },
            options: [
              `O cluster está fora do ar e alguns dados foram perdidos`,
              `As consultas foram canceladas e precisam ser reenviadas em 30 minutos`,
              `As consultas podem ficar mais lentas que o normal, não se espera perda de dados e haverá nova atualização em 30 minutos`,
              `O problema foi resolvido há 30 minutos`,
            ],
            correct: 2,
            explanation: `"Degraded performance" = desempenho reduzido (funciona, mas mais devagar). "May take longer than usual" = podem demorar mais que o normal; "No data loss is expected" = não se espera perda de dados.`,
          },
          {
            kind: 'answer', difficulty: 'hard',
            format: 'number',
            prompt: `Você precisa baixar 1,000 páginas da API, uma requisição por página, com uma única API key. Respeitando o limite da documentação, qual é o tempo mínimo, em minutos? Responda só o número.`,
            context: {
              code: {
                language: 'text',
                source: `Rate limits
Requests are limited to 100 per minute per API key.
Exceeding the limit returns HTTP 429 (Too Many Requests).
When this happens, wait for the number of seconds in the Retry-After header.`,
              },
            },
            answers: [10],
            explanation: `"Limited to 100 per minute per API key" = no máximo 100 requisições por minuto por chave. 1,000 / 100 = 10 minutos. Passar do limite gera o erro 429 e obriga a esperar o tempo do header Retry-After.`,
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: `Segundo o guia de estilo do time, qual afirmação está correta?`,
            context: {
              code: {
                language: 'text',
                source: `Data modeling guidelines
- Timestamps MUST be stored in UTC.
- Column names SHOULD be in snake_case.
- Tables MAY include a _loaded_at audit column.`,
              },
            },
            options: [
              `As três regras são obrigatórias`,
              `UTC é obrigatório, snake_case é recomendado e a coluna _loaded_at é opcional`,
              `UTC é recomendado, snake_case é obrigatório e a coluna _loaded_at é proibida`,
              `Nenhuma regra é obrigatória: são só sugestões`,
            ],
            correct: 1,
            explanation: `Em documentação técnica, MUST = obrigatório, SHOULD = recomendado (só fuja com um bom motivo) e MAY = opcional, permitido. MUST NOT seria proibido.`,
          },
        ],
      },
      {
        title: 'As Letras Miúdas',
        briefing: 'A documentação diz exatamente o que faz, mas nos detalhes: exclusive, up to, unless, 0-indexed. Quem lê rápido demais erra o intervalo, a linha e a conta.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'choice', difficulty: 'medium',
            prompt: `Você chama a função com start_date='2026-01-01' e end_date='2026-02-01'. Quais dias são retornados?`,
            context: {
              code: {
                language: 'text',
                source: `get_orders(start_date, end_date)
    start_date : str. The beginning of the range (inclusive).
    end_date   : str. The end of the range (exclusive).`,
              },
            },
            options: [
              `De 1º de janeiro a 1º de fevereiro, incluindo o dia 1º de fevereiro`,
              `Só os dias de janeiro (1º a 31), sem o dia 1º de fevereiro`,
              `De 2 de janeiro a 1º de fevereiro`,
              `Só o dia 1º de fevereiro`,
            ],
            correct: 1,
            explanation: `Inclusive = o limite entra no resultado; exclusive = o limite fica de fora. Com início inclusivo e fim exclusivo, o intervalo é [1º/jan, 1º/fev): exatamente o mês de janeiro.`,
          },
          {
            kind: 'answer', difficulty: 'medium',
            format: 'number',
            prompt: `Na contagem humana (em que a primeira linha é a linha 1), qual linha do DataFrame df.iloc[3] retorna? Responda só o número.`,
            context: { text: `"Positions are 0-indexed: the first row is at position 0, the second at position 1, and so on."` },
            answers: [4],
            explanation: `"0-indexed" = a contagem começa em zero. Posição 0 = 1ª linha, então a posição 3 é a 4ª linha. Esse "erro de um" (off-by-one) é um dos bugs mais comuns ao ler documentação às pressas.`,
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: `O job está agendado para as 10h, mas a execução das 9h ainda está rodando. O que acontece às 10h, segundo a documentação?`,
            context: { text: `"The sync job runs every hour unless the previous run is still in progress, in which case the new run is skipped."` },
            options: [
              `As duas execuções rodam em paralelo`,
              `A execução das 9h é cancelada e a das 10h começa`,
              `A execução das 10h é pulada`,
              `A execução das 10h espera a das 9h terminar e roda logo depois`,
            ],
            correct: 2,
            explanation: `"Unless" = a menos que. "In which case the new run is skipped" = nesse caso, a nova execução é pulada (não fica na fila nem cancela a anterior).`,
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: `Segundo a documentação da API de carga, qual destes lotes (batches) é aceito?`,
            context: { text: `"Each batch must contain no fewer than 100 and no more than 10,000 records. Batches outside this range are rejected."` },
            options: [
              `Um lote com 99 registros`,
              `Um lote com 100 registros`,
              `Um lote com 10,001 registros`,
              `Um lote com 25,000 registros`,
            ],
            correct: 1,
            explanation: `"No fewer than 100" = pelo menos 100 (100 é aceito); "no more than 10,000" = no máximo 10.000 (10.001 já passa). Os limites são inclusivos, e o separador de milhar em inglês é a vírgula.`,
          },
          {
            kind: 'answer', difficulty: 'hard',
            format: 'number',
            prompt: `Em outubro, o time escaneou 3.5 TB de dados. Segundo a tabela de preços, quantos TB serão cobrados? Responda só o número.`,
            context: { text: `"Pricing: on-demand queries are charged per TB scanned, not per query. The first 1 TB per month is free."` },
            answers: [2.5],
            explanation: `"Charged per TB scanned, not per query" = paga-se pelo volume lido, não pelo número de consultas. "The first 1 TB per month is free" = o primeiro TB do mês é grátis: 3.5 - 1 = 2.5 TB cobrados.`,
          },
        ],
      },
    ],

    // ───────────── E-mails ─────────────
    'en-emails': [
      {
        title: 'A Troca de Corvos',
        briefing: 'A gerente de vendas dos EUA pediu números por e-mail. Entenda o pedido, aplique as regras dela, faça a conta e responda com a mensagem certa.',
        difficulty: 'medium',
        exercises: [
          {
            kind: 'choice', difficulty: 'medium',
            prompt: `Rachel escreveu: "Can you send me the number of active users by region for last month?". Você não sabe qual definição de "active user" ela usa. Qual é a melhor resposta?`,
            options: [
              `"What do you mean?"`,
              `"Sure! Quick question before I pull the numbers: should 'active' mean users who logged in at least once in September, or users who made a purchase? I'll send the breakdown as soon as I hear back."`,
              `"There are many definitions of active user, so this is impossible to answer."`,
              `"Ok." (e mandar os números usando a definição que você achar melhor)`,
            ],
            correct: 1,
            explanation: `Uma boa pergunta de esclarecimento é específica: oferece as opções concretas, mostra que você já está trabalhando no pedido ("before I pull the numbers") e se compromete com o próximo passo.`,
          },
          {
            kind: 'answer', difficulty: 'medium',
            prompt: `Complete a abertura da sua resposta com UMA palavra.`,
            context: { text: `"Hi Rachel, thanks for ________ out! Happy to help with the regional numbers."` },
            answers: ['reaching'],
            explanation: `"Thanks for reaching out" = obrigado por entrar em contato. É uma abertura cordial e muito comum para responder a quem iniciou a conversa.`,
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: `Rachel mandou as regras para o relatório. Qual leitura está correta?`,
            context: { text: `"Please exclude test accounts and internal users. Refunds should still be counted in gross revenue, but not in net revenue."` },
            options: [
              `Contas de teste e usuários internos ficam de fora; reembolsos entram na receita bruta, mas não na líquida`,
              `Contas de teste ficam de fora; reembolsos não entram em nenhuma receita`,
              `Usuários internos entram; reembolsos entram só na receita líquida`,
              `Nada deve ser excluído; reembolsos são reportados à parte`,
            ],
            correct: 0,
            explanation: `"Exclude" = excluir; "should still be counted in" = ainda devem ser contados em. Gross revenue = receita bruta; net revenue = receita líquida (aqui, sem os reembolsos).`,
          },
          {
            kind: 'answer', difficulty: 'hard',
            format: 'number',
            prompt: `Seguindo a regra do e-mail, quantos pedidos entram na contagem final? Responda só o número.`,
            context: { text: `"We had 1,240 orders in May. 40 of them were test orders. Of the remaining orders, 200 were fully refunded. For the order count, please leave out both test orders and fully refunded orders."` },
            answers: [1000],
            explanation: `"Of the remaining orders" = dos pedidos restantes (os reembolsados não se sobrepõem aos de teste). "Leave out" = deixar de fora. 1,240 - 40 - 200 = 1,000 pedidos.`,
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: `Qual e-mail entrega os resultados a Rachel da melhor forma?`,
            options: [
              `"Hi Rachel, the numbers are attached. There might be some problems with them. Let me know."`,
              `"Hi Rachel, please find attached the May report. Bottom line: 1,000 valid orders and $84k in net revenue, with the West region leading. One caveat: 12 orders had no region, so I grouped them as 'Unknown'. Happy to walk you through it if useful. Best, Lucas"`,
              `"Rachel, I spent the whole week on this. I had to clean the test accounts, the refunds, the regions, the dates, the currencies... Anyway, here it is."`,
              `"Hi Rachel!!! Here are the numbers!!! Hope you like them!!!"`,
            ],
            correct: 1,
            explanation: `O melhor e-mail traz o resultado principal primeiro, com números, deixa claro o anexo, avisa a limitação ("caveat") de forma objetiva e oferece ajuda. Os outros são vagos, desabafam o processo ou exageram no tom.`,
          },
        ],
      },
      {
        title: 'Corvos Desastrados',
        briefing: 'Traduções literais do português viram e-mails estranhos em inglês: "aguardo seu retorno", "tenho uma dúvida", "mais informações". E uma data mal lida pode custar um prazo.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'answer', difficulty: 'medium',
            prompt: `Como fechar o e-mail com o equivalente natural de "Aguardo seu retorno"? Complete com UMA palavra.`,
            context: { text: `"I look forward to ________ from you."` },
            answers: ['hearing'],
            explanation: `"Look forward to" é seguido de verbo com -ing: "I look forward to hearing from you". "I wait your return" é tradução literal e não funciona em inglês.`,
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: `Qual é a forma natural de dizer "Tenho uma dúvida sobre o dashboard"?`,
            options: [
              `"I have a doubt about the dashboard."`,
              `"I have a question about the dashboard."`,
              `"I have a dubious about the dashboard."`,
              `"I'm doubting the dashboard."`,
            ],
            correct: 1,
            explanation: `Para perguntar algo, use "question". "Doubt" sugere desconfiança ou incerteza ("I have doubts about these numbers" = desconfio desses números) e pode soar como se você questionasse o trabalho de alguém.`,
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: `Um colega de Nova York escreve: "The deadline for the Q1 report is 03/04." Qual é a data, no padrão americano?`,
            options: [
              `3 de abril`,
              `4 de março`,
              `30 de abril`,
              `Não dá para saber nem no padrão americano`,
            ],
            correct: 1,
            explanation: `Nos EUA o formato é MM/DD: 03/04 = March 4 (4 de março). No Brasil, 03/04 seria 3 de abril. Em e-mails internacionais, escreva o mês por extenso ("March 4") ou use ISO (2026-03-04) para evitar confusão.`,
          },
          {
            kind: 'answer', difficulty: 'medium',
            prompt: `A frase abaixo tem uma palavra errada. Escreva a forma correta dessa palavra.`,
            context: { text: `"Could you send me more informations about the KPI definitions?"` },
            answers: ['information'],
            explanation: `"Information" é incontável em inglês: não tem plural com -s. Diga "more information" ou, para um item, "a piece of information". O mesmo vale para "feedback" e "advice".`,
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: `Seu novo gestor pede, por e-mail, "a bi-weekly report on churn". Qual é a atitude mais segura?`,
            options: [
              `Mandar o relatório duas vezes por semana, porque "bi" sempre significa dois por semana`,
              `Mandar a cada duas semanas, porque "bi-weekly" sempre significa quinzenal`,
              `Confirmar: "Just to confirm, would you like the report every two weeks or twice a week?"`,
              `Ignorar a frequência e mandar só quando houver novidade`,
            ],
            correct: 2,
            explanation: `"Bi-weekly" é ambíguo no inglês real: pode ser "a cada duas semanas" ou "duas vezes por semana". Quando um termo é ambíguo, confirme por escrito; e prefira escrever "every two weeks" ou "twice a week".`,
          },
        ],
      },
    ],

    // ───────────── Meetings ─────────────
    'en-meetings': [
      {
        title: 'O Conselho do Trimestre',
        briefing: 'Fim de ano fiscal: você apresenta a evolução dos usuários ativos e do churn para a diretoria. Descreva a tendência, faça as contas e responda às perguntas sem tropeçar.',
        difficulty: 'medium',
        exercises: [
          {
            kind: 'choice', difficulty: 'medium',
            prompt: `Qual frase descreve corretamente a evolução dos usuários ativos?`,
            context: {
              table: {
                caption: 'Quarterly results',
                columns: ['Quarter', 'Active users (k)', 'Churn rate'],
                rows: [['Q1', 50, '5.0%'], ['Q2', 56, '4.5%'], ['Q3', 63, '4.2%'], ['Q4', 61, '4.8%']],
              },
            },
            options: [
              `Active users declined steadily throughout the year.`,
              `Active users grew for three quarters, peaked at 63k in Q3 and dipped slightly in Q4.`,
              `Active users peaked in Q4 after a sharp increase.`,
              `Active users remained flat at around 50k all year.`,
            ],
            correct: 1,
            explanation: `50k → 56k → 63k é crescimento por três trimestres; o pico (peak) é Q3 com 63k. De 63k para 61k a queda é pequena: "dipped slightly".`,
          },
          {
            kind: 'answer', difficulty: 'medium',
            format: 'number',
            prompt: `Na mesma tabela, em quantos por cento os usuários ativos cresceram de Q1 para Q3? Responda só o número.`,
            context: {
              table: {
                columns: ['Quarter', 'Active users (k)'],
                rows: [['Q1', 50], ['Q3', 63]],
              },
            },
            answers: [26],
            explanation: `Crescimento percentual = (63 - 50) / 50 = 0.26 = 26%. Na fala: "Active users grew by 26% from Q1 to Q3."`,
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: `Depois do seu slide, a diretora diz: "Interesting. Can you double-click on the Q4 dip?". O que ela quer?`,
            options: [
              `Que você clique duas vezes no gráfico para abri-lo`,
              `Que você aprofunde a análise da queda de Q4, com mais detalhes`,
              `Que você dobre a meta de Q4`,
              `Que você pule para o próximo slide`,
            ],
            correct: 1,
            explanation: `"Double-click on" é jargão corporativo para aprofundar um ponto, olhar com mais detalhe. Parecidos: "dig into", "drill into", "unpack".`,
          },
          {
            kind: 'answer', difficulty: 'hard',
            prompt: `Para encerrar e resumir os pontos, complete com UMA palavra.`,
            context: { text: `"So, to ________ up: users grew strongly until Q3, churn went back up in Q4, and the next step is to investigate the Q4 cohort."` },
            answers: ['sum', 'wrap'],
            explanation: `"To sum up" = resumindo; "to wrap up" = para encerrar. As duas introduzem a conclusão e os próximos passos no fim de uma apresentação.`,
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: `Qual resumo falado da tabela é preciso?`,
            context: {
              table: {
                columns: ['Quarter', 'Active users (k)', 'Churn rate'],
                rows: [['Q1', 50, '5.0%'], ['Q2', 56, '4.5%'], ['Q3', 63, '4.2%'], ['Q4', 61, '4.8%']],
              },
            },
            options: [
              `"Active users and churn both grew steadily throughout the year."`,
              `"Active users peaked in Q4, while churn hit its lowest point in Q1."`,
              `"Active users grew to a peak of 63k in Q3 and dipped slightly in Q4, while churn fell for two quarters in a row before rising 0.6 percentage points in Q4."`,
              `"Churn rose by 0.6% in Q4, so it practically didn't change."`,
            ],
            correct: 2,
            explanation: `Churn caiu de Q1 para Q2 e de Q2 para Q3 (dois trimestres seguidos) e subiu de 4.2% para 4.8% em Q4: +0.6 percentage points, o que em termos relativos é uma alta de cerca de 14%. Dizer "0.6%" minimiza a mudança.`,
          },
        ],
      },
      {
        title: 'Armadilhas do Púlpito',
        briefing: 'Na reunião, um número dito errado vira decisão errada. "Fell to" ou "fell by"? "300% more" ou "três vezes"? Desarme as armadilhas antes que a diretoria caia nelas.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'choice', difficulty: 'medium',
            prompt: `A receita foi de $100k em maio para $80k em junho. Qual frase está correta?`,
            options: [
              `"Revenue fell to 20% in June."`,
              `"Revenue fell by 20%, to $80k, in June."`,
              `"Revenue fell by $80k in June."`,
              `"Revenue fell of 20% in June."`,
            ],
            correct: 1,
            explanation: `"Fall by" indica o tamanho da variação (-20%); "fall to" indica o valor final ($80k). "Fell to 20%" diria que a receita virou 20 por cento de algo, e "fell of" não existe.`,
          },
          {
            kind: 'answer', difficulty: 'medium',
            format: 'number',
            prompt: `O site tinha 10,000 visitas em fevereiro. Segundo a fala abaixo, quantas visitas houve em abril? Responda só o número.`,
            context: { text: `"Traffic dropped by 50% in March, but then it went up by 50% in April, so we're back to where we started."` },
            answers: [7500],
            explanation: `10,000 × 0.5 = 5,000 em março; 5,000 × 1.5 = 7,500 em abril. Uma queda de 50% seguida de alta de 50% não volta ao início, porque a alta incide sobre uma base menor. A frase "we're back to where we started" está errada.`,
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: `Um colega mostra o gráfico de barras abaixo e diz: "Region B sold three times as much as Region A!". O eixo Y começa em 95. Qual é a melhor intervenção?`,
            context: {
              table: {
                caption: 'Units sold (bar chart, y-axis starting at 95)',
                columns: ['Region', 'Units sold (k)'],
                rows: [['A', 96], ['B', 98]],
              },
            },
            options: [
              `"Great result for Region B, let's double its budget."`,
              `"Actually, B sold only about 2% more than A. The bars look very different because the y-axis doesn't start at zero."`,
              `"The chart is correct: B's bar is three times taller."`,
              `"Region A sold more than Region B."`,
            ],
            correct: 1,
            explanation: `(98 - 96) / 96 ≈ 2%. Com o eixo começando em 95, as barras mostram 1 e 3 unidades acima da base, parecendo "três vezes". Gráficos de barras devem começar no zero; "actually" (na verdade) corrige com educação.`,
          },
          {
            kind: 'answer', difficulty: 'hard',
            format: 'number',
            prompt: `Os cadastros (sign-ups) foram de 400 para 1,200. Um colega diz "sign-ups grew by 300%". Qual foi o crescimento percentual correto? Responda só o número.`,
            answers: [200],
            explanation: `(1,200 - 400) / 400 = 2 = 200%. O novo valor é 300% DO original (três vezes), mas o crescimento é de 200%. Diga "sign-ups tripled" ou "grew by 200%".`,
          },
          {
            kind: 'answer', difficulty: 'hard',
            prompt: `A reunião estava marcada para quinta-feira. Segundo o convite atualizado, em que dia ela vai acontecer agora? Responda o dia da semana em inglês.`,
            context: { text: `"Heads-up: the quarterly review has been brought forward by two days because the CFO is traveling at the end of the week."` },
            answers: ['Tuesday', 'on Tuesday'],
            explanation: `"Bring forward" = antecipar (trazer para mais cedo): quinta menos dois dias = terça (Tuesday). Muita gente lê "forward" como "para frente no calendário" e erra. Adiar é "push back", "put off" ou "postpone".`,
          },
        ],
      },
    ],

    // ───────────── Grammar ─────────────
    'en-grammar': [
      {
        title: 'O Relatório Forjado',
        briefing: 'Você está escrevendo o relatório mensal e a documentação do novo modelo de dados. Cada frase precisa sair firme: tempo verbal, preposição, voz passiva e comparação no lugar.',
        difficulty: 'medium',
        exercises: [
          {
            kind: 'choice', difficulty: 'medium',
            prompt: `Complete a primeira frase do relatório: "In September, revenue ______ by 8% compared ______ August."`,
            options: ['increased / to', 'has increased / of', 'increases / than', 'was increased / from'],
            correct: 0,
            explanation: `"In September" é um período encerrado: past simple (increased). Receita "aumenta" sozinha, sem voz passiva. A comparação é "compared to" (ou "compared with"); "compared of" e "compared than" não existem.`,
          },
          {
            kind: 'answer', difficulty: 'medium',
            prompt: `Complete com o verbo remove na voz passiva, no present perfect.`,
            context: { text: `"Since the last release, three deprecated columns ________ from the orders table."` },
            answers: ['have been removed', "'ve been removed"],
            explanation: `"Since" pede present perfect, e o foco está nas colunas (não em quem removeu): passiva = have been + particípio. Sujeito plural (three columns) → have, não has.`,
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: `Você quer perguntar ao time de produto quando a queda começou. Qual pergunta está correta?`,
            options: [
              `"When the drop started?"`,
              `"When did the drop start?"`,
              `"When did the drop started?"`,
              `"When started the drop?"`,
            ],
            correct: 1,
            explanation: `Em perguntas no past simple com verbo principal, usa-se did + verbo na forma base: "When did the drop start?". Com did, o verbo não leva -ed.`,
          },
          {
            kind: 'answer', difficulty: 'hard',
            prompt: `Complete com o superlativo de high (UMA palavra).`,
            context: { text: `"Among all regions, the Northeast had the ________ churn rate in Q3, at 7.1%."` },
            answers: ['highest'],
            explanation: `Adjetivos curtos fazem o superlativo com -est: high → higher (comparativo) → the highest (superlativo). "The most high" é um erro comum.`,
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: `Qual frase da documentação tem um ERRO gramatical?`,
            options: [
              `"The table is partitioned by order_date."`,
              `"Rows with a NULL customer_id are excluded from the report."`,
              `"If a job fails twice, the on-call engineer is paged."`,
              `"The data was loaded on October 1 and is validated every day since then."`,
            ],
            correct: 3,
            explanation: `"Since then" pede present perfect: "has been validated every day since then". As outras estão corretas: passiva no presente (is partitioned, are excluded, is paged) e condicional de regra geral (if + presente).`,
          },
        ],
      },
      {
        title: 'Rachaduras na Forja',
        briefing: 'Os erros que mais denunciam o "portuglês": "have" no lugar de "there is", "I am agree", "make" e "do" trocados. Encontre as rachaduras antes que o relatório quebre.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'answer', difficulty: 'medium',
            prompt: `Complete com DUAS palavras (equivalente a "Tem três valores nulos..." no sentido de "existem").`,
            context: { text: `"________ three NULL values in the email column."` },
            answers: ['there are', "there're"],
            explanation: `Para dizer que algo existe, o inglês usa there is / there are, nunca "have" ("Have three NULL values" é tradução literal de "tem"). Plural (three values) → there are.`,
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: `Qual frase está correta para concordar com a análise de um colega?`,
            options: [
              `"I am agree with your analysis."`,
              `"I agree with your analysis."`,
              `"I'm agreeing with your analysis."`,
              `"I agree your analysis with."`,
            ],
            correct: 1,
            explanation: `"Agree" é verbo: I agree (eu concordo). "I am agree" é um erro clássico de quem traduz "estou de acordo". Para discordar: "I disagree" ou "I don't agree".`,
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: `Complete: "We need to ______ a decision after we ______ the analysis."`,
            options: ['do / make', 'make / do', 'make / make', 'do / do'],
            correct: 1,
            explanation: `Make a decision (tomar uma decisão); do an analysis (fazer uma análise). Outras combinações fixas: make a mistake, make a change, do research, do a task.`,
          },
          {
            kind: 'answer', difficulty: 'medium',
            prompt: `Complete com UMA palavra.`,
            context: { text: `"Q3 revenue was higher ________ Q2 revenue."` },
            answers: ['than'],
            explanation: `Comparações usam "than" (higher than, lower than). "Then" significa "então, depois": "we cleaned the data, then we ran the model".`,
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: `Qual frase está correta?`,
            options: [
              `"I suggest to exclude the test accounts. Can you explain me the filter?"`,
              `"I suggest us to exclude the test accounts. Can you explain the filter to me?"`,
              `"I suggest that we exclude the test accounts. Can you explain the filter to me?"`,
              `"I suggest you to exclude the test accounts. Can you explain me the filter?"`,
            ],
            correct: 2,
            explanation: `"Suggest" não aceita "to + verbo" nem "someone to": use "I suggest that we exclude" ou "I suggest excluding". E "explain" pede "to": explain something to someone ("explain me" é erro).`,
          },
        ],
      },
    ],

    // ───────────── Interview ─────────────
    'en-interview': [
      {
        title: 'O Painel dos Entrevistadores',
        briefing: 'Entrevista final para analista de dados numa empresa internacional. Leia a vaga, conte sua história com números e mostre como você pensa quando os dados parecem errados.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'choice', difficulty: 'medium',
            prompt: `Segundo a descrição da vaga, o que é verdade?`,
            context: { text: `Requirements: 2+ years of experience with SQL; solid communication skills in English.
Nice to have: experience with dbt and Airflow.` },
            options: [
              `dbt e Airflow são obrigatórios; SQL é opcional`,
              `SQL (2 anos ou mais) e boa comunicação em inglês são exigidos; dbt e Airflow são diferenciais`,
              `A vaga exige no máximo 2 anos de experiência com SQL`,
              `Só pode se candidatar quem já usou dbt e Airflow`,
            ],
            correct: 1,
            explanation: `"Requirements" = requisitos; "2+ years" = dois anos ou mais. "Nice to have" = desejável, um diferencial: não ter não elimina a candidatura.`,
          },
          {
            kind: 'answer', difficulty: 'medium',
            format: 'number',
            prompt: `Segundo a história do candidato, quantos minutos por semana a automação economizou? Responda só o número.`,
            context: { text: `"The weekly report used to take three hours to build by hand. After I automated it, it takes about 15 minutes, mostly to review the numbers."` },
            answers: [165],
            explanation: `3 horas = 180 minutos; 180 - 15 = 165 minutos por semana. Em entrevistas, transformar o resultado em número ("I saved the team almost three hours a week") deixa o Result do STAR muito mais forte.`,
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: `Interviewer: "Tell me about a time you made a mistake in an analysis." Qual resposta é a mais forte?`,
            options: [
              `"I never make mistakes, I always double-check everything."`,
              `"Once a report I sent had wrong numbers, but it was because the engineering team changed a table without telling anyone."`,
              `"Last year I sent a revenue report that double-counted refunds. I noticed it the next day, told my manager right away, sent a corrected version with a short note, and added a reconciliation check to the pipeline so it can't happen again."`,
              `"I don't remember any mistakes right now."`,
            ],
            correct: 2,
            explanation: `A melhor resposta assume o erro, mostra a ação rápida e transparente e termina com o que mudou para evitar a repetição. Negar erros ou culpar outro time são sinais de alerta para o entrevistador.`,
          },
          {
            kind: 'answer', difficulty: 'medium',
            prompt: `Complete com UMA preposição.`,
            context: { text: `"I'm proficient ___ SQL and Python, and I've been learning dbt for the past few months."` },
            answers: ['in'],
            explanation: `"Proficient in" = proficiente em, com bom domínio de. Outras combinações úteis em entrevistas: "experienced in/with", "familiar with", "good at".`,
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: `Interviewer: "Sales dropped 40% overnight on the dashboard. What would you do first?" Qual resposta é a melhor?`,
            options: [
              `"I'd tell the sales director immediately that sales are collapsing."`,
              `"I'd wait a few days to see if the numbers recover."`,
              `"First I'd check whether it's a data issue: did the pipeline run, is yesterday's data complete, did any source or filter change? If the data is fine, I'd break the drop down by region, channel and product to find where it's concentrated before raising the alarm."`,
              `"I'd rebuild the dashboard from scratch."`,
            ],
            correct: 2,
            explanation: `Quedas bruscas costumam ser problema de dados (carga incompleta, filtro, mudança na origem). O raciocínio esperado: validar os dados primeiro, depois segmentar para localizar a queda, e só então comunicar.`,
          },
        ],
      },
      {
        title: 'Armadilhas do Salão',
        briefing: 'O recrutador entende o que você quis dizer, mas cada "portuguesismo" pesa. "Actual job", "I have 28 years", "pretensão salarial": desarme as armadilhas antes da entrevista.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'choice', difficulty: 'medium',
            prompt: `Você quer dizer "No meu emprego atual, sou analista de BI". Qual frase está correta?`,
            options: [
              `"In my actual job, I'm a BI analyst."`,
              `"In my current job, I'm a BI analyst."`,
              `"In my eventual job, I'm a BI analyst."`,
              `"In my present-day job, I am of BI analyst."`,
            ],
            correct: 1,
            explanation: `"Actual" significa real, de fato ("the actual numbers" = os números reais). Atual é "current". "My actual job" soa como "meu emprego de verdade", como se houvesse outro falso.`,
          },
          {
            kind: 'answer', difficulty: 'medium',
            prompt: `Complete com UMA palavra para dizer "Minha formação é em Economia".`,
            context: { text: `"My educational ________ is in Economics, and I moved into data three years ago."` },
            answers: ['background'],
            explanation: `"Formação" = background (educational/academic background). "Formation" em inglês é formação no sentido de estrutura ou criação ("rock formation", "the formation of a company").`,
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: `Qual frase está correta para dizer há quanto tempo você está no emprego atual?`,
            options: [
              `"I work here since 2022."`,
              `"I am working here since 2022."`,
              `"I've been working here since 2022."`,
              `"I worked here since 2022."`,
            ],
            correct: 2,
            explanation: `Algo que começou no passado e continua até hoje, com "since", pede present perfect (continuous): "I've been working here since 2022" (ou "I've worked here since 2022"). "I work here since" é tradução literal do português.`,
          },
          {
            kind: 'answer', difficulty: 'medium',
            prompt: `Como se diz "pretensão salarial" numa entrevista? Complete com UMA palavra.`,
            context: { text: `Recruiter: "Before we move forward, could you share your salary ________?"` },
            answers: ['expectations', 'expectation', 'requirements', 'requirement'],
            explanation: `"Salary expectations" = pretensão salarial. "Pretension" é pretensão no sentido de arrogância, e "pretend" é fingir.`,
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: `Qual frase de apresentação NÃO tem nenhum erro?`,
            options: [
              `"I'm graduated in Statistics and I have 28 years."`,
              `"I'm a person very organized, with five years of experience in SQL."`,
              `"I have a degree in Statistics and five years of experience with SQL."`,
              `"I have 28 years and five years of experiences with SQL."`,
            ],
            correct: 2,
            explanation: `Idade usa "be": I'm 28 (years old), nunca "I have 28 years". Formação: "I have a degree in" ou "I graduated in" (não "I'm graduated"). O adjetivo vem antes do substantivo ("a very organized person"), e "experience" no sentido de tempo de trabalho é incontável.`,
          },
        ],
      },
    ],

    // ───────────── Final Challenge ─────────────
    'en-final': [
      {
        title: 'A Missão Transatlântica',
        briefing: 'Uma empresa de logística alemã contratou seu time para reduzir entregas atrasadas. Leia o briefing, faça as contas, comunique o achado e segure a pergunta difícil da VP.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'choice', difficulty: 'medium',
            prompt: `Segundo a definição do briefing, qual entrega conta como atrasada (late)?`,
            context: { text: `"For this project, a delivery is late if it arrives more than 2 days after the promised date. Please focus on Q3 2026, Brazil and Mexico only."` },
            options: [
              `Uma entrega que chegou 1 dia antes da data prometida`,
              `Uma entrega que chegou exatamente na data prometida`,
              `Uma entrega que chegou 2 dias depois da data prometida`,
              `Uma entrega que chegou 3 dias depois da data prometida`,
            ],
            correct: 3,
            explanation: `"More than 2 days after" = mais de 2 dias depois: 2 dias exatos ainda NÃO é atraso; 3 dias é. Se fosse "2 days or more", o limite entraria.`,
          },
          {
            kind: 'answer', difficulty: 'medium',
            format: 'number',
            prompt: `Em Q3, foram 2,000 entregas no Brasil e no México, e 150 delas atrasaram segundo a definição. Qual foi a late delivery rate, em %? Responda só o número.`,
            answers: [7.5],
            explanation: `150 / 2,000 = 0.075 = 7.5%. Na apresentação: "7.5% of deliveries in Q3 were late."`,
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: `Qual e-mail apresenta o achado para Lena, a VP de Operações, da melhor forma?`,
            options: [
              `"Hi Lena, we did a lot of queries and found some things about the delays. Let's talk."`,
              `"Hi Lena, quick summary ahead of Thursday: 7.5% of Q3 deliveries were late, and 70% of those came from routes served by the new carrier. We're now checking whether this is driven by the carrier itself or by the regions it covers. Full deck to follow by Wednesday. Best, Ana"`,
              `"Lena, the new carrier is terrible and is causing all the delays. You should cancel the contract."`,
              `"Hi Lena, attached is the raw data. Let me know what you think."`,
            ],
            correct: 1,
            explanation: `O melhor e-mail traz o número principal logo de cara, mostra onde o problema se concentra, deixa claro o que ainda está sendo verificado (sem tirar conclusão precipitada) e diz quando chega o material completo.`,
          },
          {
            kind: 'answer', difficulty: 'medium',
            prompt: `Complete com UM verbo em inglês que significa "agendar".`,
            context: { text: `"Could we ________ a follow-up call for Thursday at 10 a.m. CET to go over the results?"` },
            answers: ['schedule', 'book', 'arrange', 'set', 'set up', 'plan'],
            explanation: `"Schedule a call" (ou book/arrange/set up) = agendar uma ligação. "Go over" = revisar, repassar. CET é o fuso da Europa Central.`,
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: `Na reunião, Lena pergunta: "So is the new carrier causing the delays?". Seus dados mostram que a transportadora nova atende justamente as regiões mais remotas. Qual é a melhor resposta?`,
            options: [
              `"Yes, definitely. The data proves it."`,
              `"No, the carrier has nothing to do with it."`,
              `"We see a strong association, but we can't call it causation yet: the new carrier also serves the most remote regions, which tend to have longer deliveries anyway. If we compare carriers within the same region, we'll know whether the carrier itself is the problem. I can have that by Friday."`,
              `"I don't know, data can't answer that."`,
            ],
            correct: 2,
            explanation: `A resposta honesta separa associação de causalidade, aponta o fator de confusão (regiões remotas) e propõe uma comparação justa (mesma região) com prazo. Afirmar causa sem controle ou se recusar a responder são as armadilhas.`,
          },
        ],
      },
      {
        title: 'A Última Prova de Babel',
        briefing: 'No topo da torre, todas as armadilhas do English World voltam juntas: preposições traiçoeiras, frequências, falsos amigos, siglas e porcentagens que enganam.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'choice', difficulty: 'medium',
            prompt: `Você quer prometer que o relatório chega, no máximo, na sexta. Qual frase está correta?`,
            options: [
              `"I'll send the report until Friday."`,
              `"I'll send the report by Friday."`,
              `"I'll send the report on Friday until."`,
              `"I'll send the report since Friday."`,
            ],
            correct: 1,
            explanation: `"By Friday" = até sexta, no máximo (prazo). "Until" indica algo que continua até um momento: "I'll be out until Friday" (fico fora até sexta). "Send until Friday" soaria como enviar repetidamente até sexta.`,
          },
          {
            kind: 'answer', difficulty: 'medium',
            format: 'number',
            prompt: `Segundo o convite, quantas reuniões de status vão acontecer nas próximas 8 semanas, contando a desta segunda-feira? Responda só o número.`,
            context: { text: `"Our status sync with the client will happen every other week, starting this Monday."` },
            answers: [4],
            explanation: `"Every other week" = semana sim, semana não (a cada duas semanas). Em 8 semanas, contando esta: semanas 1, 3, 5 e 7 = 4 reuniões.`,
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: `Você quer dizer "Assumi o projeto quando a Carla saiu da empresa". Qual frase está correta?`,
            options: [
              `"I assumed the project when Carla left the company."`,
              `"I took over the project when Carla left the company."`,
              `"I took off the project when Carla left the company."`,
              `"I assumed of the project when Carla left the company."`,
            ],
            correct: 1,
            explanation: `"Assume" é falso amigo: significa supor ("I assumed the data was in UTC"). Assumir uma responsabilidade é "take over" (ou "take on"). "Take off" é decolar ou tirar (uma roupa).`,
          },
          {
            kind: 'answer', difficulty: 'hard',
            prompt: `O slide do cliente mostra "Orders +6% QoQ". Escreva a sigla QoQ por extenso em inglês.`,
            answers: ['quarter over quarter', 'quarter-over-quarter', 'quarter on quarter', 'quarter-on-quarter'],
            explanation: `QoQ = quarter over quarter: comparação com o trimestre imediatamente anterior. Parecidas: MoM (month over month) e YoY (year over year, mesmo período do ano anterior).`,
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: `A receita cresceu 10% em Q1 e mais 10% em Q2 (sobre o valor de Q1). Qual frase para o relatório final está correta?`,
            options: [
              `"Revenue grew by 20% over the first half of the year."`,
              `"Revenue grew by 21% over the first half of the year."`,
              `"Revenue grew by 10% over the first half of the year."`,
              `"Revenue doubled over the first half of the year."`,
            ],
            correct: 1,
            explanation: `Crescimentos sucessivos se multiplicam, não se somam: 1.10 × 1.10 = 1.21, ou seja, +21% no semestre. Somar (20%) é a armadilha clássica de crescimento composto.`,
          },
        ],
      },
    ],
  },
}
