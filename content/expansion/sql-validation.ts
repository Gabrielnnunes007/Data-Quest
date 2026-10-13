import type { NewStage } from './helpers.ts'
import { G, an, ch, code, sq, tbl } from './sql-kit.ts'

const stage: NewStage = {
  id: 'sql-validation',
  name: 'VALIDAÇÃO DE RESULTADOS',
  subtitle: 'O Selo do Auditor Real',
  description: 'Confira o que a consulta devolve antes de entregar: contagens antes e depois de um JOIN, somas de controle, duplicação, linhas perdidas e reconciliação entre dois relatórios.',
  narrative: 'Nenhum relatório sai do palácio sem o selo do Auditor Real. Ele não confia em consulta que apenas roda: pergunta quantas linhas entraram, quantas saíram e se a soma das partes fecha com o todo. Quem aprende a desconfiar do próprio resultado evita os erros que ninguém vê até o conselho perguntar.',
  artKey: 'seal',
  published: true,
  xpReward: 120,
  coinReward: 45,
  missions: [
    {
      title: 'Contar Antes e Depois',
      briefing: 'O Auditor começa sempre pelo mais simples: quantas linhas existiam antes de uma operação e quantas existem depois. Uma diferença inesperada é o primeiro sinal de que algo foi perdido ou multiplicado.',
      difficulty: 'medium',
      exercises: [
        sq({
          ds: G,
          p: 'O Auditor desconfia do arquivo do Sul. Em uma única linha, mostre quantos pedidos existem em south_orders (pedidos), quantos deles encontram um cliente cadastrado pelo código antigo (com_cliente) e quantos ficam sem cliente (sem_cliente).',
          cols: ['pedidos', 'com_cliente', 'sem_cliente'],
          sol: `SELECT COUNT(*) AS pedidos,
       COUNT(c.customer_id) AS com_cliente,
       COUNT(*) - COUNT(c.customer_id) AS sem_cliente
FROM south_orders s
LEFT JOIN customers c ON c.legacy_code = s.client_code`,
          sk: ['sql.validation', 'sql.left-join', 'sql.orphan-keys'],
          h: [
            'Para contar o que se perde num JOIN, a consulta precisa partir do lado que contém todos os pedidos e não descartar ninguém.',
            'Num LEFT JOIN, os pedidos sem cliente trazem NULL em c.customer_id. COUNT(*) conta as linhas e COUNT(c.customer_id) conta só as que casaram.',
            'A terceira coluna é a diferença entre as duas primeiras: COUNT(*) - COUNT(c.customer_id).',
          ],
          why: 'O LEFT JOIN mantém os 16 pedidos, e a diferença entre COUNT(*) e COUNT(c.customer_id) revela quantos não encontraram cliente. Com um INNER JOIN, os pedidos órfãos sumiriam sem aviso, e ninguém perceberia a perda.',
          err: [
            [`SELECT COUNT(*) AS pedidos, COUNT(*) AS com_cliente, 0 AS sem_cliente FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code`, 'Com JOIN comum, os pedidos órfãos são descartados antes de contar: as colunas falam só dos pedidos que casaram. Use LEFT JOIN para enxergar o que se perde.'],
          ],
        }),
        an({
          p: 'A tabela customers tem 12 clientes, e north_orders tem 15 pedidos que apontam para 7 clientes diferentes. Quantas linhas devolve customers LEFT JOIN north_orders ON north_orders.customer_id = customers.customer_id?',
          ans: [20],
          sk: ['sql.validation', 'sql.left-join', 'sql.fan-out'],
          h: [
            'Separe os clientes em dois grupos: os que têm pedidos e os que não têm nenhum.',
            'Cada cliente com pedidos gera uma linha por pedido, e cada cliente sem pedidos gera exatamente uma linha, com NULL.',
            'Os 15 pedidos produzem 15 linhas. Os 12 - 7 = 5 clientes sem pedido produzem 1 linha cada. Some os dois.',
          ],
          why: '15 linhas dos pedidos mais 5 clientes sem pedido dão 20. O LEFT JOIN nunca tem menos linhas que a tabela da esquerda, mas pode ter muito mais quando a relação é 1:N. Antes de rodar, vale prever o número de linhas: a previsão é a primeira verificação.',
          err: [
            [15, 'São as linhas do INNER JOIN. O LEFT JOIN acrescenta uma linha para cada um dos 5 clientes sem pedido.'],
            [12, 'Doze seria o resultado se cada cliente tivesse exatamente um pedido. Clientes com vários pedidos geram várias linhas.'],
          ],
        }),
        sq({
          p: 'O contador diz que "15 pedidos do Norte pertencem a 15 clientes", mas a consulta do contexto, que deveria contar clientes do cadastro com pelo menos um pedido no Norte, devolve 15. Corrija-a para que o resultado seja o número de clientes (clientes_norte).',
          ds: G,
          ctx: code(`SELECT COUNT(*) AS clientes_norte
FROM customers c
JOIN north_orders n ON n.customer_id = c.customer_id;`),
          cols: ['clientes_norte'],
          sol: `SELECT COUNT(DISTINCT c.customer_id) AS clientes_norte
FROM customers c
JOIN north_orders n ON n.customer_id = c.customer_id`,
          sk: ['sql.debug', 'sql.count-distinct', 'sql.fan-out'],
          h: [
            'A consulta devolve 15, que é exatamente o número de pedidos do Norte. O que o COUNT(*) está contando?',
            'Depois do JOIN existe uma linha por pedido. Um cliente com três pedidos conta três vezes.',
            'Conte identificadores distintos: COUNT(DISTINCT c.customer_id).',
          ],
          why: 'COUNT(*) conta as linhas do JOIN, e elas têm a granularidade de pedido. Para responder em granularidade de cliente, é preciso contar clientes distintos. Um resultado igual a uma contagem conhecida de outra tabela (aqui, 15 pedidos) é um sinal clássico de que a granularidade está errada.',
          err: [
            [`SELECT COUNT(*) AS clientes_norte FROM customers c JOIN north_orders n ON n.customer_id = c.customer_id`, 'Esta é a consulta original: continua contando pedidos. A granularidade precisa ser a de cliente, com COUNT(DISTINCT).'],
          ],
        }),
        ch({
          p: 'Uma consulta lê 15 linhas de north_orders. Depois de um LEFT JOIN com outra tabela, sem nenhum filtro novo, o resultado tem 18 linhas. O que isso indica?',
          opts: [
            'A chave usada no JOIN não é única na tabela da direita: algumas linhas da esquerda casaram com mais de uma',
            'O LEFT JOIN criou linhas novas para pedidos sem cliente',
            'O banco repetiu 3 linhas por erro de armazenamento',
            'A tabela da esquerda tinha 3 linhas duplicadas desde o início',
          ],
          ok: 0,
          sk: ['sql.validation', 'sql.fan-out', 'sql.interpretation'],
          h: [
            'Num LEFT JOIN, uma linha da esquerda gera uma linha por correspondência na direita, ou uma linha com NULL se não houver nenhuma.',
            'Para o total crescer de 15 para 18, algumas linhas da esquerda tiveram de gerar mais de uma linha.',
            'Isso só acontece quando uma mesma chave aparece várias vezes na direita (relação 1:N).',
          ],
          why: 'Um LEFT JOIN preserva cada linha da esquerda pelo menos uma vez; só passa de 15 se alguma delas casar com várias linhas da direita. O resultado é uma duplicação (fan-out) e qualquer SUM sobre as colunas da esquerda ficará inflado.',
          err: [
            [1, 'Pedidos sem correspondência geram uma linha com NULL, não linhas extras. O crescimento exige chaves repetidas na direita.'],
            [3, 'A hipótese é possível, mas nada no enunciado a indica: o crescimento apareceu depois do JOIN, e a explicação mais direta é a chave repetida na outra tabela.'],
          ],
        }),
        sq({
          ds: G,
          p: 'O Auditor quer ver o que o JOIN com customers perde. Liste os pedidos do Sul sem cliente cadastrado: order_id, client_code e amount, em ordem de order_id.',
          cols: ['order_id', 'client_code', 'amount'],
          ordered: true,
          sol: `SELECT s.order_id, s.client_code, s.amount
FROM south_orders s
LEFT JOIN customers c ON c.legacy_code = s.client_code
WHERE c.customer_id IS NULL
ORDER BY s.order_id`,
          sk: ['sql.anti-join', 'sql.orphan-keys', 'sql.validation'],
          h: [
            'Procure pedidos cuja chave não existe do outro lado: é um anti-join.',
            'Com LEFT JOIN, o pedido sem cliente fica com NULL na chave da tabela da direita. Teste essa chave, não a data nem o valor.',
            'LEFT JOIN customers ON c.legacy_code = s.client_code, WHERE c.customer_id IS NULL e ORDER BY s.order_id.',
          ],
          why: 'O anti-join mostra exatamente as linhas que o JOIN comum descartaria. Listar as linhas perdidas é mais útil do que só contá-las: permite perguntar quem cadastrou cada código e se o valor é relevante.',
          err: [
            [`SELECT s.order_id, s.client_code, s.amount FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code ORDER BY s.order_id`, 'Este é o JOIN que as ignora: lista os pedidos que casaram, o oposto do pedido. Para achar os órfãos, parta de um LEFT JOIN e teste o NULL.'],
          ],
        }),
        sq({
          ds: G,
          p: 'Em um painel de funil, o Auditor quer ver as linhas e o valor em cada etapa do arquivo do Sul. Devolva três linhas com etapa, linhas e valor: "todos" (todos os pedidos), "com_cliente" (pedidos que casam com um cliente) e "orfaos" (pedidos sem cliente), nessa ordem.',
          cols: ['etapa', 'linhas', 'valor'],
          ordered: true,
          sol: `SELECT etapa, linhas, valor
FROM (
  SELECT 'todos' AS etapa, COUNT(*) AS linhas, SUM(amount) AS valor, 1 AS ordem
  FROM south_orders
  UNION ALL
  SELECT 'com_cliente', COUNT(*), SUM(s.amount), 2
  FROM south_orders s
  WHERE EXISTS (SELECT 1 FROM customers c WHERE c.legacy_code = s.client_code)
  UNION ALL
  SELECT 'orfaos', COUNT(*), SUM(s.amount), 3
  FROM south_orders s
  WHERE NOT EXISTS (SELECT 1 FROM customers c WHERE c.legacy_code = s.client_code)
) t
ORDER BY ordem`,
          sk: ['sql.validation', 'sql.set-ops', 'sql.exists'],
          h: [
            'Cada linha do painel é uma pequena consulta com um recorte diferente. Como juntar três resultados com as mesmas colunas, sem remover linhas iguais?',
            'UNION ALL empilha as consultas. Para saber se um pedido casa ou não com um cliente sem multiplicar linhas, EXISTS e NOT EXISTS são mais seguros que um JOIN.',
            "Três SELECT com COUNT(*) e SUM(amount): o primeiro sem filtro, o segundo com EXISTS, o terceiro com NOT EXISTS, e uma coluna de ordem para ORDER BY.",
          ],
          why: 'As duas últimas linhas particionam a primeira: linhas e valor de com_cliente mais orfaos devem ser iguais aos de todos (13 + 3 = 16 pedidos). Esse fecho é a própria validação, e EXISTS garante que nenhum pedido seja contado duas vezes.',
          err: [
            [`SELECT etapa, linhas, valor FROM (SELECT 'todos' AS etapa, COUNT(*) AS linhas, SUM(amount) AS valor, 1 AS ordem FROM south_orders UNION ALL SELECT 'com_cliente', COUNT(*), SUM(s.amount), 2 FROM south_orders s LEFT JOIN customers c ON c.legacy_code = s.client_code UNION ALL SELECT 'orfaos', COUNT(*), SUM(s.amount), 3 FROM south_orders s WHERE NOT EXISTS (SELECT 1 FROM customers c WHERE c.legacy_code = s.client_code)) t ORDER BY ordem`, 'Um LEFT JOIN sem filtro mantém todos os pedidos, e a etapa com_cliente passa a contar também os órfãos: as etapas deixam de particionar o arquivo. Use EXISTS (ou JOIN comum) para os que casam.'],
          ],
        }),
      ],
    },
    {
      title: 'Totais que Não Batem',
      briefing: 'O livro-caixa diz uma coisa, o relatório diz outra. O Auditor ensina a confrontar a soma de uma consulta com uma soma de controle calculada de outro jeito, e a achar a origem da diferença.',
      difficulty: 'medium',
      exercises: [
        sq({
          p: 'O Auditor quer uma soma de controle das vendas. Em uma linha, mostre vendas (número de linhas), ids_distintos (sale_id distintos), receita (soma de total), receita_itens (soma de quantity * unit_price) e diferenca (receita menos receita_itens).',
          cols: ['vendas', 'ids_distintos', 'receita', 'receita_itens', 'diferenca'],
          sol: `SELECT COUNT(*) AS vendas,
       COUNT(DISTINCT sale_id) AS ids_distintos,
       SUM(total) AS receita,
       SUM(quantity * unit_price) AS receita_itens,
       SUM(total) - SUM(quantity * unit_price) AS diferenca
FROM sales`,
          sk: ['sql.validation', 'sql.aggregate', 'sql.expressions'],
          h: [
            'Uma soma de controle compara o mesmo valor calculado por dois caminhos independentes. Aqui, o total gravado e a quantidade vezes o preço.',
            'Se cada venda tem uma linha própria, COUNT(*) e COUNT(DISTINCT sale_id) são iguais. Se forem diferentes, há linhas repetidas.',
            'Todas as colunas saem de um único SELECT sobre sales, sem GROUP BY. A última é a subtração entre duas somas.',
          ],
          why: 'Duas verificações em uma consulta: a chave é única quando COUNT(*) e COUNT(DISTINCT) coincidem, e o total gravado confere com quantidade x preço quando a diferença é zero. Um resultado diferente de zero apontaria para dados inconsistentes antes de qualquer análise.',
          err: [
            [`SELECT COUNT(*) AS vendas, COUNT(DISTINCT sale_id) AS ids_distintos, SUM(total) AS receita, SUM(unit_price) AS receita_itens, SUM(total) - SUM(unit_price) AS diferenca FROM sales`, 'SUM(unit_price) soma só o preço unitário e ignora as quantidades vendidas. A soma de controle precisa multiplicar quantity por unit_price em cada linha antes de somar.'],
          ],
        }),
        sq({
          p: 'O relatório do contexto soma o faturamento por loja, mas a soma de todas as lojas dá quase o dobro do faturamento do reino (36151,70). Corrija-a e mostre store_id e receita.',
          ctx: code(`SELECT s.store_id, SUM(s.total) AS receita
FROM sales s
JOIN sellers se ON se.store_id = s.store_id
GROUP BY s.store_id;`),
          cols: ['store_id', 'receita'],
          sol: `SELECT s.store_id, SUM(s.total) AS receita
FROM sales s
GROUP BY s.store_id`,
          sk: ['sql.debug', 'sql.fan-out', 'sql.join-condition'],
          h: [
            'A soma deu quase o dobro. Procure um JOIN que multiplica as linhas de sales.',
            'Cada loja tem dois vendedores, e a condição liga a venda a todos os vendedores da loja, não ao vendedor que fez a venda.',
            'Para o faturamento por loja, a tabela sellers é desnecessária. Se precisar dela, a condição certa é se.seller_id = s.seller_id.',
          ],
          why: 'Ligar sales a sellers pela loja faz cada venda se repetir uma vez por vendedor da loja (duas vezes aqui), e a receita dobra. O JOIN estava ali sem necessidade: o store_id já existe em sales. Um JOIN só deve entrar na consulta quando traz uma informação que a pergunta usa.',
          err: [
            [`SELECT s.store_id, SUM(s.total) AS receita FROM sales s JOIN sellers se ON se.store_id = s.store_id GROUP BY s.store_id`, 'Esta é a consulta original: o JOIN pela loja repete cada venda uma vez por vendedor. Remova o JOIN ou ligue pelo seller_id.'],
            [`SELECT s.store_id, SUM(DISTINCT s.total) AS receita FROM sales s JOIN sellers se ON se.store_id = s.store_id GROUP BY s.store_id`, 'SUM(DISTINCT) elimina valores repetidos, e vendas diferentes de mesmo valor seriam perdidas. A solução é parar de duplicar, não remendar a soma.'],
          ],
        }),
        ch({
          p: 'A soma do faturamento por categoria de produto deu 35 480,00, e SUM(total) de sales é 36 151,70. Nenhuma venda foi apagada. Qual é a causa mais provável da diferença?',
          opts: [
            'Um JOIN comum com outra tabela descartou vendas sem correspondência',
            'O GROUP BY por categoria soma cada venda duas vezes',
            'SUM arredonda cada valor para baixo antes de somar',
            'A ordem das colunas no SELECT altera a soma',
          ],
          ok: 0,
          sk: ['sql.validation', 'sql.inner-join', 'sql.interpretation'],
          h: [
            'A soma das partes ficou menor que o todo. Algo foi perdido no caminho, e nenhuma venda foi apagada da base.',
            'Um INNER JOIN mantém apenas as linhas com correspondência. Vendas cujo produto não foi encontrado, por exemplo, desaparecem.',
            'Quando o total das partes é menor, suspeite de perda de linhas; quando é maior, suspeite de duplicação.',
          ],
          why: 'Soma das partes menor que o total indica perda de linhas, tipicamente um JOIN comum que exclui o que não tem par. Maior que o total indicaria duplicação. A comparação com SUM direto na tabela de fatos é a conferência mais barata que existe.',
          err: [
            [1, 'Duplicar vendas faria a soma das partes ficar maior que o total, e aqui ela ficou menor.'],
          ],
        }),
        sq({
          p: 'Em uma linha, concilie o faturamento com as devoluções. Mostre receita_total (soma de todas as vendas), receita_devolvida (soma do total das vendas que têm devolução), receita_sem_devolucao (soma das que não têm) e confere, com o texto "sim" quando as duas últimas somam a receita_total e "nao" no contrário.',
          cols: ['receita_total', 'receita_devolvida', 'receita_sem_devolucao', 'confere'],
          sol: `SELECT SUM(s.total) AS receita_total,
       SUM(s.total) FILTER (WHERE r.sale_id IS NOT NULL) AS receita_devolvida,
       SUM(s.total) FILTER (WHERE r.sale_id IS NULL) AS receita_sem_devolucao,
       CASE WHEN SUM(s.total) = SUM(s.total) FILTER (WHERE r.sale_id IS NOT NULL)
                               + SUM(s.total) FILTER (WHERE r.sale_id IS NULL)
            THEN 'sim' ELSE 'nao' END AS confere
FROM sales s
LEFT JOIN returns r ON r.sale_id = s.sale_id`,
          sk: ['sql.validation', 'sql.conditional-agg', 'sql.left-join'],
          h: [
            'Todas as vendas precisam entrar na conta, inclusive as que nunca foram devolvidas. Isso define o tipo de JOIN.',
            'Depois do LEFT JOIN, r.sale_id NULL identifica as vendas sem devolução. Duas somas com FILTER dividem a receita em dois grupos.',
            "Use um CASE que compare SUM(s.total) com a soma das duas somas condicionais e devolva 'sim' ou 'nao'.",
          ],
          why: 'As duas somas condicionais formam uma partição das vendas, então a soma delas deve ser igual ao total, e o CASE transforma essa conferência em uma coluna legível. O mesmo padrão serve para qualquer relatório que divida um total em partes.',
          err: [
            [`SELECT SUM(s.total) AS receita_total, SUM(s.total) FILTER (WHERE r.sale_id IS NOT NULL) AS receita_devolvida, SUM(s.total) FILTER (WHERE r.sale_id IS NULL) AS receita_sem_devolucao, 'nao' AS confere FROM sales s LEFT JOIN returns r ON r.sale_id = s.sale_id`, 'A última coluna foi escrita como texto fixo, não calculada: ela diria "nao" mesmo com os números fechando. Use um CASE comparando as somas.'],
          ],
        }),
        sq({
          p: 'Antes de somar reembolsos, o Auditor quer checar a sanidade das devoluções. Em uma linha, mostre integrais (devoluções com refund igual ao total da venda), parciais (refund menor que o total) e excessivas (refund maior que o total, que não deveriam existir).',
          cols: ['integrais', 'parciais', 'excessivas'],
          sol: `SELECT COUNT(*) FILTER (WHERE r.refund = s.total) AS integrais,
       COUNT(*) FILTER (WHERE r.refund < s.total) AS parciais,
       COUNT(*) FILTER (WHERE r.refund > s.total) AS excessivas
FROM returns r
JOIN sales s ON s.sale_id = r.sale_id`,
          sk: ['sql.validation', 'sql.conditional-agg', 'sql.inner-join'],
          h: [
            'O reembolso fica em returns e o valor da venda fica em sales, então as duas tabelas precisam ser comparadas na mesma linha.',
            'Cada devolução cai em exatamente um dos três grupos: igual, menor ou maior. Uma contagem condicional para cada grupo.',
            'COUNT(*) FILTER (WHERE r.refund = s.total) e as outras duas com < e >. Se a terceira for zero, os dados passam no teste.',
          ],
          why: 'As três contagens cobrem todas as possibilidades de comparação. A coluna excessivas é um teste negativo: o valor esperado é zero, e qualquer número maior revelaria um erro de cadastro antes de ele contaminar o total reembolsado.',
          err: [
            [`SELECT COUNT(*) FILTER (WHERE r.refund = s.total) AS integrais, COUNT(*) FILTER (WHERE r.refund <= s.total) AS parciais, COUNT(*) FILTER (WHERE r.refund > s.total) AS excessivas FROM returns r JOIN sales s ON s.sale_id = r.sale_id`, 'Com <=, a coluna parciais também conta as integrais. Os grupos precisam ser exclusivos: use < para os parciais.'],
          ],
        }),
        ch({
          p: 'Qual verificação detecta que um JOIN duplicou linhas sem depender de conhecer o valor correto do relatório?',
          opts: [
            'Comparar COUNT(*) com COUNT(DISTINCT chave) no resultado do JOIN',
            'Conferir se a consulta executa sem erro',
            'Verificar se o resultado tem menos de mil linhas',
            'Comparar o tempo de execução com o de uma consulta parecida',
          ],
          ok: 0,
          sk: ['sql.validation', 'sql.fan-out'],
          h: [
            'Procure um teste que seja verdadeiro ou falso olhando só para o resultado da própria consulta.',
            'Se cada linha representa uma entidade com chave única, o número de linhas deve ser igual ao número de chaves distintas.',
            'Quando COUNT(*) é maior que COUNT(DISTINCT chave), a mesma entidade aparece em mais de uma linha.',
          ],
          why: 'Comparar o número de linhas com o número de chaves distintas é um teste interno de unicidade: não precisa de gabarito externo. Executar sem erro, o tamanho do resultado ou o tempo não dizem nada sobre duplicação.',
          err: [
            [1, 'Uma consulta duplicada executa sem erro. Rodar bem não prova que o resultado está certo.'],
          ],
        }),
      ],
    },
    {
      title: 'Quando o JOIN Multiplica',
      briefing: 'A causa mais comum de total inflado é um JOIN que multiplica linhas. O Auditor mostra como prever a multiplicação, como medi-la e como evitá-la agregando cada lado antes de juntar.',
      difficulty: 'medium',
      exercises: [
        sq({
          ds: G,
          p: 'O livro de Brenna Vale mostra o pedido do Sul de 112,00 contado três vezes. Para cada cliente do cadastro, devolva customer_id, total_norte e total_sul (soma dos pedidos em cada arquivo, com 0 quando não há), sem inflar nenhum dos dois, agregando cada arquivo antes de juntar.',
          cols: ['customer_id', 'total_norte', 'total_sul'],
          sol: `WITH norte AS (
  SELECT customer_id, SUM(amount) AS total
  FROM north_orders
  GROUP BY customer_id
), sul AS (
  SELECT c.customer_id, SUM(s.amount) AS total
  FROM south_orders s
  JOIN customers c ON c.legacy_code = s.client_code
  GROUP BY c.customer_id
)
SELECT c.customer_id,
       COALESCE(n.total, 0) AS total_norte,
       COALESCE(sl.total, 0) AS total_sul
FROM customers c
LEFT JOIN norte n ON n.customer_id = c.customer_id
LEFT JOIN sul sl ON sl.customer_id = c.customer_id`,
          sk: ['sql.fan-out', 'sql.cte-chain', 'sql.granularity'],
          h: [
            'O problema nasce quando os dois arquivos são juntados direto ao cliente: os 3 pedidos do Norte se combinam com o 1 do Sul. O que acontece se cada arquivo chegar ao JOIN com uma linha por cliente?',
            'Agregue cada arquivo em uma CTE, na granularidade de cliente. O do Sul precisa primeiro trocar o código antigo pelo customer_id.',
            'Depois junte customers a cada CTE com LEFT JOIN e use COALESCE(..., 0) para quem não tem pedidos.',
          ],
          why: 'Cada CTE entrega uma linha por cliente, então o JOIN final é 1:1 e nenhuma soma se multiplica. Essa é a regra de ouro: agregue antes de juntar quando duas relações 1:N partem da mesma chave. Brenna passa a ter total_norte = 260,50 e total_sul = 112,00.',
          err: [
            [`SELECT c.customer_id, COALESCE(SUM(n.amount), 0) AS total_norte, COALESCE(SUM(s.amount), 0) AS total_sul FROM customers c LEFT JOIN north_orders n ON n.customer_id = c.customer_id LEFT JOIN south_orders s ON s.client_code = c.legacy_code GROUP BY c.customer_id`, 'Juntar os dois arquivos direto ao cliente multiplica os pedidos de quem tem vários nos dois lados (Brenna: 3 do Norte x 1 do Sul), e o total do Sul sai inflado. Agregue cada arquivo antes de juntar.'],
          ],
        }),
        sq({
          p: 'Para o painel das lojas, mostre store_id, vendas (linhas de sales) e clientes (clientes distintos que compraram na loja). A consulta precisa garantir que clientes não sejam contados uma vez por venda.',
          cols: ['store_id', 'vendas', 'clientes'],
          sol: `SELECT store_id,
       COUNT(*) AS vendas,
       COUNT(DISTINCT customer_id) AS clientes
FROM sales
GROUP BY store_id`,
          sk: ['sql.count-distinct', 'sql.granularity', 'sql.validation'],
          h: [
            'Vendas e clientes têm granularidades diferentes: um cliente pode comprar várias vezes na mesma loja.',
            'Contar linhas de sales dá vendas. Contar o customer_id sem DISTINCT também daria vendas.',
            'COUNT(*) para as vendas e COUNT(DISTINCT customer_id) para os clientes, agrupando por store_id.',
          ],
          why: 'COUNT(*) responde na granularidade da linha (venda), e COUNT(DISTINCT customer_id) responde na do cliente. Misturar as duas é fonte comum de erro quando o enunciado diz "clientes" e a consulta devolve "vendas".',
          err: [
            [`SELECT store_id, COUNT(*) AS vendas, COUNT(customer_id) AS clientes FROM sales GROUP BY store_id`, 'COUNT(customer_id) conta as linhas com cliente preenchido, ou seja, as vendas. Clientes distintos exigem COUNT(DISTINCT customer_id).'],
          ],
        }),
        ch({
          p: 'No contexto, uma consulta soma s.amount por cliente depois de juntar customers aos pedidos do Norte e aos do Sul. O total do Sul de Brenna saiu 336,00 em vez de 112,00. Qual correção elimina o problema?',
          ctx: code(`SELECT c.name, SUM(n.amount) AS norte, SUM(s.amount) AS sul
FROM customers c
LEFT JOIN north_orders n ON n.customer_id = c.customer_id
LEFT JOIN south_orders s ON s.client_code = c.legacy_code
GROUP BY c.name;`),
          opts: [
            'Agregar cada arquivo por cliente antes de juntar (por exemplo, em CTEs) e só então juntar a customers',
            'Trocar SUM(s.amount) por SUM(DISTINCT s.amount)',
            'Trocar os LEFT JOIN por INNER JOIN',
            'Adicionar ORDER BY c.name ao final',
          ],
          ok: 0,
          sk: ['sql.fan-out', 'sql.cte', 'sql.granularity'],
          h: [
            'O valor 336 é 3 vezes 112: o pedido do Sul foi repetido para cada pedido do Norte da mesma cliente.',
            'SUM(DISTINCT) remove valores iguais, o que também apagaria pedidos legítimos de mesmo valor. Procure uma correção que evite a repetição.',
            'Se cada lado chegar ao JOIN já agregado em uma linha por cliente, a multiplicação não acontece.',
          ],
          why: 'A causa é a multiplicação 3 x 1 entre os pedidos dos dois arquivos. A correção estrutural é agregar cada lado antes do JOIN. SUM(DISTINCT) apenas esconde o sintoma e erra quando dois pedidos têm o mesmo valor.',
          err: [
            [1, 'SUM(DISTINCT) descartaria também pedidos distintos de mesmo valor, e o resultado ficaria errado de outro jeito. Corrija a causa (a multiplicação), não o sintoma.'],
            [2, 'INNER JOIN não evita a multiplicação; ele ainda combina cada pedido do Norte com cada pedido do Sul, e ainda elimina clientes sem pedidos.'],
          ],
        }),
        sq({
          ds: G,
          p: 'Para cada cliente que tem pedidos, mostre customer_id, pedidos (quantos pedidos nos dois arquivos somados) e total (valor somado dos dois arquivos). Os pedidos do Sul entram pelo código antigo, e os pedidos órfãos ficam de fora.',
          cols: ['customer_id', 'pedidos', 'total'],
          sol: `SELECT customer_id, COUNT(*) AS pedidos, SUM(amount) AS total
FROM (
  SELECT customer_id, amount FROM north_orders
  UNION ALL
  SELECT c.customer_id, s.amount
  FROM south_orders s
  JOIN customers c ON c.legacy_code = s.client_code
) t
GROUP BY customer_id`,
          sk: ['sql.set-ops', 'sql.granularity', 'sql.derived-table'],
          h: [
            'Em vez de juntar os dois arquivos ao cliente (o que multiplica linhas), empilhe os pedidos numa só lista com as mesmas colunas.',
            'UNION ALL empilha sem remover pedidos de mesmo valor. O arquivo do Sul precisa antes ganhar o customer_id pelo código antigo.',
            'Coloque o UNION ALL numa tabela derivada e agrupe por customer_id fora dela, com COUNT(*) e SUM(amount).',
          ],
          why: 'Empilhar os dois arquivos mantém a granularidade de pedido e só depois agrega por cliente, sem nenhuma multiplicação. É a alternativa ao "agregar antes de juntar" quando se quer um total único dos dois lados.',
          err: [
            [`SELECT c.customer_id, COUNT(*) AS pedidos, COALESCE(SUM(n.amount), 0) + COALESCE(SUM(s.amount), 0) AS total FROM customers c LEFT JOIN north_orders n ON n.customer_id = c.customer_id LEFT JOIN south_orders s ON s.client_code = c.legacy_code GROUP BY c.customer_id`, 'Juntar os dois arquivos direto ao cliente faz uma linha por combinação de pedidos: quem tem pedidos nos dois lados é contado e somado errado (e quem só tem de um lado fica com o COUNT(*) certo por acaso). Empilhe com UNION ALL e agregue depois.'],
          ],
        }),
        an({
          p: 'Um cliente tem 4 pedidos no arquivo do Norte e 3 no arquivo do Sul. Quantas linhas esse cliente gera em customers LEFT JOIN north_orders LEFT JOIN south_orders, ligados pela chave do cliente?',
          ans: [12],
          sk: ['sql.fan-out', 'sql.validation'],
          h: [
            'Cada linha de um lado combina com todas as linhas do outro lado que tenham a mesma chave do cliente.',
            'Os dois lados não se conhecem entre si; os dois se ligam ao mesmo cliente. As combinações se multiplicam.',
            'Multiplique os pedidos do Norte pelos do Sul.',
          ],
          why: '4 x 3 = 12 linhas. Quanto mais pedidos nos dois lados, maior o produto: com cada lado agregado, o cliente teria 1 linha. Prever o fator de multiplicação é uma forma de validar antes mesmo de rodar a consulta.',
          err: [
            [7, 'Somar 4 + 3 seria o caso de empilhar os arquivos (UNION ALL). Com dois LEFT JOIN do mesmo cliente, as linhas se multiplicam.'],
          ],
        }),
        sq({
          p: 'Depois de arrumar um relatório, o Auditor quer provar que a granularidade ficou certa. Mostre, em uma linha, a quantidade de linhas do resultado de sales JOIN products (linhas), a de vendas distintas nele (vendas_distintas) e uma coluna duplicado com "sim" se as duas forem diferentes ou "nao" se forem iguais.',
          cols: ['linhas', 'vendas_distintas', 'duplicado'],
          sol: `SELECT COUNT(*) AS linhas,
       COUNT(DISTINCT s.sale_id) AS vendas_distintas,
       CASE WHEN COUNT(*) <> COUNT(DISTINCT s.sale_id) THEN 'sim' ELSE 'nao' END AS duplicado
FROM sales s
JOIN products p ON p.product_id = s.product_id`,
          sk: ['sql.validation', 'sql.fan-out', 'sql.case'],
          h: [
            'O teste compara o número de linhas do JOIN com o número de vendas diferentes que ele contém.',
            'Se cada venda aparece uma só vez, os dois números são iguais. Um CASE pode transformar a comparação numa palavra.',
            "COUNT(*), COUNT(DISTINCT s.sale_id) e CASE WHEN COUNT(*) <> COUNT(DISTINCT s.sale_id) THEN 'sim' ELSE 'nao' END.",
          ],
          why: 'Cada venda tem exatamente um produto, então o JOIN é N:1 e preserva a granularidade: o teste dá "nao". Se o JOIN fosse com uma tabela que tem várias linhas por venda, o resultado seria "sim". O padrão é reutilizável depois de qualquer JOIN.',
          err: [
            [`SELECT COUNT(*) AS linhas, COUNT(DISTINCT p.product_id) AS vendas_distintas, CASE WHEN COUNT(*) <> COUNT(DISTINCT p.product_id) THEN 'sim' ELSE 'nao' END AS duplicado FROM sales s JOIN products p ON p.product_id = s.product_id`, 'A chave testada foi a do produto, que naturalmente se repete em várias vendas. A unicidade a verificar é a da venda (sale_id), a granularidade do resultado.'],
          ],
        }),
      ],
    },
    {
      title: 'Reconciliar Duas Consultas',
      briefing: 'Dois relatórios que deveriam mostrar o mesmo número mostram números diferentes. O Auditor não escolhe um dos dois: encontra exatamente as linhas que estão em um e não estão no outro.',
      difficulty: 'medium',
      exercises: [
        sq({
          ds: G,
          p: 'O relatório A soma todos os pedidos do arquivo do Sul (2475,10) e o relatório B soma só os que casam com um cliente (1877,20). Liste os order_id que estão no relatório A e não estão no B, em ordem crescente, usando um operador de conjuntos.',
          cols: ['order_id'],
          ordered: true,
          sol: `SELECT order_id FROM south_orders
EXCEPT
SELECT s.order_id
FROM south_orders s
JOIN customers c ON c.legacy_code = s.client_code
ORDER BY order_id`,
          sk: ['sql.set-ops', 'sql.validation', 'sql.orphan-keys'],
          h: [
            'Pense nos dois relatórios como dois conjuntos de order_id e na diferença entre eles.',
            'O operador que devolve o que está no primeiro conjunto e não está no segundo é EXCEPT. A ordem das consultas importa.',
            'Primeiro SELECT: todos os order_id de south_orders. Depois do EXCEPT, os order_id que passam pelo JOIN com customers.',
          ],
          why: 'EXCEPT mostra exatamente o que explica a diferença entre os dois relatórios: três pedidos órfãos, cujos valores somados (597,90) são a diferença entre 2475,10 e 1877,20. Reconciliar é achar as linhas, não apenas os totais.',
          err: [
            [`SELECT s.order_id FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code EXCEPT SELECT order_id FROM south_orders ORDER BY order_id`, 'A ordem do EXCEPT está invertida: o que está em B e não está em A é vazio. O operador subtrai o segundo conjunto do primeiro.'],
          ],
        }),
        sq({
          p: 'O relatório por região usa stores e fecha com o total do reino. O relatório por cidade do cliente usa customers.city e fica com menos. Mostre, em uma linha, quantas vendas (vendas_sem_cidade) e quanto faturamento (valor_sem_cidade) pertencem a clientes sem cidade cadastrada, que explicam a diferença.',
          cols: ['vendas_sem_cidade', 'valor_sem_cidade'],
          sol: `SELECT COUNT(*) AS vendas_sem_cidade,
       SUM(s.total) AS valor_sem_cidade
FROM sales s
JOIN customers c ON c.customer_id = s.customer_id
WHERE c.city IS NULL`,
          sk: ['sql.validation', 'sql.null-filter', 'sql.inner-join'],
          h: [
            'Um relatório agrupado por cidade não tem onde colocar uma venda cujo cliente não tem cidade. Onde esses valores vão parar?',
            'Para quantificar a diferença, identifique as vendas dos clientes com city nula. O teste de NULL usa IS NULL, não igualdade.',
            'JOIN sales com customers, WHERE c.city IS NULL, e depois COUNT(*) e SUM(s.total).',
          ],
          why: 'Agrupar por uma coluna com NULL cria uma linha "vazia" no resultado (ou perde as linhas, se um filtro as eliminar). Quantificar o grupo sem cidade mostra quanto do faturamento ficou fora de um relatório e permite decidir se é aceitável ou se o cadastro precisa de correção.',
          err: [
            [`SELECT COUNT(*) AS vendas_sem_cidade, SUM(s.total) AS valor_sem_cidade FROM sales s JOIN customers c ON c.customer_id = s.customer_id WHERE c.city = ''`, 'Comparar com texto vazio não encontra nada: o cadastro guarda NULL, não uma string vazia. NULL se testa com IS NULL.'],
          ],
        }),
        ch({
          p: 'Duas consultas deveriam devolver os mesmos clientes, mas uma devolve 14 e a outra 15. Qual é a maneira mais confiável de descobrir quais clientes estão em apenas uma delas?',
          opts: [
            'Aplicar EXCEPT nos dois sentidos (A EXCEPT B e B EXCEPT A) e juntar os resultados',
            'Comparar apenas os totais dos dois relatórios',
            'Rodar as duas consultas várias vezes até os números coincidirem',
            'Descartar a consulta com menos linhas',
          ],
          ok: 0,
          sk: ['sql.set-ops', 'sql.validation'],
          h: [
            'A diferença pode ter dois lados: algo que está só em A e algo que está só em B.',
            'Um EXCEPT enxerga somente um sentido. É preciso fazer os dois e juntá-los.',
            '(A EXCEPT B) UNION ALL (B EXCEPT A) lista tudo o que não coincide.',
          ],
          why: 'A diferença entre 14 e 15 pode esconder pares de clientes trocados (um falta em A, outro falta em B). Só a diferença simétrica mostra tudo. Comparar totais não diz quais linhas diferem.',
          err: [
            [1, 'Totais iguais ou diferentes não dizem quem está faltando, e podem coincidir por acaso. É preciso comparar as linhas.'],
          ],
        }),
        sq({
          ds: G,
          p: 'Quais clientes compraram em apenas um dos dois arquivos, Norte ou Sul? Mostre customer_id de cada um, usando para o Sul o código antigo ligado ao cadastro. Clientes que compraram nos dois ou em nenhum não entram.',
          cols: ['customer_id'],
          sol: `(SELECT customer_id FROM north_orders
 EXCEPT
 SELECT c.customer_id FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code)
UNION
(SELECT c.customer_id FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code
 EXCEPT
 SELECT customer_id FROM north_orders)`,
          sk: ['sql.set-ops', 'sql.validation'],
          h: [
            'Duas listas de customer_id: quem comprou no Norte e quem comprou no Sul (esta, via legacy_code). A pergunta pede o que pertence a uma lista, mas não às duas.',
            'É a diferença simétrica: o que está só no Norte somado ao que está só no Sul.',
            '(Norte EXCEPT Sul) UNION (Sul EXCEPT Norte), com parênteses para deixar a ordem de avaliação clara.',
          ],
          why: 'Cada EXCEPT pega um lado da diferença, e o UNION junta os dois. Clientes que compraram nos dois arquivos (como Brenna e Evan) somem das duas partes. Essa é a mesma técnica que reconcilia dois relatórios.',
          err: [
            [`SELECT customer_id FROM north_orders EXCEPT SELECT c.customer_id FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code`, 'Isto cobre só quem comprou no Norte e não no Sul. Falta o outro lado da diferença: quem comprou só no Sul.'],
          ],
        }),
        sq({
          ds: G,
          p: 'Compare os dois arquivos mês a mês. Para cada mês com pedidos, mostre mes (no formato AAAA-MM), total_norte, total_sul e diferenca (total_norte menos total_sul), em ordem de mês.',
          cols: ['mes', 'total_norte', 'total_sul', 'diferenca'],
          ordered: true,
          sol: `SELECT to_char(order_date, 'YYYY-MM') AS mes,
       SUM(amount) FILTER (WHERE origem = 'norte') AS total_norte,
       SUM(amount) FILTER (WHERE origem = 'sul') AS total_sul,
       SUM(amount) FILTER (WHERE origem = 'norte') - SUM(amount) FILTER (WHERE origem = 'sul') AS diferenca
FROM (
  SELECT order_date, amount, 'norte' AS origem FROM north_orders
  UNION ALL
  SELECT order_date, amount, 'sul' AS origem FROM south_orders
) t
GROUP BY 1
ORDER BY 1`,
          sk: ['sql.set-ops', 'sql.conditional-agg', 'sql.date-trunc'],
          h: [
            'Para comparar lado a lado, empilhe os dois arquivos marcando a origem de cada pedido e depois separe as origens em colunas.',
            'UNION ALL com uma coluna fixa de origem; fora dele, agrupe por mês e use uma soma condicional para cada origem.',
            "to_char(order_date, 'YYYY-MM') gera o mês, SUM(amount) FILTER (WHERE origem = 'norte') e o mesmo para 'sul', e a diferença é a subtração das duas.",
          ],
          why: 'Empilhar com um marcador de origem e pivotar com FILTER é um padrão de reconciliação: cada mês mostra os dois totais e a diferença na mesma linha. Se algum mês só existisse em um dos arquivos, a soma do outro seria NULL e a diferença também; aqui os dois têm pedidos em todos os meses.',
          err: [
            [`SELECT to_char(order_date, 'YYYY-MM') AS mes, SUM(amount) FILTER (WHERE origem = 'norte') AS total_norte, SUM(amount) FILTER (WHERE origem = 'sul') AS total_sul, SUM(amount) AS diferenca FROM (SELECT order_date, amount, 'norte' AS origem FROM north_orders UNION ALL SELECT order_date, amount, 'sul' AS origem FROM south_orders) t GROUP BY 1 ORDER BY 1`, 'SUM(amount) sem FILTER soma os dois arquivos, não calcula a diferença. A diferença é total_norte menos total_sul.'],
          ],
        }),
        an({
          p: 'O relatório A (todos os pedidos dos dois arquivos) soma 4355,60. O relatório B (só pedidos com cliente cadastrado) soma 3757,70. Qual é o valor, em reais, dos pedidos que explicam a diferença?',
          ans: [597.9, 597.90],
          sk: ['sql.validation', 'sql.interpretation'],
          h: [
            'A diferença entre dois relatórios deve ser explicada por linhas, e o valor dessas linhas é o que falta.',
            'Todo pedido de B também está em A. O que está em A e não em B é a diferença.',
            'Subtraia o total de B do total de A.',
          ],
          why: '4355,60 - 3757,70 = 597,90, exatamente a soma dos três pedidos órfãos do Sul (410,00 + 128,00 + 59,90). Uma diferença que se explica por linhas conhecidas é uma diferença resolvida.',
          err: [
            [8113.3, 'Você somou os dois relatórios. A diferença entre eles é a subtração: A menos B.'],
          ],
        }),
      ],
    },
    {
      title: 'A Auditoria Completa',
      briefing: 'O Auditor Real reúne tudo: painéis de controle numa só consulta, funis de linhas, relatórios que fecham e a decisão final de entregar ou não um resultado. A pergunta que sempre importa é: o que eu verifiquei antes de dizer que está certo?',
      difficulty: 'medium',
      exercises: [
        sq({
          p: 'Monte um painel de controle da tabela sales em uma linha: linhas, ids_distintos (sale_id distintos), totais_nulos (vendas com total NULL), totais_invalidos (vendas com total menor ou igual a zero) e receita (soma de total).',
          cols: ['linhas', 'ids_distintos', 'totais_nulos', 'totais_invalidos', 'receita'],
          sol: `SELECT COUNT(*) AS linhas,
       COUNT(DISTINCT sale_id) AS ids_distintos,
       COUNT(*) FILTER (WHERE total IS NULL) AS totais_nulos,
       COUNT(*) FILTER (WHERE total <= 0) AS totais_invalidos,
       SUM(total) AS receita
FROM sales`,
          sk: ['sql.validation', 'sql.conditional-agg', 'sql.null-filter'],
          h: [
            'Cada coluna é uma pergunta do tipo "quantas linhas têm o problema X?". Zero é a resposta esperada para os problemas.',
            'Nulos se testam com IS NULL, e valores inválidos com uma comparação. Cada teste pode virar um FILTER sobre COUNT(*).',
            'COUNT(*) FILTER (WHERE total IS NULL) e COUNT(*) FILTER (WHERE total <= 0), ao lado de COUNT(DISTINCT sale_id) e SUM(total).',
          ],
          why: 'Um painel de controle roda uma vez e mede unicidade, nulos e valores impossíveis antes de qualquer análise. O teste de nulos usa IS NULL: total = NULL nunca é verdadeiro e devolveria sempre 0, mesmo que existissem nulos, dando uma falsa sensação de segurança.',
          err: [
            [`SELECT COUNT(*) AS linhas, COUNT(DISTINCT sale_id) AS ids_distintos, COUNT(total) AS totais_nulos, COUNT(*) FILTER (WHERE total <= 0) AS totais_invalidos, SUM(total) AS receita FROM sales`, 'COUNT(total) conta justamente as linhas em que o total NÃO é nulo (aqui, todas). Para contar os nulos, use COUNT(*) FILTER (WHERE total IS NULL), ou a diferença COUNT(*) - COUNT(total).'],
          ],
        }),
        ch({
          p: 'Depois de adicionar um JOIN a uma consulta de receita, o painel de controle do contexto mostrou os valores abaixo. O que o Auditor deve concluir?',
          ctx: tbl('Controle antes e depois do JOIN', ['etapa', 'linhas', 'receita'], [['antes do JOIN', 120, 36151.7], ['depois do JOIN', 132, 38800.1]]),
          opts: [
            'O JOIN duplicou linhas: o relatório não pode ser entregue até a chave do JOIN ser corrigida',
            'O JOIN encontrou vendas novas, e a receita maior é um bom sinal',
            'O resultado está certo, porque o JOIN enriquece as linhas com mais colunas',
            'A receita só mudou por arredondamento, e o número de linhas é irrelevante',
          ],
          ok: 0,
          sk: ['sql.validation', 'sql.fan-out', 'sql.interpretation'],
          h: [
            'Compare as duas linhas do painel: o que deveria permanecer igual depois de um JOIN que apenas acrescenta colunas?',
            'Um JOIN que só enriquece cada venda com dados de outra tabela mantém o número de linhas e a receita.',
            'Mais linhas e mais receita ao mesmo tempo significam que vendas foram contadas mais de uma vez.',
          ],
          why: 'Se o JOIN só acrescentasse colunas, as linhas e a receita permaneceriam iguais. As 12 linhas a mais e a receita maior indicam duplicação (fan-out), provavelmente por uma chave não única do outro lado. Nada disso é arredondamento.',
          err: [
            [1, 'JOIN não cria vendas novas: todas as 120 vendas já existiam. A receita maior vem de vendas repetidas.'],
          ],
        }),
        sq({
          ds: G,
          p: 'Monte o funil de linhas da cadeia pedido, cliente, cidade, região para o arquivo do Norte. Devolva quatro linhas com etapa e linhas, nesta ordem: "pedidos" (linhas de north_orders), "com_cliente" (pedidos que acham o cliente), "com_cidade" (que também acham a cidade) e "com_regiao" (que também acham a região).',
          cols: ['etapa', 'linhas'],
          ordered: true,
          sol: `SELECT etapa, linhas
FROM (
SELECT 'pedidos' AS etapa, COUNT(*) AS linhas, 1 AS ordem
FROM north_orders n
UNION ALL
SELECT 'com_cliente', COUNT(*), 2
FROM north_orders n
JOIN customers c ON c.customer_id = n.customer_id
UNION ALL
SELECT 'com_cidade', COUNT(*), 3
FROM north_orders n
JOIN customers c ON c.customer_id = n.customer_id
JOIN cities ci ON ci.city_id = c.city_id
UNION ALL
SELECT 'com_regiao', COUNT(*), 4
FROM north_orders n
JOIN customers c ON c.customer_id = n.customer_id
JOIN cities ci ON ci.city_id = c.city_id
JOIN regions r ON r.region_id = ci.region_id

) t
ORDER BY ordem`,
          sk: ['sql.validation', 'sql.multi-join', 'sql.set-ops'],
          h: [
            'O funil acompanha a cadeia de JOINs: cada etapa é a anterior com mais uma tabela. O que importa é o número de linhas que sobrevive em cada uma.',
            'Quatro consultas empilhadas com UNION ALL, cada uma com um JOIN a mais que a anterior. Uma coluna fixa de ordem mantém o painel na sequência.',
            'Todas contam COUNT(*) e partem de north_orders. Se todas as etapas devolverem o mesmo número, a cadeia não perde nem duplica linhas.',
          ],
          why: 'Cada etapa deve manter o número de linhas se as chaves estão íntegras e as relações são N:1. Uma queda aponta chaves órfãs; um aumento aponta chaves repetidas. O funil localiza em qual JOIN o problema nasce.',
          err: [
            [`SELECT etapa, linhas FROM (SELECT 'pedidos' AS etapa, COUNT(*) AS linhas, 1 AS ordem FROM north_orders UNION ALL SELECT 'com_cliente', COUNT(*), 2 FROM north_orders n JOIN customers c ON c.customer_id = n.customer_id UNION ALL SELECT 'com_cidade', COUNT(*), 3 FROM north_orders n JOIN customers c ON c.customer_id = n.customer_id JOIN cities ci ON ci.city_id = c.city_id UNION ALL SELECT 'com_regiao', COUNT(*), 4 FROM north_orders n JOIN customers c ON c.customer_id = n.customer_id JOIN cities ci ON ci.city_id = c.city_id JOIN regions r ON r.region_id = ci.region_id WHERE r.name <> 'Norte Gelado') t ORDER BY ordem`, 'O WHERE na última etapa filtra linhas e mistura o filtro de negócio com a verificação do JOIN. O funil deve contar só o efeito dos JOINs.'],
          ],
        }),
        sq({
          p: 'Para a análise de uma campanha, o Auditor quer um retrato da qualidade do cadastro. Em uma linha, mostre clientes (total de clientes), sem_cidade (clientes com city NULL), sem_compra (clientes que nunca compraram) e pct_sem_compra (percentual dos sem compra, com 1 casa decimal).',
          cols: ['clientes', 'sem_cidade', 'sem_compra', 'pct_sem_compra'],
          sol: `SELECT COUNT(*) AS clientes,
       COUNT(*) FILTER (WHERE c.city IS NULL) AS sem_cidade,
       COUNT(*) FILTER (WHERE NOT EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id)) AS sem_compra,
       ROUND(100.0 * COUNT(*) FILTER (WHERE NOT EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id)) / COUNT(*), 1) AS pct_sem_compra
FROM customers c`,
          sk: ['sql.validation', 'sql.exists', 'sql.conditional-agg'],
          h: [
            'A base da consulta é customers, e cada indicador é uma contagem condicional sobre os clientes.',
            'Cliente sem compra é cliente para o qual não existe nenhuma venda: um NOT EXISTS correlacionado dentro do FILTER.',
            'COUNT(*) FILTER (WHERE city IS NULL), COUNT(*) FILTER (WHERE NOT EXISTS (...)) e o percentual com 100.0 * ... / COUNT(*).',
          ],
          why: 'O NOT EXISTS evita multiplicar clientes por vendas, e o FILTER permite colocar vários indicadores na mesma linha. Os 3 clientes sem cidade e os 3 sem compra são diferentes (um não implica o outro): conhecer isso orienta a limpeza do cadastro.',
          err: [
            [`SELECT COUNT(*) AS clientes, COUNT(*) FILTER (WHERE c.city IS NULL) AS sem_cidade, COUNT(*) FILTER (WHERE s.sale_id IS NULL) AS sem_compra, ROUND(100.0 * COUNT(*) FILTER (WHERE s.sale_id IS NULL) / COUNT(*), 1) AS pct_sem_compra FROM customers c LEFT JOIN sales s ON s.customer_id = c.customer_id`, 'O LEFT JOIN com sales repete cada cliente uma vez por venda, e clientes passa a contar vendas (mais as linhas dos sem compra). Para testar ausência sem multiplicar linhas, use NOT EXISTS.'],
          ],
        }),
        ch({
          p: 'Antes de enviar o relatório "receita por região", qual conjunto de verificações dá a maior confiança com o menor esforço?',
          opts: [
            'Somar as regiões e comparar com SUM(total) direto de sales, e conferir se o número de linhas não muda depois dos JOINs',
            'Conferir se a consulta tem GROUP BY e ORDER BY',
            'Rodar a consulta duas vezes e ver se o resultado é igual',
            'Verificar se cada região tem mais de uma venda',
          ],
          ok: 0,
          sk: ['sql.validation', 'sql.business-metric'],
          h: [
            'Procure verificações que usem uma fonte independente do relatório, e não só a própria consulta.',
            'A soma direta da tabela de fatos não passa por nenhum JOIN, então ela é uma referência confiável.',
            'Somar as partes e comparar com o total independente revela perdas e duplicações de uma vez.',
          ],
          why: 'A comparação com um total calculado sem JOINs e a checagem das linhas são baratas e pegam as duas falhas mais comuns: perda e duplicação. Rodar duas vezes repete o mesmo erro, e a estrutura da consulta não prova nada sobre o resultado.',
          err: [
            [2, 'A mesma consulta errada produz o mesmo resultado errado quantas vezes for executada. Consistência não é correção.'],
          ],
        }),
        sq({
          p: 'Para fechar a auditoria, monte o relatório de receita por loja com controle embutido: store_id, receita, pct_do_total (percentual da loja na receita do reino, com 1 casa decimal) e confere_com_soma, uma coluna igual a "sim" em todas as linhas se a soma de todas as receitas bater com SUM(total) de sales e "nao" caso contrário. Use CTEs.',
          cols: ['store_id', 'receita', 'pct_do_total', 'confere_com_soma'],
          sol: `WITH por_loja AS (
  SELECT store_id, SUM(total) AS receita
  FROM sales
  GROUP BY store_id
), controle AS (
  SELECT SUM(total) AS total_geral FROM sales
)
SELECT p.store_id,
       p.receita,
       ROUND(100.0 * p.receita / c.total_geral, 1) AS pct_do_total,
       CASE WHEN (SELECT SUM(receita) FROM por_loja) = c.total_geral THEN 'sim' ELSE 'nao' END AS confere_com_soma
FROM por_loja p
CROSS JOIN controle c`,
          sk: ['sql.validation', 'sql.cte-chain', 'sql.share-of-total'],
          h: [
            'Duas CTEs: uma com a receita de cada loja e outra com o total geral calculado direto de sales, por um caminho independente.',
            'O total geral é uma linha só; para combiná-lo com todas as lojas, junte as duas CTEs sem condição (CROSS JOIN) ou com uma subconsulta escalar.',
            'O percentual é 100.0 * p.receita / c.total_geral, e o CASE compara SUM das receitas por loja com o total geral.',
          ],
          why: 'O percentual da participação só faz sentido se o total geral usado como denominador for confiável, e a coluna de controle confirma que as partes fecham com ele. É o padrão de relatório entregável: o resultado e a prova de que ele fecha.',
          err: [
            [`WITH por_loja AS (SELECT store_id, SUM(total) AS receita FROM sales GROUP BY store_id) SELECT store_id, receita, ROUND(100.0 * receita / (SELECT SUM(receita) FROM por_loja WHERE store_id = 1), 1) AS pct_do_total, 'sim' AS confere_com_soma FROM por_loja`, 'O denominador usa só a receita da loja 1, e a coluna de controle é um texto fixo. O total geral deve vir de todas as vendas, e o "sim" precisa ser resultado de uma comparação.'],
          ],
        }),
      ],
    },
  ],
  exam: [
    { prompt: 'Uma consulta lê 120 linhas de sales e, depois de um JOIN, o resultado tem 150 linhas sem nenhum filtro novo. Qual é a explicação mais provável?', options: ['Algumas vendas casaram com mais de uma linha da outra tabela (chave repetida)', 'O JOIN adicionou vendas que não estavam na tabela', 'O banco repetiu linhas por erro', 'O COUNT(*) conta linhas de forma incorreta com JOIN'], correct: 0, skill: 'Duplicação por JOIN', explanation: 'O número de linhas só cresce depois de um JOIN quando a chave se repete no lado ligado: a relação é 1:N. As somas das colunas de sales ficarão infladas.' },
    { prompt: 'A soma de uma receita por região é menor que SUM(total) da tabela de vendas. Qual é a causa mais provável?', options: ['Um JOIN comum descartou vendas sem correspondência', 'O GROUP BY duplicou vendas', 'A coluna total tem tipo errado', 'O ORDER BY removeu linhas'], correct: 0, skill: 'Linhas perdidas', explanation: 'Partes menores que o todo apontam para perda de linhas. INNER JOIN com chave sem correspondência (órfã ou NULL) é a causa mais comum.' },
    { prompt: 'Para listar as linhas que um INNER JOIN deixaria de fora, qual abordagem é a mais direta?', options: ['LEFT JOIN com WHERE na chave da direita IS NULL', 'JOIN com WHERE chave IS NULL', 'GROUP BY com HAVING COUNT(*) = 0', 'UNION das duas tabelas'], correct: 0, skill: 'Anti-join para auditoria', explanation: 'O LEFT JOIN preserva as linhas da esquerda e deixa NULL na direita onde não há par. Filtrar esse NULL mostra exatamente as linhas perdidas num INNER JOIN.' },
    { prompt: 'O que COUNT(*) = COUNT(DISTINCT sale_id) prova sobre o resultado de uma consulta?', options: ['Que cada venda aparece em apenas uma linha', 'Que não há vendas sem cliente', 'Que a receita está correta', 'Que não há valores NULL em nenhuma coluna'], correct: 0, skill: 'Teste de unicidade', explanation: 'A igualdade mostra que sale_id é único no resultado: não há duplicação por JOIN. Não diz nada sobre receita, nulos ou clientes.' },
    { prompt: 'Qual consulta é mais adequada para comparar duas listas de ids e achar o que está só na primeira?', options: ['SELECT id FROM a EXCEPT SELECT id FROM b', 'SELECT id FROM a INTERSECT SELECT id FROM b', 'SELECT id FROM a UNION SELECT id FROM b', 'SELECT id FROM a JOIN b ON a.id = b.id'], correct: 0, skill: 'EXCEPT', explanation: 'EXCEPT devolve o que está no primeiro conjunto e não está no segundo. INTERSECT devolve o que está nos dois, e UNION e JOIN combinam ou casam as listas.' },
    { prompt: 'Duas listas A e B têm 14 e 15 clientes. Por que A EXCEPT B pode devolver zero linhas, mesmo com as listas diferentes?', options: ['Porque B pode ter clientes que A não tem; o EXCEPT só enxerga o sentido A para B', 'Porque EXCEPT ignora os ids repetidos', 'Porque EXCEPT só funciona quando as listas têm o mesmo tamanho', 'Porque EXCEPT devolve sempre as linhas do segundo conjunto'], correct: 0, skill: 'Diferença simétrica', explanation: 'A EXCEPT B mostra só o que sobra em A. Se todo cliente de A está em B, o resultado é vazio, mesmo que B tenha um a mais. Para ver as duas diferenças, faça B EXCEPT A também.' },
    { prompt: 'Brenna tem 3 pedidos no Norte e 1 no Sul. Em customers LEFT JOIN north_orders LEFT JOIN south_orders, quantas linhas ela gera e o que acontece com SUM(s.amount)?', options: ['3 linhas; o pedido do Sul é somado 3 vezes', '1 linha; o total do Norte é somado uma vez', '4 linhas; as somas ficam corretas', '3 linhas; as somas ficam corretas porque são colunas diferentes'], correct: 0, skill: 'Multiplicação por JOINs paralelos', explanation: 'Dois LEFT JOIN 1:N do mesmo cliente se multiplicam: 3 x 1 = 3 linhas, e o pedido do Sul se repete em todas. A solução é agregar cada lado antes de juntar.' },
    { prompt: 'Qual é a principal vantagem de agregar cada tabela em uma CTE antes de juntá-las?', options: ['Cada lado chega ao JOIN com uma linha por chave, e as linhas não se multiplicam', 'O banco executa a consulta mais rápido sempre', 'A CTE remove automaticamente os valores NULL', 'A CTE substitui a necessidade de GROUP BY'], correct: 0, skill: 'Agregar antes de juntar', explanation: 'Com granularidade igual nos dois lados, o JOIN é 1:1 e nenhuma soma se multiplica. É o remédio padrão para o fan-out entre duas relações 1:N.' },
    { prompt: 'Por que SUM(DISTINCT amount) não é uma boa correção para uma soma inflada por JOIN?', options: ['Porque elimina também pedidos diferentes que têm o mesmo valor', 'Porque DISTINCT não funciona com números', 'Porque SUM(DISTINCT) é mais lento que SUM', 'Porque DISTINCT só funciona com texto'], correct: 0, skill: 'DISTINCT não resolve fan-out', explanation: 'SUM(DISTINCT) descarta valores repetidos, e pedidos legítimos de mesmo valor seriam perdidos. A correção é eliminar a duplicação na origem.' },
    { prompt: 'Uma consulta usa COUNT(*) FILTER (WHERE total = NULL) para contar totais ausentes e devolve sempre 0. Qual é o erro?', options: ['A comparação com NULL nunca é verdadeira; o certo é IS NULL', 'FILTER não aceita comparações com NULL', 'COUNT(*) não conta linhas nulas', 'O total precisa ser convertido para texto'], correct: 0, skill: 'Teste de nulos', explanation: 'Qualquer comparação com = NULL resulta em desconhecido e nunca passa pelo filtro. O teste de ausência é IS NULL, e o erro é perigoso porque dá a falsa sensação de que não há nulos.' },
    { prompt: 'Um relatório devolve receita por loja e uma coluna de controle. Qual comparação é a melhor prova de que o relatório fecha?', options: ['A soma da receita das lojas é igual a SUM(total) calculada direto na tabela de vendas', 'A receita de cada loja é positiva', 'O número de lojas é igual ao número de vendedores', 'A loja com maior receita é a mesma do mês anterior'], correct: 0, skill: 'Soma de controle', explanation: 'Um total calculado por um caminho independente, sem JOINs, é a referência mais confiável. Se as partes somam o total, não houve perda nem duplicação.' },
  ],
  boss: {
    id: 'sql-validation-boss',
    name: 'O Selo Partido',
    epithet: 'Guardião dos Totais Perdidos',
    theme: 'Validação / EXCEPT / agregar antes de juntar',
    artKey: 'mask:sql:CHK',
    dataset: G,
    difficulty: 'medium',
    xpReward: 270,
    coinReward: 105,
    description: 'Um selo de cera partido ao meio, cujas metades nunca coincidem. Ele só se recompõe diante de quem concilia os arquivos sem perder nem multiplicar nada.',
    lore: 'O Selo Partido autenticava os registros dos dois arquivos. Quando eles se separaram, cada metade passou a afirmar um total diferente, e o selo se rachou. Diz a lenda que só um auditor que encontra cada linha divergente consegue unir as metades.',
    problem: `O Selo Partido exige cinco conciliações entre o arquivo do Norte, o do Sul e o cadastro de clientes.

• A lista de order_id dos pedidos do Sul sem cliente cadastrado (uma coluna).
• Por cliente (customer_id): o número de pedidos nos dois arquivos somados, com o Sul ligado pelo código antigo.
• Por cliente (customer_id): o valor total gasto nos dois arquivos, sem duplicar nenhum pedido.
• A lista de customer_id dos clientes que compraram em apenas um dos arquivos (uma coluna).
• Por mês (AAAA-MM): a diferença entre o total do Norte e o total do Sul.

Cada conciliação correta causa dano.`,
    objectives: [
      { id: 'sql-validation-boss-orphans', label: 'Pedidos órfãos', description: 'order_id dos pedidos do Sul sem cliente cadastrado.', damage: 20, mode: 'resultset', skill: 'Anti-join', recoveryStage: 'sql-validation', solution: 'SELECT s.order_id FROM south_orders s LEFT JOIN customers c ON c.legacy_code = s.client_code WHERE c.customer_id IS NULL' },
      { id: 'sql-validation-boss-orders', label: 'Pedidos por cliente', description: 'Pedidos dos dois arquivos por customer_id.', damage: 20, mode: 'column', keyColumns: ['customer_id'], skill: 'UNION ALL e granularidade', recoveryStage: 'sql-validation', solution: 'SELECT customer_id, COUNT(*) AS v FROM (SELECT customer_id FROM north_orders UNION ALL SELECT c.customer_id FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code) t GROUP BY customer_id', solutionColumn: 'v' },
      { id: 'sql-validation-boss-total', label: 'Total sem duplicar', description: 'Valor total gasto por customer_id nos dois arquivos.', damage: 20, mode: 'column', keyColumns: ['customer_id'], skill: 'Agregar antes de juntar', recoveryStage: 'sql-validation', solution: 'SELECT customer_id, SUM(amount) AS v FROM (SELECT customer_id, amount FROM north_orders UNION ALL SELECT c.customer_id, s.amount FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code) t GROUP BY customer_id', solutionColumn: 'v' },
      { id: 'sql-validation-boss-one-archive', label: 'Só em um arquivo', description: 'customer_id de quem comprou em apenas um dos arquivos.', damage: 20, mode: 'resultset', skill: 'Diferença simétrica', recoveryStage: 'sql-validation', solution: '(SELECT customer_id FROM north_orders EXCEPT SELECT c.customer_id FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code) UNION (SELECT c.customer_id FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code EXCEPT SELECT customer_id FROM north_orders)' },
      { id: 'sql-validation-boss-monthly-gap', label: 'Diferença mensal', description: 'Total do Norte menos total do Sul, por mês AAAA-MM.', damage: 20, mode: 'column', keyColumns: ['mes'], skill: 'Reconciliação por período', recoveryStage: 'sql-validation', solution: "SELECT mes, SUM(amount) FILTER (WHERE origem = 'n') - SUM(amount) FILTER (WHERE origem = 's') AS v FROM (SELECT to_char(order_date, 'YYYY-MM') AS mes, amount, 'n' AS origem FROM north_orders UNION ALL SELECT to_char(order_date, 'YYYY-MM'), amount, 's' FROM south_orders) t GROUP BY mes", solutionColumn: 'v' },
    ],
    hints: [
      { title: 'Linhas, não só totais', cost: 10, body: 'Para a primeira e a quarta conciliações, a resposta são linhas: um anti-join encontra os órfãos e EXCEPT encontra as diferenças entre conjuntos.' },
      { title: 'Empilhe, depois agregue', cost: 20, body: 'Para pedidos e total por cliente, empilhe os dois arquivos com UNION ALL (o Sul com customer_id vindo do legacy_code) e só então agrupe. Juntar tudo ao cliente multiplica as linhas.' },
      { title: 'Os dois sentidos', cost: 30, body: 'Quem comprou em apenas um arquivo é (Norte EXCEPT Sul) UNION (Sul EXCEPT Norte): uma diferença simétrica.' },
      { title: 'Solução parcial', cost: 60, body: "SELECT s.order_id\nFROM south_orders s\nLEFT JOIN customers c ON c.legacy_code = s.client_code\nWHERE c.customer_id IS NULL;\n\nFaltam os pedidos e o total por cliente, os clientes de um arquivo só e a diferença mensal." },
    ],
  },
}

export default stage
