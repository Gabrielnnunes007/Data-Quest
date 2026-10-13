import type { NewStage } from './helpers.ts'
import { an, ch, code, sq, tbl } from './sql-kit.ts'

const stage: NewStage = {
  id: 'sql-conditional-agg',
  name: 'AGREGAÇÃO CONDICIONAL',
  subtitle: 'A Balança do Alquimista',
  description: 'Calcule várias métricas na mesma linha com CASE dentro de agregações e FILTER: contagens e somas condicionais, taxas, percentuais por segmento e tabelas cruzadas.',
  narrative: 'Na bancada do alquimista, uma única balança pesa vários ingredientes ao mesmo tempo, cada um em seu prato. Quem aprende a pesar por segmento entrega ao conselho tabelas inteiras numa só passagem, sem repetir a consulta para cada grupo.',
  artKey: 'alchemy',
  published: true,
  xpReward: 120,
  coinReward: 45,
  missions: [
    {
      title: 'Dois Pratos na Balança',
      briefing: 'O alquimista quer, numa só linha por loja, o total de vendas e quantas delas atendem a uma condição. Existem duas sintaxes para isso: COUNT(*) FILTER (WHERE ...) e SUM(CASE WHEN ... THEN ... END). Aprenda a trocar uma pela outra.',
      difficulty: 'medium',
      exercises: [
        sq({
          p: 'O alquimista quer comparar o movimento de cada loja com o das vendas grandes, aquelas de 500 ou mais. Para cada loja, mostre store_id, o total de vendas (vendas) e quantas foram grandes (vendas_grandes), em uma única consulta.',
          cols: ['store_id', 'vendas', 'vendas_grandes'],
          sol: `SELECT store_id,
       COUNT(*) AS vendas,
       COUNT(*) FILTER (WHERE total >= 500) AS vendas_grandes
FROM sales
GROUP BY store_id`,
          sk: ['sql.conditional-agg', 'sql.group-by'],
          h: [
            'São duas contagens por loja: uma de todas as vendas e outra só das vendas que passam de um limite. As duas precisam sair na mesma linha.',
            'Um WHERE valeria para a consulta inteira e apagaria o total. O PostgreSQL oferece FILTER (WHERE ...) logo depois de uma agregação, para que só ela enxergue o recorte.',
            'Escreva COUNT(*) para as vendas e COUNT(*) FILTER (WHERE total >= 500) para as grandes, e agrupe por store_id.',
          ],
          why: 'FILTER restringe apenas a agregação que o carrega. O COUNT(*) sem filtro continua contando todas as vendas do grupo, e o COUNT(*) FILTER conta só as de 500 ou mais, as duas na mesma linha.',
          err: [
            [`SELECT store_id, COUNT(*) AS vendas, COUNT(*) AS vendas_grandes FROM sales WHERE total >= 500 GROUP BY store_id`, 'O WHERE de total >= 500 vale para a consulta inteira: as duas colunas passam a contar só vendas grandes. Para manter o total, o recorte precisa ficar dentro de um FILTER.'],
            [`SELECT store_id, COUNT(*) AS vendas, COUNT(total >= 500) AS vendas_grandes FROM sales GROUP BY store_id`, 'COUNT(total >= 500) conta valores não nulos, e a comparação devolve verdadeiro ou falso, nunca NULL. O resultado é igual ao total de vendas. Use FILTER (WHERE ...).'],
          ],
        }),
        sq({
          p: 'O livro-caixa quer o faturamento de cada loja separado entre Poções e Armas, lado a lado. Para cada loja, mostre store_id, faturamento_pocoes e faturamento_armas, usando FILTER sobre o total das vendas.',
          cols: ['store_id', 'faturamento_pocoes', 'faturamento_armas'],
          sol: `SELECT s.store_id,
       SUM(s.total) FILTER (WHERE p.category = 'Poções') AS faturamento_pocoes,
       SUM(s.total) FILTER (WHERE p.category = 'Armas') AS faturamento_armas
FROM sales s
JOIN products p ON p.product_id = s.product_id
GROUP BY s.store_id`,
          sk: ['sql.conditional-agg', 'sql.inner-join'],
          h: [
            'A categoria está em products, não em sales. A primeira decisão é qual JOIN traz essa informação.',
            'Cada faturamento é uma soma de total com um recorte de categoria diferente: duas colunas, duas agregações com FILTER.',
            "Depois de juntar products, escreva SUM(s.total) FILTER (WHERE p.category = 'Poções') e a mesma ideia para 'Armas', agrupando por s.store_id.",
          ],
          why: 'O JOIN leva a categoria para cada linha de venda, e cada FILTER decide quais linhas entram em qual soma. Uma loja sem vendas de Armas teria NULL na coluna, porque SUM de nenhuma linha é NULL.',
          err: [
            [`SELECT s.store_id, SUM(s.total) FILTER (WHERE p.category IN ('Poções', 'Armas')) AS faturamento_pocoes, SUM(s.total) FILTER (WHERE p.category IN ('Poções', 'Armas')) AS faturamento_armas FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY s.store_id`, 'As duas colunas usam o mesmo recorte e ficam iguais à soma das duas categorias. Cada coluna precisa de uma condição própria, uma categoria em cada FILTER.'],
          ],
        }),
        ch({
          p: 'Duas consultas tentam contar as vendas grandes (total de 500 ou mais). A consulta A usa COUNT(CASE WHEN total >= 500 THEN 1 ELSE 0 END) e a consulta B usa SUM(CASE WHEN total >= 500 THEN 1 ELSE 0 END). Sobre 120 vendas, A devolveu 120 e B devolveu 21. Qual é o diagnóstico?',
          opts: [
            'COUNT conta todo valor não nulo, inclusive os zeros do ELSE; somente a consulta B conta as vendas grandes',
            'A consulta A está certa e a B perdeu vendas porque SUM ignora o ELSE',
            'As duas estão certas: a diferença vem da ordem em que o banco avalia o CASE',
            'COUNT só funciona com FILTER, por isso devolveu o total de linhas',
          ],
          ok: 0,
          sk: ['sql.conditional-agg', 'sql.interpretation'],
          h: [
            'Observe o que o CASE devolve quando a venda NÃO é grande. É um NULL?',
            'COUNT(expressão) conta as linhas em que a expressão não é NULL. Um zero é um valor, não a ausência de valor.',
            'Para contar com CASE, use SUM(CASE ... THEN 1 ELSE 0 END) ou COUNT(CASE ... THEN 1 END), sem ELSE, de modo que as outras linhas virem NULL.',
          ],
          why: 'O ELSE 0 transforma as vendas pequenas em zeros, e COUNT conta zeros do mesmo jeito que conta uns: 120 linhas, 120 valores não nulos. A consulta B soma os uns e acerta. Para usar COUNT com CASE, é preciso retirar o ELSE, e então as linhas pequenas viram NULL e ficam de fora.',
          err: [
            [1, 'SUM soma os valores 1 e 0 e entrega exatamente o número de vendas grandes. Quem inflou o resultado foi o COUNT da consulta A, que conta os zeros.'],
          ],
        }),
        sq({
          p: 'O cartório de devoluções quer saber, para cada loja que teve alguma venda devolvida, quantas devoluções vieram com motivo registrado (com_motivo) e quantas ficaram sem motivo (sem_motivo). Mostre store_id, com_motivo e sem_motivo.',
          cols: ['store_id', 'com_motivo', 'sem_motivo'],
          sol: `SELECT s.store_id,
       COUNT(*) FILTER (WHERE r.reason IS NOT NULL) AS com_motivo,
       COUNT(*) FILTER (WHERE r.reason IS NULL) AS sem_motivo
FROM returns r
JOIN sales s ON s.sale_id = r.sale_id
GROUP BY s.store_id`,
          sk: ['sql.conditional-agg', 'sql.null-filter'],
          h: [
            'A devolução não conhece a loja: returns se liga a sales pelo sale_id, e é sales que tem o store_id.',
            'Cada devolução cai em um de dois grupos, com ou sem motivo, e um teste de nulidade separa os dois. Pense em duas agregações condicionais.',
            'Parta de returns, junte sales e use COUNT(*) FILTER (WHERE r.reason IS NOT NULL) ao lado de COUNT(*) FILTER (WHERE r.reason IS NULL).',
          ],
          why: 'O teste de nulo dentro do FILTER separa as devoluções em dois grupos que, juntos, somam todas as devoluções da loja. Partindo de returns, só aparecem lojas que tiveram devolução, como o enunciado pede.',
          err: [
            [`SELECT s.store_id, COUNT(r.reason) AS com_motivo, COUNT(r.reason) AS sem_motivo FROM returns r JOIN sales s ON s.sale_id = r.sale_id GROUP BY s.store_id`, 'COUNT(r.reason) ignora os NULL, então só serve para a coluna com_motivo. Ela não pode ser repetida para contar o que está sem motivo: use FILTER (WHERE r.reason IS NULL).'],
          ],
        }),
        sq({
          p: 'O estagiário tentou mostrar, por loja, as vendas e as vendas grandes (total de 500 ou mais), mas as duas colunas saíram iguais. Corrija a consulta do contexto, mantendo store_id, vendas e vendas_grandes.',
          ctx: code(`SELECT store_id,
       COUNT(*) AS vendas,
       COUNT(*) AS vendas_grandes
FROM sales
WHERE total >= 500
GROUP BY store_id;`),
          cols: ['store_id', 'vendas', 'vendas_grandes'],
          sol: `SELECT store_id,
       COUNT(*) AS vendas,
       COUNT(*) FILTER (WHERE total >= 500) AS vendas_grandes
FROM sales
GROUP BY store_id`,
          sk: ['sql.debug', 'sql.conditional-agg'],
          h: [
            'Compare as duas colunas: com o mesmo COUNT(*) e um WHERE comum, elas só poderiam mesmo sair iguais.',
            'O WHERE descartou as vendas pequenas antes de qualquer contagem. A coluna vendas precisa enxergar todas as linhas, e só a segunda deve enxergar o recorte.',
            'Remova o WHERE e passe a condição para um FILTER (WHERE total >= 500) na coluna vendas_grandes.',
          ],
          why: 'WHERE filtra linhas antes de agrupar e vale para todas as colunas. FILTER vale só para uma agregação. A consulta corrigida conta todas as vendas na primeira coluna e só as de 500 ou mais na segunda.',
          err: [
            [`SELECT store_id, COUNT(*) AS vendas, COUNT(*) AS vendas_grandes FROM sales WHERE total >= 500 GROUP BY store_id`, 'Esta é a consulta original: o WHERE ainda apaga as vendas pequenas e as duas colunas continuam iguais.'],
          ],
        }),
        sq({
          p: 'O conselho quer comparar o primeiro e o segundo trimestres do ano em cada categoria de produto. Para cada categoria, mostre category, o faturamento de janeiro a março (faturamento_t1) e o de abril a junho (faturamento_t2), com datas de 2026.',
          cols: ['category', 'faturamento_t1', 'faturamento_t2'],
          sol: `SELECT p.category,
       SUM(s.total) FILTER (WHERE s.sale_date >= '2026-01-01' AND s.sale_date < '2026-04-01') AS faturamento_t1,
       SUM(s.total) FILTER (WHERE s.sale_date >= '2026-04-01' AND s.sale_date < '2026-07-01') AS faturamento_t2
FROM sales s
JOIN products p ON p.product_id = s.product_id
GROUP BY p.category`,
          sk: ['sql.conditional-agg', 'sql.dates', 'sql.inner-join'],
          h: [
            'Cada trimestre é um intervalo de datas, e cada intervalo vira o recorte de uma coluna.',
            'Use sempre o início inclusivo e o fim exclusivo, como >= 1º dia do trimestre e < 1º dia do trimestre seguinte, para não perder o último dia do período.',
            "SUM(s.total) FILTER (WHERE s.sale_date >= '2026-01-01' AND s.sale_date < '2026-04-01') é a primeira coluna; a segunda segue o mesmo modelo para abril a junho.",
          ],
          why: 'Duas somas condicionais pivotam os trimestres em colunas. Com o fim exclusivo, uma venda feita em 31 de março entra no primeiro trimestre e uma de 1º de abril entra no segundo, sem lacunas nem sobreposição.',
          err: [
            [`SELECT p.category, SUM(s.total) FILTER (WHERE s.sale_date >= '2026-01-01' AND s.sale_date < '2026-03-30') AS faturamento_t1, SUM(s.total) FILTER (WHERE s.sale_date >= '2026-04-01' AND s.sale_date < '2026-07-01') AS faturamento_t2 FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category`, 'O primeiro trimestre terminou antes de 30 de março e perdeu as vendas desse dia (e as do dia 31, se houver). Prefira o fim exclusivo no dia seguinte ao fim do período: < 2026-04-01.'],
          ],
        }),
      ],
    },
    {
      title: 'Taxas e Percentuais',
      briefing: 'Números absolutos enganam quando os grupos têm tamanhos diferentes. O alquimista quer proporções: que fração das vendas de cada grupo atende a uma condição. A divisão entre inteiros e o denominador certo são as pedras no caminho.',
      difficulty: 'medium',
      exercises: [
        sq({
          p: 'Para cada nível de cliente (tier), qual percentual das vendas é de 500 ou mais? Mostre tier e pct_grandes (de 0 a 100, com 1 casa decimal).',
          cols: ['tier', 'pct_grandes'],
          sol: `SELECT c.tier,
       ROUND(100.0 * COUNT(*) FILTER (WHERE s.total >= 500) / COUNT(*), 1) AS pct_grandes
FROM sales s
JOIN customers c ON c.customer_id = s.customer_id
GROUP BY c.tier`,
          sk: ['sql.conditional-agg', 'sql.cast', 'sql.inner-join'],
          h: [
            'Um percentual é parte dividida pelo todo: aqui, vendas grandes do nível dividido por todas as vendas do nível.',
            'O todo e a parte saem do mesmo GROUP BY, um com FILTER e outro sem. Multiplicar por 100.0 (com ponto decimal) evita que a divisão seja entre inteiros.',
            'Calcule ROUND(100.0 * COUNT(*) FILTER (WHERE s.total >= 500) / COUNT(*), 1) depois de ligar sales a customers.',
          ],
          why: 'Numerador e denominador são agregações do mesmo grupo, e o fator 100.0 força a divisão em decimais. Sem ele, dois inteiros dividem como inteiros e o resultado seria quase sempre 0.',
          err: [
            [`SELECT c.tier, ROUND(100.0 * COUNT(*) FILTER (WHERE s.total >= 500) / COUNT(*)) AS pct_grandes FROM sales s JOIN customers c ON c.customer_id = s.customer_id GROUP BY c.tier`, 'O ROUND sem o segundo argumento arredonda para o inteiro. O enunciado pede uma casa decimal: ROUND(valor, 1).'],
            [`SELECT c.tier, ROUND(100.0 * COUNT(*) FILTER (WHERE s.total >= 500) / (SELECT COUNT(*) FROM sales), 1) AS pct_grandes FROM sales s JOIN customers c ON c.customer_id = s.customer_id GROUP BY c.tier`, 'O denominador virou o total de vendas do reino, não o do nível. Isso mede a fatia de cada nível nas vendas grandes. A pergunta usa as vendas do próprio nível.'],
          ],
        }),
        sq({
          p: 'O relatório do contexto deveria mostrar, por loja, a porcentagem de vendas grandes (500 ou mais), mas todas as lojas aparecem com 0. Corrija a consulta e mostre store_id e pct_grandes com 1 casa decimal.',
          ctx: code(`SELECT store_id,
       COUNT(*) FILTER (WHERE total >= 500) / COUNT(*) * 100 AS pct_grandes
FROM sales
GROUP BY store_id;`),
          cols: ['store_id', 'pct_grandes'],
          sol: `SELECT store_id,
       ROUND(100.0 * COUNT(*) FILTER (WHERE total >= 500) / COUNT(*), 1) AS pct_grandes
FROM sales
GROUP BY store_id`,
          sk: ['sql.debug', 'sql.cast', 'sql.conditional-agg'],
          h: [
            'Os dois COUNT devolvem inteiros. Que tipo de divisão o PostgreSQL faz entre dois inteiros?',
            'Entre inteiros, 3 / 22 vira 0, e multiplicar por 100 depois não recupera o que já se perdeu. A ordem das contas importa.',
            'Comece por 100.0 * e só então divida: 100.0 * COUNT(*) FILTER (...) / COUNT(*). Depois aplique ROUND(..., 1).',
          ],
          why: 'A divisão inteira trunca antes de a multiplicação por 100 acontecer. Colocar 100.0 no início torna a conta decimal desde o primeiro passo, e o ROUND deixa o resultado com uma casa.',
          err: [
            [`SELECT store_id, COUNT(*) FILTER (WHERE total >= 500) / COUNT(*) * 100 AS pct_grandes FROM sales GROUP BY store_id`, 'Esta é a consulta original: a divisão entre inteiros zera tudo. Comece a conta por 100.0.'],
            [`SELECT store_id, 100 * COUNT(*) FILTER (WHERE total >= 500) / COUNT(*) AS pct_grandes FROM sales GROUP BY store_id`, 'Multiplicar por 100 antes ajuda, mas com o inteiro 100 a divisão continua inteira e perde as casas decimais. Use 100.0 para obter o resultado decimal e ROUND(..., 1).']
          ],
        }),
        ch({
          p: 'O conselho quer saber qual categoria de produto tem a pior taxa de devolução. Qual definição de taxa responde a essa pergunta sem distorcer a comparação entre categorias grandes e pequenas?',
          opts: [
            'Vendas devolvidas da categoria divididas pelas vendas da categoria',
            'Número de devoluções da categoria, sem dividir por nada',
            'Vendas devolvidas da categoria divididas pelo total de devoluções do reino',
            'Valor devolvido da categoria dividido pelo número de produtos da categoria',
          ],
          ok: 0,
          sk: ['sql.business-metric', 'sql.conditional-agg'],
          h: [
            'Uma taxa compara o que aconteceu com o que poderia ter acontecido. O que poderia ter sido devolvido em cada categoria?',
            'Uma categoria que vende muito naturalmente devolve mais em números absolutos. O denominador precisa pertencer à mesma categoria que o numerador.',
            'Fique com a opção que divide as devoluções da categoria pelas vendas da própria categoria.',
          ],
          why: 'A taxa de devolução é devoluções sobre vendas do mesmo grupo. A contagem pura favorece quem vende pouco, e dividir pelo total de devoluções mede a participação da categoria entre as devoluções, não o risco de devolver.',
          err: [
            [1, 'A contagem absoluta cresce com o volume de vendas. Uma categoria grande sempre pareceria pior, mesmo devolvendo a mesma fração.'],
            [2, 'Esse quociente mede quanto cada categoria pesa entre as devoluções (participação), não a chance de uma venda da categoria ser devolvida.'],
          ],
        }),
        sq({
          p: 'Calcule a taxa de devolução por categoria. Para cada category, mostre vendas, devolvidas (vendas com devolução) e taxa_devolucao (devolvidas sobre vendas, de 0 a 100, com 1 casa decimal).',
          cols: ['category', 'vendas', 'devolvidas', 'taxa_devolucao'],
          sol: `SELECT p.category,
       COUNT(*) AS vendas,
       COUNT(r.return_id) AS devolvidas,
       ROUND(100.0 * COUNT(r.return_id) / COUNT(*), 1) AS taxa_devolucao
FROM sales s
JOIN products p ON p.product_id = s.product_id
LEFT JOIN returns r ON r.sale_id = s.sale_id
GROUP BY p.category`,
          sk: ['sql.business-metric', 'sql.left-join', 'sql.conditional-agg'],
          h: [
            'Todas as vendas precisam estar no denominador, inclusive as que nunca foram devolvidas. Que tipo de JOIN preserva a venda sem devolução?',
            'Depois do LEFT JOIN, as vendas sem devolução trazem NULL em r.return_id. COUNT(coluna) ignora NULL e COUNT(*) não.',
            'Use COUNT(*) para as vendas, COUNT(r.return_id) para as devolvidas e 100.0 * devolvidas / vendas, com ROUND(..., 1).',
          ],
          why: 'O LEFT JOIN mantém todas as vendas, e a diferença entre COUNT(*) e COUNT(r.return_id) separa o denominador do numerador sem precisar de FILTER. Cada venda tem no máximo uma devolução, então não há duplicação de linhas.',
          err: [
            [`SELECT p.category, COUNT(*) AS vendas, COUNT(r.return_id) AS devolvidas, ROUND(100.0 * COUNT(r.return_id) / COUNT(*), 1) AS taxa_devolucao FROM sales s JOIN products p ON p.product_id = s.product_id JOIN returns r ON r.sale_id = s.sale_id GROUP BY p.category`, 'Com JOIN comum, só sobram as vendas devolvidas e o denominador também vira devoluções: a taxa sai 100% em tudo. Use LEFT JOIN para manter as vendas sem devolução.'],
          ],
        }),
        sq({
          p: 'O mercador quer saber o peso dos Artefatos em cada região. Para cada region, mostre receita (soma de total) e pct_artefatos, o percentual dessa receita que veio de produtos da categoria Artefatos, com 1 casa decimal.',
          cols: ['region', 'receita', 'pct_artefatos'],
          sol: `SELECT st.region,
       SUM(s.total) AS receita,
       ROUND(100.0 * SUM(s.total) FILTER (WHERE p.category = 'Artefatos') / SUM(s.total), 1) AS pct_artefatos
FROM sales s
JOIN stores st ON st.store_id = s.store_id
JOIN products p ON p.product_id = s.product_id
GROUP BY st.region`,
          sk: ['sql.conditional-agg', 'sql.share-of-total', 'sql.multi-join'],
          h: [
            'A região vem de stores e a categoria vem de products, então a consulta passa por dois JOINs a partir de sales.',
            'O percentual é a soma condicional dos Artefatos dividida pela soma de todas as vendas da região: as duas somas saem do mesmo GROUP BY.',
            "ROUND(100.0 * SUM(s.total) FILTER (WHERE p.category = 'Artefatos') / SUM(s.total), 1) resolve a segunda coluna.",
          ],
          why: 'A mesma passada pelas vendas produz a receita total e a receita dos Artefatos de cada região. Dividir uma pela outra dá a participação sem subconsultas.',
          err: [
            [`SELECT st.region, SUM(s.total) AS receita, ROUND(100.0 * COUNT(*) FILTER (WHERE p.category = 'Artefatos') / COUNT(*), 1) AS pct_artefatos FROM sales s JOIN stores st ON st.store_id = s.store_id JOIN products p ON p.product_id = s.product_id GROUP BY st.region`, 'Esta é a participação nas vendas contadas (número de vendas), não na receita. Um Artefato vale muito mais do que a média das vendas, então os percentuais diferem. Some o total.'],
          ],
        }),
        an({
          p: 'O resumo do contexto mostra as vendas de cada nível e quantas foram grandes. Qual é o percentual de vendas grandes considerando os três níveis juntos?',
          ctx: tbl('Vendas por nível', ['tier', 'vendas', 'vendas_grandes'], [['bronze', 20, 5], ['prata', 30, 10], ['ouro', 50, 35]]),
          ans: [35, 35.0],
          sk: ['sql.interpretation', 'sql.conditional-agg'],
          h: [
            'Use só os números da tabela. Para um percentual geral, o que deve ser somado antes de dividir?',
            'A média simples dos três percentuais trata os níveis como se tivessem o mesmo tamanho, o que não é verdade aqui.',
            'Some as vendas grandes de todos os níveis e divida pela soma das vendas, depois multiplique por 100.',
          ],
          why: 'As vendas grandes somam 5 + 10 + 35 = 50, e as vendas somam 20 + 30 + 50 = 100: o percentual geral é 50%. Isso mostra por que não se calcula a taxa geral como média das taxas de cada grupo.',
          err: [
            [42.8, 'Você fez a média simples dos percentuais de cada nível. Os níveis têm tamanhos diferentes e o ouro pesa mais; some os numeradores e os denominadores antes de dividir.'],
          ],
        }),
      ],
    },
    {
      title: 'Tabelas Cruzadas',
      briefing: 'O conselho gosta de tabelas em que cada coluna é um período ou uma categoria. Com agregação condicional, o alquimista transforma linhas em colunas sem sair do SQL, e confere se a soma das colunas fecha com o total.',
      difficulty: 'medium',
      exercises: [
        sq({
          p: 'Monte a tabela de faturamento por categoria e região. Para cada category, mostre uma coluna por região com o faturamento: norte, sul, leste e oeste.',
          cols: ['category', 'norte', 'sul', 'leste', 'oeste'],
          sol: `SELECT p.category,
       SUM(s.total) FILTER (WHERE st.region = 'Norte') AS norte,
       SUM(s.total) FILTER (WHERE st.region = 'Sul') AS sul,
       SUM(s.total) FILTER (WHERE st.region = 'Leste') AS leste,
       SUM(s.total) FILTER (WHERE st.region = 'Oeste') AS oeste
FROM sales s
JOIN products p ON p.product_id = s.product_id
JOIN stores st ON st.store_id = s.store_id
GROUP BY p.category`,
          sk: ['sql.conditional-agg', 'sql.multi-join'],
          h: [
            'A linha do resultado é a categoria, e cada região vira uma coluna. Uma agregação condicional por coluna.',
            'Cada coluna soma s.total com um recorte de região. As regiões estão em stores.',
            "Junte products e stores a sales, agrupe por p.category e escreva SUM(s.total) FILTER (WHERE st.region = 'Norte') AS norte, e assim por diante.",
          ],
          why: 'Cada FILTER separa as vendas de uma região no seu próprio prato. O resultado é um GROUP BY por categoria com as regiões como colunas, o que chamamos de tabela cruzada (pivot).',
          err: [
            [`SELECT p.category, SUM(s.total) AS norte, SUM(s.total) AS sul, SUM(s.total) AS leste, SUM(s.total) AS oeste FROM sales s JOIN products p ON p.product_id = s.product_id JOIN stores st ON st.store_id = s.store_id GROUP BY p.category`, 'Sem FILTER, as quatro colunas repetem o faturamento total da categoria. Cada região precisa de seu próprio recorte.'],
          ],
        }),
        sq({
          p: 'O acompanhamento mensal pede, para cada loja, o número de vendas de janeiro, fevereiro e março de 2026 em colunas separadas. Mostre store_id, jan, fev e mar.',
          cols: ['store_id', 'jan', 'fev', 'mar'],
          sol: `SELECT store_id,
       COUNT(*) FILTER (WHERE sale_date >= '2026-01-01' AND sale_date < '2026-02-01') AS jan,
       COUNT(*) FILTER (WHERE sale_date >= '2026-02-01' AND sale_date < '2026-03-01') AS fev,
       COUNT(*) FILTER (WHERE sale_date >= '2026-03-01' AND sale_date < '2026-04-01') AS mar
FROM sales
GROUP BY store_id`,
          sk: ['sql.conditional-agg', 'sql.dates'],
          h: [
            'Cada mês é um intervalo de datas, e cada intervalo é uma coluna de contagem.',
            'Use início inclusivo e fim exclusivo em cada mês. Todas as vendas de abril a junho ficam fora das três colunas, sem problema.',
            "COUNT(*) FILTER (WHERE sale_date >= '2026-01-01' AND sale_date < '2026-02-01') AS jan, seguido de fev e mar com os intervalos seguintes.",
          ],
          why: 'Uma contagem condicional por mês forma a tabela cruzada loja por mês. Meses sem vendas apareceriam como 0, porque COUNT devolve zero quando nada passa pelo filtro.',
          err: [
            [`SELECT store_id, COUNT(*) FILTER (WHERE sale_date >= '2026-01-01' AND sale_date < '2026-02-01') AS jan, COUNT(*) FILTER (WHERE sale_date >= '2026-02-01' AND sale_date < '2026-03-01') AS fev, COUNT(*) FILTER (WHERE sale_date >= '2026-03-01' AND sale_date < '2026-03-30') AS mar FROM sales GROUP BY store_id`, 'A coluna mar terminou antes de 30 de março e deixou passar as vendas desse dia. Use < 2026-04-01 como fim.'],
          ],
        }),
        sq({
          p: 'Complete a consulta do contexto: o ferreiro quer, por loja, o faturamento de Armas, o de Armaduras e o de todas as outras categorias juntas (outros). Escreva o que falta nas três agregações condicionais.',
          ctx: code(`SELECT s.store_id,
       SUM(s.total) FILTER (WHERE /* Armas */) AS armas,
       SUM(s.total) FILTER (WHERE /* Armaduras */) AS armaduras,
       SUM(s.total) FILTER (WHERE /* todas as outras */) AS outros
FROM sales s
JOIN products p ON p.product_id = s.product_id
GROUP BY s.store_id;`, 'Falta escrever a condição de cada FILTER.'),
          cols: ['store_id', 'armas', 'armaduras', 'outros'],
          sol: `SELECT s.store_id,
       SUM(s.total) FILTER (WHERE p.category = 'Armas') AS armas,
       SUM(s.total) FILTER (WHERE p.category = 'Armaduras') AS armaduras,
       SUM(s.total) FILTER (WHERE p.category NOT IN ('Armas', 'Armaduras')) AS outros
FROM sales s
JOIN products p ON p.product_id = s.product_id
GROUP BY s.store_id`,
          sk: ['sql.conditional-agg', 'sql.in-between'],
          h: [
            'As três colunas precisam cobrir todas as vendas sem se sobrepor: o que não é Arma nem Armadura vai para o terceiro prato.',
            'A terceira condição é o complemento das duas primeiras. NOT IN com a lista das duas categorias expressa isso.',
            "Use p.category = 'Armas', p.category = 'Armaduras' e p.category NOT IN ('Armas', 'Armaduras').",
          ],
          why: 'As três condições particionam as vendas: cada linha cai em exatamente uma coluna. Por isso a soma das três colunas de uma loja é igual ao faturamento total dela, uma conferência fácil de fazer.',
          err: [
            [`SELECT s.store_id, SUM(s.total) FILTER (WHERE p.category = 'Armas') AS armas, SUM(s.total) FILTER (WHERE p.category = 'Armaduras') AS armaduras, SUM(s.total) FILTER (WHERE p.category <> 'Armas') AS outros FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY s.store_id`, 'A coluna outros ainda inclui as Armaduras (elas não são Armas). As colunas se sobrepõem e a soma passa do total da loja. O complemento exclui as duas categorias.'],
          ],
        }),
        sq({
          p: 'O painel de Artefatos mostra NULL nas lojas que nunca os venderam, e o conselho prefere ver 0. Para cada loja, mostre store_id, vendas_artefatos (quantidade de vendas de Artefatos) e receita_artefatos, com 0 quando não houve venda.',
          cols: ['store_id', 'vendas_artefatos', 'receita_artefatos'],
          sol: `SELECT s.store_id,
       COUNT(*) FILTER (WHERE p.category = 'Artefatos') AS vendas_artefatos,
       COALESCE(SUM(s.total) FILTER (WHERE p.category = 'Artefatos'), 0) AS receita_artefatos
FROM sales s
JOIN products p ON p.product_id = s.product_id
GROUP BY s.store_id`,
          sk: ['sql.conditional-agg', 'sql.coalesce', 'sql.null-logic'],
          h: [
            'Uma contagem sem linhas dá 0, mas uma soma sem linhas dá NULL. Qual das duas colunas vai precisar de ajuda?',
            'COALESCE troca o NULL por um valor padrão. Ele deve envolver a agregação inteira, incluindo o FILTER.',
            "Mantenha COUNT(*) FILTER (WHERE p.category = 'Artefatos') e escreva COALESCE(SUM(s.total) FILTER (WHERE p.category = 'Artefatos'), 0).",
          ],
          why: 'COUNT nunca devolve NULL, mas SUM de um conjunto vazio devolve. A loja 2 nunca vendeu Artefatos, então sem o COALESCE sua receita aparece vazia no painel.',
          err: [
            [`SELECT s.store_id, COUNT(*) FILTER (WHERE p.category = 'Artefatos') AS vendas_artefatos, SUM(s.total) FILTER (WHERE p.category = 'Artefatos') AS receita_artefatos FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY s.store_id`, 'A loja sem Artefatos continua com NULL na receita: SUM de nenhuma linha não vira zero sozinho. Envolva a soma com COALESCE(..., 0).'],
          ],
        }),
        ch({
          p: 'Uma tabela cruzada de faturamento por loja e categoria foi montada com FILTER. Ao conferir, a soma das colunas de cada loja ficou menor que SUM(total) da mesma loja. Qual é a causa mais provável?',
          opts: [
            'Existe uma categoria que não foi coberta por nenhuma das colunas da tabela',
            'O FILTER faz a soma contar cada venda duas vezes',
            'O PostgreSQL arredonda cada coluna para baixo antes de somar',
            'A tabela cruzada não pode ser conferida com o total, porque as colunas usam condições diferentes',
          ],
          ok: 0,
          sk: ['sql.validation', 'sql.conditional-agg'],
          h: [
            'A soma das colunas faltou em relação ao total, então algumas vendas não caíram em nenhuma coluna.',
            'Cada venda precisa satisfazer o FILTER de exatamente uma coluna. O que acontece com uma categoria fora de todas as listas?',
            'Procure a categoria esquecida, ou acrescente uma coluna "outros" com o complemento das demais.',
          ],
          why: 'Se as condições das colunas não cobrem todos os casos, as vendas restantes somem da tabela cruzada sem aviso. Ela só fecha com o total quando as colunas particionam o conjunto, e conferir essa soma é o teste certo.',
          err: [
            [3, 'Conferir é possível e recomendado: se as condições particionam as vendas (sem sobreposição e sem lacunas), a soma das colunas tem de ser igual ao total.'],
            [1, 'FILTER não duplica linhas. Se contasse duas vezes a soma ficaria maior que o total, e aqui ficou menor.'],
          ],
        }),
        an({
          p: 'Uma tabela cruzada de faturamento por loja (linhas) e por trimestre (colunas T1 e T2) foi conferida contra o faturamento geral das mesmas lojas, que é 9300. Veja o contexto. Quanto faturamento ficou fora das duas colunas?',
          ctx: tbl('Resultado da tabela cruzada', ['store_id', 'T1', 'T2'], [[1, 1000, 1200], [2, 1500, 1600], [3, 2000, 1700]]),
          ans: [300],
          sk: ['sql.validation', 'sql.interpretation'],
          h: [
            'Some todos os valores das duas colunas e compare com o total informado no enunciado.',
            'A diferença entre o faturamento geral e a soma das colunas é o que nenhuma condição capturou.',
            'T1 soma 4500 e T2 soma 4500. Subtraia a soma das colunas de 9300.',
          ],
          why: 'As colunas somam 4500 + 4500 = 9000, e o total é 9300: faltam 300. Esse valor está em vendas que nenhum dos dois FILTER enxergou (por exemplo, datas fora de T1 e T2). Uma tabela cruzada só é confiável depois de fechar com o total.',
          err: [
            [9000, 'Esse é o valor que as colunas somam. O que ficou fora é a diferença entre o total geral e essa soma.'],
          ],
        }),
      ],
    },
    {
      title: 'Armadilhas da Balança',
      briefing: 'Pesar por segmento tem truques: médias com zeros indevidos, somas que viram NULL, divisões que quebram e JOINs que multiplicam o prato. O alquimista guarda uma lista de armadilhas, e você vai aprender a reconhecê-las.',
      difficulty: 'medium',
      exercises: [
        ch({
          p: 'Para calcular o ticket médio apenas das vendas grandes (total de 500 ou mais) por loja, um analista escreveu AVG(CASE WHEN total >= 500 THEN total ELSE 0 END). Os valores saíram muito abaixo do esperado. Qual é o erro?',
          opts: [
            'O ELSE 0 coloca as vendas pequenas na média com valor zero; o certo é omitir o ELSE (ou usar FILTER)',
            'AVG não aceita CASE dentro dos parênteses',
            'A condição deveria ser total > 500, e por isso a média saiu baixa',
            'O correto seria usar SUM no lugar de AVG',
          ],
          ok: 0,
          sk: ['sql.conditional-agg', 'sql.null-logic'],
          h: [
            'AVG divide pelo número de valores não nulos que recebeu. Quantos valores a expressão entrega por loja?',
            'O ELSE 0 entrega um zero para cada venda pequena, e esses zeros entram na média como se fossem vendas de valor 0.',
            'Sem ELSE, o CASE devolve NULL para as vendas pequenas, e AVG ignora os NULL. AVG(total) FILTER (WHERE total >= 500) tem o mesmo efeito.',
          ],
          why: 'Funções de agregação ignoram NULL, mas não ignoram zero. Com ELSE 0, o denominador da média passa a ser todas as vendas da loja. Sem o ELSE (ou com FILTER), só as vendas grandes entram.',
          err: [
            [3, 'Trocar por SUM entregaria o faturamento das vendas grandes, não a média por venda. O problema é o zero no ELSE, não a função.'],
          ],
        }),
        sq({
          p: 'O painel do contexto devia mostrar quantas vendas de Artefatos cada loja fez, mas a loja 2 mostra um vazio em vez de um número. Corrija-a para que toda loja traga um número inteiro, com 0 quando não houver venda. Mostre store_id e vendas_artefatos.',
          ctx: code(`SELECT s.store_id,
       SUM(CASE WHEN p.category = 'Artefatos' THEN 1 END) AS vendas_artefatos
FROM sales s
JOIN products p ON p.product_id = s.product_id
GROUP BY s.store_id;`),
          cols: ['store_id', 'vendas_artefatos'],
          sol: `SELECT s.store_id,
       COUNT(*) FILTER (WHERE p.category = 'Artefatos') AS vendas_artefatos
FROM sales s
JOIN products p ON p.product_id = s.product_id
GROUP BY s.store_id`,
          sk: ['sql.debug', 'sql.null-logic', 'sql.conditional-agg'],
          h: [
            'Sem ELSE, o CASE devolve NULL nas vendas que não são de Artefatos. O que SUM faz com um grupo em que tudo é NULL?',
            'SUM de valores todos nulos devolve NULL, não zero. Já COUNT devolve zero quando nada passa.',
            "Use COUNT(*) FILTER (WHERE p.category = 'Artefatos'), ou mantenha o SUM e acrescente ELSE 0 ao CASE.",
          ],
          why: 'Uma loja sem nenhuma venda de Artefatos deixa o SUM(CASE ... END) sem valores, e o resultado é NULL. COUNT com FILTER devolve 0 nesse caso. A alternativa SUM(CASE WHEN ... THEN 1 ELSE 0 END) também resolve.',
          err: [
            [`SELECT s.store_id, SUM(CASE WHEN p.category = 'Artefatos' THEN 1 END) AS vendas_artefatos FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY s.store_id`, 'Esta é a consulta original: ainda depende de SUM sobre valores nulos. Defina o 0 com ELSE ou use COUNT com FILTER.'],
          ],
        }),
        sq({
          p: 'A diretoria quer, por loja, o número de vendedores e o número de vendas grandes (500 ou mais). A consulta do contexto mostra números inflados. Corrija-a e mostre store_id, vendedores e vendas_grandes.',
          ctx: code(`SELECT st.store_id,
       COUNT(se.seller_id) AS vendedores,
       COUNT(*) FILTER (WHERE s.total >= 500) AS vendas_grandes
FROM stores st
JOIN sellers se ON se.store_id = st.store_id
JOIN sales s ON s.seller_id = se.seller_id
GROUP BY st.store_id;`),
          cols: ['store_id', 'vendedores', 'vendas_grandes'],
          sol: `SELECT st.store_id,
       COUNT(DISTINCT se.seller_id) AS vendedores,
       COUNT(*) FILTER (WHERE s.total >= 500) AS vendas_grandes
FROM stores st
JOIN sellers se ON se.store_id = st.store_id
JOIN sales s ON s.seller_id = se.seller_id
GROUP BY st.store_id`,
          sk: ['sql.fan-out', 'sql.count-distinct', 'sql.debug'],
          h: [
            'Cada vendedor aparece no resultado do JOIN uma vez por venda. Para uma loja com 22 vendas, quantas linhas há?',
            'COUNT(se.seller_id) conta linhas, não vendedores. O mesmo vendedor se repete tantas vezes quantas vendas fez.',
            'Troque o primeiro COUNT por COUNT(DISTINCT se.seller_id). Cada venda aparece uma só vez, então a coluna de vendas grandes já está certa.',
          ],
          why: 'O JOIN com sales multiplica cada vendedor pelas vendas dele. Para contar vendedores, é preciso COUNT(DISTINCT). A segunda coluna conta vendas, e cada venda continua aparecendo uma única vez, então o FILTER não precisa mudar.',
          err: [
            [`SELECT st.store_id, COUNT(se.seller_id) AS vendedores, COUNT(*) FILTER (WHERE s.total >= 500) AS vendas_grandes FROM stores st JOIN sellers se ON se.store_id = st.store_id JOIN sales s ON s.seller_id = se.seller_id GROUP BY st.store_id`, 'Esta é a consulta original: COUNT(se.seller_id) continua contando uma linha por venda. Use DISTINCT.'],
            [`SELECT st.store_id, COUNT(DISTINCT se.seller_id) AS vendedores, COUNT(DISTINCT s.total) FILTER (WHERE s.total >= 500) AS vendas_grandes FROM stores st JOIN sellers se ON se.store_id = st.store_id JOIN sales s ON s.seller_id = se.seller_id GROUP BY st.store_id`, 'DISTINCT sobre o total desconta vendas de mesmo valor e perde linhas. Para contar vendas use COUNT(*) ou COUNT(s.sale_id).'],
          ],
        }),
        ch({
          p: 'Para um relatório por loja com o total de vendas e também o total só das vendas de 2026-06, uma colega sugere colocar WHERE sale_date >= \'2026-06-01\' na consulta. Isso resolve?',
          opts: [
            'Não: o WHERE também reduziria o total geral. O recorte do mês deve ficar em um FILTER na coluna de junho',
            'Sim: o WHERE afeta só a coluna de junho e preserva o total',
            'Sim, desde que o WHERE venha depois do GROUP BY',
            'Não: FILTER não aceita datas, então o recorte tem de ser um HAVING',
          ],
          ok: 0,
          sk: ['sql.conditional-agg', 'sql.where'],
          h: [
            'Pergunte-se qual é o conjunto de linhas que chega ao GROUP BY. Ele é o mesmo para todas as colunas?',
            'O WHERE corta linhas antes da agregação para a consulta inteira. A coluna do total geral passaria a enxergar só junho.',
            'Quando duas colunas precisam de recortes diferentes sobre as mesmas linhas, cada recorte vira um FILTER ou um CASE dentro da agregação.',
          ],
          why: 'O WHERE decide quais linhas existem para toda a consulta. Para ter um total geral e um total de junho lado a lado, o total fica sem filtro e o de junho leva FILTER (WHERE sale_date >= ...).',
          err: [
            [1, 'O WHERE não é por coluna: ele vale para a consulta inteira. As duas colunas veriam apenas junho.'],
            [3, 'FILTER aceita qualquer condição booleana, inclusive datas. E o HAVING atuaria depois da agregação, filtrando grupos, não linhas de uma coluna.'],
          ],
        }),
        sq({
          p: 'Quais lojas têm mais de 20% das vendas acima de 500 (total de 500 ou mais)? Mostre store_id e pct_grandes (com 1 casa decimal), mas só para as lojas que passam do limite.',
          cols: ['store_id', 'pct_grandes'],
          sol: `SELECT store_id,
       ROUND(100.0 * COUNT(*) FILTER (WHERE total >= 500) / COUNT(*), 1) AS pct_grandes
FROM sales
GROUP BY store_id
HAVING 100.0 * COUNT(*) FILTER (WHERE total >= 500) / COUNT(*) > 20`,
          sk: ['sql.having', 'sql.conditional-agg', 'sql.business-metric'],
          h: [
            'O limite fala do percentual calculado por loja, um valor que só existe depois do GROUP BY. Onde se filtra uma agregação?',
            'O WHERE não enxerga agregações. A condição sobre o percentual vai no HAVING, repetindo a expressão (o alias da SELECT não vale ali).',
            'No HAVING, repita 100.0 * COUNT(*) FILTER (WHERE total >= 500) / COUNT(*) > 20 e mostre a mesma expressão arredondada no SELECT.',
          ],
          why: 'HAVING filtra grupos usando agregações, inclusive condicionais. A expressão é repetida porque o PostgreSQL não permite usar o alias de uma coluna da SELECT dentro do HAVING.',
          err: [
            [`SELECT store_id, ROUND(100.0 * COUNT(*) FILTER (WHERE total >= 500) / COUNT(*), 1) AS pct_grandes FROM sales GROUP BY store_id HAVING 100.0 * COUNT(*) FILTER (WHERE total >= 500) / COUNT(*) > 30`, 'O limite usado foi 30%, e o enunciado pede mais de 20%. Confira o valor da comparação.'],
          ],
        }),
        sq({
          p: 'Para cada vendedor, calcule a taxa de devolução (percentual das vendas dele que tiveram devolução, com 1 casa decimal). Vendedores sem nenhuma devolução devem aparecer com 0. Mostre seller_id e taxa_devolucao.',
          cols: ['seller_id', 'taxa_devolucao'],
          sol: `SELECT s.seller_id,
       ROUND(100.0 * COUNT(r.return_id) / NULLIF(COUNT(s.sale_id), 0), 1) AS taxa_devolucao
FROM sales s
LEFT JOIN returns r ON r.sale_id = s.sale_id
GROUP BY s.seller_id`,
          sk: ['sql.business-metric', 'sql.coalesce', 'sql.left-join'],
          h: [
            'O denominador é a quantidade de vendas do vendedor, e o numerador é quantas dessas vendas têm uma devolução associada.',
            'As vendas sem devolução precisam sobreviver ao JOIN, e COUNT(r.return_id) conta só as que têm devolução. Proteger o denominador com NULLIF evita divisão por zero em outros dados.',
            'LEFT JOIN returns, 100.0 * COUNT(r.return_id) / NULLIF(COUNT(s.sale_id), 0) e ROUND(..., 1).',
          ],
          why: 'Neste conjunto todo vendedor tem vendas, então o NULLIF nunca dispara, mas ele é o hábito certo para qualquer taxa: se o denominador fosse zero, o resultado seria NULL em vez de um erro. O LEFT JOIN mantém as vendas sem devolução no denominador.',
          err: [
            [`SELECT s.seller_id, ROUND(100.0 * COUNT(r.return_id) / NULLIF(COUNT(s.sale_id), 0), 1) AS taxa_devolucao FROM sales s JOIN returns r ON r.sale_id = s.sale_id GROUP BY s.seller_id`, 'O JOIN comum deixa de fora os vendedores sem devolução e reduz o denominador às vendas devolvidas. Use LEFT JOIN para manter todas as vendas.'],
          ],
        }),
      ],
    },
    {
      title: 'O Relatório dos Segmentos',
      briefing: 'O conselho pediu um retrato do reino por segmentos: níveis de cliente, regiões e categorias. Combine tudo o que você aprendeu em tabelas que respondem perguntas de negócio e, ao final, decida qual métrica merece ir para o relatório.',
      difficulty: 'medium',
      exercises: [
        sq({
          p: 'Para cada nível de cliente (tier), mostre quantos clientes estão cadastrados (clientes), quantos já compraram (compradores) e o percentual de compradores (pct_compradores, com 1 casa decimal).',
          cols: ['tier', 'clientes', 'compradores', 'pct_compradores'],
          sol: `SELECT c.tier,
       COUNT(DISTINCT c.customer_id) AS clientes,
       COUNT(DISTINCT s.customer_id) AS compradores,
       ROUND(100.0 * COUNT(DISTINCT s.customer_id) / COUNT(DISTINCT c.customer_id), 1) AS pct_compradores
FROM customers c
LEFT JOIN sales s ON s.customer_id = c.customer_id
GROUP BY c.tier`,
          sk: ['sql.business-metric', 'sql.count-distinct', 'sql.left-join'],
          h: [
            'Quem nunca comprou precisa continuar na contagem de cadastrados. Com qual tabela a consulta deve começar e com que JOIN?',
            'Depois do LEFT JOIN, cada cliente se repete uma vez por venda. Para contar pessoas e não linhas, é preciso DISTINCT; clientes sem venda têm s.customer_id NULL, que COUNT ignora.',
            'Use COUNT(DISTINCT c.customer_id) e COUNT(DISTINCT s.customer_id), e divida um pelo outro multiplicando por 100.0.',
          ],
          why: 'O LEFT JOIN preserva os clientes sem compras, e o COUNT(DISTINCT s.customer_id) ignora os NULL deles, contando somente quem comprou. Sem o DISTINCT, cada cliente seria contado uma vez por venda.',
          err: [
            [`SELECT c.tier, COUNT(c.customer_id) AS clientes, COUNT(s.customer_id) AS compradores, ROUND(100.0 * COUNT(s.customer_id) / COUNT(c.customer_id), 1) AS pct_compradores FROM customers c LEFT JOIN sales s ON s.customer_id = c.customer_id GROUP BY c.tier`, 'Sem DISTINCT, os dois COUNT contam linhas do JOIN (vendas), e a proporção deixa de falar de pessoas. Conte clientes distintos.'],
          ],
        }),
        sq({
          p: 'O tesoureiro quer o impacto financeiro das devoluções por loja. Para cada loja, mostre store_id, receita (soma do total das vendas), reembolsos (soma do refund das devoluções, com 0 quando não houve) e pct_reembolsado (reembolsos sobre receita, com 1 casa decimal).',
          cols: ['store_id', 'receita', 'reembolsos', 'pct_reembolsado'],
          sol: `SELECT s.store_id,
       SUM(s.total) AS receita,
       COALESCE(SUM(r.refund), 0) AS reembolsos,
       ROUND(100.0 * COALESCE(SUM(r.refund), 0) / SUM(s.total), 1) AS pct_reembolsado
FROM sales s
LEFT JOIN returns r ON r.sale_id = s.sale_id
GROUP BY s.store_id`,
          sk: ['sql.business-metric', 'sql.coalesce', 'sql.left-join'],
          h: [
            'As vendas são a base da consulta, porque a maioria nunca foi devolvida. Que JOIN as mantém?',
            'Cada venda tem no máximo uma devolução, então somar refund e total no mesmo GROUP BY não duplica valores. Lojas sem devolução somariam NULL em refund.',
            'LEFT JOIN returns, COALESCE(SUM(r.refund), 0) para os reembolsos e 100.0 * reembolsos / SUM(s.total) para o percentual.',
          ],
          why: 'Como cada devolução aponta para uma só venda e cada venda tem no máximo uma devolução, o JOIN não multiplica as linhas, e as duas somas coexistem no mesmo grupo. O COALESCE evita NULL nas lojas sem reembolso.',
          err: [
            [`SELECT s.store_id, SUM(s.total) AS receita, COALESCE(SUM(r.refund), 0) AS reembolsos, ROUND(100.0 * COALESCE(SUM(r.refund), 0) / SUM(s.total), 1) AS pct_reembolsado FROM sales s JOIN returns r ON r.sale_id = s.sale_id GROUP BY s.store_id`, 'O JOIN comum remove as vendas sem devolução e a receita passa a ser só a das vendas devolvidas, o que dispara o percentual. Use LEFT JOIN.'],
          ],
        }),
        ch({
          p: 'A loja A teve 6 devoluções em 60 vendas e a loja B teve 4 devoluções em 20 vendas. O conselho quer saber qual loja "tem mais problema com devolução" para decidir onde treinar a equipe. Qual métrica e qual resposta?',
          opts: [
            'A taxa de devolução: A tem 10% e B tem 20%, então B precisa mais do treinamento',
            'A contagem de devoluções: A tem 6 e B tem 4, então A precisa mais do treinamento',
            'A média entre as duas contagens, 5, porque as lojas devem ser tratadas igualmente',
            'Nenhuma das duas, porque lojas de tamanhos diferentes não podem ser comparadas',
          ],
          ok: 0,
          sk: ['sql.business-metric', 'sql.interpretation'],
          h: [
            'As lojas têm tamanhos muito diferentes. Uma comparação justa precisa neutralizar o volume de vendas.',
            'Divida as devoluções de cada loja pelas vendas dela e compare as proporções.',
            'A taxa de B (4 de 20) é o dobro da taxa de A (6 de 60).',
          ],
          why: 'A taxa corrige o efeito do tamanho: 6/60 = 10% e 4/20 = 20%. A contagem absoluta favorece quem vende pouco e pune quem vende muito. Comparar lojas de tamanhos diferentes é possível justamente com proporções.',
          err: [
            [1, 'A contagem absoluta mistura problema com volume: A vende o triplo de B e naturalmente tem mais devoluções. Compare proporções.'],
            [3, 'Lojas de tamanhos diferentes se comparam bem usando taxas. O que não funciona é comparar contagens absolutas.'],
          ],
        }),
        sq({
          p: 'Para cada categoria, compare o faturamento do segundo trimestre (abril a junho) com o do primeiro (janeiro a março). Mostre category, faturamento_t1, faturamento_t2 e variacao_pct, a variação percentual de T2 sobre T1 com 1 casa decimal.',
          cols: ['category', 'faturamento_t1', 'faturamento_t2', 'variacao_pct'],
          sol: `SELECT p.category,
       SUM(s.total) FILTER (WHERE s.sale_date < '2026-04-01') AS faturamento_t1,
       SUM(s.total) FILTER (WHERE s.sale_date >= '2026-04-01') AS faturamento_t2,
       ROUND(100.0 * (SUM(s.total) FILTER (WHERE s.sale_date >= '2026-04-01') - SUM(s.total) FILTER (WHERE s.sale_date < '2026-04-01'))
             / SUM(s.total) FILTER (WHERE s.sale_date < '2026-04-01'), 1) AS variacao_pct
FROM sales s
JOIN products p ON p.product_id = s.product_id
GROUP BY p.category`,
          sk: ['sql.growth', 'sql.conditional-agg', 'sql.business-metric'],
          h: [
            'Variação percentual é (novo menos antigo) dividido pelo antigo. Aqui o novo é T2 e o antigo é T1.',
            'As vendas do reino vão de janeiro a junho, então T1 é tudo antes de abril e T2 é tudo a partir de abril. Cada trimestre é uma soma com FILTER.',
            'Repita as duas somas com FILTER dentro da fórmula: 100.0 * (t2 - t1) / t1 e arredonde com ROUND(..., 1).',
          ],
          why: 'A fórmula usa as duas somas condicionais duas vezes cada uma: como colunas e dentro do cálculo. A divisão é por T1, a base de comparação: dividir por T2 mediria outra coisa.',
          err: [
            [`SELECT p.category, SUM(s.total) FILTER (WHERE s.sale_date < '2026-04-01') AS faturamento_t1, SUM(s.total) FILTER (WHERE s.sale_date >= '2026-04-01') AS faturamento_t2, ROUND(100.0 * (SUM(s.total) FILTER (WHERE s.sale_date >= '2026-04-01') - SUM(s.total) FILTER (WHERE s.sale_date < '2026-04-01')) / SUM(s.total) FILTER (WHERE s.sale_date >= '2026-04-01'), 1) AS variacao_pct FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category`, 'A divisão foi por T2. A variação percentual usa como base o período anterior (T1).'],
          ],
        }),
        sq({
          p: 'Monte o resumo executivo por região. Para cada region, mostre vendas, receita, ticket_medio (receita por venda, com 2 casas decimais), vendas_grandes (500 ou mais) e pct_grandes (com 1 casa decimal).',
          cols: ['region', 'vendas', 'receita', 'ticket_medio', 'vendas_grandes', 'pct_grandes'],
          sol: `SELECT st.region,
       COUNT(*) AS vendas,
       SUM(s.total) AS receita,
       ROUND(AVG(s.total), 2) AS ticket_medio,
       COUNT(*) FILTER (WHERE s.total >= 500) AS vendas_grandes,
       ROUND(100.0 * COUNT(*) FILTER (WHERE s.total >= 500) / COUNT(*), 1) AS pct_grandes
FROM sales s
JOIN stores st ON st.store_id = s.store_id
GROUP BY st.region`,
          sk: ['sql.conditional-agg', 'sql.business-metric', 'sql.aggregate'],
          h: [
            'Todas as métricas são calculadas sobre as vendas de cada região, então a consulta tem um só GROUP BY e um só JOIN (com stores).',
            'O ticket médio é a receita dividida pelas vendas, que é exatamente o AVG do total. Para a contagem e o percentual das grandes, use FILTER.',
            'COUNT(*), SUM(s.total), ROUND(AVG(s.total), 2), COUNT(*) FILTER (WHERE s.total >= 500) e o percentual com 100.0 * ... / COUNT(*).',
          ],
          why: 'Um único passeio pelas vendas produz as seis colunas. Cada métrica é uma agregação do mesmo grupo, o que garante que todas falam do mesmo conjunto de vendas.',
          err: [
            [`SELECT st.region, COUNT(*) AS vendas, SUM(s.total) AS receita, ROUND(SUM(s.total) / COUNT(DISTINCT st.store_id), 2) AS ticket_medio, COUNT(*) FILTER (WHERE s.total >= 500) AS vendas_grandes, ROUND(100.0 * COUNT(*) FILTER (WHERE s.total >= 500) / COUNT(*), 1) AS pct_grandes FROM sales s JOIN stores st ON st.store_id = s.store_id GROUP BY st.region`, 'Esse ticket médio divide a receita pelo número de lojas da região, não pelo de vendas. Ticket médio é receita por venda: use AVG(s.total).'],
          ],
        }),
        an({
          p: 'O painel por região do contexto chegou com uma coluna de percentual manual. A equipe diz que a região Leste "tem a maior proporção de vendas grandes". Com os números do contexto, qual é o percentual de vendas grandes dela, arredondado para o inteiro?',
          ctx: tbl('Resumo por região', ['region', 'vendas', 'vendas_grandes'], [['Leste', 24, 6], ['Norte', 39, 5], ['Oeste', 19, 5], ['Sul', 38, 5]]),
          ans: [25],
          sk: ['sql.interpretation', 'sql.business-metric'],
          h: [
            'Use só a linha da região Leste da tabela do contexto.',
            'O percentual é a parte (vendas grandes) sobre o todo (vendas), multiplicado por 100.',
            '6 dividido por 24, vezes 100.',
          ],
          why: '6 sobre 24 é 0,25, ou 25%. Para comparação, o Oeste tem 5 de 19, cerca de 26%, o que mostra que a afirmação da equipe merece conferência: a maior proporção está no Oeste, não no Leste.',
          err: [
            [6, 'Esse é o número de vendas grandes, não o percentual. Divida pelo total de vendas da região e multiplique por 100.'],
          ],
        }),
      ],
    },
  ],
  exam: [
    { prompt: 'O que COUNT(*) FILTER (WHERE total >= 500) calcula em uma consulta com GROUP BY store_id?', options: ['O número de vendas de 500 ou mais em cada loja, sem afetar as outras colunas', 'O número de lojas com alguma venda de 500 ou mais', 'O número de vendas da consulta inteira com total de 500 ou mais', 'O número de lojas cujo total passa de 500'], correct: 0, skill: 'FILTER', explanation: 'FILTER restringe apenas a agregação que o carrega e continua valendo grupo a grupo. As outras colunas da consulta seguem vendo todas as linhas.' },
    { prompt: 'Qual expressão equivale a COUNT(*) FILTER (WHERE total >= 500)?', options: ['SUM(CASE WHEN total >= 500 THEN 1 ELSE 0 END)', 'COUNT(CASE WHEN total >= 500 THEN 1 ELSE 0 END)', 'SUM(CASE WHEN total >= 500 THEN total END)', 'COUNT(DISTINCT total >= 500)'], correct: 0, skill: 'SUM(CASE) e FILTER', explanation: 'SUM com 1 e 0 conta as linhas que passam. COUNT com ELSE 0 conta todas, pois zero não é NULL. SUM do total soma valores, não conta linhas.' },
    { prompt: 'Uma loja não teve nenhuma venda de Artefatos. O que SUM(total) FILTER (WHERE category = \'Artefatos\') devolve para ela?', options: ['NULL', '0', 'Erro de divisão por zero', 'O faturamento total da loja'], correct: 0, skill: 'SUM sem linhas', explanation: 'SUM de nenhuma linha é NULL, não 0. Para mostrar zero, envolva com COALESCE(..., 0). Já COUNT devolve 0 nessa situação.' },
    { prompt: 'Por que a conta COUNT(*) FILTER (WHERE total >= 500) / COUNT(*) * 100 devolve 0 para uma loja com 3 vendas grandes em 22?', options: ['Divisão entre dois inteiros descarta a parte decimal antes da multiplicação por 100', 'FILTER zera o resultado quando há mais de uma condição', 'COUNT(*) não funciona em divisões', 'O PostgreSQL arredonda sempre para baixo'], correct: 0, skill: 'Divisão inteira', explanation: 'Entre inteiros, 3 / 22 é 0. Comece a conta por 100.0 * numerador / denominador, ou converta um dos lados com CAST, para a divisão ocorrer em decimais.' },
    { prompt: 'Para calcular o ticket médio apenas das vendas de Poções, qual escolha é correta?', options: ['AVG(total) FILTER (WHERE category = \'Poções\')', 'AVG(CASE WHEN category = \'Poções\' THEN total ELSE 0 END)', 'SUM(total) / COUNT(*) FILTER (WHERE category = \'Poções\')', 'AVG(total) WHERE category = \'Poções\''], correct: 0, skill: 'Média condicional', explanation: 'AVG com FILTER (ou com CASE sem ELSE) considera só as vendas da categoria. O ELSE 0 puxaria a média para baixo, e a terceira mistura todas as vendas no numerador.' },
    { prompt: 'Duas lojas têm taxas de devolução de 8% e 12%. Para obter a taxa dos dois grupos juntos, o que fazer?', options: ['Somar as devoluções, somar as vendas e dividir', 'Calcular a média simples, 10%', 'Somar as duas taxas, 20%', 'Pegar a maior taxa'], correct: 0, skill: 'Taxa geral', explanation: 'A taxa geral é a razão das somas. A média simples só acerta quando os grupos têm o mesmo tamanho; as lojas maiores devem pesar mais.' },
    { prompt: 'Quando um recorte deve ficar no WHERE e não em um FILTER?', options: ['Quando todas as colunas do resultado devem enxergar somente aquele recorte', 'Quando existe mais de uma agregação no SELECT', 'Quando o recorte envolve datas', 'Nunca: FILTER sempre é preferível'], correct: 0, skill: 'WHERE ou FILTER', explanation: 'O WHERE é a escolha certa quando o recorte vale para a consulta toda; ele também reduz as linhas lidas. FILTER serve quando colunas diferentes pedem recortes diferentes.' },
    { prompt: 'Uma tabela cruzada de faturamento por categoria e região foi montada com quatro FILTER (um por região). A soma das quatro colunas de uma categoria deveria ser igual a quê?', options: ['Ao faturamento total da categoria, se as regiões cobrem todas as vendas', 'Ao número de vendas da categoria', 'À média das quatro colunas', 'Ao faturamento total do reino'], correct: 0, skill: 'Conferência de pivot', explanation: 'Se as condições particionam as vendas, a soma das colunas fecha com o total da linha. Uma diferença revela vendas fora de todos os recortes (valores NULL, regiões novas, erros de digitação).' },
    { prompt: 'O que acontece em SUM(CASE WHEN tier = \'ouro\' THEN 1 END) quando nenhuma linha do grupo é de ouro?', options: ['O resultado é NULL, porque todos os valores somados são NULL', 'O resultado é 0', 'A consulta falha com erro', 'O resultado é o número de linhas do grupo'], correct: 0, skill: 'CASE sem ELSE', explanation: 'Sem ELSE, o CASE devolve NULL para as linhas que não casam, e SUM de apenas NULL é NULL. Use ELSE 0, COALESCE ou COUNT com FILTER.' },
    { prompt: 'Para calcular a participação de cada categoria na receita de uma região, o que é preciso?', options: ['A receita da categoria na região dividida pela receita total da região', 'O número de vendas da categoria dividido pelo número de regiões', 'A receita da categoria dividida pelo número de categorias', 'A maior venda da categoria dividida pela menor'], correct: 0, skill: 'Participação', explanation: 'A participação compara a parte com o todo do mesmo grupo. As duas somas (da categoria e total) saem de um mesmo GROUP BY pela região, uma delas com FILTER.' },
    { prompt: 'Um relatório mostra que uma categoria tem 100% de taxa de devolução ao dividir devoluções por vendas. Qual é a causa mais provável?', options: ['Um JOIN comum com returns removeu as vendas sem devolução do denominador', 'O LEFT JOIN duplicou as devoluções', 'O FILTER foi usado no lugar do WHERE', 'O ROUND foi aplicado antes da divisão'], correct: 0, skill: 'LEFT JOIN em taxas', explanation: 'Com JOIN comum, só sobram vendas com devolução e o denominador passa a contar apenas elas. Em taxas, o denominador deve incluir todos os casos possíveis, daí o LEFT JOIN.' },
  ],
  boss: {
    id: 'sql-conditional-agg-boss',
    name: 'A Balança Viva',
    epithet: 'Juíza dos Pratos Desiguais',
    theme: 'FILTER / SUM(CASE) / taxas e percentuais',
    artKey: 'mask:sql:%',
    dataset: 'kingdom',
    difficulty: 'medium',
    xpReward: 270,
    coinReward: 105,
    description: 'Uma balança de bronze com cinco pratos que se movem sozinhos. Ela só se acalma diante de quem pesa cada segmento sem esquecer o todo.',
    lore: 'A Balança Viva foi forjada para acabar com as disputas entre regiões: cada uma jurava ter a maior fatia. Ela mede tudo em proporções e desmascara quem compara números de tamanhos diferentes sem dividir.',
    problem: `A Balança Viva exige cinco pesagens. Cada uma deve trazer a chave pedida ao lado do valor.

• Por loja (store_id): quantas vendas foram grandes, com total de 500 ou mais.
• Por categoria (category): a taxa de devolução, em percentual de 0 a 100, com 1 casa decimal.
• Por nível de cliente (tier): o faturamento das vendas de Poções.
• Por região (region): o percentual do faturamento que veio de Artefatos, com 1 casa decimal.
• Por loja (store_id): o ticket médio das vendas de 500 ou mais, com 2 casas decimais.

Cada pesagem correta causa dano.`,
    objectives: [
      { id: 'sql-conditional-agg-boss-big', label: 'Vendas grandes por loja', description: 'Número de vendas com total de 500 ou mais, por store_id.', damage: 20, mode: 'column', keyColumns: ['store_id'], skill: 'FILTER', recoveryStage: 'sql-conditional-agg', solution: 'SELECT store_id, COUNT(*) FILTER (WHERE total >= 500) AS v FROM sales GROUP BY store_id', solutionColumn: 'v' },
      { id: 'sql-conditional-agg-boss-return-rate', label: 'Taxa de devolução', description: 'Percentual de vendas devolvidas por category, com 1 casa decimal.', damage: 20, mode: 'column', keyColumns: ['category'], skill: 'Taxa com LEFT JOIN', recoveryStage: 'sql-conditional-agg', solution: 'SELECT p.category, ROUND(100.0 * COUNT(r.return_id) / COUNT(*), 1) AS v FROM sales s JOIN products p ON p.product_id = s.product_id LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY p.category', solutionColumn: 'v' },
      { id: 'sql-conditional-agg-boss-potions', label: 'Poções por nível', description: 'Faturamento de Poções por tier de cliente.', damage: 20, mode: 'column', keyColumns: ['tier'], skill: 'SUM com FILTER e JOIN', recoveryStage: 'sql-conditional-agg', solution: "SELECT c.tier, SUM(s.total) FILTER (WHERE p.category = 'Poções') AS v FROM sales s JOIN customers c ON c.customer_id = s.customer_id JOIN products p ON p.product_id = s.product_id GROUP BY c.tier", solutionColumn: 'v' },
      { id: 'sql-conditional-agg-boss-share', label: 'Fatia dos Artefatos', description: 'Percentual da receita da região vindo de Artefatos.', damage: 20, mode: 'column', keyColumns: ['region'], skill: 'Participação', recoveryStage: 'sql-conditional-agg', solution: "SELECT st.region, ROUND(100.0 * SUM(s.total) FILTER (WHERE p.category = 'Artefatos') / SUM(s.total), 1) AS v FROM sales s JOIN stores st ON st.store_id = s.store_id JOIN products p ON p.product_id = s.product_id GROUP BY st.region", solutionColumn: 'v' },
      { id: 'sql-conditional-agg-boss-big-ticket', label: 'Ticket das grandes', description: 'Média do total das vendas de 500 ou mais, por loja.', damage: 20, mode: 'column', keyColumns: ['store_id'], skill: 'AVG com FILTER', recoveryStage: 'sql-conditional-agg', solution: 'SELECT store_id, ROUND(AVG(total) FILTER (WHERE total >= 500), 2) AS v FROM sales GROUP BY store_id', solutionColumn: 'v' },
    ],
    hints: [
      { title: 'Um recorte por coluna', cost: 10, body: 'Quase tudo aqui é uma agregação com um recorte próprio. FILTER (WHERE ...) depois da função resolve sem tocar nas outras colunas.' },
      { title: 'Denominador completo', cost: 20, body: 'Para a taxa de devolução, todas as vendas precisam entrar no denominador. Use LEFT JOIN a partir de sales e COUNT(r.return_id) no numerador.' },
      { title: 'Decimais primeiro', cost: 30, body: 'Percentuais começam por 100.0 *, e só depois vem a divisão. A divisão entre inteiros zera tudo. ROUND(valor, 1) dá a casa decimal pedida.' },
      { title: 'Solução parcial', cost: 60, body: "SELECT store_id,\n       COUNT(*) FILTER (WHERE total >= 500) AS v\nFROM sales\nGROUP BY store_id;\n\nFaltam a taxa de devolução, as Poções por nível, a fatia dos Artefatos e o ticket das vendas grandes." },
    ],
  },
}

export default stage
