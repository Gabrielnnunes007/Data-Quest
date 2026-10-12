import type { ContentExtra } from './apply.ts'

const K = 'kingdom'

/** Two new missions per stage: an applied business case and a pitfalls mission. */
export const extra: ContentExtra = {
  missions: {
    // ───────────────────────── Planejamento ─────────────────────────
    'proj-planning': [
      {
        title: 'O Pacto das Cestas',
        briefing: 'A fundadora de um clube de assinatura de cestas de café da manhã chegou dizendo "os assinantes estão indo embora". Conduza o planejamento do pedido vago até o plano de medição.',
        difficulty: 'medium',
        exercises: [
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'Na conversa, a fundadora conta que pensa em oferecer a opção de "pausar" a assinatura por até 2 meses, em vez de só permitir o cancelamento. Qual pergunta de negócio orienta melhor o projeto?',
            options: [
              'Quantos assinantes o clube tem hoje?',
              'Entre os assinantes que cancelaram nos últimos 12 meses, quantos citaram motivos temporários (viagem, orçamento apertado no mês) e quanto de receita mensal eles representavam, para estimar o potencial da opção de pausa?',
              'Qual sabor de cesta é o mais vendido?',
              'Como montar um painel com todos os dados de assinantes disponíveis?',
            ],
            correct: 1,
            explanation: 'A pergunta boa nasce da decisão (criar ou não a pausa): ela define o grupo (quem cancelou), o recorte que importa (motivos temporários) e a medida de valor (receita). As outras são descritivas ou não dizem quando o projeto termina.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'A definição combinada no charter é: churn mensal = cancelamentos do mês / assinantes no início do mês. Em agosto o clube começou com 1.600 assinantes, ganhou 240 novos e teve 120 cancelamentos. Qual foi o churn de agosto, em %? (1 casa decimal)',
            answers: [7.5],
            explanation: '120 / 1.600 = 0,075 = 7,5%. Os 240 novos não entram no denominador da definição acordada: eles nem estavam na base quando o mês começou. Essa será a linha de base do projeto.',
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'Surge a dúvida: um assinante "pausado" conta como ativo? Ele entra no denominador do churn? Quem precisa aprovar essa definição antes da análise começar?',
            options: [
              'Ninguém: o analista decide sozinho e explica no final',
              'A fundadora, que vai tomar a decisão sobre a pausa, junto com o financeiro, que vai medir a receita com a mesma regra',
              'Os assinantes, por meio de uma pesquisa',
              'O fornecedor de pães que entrega as cestas',
            ],
            correct: 1,
            explanation: 'A regra muda o tamanho do churn e, portanto, a conclusão. Quem decide e quem vai acompanhar o número depois precisam concordar com ela antes, senão o resultado será contestado na apresentação.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'Para dimensionar o projeto: se a opção de pausa reduzir o churn mensal de 7,5% para 6,0%, numa base de 1.600 assinantes com mensalidade de R$ 90, quantos reais de receita mensal deixam de ser perdidos? (responda só o número)',
            answers: [2160],
            explanation: 'A queda é de 1,5 p.p.: 1,5% de 1.600 = 24 assinantes a menos cancelando por mês. 24 × R$ 90 = R$ 2.160 por mês. Traduzir a meta em dinheiro ajuda a fundadora a decidir quanto vale investir na mudança.',
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: 'Qual plano de medição do piloto da pausa está mais completo para entrar no charter?',
            options: [
              'Lançar a pausa para todos em outubro e ver se o churn de outubro fica menor que o de setembro',
              'Perguntar aos assinantes se eles gostariam de pausar e decidir pelas respostas',
              'Sortear metade dos assinantes que pedirem cancelamento em outubro para receber a oferta de pausa; métrica principal: % que continua assinante 3 meses depois, comparando os dois grupos; métrica de proteção: receita por assinante; decisão: adotar a pausa se a retenção subir pelo menos 5 p.p. sem queda na receita por assinante',
              'Medir quantas pessoas clicaram no botão de pausa no primeiro dia',
            ],
            correct: 2,
            explanation: 'O plano completo tem grupo de comparação no mesmo período (o sorteio neutraliza sazonalidade), métrica principal com janela definida, métrica de proteção e um critério de decisão escrito antes do resultado. Comparar outubro com setembro mistura o efeito da pausa com tudo o que mudou entre os meses.',
          },
        ],
      },
      {
        title: 'As Armadilhas do Mapa',
        briefing: 'Denominadores errados, janelas incompletas e metas que pioram o negócio passam despercebidos no planejamento e explodem na entrega. Desarme cada armadilha antes que ela vire o número oficial.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'O analista calculou o churn de setembro como 96 / (1.500 + 300), somando os 1.500 assinantes do início do mês aos 300 que entraram durante setembro. A definição acordada é cancelamentos do mês / assinantes no início do mês. Qual é o churn correto, em %? (1 casa decimal)',
            answers: [6.4],
            explanation: '96 / 1.500 = 6,4%. Com os novos no denominador o churn cai para 5,3% e parece melhor do que é: quem acabou de entrar quase não teve tempo de cancelar. Mudar o denominador sem avisar é uma das formas mais comuns de "melhorar" uma métrica sem melhorar o negócio.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'Hoje é 1º de julho e a métrica do projeto é "cancelou em até 3 meses após a matrícula". Qual é a linha de base correta, em %? Atenção a quais coortes já podem ser medidas. (responda só o número)',
            context: {
              table: {
                caption: 'Matrículas por mês e cancelamentos em até 3 meses observados até hoje',
                columns: ['Mês da matrícula', 'Matrículas', 'Cancelaram em até 3 meses'],
                rows: [['Janeiro', 400, 100], ['Fevereiro', 350, 91], ['Março', 250, 69], ['Abril', 300, 45], ['Maio', 250, 20], ['Junho', 200, 4]],
              },
            },
            answers: [26],
            explanation: 'Só as coortes de janeiro a março já completaram 3 meses: (100 + 91 + 69) / (400 + 350 + 250) = 260 / 1.000 = 26%. Abril, maio e junho ainda estão dentro da janela, então os cancelamentos deles ainda vão aparecer. Somar tudo daria 18,8% e subestimaria o problema.',
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'Uma loja vai lançar um programa de fidelidade em janeiro e quer medir o efeito nas vendas. O analista propõe usar dezembro como linha de base. Qual é o problema e a melhor alternativa?',
            options: [
              'Nenhum problema: o mês anterior é sempre a melhor base',
              'Dezembro tem Natal e vendas fora do padrão, então janeiro vai parecer uma queda; compare com janeiro do ano anterior ou, melhor ainda, com lojas sem o programa no mesmo período',
              'O problema é só que dezembro tem 31 dias; basta dividir por 31',
              'Usar a média de todos os anos desde a fundação da loja',
            ],
            correct: 1,
            explanation: 'Sazonalidade contamina comparações entre meses diferentes. Comparar o mesmo mês do ano anterior reduz o efeito, e um grupo de comparação no mesmo período é ainda mais forte, porque também neutraliza mudanças da economia e do mercado.',
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: 'O call center ganha bônus se o tempo médio de atendimento cair de 8 para 5 minutos. Dois meses depois a meta foi batida, mas os clientes que precisam ligar de novo na mesma semana dispararam. O que faltou no planejamento?',
            options: [
              'Uma meta ainda mais agressiva, de 3 minutos',
              'Uma métrica de proteção acompanhada junto com a meta, como a taxa de resolução no primeiro contato ou o % de clientes que ligam de novo em 7 dias',
              'Um dashboard com mais cores',
              'Medir o tempo de atendimento em segundos, para ter mais precisão',
            ],
            correct: 1,
            explanation: 'Quando uma métrica vira meta, as pessoas otimizam a métrica, não o objetivo: encerrar a ligação rápido sem resolver bate a meta e piora o atendimento. A métrica de proteção denuncia esse efeito colateral.',
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'Na primeira reunião, o Marketing diz que a empresa tem 48 mil clientes ativos e o Financeiro diz 31 mil. O Marketing conta quem comprou nos últimos 12 meses; o Financeiro, quem comprou nos últimos 90 dias. O que fazer no planejamento?',
            options: [
              'Usar o número maior, porque é mais motivador',
              'Tirar a média dos dois: 39,5 mil',
              'Escolher com o patrocinador a definição que faz sentido para a decisão do projeto, registrar a fórmula no charter e, se as duas forem úteis, dar nomes diferentes a elas (ex.: "ativo 12 meses" e "ativo 90 dias")',
              'Pedir para os dois times entrarem em acordo sozinhos e esperar',
            ],
            correct: 2,
            explanation: 'Os dois números estão certos para definições diferentes. O erro é usar o mesmo nome para coisas distintas. Definição explícita, com dono e fórmula, encerra a discussão sobre o número e devolve a conversa para a decisão.',
          },
        ],
      },
    ],

    // ───────────────────────── Dados ─────────────────────────
    'proj-data': [
      {
        title: 'A Auditoria do Tesoureiro',
        briefing: 'O tesoureiro de Eldoria vai fechar o semestre com os seus números e exige um relatório de qualidade antes de qualquer análise. Cada consulta vira uma linha da auditoria.',
        difficulty: 'medium',
        exercises: [
          {
            dataset: K, difficulty: 'medium',
            prompt: 'Comece pelo perfil numérico da tabela sales, em uma linha: menor_quantidade e maior_quantidade (de quantity), menor_total e maior_total (de total) e ticket_medio (média de total arredondada para 2 casas).',
            expectedColumns: ['menor_quantidade', 'maior_quantidade', 'menor_total', 'maior_total', 'ticket_medio'],
            solution: 'SELECT MIN(quantity) AS menor_quantidade, MAX(quantity) AS maior_quantidade, MIN(total) AS menor_total, MAX(total) AS maior_total, ROUND(AVG(total), 2) AS ticket_medio FROM sales',
          },
          {
            dataset: K, difficulty: 'medium',
            prompt: 'A auditoria precisa medir o impacto dos clientes sem cidade cadastrada. Para cada cliente com city nula, mostre customer_id, name, qtd_vendas (número de vendas dele) e faturamento (soma de total, 0 se não comprou nada).',
            expectedColumns: ['customer_id', 'name', 'qtd_vendas', 'faturamento'],
            solution: 'SELECT c.customer_id, c.name, COUNT(s.sale_id) AS qtd_vendas, COALESCE(SUM(s.total), 0) AS faturamento FROM customers c LEFT JOIN sales s ON s.customer_id = c.customer_id WHERE c.city IS NULL GROUP BY c.customer_id, c.name',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'Os clientes sem cidade somam R$ 3.681,90 em compras, e o faturamento bruto total do reino é R$ 36.151,70. Qual percentual do faturamento ficaria sem cidade em uma análise por cidade do cliente? (2 casas decimais)',
            answers: [10.18, 10.2],
            explanation: '3.681,90 / 36.151,70 = 10,18%. Só 3 de 20 clientes não têm cidade, mas eles respondem por cerca de um décimo do faturamento. Medir o impacto em valor, e não só em linhas, mostra se o problema pode ser ignorado ou precisa ir para o relatório.',
          },
          {
            dataset: K, difficulty: 'hard',
            prompt: 'Teste a consistência entre tabelas: cada vendedor trabalha em uma loja (sellers.store_id). Em uma linha, mostre vendas_verificadas (número de vendas) e vendas_loja_divergente (quantas vendas têm store_id diferente da loja do vendedor que a registrou).',
            expectedColumns: ['vendas_verificadas', 'vendas_loja_divergente'],
            solution: 'SELECT COUNT(*) AS vendas_verificadas, SUM(CASE WHEN s.store_id <> se.store_id THEN 1 ELSE 0 END) AS vendas_loja_divergente FROM sales s JOIN sellers se ON se.seller_id = s.seller_id',
          },
          {
            dataset: K, difficulty: 'hard',
            prompt: 'Feche a auditoria com a reconciliação que o tesoureiro vai comparar com o caixa, em uma linha: faturamento_bruto (soma de total das vendas), reembolsos (soma de refund das devoluções dessas vendas) e faturamento_liquido (bruto - reembolsos).',
            expectedColumns: ['faturamento_bruto', 'reembolsos', 'faturamento_liquido'],
            solution: 'SELECT SUM(s.total) AS faturamento_bruto, COALESCE(SUM(r.refund), 0) AS reembolsos, SUM(s.total) - COALESCE(SUM(r.refund), 0) AS faturamento_liquido FROM sales s LEFT JOIN returns r ON r.sale_id = s.sale_id',
          },
        ],
      },
      {
        title: 'As Armadilhas do Escriba',
        briefing: 'Nulos que somem dos filtros, divisões que perdem as casas decimais e JOINs que multiplicam o tesouro: o Escriba esconde armadilhas em cada registro. Caia nelas aqui, não no relatório.',
        difficulty: 'hard',
        exercises: [
          {
            dataset: K, difficulty: 'medium',
            prompt: 'Quantos clientes diferentes compraram pelo menos uma vez, e quantos estão cadastrados? Mostre clientes_compradores e clientes_cadastrados em uma linha.',
            expectedColumns: ['clientes_compradores', 'clientes_cadastrados'],
            solution: 'SELECT (SELECT COUNT(DISTINCT customer_id) FROM sales) AS clientes_compradores, (SELECT COUNT(*) FROM customers) AS clientes_cadastrados',
          },
          {
            dataset: K, difficulty: 'medium',
            prompt: "O tesoureiro quer saber quantas devoluções NÃO foram classificadas como 'Defeito': qualquer outro motivo e também as que estão sem motivo registrado. Mostre qtd_devolucoes.",
            expectedColumns: ['qtd_devolucoes'],
            solution: "SELECT COUNT(*) AS qtd_devolucoes FROM returns WHERE reason IS NULL OR reason <> 'Defeito'",
          },
          {
            dataset: K, difficulty: 'medium',
            prompt: 'Registre no dicionário quantas unidades saem, em média, por venda. Em uma linha, mostre total_unidades (soma de quantity), qtd_vendas (número de vendas) e unidades_por_venda (total_unidades / qtd_vendas, arredondado para 2 casas).',
            expectedColumns: ['total_unidades', 'qtd_vendas', 'unidades_por_venda'],
            solution: 'SELECT SUM(quantity) AS total_unidades, COUNT(*) AS qtd_vendas, ROUND(SUM(quantity)::numeric / COUNT(*), 2) AS unidades_por_venda FROM sales',
          },
          {
            dataset: K, difficulty: 'hard',
            prompt: 'Quanto foi devolvido pelas vendas feitas no 1º semestre (sale_date de janeiro a junho de 2026), seja qual for a data da devolução? Mostre qtd_devolucoes e valor_reembolsado.',
            expectedColumns: ['qtd_devolucoes', 'valor_reembolsado'],
            solution: "SELECT COUNT(*) AS qtd_devolucoes, SUM(r.refund) AS valor_reembolsado FROM returns r JOIN sales s ON s.sale_id = r.sale_id WHERE s.sale_date BETWEEN '2026-01-01' AND '2026-06-30'",
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'Um colega calculou o faturamento por região com a consulta abaixo e encontrou R$ 20.618,80 para o Norte. Cada loja tem exatamente 2 vendedores. Qual é o faturamento correto da região Norte, em reais? (2 casas decimais)',
            context: {
              code: {
                language: 'sql',
                source: 'SELECT st.region, SUM(s.total) AS faturamento\nFROM stores st\nJOIN sellers se ON se.store_id = st.store_id\nJOIN sales s ON s.store_id = st.store_id\nGROUP BY st.region',
              },
            },
            answers: [10309.4],
            explanation: 'O JOIN com sellers pela loja repete cada venda uma vez por vendedor da loja: como cada loja tem 2 vendedores, tudo sai dobrado. 20.618,80 / 2 = 10.309,40. Antes de somar, confira a granularidade de cada tabela do JOIN; aqui sellers nem era necessária.',
          },
        ],
      },
    ],

    // ───────────────────────── Análise ─────────────────────────
    'proj-analysis': [
      {
        title: 'O Prêmio dos Mercadores',
        briefing: 'O conselho quer premiar o melhor vendedor do semestre, e cada loja já tem um favorito. Sua análise precisa escolher o critério certo e sobreviver ao debate.',
        difficulty: 'hard',
        exercises: [
          {
            dataset: K, ordered: true, difficulty: 'medium',
            prompt: 'Primeiro, o ranking que todos esperam: para cada vendedor mostre vendedor (nome do vendedor), loja (nome da loja) e faturamento_bruto (soma de total das vendas que ele registrou), do maior faturamento para o menor.',
            expectedColumns: ['vendedor', 'loja', 'faturamento_bruto'],
            solution: 'SELECT se.name AS vendedor, st.name AS loja, SUM(s.total) AS faturamento_bruto FROM sales s JOIN sellers se ON se.seller_id = s.seller_id JOIN stores st ON st.store_id = s.store_id GROUP BY se.seller_id, se.name, st.name ORDER BY faturamento_bruto DESC',
          },
          {
            dataset: K, ordered: true, difficulty: 'hard',
            prompt: 'Agora o ranking que desconta devoluções: para cada vendedor mostre vendedor, faturamento_bruto, reembolsos (soma de refund das vendas dele, 0 se não houver) e faturamento_liquido (bruto - reembolsos), do maior faturamento líquido para o menor.',
            expectedColumns: ['vendedor', 'faturamento_bruto', 'reembolsos', 'faturamento_liquido'],
            solution: 'SELECT se.name AS vendedor, SUM(s.total) AS faturamento_bruto, COALESCE(SUM(r.refund), 0) AS reembolsos, SUM(s.total) - COALESCE(SUM(r.refund), 0) AS faturamento_liquido FROM sales s JOIN sellers se ON se.seller_id = s.seller_id LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY se.seller_id, se.name ORDER BY faturamento_liquido DESC',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'Faela é a 2ª colocada no ranking de faturamento bruto. Em que posição ela fica no ranking de faturamento líquido? (responda só o número)',
            context: {
              table: {
                caption: 'Os 6 primeiros vendedores por faturamento bruto',
                columns: ['vendedor', 'faturamento_bruto', 'reembolsos'],
                rows: [['Edrin', 4699.3, 954.6], ['Faela', 4024.0, 818.0], ['Aric', 3842.0, 136.0], ['Helia', 3817.7, 674.6], ['Caelum', 3304.5, 0], ['Garen', 3104.9, 0]],
              },
            },
            answers: [4],
            explanation: 'Líquidos: Edrin 3.744,70; Aric 3.706,00; Caelum 3.304,50; Faela 3.206,00; Helia 3.143,10; Garen 3.104,90. Faela cai do 2º para o 4º lugar porque R$ 818 das vendas dela voltaram em reembolso. O critério do prêmio muda o vencedor, por isso precisa ser definido antes.',
          },
          {
            dataset: K, difficulty: 'hard',
            prompt: 'Um gerente diz que seu vendedor "carrega a loja nas costas". Para cada vendedor mostre vendedor, loja e participacao (100 * faturamento bruto do vendedor / faturamento bruto da loja dele, arredondado para 2 casas).',
            expectedColumns: ['vendedor', 'loja', 'participacao'],
            solution: 'SELECT se.name AS vendedor, st.name AS loja, ROUND(100 * SUM(s.total) / t.total_loja, 2) AS participacao FROM sales s JOIN sellers se ON se.seller_id = s.seller_id JOIN stores st ON st.store_id = s.store_id JOIN (SELECT store_id, SUM(total) AS total_loja FROM sales GROUP BY store_id) t ON t.store_id = s.store_id GROUP BY se.seller_id, se.name, st.name, t.total_loja',
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: 'Edrin lidera o bruto (R$ 4.699,30) e o líquido (R$ 3.744,70), mas 20% do bruto dele voltou em reembolsos: R$ 900 de uma única devolução por "Defeito" de um Orbe de Agregação e R$ 54,60 de outra. Aric tem líquido de R$ 3.706,00 e reembolsos de 3,5%. Qual recomendação ao conselho é a mais bem sustentada?',
            options: [
              'Premiar Edrin pelo faturamento bruto, que é o número mais alto',
              'Premiar Aric e advertir Edrin pela taxa de reembolso de 20%',
              'Adotar o faturamento líquido como critério (Edrin vence por pouco), divulgar a regra para os próximos semestres e investigar a devolução de R$ 900: um único defeito explica quase todo o reembolso dele e aponta mais para o produto do que para o vendedor',
              'Não premiar ninguém até ter 5 anos de dados',
            ],
            correct: 2,
            explanation: 'A recomendação boa usa o critério que reflete o valor que ficou no reino, é transparente sobre a margem pequena (R$ 38,70) e olha a causa antes de culpar alguém: uma devolução por defeito de produto não é desempenho do vendedor.',
          },
        ],
      },
      {
        title: 'As Ilusões do Observatório',
        briefing: 'Médias de médias, nulos que encolhem o denominador e grupos que invertem a conclusão: o Observatório está cheio de ilusões de ótica estatística. Aprenda a ver através delas.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'Um analista fez a média simples dos tickets médios das 6 lojas e chegou a R$ 299,40. Qual é o ticket médio correto do reino (faturamento total / número total de vendas), em reais? (2 casas decimais)',
            context: {
              table: {
                caption: 'Vendas por loja',
                columns: ['store_id', 'qtd_vendas', 'faturamento', 'ticket_medio'],
                rows: [[1, 22, 5358.8, 243.58], [2, 22, 6070.9, 275.95], [3, 24, 8723.3, 363.47], [4, 19, 6922.6, 364.35], [5, 17, 4950.6, 291.21], [6, 16, 4125.5, 257.84]],
              },
            },
            answers: [301.26],
            explanation: 'Some antes de dividir: 36.151,70 / 120 vendas = 301,26. A média dos tickets dá o mesmo peso à loja 6 (16 vendas) e à loja 3 (24 vendas). Aqui a diferença é pequena, mas com lojas de tamanhos muito diferentes ela pode inverter conclusões.',
          },
          {
            dataset: K, difficulty: 'medium',
            prompt: 'O conselho quer saber quanto, em média, cada venda do reino devolve em reembolso, contando as vendas sem devolução como 0. Em uma linha, mostre qtd_vendas, reembolso_total e reembolso_medio_por_venda (arredondado para 2 casas).',
            expectedColumns: ['qtd_vendas', 'reembolso_total', 'reembolso_medio_por_venda'],
            solution: 'SELECT COUNT(*) AS qtd_vendas, COALESCE(SUM(r.refund), 0) AS reembolso_total, ROUND(COALESCE(SUM(r.refund), 0) / COUNT(*), 2) AS reembolso_medio_por_venda FROM sales s LEFT JOIN returns r ON r.sale_id = s.sale_id',
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: 'A taxa de devolução por produto saiu como abaixo. Um conselheiro quer tirar o Orbe de Agregação do catálogo por ter "a pior taxa de devolução do reino". Qual é a leitura correta?',
            context: {
              table: {
                caption: 'Produtos com maior taxa de devolução',
                columns: ['produto', 'vendas', 'devoluções', 'taxa'],
                rows: [['Orbe de Agregação', 6, 2, '33%'], ['Mapa das Tabelas', 8, 2, '25%'], ['Tônico de Memória', 9, 2, '22%']],
              },
            },
            options: [
              'Tirar o Orbe do catálogo imediatamente, porque um terço das vendas volta',
              'Com 6 vendas, cada devolução muda a taxa em quase 17 p.p.: a amostra é pequena demais para concluir. Trate como sinal, investigue os motivos das 2 devoluções e acompanhe com mais dados antes de decidir',
              'O Mapa das Tabelas é o problema real, porque tem mais vendas',
              'As taxas provam que os três produtos têm defeito de fabricação',
            ],
            correct: 1,
            explanation: 'Taxas calculadas sobre poucos casos oscilam muito: uma devolução a menos levaria o Orbe a 17%. Mostre a contagem junto da taxa e decida com base na causa (motivos) e em mais dados, não no ranking.',
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: 'Dois modelos de e-mail foram testados. No total, o modelo A converteu 34% e o B, 18%. Qual modelo converte melhor?',
            context: {
              table: {
                caption: 'Conversões por tipo de cliente',
                columns: ['Modelo', 'Clientes novos', 'Clientes recorrentes', 'Total'],
                rows: [['A', '10 de 100 (10%)', '160 de 400 (40%)', '170 de 500 (34%)'], ['B', '48 de 400 (12%)', '42 de 100 (42%)', '90 de 500 (18%)']],
              },
            },
            options: [
              'A, porque o total dele é quase o dobro',
              'B: ele converte mais tanto entre novos (12% x 10%) quanto entre recorrentes (42% x 40%); o total favorece A só porque A foi enviado principalmente a recorrentes, que convertem muito mais',
              'Empate, porque os dois foram enviados a 500 clientes',
              'Não dá para comparar e-mails',
            ],
            correct: 1,
            explanation: 'É o Paradoxo de Simpson: a composição dos grupos (A recebeu 80% de recorrentes, B só 20%) inverte a conclusão no agregado. Compare dentro de segmentos homogêneos ou garanta que os grupos tenham a mesma composição, por exemplo sorteando quem recebe cada modelo.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'O faturamento de uma loja caiu 20% de abril para maio e subiu 20% de maio para junho. Qual a variação de junho em relação a abril, em %? (use sinal negativo se for queda)',
            answers: [-4],
            explanation: '0,80 × 1,20 = 0,96: junho ficou 4% abaixo de abril. Variações percentuais se multiplicam, não se somam, e a alta de 20% incide sobre uma base menor. Para voltar ao nível de abril seria preciso subir 25%.',
          },
        ],
      },
    ],

    // ───────────────────────── Dashboard ─────────────────────────
    'proj-dashboard': [
      {
        title: 'O Painel do Tesouro',
        briefing: 'O tesoureiro quer um painel mensal para a reunião do conselho de Eldoria. Você vai dos números reais do reino aos cartões, à matriz e ao destaque que pede ação.',
        difficulty: 'medium',
        exercises: [
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'O conselho usa o painel para decidir, todo mês, onde reforçar estoque e onde investigar problemas. Qual linha de cartões no topo serve melhor a esse público?',
            options: [
              'Número total de vendas desde a fundação do reino, número de produtos no catálogo e número de lojas',
              'Faturamento líquido do mês com variação sobre o mês anterior, taxa de reembolso com a meta, ticket médio e quantidade de vendas',
              'Todas as colunas da tabela sales em uma tabela grande',
              'Um cartão para cada um dos 12 vendedores',
            ],
            correct: 1,
            explanation: 'Os cartões certos respondem às decisões do público (estoque e investigação) e trazem referência (mês anterior, meta). Totais acumulados e contagens de cadastro não mudam com o desempenho do mês.',
          },
          {
            dataset: K, difficulty: 'medium',
            prompt: 'Calcule os cartões de junho de 2026 (vendas com sale_date em junho; reembolsos atribuídos ao mês da venda), em uma linha: faturamento_bruto, reembolsos (0 se não houver), faturamento_liquido e qtd_vendas.',
            expectedColumns: ['faturamento_bruto', 'reembolsos', 'faturamento_liquido', 'qtd_vendas'],
            solution: "SELECT SUM(s.total) AS faturamento_bruto, COALESCE(SUM(r.refund), 0) AS reembolsos, SUM(s.total) - COALESCE(SUM(r.refund), 0) AS faturamento_liquido, COUNT(*) AS qtd_vendas FROM sales s LEFT JOIN returns r ON r.sale_id = s.sale_id WHERE s.sale_date >= '2026-06-01' AND s.sale_date < '2026-07-01'",
          },
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'O cartão de faturamento líquido de junho precisa mostrar a variação sobre maio. Qual é essa variação, em %? (2 casas decimais)',
            context: {
              table: {
                caption: 'Faturamento líquido por mês da venda',
                columns: ['mes', 'faturamento_bruto', 'reembolsos', 'faturamento_liquido'],
                rows: [['2026-05', 4735.2, 902.0, 3833.2], ['2026-06', 6716.0, 954.6, 5761.4]],
              },
            },
            answers: [50.3],
            explanation: '(5.761,40 - 3.833,20) / 3.833,20 = 0,5030 = +50,30%. Com a comparação, o cartão deixa de ser só um valor e passa a dizer se o mês foi bom ou ruim.',
          },
          {
            dataset: K, difficulty: 'hard',
            prompt: 'Prepare os dados de uma matriz região x categoria para o painel: regiao (região da loja), categoria (categoria do produto) e faturamento (soma de total), uma linha por combinação.',
            expectedColumns: ['regiao', 'categoria', 'faturamento'],
            solution: 'SELECT st.region AS regiao, p.category AS categoria, SUM(s.total) AS faturamento FROM sales s JOIN stores st ON st.store_id = s.store_id JOIN products p ON p.product_id = s.product_id GROUP BY st.region, p.category',
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: 'A loja Empório de Myrr devolveu 20% do faturamento em reembolsos; as demais ficaram abaixo de 10%, e a meta do reino é no máximo 10%. Qual visual comunica isso ao conselho em poucos segundos?',
            options: [
              'Pizza com a taxa de reembolso de cada loja como fatia',
              'Barras horizontais com a taxa de reembolso por loja, ordenadas da maior para a menor, todas em cinza e só a Empório de Myrr na cor de destaque, com a linha de referência da meta de 10% e o título "Empório de Myrr devolve o dobro da meta"',
              'Tabela com as 6 lojas em ordem alfabética e todas as colunas disponíveis',
              'Gráfico de linha ligando as 6 lojas',
            ],
            correct: 1,
            explanation: 'Barras ordenadas permitem comparar, a linha de meta dá a referência, a cor de destaque aponta a exceção e o título-conclusão diz a mensagem. Taxas de lojas diferentes não são partes de um todo, então pizza não faz sentido.',
          },
        ],
      },
      {
        title: 'Os Espelhos Enganosos',
        briefing: 'No Salão dos Painéis, alguns espelhos distorcem o que mostram: eixos cortados, meses incompletos, cores trocadas. Desmonte cada ilusão antes que ela chegue à diretoria.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'Um gráfico de barras compara o % de entregas no prazo: transportadora A com 85% e B com 90%. O eixo Y começa em 80%. Visualmente, quantas vezes a barra de B parece maior que a de A? (responda só o número)',
            answers: [2],
            explanation: 'Com o eixo começando em 80, as barras desenhadas medem 5 e 10: B parece o dobro de A. A diferença real é 90 / 85 ≈ 1,06, ou seja, cerca de 6%. Em barras, o comprimento é o valor: o eixo precisa começar em zero.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'Hoje é 12 de outubro. O cartão compara o faturamento de outubro até agora (R$ 48.000) com o de setembro inteiro (R$ 110.000) e mostra -56%. Nos dias 1 a 12 de setembro, o faturamento foi de R$ 45.000. Qual é a variação correta, comparando períodos equivalentes, em %? (2 casas decimais)',
            answers: [6.67, 6.7],
            explanation: '(48.000 - 45.000) / 45.000 = +6,67%. Comparar um mês incompleto com um mês fechado sempre mostra uma "queda". Compare o mesmo intervalo de dias (mês até a data) ou espere o mês fechar, e deixe claro no cartão qual período está sendo mostrado.',
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'A taxa de reembolso subiu de 8% para 11%, e o cartão mostra uma seta verde para cima, porque o visual pinta de verde todo aumento. O que corrigir?',
            options: [
              'Nada, aumento é sempre verde',
              'Configurar a cor pelo significado: para métricas em que menor é melhor, aumento é desfavorável (vermelho ou laranja) e queda é favorável, e reforçar com texto, como "+3 p.p. acima da meta"',
              'Remover a seta e deixar só o número',
              'Trocar a métrica por uma que sempre suba',
            ],
            correct: 1,
            explanation: 'A cor deve dizer "bom ou ruim", não "subiu ou desceu". Em reembolso, custo e prazo de entrega, subir é ruim. Texto junto da cor também ajuda quem tem daltonismo.',
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'Na pesquisa "Por que você compra conosco?", o cliente podia marcar mais de uma opção: Preço 62%, Entrega 48%, Variedade 25%. O designer colocou os três números em um gráfico de pizza. Qual é o problema?',
            options: [
              'Nenhum, pizza é ótima para porcentagens',
              'Os valores somam 135% porque uma pessoa marca várias opções: não são partes de um todo. Use barras com o % de respondentes que marcou cada opção e informe que a soma passa de 100%',
              'Faltam cores mais fortes',
              'Basta transformar em pizza 3D',
            ],
            correct: 1,
            explanation: 'Pizza só faz sentido quando as fatias são partes exclusivas que somam 100%. Em perguntas de múltipla escolha, o gráfico de pizza recalcula as fatias e distorce o peso de cada opção.',
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: 'O gráfico de linha do faturamento mensal mostra o eixo X na ordem abr, ago, dez, fev, jan, jul... e a linha sobe e desce sem sentido. O que aconteceu e como corrigir?',
            options: [
              'Os dados estão corrompidos e precisam ser extraídos de novo',
              'O mês está em uma coluna de texto e foi ordenado em ordem alfabética; use uma coluna de data ou um número do mês para ordenar (ex.: "Classificar por coluna" no Power BI, ou o formato YYYY-MM)',
              'Linhas não servem para tempo: troque por pizza',
              'Basta esconder o eixo X',
            ],
            correct: 1,
            explanation: 'Texto ordena alfabeticamente. Uma série temporal precisa de uma chave que ordene cronologicamente: a data, o número do mês ou um texto no formato YYYY-MM, que por acaso ordena certo.',
          },
        ],
      },
    ],

    // ───────────────────────── Portfólio ─────────────────────────
    'proj-portfolio': [
      {
        title: 'A Vitrine de Eldoria',
        briefing: 'Sua análise de Eldoria está pronta e vai virar um repositório público. Organize, proteja e apresente o trabalho do jeito que um recrutador espera encontrar.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'Seu notebook começa com pd.read_csv("C:/Users/ana/Downloads/vendas.csv"). Um recrutador clona o repositório e o notebook quebra na primeira célula. Qual é a correção?',
            options: [
              'Pedir para o recrutador criar a pasta C:/Users/ana/Downloads',
              'Usar um caminho relativo dentro do repositório (ex.: data/vendas.csv, ou ../data/vendas.csv a partir de notebooks/) e explicar no README como obter o arquivo, se ele não estiver versionado',
              'Colar os dados dentro do notebook como texto',
              'Remover a célula que lê os dados',
            ],
            correct: 1,
            explanation: 'Caminhos absolutos só existem no seu computador. Caminhos relativos à estrutura do repositório, mais instruções de obtenção dos dados, tornam o projeto reproduzível em qualquer máquina.',
          },
          {
            kind: 'answer', difficulty: 'medium',
            prompt: 'Você quer que o Git ignore todos os arquivos .csv da pasta data/, mas continue rastreando o data/README.md com a fonte dos dados. Qual linha você escreve no .gitignore?',
            answers: ['data/*.csv', '/data/*.csv', 'data/**/*.csv', '/data/**/*.csv'],
            explanation: 'data/*.csv ignora os CSVs da pasta data/ e deixa o README.md dela rastreado. Ignorar a pasta inteira (data/) esconderia também a documentação da fonte.',
          },
          {
            kind: 'answer', difficulty: 'medium',
            prompt: 'Antes de publicar, você quer revisar o histórico do projeto vendo cada commit em uma única linha (hash curto e mensagem). Qual comando completo você executa?',
            answers: ['git log --oneline'],
            explanation: 'git log --oneline mostra o histórico de forma compacta. É um bom teste para as suas mensagens: se a lista não conta a história do projeto, as mensagens precisam ser mais descritivas.',
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: 'Qual abertura de README apresenta a análise de Eldoria com números corretos e consistentes? (bruto R$ 36.151,70; reembolsos R$ 3.117,00; Empório de Myrr com R$ 1.772,60 de reembolsos sobre R$ 8.723,30 de bruto)',
            options: [
              '"Analisei 120 vendas de 6 lojas de Eldoria (jan-jun/2026): o faturamento líquido foi de R$ 36.151,70 e a Empório de Myrr é a melhor loja do reino."',
              '"Analisei 120 vendas de 6 lojas de Eldoria (jan-jun/2026): 8,6% do faturamento bruto voltou em reembolsos (líquido de R$ 33.034,70), e a Empório de Myrr devolveu 20% do que vendeu; recomendo auditar as devoluções dela antes de reforçar o estoque."',
              '"Projeto feito com SQL, Power BI, Git, GitHub, Markdown e muita dedicação."',
              '"Provei que a Empório de Myrr causa as devoluções do reino."',
            ],
            correct: 1,
            explanation: '3.117 / 36.151,70 = 8,6% e 36.151,70 - 3.117 = 33.034,70; 1.772,60 / 8.723,30 = 20%. A primeira opção chama o bruto de líquido e tira uma conclusão que os números desmentem; a última afirma causa sem evidência. Um número errado na primeira linha derruba a confiança no resto.',
          },
          {
            kind: 'deliverable', evidence: 'url', difficulty: 'hard',
            prompt: 'Crie o README de perfil do SEU GitHub (o repositório com o mesmo nome do seu usuário, cujo README aparece no topo do perfil). Envie o link do perfil.',
            checklist: [
              'Repositório especial com o mesmo nome do seu usuário e um README.md na raiz',
              'Abertura de 2 ou 3 linhas: quem você é e a vaga que busca (ex.: analista de dados júnior)',
              'Links para 2 ou 3 projetos fixados, cada um com uma linha sobre o resultado em número',
              'Ferramentas que você domina, ligadas aos projetos que as comprovam',
              'Contato (LinkedIn e/ou e-mail profissional), sem dados pessoais desnecessários',
            ],
          },
        ],
      },
      {
        title: 'As Armadilhas da Biblioteca',
        briefing: 'Falsos cognatos no README em inglês, saídas de notebook que vazam dados, caminhos que funcionam só na sua máquina: a serpente da Biblioteca adora esses deslizes. Não dê esse gosto a ela.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'Você vai escrever o README em inglês. Qual é a tradução correta de "Realizei a análise de churn e, futuramente, pretendo incluir os dados de 2024"?',
            options: [
              '"I realized the churn analysis and eventually I pretend to include the 2024 data."',
              '"I carried out the churn analysis and plan to include the 2024 data in the future."',
              '"I realized the churn analysis and I pretend to include the 2024 data actually."',
              '"I made realize the churn analysis and eventually pretend the 2024 data."',
            ],
            correct: 1,
            explanation: 'Falsos cognatos: "realize" é perceber (realizar = carry out, perform, conduct); "pretend" é fingir (pretender = plan, intend); "eventually" é por fim, no fim das contas; "actually" é na verdade. Um recrutador estrangeiro leria que você "percebeu a análise" e "finge incluir os dados".',
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'Você tirou o clientes.csv do repositório, mas o notebook commitado ainda mostra, na saída de df.head(), nomes e CPFs de clientes. O que é correto afirmar?',
            options: [
              'Não há problema: sem o CSV, os dados não estão no repositório',
              'Notebooks guardam as saídas das células dentro do arquivo .ipynb: é preciso limpar ou anonimizar as saídas antes de commitar e, como já foi publicado, remover também do histórico',
              'Basta renomear o notebook',
              'O GitHub esconde saídas de notebooks automaticamente',
            ],
            correct: 1,
            explanation: 'O .ipynb é um JSON que inclui as saídas (tabelas, gráficos, prints). Tirar o CSV não adianta se a saída mostra os dados. Use dados anonimizados nas saídas ou limpe-as, e lembre que commits antigos continuam com o conteúdo.',
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'Você criou o arquivo novo sql/03_analise.sql e rodou git commit -am "Adiciona análise por região". O commit foi feito, mas o arquivo não entrou. Por quê?',
            options: [
              'O Git não aceita arquivos .sql',
              'A opção -a só inclui arquivos já rastreados que foram modificados; um arquivo novo precisa de git add antes do commit',
              'A mensagem do commit tem acento',
              'O arquivo foi para outra branch automaticamente',
            ],
            correct: 1,
            explanation: 'git commit -a é um atalho para "adicione as modificações dos arquivos que o Git já conhece". Arquivos novos (untracked) ficam de fora. Rode git status antes do commit para ver o que vai entrar.',
          },
          {
            kind: 'answer', difficulty: 'medium',
            prompt: 'Você roda git push origin master e recebe "error: src refspec master does not match any". Sua branch local se chama main. Qual comando completo envia a branch main para o remoto origin?',
            answers: ['git push origin main', 'git push -u origin main', 'git push --set-upstream origin main'],
            explanation: 'O erro diz que não existe branch local chamada master. Repositórios novos costumam usar main como branch padrão. Rode git branch para conferir o nome antes de enviar.',
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: 'No README você escreveu ![Dashboard](images/Dashboard.png). No seu Windows a pré-visualização mostra a imagem, mas no GitHub ela aparece quebrada. O arquivo no repositório se chama images/dashboard.png. Qual é a causa?',
            options: [
              'O GitHub não exibe imagens PNG',
              'O GitHub diferencia maiúsculas de minúsculas nos caminhos: Dashboard.png e dashboard.png são arquivos diferentes; o Windows não diferencia, por isso funcionava localmente',
              'Imagens só funcionam com caminho absoluto C:/...',
              'Falta um espaço entre o ! e o [',
            ],
            correct: 1,
            explanation: 'Sistemas como o do GitHub (Linux) tratam maiúsculas e minúsculas como caracteres diferentes. Padronize nomes de arquivo em minúsculas e sempre confira o README na própria página do GitHub depois do push.',
          },
        ],
      },
    ],

    // ───────────────────────── Projeto Final ─────────────────────────
    'proj-final': [
      {
        title: 'A Campanha do Solstício',
        briefing: 'O conselho de Eldoria precisa escolher em qual categoria concentrar a campanha do segundo semestre. Você conduz o projeto inteiro: pergunta, checagem dos dados, análise e recomendação.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'O conselho pede: "descubra qual categoria merece a campanha". Qual enquadramento do projeto é o mais completo?',
            options: [
              'Fazer um gráfico de faturamento bruto por categoria e escolher a maior barra',
              'Pergunta: qual categoria tem mais potencial de crescimento de faturamento líquido no próximo semestre? Métrica: faturamento líquido (bruto - reembolsos, atribuídos ao mês da venda) por trimestre. Dados: sales, products e returns. Entrega: comparação T1 x T2 por categoria, riscos e recomendação com piloto',
              'Perguntar ao conselho qual é a categoria favorita de cada conselheiro',
              'Treinar um modelo de previsão para cada um dos 15 produtos',
            ],
            correct: 1,
            explanation: 'O enquadramento completo liga pergunta, métrica com fórmula (inclusive a regra do mês do reembolso), dados necessários e formato da entrega. O bruto ignora devoluções, e o modelo por produto é esforço demais para a decisão.',
          },
          {
            dataset: K, difficulty: 'medium',
            prompt: 'Antes de analisar, cheque a base por categoria: categoria, qtd_vendas, qtd_devolucoes (0 se não houver) e devolucoes_sem_motivo (devoluções com reason nula).',
            expectedColumns: ['categoria', 'qtd_vendas', 'qtd_devolucoes', 'devolucoes_sem_motivo'],
            solution: 'SELECT p.category AS categoria, COUNT(*) AS qtd_vendas, COUNT(r.return_id) AS qtd_devolucoes, COUNT(r.return_id) - COUNT(r.reason) AS devolucoes_sem_motivo FROM sales s JOIN products p ON p.product_id = s.product_id LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY p.category',
          },
          {
            dataset: K, difficulty: 'hard',
            prompt: "Compare os trimestres: para cada categoria mostre categoria, liquido_t1 (faturamento líquido das vendas de janeiro a março) e liquido_t2 (das vendas de abril a junho). Líquido = total - refund da venda (refund 0 quando não houver devolução).",
            expectedColumns: ['categoria', 'liquido_t1', 'liquido_t2'],
            solution: "SELECT p.category AS categoria, SUM(CASE WHEN s.sale_date < '2026-04-01' THEN s.total - COALESCE(r.refund, 0) ELSE 0 END) AS liquido_t1, SUM(CASE WHEN s.sale_date >= '2026-04-01' THEN s.total - COALESCE(r.refund, 0) ELSE 0 END) AS liquido_t2 FROM sales s JOIN products p ON p.product_id = s.product_id LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY p.category",
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'Armaduras teve faturamento líquido de R$ 3.386,00 no T1 e R$ 7.830,00 no T2. Qual foi a variação percentual do T1 para o T2? (2 casas decimais)',
            answers: [131.25],
            explanation: '(7.830 - 3.386) / 3.386 = 1,3125 = +131,25%. Foi a maior alta entre as categorias; no mesmo período, Artefatos caiu de R$ 6.840,00 para R$ 995,00 (-85,45%).',
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: 'Qual primeira frase do resumo executivo é a mais adequada para o conselho?',
            options: [
              '"Concentrar a campanha do 2º semestre em Armaduras, cujo faturamento líquido cresceu 131% do T1 para o T2, começando por um piloto em metade das lojas para medir o efeito; a queda de Artefatos (-85%) vem de poucas vendas de ticket alto e de 2 reembolsos (R$ 750 e R$ 900) e deve ser investigada antes de qualquer corte."',
              '"Este relatório apresenta a metodologia SQL utilizada, com 3 JOINs e uma expressão CASE."',
              '"Artefatos deve sair do catálogo, porque caiu 85%."',
              '"As categorias tiveram desempenhos variados no semestre."',
            ],
            correct: 0,
            explanation: 'A frase boa traz a recomendação, o número que a sustenta, a forma de reduzir o risco (piloto) e a ressalva sobre a outra categoria. Com 11 vendas de Artefatos no semestre, poucas vendas grandes e duas devoluções explicam a queda; cortar seria decidir com amostra pequena.',
          },
        ],
      },
      {
        title: 'As Armadilhas da Forja',
        briefing: 'Na reta final, os erros mais caros são os que atravessam etapas: um filtro no lugar errado, um reembolso no mês errado, um piloto que melhora sozinho. Forje o projeto sem rachaduras.',
        difficulty: 'hard',
        exercises: [
          {
            dataset: K, difficulty: 'hard',
            prompt: "Para o relatório final, mostre para TODAS as lojas: store_id, qtd_vendas e devolucoes_defeito (quantas vendas da loja tiveram devolução com reason = 'Defeito', 0 se nenhuma). Nenhuma loja pode sumir do resultado.",
            expectedColumns: ['store_id', 'qtd_vendas', 'devolucoes_defeito'],
            solution: "SELECT s.store_id, COUNT(*) AS qtd_vendas, COUNT(r.return_id) AS devolucoes_defeito FROM sales s LEFT JOIN returns r ON r.sale_id = s.sale_id AND r.reason = 'Defeito' GROUP BY s.store_id",
          },
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'A regra do dicionário de dados diz que o reembolso é descontado no mês da VENDA. Qual é o faturamento líquido de janeiro de 2026, em reais? (2 casas decimais)',
            context: {
              text: 'O faturamento bruto das vendas de janeiro foi de R$ 6.474,80. Abaixo, as devoluções ligadas a janeiro.',
              table: {
                caption: 'Devoluções ligadas a janeiro',
                columns: ['return_id', 'sale_date', 'returned_on', 'refund'],
                rows: [[1, '2026-01-11', '2026-01-17', 620.0], [2, '2026-01-25', '2026-02-01', 179.8]],
              },
            },
            answers: [5675],
            explanation: 'As duas devoluções são de vendas de janeiro: 6.474,80 - 620,00 - 179,80 = 5.675,00. Quem filtra por returned_on desconta só R$ 620 e chega a R$ 5.854,80, jogando os R$ 179,80 para fevereiro. As duas regras existem; o erro é aplicar uma diferente da que foi documentada.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'A redistribuição de estoque economiza R$ 4.500 por trimestre e custa R$ 6.000 para implantar, sem custos depois. Em quantos MESES o investimento se paga? (responda só o número)',
            answers: [4],
            explanation: 'R$ 4.500 por trimestre = R$ 1.500 por mês. 6.000 / 1.500 = 4 meses. Dividir 6.000 por 4.500 daria 1,33, que está em trimestres: misturar unidades de tempo é um erro clássico em slides de impacto.',
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: 'O piloto foi aplicado nas 5 lojas com MAIOR perda do trimestre anterior, e no trimestre seguinte a perda delas caiu 30%. A diretoria quer expandir para todas as lojas. Qual é o cuidado necessário?',
            options: [
              'Nenhum: 30% de queda prova que a ação funciona',
              'Lojas escolhidas por estarem num pico tendem a voltar para perto da média sozinhas (regressão à média); compare com lojas de perda igualmente alta que não receberam a ação no mesmo período antes de atribuir os 30% ao piloto',
              'Repetir o piloto nas 5 lojas com MENOR perda',
              'Esperar 5 anos antes de qualquer decisão',
            ],
            correct: 1,
            explanation: 'Um trimestre ruim costuma ter parte de azar, que não se repete. Sem grupo de comparação semelhante, parte da melhora seria apenas a volta ao normal. O grupo de controle separa o efeito da ação da regressão à média.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'No ano do programa de fidelidade, o faturamento total da rede cresceu 25%. No mesmo período, a rede passou de 8 para 10 lojas. Qual foi a variação do faturamento médio por loja, em %? (responda só o número)',
            answers: [0],
            explanation: 'O número de lojas também cresceu 25% (10 / 8 = 1,25). Faturamento por loja: 1,25 / 1,25 = 1, ou seja, variação de 0%. O crescimento veio da expansão, não do programa. Normalize pela base antes de atribuir o mérito a uma ação.',
          },
        ],
      },
    ],
  },
}
