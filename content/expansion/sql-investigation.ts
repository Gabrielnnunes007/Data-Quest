import type { NewStage } from './helpers.ts'
import { an, ch, code, sq, tbl, K, L } from './sql-kit.ts'

/** Latest entry of each order_ref (the valid version of an order imported twice). */
const ULT = 'ult AS (SELECT DISTINCT ON (order_ref) * FROM orders ORDER BY order_ref, entry_id DESC)'
/** Valid paid orders, as defined in the briefing of the stage. */
const VALID = `${ULT},
validos AS (
  SELECT order_ref, order_date, amount
  FROM ult
  WHERE LOWER(TRIM(status)) = 'pago'
    AND quantity BETWEEN 1 AND 100
    AND amount IS NOT NULL
    AND order_date >= DATE '2026-01-01' AND order_date < DATE '2027-01-01'
)`
const MONEY = "REPLACE(TRIM(REPLACE(amount_text, 'R$', '')), ',', '.')::numeric"
const PAYDATE = "CASE WHEN paid_on LIKE '__/__/____' THEN to_date(paid_on, 'DD/MM/YYYY') ELSE paid_on::date END"
/** Every payment line, with its amount and date parsed. */
const PG = `pg AS (
  SELECT payment_id, order_ref, ${MONEY} AS valor, ${PAYDATE} AS pago_em
  FROM payments
)`
/** First payment of each order_ref (later ones are repeated lines). */
const PGU = `pgu AS (
  SELECT DISTINCT ON (order_ref) payment_id, order_ref, valor, pago_em
  FROM pg
  ORDER BY order_ref, payment_id
)`

