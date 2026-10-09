import type { ContentExtra } from './apply.ts'

const K = 'kingdom'

export const extra: ContentExtra = {
  exercises: {
    // ───────────────────────── Planejamento ─────────────────────────
    'proj-planning-m1': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'O dono da rede de academias pede "um relatório com tudo sobre os alunos". Qual pergunta você deve fazer a ele ANTES de abrir qualquer dado?',
        options: [
          'Qual ferramenta de BI a empresa prefere?',
          'Que decisão você precisa tomar nos próximos meses e o que faria de diferente dependendo do resultado?',
          'Quantas tabelas existem no banco de dados?',
          'Você prefere gráficos de barras ou de pizza?',
        ],
        correct: 1,
        explanation: 'Perguntar pela decisão (e pelo que mudaria com cada resultado) transforma um pedido vago em um problema com objetivo. Ferramenta, tabelas e formato vêm depois.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'A diretoria quer reduzir o cancelamento de novatos de 28% para 21% em 6 meses. Qual é a redução relativa pretendida, em %? (responda só o número)',
        answers: [25],
        explanation: 'Redução relativa = (28 - 21) / 28 = 7 / 28 = 0,25 = 25%. Em pontos percentuais a queda é de 7 p.p.; deixar claro qual dos dois a meta usa evita mal-entendidos na hora de avaliar o resultado.',
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: 'O dono diz: "quero aumentar a satisfação dos alunos". Qual reformulação deixa o objetivo mensurável e ligado a uma decisão?',
        options: [
          'Fazer os alunos ficarem mais felizes este ano',
          'Medir o NPS trimestral por unidade, identificar as 2 unidades com menor NPS e decidir onde investir primeiro em reforma e atendimento, com meta de +10 pontos em 6 meses',
          'Enviar uma pesquisa para todos os alunos e ver o que aparece',
          'Criar um dashboard com todos os dados de satisfação disponíveis',
        ],
        correct: 1,
        explanation: 'Um objetivo bom tem métrica definida (NPS), recorte (unidade), decisão (onde investir), meta e prazo. "Ver o que aparece" e "todos os dados" não dizem quando o projeto terminou nem se deu certo.',
      },
    ],
    'proj-planning-m2': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'Na metade do projeto, um gerente pede para incluir a análise de vendas de suplementos na lanchonete. O que fazer?',
        options: [
          'Aceitar na hora para agradar o gerente',
          'Recusar sem conversar, porque não estava no plano',
          'Registrar o pedido, avaliar com a patrocinadora o impacto no prazo e decidir junto: trocar por outro item, adiar para uma próxima entrega ou ajustar o prazo',
          'Fazer escondido no fim de semana para não atrasar',
        ],
        correct: 2,
        explanation: 'Mudança de escopo é decisão de quem patrocina o projeto, não de quem pede. Registrar e negociar troca, adiamento ou novo prazo evita o scope creep sem fechar a porta para ideias boas.',
      },
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'Em uma matriz de poder x interesse, o time de TI tem alto poder sobre o projeto (controla o acesso aos dados), mas pouco interesse no resultado. Como lidar com ele?',
        options: [
          'Ignorar até o fim do projeto',
          'Manter satisfeito: alinhar cedo o que você precisa (acessos, extrações), respeitar o tempo deles e avisar sobre pedidos com antecedência',
          'Convidar para todas as reuniões semanais',
          'Tratar como tomador de decisão da recomendação final',
        ],
        correct: 1,
        explanation: 'Alto poder e baixo interesse = "manter satisfeito". Sem o TI os dados não chegam, mas eles não precisam opinar sobre a recomendação. Alinhar cedo evita que o acesso vire o gargalo.',
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: 'Faltam 3 semanas e há 4 pedidos na mesa. Usando prioridade por impacto na decisão x esforço, qual deve ficar como "fora do escopo" desta entrega?',
        context: {
          table: {
            caption: 'Pedidos avaliados',
            columns: ['Pedido', 'Impacto na decisão', 'Esforço'],
            rows: [
              ['A. Taxa de cancelamento em 3 meses por plano', 'Alto', 'Baixo'],
              ['B. Efeito da aula experimental no cancelamento', 'Alto', 'Médio'],
              ['C. Modelo preditivo de cancelamento por aluno', 'Médio', 'Muito alto'],
              ['D. Definir com a diretoria o que é "cancelamento"', 'Alto', 'Baixo'],
            ],
          },
        },
        options: [
          'A. Taxa de cancelamento em 3 meses por plano',
          'B. Efeito da aula experimental no cancelamento',
          'C. Modelo preditivo de cancelamento por aluno',
          'D. Definir com a diretoria o que é "cancelamento"',
        ],
        correct: 2,
        explanation: 'O modelo preditivo tem impacto menor na decisão atual e esforço muito alto para 3 semanas. Ele é um bom "próximo passo", enquanto A, B e D respondem diretamente à pergunta com esforço viável.',
      },
    ],
    'proj-planning-m3': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'Para testar a hipótese "alunos com aula experimental cancelam menos", qual combinação de dados é necessária?',
        options: [
          'Só a lista de alunos ativos hoje',
          'Data de matrícula, se fez aula experimental (sim/não) e data de cancelamento (ou indicação de que continua ativo) de cada aluno',
          'O faturamento mensal de cada unidade',
          'A opinião dos professores sobre a aula experimental',
        ],
        correct: 1,
        explanation: 'Para comparar grupos você precisa do atributo que define o grupo (aula experimental) e do desfecho no tempo certo (cancelou em até 3 meses depois da matrícula). Alunos ativos hoje escondem quem já saiu.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'Teste rápido da hipótese: dos 300 novatos que fizeram aula experimental, 54 cancelaram em até 3 meses; dos 200 que não fizeram, 70 cancelaram. Qual é a diferença entre as taxas, em pontos percentuais? (responda só o número, positivo)',
        answers: [17],
        explanation: 'Com aula: 54 / 300 = 18%. Sem aula: 70 / 200 = 35%. Diferença = 35 - 18 = 17 p.p. A hipótese é sustentada, mas lembre: quem escolhe fazer a aula pode já ser mais engajado (associação, não prova de causa).',
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: 'No project charter, qual "critério de sucesso" é o mais bem escrito?',
        options: [
          'O projeto será um sucesso se a diretoria gostar',
          'Entregar análise e dashboard até 30/06 respondendo à taxa de cancelamento em 3 meses por unidade e plano, validada pela diretora de operações, com uma recomendação sobre o programa de novatos',
          'Fazer o máximo de gráficos possível',
          'Usar Python, SQL e Power BI',
        ],
        correct: 1,
        explanation: 'Um critério de sucesso diz o que será entregue, até quando, quem valida e qual decisão será apoiada. Gosto pessoal, quantidade de gráficos e ferramentas não indicam se o problema foi resolvido.',
      },
    ],

    // ───────────────────────── Dados ─────────────────────────
    'proj-data-m1': [
      {
        dataset: K, difficulty: 'medium',
        prompt: 'Registre no dicionário o período coberto pela tabela sales: mostre data_inicial (primeira sale_date), data_final (última sale_date) e dias_com_venda (quantidade de datas distintas com venda).',
        expectedColumns: ['data_inicial', 'data_final', 'dias_com_venda'],
        solution: 'SELECT MIN(sale_date) AS data_inicial, MAX(sale_date) AS data_final, COUNT(DISTINCT sale_date) AS dias_com_venda FROM sales',
      },
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'A tabela returns tem return_id, sale_id, returned_on, reason e refund. Cada sale_id aparece no máximo uma vez. Como descrever a relação entre sales e returns no dicionário de dados?',
        options: [
          'Muitos para muitos: uma venda tem várias devoluções e uma devolução tem várias vendas',
          'Um para zero ou um: cada venda pode ter no máximo uma devolução, ligada por sale_id',
          'Não há relação entre as tabelas',
          'Um para muitos: cada devolução tem várias vendas',
        ],
        correct: 1,
        explanation: 'returns.sale_id aponta para sales.sale_id e não se repete, então cada venda tem 0 ou 1 devolução. Saber isso garante que um LEFT JOIN de sales com returns não duplica vendas.',
      },
      {
        dataset: K, difficulty: 'hard',
        prompt: "Descubra onde podem aparecer valores ausentes: consultando information_schema.columns, liste table_name e column_name de todas as colunas que aceitam nulo (is_nullable = 'YES') nas tabelas do schema 'public'.",
        expectedColumns: ['table_name', 'column_name'],
        solution: "SELECT table_name, column_name FROM information_schema.columns WHERE table_schema = 'public' AND is_nullable = 'YES'",
      },
    ],
    'proj-data-m2': [
      {
        dataset: K, difficulty: 'medium',
        prompt: 'Meça a completude do cadastro de clientes: mostre total_clientes (número de linhas de customers) e clientes_sem_cidade (quantos têm city nula).',
        expectedColumns: ['total_clientes', 'clientes_sem_cidade'],
        solution: 'SELECT COUNT(*) AS total_clientes, COUNT(*) - COUNT(city) AS clientes_sem_cidade FROM customers',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'O perfil da coluna reason da tabela returns deu o resultado abaixo. Qual percentual das devoluções está sem motivo registrado? (2 casas decimais)',
        context: {
          table: {
            caption: 'Devoluções por motivo',
            columns: ['reason', 'qtd'],
            rows: [['Defeito', 3], ['Arrependimento', 2], ['Produto errado', 2], ['Atraso na entrega', 1], [null, 3]],
          },
        },
        answers: [27.27, 27.3],
        explanation: 'Total = 3 + 2 + 2 + 1 + 3 = 11 devoluções; sem motivo = 3. 3 / 11 = 27,27%. Mais de um quarto sem motivo limita qualquer conclusão sobre as causas: isso vai para a seção de problemas de qualidade.',
      },
      {
        dataset: K, difficulty: 'hard',
        prompt: 'Teste a consistência das vendas em uma linha: vendas_verificadas (número de vendas), total_inconsistente (quantas vendas têm total diferente de quantity * unit_price) e preco_diferente_catalogo (quantas têm unit_price diferente do unit_price do produto em products).',
        expectedColumns: ['vendas_verificadas', 'total_inconsistente', 'preco_diferente_catalogo'],
        solution: 'SELECT COUNT(*) AS vendas_verificadas, SUM(CASE WHEN s.total <> s.quantity * s.unit_price THEN 1 ELSE 0 END) AS total_inconsistente, SUM(CASE WHEN s.unit_price <> p.unit_price THEN 1 ELSE 0 END) AS preco_diferente_catalogo FROM sales s JOIN products p ON p.product_id = s.product_id',
      },
    ],
    'proj-data-m3': [
      {
        dataset: K, difficulty: 'medium',
        prompt: 'Documente o prazo das devoluções: para cada devolução mostre return_id, sale_date (data da venda), returned_on e dias (dias entre a venda e a devolução).',
        expectedColumns: ['return_id', 'sale_date', 'returned_on', 'dias'],
        solution: 'SELECT r.return_id, s.sale_date, r.returned_on, r.returned_on - s.sale_date AS dias FROM returns r JOIN sales s ON s.sale_id = r.sale_id',
      },
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'Uma devolução de junho se refere a uma venda de maio. Para o faturamento líquido mensal, o conselho decidiu descontar o reembolso no mês da VENDA. O que deve ir para o dicionário de dados?',
        options: [
          'Nada, isso é óbvio para qualquer pessoa',
          'A regra explícita: "reembolsos são atribuídos ao mês da venda original (sale_date), não ao mês da devolução (returned_on)", com o motivo da escolha',
          'Apenas o nome da coluna returned_on',
          'Uma nota dizendo que devoluções devem ser ignoradas',
        ],
        correct: 1,
        explanation: 'As duas regras são válidas e dão números mensais diferentes. Registrar qual foi escolhida (e por quê) evita que outra análise "não bata" e gere discussão sobre o número em vez da decisão.',
      },
      {
        dataset: K, difficulty: 'hard',
        prompt: "Resuma as devoluções por tipo: tipo ('total' quando refund é igual ao total da venda, 'parcial' caso contrário), qtd_devolucoes e valor_reembolsado (soma de refund).",
        expectedColumns: ['tipo', 'qtd_devolucoes', 'valor_reembolsado'],
        solution: "SELECT CASE WHEN r.refund = s.total THEN 'total' ELSE 'parcial' END AS tipo, COUNT(*) AS qtd_devolucoes, SUM(r.refund) AS valor_reembolsado FROM returns r JOIN sales s ON s.sale_id = r.sale_id GROUP BY 1",
      },
    ],

    // ───────────────────────── Análise ─────────────────────────
    'proj-analysis-m1': [
      {
        dataset: K, ordered: true, difficulty: 'medium',
        prompt: "Decomponha a tendência: por mês mostre mes (formato 'YYYY-MM'), qtd_vendas (número de vendas) e ticket_medio (média de total arredondada para 2 casas), em ordem cronológica.",
        expectedColumns: ['mes', 'qtd_vendas', 'ticket_medio'],
        solution: "SELECT to_char(sale_date, 'YYYY-MM') AS mes, COUNT(*) AS qtd_vendas, ROUND(AVG(total), 2) AS ticket_medio FROM sales GROUP BY 1 ORDER BY 1",
      },
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'Compare trimestres: qual foi a variação percentual do faturamento do 2º trimestre (abril a junho) em relação ao 1º trimestre (janeiro a março)? (2 casas decimais, com sinal negativo se for queda)',
        context: {
          table: {
            caption: 'Faturamento mensal de Eldoria',
            columns: ['mes', 'faturamento'],
            rows: [['2026-01', 6474.8], ['2026-02', 5842.8], ['2026-03', 6940.0], ['2026-04', 5442.9], ['2026-05', 4735.2], ['2026-06', 6716.0]],
          },
        },
        answers: [-12.27, -12.3],
        explanation: 'T1 = 6.474,80 + 5.842,80 + 6.940,00 = 19.257,60. T2 = 5.442,90 + 4.735,20 + 6.716,00 = 16.894,10. (16.894,10 - 19.257,60) / 19.257,60 = -12,27%. Agrupar meses suaviza a oscilação mensal e mostra a direção da tendência.',
      },
      {
        dataset: K, ordered: true, difficulty: 'hard',
        prompt: "Mostre a tendência já descontando devoluções: por mês da venda, mes ('YYYY-MM'), faturamento_bruto (soma de total), reembolsos (soma de refund das vendas do mês, 0 se não houver) e faturamento_liquido (bruto - reembolsos), em ordem cronológica.",
        expectedColumns: ['mes', 'faturamento_bruto', 'reembolsos', 'faturamento_liquido'],
        solution: "SELECT to_char(s.sale_date, 'YYYY-MM') AS mes, SUM(s.total) AS faturamento_bruto, COALESCE(SUM(r.refund), 0) AS reembolsos, SUM(s.total) - COALESCE(SUM(r.refund), 0) AS faturamento_liquido FROM sales s LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY 1 ORDER BY 1",
      },
    ],
    'proj-analysis-m2': [
      {
        dataset: K, ordered: true, difficulty: 'medium',
        prompt: 'Para cada categoria mostre categoria, unidades (soma de quantity) e participacao (% do faturamento total do reino, arredondado para 2 casas), da maior participação para a menor.',
        expectedColumns: ['categoria', 'unidades', 'participacao'],
        solution: 'SELECT p.category AS categoria, SUM(s.quantity) AS unidades, ROUND(100 * SUM(s.total) / (SELECT SUM(total) FROM sales), 2) AS participacao FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category ORDER BY participacao DESC',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'Qual percentual do faturamento total vem das duas categorias de maior ticket (Armaduras e Artefatos) somadas? (2 casas decimais)',
        context: {
          table: {
            caption: 'Faturamento por categoria',
            columns: ['categoria', 'faturamento'],
            rows: [['Armaduras', 11508.0], ['Artefatos', 9485.0], ['Armas', 7670.0], ['Poções', 4274.1], ['Pergaminhos', 3214.6]],
          },
        },
        answers: [58.07, 58.1],
        explanation: 'Total = 36.151,70. Armaduras + Artefatos = 20.993,00. 20.993 / 36.151,70 = 58,07%. Duas categorias concentram mais da metade do valor: um risco a monitorar (dependência) e um foco para estoque e promoção.',
      },
      {
        dataset: K, difficulty: 'hard',
        prompt: 'Compare as regiões de forma justa: para cada região das lojas mostre regiao, faturamento (soma de total), qtd_clientes (clientes distintos que compraram ali) e faturamento_por_cliente (faturamento / qtd_clientes, arredondado para 2 casas).',
        expectedColumns: ['regiao', 'faturamento', 'qtd_clientes', 'faturamento_por_cliente'],
        solution: 'SELECT st.region AS regiao, SUM(s.total) AS faturamento, COUNT(DISTINCT s.customer_id) AS qtd_clientes, ROUND(SUM(s.total) / COUNT(DISTINCT s.customer_id), 2) AS faturamento_por_cliente FROM sales s JOIN stores st ON st.store_id = s.store_id GROUP BY st.region',
      },
    ],
    'proj-analysis-m3': [
      {
        dataset: K, difficulty: 'medium',
        prompt: 'Para cada categoria de produto, mostre categoria, faturamento_bruto (soma de total), reembolsos (soma de refund, 0 se não houver) e faturamento_liquido (bruto - reembolsos).',
        expectedColumns: ['categoria', 'faturamento_bruto', 'reembolsos', 'faturamento_liquido'],
        solution: 'SELECT p.category AS categoria, SUM(s.total) AS faturamento_bruto, COALESCE(SUM(r.refund), 0) AS reembolsos, SUM(s.total) - COALESCE(SUM(r.refund), 0) AS faturamento_liquido FROM sales s JOIN products p ON p.product_id = s.product_id LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY p.category',
      },
      {
        kind: 'answer', difficulty: 'medium',
        prompt: 'Com base na tabela abaixo, qual categoria tem a maior taxa de reembolso (reembolsos / faturamento bruto)? Escreva o nome da categoria.',
        context: {
          table: {
            caption: 'Bruto e reembolsos por categoria',
            columns: ['categoria', 'faturamento_bruto', 'reembolsos'],
            rows: [['Armaduras', 11508.0, 292.0], ['Armas', 7670.0, 620.0], ['Artefatos', 9485.0, 1650.0], ['Pergaminhos', 3214.6, 383.8], ['Poções', 4274.1, 171.2]],
          },
        },
        answers: ['Artefatos', 'artefatos'],
        explanation: 'Artefatos: 1.650 / 9.485 = 17,4%, contra 12% de Pergaminhos, 8% de Armas e menos de 4% nas demais. O valor absoluto de reembolso também é o maior, mas é a taxa que permite comparar categorias de tamanhos diferentes.',
      },
      {
        dataset: K, ordered: true, difficulty: 'hard',
        prompt: 'Monte o ranking de alerta: para cada loja mostre store_id, loja (nome da loja) e taxa_reembolso (100 * reembolsos / faturamento bruto, arredondado para 2 casas; reembolso 0 quando não houver), da maior taxa para a menor.',
        expectedColumns: ['store_id', 'loja', 'taxa_reembolso'],
        solution: 'SELECT s.store_id, st.name AS loja, ROUND(100 * COALESCE(SUM(r.refund), 0) / SUM(s.total), 2) AS taxa_reembolso FROM sales s JOIN stores st ON st.store_id = s.store_id LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY s.store_id, st.name ORDER BY taxa_reembolso DESC',
      },
    ],

    // ───────────────────────── Dashboard ─────────────────────────
    'proj-dashboard-m1': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'Qual destas é uma métrica de vaidade para o gerente de operações que acompanha as entregas?',
        options: [
          '% de pedidos entregues no prazo',
          'Número total de pedidos já entregues desde a fundação da empresa',
          'Prazo médio de entrega em dias',
          'Pedidos atrasados em aberto hoje',
        ],
        correct: 1,
        explanation: 'Um total acumulado desde sempre só cresce e não indica se a operação está melhor ou pior agora. Métricas acionáveis mostram o estado atual e mudam quando o desempenho muda.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'O % de entregas no prazo foi 85,72% em setembro e 88,10% em agosto. Qual variação, em pontos percentuais, o cartão deve mostrar? (2 casas decimais, com sinal)',
        answers: [-2.38],
        explanation: '85,72 - 88,10 = -2,38 p.p. Para indicadores que já são percentuais, mostre a variação em pontos percentuais; "-2,7%" (variação relativa) confunde o leitor.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'hard',
        prompt: 'A meta é 90% de entregas no prazo. Em outubro foram entregues 2.400 pedidos. No mínimo, quantos precisam chegar no prazo para o cartão ficar verde?',
        answers: [2160],
        explanation: '90% de 2.400 = 2.160 pedidos. Traduzir a meta percentual em quantidade ajuda a operação a planejar: com 2.100 no prazo (87,5%), faltariam 60 entregas.',
      },
    ],
    'proj-dashboard-m2': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'Você quer mostrar quantos pedidos atrasados cada uma das 8 transportadoras teve no mês. Qual visual usar?',
        options: [
          'Gráfico de pizza com 8 fatias',
          'Barras horizontais ordenadas da transportadora com mais atrasos para a com menos',
          'Gráfico de linha com uma transportadora por ponto',
          'Mapa de calor com uma única linha',
        ],
        correct: 1,
        explanation: 'Comparar categorias é trabalho de barras. Ordenar do maior para o menor mostra o ranking de imediato, e as barras horizontais deixam os nomes legíveis.',
      },
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'Para que serve um filtro (segmentação) de período e região no topo do painel?',
        options: [
          'Para deixar o painel mais colorido',
          'Para que o usuário investigue o próprio recorte sem precisar de uma versão nova do dashboard, mantendo todos os visuais sincronizados',
          'Para esconder os dados ruins da diretoria',
          'Para substituir os KPIs',
        ],
        correct: 1,
        explanation: 'Filtros dão autonomia: o gerente da região Sul vê os números dele no mesmo painel. Coloque-os em lugar previsível e mostre claramente qual filtro está ativo.',
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: 'O painel mostra o % de entregas no prazo por mês em um gráfico de linha com o eixo Y indo de 84% a 90%. A queda de 88% para 86% parece um desastre. Qual o ajuste correto?',
        options: [
          'Trocar por um gráfico de pizza',
          'Manter, porque o eixo cortado destaca o problema',
          'Deixar claro o intervalo do eixo e adicionar a linha de meta e o rótulo dos valores, para que o leitor dimensione a variação; em gráficos de barras, o eixo sempre começa em zero',
          'Remover o eixo Y para ninguém reparar',
        ],
        correct: 2,
        explanation: 'Em linhas, um eixo ajustado é aceitável para ver variações, desde que esteja explícito e com referência (meta, rótulos). Em barras, o comprimento representa o valor, então o eixo deve começar em zero para não distorcer.',
      },
    ],
    'proj-dashboard-m3': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'Antes de publicar, você testa o dashboard. Qual verificação é a mais importante?',
        options: [
          'Conferir se a fonte das letras é a mais moderna',
          'Reconciliar os KPIs com uma fonte independente (ex.: o total do mês com a consulta SQL ou o relatório oficial) e testar os filtros',
          'Ver se há pelo menos 15 visuais',
          'Pedir para um amigo dizer se ficou bonito',
        ],
        correct: 1,
        explanation: 'Um painel bonito com número errado destrói a confiança no projeto inteiro. Reconciliar os totais com outra fonte e testar os filtros pega erros de relacionamento e de medida.',
      },
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'Seu painel publicado vai ser atualizado mensalmente. O que deve aparecer nele para o leitor confiar nos números?',
        options: [
          'O nome do seu professor',
          'A data da última atualização dos dados e a fonte, de preferência no cabeçalho ou rodapé',
          'O código DAX completo de todas as medidas',
          'Uma foto sua',
        ],
        correct: 1,
        explanation: 'Sem data de atualização, o leitor não sabe se está vendo o mês atual ou dados velhos. Fonte e data são parte da credibilidade do painel.',
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: 'Você quer publicar no portfólio um dashboard feito no trabalho, com dados de clientes da empresa. Qual é o caminho correto?',
        options: [
          'Usar "Publicar na Web" com os dados reais, já que o link é difícil de adivinhar',
          'Recriar o painel com dados públicos ou anonimizados/sintéticos, sem nada confidencial, e mostrar a mesma lógica e o mesmo design no portfólio',
          'Tirar prints com os nomes dos clientes visíveis',
          'Enviar o .pbix original para os recrutadores',
        ],
        correct: 1,
        explanation: '"Publicar na Web" deixa o painel aberto para qualquer pessoa, e dados de clientes são confidenciais (e pessoais, pela LGPD). Recriar com dados públicos ou sintéticos mostra a habilidade sem expor a empresa.',
      },
    ],

    // ───────────────────────── Portfólio ─────────────────────────
    'proj-portfolio-m1': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'Qual destes itens NÃO deve ser commitado no repositório público do projeto?',
        options: [
          'requirements.txt com as bibliotecas usadas',
          'O arquivo .env com a senha do banco de dados',
          'A pasta sql/ com as consultas numeradas',
          'O README.md',
        ],
        correct: 1,
        explanation: 'Arquivos com credenciais (.env, chaves de API, senhas) devem ficar no .gitignore. Se precisar mostrar quais variáveis existem, publique um .env.example sem os valores.',
      },
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'Para quem clonar o repositório conseguir rodar seus notebooks com as mesmas versões de pandas e matplotlib, o que você inclui?',
        options: [
          'Um print da tela do seu computador',
          'Um requirements.txt (ou environment.yml) com as bibliotecas e versões, e no README o comando pip install -r requirements.txt',
          'Nada, cada pessoa descobre sozinha',
          'O executável do Python dentro do repositório',
        ],
        correct: 1,
        explanation: 'Listar dependências com versão torna o projeto reproduzível. Sem isso, uma atualização de biblioteca pode quebrar seu código na máquina de quem avalia.',
      },
      {
        kind: 'answer', difficulty: 'hard',
        prompt: 'Seu projeto analisa o churn de assinaturas de streaming. Seguindo a convenção de nome em kebab-case (minúsculas, palavras separadas por hífen, sem acento), escreva um nome de repositório com as palavras "analise", "churn" e "streaming", nessa ordem.',
        answers: ['analise-churn-streaming', 'analise-de-churn-streaming', 'analise-churn-de-streaming', 'analise-de-churn-de-streaming', 'analise-churn-no-streaming', 'analise-do-churn-streaming'],
        explanation: 'analise-churn-streaming: tudo minúsculo, sem acento e com hífens. Nomes assim ficam legíveis na URL e dizem do que o projeto trata antes mesmo de abrir o README.',
      },
    ],
    'proj-portfolio-m2': [
      {
        kind: 'answer', difficulty: 'medium',
        prompt: 'Você já usou git add e quer gravar a alteração no histórico com a mensagem "Adiciona dicionário de dados". Qual comando completo você executa?',
        answers: [
          'git commit -m "Adiciona dicionário de dados"',
          "git commit -m 'Adiciona dicionário de dados'",
          'git commit -m "Adiciona dicionario de dados"',
          "git commit -m 'Adiciona dicionario de dados'",
        ],
        explanation: 'git commit -m "mensagem" grava o que está na staging area no histórico local. Para enviar ao GitHub, falta o git push.',
      },
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'Você quer testar uma nova versão do dashboard sem mexer na versão que está funcionando. Qual é a prática recomendada no Git?',
        options: [
          'Copiar a pasta inteira do projeto como "projeto-final-v2-agora-vai"',
          'Criar uma branch (git switch -c novo-dashboard), trabalhar nela e, quando estiver pronta, fazer o merge (ou abrir um pull request) para a main',
          'Apagar a versão antiga e torcer para dar certo',
          'Fazer as alterações direto no GitHub pelo navegador, sem commits',
        ],
        correct: 1,
        explanation: 'Branches isolam experimentos: a main continua estável, e o merge ou pull request integra a mudança quando ela estiver pronta, com o histórico completo.',
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: 'Ao rodar git push, o Git recusa com "Updates were rejected because the remote contains work that you do not have locally". O que isso significa e o que fazer?',
        options: [
          'O repositório foi apagado; crie outro',
          'Alguém (ou você, por outra máquina/navegador) enviou commits que você não tem; rode git pull, resolva conflitos se houver e então faça o push',
          'Use sempre git push --force para resolver',
          'Sua internet caiu; tente amanhã',
        ],
        correct: 1,
        explanation: 'O remoto tem commits mais novos. git pull traz e integra essas mudanças; depois o push funciona. --force apagaria o trabalho do remoto e deve ser evitado em branches compartilhadas.',
      },
    ],
    'proj-portfolio-m3': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'Qual abertura de README faz o recrutador entender o projeto em 30 segundos?',
        options: [
          '"Este é meu projeto de dados. Espero que gostem!"',
          '"Analisei 120 mil pedidos de um e-commerce para entender atrasos de entrega: 3 transportadoras concentram 64% dos atrasos; trocar a rota do Nordeste pode reduzir o prazo médio em 2 dias."',
          '"Projeto feito com Python, pandas, matplotlib, seaborn, numpy, SQL e Power BI."',
          '"Para instalar, rode pip install -r requirements.txt."',
        ],
        correct: 1,
        explanation: 'A melhor abertura diz o problema, o tamanho dos dados, o principal achado em número e a recomendação. Ferramentas e instalação são importantes, mas vêm depois.',
      },
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'Como mostrar o dashboard dentro do README de forma que o recrutador veja o resultado mesmo sem clicar em nada?',
        options: [
          'Colocar só o link do arquivo .pbix',
          'Incluir um print ou GIF salvo na pasta images/ com ![Dashboard](images/dashboard.png) e, logo abaixo, o link para a versão publicada',
          'Descrever o dashboard em 5 parágrafos de texto',
          'Pedir que o recrutador entre em contato para ver',
        ],
        correct: 1,
        explanation: 'A imagem aparece direto na página do GitHub, e o link permite explorar a versão interativa. Use caminhos relativos para a imagem funcionar no repositório.',
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: 'Qual seção de "Limitações" está mais bem escrita para o README?',
        options: [
          '"O projeto não tem limitações."',
          '"Os dados cobrem só 2023 e só vendas online; 8% dos pedidos não têm região e foram excluídos; os resultados mostram associação, não causa. Próximo passo: incluir dados de 2024 e testar a mudança de rota em um piloto."',
          '"Poderia ser melhor se eu tivesse mais tempo."',
          '"Os dados são ruins, então não confie nos resultados."',
        ],
        correct: 1,
        explanation: 'Boas limitações são específicas (período, cobertura, quantidade excluída, tipo de conclusão) e apontam o próximo passo. Isso mostra maturidade e aumenta a confiança no que você afirma.',
      },
    ],

    // ───────────────────────── Projeto Final ─────────────────────────
    'proj-final-m1': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'No projeto da farmácia, quem deve validar a definição de "perda por vencimento" (produto descartado, devolvido ao fornecedor com desconto, ou ambos)?',
        options: [
          'Ninguém, você define sozinho',
          'O responsável pela decisão (ex.: diretor de operações/compras) junto com quem conhece o processo de descarte, antes de começar a análise',
          'O time de marketing',
          'O recrutador que vai ver seu portfólio',
        ],
        correct: 1,
        explanation: 'A definição da métrica muda o tamanho do problema. Quem decide e quem conhece o processo precisam concordar com ela antes, para o resultado não ser contestado no fim.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'A diretoria quer reduzir a taxa de perda por vencimento de 3,00% para 2,25% no próximo trimestre, com o mesmo estoque médio de R$ 620.000. Qual o valor máximo de perda, em reais, que atinge a meta?',
        answers: [13950],
        explanation: '2,25% de 620.000 = 13.950 reais. Comparado aos R$ 18.600 atuais, a meta exige reduzir as perdas em R$ 4.650 por trimestre: um número concreto para o plano de ação.',
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: 'Você tem 4 semanas. Qual escopo é o mais adequado para a primeira entrega do projeto da farmácia?',
        options: [
          'Sistema completo de previsão de demanda para todos os 8.000 produtos, com integração ao ERP',
          'Diagnóstico das perdas por produto e loja nos últimos 12 meses, dashboard de acompanhamento e recomendação de redistribuição para os 50 produtos de maior perda; previsão de demanda registrada como próximo passo',
          'Somente um gráfico com a perda total do ano',
          'Pesquisa de satisfação com os clientes das farmácias',
        ],
        correct: 1,
        explanation: 'O escopo bom resolve a pergunta principal no prazo e concentra a ação onde está o maior impacto (regra de Pareto). Previsão completa é valiosa, mas não cabe em 4 semanas e fica como fase 2.',
      },
    ],
    'proj-final-m2': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'Qual título de slide funciona melhor em uma apresentação executiva?',
        options: [
          '"Análise de perdas"',
          '"3 lojas concentram 70% das perdas por vencimento: redistribuir o estoque delas pode economizar R$ 6,5 mil por trimestre"',
          '"Gráfico 4"',
          '"Resultados da consulta SQL"',
        ],
        correct: 1,
        explanation: 'Títulos-conclusão (action titles) dizem a mensagem do slide. Quem lê só os títulos já entende a história e a recomendação.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'A redistribuição economiza R$ 6.510 por trimestre e custa R$ 9.000 de implantação (sistema e treinamento), mais nada depois. Em quantos trimestres o investimento se paga? (2 casas decimais)',
        answers: [1.38],
        explanation: '9.000 / 6.510 = 1,38 trimestre, ou seja, pouco mais de 4 meses. O payback curto é um argumento forte para a diretoria aprovar o piloto.',
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: 'Durante a apresentação, o diretor financeiro questiona: "como sabemos que a perda caiu por causa da redistribuição e não por sazonalidade?". Qual proposta responde melhor?',
        options: [
          'Garantir que foi a redistribuição, porque a análise está certa',
          'Propor um piloto: aplicar a redistribuição em parte das lojas de maior perda e manter outras semelhantes como grupo de comparação no mesmo período, medindo a taxa de perda nos dois grupos',
          'Comparar este trimestre com o trimestre passado e pronto',
          'Dizer que sazonalidade não existe em farmácias',
        ],
        correct: 1,
        explanation: 'Um grupo de comparação no mesmo período neutraliza sazonalidade e outros efeitos externos. Assim a diferença entre os grupos estima o efeito da ação, e a diretoria decide com evidência.',
      },
    ],
    'proj-final-m3': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'Antes de enviar o link do projeto a um recrutador, qual checagem final é a mais útil?',
        options: [
          'Contar quantas linhas de código o projeto tem',
          'Abrir o repositório e o dashboard em uma janela anônima, ler o README como se fosse outra pessoa e seguir as instruções de reprodução do zero',
          'Trocar as cores do dashboard',
          'Adicionar mais 10 bibliotecas no requirements.txt',
        ],
        correct: 1,
        explanation: 'Ver o projeto como um estranho revela links quebrados, painéis que pedem login e passos faltando no "como reproduzir". É o teste mais próximo do que o recrutador vai viver.',
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: 'Em uma entrevista pedem: "me conte sobre seu projeto em 1 minuto". Qual estrutura usar?',
        options: [
          'Listar as ferramentas usadas, uma por uma',
          'Contexto e pergunta de negócio → o que você fez (dados, análise, dashboard) → o principal resultado em número e a recomendação → o que aprendeu ou faria diferente',
          'Contar a história de como você começou a estudar dados',
          'Explicar linha a linha a consulta SQL mais difícil',
        ],
        correct: 1,
        explanation: 'É a lógica do README e da apresentação executiva em versão falada: problema, ação, resultado e aprendizado. Detalhes técnicos entram se o entrevistador pedir.',
      },
      {
        kind: 'deliverable', evidence: 'text', difficulty: 'hard',
        prompt: 'Escreva o roteiro do pitch de 1 minuto do SEU projeto, para usar em entrevistas e no LinkedIn. Cole o texto.',
        checklist: [
          'Primeira frase com o contexto e a pergunta de negócio',
          'O que você fez: dados usados (fonte e tamanho), análise e dashboard',
          'O principal resultado com número e a recomendação',
          'Uma limitação ou aprendizado e o que faria como próximo passo',
          'No máximo 150 palavras (cerca de 1 minuto falado)',
        ],
      },
    ],
  },

  exam: {
    'proj-planning': [
      { prompt: 'Qual é a diferença entre uma meta de redução de 5 pontos percentuais e uma de 5% em uma taxa de cancelamento de 20%?', options: ['Nenhuma, são a mesma coisa', '5 p.p. leva a taxa a 15%; 5% relativo leva a 19%', '5 p.p. leva a 19%; 5% relativo leva a 15%', 'Pontos percentuais só valem para receita'], correct: 1, skill: 'Definição de métricas', explanation: '20 - 5 = 15% (pontos percentuais) e 20 × 0,95 = 19% (variação relativa). Escrever a meta sem ambiguidade evita discussões quando o resultado chegar.' },
      { prompt: 'Para que serve uma linha de base (baseline) no planejamento?', options: ['Para decorar o relatório', 'Para saber o valor atual da métrica e poder medir se a ação melhorou o resultado', 'Para substituir a pergunta de negócio', 'Para definir a cor do dashboard'], correct: 1, skill: 'Linha de base', explanation: 'Sem saber de onde se parte, é impossível dizer se o programa funcionou. A baseline é o "antes" da comparação.' },
      { prompt: 'Qual item NÃO costuma fazer parte de um project charter de análise de dados?', options: ['Pergunta de negócio e decisão apoiada', 'Escopo (dentro e fora) e prazo', 'O código SQL completo da análise', 'Stakeholders e critérios de sucesso'], correct: 2, skill: 'Project charter', explanation: 'O charter é escrito antes da análise e alinha objetivo, escopo, prazo e pessoas. O código é resultado do trabalho, não parte da abertura.' },
      { prompt: 'Um stakeholder com baixo poder e alto interesse no projeto (ex.: os gerentes de unidade que vão aplicar a ação) deve ser:', options: ['Ignorado', 'Mantido informado e ouvido, porque conhece a operação e vai executar a recomendação', 'Responsável por aprovar o orçamento', 'Tratado como dono dos dados'], correct: 1, skill: 'Stakeholders', explanation: 'Quem executa a ação traz contexto sobre o que é viável e precisa entender a recomendação. Mantê-lo informado aumenta a adoção.' },
      { prompt: 'O que é uma "métrica de proteção" (guardrail) em um projeto?', options: ['Uma métrica que não pode ser mostrada', 'Uma métrica secundária acompanhada para garantir que melhorar a principal não piore outra coisa importante', 'A senha do banco de dados', 'O KPI com a maior meta'], correct: 1, skill: 'Métricas de apoio', explanation: 'Reduzir cancelamento com descontos agressivos pode derrubar a receita por aluno. A métrica de proteção revela esse efeito colateral.' },
    ],
    'proj-data': [
      { prompt: 'A mesma venda aparece duas vezes na tabela, com o mesmo sale_id. Qual dimensão de qualidade foi violada?', options: ['Validade', 'Unicidade', 'Atualidade', 'Completude'], correct: 1, skill: 'Dimensões de qualidade', explanation: 'A chave deveria identificar uma única linha. Duplicatas inflam contagens e somas.' },
      { prompt: 'Qual consulta mostra quantas linhas têm city nula na tabela customers?', options: ['SELECT COUNT(city) FROM customers', 'SELECT COUNT(*) - COUNT(city) FROM customers', "SELECT COUNT(*) FROM customers WHERE city = 'NULL'", 'SELECT COUNT(*) FROM customers WHERE city = NULL'], correct: 1, skill: 'Perfil de nulos', explanation: 'COUNT(coluna) ignora nulos e COUNT(*) conta todas as linhas; a diferença é o número de nulos. "= NULL" nunca é verdadeiro: use IS NULL.' },
      { prompt: 'Por que registrar no dicionário a data de extração dos dados?', options: ['Por formalidade', 'Para saber até quando os dados valem, explicar diferenças com relatórios mais recentes e permitir reproduzir a análise', 'Porque o SQL exige', 'Para calcular a idade do analista'], correct: 1, skill: 'Dicionário de dados', explanation: 'Dados mudam com o tempo. Sem a data da extração, ninguém sabe por que seu número difere do sistema hoje.' },
      { prompt: 'Você vai juntar sales (uma linha por venda) com uma tabela de pagamentos que tem várias parcelas por venda. Qual o risco ao somar sales.total depois do JOIN?', options: ['Nenhum', 'O total de cada venda se repete em cada parcela e a soma fica inflada', 'O JOIN apaga as vendas sem pagamento automaticamente', 'Os valores ficam negativos'], correct: 1, skill: 'Granularidade', explanation: 'JOIN com uma tabela de granularidade mais fina multiplica as linhas. Agregue antes de juntar ou some a coluna no nível certo.' },
      { prompt: 'Qual é a melhor forma de tratar uma venda com quantity = -2 encontrada no perfil?', options: ['Trocar silenciosamente por 2', 'Investigar com quem conhece o sistema (pode ser estorno), decidir o tratamento e documentar a regra e quantas linhas foram afetadas', 'Apagar a tabela inteira', 'Ignorar, porque é só uma linha'], correct: 1, skill: 'Tratamento de inconsistências', explanation: 'Um valor "inválido" pode ter significado de negócio. Entender a causa antes de corrigir e documentar a decisão mantém a análise confiável.' },
    ],
    'proj-analysis': [
      { prompt: 'O faturamento caiu 13% de abril para maio. Antes de concluir que "as vendas pioraram", o que você deve verificar?', options: ['Nada, a queda é clara', 'Se a queda vem do número de vendas ou do ticket médio, e se há efeito de calendário (dias úteis, feriados, sazonalidade)', 'Se o gráfico é de linha ou de barras', 'Qual a cor da marca'], correct: 1, skill: 'Decomposição de métricas', explanation: 'Faturamento = quantidade × ticket. Decompor mostra onde está o problema, e o calendário pode explicar parte da variação.' },
      { prompt: 'O que é o Paradoxo de Simpson?', options: ['Um erro de SQL', 'Uma tendência que aparece nos grupos e se inverte quando os dados são agregados, por causa de diferenças de tamanho ou composição dos grupos', 'Um tipo de gráfico', 'Quando a média é igual à mediana'], correct: 1, skill: 'Armadilhas de agregação', explanation: 'Ao juntar grupos de tamanhos muito diferentes, o total pode contar outra história. Compare também dentro dos segmentos.' },
      { prompt: 'Duas categorias somam 58% do faturamento. Qual conclusão é a mais equilibrada?', options: ['As outras categorias devem ser eliminadas', 'Há concentração de receita: as duas merecem prioridade de estoque e atenção, e a dependência delas é um risco a monitorar', 'O faturamento está bem distribuído', 'É preciso dobrar o preço das duas categorias'], correct: 1, skill: 'Concentração e Pareto', explanation: 'Concentração indica onde está o valor, mas também um risco. A recomendação boa aproveita e protege, sem cortes precipitados.' },
      { prompt: 'Você calculou o ticket médio de um mês como a média dos tickets médios de cada loja. Qual o problema?', options: ['Nenhum', 'Lojas com poucas vendas pesam tanto quanto as grandes; o certo é faturamento total / número total de vendas', 'A média deveria ser arredondada', 'Ticket médio só existe por loja'], correct: 1, skill: 'Média de médias', explanation: 'Média de médias ignora o tamanho de cada grupo. Some numerador e denominador antes de dividir.' },
      { prompt: 'A loja 3 tem a maior taxa de reembolso (20%). Qual é o próximo passo de análise mais útil?', options: ['Fechar a loja', 'Abrir as devoluções da loja 3 por motivo, produto e vendedor para encontrar a origem antes de recomendar uma ação', 'Ignorar, porque ela fatura muito', 'Calcular a mediana do faturamento de todas as lojas'], correct: 1, skill: 'Análise de causa', explanation: 'Uma métrica fora do padrão é um sinal para investigar (drill-down). Recomendar sem entender a causa pode atacar o problema errado.' },
    ],
    'proj-dashboard': [
      { prompt: 'Quantos KPIs principais costumam caber bem na primeira linha de um dashboard executivo?', options: ['Todos os disponíveis', 'Cerca de 3 a 5, cada um com referência', 'Exatamente 1', 'Pelo menos 20'], correct: 1, skill: 'KPIs', explanation: 'Poucos indicadores, bem escolhidos e com contexto, permitem leitura em segundos. Excesso de números dilui a atenção.' },
      { prompt: 'Para mostrar a relação entre preço e quantidade vendida de 200 produtos, qual visual é o mais adequado?', options: ['Pizza', 'Gráfico de dispersão (scatter), com um ponto por produto', 'Gráfico de linha', 'Cartão'], correct: 1, skill: 'Escolha de visual', explanation: 'Dispersão mostra a relação entre duas variáveis numéricas e revela padrões e outliers.' },
      { prompt: 'Por que evitar gráficos de pizza 3D?', options: ['Porque são difíceis de fazer', 'Porque a perspectiva distorce o tamanho das fatias e dificulta a comparação correta', 'Porque não aceitam cores', 'Porque só funcionam com 2 categorias'], correct: 1, skill: 'Boas práticas visuais', explanation: 'O efeito 3D faz as fatias da frente parecerem maiores. Se precisar de partes de um todo, prefira barras ou uma pizza simples com poucas fatias.' },
      { prompt: 'Qual título de dashboard é o mais útil?', options: ['"Dashboard 1"', '"Entregas no prazo: setembro 2026 (atualizado em 01/10)"', '"Dados"', '"Relatório"'], correct: 1, skill: 'Título e contexto', explanation: 'O título deve dizer o tema, o período e a atualização, para o leitor saber o que está vendo.' },
      { prompt: 'Um gestor diz que o painel é bonito, mas que ele nunca o abre. Qual a causa mais provável?', options: ['Faltam cores', 'O painel não responde às perguntas que ele precisa para decidir no dia a dia', 'Tem poucos gráficos', 'A fonte é pequena'], correct: 1, skill: 'Público', explanation: 'Painéis são usados quando ajudam uma decisão recorrente. Valide as perguntas com o usuário antes de desenhar.' },
    ],
    'proj-portfolio': [
      { prompt: 'Qual comando cria uma cópia local de um repositório do GitHub?', options: ['git push', 'git clone <url>', 'git commit', 'git init <url>'], correct: 1, skill: 'Fluxo do Git', explanation: 'git clone baixa o repositório com todo o histórico. git init cria um repositório vazio novo.' },
      { prompt: 'Para que serve o comando git status?', options: ['Enviar arquivos ao GitHub', 'Mostrar quais arquivos foram modificados, quais estão na staging area e quais não são rastreados', 'Apagar o histórico', 'Criar uma branch'], correct: 1, skill: 'Fluxo do Git', explanation: 'git status é o painel do repositório: rode antes do add e do commit para conferir o que vai entrar.' },
      { prompt: 'Um arquivo já commitado foi adicionado depois ao .gitignore. O que acontece?', options: ['Ele é apagado do GitHub automaticamente', 'Ele continua rastreado; é preciso remover do índice (git rm --cached arquivo) e commitar, e ele continua no histórico antigo', 'O Git dá erro e não deixa commitar', 'Ele vira privado'], correct: 1, skill: '.gitignore', explanation: 'O .gitignore só vale para arquivos não rastreados. Para dados sensíveis já publicados, é preciso também limpar o histórico.' },
      { prompt: 'Qual licença é comum em projetos de portfólio para permitir que outros reutilizem o código com atribuição?', options: ['Nenhuma, sem licença tudo é livre', 'MIT', 'Copyright exclusivo sem permissão', 'LGPD'], correct: 1, skill: 'Publicação', explanation: 'Sem licença, o código fica com todos os direitos reservados. A MIT é simples e permissiva. LGPD é a lei de proteção de dados, não uma licença.' },
      { prompt: 'O que deixa um perfil do GitHub mais forte para uma vaga de analista júnior?', options: ['Muitos repositórios vazios', '2 ou 3 projetos completos fixados, com README claro, resultado em número e dashboard publicado, além de um README de perfil com resumo e contato', 'Commits todos os dias com "update"', 'Forks de projetos famosos sem alteração'], correct: 1, skill: 'Portfólio', explanation: 'Qualidade e clareza vencem quantidade. O recrutador precisa ver rapidamente o que você sabe fazer e com que resultado.' },
    ],
    'proj-final': [
      { prompt: 'O que é o "resumo executivo" de um projeto?', options: ['A lista de ferramentas usadas', 'Um texto curto que começa pela recomendação e pelo impacto, seguidos das evidências principais, limitações e próximos passos', 'O código comentado', 'Um glossário de termos técnicos'], correct: 1, skill: 'Comunicação executiva', explanation: 'Executivos leem pouco e decidem muito. O resumo executivo entrega a conclusão primeiro.' },
      { prompt: 'Uma ação economiza R$ 5.000 por mês e custa R$ 15.000 para implantar. Qual é o payback?', options: ['1 mês', '3 meses', '5 meses', '15 meses'], correct: 1, skill: 'Impacto financeiro', explanation: '15.000 / 5.000 = 3 meses. Payback é um jeito simples de mostrar à diretoria em quanto tempo o investimento volta.' },
      { prompt: 'Por que propor um piloto antes de implantar a recomendação em todas as lojas?', options: ['Para atrasar o projeto', 'Para medir o efeito real em pequena escala, com grupo de comparação, e reduzir o risco antes do investimento total', 'Porque a diretoria sempre exige', 'Para não precisar de dados'], correct: 1, skill: 'Experimentação', explanation: 'O piloto transforma a estimativa em evidência e permite ajustar a ação antes de escalar.' },
      { prompt: 'Depois que a recomendação foi implantada, qual o papel do dashboard do projeto?', options: ['Nenhum, pode ser apagado', 'Acompanhar a métrica principal contra a linha de base e a meta, mostrando se a ação está funcionando', 'Mostrar a foto da equipe', 'Substituir a análise'], correct: 1, skill: 'Acompanhamento', explanation: 'O ciclo se fecha quando a métrica definida no planejamento é monitorada depois da ação.' },
      { prompt: 'Um recrutador pergunta por que você escolheu o dataset do seu projeto. Qual resposta é a mais forte?', options: ['"Era o primeiro que apareceu no Kaggle"', '"Escolhi dados reais de um setor que quero trabalhar, com uma pergunta de negócio clara; isso me permitiu propor uma recomendação com impacto estimado"', '"Porque era pequeno e fácil"', '"Meu professor mandou"'], correct: 1, skill: 'Portfólio', explanation: 'Mostrar intenção (setor, pergunta, decisão) revela raciocínio de negócio, o que diferencia um projeto de um exercício.' },
    ],
  },
}