const stage: NewStage = {
  id: 'sql-investigation',
  name: 'INVESTIGAÇÃO DE DIVERGÊNCIAS',
  subtitle: 'O Tribunal da Guilda',
  description: 'Investigue uma divergência de negócio com várias consultas encadeadas: reproduzir os números, levantar hipóteses, testá-las, decompor a diferença, provar a causa e decidir o que corrigir.',
  narrative: 'A Tesouraria da Guilda notou que o dinheiro recebido não bate com os pedidos pagos. No Tribunal, ninguém é condenado por suspeita: cada hipótese é testada com uma consulta, cada diferença é explicada linha a linha, e o veredito só sai quando o resíduo fecha em zero. Quem investiga bem não procura culpados: procura causas.',
  artKey: 'scales',
  published: true,
  xpReward: 170,
  coinReward: 60,
  missions: [
    {
      title: 'O Alerta da Tesouraria',
      briefing: 'Chegou o alerta: "os recebimentos da Guilda não fecham com os pedidos pagos". Antes de procurar a causa, é preciso reproduzir os dois números e medir a diferença. Neste estágio, pedido válido é o lançamento mais recente de cada order_ref, com status pago em qualquer grafia, quantity entre 1 e 100, amount preenchido e order_date em 2026. Em payments, os valores e as datas são texto de dois sistemas (R$ com vírgula no legado, datas DD/MM/AAAA no legado).',
      difficulty: 'hard',
      exercises: [
        sq({
          ds: L,
          p: 'Reproduza o número da Tesouraria. Em uma linha, mostre pagamentos (número de linhas de payments) e recebimentos (soma de todos os valores, convertidos de texto para número).',
          cols: ['pagamentos', 'recebimentos'],
          sol: `SELECT COUNT(*) AS pagamentos,
       SUM(${MONEY}) AS recebimentos
FROM payments`,
          sk: ['sql.dirty-data', 'sql.cast', 'sql.text-functions'],
          h: [
            'O valor de cada pagamento está gravado como texto, e há dois formatos: um número puro e outro com "R$" e vírgula decimal.',
            'Para somar, o texto precisa virar número: tire o "R$" e os espaços, troque a vírgula por ponto e converta.',
            "SUM(REPLACE(TRIM(REPLACE(amount_text, 'R$', '')), ',', '.')::numeric) soma os dois formatos, e COUNT(*) conta as linhas.",
          ],
          why: 'Antes de comparar, é preciso reproduzir cada número da forma como a área de negócio o enxerga. Aqui, a soma só funciona depois de uniformizar o texto: sem isso, o legado ("R$ 98,00") não converte ou é lido errado.',
          err: [
            [`SELECT COUNT(*) AS pagamentos, SUM(amount_text::numeric) FILTER (WHERE source = 'novo') AS recebimentos FROM payments`, 'Isto soma apenas os pagamentos do sistema novo, que já vêm como número. Os pagamentos do legado (R$ com vírgula) precisam ser convertidos e entrar na soma.'],          ],
        }),
        sq({
          ds: L,
          p: 'Reproduza o número dos pedidos. Em uma linha, mostre pedidos (quantos pedidos válidos existem) e faturamento (soma de amount desses pedidos), pela definição do briefing.',
          cols: ['pedidos', 'faturamento'],
          sol: `WITH ${VALID}
SELECT COUNT(*) AS pedidos, SUM(amount) AS faturamento
FROM validos`,
          sk: ['sql.cte-chain', 'sql.dedup', 'sql.dirty-data'],
          h: [
            'A definição tem várias regras. Aplique uma por vez em etapas nomeadas, para poder conferir o efeito de cada uma.',
            'O primeiro passo é manter só o lançamento mais recente de cada order_ref (DISTINCT ON ... ORDER BY entry_id DESC); depois vêm status, quantidade, valor e data.',
            "Numa segunda CTE: LOWER(TRIM(status)) = 'pago', quantity BETWEEN 1 AND 100, amount IS NOT NULL e order_date em 2026. Por fora, COUNT(*) e SUM(amount).",
          ],
          why: 'Cada regra tira um tipo de ruído: as importações duplicadas, os status em outras grafias e os lançamentos com quantidade, valor ou data impossíveis. O resultado (46 pedidos) é o número de negócio que se espera conciliar com os recebimentos.',
          err: [
            [`SELECT COUNT(*) AS pedidos, SUM(amount) AS faturamento FROM orders WHERE LOWER(TRIM(status)) = 'pago'`, 'Sem deduplicar e sem os filtros de faixa, entram lançamentos em dobro, quantidades absurdas (500) e datas erradas. O faturamento sai muito acima do real.'],
          ],
        }),
        ch({
          p: 'Um colega compara SUM(amount) de toda a tabela orders (92 574,10) com o total de recebimentos (15 734,70) e conclui que "faltam 76 mil em recebimentos". Qual é o problema dessa comparação?',
          opts: [
            'Ela compara coisas diferentes: orders traz lançamentos duplicados, pedidos pendentes ou cancelados e valores fora de faixa; é preciso comparar pedidos válidos com recebimentos',
            'Não há problema: a diferença é real e deve ser investigada',
            'O problema é que payments deveria vir primeiro na comparação',
            'O problema é que SUM não pode ser aplicado a duas tabelas',
          ],
          ok: 0,
          sk: ['sql.validation', 'sql.dirty-data', 'sql.interpretation'],
          h: [
            'Pergunte-se o que cada número representa. O total de orders é só de pedidos pagos?',
            'A tabela orders contém também pedidos pendentes, cancelados, importados em dobro e com quantidade de 500 unidades por erro de digitação.',
            'Uma comparação só faz sentido quando os dois lados medem a mesma coisa. O lado dos pedidos precisa seguir a definição de válido.',
          ],
          why: 'O total bruto mistura dinheiro que nunca deveria ser recebido (pendentes, cancelados) e erros. A primeira etapa de uma investigação é garantir que os dois números comparam a mesma definição, e só então medir a diferença.',
          err: [
            [1, 'A diferença de 76 mil não é real: ela nasce de comparar o total bruto com o recebido. Com a definição de válido, a diferença cai para algumas centenas.'],
          ],
        }),
        sq({
          ds: L,
          p: 'Meça a divergência real. Em uma linha, mostre faturamento (soma dos pedidos válidos), recebimentos (soma dos pagamentos) e diferenca (recebimentos menos faturamento).',
          cols: ['faturamento', 'recebimentos', 'diferenca'],
          sol: `WITH ${VALID},
${PG}
SELECT (SELECT SUM(amount) FROM validos) AS faturamento,
       (SELECT SUM(valor) FROM pg) AS recebimentos,
       (SELECT SUM(valor) FROM pg) - (SELECT SUM(amount) FROM validos) AS diferenca`,
          sk: ['sql.validation', 'sql.cte-chain', 'sql.scalar-subquery'],
          h: [
            'Cada lado precisa ser calculado de forma independente, com a sua própria CTE, e depois combinados numa única linha.',
            'Subconsultas escalares devolvem um número cada e podem ser usadas lado a lado no SELECT, sem JOIN.',
            'Uma CTE com os pedidos válidos, outra com os pagamentos já convertidos, e a diferença como recebimentos menos faturamento.',
          ],
          why: 'Calculando os dois lados por caminhos independentes, a diferença fica isolada: 296,40 a mais nos recebimentos. Um número positivo significa que entrou mais dinheiro do que os pedidos válidos justificam, uma pista sobre o tipo de causa.',
          err: [
            [`WITH ${VALID}, ${PG} SELECT (SELECT SUM(amount) FROM validos) AS faturamento, (SELECT SUM(valor) FROM pg) AS recebimentos, (SELECT SUM(amount) FROM validos) - (SELECT SUM(valor) FROM pg) AS diferenca`, 'A subtração está invertida: o enunciado define a diferença como recebimentos menos faturamento. O sinal indica o sentido da divergência.'],
          ],
        }),
        an({
          p: 'A diferença entre recebimentos e faturamento é de 296,40, e os recebimentos somam 15 734,70. Qual percentual dos recebimentos a diferença representa? Responda com 1 casa decimal.',
          ans: [1.9],
          fmt: 'number',
          sk: ['sql.business-metric', 'sql.interpretation'],
          h: [
            'Um percentual é a parte dividida pelo todo. Qual é a parte e qual é o todo?',
            'A parte é a diferença (296,40) e o todo são os recebimentos (15 734,70).',
            'Divida 296,40 por 15 734,70 e multiplique por 100.',
          ],
          why: '296,40 / 15 734,70 = 0,0188..., ou 1,9%. Ainda que pequena, a diferença é suficiente para impedir o fechamento contábil, e a investigação precisa explicá-la por completo, não só em parte.',
          err: [
            [19, 'Parece que a vírgula foi deslocada. 296,40 sobre 15 734,70 dá cerca de 0,019, ou seja, 1,9%.'],
          ],
        }),
        ch({
          p: 'Com a diferença medida (recebimentos maiores que o faturamento em 296,40), qual deve ser o primeiro passo da investigação?',
          opts: [
            'Listar hipóteses que expliquem recebimentos a mais (pagamentos repetidos, pagamentos sem pedido, valores convertidos errado) e testar uma por vez com uma consulta',
            'Apagar os pagamentos mais recentes até a diferença desaparecer',
            'Somar 296,40 aos pedidos para fechar a conta',
            'Pedir à Tesouraria que refaça o relatório sem explicar nada',
          ],
          ok: 0,
          sk: ['sql.validation', 'sql.business-metric'],
          h: [
            'O sentido da diferença (recebimentos a mais) restringe as causas possíveis.',
            'Pense no que faria entrar dinheiro em duplicidade ou sem um pedido correspondente.',
            'Formule hipóteses específicas e testáveis, e verifique cada uma com uma consulta, em vez de ajustar números até fechar.',
          ],
          why: 'Uma investigação procura causas verificáveis. Ajustar números ou apagar linhas esconde o problema e pode piorar. O sentido da diferença já sugere hipóteses: pagamento repetido, pagamento de pedido inexistente ou erro de conversão.',
          err: [
            [1, 'Apagar dados até a conta fechar destrói evidência e não explica nada. A causa continua existindo e voltará no próximo mês.'],
            [2, 'Somar a diferença aos pedidos faz o relatório fechar sem corrigir a causa, e cria um número que não existe.'],
          ],
        }),
      ],
    },
    {
      title: 'Hipótese: Lançamentos em Dobro',
      briefing: 'A primeira suspeita é sempre a duplicidade: o mesmo pedido importado duas vezes, o mesmo pagamento registrado duas vezes. Cada hipótese se confirma ou se descarta com uma consulta, e o valor encontrado diz quanto da diferença ela explica.',
      difficulty: 'hard',
      exercises: [
        sq({
          ds: L,
          p: 'Hipótese 1: algum pedido recebeu mais de um pagamento. Liste os order_ref com mais de uma linha em payments, mostrando order_ref, vezes (número de linhas) e total (soma dos valores).',
          cols: ['order_ref', 'vezes', 'total'],
          sol: `WITH ${PG}
SELECT order_ref, COUNT(*) AS vezes, SUM(valor) AS total
FROM pg
GROUP BY order_ref
HAVING COUNT(*) > 1`,
          sk: ['sql.dedup', 'sql.having', 'sql.dirty-data'],
          h: [
            'Procure chaves repetidas: o mesmo order_ref aparecendo mais de uma vez na tabela de pagamentos.',
            'Agrupe por order_ref e use um filtro sobre a contagem do grupo. Onde se filtra uma agregação?',
            'GROUP BY order_ref e HAVING COUNT(*) > 1; a soma do valor exige a conversão de texto para número.',
          ],
          why: 'Um único order_ref (G-1020) aparece duas vezes, com o mesmo valor e a mesma data: um pagamento repetido, de 81,90. A hipótese está confirmada e já explica parte da diferença.',
          err: [
            [`WITH ${PG} SELECT order_ref, COUNT(*) AS vezes, SUM(valor) AS total FROM pg GROUP BY order_ref HAVING COUNT(*) > 2`, 'Com > 2 o filtro só encontraria pedidos pagos três vezes ou mais, e o resultado fica vazio. Pagamento repetido é mais de uma linha.'],
          ],
        }),
        sq({
          ds: L,
          p: 'Hipótese 2: a importação duplicou pedidos. Liste os order_ref com mais de um lançamento em orders, mostrando order_ref e lancamentos (quantidade de linhas), em ordem de order_ref.',
          cols: ['order_ref', 'lancamentos'],
          ordered: true,
          sol: `SELECT order_ref, COUNT(*) AS lancamentos
FROM orders
GROUP BY order_ref
HAVING COUNT(*) > 1
ORDER BY order_ref`,
          sk: ['sql.dedup', 'sql.having'],
          h: [
            'Em orders, a chave real é entry_id; o order_ref identifica o pedido e pode se repetir.',
            'O padrão é o mesmo da hipótese anterior: agrupar por order_ref e filtrar pela contagem do grupo.',
            'GROUP BY order_ref, HAVING COUNT(*) > 1 e ORDER BY order_ref.',
          ],
          why: 'Sete pedidos têm dois lançamentos: seis são cópias exatas e um (G-1012) é uma correção de pendente para pago. Duplicidade na importação não é a mesma coisa que duplicidade nos pagamentos, e cada uma explica uma parte diferente do problema.',
          err: [
            [`SELECT order_ref, COUNT(DISTINCT entry_id) AS lancamentos FROM orders GROUP BY order_ref HAVING COUNT(DISTINCT status) > 1 ORDER BY order_ref`, 'Este filtro encontra só pedidos cujo status mudou (a correção do G-1012), e perde as cópias idênticas. Duplicidade é a repetição do order_ref, mudando ou não o conteúdo.'],
          ],
        }),
        sq({
          ds: L,
          p: 'Quanto a importação em dobro inflaria o faturamento se ninguém a tratasse? Mostre em uma linha excesso_importacao: a soma de amount dos lançamentos com status pago (em qualquer grafia) que não são o mais recente do seu order_ref.',
          cols: ['excesso_importacao'],
          sol: `SELECT SUM(o.amount) AS excesso_importacao
FROM orders o
WHERE LOWER(TRIM(o.status)) = 'pago'
  AND EXISTS (SELECT 1 FROM orders o2
              WHERE o2.order_ref = o.order_ref
                AND o2.entry_id > o.entry_id)`,
          sk: ['sql.dedup', 'sql.exists', 'sql.validation'],
          h: [
            'Os lançamentos antigos são os que têm outro lançamento do mesmo pedido com entry_id maior. Como escrever isso sem JOIN?',
            'Um EXISTS correlacionado diz se há um lançamento mais novo do mesmo order_ref para a linha de fora.',
            "WHERE LOWER(TRIM(status)) = 'pago' AND EXISTS (SELECT 1 FROM orders o2 WHERE o2.order_ref = o.order_ref AND o2.entry_id > o.entry_id), e depois SUM(o.amount).",
          ],
          why: 'São cinco lançamentos antigos com status pago (G-1004, G-1029, G-1036, G-1044 e G-1066), que somam 1 770,00. Esse excesso mostra o tamanho do erro que a deduplicação evita e confirma que a diferença de 296,40 NÃO vem da importação, já que os pedidos válidos usam só o lançamento mais recente.',
          err: [
            [`SELECT SUM(o.amount) AS excesso_importacao FROM orders o WHERE EXISTS (SELECT 1 FROM orders o2 WHERE o2.order_ref = o.order_ref AND o2.entry_id > o.entry_id)`, 'Sem o filtro de status pago, entram lançamentos antigos pendentes, que nunca contariam como faturamento. O enunciado limita aos pagos.'],
          ],
        }),
        sq({
          ds: L,
          p: 'O colega deduplicou os pedidos com a consulta do contexto e o pedido G-1012 sumiu do faturamento. Corrija-a para manter a versão mais recente de cada order_ref e mostre order_ref, status e amount do pedido G-1012.',
          ctx: code(`SELECT DISTINCT ON (order_ref) order_ref, status, amount
FROM orders
ORDER BY order_ref, entry_id
-- depois filtra o pedido G-1012`),
          cols: ['order_ref', 'status', 'amount'],
          sol: `SELECT DISTINCT ON (order_ref) order_ref, status, amount
FROM orders
WHERE order_ref = 'G-1012'
ORDER BY order_ref, entry_id DESC`,
          sk: ['sql.debug', 'sql.distinct-on', 'sql.dedup'],
          h: [
            'DISTINCT ON fica com a primeira linha de cada grupo, segundo o ORDER BY. Qual das duas versões do G-1012 vem primeiro nessa ordem?',
            'O pedido G-1012 foi importado como pendente e depois corrigido para pago. A versão válida é a mais recente.',
            'Inverta a ordenação do desempate: ORDER BY order_ref, entry_id DESC.',
          ],
          why: 'Com entry_id crescente, a primeira linha é a versão antiga (pendente), e o pedido sumiria dos pagos. A deduplicação deve ficar com o lançamento mais recente, que é a correção. Duplicar não é só apagar cópias: é escolher qual versão vale.',
          err: [
            [`SELECT DISTINCT ON (order_ref) order_ref, status, amount FROM orders WHERE order_ref = 'G-1012' ORDER BY order_ref, entry_id`, 'Esta é a ordenação original: a primeira linha é a versão pendente, antes da correção. A versão válida é a de maior entry_id.'],
          ],
        }),
        ch({
          p: 'A consulta A usa SELECT DISTINCT * FROM orders para remover duplicatas e a B usa DISTINCT ON (order_ref) com ORDER BY order_ref, entry_id DESC. Qual é a diferença prática entre as duas na tabela orders?',
          opts: [
            'A A não remove as cópias, porque entry_id é diferente em cada lançamento; a B reduz cada order_ref a uma linha, a mais recente',
            'As duas fazem exatamente o mesmo',
            'A A é mais segura, porque olha todas as colunas',
            'A B apaga as linhas antigas da tabela',
          ],
          ok: 0,
          sk: ['sql.distinct-on', 'sql.dedup', 'sql.interpretation'],
          h: [
            'DISTINCT * compara todas as colunas. Cada lançamento importado tem um entry_id novo. As cópias são iguais nesse aspecto?',
            'Como entry_id nunca se repete, nenhuma linha é igual a outra: DISTINCT * não remove nada.',
            'DISTINCT ON permite escolher a chave de repetição (order_ref) e o critério de qual linha ficar.',
          ],
          why: 'As cópias importadas diferem justamente na chave técnica entry_id. Para deduplicar, é preciso definir qual é a chave de negócio (order_ref) e qual linha vence. E as consultas SELECT nunca apagam nada da tabela.',
          err: [
            [2, 'DISTINCT * olha todas as colunas, inclusive entry_id, que sempre difere entre os lançamentos. Por isso não remove as cópias.'],
            [3, 'Uma consulta SELECT só lê dados: ela escolhe linhas para o resultado, nunca apaga linhas da tabela.'],
          ],
        }),
        sq({
          ds: L,
          p: 'Para um recebimento sem repetição, mostre o total pago considerando um só pagamento por pedido: a primeira linha de cada order_ref, em ordem de payment_id. Devolva pagamentos_unicos (quantidade) e recebimentos_unicos (soma).',
          cols: ['pagamentos_unicos', 'recebimentos_unicos'],
          sol: `WITH ${PG},
${PGU}
SELECT COUNT(*) AS pagamentos_unicos,
       SUM(valor) AS recebimentos_unicos
FROM pgu`,
          sk: ['sql.dedup', 'sql.distinct-on', 'sql.cte-chain'],
          h: [
            'A mesma técnica dos pedidos serve para pagamentos: uma linha por order_ref, escolhida por um critério.',
            'Aqui a repetição é uma cópia exata, então basta ficar com a primeira de cada pedido. Converta antes o texto do valor.',
            'DISTINCT ON (order_ref) com ORDER BY order_ref, payment_id, numa CTE sobre os pagamentos já convertidos; depois COUNT(*) e SUM(valor).',
          ],
          why: 'Tirando a repetição de G-1020, restam 48 pagamentos únicos somando 15 652,80, ou seja, 81,90 a menos que o total anterior. A hipótese 1 explica essa parte da diferença; ainda falta 214,50.',
          err: [
            [`WITH ${PG} SELECT COUNT(*) AS pagamentos_unicos, SUM(valor) AS recebimentos_unicos FROM pg`, 'Sem deduplicar, o resultado é o mesmo da consulta original (49 linhas), com o pagamento repetido ainda contado.'],
          ],
        }),
      ],
    },
    {
      title: 'Hipótese: Chaves e Formatos',
      briefing: 'Depois da duplicidade vêm as chaves e os formatos: pagamentos que apontam para pedidos que não existem e textos convertidos de forma errada. Cada achado deve ser quantificado, porque uma causa só importa pelo valor que explica.',
      difficulty: 'hard',
      exercises: [
        sq({
          ds: L,
          p: 'Hipótese 3: há pagamentos de pedidos que não existem. Liste os pagamentos sem nenhum pedido em orders: order_ref e valor (convertido para número), em ordem de order_ref.',
          cols: ['order_ref', 'valor'],
          ordered: true,
          sol: `WITH ${PG}
SELECT p.order_ref, p.valor
FROM pg p
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.order_ref = p.order_ref)
ORDER BY p.order_ref`,
          sk: ['sql.orphan-keys', 'sql.exists', 'sql.anti-join'],
          h: [
            'Procure pagamentos cuja chave não existe do outro lado: é um anti-join, na direção pagamentos para pedidos.',
            'NOT EXISTS responde "não há pedido com esse order_ref" sem multiplicar linhas. Lembre-se de converter o valor do texto.',
            'WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.order_ref = p.order_ref), com ORDER BY order_ref.',
          ],
          why: 'Dois pagamentos (G-0999 e G-2001) apontam para pedidos que nunca existiram na base, e somam 214,50. Junto com os 81,90 repetidos, chegam a 296,40: a diferença inteira. Ainda assim, é preciso descobrir por que existem, e não só que existem.',
          err: [
            [`WITH ${PG} SELECT p.order_ref, p.valor FROM pg p WHERE p.order_ref NOT IN (SELECT order_ref FROM orders WHERE status = 'pago') ORDER BY p.order_ref`, 'O filtro status = \'pago\' deixa de fora os pedidos escritos como PAGO ou "Pago " e lista os pagamentos deles como se fossem órfãos. A hipótese é sobre pedidos que não existem na base, em qualquer status.'],          ],
        }),
        sq({
          ds: L,
          p: 'Quanto cada sistema contribui para os recebimentos? Para cada source (sistema de origem do pagamento), mostre pagamentos (linhas) e recebimentos (soma, depois de converter o texto do valor), em ordem de source.',
          cols: ['source', 'pagamentos', 'recebimentos'],
          ordered: true,
          sol: `SELECT source,
       COUNT(*) AS pagamentos,
       SUM(${MONEY}) AS recebimentos
FROM payments
GROUP BY source
ORDER BY source`,
          sk: ['sql.dirty-data', 'sql.cast', 'sql.group-by'],
          h: [
            'O mesmo valor aparece em dois formatos, um por sistema. Converta ambos para número antes de somar.',
            'A conversão tira o "R$", os espaços e troca a vírgula por ponto. Pagamentos do sistema novo já vêm no formato numérico, e a conversão não os altera.',
            'GROUP BY source e SUM(REPLACE(TRIM(REPLACE(amount_text, \'R$\', \'\')), \',\', \'.\')::numeric).',
          ],
          why: 'Quebrar a soma por sistema é um teste de hipótese: se um dos sistemas estivesse convertido errado, o total dele destoaria. Aqui os dois estão coerentes, o que descarta erro de formato como causa da diferença.',
          err: [
            [`SELECT source, COUNT(*) AS pagamentos, SUM(CAST(REPLACE(amount_text, ',', '.') AS numeric)) AS recebimentos FROM payments WHERE source = 'novo' GROUP BY source ORDER BY source`, 'O filtro WHERE source = \'novo\' tira o legado do resultado, e a quebra por sistema fica incompleta. Como a conversão do legado também precisa tirar o "R$", ela falharia.'],
          ],
        }),
        sq({
          ds: L,
          p: 'O analista tentou contar os pagamentos recebidos em março com uma comparação de texto e chegou a um número menor que o real. Corrija a consulta do contexto, convertendo as datas dos dois formatos, e mostre pagamentos_marco (quantidade) e recebido_marco (soma dos valores).',
          ctx: code(`SELECT COUNT(*) AS pagamentos_marco,
       SUM(REPLACE(TRIM(REPLACE(amount_text, 'R$', '')), ',', '.')::numeric) AS recebido_marco
FROM payments
WHERE paid_on >= '2026-03-01' AND paid_on < '2026-04-01';`),
          cols: ['pagamentos_marco', 'recebido_marco'],
          sol: `WITH ${PG}
SELECT COUNT(*) AS pagamentos_marco,
       SUM(valor) AS recebido_marco
FROM pg
WHERE pago_em >= DATE '2026-03-01' AND pago_em < DATE '2026-04-01'`,
          sk: ['sql.debug', 'sql.dirty-data', 'sql.dates'],
          h: [
            'A coluna paid_on é texto, e nem todas as linhas estão no formato AAAA-MM-DD. Como o texto "15/03/2026" se compara com "2026-03-01"?',
            'Comparar textos é comparar caractere a caractere: as datas no formato DD/MM/AAAA nunca caem no intervalo, mesmo quando são de março.',
            "Converta primeiro para data (to_date(paid_on, 'DD/MM/YYYY') para o legado e ::date para o novo, escolhendo pelo formato) e só então compare o intervalo.",
          ],
          why: 'Os pagamentos do legado foram perdidos do filtro, porque comparar texto não equivale a comparar datas. A correção é uma conversão por formato antes do filtro. Esse é um erro silencioso: a consulta roda e devolve um número plausível.',
          err: [
            [`SELECT COUNT(*) AS pagamentos_marco, SUM(REPLACE(TRIM(REPLACE(amount_text, 'R$', '')), ',', '.')::numeric) AS recebido_marco FROM payments WHERE paid_on >= '2026-03-01' AND paid_on < '2026-04-01'`, 'Esta é a consulta original: a comparação de texto perde os pagamentos do legado, escritos como DD/MM/AAAA.'],
          ],
        }),
        sq({
          ds: L,
          p: 'Compare cada pedido válido com o que foi pago por ele. Mostre order_ref, amount, pago (soma dos pagamentos desse pedido) e diferenca (pago menos amount), só para os pedidos em que a diferença não é zero.',
          cols: ['order_ref', 'amount', 'pago', 'diferenca'],
          sol: `WITH ${VALID},
${PG}
SELECT v.order_ref, v.amount,
       SUM(p.valor) AS pago,
       SUM(p.valor) - v.amount AS diferenca
FROM validos v
LEFT JOIN pg p ON p.order_ref = v.order_ref
GROUP BY v.order_ref, v.amount
HAVING COALESCE(SUM(p.valor), 0) <> v.amount`,
          sk: ['sql.validation', 'sql.left-join', 'sql.having'],
          h: [
            'A comparação é pedido a pedido: o valor esperado (amount) contra a soma do que foi pago. Pedidos sem pagamento também devem aparecer.',
            'LEFT JOIN a partir dos pedidos válidos mantém os que não têm pagamento; a soma dos pagamentos por pedido usa GROUP BY.',
            'HAVING COALESCE(SUM(p.valor), 0) <> v.amount deixa só os pedidos com divergência.',
          ],
          why: 'Em vez de olhar só para totais, a comparação linha a linha encontra a causa: apenas o G-1020 diverge (pago em dobro, 81,90 a mais). Nenhum pedido válido ficou sem pagamento. Se o valor de um pagamento tivesse sido convertido errado, ele também apareceria aqui.',
          err: [
            [`WITH ${VALID}, ${PG} SELECT v.order_ref, v.amount, SUM(p.valor) AS pago, SUM(p.valor) - v.amount AS diferenca FROM validos v JOIN pg p ON p.order_ref = v.order_ref GROUP BY v.order_ref, v.amount`, 'Sem o HAVING, a consulta devolve todos os pedidos, inclusive os que fecham. A pergunta é só pelos que divergem.'],
          ],
        }),
        ch({
          p: 'Para listar os pagamentos que não têm pedido, um analista escreveu WHERE p.order_ref NOT IN (SELECT order_ref FROM orders). A lista veio vazia, embora G-0999 não exista. Se o order_ref pode ser NULL em orders, qual é a explicação?',
          opts: [
            'NOT IN com um NULL na lista nunca é verdadeiro; o certo é NOT EXISTS ou filtrar os nulos na subconsulta',
            'O G-0999 existe em orders com outro nome',
            'NOT IN só funciona com números, não com texto',
            'A subconsulta está lendo a tabela errada',
          ],
          ok: 0,
          sk: ['sql.null-logic', 'sql.orphan-keys', 'sql.debug'],
          h: [
            'O que acontece com x NOT IN (a, b, NULL) quando x não é igual a a nem a b?',
            'A comparação com o NULL é desconhecida, e AND com desconhecido nunca vira verdadeiro. Nenhuma linha passa.',
            'NOT EXISTS não tem esse problema, e uma alternativa é acrescentar WHERE order_ref IS NOT NULL à subconsulta.',
          ],
          why: 'Uma única chave NULL na lista torna o NOT IN inútil. A causa não é a ausência de dados, e sim a lógica de três valores do SQL. Para anti-joins, NOT EXISTS é o padrão seguro. (Nesta base, order_ref de orders não é NULL, mas a consulta continua frágil.)',
          err: [
            [1, 'Se o pedido existisse, ele não deveria ser listado como órfão, mas o enunciado diz que G-0999 não existe. O erro está na lógica do NOT IN.'],
            [2, 'NOT IN funciona com qualquer tipo comparável, inclusive texto. O problema é o tratamento de NULL.'],
          ],
        }),
        an({
          p: 'Segundo a investigação, os pagamentos sem pedido são G-0999 (150,00) e G-2001 (64,50). A Tesouraria suspeita de erro de digitação do order_ref. Quanto os dois pagamentos somam?',
          ans: [214.5, 214.50],
          fmt: 'number',
          sk: ['sql.validation', 'sql.orphan-keys'],
          h: [
            'Use só os dois valores informados no enunciado.',
            'A soma dos pagamentos sem pedido é o valor de recebimentos que a base não consegue justificar por esse motivo.',
            'Some os dois valores: 150,00 mais 64,50.',
          ],
          why: '150,00 + 64,50 = 214,50. Esse valor, somado aos 81,90 do pagamento repetido, fecha os 296,40 da diferença. Quando as parcelas explicam o total, a investigação pode passar da pergunta "o quê?" para "por quê?".',
          err: [
            [296.4, 'Esse é o total da diferença, que inclui o pagamento repetido de 81,90. Aqui o pedido é só dos dois pagamentos sem pedido.'],
          ],
        }),
      ],
    },
    {
      title: 'Hipótese: Tempo e Status',
      briefing: 'Totais fechados podem esconder diferenças entre períodos. Uma investigação cuidadosa também olha a linha do tempo: o mesmo valor pode ser faturado num mês e recebido no seguinte, e isso não é erro, é calendário.',
      difficulty: 'hard',
      exercises: [
        sq({
          ds: L,
          p: 'Hipótese 4: o problema está no tempo. Para cada mês, compare o faturamento dos pedidos válidos (pelo mês do pedido) com o recebido (pelo mês do pagamento, considerando só os pagamentos de pedidos válidos e um pagamento por pedido). Mostre mes (AAAA-MM), faturado, recebido e diferenca (faturado menos recebido), em ordem de mês.',
          cols: ['mes', 'faturado', 'recebido', 'diferenca'],
          ordered: true,
          sol: `WITH ${VALID},
${PG},
${PGU},
f AS (
  SELECT to_char(order_date, 'YYYY-MM') AS mes, SUM(amount) AS valor
  FROM validos
  GROUP BY 1
), r AS (
  SELECT to_char(p.pago_em, 'YYYY-MM') AS mes, SUM(p.valor) AS valor
  FROM pgu p
  WHERE p.order_ref IN (SELECT order_ref FROM validos)
  GROUP BY 1
)
SELECT COALESCE(f.mes, r.mes) AS mes,
       COALESCE(f.valor, 0) AS faturado,
       COALESCE(r.valor, 0) AS recebido,
       COALESCE(f.valor, 0) - COALESCE(r.valor, 0) AS diferenca
FROM f
FULL JOIN r ON r.mes = f.mes
ORDER BY 1`,
          sk: ['sql.validation', 'sql.cte-chain', 'sql.date-trunc'],
          h: [
            'São duas séries mensais com critérios diferentes de data: o mês do pedido de um lado e o mês do pagamento do outro. Calcule cada uma numa CTE.',
            'Um mês pode existir só em uma das séries. Um FULL JOIN entre as duas preserva todos os meses, e COALESCE troca o NULL por 0.',
            "Em cada CTE, to_char(data, 'YYYY-MM') e SUM; na final, FULL JOIN por mês e a diferença com COALESCE.",
          ],
          why: 'O total fecha, mas abril mostra 440,00 a mais de faturado que de recebido e maio mostra o contrário: dois pedidos de fim de abril foram pagos no início de maio. Diferença que se anula entre meses é efeito de calendário, não erro de dados.',
          err: [
            [`WITH ${VALID}, ${PG}, ${PGU}, f AS (SELECT to_char(order_date, 'YYYY-MM') AS mes, SUM(amount) AS valor FROM validos GROUP BY 1), r AS (SELECT to_char(p.pago_em, 'YYYY-MM') AS mes, SUM(p.valor) AS valor FROM pgu p GROUP BY 1) SELECT COALESCE(f.mes, r.mes) AS mes, COALESCE(f.valor, 0) AS faturado, COALESCE(r.valor, 0) AS recebido, COALESCE(f.valor, 0) - COALESCE(r.valor, 0) AS diferenca FROM f FULL JOIN r ON r.mes = f.mes ORDER BY 1`, 'Faltou limitar os recebimentos aos pagamentos de pedidos válidos: os pagamentos sem pedido (G-0999 em fevereiro e G-2001 em junho) entram no recebido e criam diferenças que não são de calendário.'],
          ],
        }),
        sq({
          ds: L,
          p: 'Quais pagamentos foram feitos em um mês diferente do mês do pedido? Mostre order_ref, order_date e pago_em (data do pagamento como data de verdade), só para os pedidos válidos pagos em outro mês, em ordem de order_ref.',
          cols: ['order_ref', 'order_date', 'pago_em'],
          ordered: true,
          sol: `WITH ${VALID},
${PG},
${PGU}
SELECT v.order_ref, v.order_date, p.pago_em
FROM validos v
JOIN pgu p ON p.order_ref = v.order_ref
WHERE date_trunc('month', p.pago_em) <> date_trunc('month', v.order_date)
ORDER BY v.order_ref`,
          sk: ['sql.date-trunc', 'sql.inner-join', 'sql.validation'],
          h: [
            'Compare o mês do pedido com o mês do pagamento, na mesma linha. Para isso, cada pedido precisa se encontrar com o pagamento dele.',
            'Truncar as duas datas para o primeiro dia do mês permite comparar meses sem se preocupar com o dia.',
            "JOIN dos pedidos válidos com o pagamento único de cada um, e WHERE date_trunc('month', p.pago_em) <> date_trunc('month', v.order_date).",
          ],
          why: 'Os dois pedidos (G-1047 e G-1048) foram feitos no fim de abril e pagos em maio. Eles explicam por inteiro os 440,00 de abril e maio e provam que a diferença mensal é de calendário. A lição é separar o que é erro do que é diferença de critério de data.',
          err: [
            [`WITH ${VALID}, ${PG}, ${PGU} SELECT v.order_ref, v.order_date, p.pago_em FROM validos v JOIN pgu p ON p.order_ref = v.order_ref WHERE p.pago_em <> v.order_date ORDER BY v.order_ref`, 'Comparar as datas inteiras lista quase todos os pedidos, pagos em dias diferentes do pedido. A pergunta é por mês.'],
          ],
        }),
        sq({
          ds: L,
          p: 'O analista contou os pedidos pagos com WHERE status = \'pago\' e achou menos que o esperado. Corrija a consulta do contexto, mantendo só o lançamento mais recente de cada order_ref e aceitando todas as grafias de pago. Mostre pedidos_pagos (quantidade de order_ref).',
          ctx: code(`WITH ult AS (
  SELECT DISTINCT ON (order_ref) *
  FROM orders
  ORDER BY order_ref, entry_id DESC
)
SELECT COUNT(*) AS pedidos_pagos
FROM ult
WHERE status = 'pago';`),
          cols: ['pedidos_pagos'],
          sol: `WITH ${ULT}
SELECT COUNT(*) AS pedidos_pagos
FROM ult
WHERE LOWER(TRIM(status)) = 'pago'`,
          sk: ['sql.debug', 'sql.dirty-data', 'sql.text-functions'],
          h: [
            "O status aparece como 'pago', 'PAGO' e 'Pago ' (com espaço no fim). O que a igualdade exata faz com as duas últimas grafias?",
            'A comparação de texto distingue maiúsculas e minúsculas e espaços. É preciso padronizar o texto antes de comparar.',
            "Compare LOWER(TRIM(status)) = 'pago'.",
          ],
          why: 'O texto com outra grafia é o mesmo status para o negócio e diferente para o banco. A padronização antes do filtro devolve os pedidos que a comparação exata perdia, e a diferença de contagem é a medida do erro silencioso.',
          err: [
            [`WITH ${ULT} SELECT COUNT(*) AS pedidos_pagos FROM ult WHERE status = 'pago'`, 'Esta é a consulta original: perde os pedidos escritos como PAGO ou "Pago " (com espaço). Padronize com LOWER e TRIM.'],
            [`WITH ${ULT} SELECT COUNT(*) AS pedidos_pagos FROM ult WHERE LOWER(status) = 'pago'`, 'O LOWER resolve a caixa, mas "Pago " (com espaço no fim) continua fora. É preciso padronizar também os espaços, com TRIM.'],          ],
        }),
        ch({
          p: 'O resumo mensal mostra abril com 440,00 de faturado a mais que de recebido, e maio com 440,00 de recebido a mais que de faturado. A soma das diferenças no semestre é zero. Qual é a leitura correta?',
          opts: [
            'É um efeito de calendário: pedidos de abril pagos em maio; o total do semestre fecha e não há perda nem duplicidade nessa parcela',
            'Há 440,00 em duplicidade que precisam ser apagados de maio',
            'Há 440,00 de pedidos cancelados em abril',
            'A diferença mostra que o relatório de maio está errado e deve ser refeito',
          ],
          ok: 0,
          sk: ['sql.validation', 'sql.interpretation', 'sql.business-metric'],
          h: [
            'Duas diferenças de mesmo valor e sinais opostos em meses vizinhos sugerem o mesmo dinheiro contado em períodos diferentes.',
            'Se fosse duplicidade, o total do semestre também teria diferença. Aqui a soma é zero.',
            'O dinheiro foi faturado num mês e recebido no seguinte: o critério de data é diferente nos dois lados.',
          ],
          why: 'Diferenças que se compensam entre períodos indicam deslocamento no tempo, não erro de valor. A causa é o critério (data do pedido x data do pagamento), e o relatório mensal precisa explicitar qual critério usa para não gerar falsos alarmes.',
          err: [
            [1, 'Duplicidade aumentaria o total do semestre, e ele fecha em zero nessa parcela. O que há é o mesmo valor em meses diferentes.'],
            [2, 'Pedidos cancelados não geram pagamento. Aqui há pagamentos reais, só que num mês diferente do pedido.'],
          ],
        }),
        sq({
          ds: L,
          p: 'Existe algum pagamento de pedido que não esteja pago no cadastro? Considerando o lançamento mais recente de cada order_ref, mostre por status padronizado (status, em minúsculas e sem espaços nas pontas) quantos pedidos têm pagamento: status e pedidos_com_pagamento, em ordem de status.',
          cols: ['status', 'pedidos_com_pagamento'],
          ordered: true,
          sol: `WITH ${ULT}
SELECT LOWER(TRIM(u.status)) AS status,
       COUNT(*) AS pedidos_com_pagamento
FROM ult u
WHERE EXISTS (SELECT 1 FROM payments p WHERE p.order_ref = u.order_ref)
GROUP BY 1
ORDER BY 1`,
          sk: ['sql.validation', 'sql.exists', 'sql.dirty-data'],
          h: [
            'A pergunta é quais status os pedidos pagos têm. Para cada pedido, basta saber se existe ao menos um pagamento.',
            'EXISTS responde "há algum pagamento" sem multiplicar o pedido pelo número de pagamentos (G-1020 tem dois).',
            'Padronize o status com LOWER(TRIM(...)), filtre com EXISTS sobre payments e agrupe por status.',
          ],
          why: 'Todos os pedidos com pagamento estão no status pago, o que descarta a hipótese de dinheiro recebido por pedidos cancelados ou pendentes. Usar EXISTS evita contar G-1020 duas vezes. Descartar uma hipótese também é um resultado.',
          err: [
            [`WITH ${ULT} SELECT LOWER(TRIM(u.status)) AS status, COUNT(*) AS pedidos_com_pagamento FROM ult u JOIN payments p ON p.order_ref = u.order_ref GROUP BY 1 ORDER BY 1`, 'O JOIN conta uma linha por pagamento, e o pedido pago em duplicidade (G-1020) é contado duas vezes. Para saber se o pedido tem pagamento, use EXISTS.'],
          ],
        }),
        an({
          p: 'No resumo mensal, os meses de janeiro, fevereiro, março e junho fecham com diferença zero, e abril e maio têm +440,00 e -440,00. Qual é a soma das diferenças do semestre?',
          ans: [0],
          fmt: 'number',
          sk: ['sql.validation', 'sql.interpretation'],
          h: [
            'Some as seis diferenças mensais.',
            'Quatro meses valem zero. Restam abril e maio.',
            'Os valores +440 e -440 se anulam entre si.',
          ],
          why: 'A soma é 0: o deslocamento de abril para maio não altera o total do semestre. A conferência do total é o que separa um efeito de calendário (soma zero) de um erro de valor (soma diferente de zero).',
          err: [
            [440, 'Você somou apenas uma das duas diferenças. A de maio tem sinal negativo e anula a de abril.'],
          ],
        }),
      ],
    },
    {
      title: 'Decompor uma Variação',
      briefing: 'Nem toda divergência é um erro de dados: às vezes o número está certo e o negócio mudou. No reino, a receita de junho subiu mais de 40% sobre a de maio mesmo com menos vendas, e o conselho quer saber o porquê antes de comemorar. A resposta se monta separando efeitos: quantas vendas, quanto vale cada uma, qual categoria, qual loja.',
      difficulty: 'hard',
      exercises: [
        sq({
          ds: K,
          p: 'Primeiro, o retrato do período. Para cada mês de 2026, mostre mes (AAAA-MM), vendas, receita e ticket_medio (receita por venda, com 2 casas decimais), em ordem de mês.',
          cols: ['mes', 'vendas', 'receita', 'ticket_medio'],
          ordered: true,
          sol: `SELECT to_char(sale_date, 'YYYY-MM') AS mes,
       COUNT(*) AS vendas,
       SUM(total) AS receita,
       ROUND(AVG(total), 2) AS ticket_medio
FROM sales
GROUP BY 1
ORDER BY 1`,
          sk: ['sql.business-metric', 'sql.date-trunc', 'sql.aggregate'],
          h: [
            'A receita é o produto de duas coisas: quantas vendas e quanto vale cada uma. Um painel mensal deve mostrar as três grandezas.',
            'Agrupe pelo mês da venda como texto AAAA-MM. O ticket médio é a receita dividida pelo número de vendas, ou seja, a média de total.',
            "to_char(sale_date, 'YYYY-MM'), COUNT(*), SUM(total) e ROUND(AVG(total), 2), com ORDER BY do mês.",
          ],
          why: 'De maio para junho, as vendas caíram (22 para 19) enquanto a receita subiu de 4 735,20 para 6 716,00. Isso descarta a hipótese de "mais movimento" e aponta para o valor por venda, que foi de 215,24 para 353,47.',
          err: [
            [`SELECT to_char(sale_date, 'YYYY-MM') AS mes, COUNT(*) AS vendas, SUM(total) AS receita, ROUND(SUM(total) / COUNT(DISTINCT customer_id), 2) AS ticket_medio FROM sales GROUP BY 1 ORDER BY 1`, 'Dividir pela quantidade de clientes distintos dá a receita por cliente, não o ticket médio. O ticket médio é por venda: AVG(total).'],
          ],
        }),
        sq({
          ds: K,
          p: 'Separe os efeitos da alta de maio para junho. Em uma linha, mostre variacao (receita de junho menos receita de maio), efeito_volume ((vendas de junho - vendas de maio) x ticket médio de maio) e efeito_ticket ((ticket médio de junho - ticket médio de maio) x vendas de junho), cada um arredondado para 2 casas.',
          cols: ['variacao', 'efeito_volume', 'efeito_ticket'],
          sol: `WITH m AS (
  SELECT COUNT(*) FILTER (WHERE sale_date >= '2026-05-01' AND sale_date < '2026-06-01') AS v_mai,
         COUNT(*) FILTER (WHERE sale_date >= '2026-06-01' AND sale_date < '2026-07-01') AS v_jun,
         AVG(total) FILTER (WHERE sale_date >= '2026-05-01' AND sale_date < '2026-06-01') AS t_mai,
         AVG(total) FILTER (WHERE sale_date >= '2026-06-01' AND sale_date < '2026-07-01') AS t_jun,
         SUM(total) FILTER (WHERE sale_date >= '2026-05-01' AND sale_date < '2026-06-01') AS r_mai,
         SUM(total) FILTER (WHERE sale_date >= '2026-06-01' AND sale_date < '2026-07-01') AS r_jun
  FROM sales
)
SELECT ROUND(r_jun - r_mai, 2) AS variacao,
       ROUND((v_jun - v_mai) * t_mai, 2) AS efeito_volume,
       ROUND((t_jun - t_mai) * v_jun, 2) AS efeito_ticket
FROM m`,
          sk: ['sql.growth', 'sql.conditional-agg', 'sql.business-metric'],
          h: [
            'A variação da receita é a soma de dois efeitos: o de vender mais ou menos unidades (valorizadas ao ticket antigo) e o de mudar o valor médio de cada venda (nas vendas novas).',
            'Calcule numa CTE, com FILTER, as vendas, o ticket médio e a receita de cada mês, e use essas grandezas na fórmula final.',
            'efeito_volume = (v_jun - v_mai) * t_mai e efeito_ticket = (t_jun - t_mai) * v_jun; juntos devem somar a variação.',
          ],
          why: 'O volume contribuiu com cerca de -645,71 (três vendas a menos), e o ticket contribuiu com +2 626,51: a alta de 1 980,80 veio inteira do valor por venda. Decompor a variação em efeitos que somam o total é uma forma de validar a explicação.',
          err: [
            [`WITH m AS (SELECT COUNT(*) FILTER (WHERE sale_date >= '2026-05-01' AND sale_date < '2026-06-01') AS v_mai, COUNT(*) FILTER (WHERE sale_date >= '2026-06-01' AND sale_date < '2026-07-01') AS v_jun, AVG(total) FILTER (WHERE sale_date >= '2026-05-01' AND sale_date < '2026-06-01') AS t_mai, AVG(total) FILTER (WHERE sale_date >= '2026-06-01' AND sale_date < '2026-07-01') AS t_jun, SUM(total) FILTER (WHERE sale_date >= '2026-05-01' AND sale_date < '2026-06-01') AS r_mai, SUM(total) FILTER (WHERE sale_date >= '2026-06-01' AND sale_date < '2026-07-01') AS r_jun FROM sales) SELECT ROUND(r_jun - r_mai, 2) AS variacao, ROUND((v_jun - v_mai) * t_mai, 2) AS efeito_volume, ROUND((t_jun - t_mai) * v_mai, 2) AS efeito_ticket FROM m`, 'O efeito do ticket foi multiplicado pelas vendas de maio. Na decomposição usada, o volume é valorizado ao ticket antigo e o ticket, nas vendas novas (junho), para que os dois efeitos somem a variação.'],
          ],
        }),
        sq({
          ds: K,
          p: 'Hipótese: o mix de categorias mudou. Para cada categoria, compare maio e junho: mostre category, receita_maio, receita_junho e diferenca (junho menos maio), do maior ganho para a maior perda.',
          cols: ['category', 'receita_maio', 'receita_junho', 'diferenca'],
          ordered: true,
          sol: `SELECT p.category,
       SUM(s.total) FILTER (WHERE s.sale_date >= '2026-05-01' AND s.sale_date < '2026-06-01') AS receita_maio,
       SUM(s.total) FILTER (WHERE s.sale_date >= '2026-06-01' AND s.sale_date < '2026-07-01') AS receita_junho,
       SUM(s.total) FILTER (WHERE s.sale_date >= '2026-06-01' AND s.sale_date < '2026-07-01')
         - SUM(s.total) FILTER (WHERE s.sale_date >= '2026-05-01' AND s.sale_date < '2026-06-01') AS diferenca
FROM sales s
JOIN products p ON p.product_id = s.product_id
GROUP BY p.category
ORDER BY diferenca DESC, p.category`,
          sk: ['sql.conditional-agg', 'sql.growth', 'sql.multi-join'],
          h: [
            'Cada categoria precisa de duas colunas, uma por mês, e uma terceira com a diferença. É uma tabela cruzada com FILTER.',
            'A categoria vem de products, e cada coluna soma s.total com um recorte de datas diferente. A diferença repete as duas somas.',
            'Duas somas com FILTER (maio e junho) e a diferença junho menos maio; ORDER BY diferenca DESC, p.category.',
          ],
          why: 'Armaduras (+2 006) e Armas (+714) puxaram a alta, enquanto Pergaminhos (-390,80) e Artefatos (-355) perderam. A mudança de mix, com mais mercadoria cara, é a primeira pista do ticket maior.',
          err: [
            [`SELECT p.category, SUM(s.total) FILTER (WHERE s.sale_date >= '2026-05-01' AND s.sale_date < '2026-06-01') AS receita_maio, SUM(s.total) FILTER (WHERE s.sale_date >= '2026-06-01' AND s.sale_date < '2026-07-01') AS receita_junho, SUM(s.total) FILTER (WHERE s.sale_date >= '2026-05-01' AND s.sale_date < '2026-06-01') - SUM(s.total) FILTER (WHERE s.sale_date >= '2026-06-01' AND s.sale_date < '2026-07-01') AS diferenca FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category ORDER BY diferenca DESC, p.category`, 'A diferença saiu com o sinal invertido (maio menos junho): o ganho aparece como perda. O enunciado define junho menos maio.'],
          ],
        }),
        sq({
          ds: K,
          p: 'Hipótese: as vendas grandes (500 ou mais) explicam a alta. Para maio e junho, mostre mes (AAAA-MM), vendas_grandes, receita_grandes, receita_demais (receita das vendas abaixo de 500) e pct_grandes (percentual da receita do mês vindo das grandes, com 1 casa decimal), em ordem de mês.',
          cols: ['mes', 'vendas_grandes', 'receita_grandes', 'receita_demais', 'pct_grandes'],
          ordered: true,
          sol: `SELECT to_char(sale_date, 'YYYY-MM') AS mes,
       COUNT(*) FILTER (WHERE total >= 500) AS vendas_grandes,
       SUM(total) FILTER (WHERE total >= 500) AS receita_grandes,
       SUM(total) FILTER (WHERE total < 500) AS receita_demais,
       ROUND(100.0 * SUM(total) FILTER (WHERE total >= 500) / SUM(total), 1) AS pct_grandes
FROM sales
WHERE sale_date >= '2026-05-01' AND sale_date < '2026-07-01'
GROUP BY 1
ORDER BY 1`,
          sk: ['sql.conditional-agg', 'sql.share-of-total', 'sql.business-metric'],
          h: [
            'O mês é a linha, e o tipo de venda (grande ou não) divide a receita em duas colunas. É uma tabela cruzada.',
            'A soma de todas as vendas do mês é o denominador do percentual, e a soma das grandes é o numerador. Os dois saem do mesmo GROUP BY.',
            'Limite as datas a maio e junho com WHERE e use FILTER (WHERE total >= 500) e (WHERE total < 500).',
          ],
          why: 'As vendas grandes passaram de 2 para 5, e a receita delas, de 2 060 para 4 190, enquanto as demais vendas ficaram praticamente estáveis (de 2 675,20 para 2 526). A alta de junho nasce de poucas vendas grandes: um mês assim é menos previsível do que parece.',
          err: [
            [`SELECT to_char(sale_date, 'YYYY-MM') AS mes, COUNT(*) FILTER (WHERE total >= 800) AS vendas_grandes, SUM(total) FILTER (WHERE total >= 800) AS receita_grandes, SUM(total) FILTER (WHERE total < 800) AS receita_demais, ROUND(100.0 * SUM(total) FILTER (WHERE total >= 800) / SUM(total), 1) AS pct_grandes FROM sales WHERE sale_date >= '2026-05-01' AND sale_date < '2026-07-01' GROUP BY 1 ORDER BY 1`, 'O limite usado foi 800, não 500: vendas entre 500 e 799 ficam no grupo das demais. O enunciado define grande como 500 ou mais.'],
          ],
        }),
        ch({
          p: 'Um resumo executivo diz: "a região Oeste cresceu 1 395% de maio para junho". Os dados mostram Oeste com 136,50 em maio e 2 041,00 em junho. Qual é o problema dessa forma de comunicar?',
          opts: [
            'O percentual vem de uma base minúscula e exagera a mudança; é mais honesto mostrar os valores absolutos (de 136,50 para 2 041,00) e o contexto, como o número de vendas',
            'Nenhum problema: um percentual alto prova um grande desempenho',
            'O problema é que o Oeste deveria ser comparado com o Leste',
            'O problema é que variações percentuais só funcionam com valores inteiros',
          ],
          ok: 0,
          sk: ['sql.growth', 'sql.interpretation', 'sql.business-metric'],
          h: [
            'Uma variação percentual divide a diferença pelo valor do período anterior. Quão grande era esse valor?',
            'Com uma base muito pequena, qualquer aumento vira um percentual enorme, sem que isso mude muito o resultado da empresa.',
            'Reporte os valores absolutos ao lado do percentual e diga de quantas vendas eles vêm.',
          ],
          why: 'Os 1 395% são matematicamente corretos, mas enganam: a base de 136,50 é uma única venda pequena. Mostrar os valores absolutos e o número de vendas deixa o leitor julgar a relevância. Percentuais sobre bases pequenas sempre pedem esse cuidado.',
          err: [
            [1, 'O percentual é alto porque a base era minúscula, não porque o desempenho foi extraordinário. Sozinho, ele sugere uma relevância que os valores não têm.'],
            [3, 'Percentuais funcionam com qualquer valor numérico. O problema é a base pequena, não o tipo do número.'],
          ],
        }),
        sq({
          ds: K,
          p: 'Por loja, de onde veio a alta? Mostre store_id, receita_maio, receita_junho e variacao (junho menos maio), só das lojas cuja receita subiu, da maior alta para a menor. Considere 0 para um mês sem vendas.',
          cols: ['store_id', 'receita_maio', 'receita_junho', 'variacao'],
          ordered: true,
          sol: `SELECT store_id,
       COALESCE(SUM(total) FILTER (WHERE sale_date >= '2026-05-01' AND sale_date < '2026-06-01'), 0) AS receita_maio,
       COALESCE(SUM(total) FILTER (WHERE sale_date >= '2026-06-01' AND sale_date < '2026-07-01'), 0) AS receita_junho,
       COALESCE(SUM(total) FILTER (WHERE sale_date >= '2026-06-01' AND sale_date < '2026-07-01'), 0)
         - COALESCE(SUM(total) FILTER (WHERE sale_date >= '2026-05-01' AND sale_date < '2026-06-01'), 0) AS variacao
FROM sales
GROUP BY store_id
HAVING COALESCE(SUM(total) FILTER (WHERE sale_date >= '2026-06-01' AND sale_date < '2026-07-01'), 0)
     > COALESCE(SUM(total) FILTER (WHERE sale_date >= '2026-05-01' AND sale_date < '2026-06-01'), 0)
ORDER BY variacao DESC, store_id`,
          sk: ['sql.growth', 'sql.conditional-agg', 'sql.having'],
          h: [
            'É a mesma tabela cruzada de maio e junho, agora por loja. A condição de alta envolve duas agregações do mesmo grupo.',
            'O HAVING pode comparar uma soma condicional com outra. Trate os vazios com COALESCE, porque uma loja pode não ter vendido em um dos meses.',
            'HAVING receita_junho > receita_maio (as duas expressões repetidas), ORDER BY variacao DESC para a maior alta ficar primeiro.',
          ],
          why: 'Quatro lojas subiram, e duas delas (Torre de Thornwall e Mercado de Eldoria) respondem por mais de 3 mil. Duas caíram, e a loja 5 não vendeu nada em junho. Olhar só o total esconde que a alta foi concentrada.',
          err: [
            [`SELECT store_id, COALESCE(SUM(total) FILTER (WHERE sale_date >= '2026-05-01' AND sale_date < '2026-06-01'), 0) AS receita_maio, COALESCE(SUM(total) FILTER (WHERE sale_date >= '2026-06-01' AND sale_date < '2026-07-01'), 0) AS receita_junho, COALESCE(SUM(total) FILTER (WHERE sale_date >= '2026-06-01' AND sale_date < '2026-07-01'), 0) - COALESCE(SUM(total) FILTER (WHERE sale_date >= '2026-05-01' AND sale_date < '2026-06-01'), 0) AS variacao FROM sales GROUP BY store_id ORDER BY variacao DESC, store_id`, 'Sem o HAVING, a lista inclui as lojas cuja receita caiu. O enunciado pede só as lojas que subiram.'],
          ],
        }),
      ],
    },
    {
      title: 'Provar a Causa',
      briefing: 'Uma explicação só vale quando fecha a conta. A ponte de conciliação parte do número que a Tesouraria vê, subtrai cada causa encontrada e chega ao número do negócio, com resíduo zero. Se sobrar resíduo, a investigação não terminou.',
      difficulty: 'hard',
      exercises: [
        sq({
          ds: L,
          p: 'Liste exatamente os pagamentos que explicam a diferença. Mostre payment_id, order_ref, motivo e valor, em ordem de payment_id: motivo é "duplicado" para a segunda linha de um pedido pago mais de uma vez (a de maior payment_id) e "sem pedido" para os pagamentos de order_ref que não existem em orders.',
          cols: ['payment_id', 'order_ref', 'motivo', 'valor'],
          ordered: true,
          sol: `WITH ${PG},
numerados AS (
  SELECT p.*,
         ROW_NUMBER() OVER (PARTITION BY p.order_ref ORDER BY p.payment_id) AS n,
         EXISTS (SELECT 1 FROM orders o WHERE o.order_ref = p.order_ref) AS tem_pedido
  FROM pg p
)
SELECT payment_id, order_ref,
       CASE WHEN NOT tem_pedido THEN 'sem pedido' ELSE 'duplicado' END AS motivo,
       valor
FROM numerados
WHERE NOT tem_pedido OR n > 1
ORDER BY payment_id`,
          sk: ['sql.window-rank', 'sql.exists', 'sql.validation'],
          h: [
            'Há dois tipos de pagamento a destacar: os repetidos (a partir da segunda linha do mesmo pedido) e os de pedidos inexistentes.',
            'ROW_NUMBER por order_ref, em ordem de payment_id, identifica a segunda linha em diante. Um EXISTS sobre orders diz se o pedido existe.',
            "Numere os pagamentos, marque se há pedido e filtre n > 1 OR NOT tem_pedido; o CASE dá o motivo.",
          ],
          why: 'O resultado são três linhas: o pagamento 47 (cópia do 14, G-1020) e os pagamentos 48 e 49 (pedidos inexistentes). Somam 296,40, a diferença inteira. Uma lista de linhas é mais forte que uma soma: dá à Tesouraria o que corrigir.',
          err: [
            [`WITH ${PG}, numerados AS (SELECT p.*, ROW_NUMBER() OVER (PARTITION BY p.order_ref ORDER BY p.payment_id) AS n, EXISTS (SELECT 1 FROM orders o WHERE o.order_ref = p.order_ref) AS tem_pedido FROM pg p) SELECT payment_id, order_ref, CASE WHEN NOT tem_pedido THEN 'sem pedido' ELSE 'duplicado' END AS motivo, valor FROM numerados WHERE n > 1 ORDER BY payment_id`, 'Faltaram os pagamentos de pedidos inexistentes: só a repetição foi listada. A diferença tem duas causas.'],
          ],
        }),
        sq({
          ds: L,
          p: 'Monte a ponte de conciliação em uma linha: recebimentos, duplicado (valor repetido), sem_pedido (pagamentos de pedidos inexistentes), conciliado (recebimentos menos as duas causas), faturamento (pedidos válidos) e residual (conciliado menos faturamento).',
          cols: ['recebimentos', 'duplicado', 'sem_pedido', 'conciliado', 'faturamento', 'residual'],
          sol: `WITH ${VALID},
${PG},
${PGU},
tot AS (
  SELECT (SELECT SUM(valor) FROM pg) AS recebimentos,
         (SELECT SUM(valor) FROM pg) - (SELECT SUM(valor) FROM pgu) AS duplicado,
         (SELECT COALESCE(SUM(valor), 0) FROM pgu WHERE order_ref NOT IN (SELECT order_ref FROM orders)) AS sem_pedido,
         (SELECT SUM(amount) FROM validos) AS faturamento
)
SELECT recebimentos, duplicado, sem_pedido,
       recebimentos - duplicado - sem_pedido AS conciliado,
       faturamento,
       recebimentos - duplicado - sem_pedido - faturamento AS residual
FROM tot`,
          sk: ['sql.validation', 'sql.cte-chain', 'sql.scalar-subquery'],
          h: [
            'A ponte parte do total recebido e subtrai cada causa. O que sobra deve ser igual ao faturamento: a diferença entre eles é o resíduo.',
            'O valor duplicado é a diferença entre o total e o total sem repetições. Os pagamentos sem pedido saem do total sem repetições.',
            'Uma CTE de totais com uma linha e quatro subconsultas escalares; a consulta final calcula conciliado e residual por subtração.',
          ],
          why: 'O resíduo zero é a prova: 15 734,70 - 81,90 - 214,50 = 15 438,30 = faturamento. Se sobrasse resíduo, haveria uma terceira causa. Este formato (parte, causas, resultado, resíduo) é o que se leva a quem decide.',
          err: [
            [`WITH ${VALID}, ${PG}, ${PGU}, tot AS (SELECT (SELECT SUM(valor) FROM pg) AS recebimentos, (SELECT SUM(valor) FROM pg) - (SELECT SUM(valor) FROM pgu) AS duplicado, 0 AS sem_pedido, (SELECT SUM(amount) FROM validos) AS faturamento) SELECT recebimentos, duplicado, sem_pedido, recebimentos - duplicado - sem_pedido AS conciliado, faturamento, recebimentos - duplicado - sem_pedido - faturamento AS residual FROM tot`, 'A causa dos pagamentos sem pedido foi esquecida (valor 0), e o resíduo sobra em 214,50. Resíduo diferente de zero significa que há causa não contabilizada.'],
          ],
        }),
        sq({
          ds: L,
          p: 'A consulta do contexto monta os recebimentos conciliados juntando os pagamentos a orders, mas o total sai maior que o dos pedidos válidos. Corrija-a, usando só o lançamento mais recente de cada pedido e um pagamento por pedido, e mostre conciliado (soma dos valores dos pagamentos de pedidos válidos).',
          ctx: code(`SELECT SUM(valor) AS conciliado
FROM pg p
JOIN orders o ON o.order_ref = p.order_ref
WHERE LOWER(TRIM(o.status)) = 'pago';
-- pg: pagamentos já convertidos (payment_id, order_ref, valor)`),
          cols: ['conciliado'],
          sol: `WITH ${VALID},
${PG},
${PGU}
SELECT SUM(p.valor) AS conciliado
FROM pgu p
JOIN validos v ON v.order_ref = p.order_ref`,
          sk: ['sql.debug', 'sql.fan-out', 'sql.dedup'],
          h: [
            'Seis pedidos têm dois lançamentos em orders e um pedido tem duas linhas de pagamento. O que acontece com um pagamento que encontra dois lançamentos?',
            'Cada pagamento casa com todos os lançamentos pagos do mesmo order_ref, e o valor entra duas vezes. Os pagamentos repetidos também são somados.',
            'Reduza cada lado a uma linha por order_ref antes do JOIN: pedidos válidos (lançamento mais recente) e o primeiro pagamento de cada pedido.',
          ],
          why: 'Juntar tabelas que têm mais de uma linha por order_ref multiplica o valor. Deduplicando cada lado antes do JOIN, a relação passa a ser 1:1 e a soma bate com o faturamento. A regra vale sempre: antes de juntar, cada lado precisa ter a granularidade da chave.',
          err: [
            [`WITH ${VALID}, ${PG}, ${PGU} SELECT SUM(p.valor) AS conciliado FROM pg p JOIN validos v ON v.order_ref = p.order_ref`, 'Os validos já estão deduplicados, mas os pagamentos não: G-1020 é somado duas vezes. Use o primeiro pagamento de cada pedido.'],
          ],
        }),
        ch({
          p: 'Ao montar a ponte, o resíduo deu 40,00 (não zero). O que isso significa e o que fazer?',
          opts: [
            'Há uma causa ainda não contabilizada; a investigação continua, procurando linhas que somem 40,00 (valores convertidos, arredondamentos, pedidos fora de faixa)',
            'O resíduo é pequeno e pode ser ignorado: a investigação terminou',
            'O resíduo prova que os pedidos válidos estão corretos',
            'O resíduo deve ser somado à coluna de duplicidades para fechar o relatório',
          ],
          ok: 0,
          sk: ['sql.validation', 'sql.interpretation'],
          h: [
            'Uma ponte de conciliação só termina quando as causas explicam toda a diferença.',
            'Resíduo diferente de zero significa que parte da diferença continua sem explicação.',
            'O próximo passo é procurar linhas ou grupos de linhas que somem exatamente o resíduo.',
          ],
          why: 'Esconder o resíduo em outra coluna é o contrário de investigar: faz o relatório fechar sem entender. O resíduo é o que falta explicar, e o valor exato é uma pista valiosa para encontrar a causa.',
          err: [
            [1, 'Ignorar o resíduo é aceitar uma diferença sem causa. Pequena hoje, ela pode esconder um problema maior amanhã.'],
            [3, 'Somar o resíduo a outra coluna faria o relatório fechar, mas atribuiria a diferença a uma causa que não foi provada.'],
          ],
        }),
        an({
          p: 'Se a Tesouraria corrigir só o pagamento repetido (81,90), sem tratar os pagamentos sem pedido, qual será o resíduo da ponte (conciliado menos faturamento)? Responda em reais.',
          ans: [214.5, 214.50],
          fmt: 'number',
          sk: ['sql.validation', 'sql.interpretation'],
          h: [
            'O resíduo é o que falta explicar depois de subtrair as causas já tratadas.',
            'A diferença total era 296,40. Uma causa já foi corrigida.',
            'Subtraia 81,90 de 296,40.',
          ],
          why: '296,40 - 81,90 = 214,50: exatamente o valor dos pagamentos sem pedido. A ponte permite medir o efeito de cada correção isoladamente, o que ajuda a priorizar e a dizer o quanto falta resolver.',
          err: [
            [296.4, 'Esse é o resíduo antes de qualquer correção. Depois de corrigir o pagamento repetido, restam os pagamentos sem pedido.'],
          ],
        }),
        sq({
          ds: L,
          p: 'Resuma a investigação por causa, calculando cada valor. Devolva duas linhas com causa e valor, em ordem de valor decrescente: "pagamento sem pedido" (soma dos pagamentos de order_ref que não existem em orders) e "pagamento repetido" (soma das linhas repetidas, isto é, a partir da segunda de cada pedido).',
          cols: ['causa', 'valor'],
          ordered: true,
          sol: `WITH ${PG},
${PGU}
SELECT 'pagamento sem pedido' AS causa, SUM(p.valor) AS valor
FROM pgu p
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.order_ref = p.order_ref)
UNION ALL
SELECT 'pagamento repetido', SUM(valor)
FROM pg
WHERE payment_id NOT IN (SELECT payment_id FROM pgu)
ORDER BY valor DESC`,
          sk: ['sql.validation', 'sql.set-ops', 'sql.business-metric'],
          h: [
            'São dois valores independentes, cada um calculado por uma consulta própria, e o resultado final empilha as duas.',
            'As linhas repetidas são os pagamentos que não são o primeiro de seu pedido. Comparar com a lista de pagamentos únicos (um por order_ref) identifica quem sobra.',
            'UNION ALL entre as duas consultas, com NOT EXISTS sobre orders para os pagamentos sem pedido e NOT IN sobre os pagamentos únicos para os repetidos; ORDER BY valor DESC no final.',
          ],
          why: 'O quadro mostra 214,50 e 81,90, que somam a diferença de 296,40. Calcular cada causa com sua própria consulta (em vez de digitar os valores) mantém o quadro verificável: se os dados mudarem, ele muda junto.',
          err: [
            [`WITH ${PG}, ${PGU} SELECT 'pagamento sem pedido' AS causa, SUM(p.valor) AS valor FROM pgu p WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.order_ref = p.order_ref) UNION ALL SELECT 'pagamento repetido', SUM(valor) FROM pg WHERE payment_id NOT IN (SELECT payment_id FROM pgu) ORDER BY valor`, 'A ordem está invertida: o enunciado pede valor decrescente (DESC).'],
          ],
        }),
      ],
    },
    {
      title: 'A Decisão Técnica',
      briefing: 'Provada a causa, resta decidir. O Tribunal pergunta: o que corrigir, onde, e como evitar que volte? Esta missão fecha o caso com regras de verificação, um relatório oficial e escolhas de engenharia justificadas.',
      difficulty: 'hard',
      exercises: [
        ch({
          p: 'A causa dos pagamentos repetidos é que o sistema legado reenvia o mesmo pagamento quando a resposta demora. Qual é a melhor correção de longo prazo?',
          opts: [
            'Impedir a duplicidade na origem, com uma restrição de unicidade (por exemplo, order_ref mais valor e data) ou um identificador único do pagamento, e manter a verificação no relatório',
            'Remover manualmente as linhas repetidas todo mês',
            'Fazer o relatório ignorar o último pagamento de cada pedido',
            'Somar todos os pagamentos e dividir por dois',
          ],
          ok: 0,
          sk: ['sql.business-metric', 'sql.dedup', 'sql.interpretation'],
          h: [
            'Uma correção manual funciona uma vez; o que impede que o problema volte?',
            'Quanto mais perto da origem o problema for tratado, menos relatórios dependem de lembrar de corrigi-lo.',
            'Uma restrição de unicidade ou um identificador único bloqueia a repetição, e a checagem no relatório continua como rede de segurança.',
          ],
          why: 'Tratar o sintoma em cada relatório deixa a porta aberta para a repetição. A correção estrutural (restrição na origem) mais uma verificação contínua combina prevenção e detecção. Ignorar ou dividir valores pode esconder pagamentos legítimos repetidos.',
          err: [
            [1, 'Limpar linhas à mão é frágil, repetitivo e sujeito a erro. Não impede que o problema volte no mês seguinte.'],
            [2, 'Ignorar o último pagamento tira pagamentos legítimos de pedidos que foram pagos uma vez só. A regra descartaria dinheiro real.'],
          ],
        }),
        sq({
          ds: L,
          p: 'Transforme as descobertas em regras de verificação mensais. Devolva três linhas com verificacao, ocorrencias e status, em ordem de verificacao: "pagamento repetido" (pedidos com mais de um pagamento), "pagamento sem pedido" (pagamentos de order_ref que não existem em orders) e "pedido válido sem pagamento" (pedidos válidos sem nenhum pagamento). O status é "ok" quando ocorrencias vale 0 e "falha" no contrário.',
          cols: ['verificacao', 'ocorrencias', 'status'],
          ordered: true,
          sol: `WITH ${VALID},
checks AS (
  SELECT 'pagamento repetido' AS verificacao,
         (SELECT COUNT(*) FROM (SELECT order_ref FROM payments GROUP BY order_ref HAVING COUNT(*) > 1) t) AS ocorrencias
  UNION ALL
  SELECT 'pagamento sem pedido',
         (SELECT COUNT(*) FROM payments p WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.order_ref = p.order_ref))
  UNION ALL
  SELECT 'pedido válido sem pagamento',
         (SELECT COUNT(*) FROM validos v WHERE NOT EXISTS (SELECT 1 FROM payments p WHERE p.order_ref = v.order_ref))
)
SELECT verificacao, ocorrencias,
       CASE WHEN ocorrencias = 0 THEN 'ok' ELSE 'falha' END AS status
FROM checks
ORDER BY verificacao`,
          sk: ['sql.validation', 'sql.set-ops', 'sql.case'],
          h: [
            'Cada verificação é uma contagem: o esperado é zero, e qualquer valor acima de zero é uma falha.',
            'Três consultas pequenas, uma por verificação, empilhadas com UNION ALL numa CTE. Depois um CASE decide o status.',
            "Use GROUP BY ... HAVING COUNT(*) > 1 para a repetição, NOT EXISTS para os dois tipos de falta e CASE WHEN ocorrencias = 0 THEN 'ok' ELSE 'falha' END.",
          ],
          why: 'Verificações como estas transformam a investigação em monitoramento: da próxima vez, ninguém precisa descobrir de novo. Hoje as duas primeiras acusam falha (1 pedido repetido e 2 pagamentos sem pedido), e a terceira passa.',
          err: [
            [`WITH ${VALID}, checks AS (SELECT 'pagamento repetido' AS verificacao, (SELECT COUNT(*) FROM payments WHERE order_ref IN (SELECT order_ref FROM payments GROUP BY order_ref HAVING COUNT(*) > 1)) AS ocorrencias UNION ALL SELECT 'pagamento sem pedido', (SELECT COUNT(*) FROM payments p WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.order_ref = p.order_ref)) UNION ALL SELECT 'pedido válido sem pagamento', (SELECT COUNT(*) FROM validos v WHERE NOT EXISTS (SELECT 1 FROM payments p WHERE p.order_ref = v.order_ref))) SELECT verificacao, ocorrencias, CASE WHEN ocorrencias = 0 THEN 'ok' ELSE 'falha' END AS status FROM checks ORDER BY verificacao`, 'Esta contagem soma as linhas de pagamento dos pedidos repetidos (2 para o G-1020), e não os pedidos afetados (1). O enunciado pede o número de pedidos com mais de um pagamento.'],          ],
        }),
        sq({
          ds: L,
          p: 'Entregue o relatório oficial de conciliação por mês. Para cada mês (AAAA-MM), mostre faturado (pedidos válidos pelo mês do pedido), recebido (um pagamento por pedido válido, pelo mês do pedido, ou seja, ignorando o calendário) e diferenca, e confira que todos fecham em zero. Em ordem de mês.',
          cols: ['mes', 'faturado', 'recebido', 'diferenca'],
          ordered: true,
          sol: `WITH ${VALID},
${PG},
${PGU}
SELECT to_char(v.order_date, 'YYYY-MM') AS mes,
       SUM(v.amount) AS faturado,
       SUM(p.valor) AS recebido,
       SUM(v.amount) - SUM(p.valor) AS diferenca
FROM validos v
JOIN pgu p ON p.order_ref = v.order_ref
GROUP BY 1
ORDER BY 1`,
          sk: ['sql.validation', 'sql.cte-chain', 'sql.business-metric'],
          h: [
            'Atribuir o recebimento ao mês do pedido remove o efeito do calendário: cada pedido fica em um só mês nos dois lados.',
            'Para isso, junte cada pedido válido ao seu pagamento único e agrupe pelo mês do pedido.',
            'validos JOIN pgu por order_ref, GROUP BY mês do pedido, com SUM(amount), SUM(valor) e a diferença.',
          ],
          why: 'Com as duplicidades removidas, os pagamentos sem pedido fora e os dois lados atribuídos ao mesmo mês, todas as diferenças são zero. Esse é o relatório que a Tesouraria pode assinar, com a definição explícita de cada critério.',
          err: [
            [`WITH ${VALID}, ${PG}, ${PGU} SELECT to_char(v.order_date, 'YYYY-MM') AS mes, SUM(v.amount) AS faturado, SUM(p.valor) AS recebido, SUM(v.amount) - SUM(p.valor) AS diferenca FROM validos v JOIN pg p ON p.order_ref = v.order_ref GROUP BY 1 ORDER BY 1`, 'Juntar a pg (todos os pagamentos) em vez de pgu traz o pagamento repetido do G-1020 e a diferença deixa de ser zero em fevereiro.'],
          ],
        }),
        ch({
          p: 'A Tesouraria vai escrever o parecer final. Qual versão é a mais precisa e honesta?',
          opts: [
            'A diferença de 296,40 é explicada por um pagamento repetido (81,90) e dois pagamentos sem pedido correspondente (214,50); a diferença mensal de abril e maio (440,00) é só de calendário e se anula. Os pagamentos sem pedido ainda precisam de investigação na origem',
            'A diferença é de 296,40 e foi causada por fraude no sistema legado',
            'A diferença desapareceu depois de uma correção manual e não há mais o que investigar',
            'A diferença é de 440,00 e foi causada por pedidos cancelados',
          ],
          ok: 0,
          sk: ['sql.interpretation', 'sql.business-metric'],
          h: [
            'Um parecer deve dizer o que foi provado, com valores, e o que ainda não foi.',
            'Evite atribuir intenção (como fraude) sem evidência, e não confunda causas de natureza diferente (erro de dado e efeito de calendário).',
            'A melhor versão traz cada causa com seu valor, a explicação do efeito mensal e uma pendência clara.',
          ],
          why: 'O parecer honesto separa os fatos (valores, causas provadas) das hipóteses (por que os pagamentos não têm pedido). Afirmar fraude sem prova ou dizer que está tudo resolvido sem verificar são os dois erros opostos de uma investigação mal comunicada.',
          err: [
            [1, 'Os dados mostram um pagamento repetido e pagamentos sem pedido, mas nada prova intenção. Atribuir fraude sem evidência é uma conclusão que a análise não sustenta.'],
            [3, 'Os 440,00 são um efeito de calendário que se anula, não a diferença total de 296,40, e não vêm de cancelamentos.'],
          ],
        }),
        ch({
          p: 'Os pagamentos G-0999 e G-2001 não têm pedido. Alguém sugere "corrigir" o relatório trocando o order_ref deles pelo pedido mais parecido, para a conta fechar. Qual é a conduta adequada?',
          opts: [
            'Não alterar os dados: excluir os dois da conciliação, listá-los como pendência com valor e origem e pedir à área responsável que confirme a que pedido pertencem',
            'Trocar o order_ref pelo pedido mais parecido, para a conta fechar',
            'Apagar os dois pagamentos da tabela, já que não têm pedido',
            'Somar os dois valores ao faturamento para o relatório fechar',
          ],
          ok: 0,
          sk: ['sql.orphan-keys', 'sql.validation', 'sql.business-metric'],
          h: [
            'Adivinhar a chave certa pode atribuir dinheiro ao pedido errado. O que acontece se o palpite estiver errado?',
            'O objetivo do relatório é refletir a realidade verificável, não fechar a conta a qualquer custo.',
            'Isole o que não pode ser provado, mostre-o de forma visível e encaminhe a confirmação a quem conhece a origem.',
          ],
          why: 'Alterar ou apagar dados sem evidência destrói informação e pode esconder um problema real. A conduta honesta é manter os dados originais, deixar os pagamentos fora da conciliação, registrá-los como pendência com valor e pedir confirmação a quem tem a resposta.',
          err: [
            [1, 'Trocar o order_ref por semelhança é um palpite: se estiver errado, o dinheiro passa a constar em um pedido que não o recebeu, e o erro fica escondido.'],
            [3, 'Somar ao faturamento criaria pedidos que não existem para fechar a conta. A diferença estaria apenas escondida.'],
          ],
        }),
        sq({
          ds: L,
          p: 'Entregue o resumo final da investigação em uma linha: recebimentos, faturamento, diferenca, explicado_repetido, explicado_sem_pedido e nao_explicado (a diferença menos as duas causas, que deve ser zero).',
          cols: ['recebimentos', 'faturamento', 'diferenca', 'explicado_repetido', 'explicado_sem_pedido', 'nao_explicado'],
          sol: `WITH ${VALID},
${PG},
${PGU},
t AS (
  SELECT (SELECT SUM(valor) FROM pg) AS recebimentos,
         (SELECT SUM(amount) FROM validos) AS faturamento,
         (SELECT SUM(valor) FROM pg) - (SELECT SUM(valor) FROM pgu) AS repetido,
         (SELECT COALESCE(SUM(valor), 0) FROM pgu p WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.order_ref = p.order_ref)) AS sem_pedido
)
SELECT recebimentos,
       faturamento,
       recebimentos - faturamento AS diferenca,
       repetido AS explicado_repetido,
       sem_pedido AS explicado_sem_pedido,
       recebimentos - faturamento - repetido - sem_pedido AS nao_explicado
FROM t`,
          sk: ['sql.validation', 'sql.cte-chain', 'sql.business-metric'],
          h: [
            'É a ponte de conciliação em formato de resumo executivo: o total, a diferença, as causas e o que sobra.',
            'Calcule em uma CTE os quatro totais independentes (recebimentos, faturamento, repetido, sem pedido) e use-os na consulta final.',
            'nao_explicado = recebimentos - faturamento - repetido - sem_pedido. Se der zero, a investigação fecha.',
          ],
          why: 'O resumo termina em nao_explicado = 0, a prova de que as duas causas explicam a diferença inteira. É o número que justifica entregar o caso: cada causa tem valor, evidência (as consultas anteriores) e dono a ser acionado.',
          err: [
            [`WITH ${VALID}, ${PG}, ${PGU}, t AS (SELECT (SELECT SUM(valor) FROM pg) AS recebimentos, (SELECT SUM(amount) FROM validos) AS faturamento, (SELECT SUM(valor) FROM pg) - (SELECT SUM(valor) FROM pgu) AS repetido, (SELECT COALESCE(SUM(valor), 0) FROM pgu p WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.order_ref = p.order_ref)) AS sem_pedido) SELECT recebimentos, faturamento, recebimentos - faturamento AS diferenca, repetido AS explicado_repetido, sem_pedido AS explicado_sem_pedido, repetido + sem_pedido AS nao_explicado FROM t`, 'A última coluna soma as causas explicadas em vez de subtraí-las da diferença. O que não foi explicado é a diferença menos as causas.'],
          ],
        }),
      ],
    },
  ],
  exam: [
    { prompt: 'Qual deve ser o primeiro passo ao investigar uma divergência entre dois relatórios?', options: ['Reproduzir cada número com uma definição explícita e medir a diferença', 'Procurar quem errou', 'Ajustar um dos relatórios até os números coincidirem', 'Apagar as linhas suspeitas'], correct: 0, skill: 'Reproduzir a divergência', explanation: 'Sem definir e reproduzir cada número, qualquer comparação pode estar medindo coisas diferentes. A diferença medida orienta as hipóteses.' },
    { prompt: 'Os recebimentos superam o faturamento em 296,40. Qual hipótese é coerente com esse sentido da diferença?', options: ['Pagamento registrado em duplicidade', 'Pedido válido sem nenhum pagamento', 'Pedido cancelado que nunca foi pago', 'Pagamento convertido com valor menor que o real'], correct: 0, skill: 'Hipóteses pelo sentido', explanation: 'Entrar mais dinheiro do que o esperado sugere duplicidade ou pagamento sem pedido. As outras hipóteses fariam os recebimentos ficarem menores.' },
    { prompt: 'Como confirmar se algum order_ref tem mais de um pagamento?', options: ['GROUP BY order_ref com HAVING COUNT(*) > 1', 'SELECT DISTINCT order_ref', 'ORDER BY order_ref', 'WHERE order_ref IS NOT NULL'], correct: 0, skill: 'Detectar duplicidade', explanation: 'Agrupar pela chave de negócio e filtrar grupos com mais de uma linha lista exatamente as chaves repetidas.' },
    { prompt: 'Por que SELECT DISTINCT * não remove lançamentos duplicados de uma tabela com entry_id único em cada linha?', options: ['Porque entry_id difere entre as linhas, e nenhuma é idêntica a outra', 'Porque DISTINCT só funciona com números', 'Porque DISTINCT remove apenas linhas nulas', 'Porque a tabela está ordenada'], correct: 0, skill: 'DISTINCT x chave técnica', explanation: 'DISTINCT compara a linha inteira. Cópias importadas ganham um novo entry_id, então não são idênticas. Use DISTINCT ON na chave de negócio.' },
    { prompt: 'Num DISTINCT ON (order_ref), qual ORDER BY mantém a versão mais recente de cada pedido?', options: ['ORDER BY order_ref, entry_id DESC', 'ORDER BY order_ref, entry_id', 'ORDER BY entry_id DESC apenas', 'ORDER BY order_date'], correct: 0, skill: 'DISTINCT ON e ordenação', explanation: 'DISTINCT ON exige que a chave venha primeiro no ORDER BY. Ordenar entry_id em ordem decrescente deixa o lançamento mais recente como primeira linha.' },
    { prompt: 'Uma consulta lista pagamentos sem pedido com NOT IN (SELECT order_ref FROM orders) e devolve vazio, embora existam pagamentos órfãos. Qual é a explicação possível?', options: ['A subconsulta devolve algum NULL, e NOT IN com NULL nunca é verdadeiro', 'NOT IN só serve para números', 'Os pagamentos órfãos não podem ser consultados', 'A subconsulta precisa de GROUP BY'], correct: 0, skill: 'NOT IN e NULL', explanation: 'Com um NULL na lista, a comparação é desconhecida para todas as linhas. NOT EXISTS evita o problema e é o padrão para anti-joins.' },
    { prompt: 'Comparar paid_on >= \'2026-03-01\' quando a coluna é texto e parte das linhas está em DD/MM/AAAA tem qual efeito?', options: ['As linhas no formato DD/MM/AAAA são comparadas como texto e saem do filtro por engano', 'O banco converte automaticamente os dois formatos', 'A consulta falha com erro de sintaxe', 'Nenhum: texto e data se comparam da mesma forma'], correct: 0, skill: 'Datas em texto', explanation: 'A comparação de texto é caractere a caractere, e "15/03/2026" é maior que "2026-04-01" mesmo sendo de março. É um erro silencioso, sem mensagem.' },
    { prompt: 'Faturado e recebido têm diferenças de +440 em abril e -440 em maio, e o total do semestre fecha. Qual é a interpretação?', options: ['Efeito de calendário: pedidos de abril pagos em maio', 'Duplicidade de 440 nos pagamentos', 'Falta de 440 em pedidos válidos', 'Erro de conversão de moeda'], correct: 0, skill: 'Efeito de calendário', explanation: 'Diferenças simétricas em meses vizinhos que se anulam no total indicam o mesmo valor contado em períodos diferentes.' },
    { prompt: 'O que significa um resíduo diferente de zero numa ponte de conciliação?', options: ['Existe uma causa ainda não explicada', 'O resíduo deve ser somado à última coluna', 'A investigação terminou', 'Os dois relatórios estão certos'], correct: 0, skill: 'Resíduo', explanation: 'A ponte só fecha quando as causas somam a diferença inteira. O resíduo é o que falta explicar, e o valor exato ajuda a localizá-lo.' },
    { prompt: 'A receita subiu e o número de vendas caiu. Qual leitura é consistente?', options: ['O valor médio por venda (ticket) subiu mais do que o volume caiu', 'Houve mais movimento nas lojas', 'Os dados foram duplicados', 'A receita só pode subir se o volume subir'], correct: 0, skill: 'Volume e ticket', explanation: 'Receita = vendas x ticket médio. Se o volume cai e a receita sobe, o ticket subiu mais do que o volume perdeu, por exemplo, com mais vendas de alto valor.' },
    { prompt: 'Uma categoria passou de 0 vendas em abril para 1 em maio. Como reportar a variação?', options: ['Com os valores absolutos (0 e 1), porque o percentual sobre base zero é indefinido', 'Como crescimento de 100%', 'Como crescimento infinito', 'Como queda, porque a base é zero'], correct: 0, skill: 'Variação sobre base zero', explanation: 'Dividir por zero não produz um número. Percentuais sobre bases muito pequenas enganam; reportar o valor absoluto é mais honesto.' },
    { prompt: 'Qual prática deixa uma investigação reaproveitável pela equipe?', options: ['Transformar as descobertas em verificações automáticas com valor esperado (por exemplo, zero ocorrências)', 'Guardar as consultas no histórico do editor', 'Resolver o caso e não documentar', 'Repetir a investigação toda vez que o número parecer estranho'], correct: 0, skill: 'Verificações recorrentes', explanation: 'Uma verificação com valor esperado explícito detecta o problema cedo e dispensa nova investigação. A prevenção na origem é ainda melhor.' },
  ],
  boss: {
    id: 'sql-investigation-boss',
    name: 'O Juiz das Duas Balanças',
    epithet: 'Sentença dos Totais Divergentes',
    theme: 'Investigação / ponte de conciliação / decomposição',
    artKey: 'mask:sql:INV',
    dataset: L,
    difficulty: 'hard',
    xpReward: 320,
    coinReward: 125,
    description: 'Um juiz de ferro que carrega duas balanças que nunca marcam o mesmo peso. Ele só profere a sentença quando cada grama de diferença tem um dono.',
    lore: 'O Juiz das Duas Balanças presidiu o Tribunal da Guilda por décadas. Dizem que nunca condenou ninguém por suspeita: pedia sempre a lista de linhas que explicavam a diferença, e só aceitava o caso quando o resíduo era zero.',
    problem: `O Juiz exige as peças de uma investigação do livro-razão. Considere como pedido válido o lançamento mais recente de cada order_ref, com status pago em qualquer grafia, quantity entre 1 e 100, amount preenchido e order_date em 2026. Os valores e datas de payments são texto de dois sistemas.

• A lista de order_ref com mais de uma linha de pagamento (uma coluna).
• A lista de order_ref dos pagamentos que não têm pedido em orders (uma coluna).
• Por mês do pedido (AAAA-MM): o faturamento dos pedidos válidos.
• Por order_ref de pedido válido: o valor pago, considerando um só pagamento por pedido (a primeira linha).
• Por mês do pagamento (AAAA-MM): o valor recebido dos pedidos válidos, um pagamento por pedido.

Cada peça correta causa dano.`,
    objectives: [
      { id: 'sql-investigation-boss-repeated', label: 'Pagamentos repetidos', description: 'order_ref com mais de um pagamento.', damage: 20, mode: 'resultset', skill: 'Detectar duplicidade', recoveryStage: 'sql-investigation', solution: 'SELECT order_ref FROM payments GROUP BY order_ref HAVING COUNT(*) > 1' },
      { id: 'sql-investigation-boss-orphan-payments', label: 'Pagamentos sem pedido', description: 'order_ref de pagamentos que não existem em orders.', damage: 20, mode: 'resultset', skill: 'Anti-join', recoveryStage: 'sql-investigation', solution: 'SELECT DISTINCT p.order_ref FROM payments p WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.order_ref = p.order_ref)' },
      { id: 'sql-investigation-boss-billed', label: 'Faturamento por mês', description: 'Soma dos pedidos válidos por mês do pedido.', damage: 20, mode: 'column', keyColumns: ['mes'], skill: 'Pedidos válidos', recoveryStage: 'sql-investigation', solution: `WITH ${VALID} SELECT to_char(order_date, 'YYYY-MM') AS mes, SUM(amount) AS v FROM validos GROUP BY 1`, solutionColumn: 'v' },
      { id: 'sql-investigation-boss-paid', label: 'Pago por pedido', description: 'Valor pago por order_ref de pedido válido, um pagamento por pedido.', damage: 20, mode: 'column', keyColumns: ['order_ref'], skill: 'Deduplicar antes de juntar', recoveryStage: 'sql-investigation', solution: `WITH ${VALID}, ${PG}, ${PGU} SELECT v.order_ref, p.valor AS v FROM validos v JOIN pgu p ON p.order_ref = v.order_ref`, solutionColumn: 'v' },
      { id: 'sql-investigation-boss-received', label: 'Recebido por mês', description: 'Valor recebido por mês do pagamento, só de pedidos válidos.', damage: 20, mode: 'column', keyColumns: ['mes'], skill: 'Datas em texto', recoveryStage: 'sql-investigation', solution: `WITH ${VALID}, ${PG}, ${PGU} SELECT to_char(p.pago_em, 'YYYY-MM') AS mes, SUM(p.valor) AS v FROM pgu p WHERE p.order_ref IN (SELECT order_ref FROM validos) GROUP BY 1`, solutionColumn: 'v' },
    ],
    hints: [
      { title: 'Cada lado, sua definição', cost: 10, body: 'Antes de comparar, monte os pedidos válidos (lançamento mais recente, status padronizado, faixas) e os pagamentos já convertidos (valor e data).' },
      { title: 'Uma linha por chave', cost: 20, body: 'Para o valor pago por pedido, fique com um pagamento por order_ref (DISTINCT ON com ORDER BY order_ref, payment_id) antes de juntar com os pedidos.' },
      { title: 'Ausência com NOT EXISTS', cost: 30, body: 'Pagamentos sem pedido são um anti-join: NOT EXISTS sobre orders pelo order_ref. Evite NOT IN, que falha com NULL.' },
      { title: 'Solução parcial', cost: 60, body: 'SELECT order_ref\nFROM payments\nGROUP BY order_ref\nHAVING COUNT(*) > 1;\n\nFaltam os pagamentos sem pedido, o faturamento por mês, o valor pago por pedido e o recebido por mês.' },
    ],
  },
}

export default stage
