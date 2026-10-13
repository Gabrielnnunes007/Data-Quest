import type { NewStage } from './helpers.ts'

const stage: NewStage = {
  id: 'pbi-unexpected',
  name: 'NÚMEROS INESPERADOS',
  subtitle: 'A Delegacia dos Totais',
  description:
    'Investigue números que não batem: totais de medidas não aditivas, linhas duplicadas por relacionamento ou mesclagem, filtros que não chegam à tabela certa, datas sem correspondência e brancos que somem ou aparecem.',
  narrative:
    'Na Delegacia dos Totais, os telões da cidade neon chegam algemados: um mostra o dobro das vendas, outro jura que a região Norte vendeu o mesmo que o Sul, um terceiro tem uma linha "(Em branco)" que ninguém sabe explicar. Você é a nova investigadora de plantão. Aqui não basta escrever a medida: é preciso provar, linha por linha, de onde veio cada número.',
  artKey: 'lens',
  published: true,
  xpReward: 135,
  coinReward: 43,
  missions: [
    // -----------------------------------------------------------------------
    // M1. Integração: totais que não são soma das linhas
    // -----------------------------------------------------------------------
    {
      title: 'O Total que Ninguém Pediu',
      briefing:
        'A primeira ocorrência do plantão: gerentes juram que a linha de Total dos telões está errada. Antes de mexer em qualquer medida, recalcule os números e descubra se o problema é a medida ou a expectativa de quem lê.',
      difficulty: 'hard',
      exercises: [
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'Uma tabela por Loja mostra a medida [Ticket Medio]. O gerente diz que o Total "deveria ser a soma ou a média das lojas". Qual valor a linha de Total realmente mostra?',
          context: {
            table: {
              caption: 'Valores por loja no visual',
              columns: ['Loja', 'Vendas', 'Pedidos', 'Ticket Medio'],
              rows: [
                ['Aurora', 1200, 10, 120],
                ['Brisa', 600, 2, 300],
                ['Cobalto', 1000, 8, 125],
              ],
            },
            code: { language: 'dax', source: 'Vendas = SUM ( fVendas[Valor] )\nPedidos = DISTINCTCOUNT ( fVendas[Pedido] )\nTicket Medio = DIVIDE ( [Vendas], [Pedidos] )' },
          },
          answers: [140],
          explanation:
            'No Total, a medida é avaliada de novo sem o filtro de Loja: Vendas = 1200 + 600 + 1000 = 2800 e Pedidos = 10 + 2 + 8 = 20, logo 2800 / 20 = 140. A soma das linhas (545) e a média simples das lojas (181,67) não são o que a medida calcula: o ticket do total é ponderado pelos pedidos.',
          skills: ['pbi.unexpected-totals', 'pbi.divide'],
          hints: [
            'A linha de Total não soma nem tira média das linhas de cima: ela executa a fórmula de novo, num contexto sem filtro de Loja.',
            'Recalcule separadamente o numerador e o denominador da razão para o conjunto inteiro de lojas e só então divida.',
            'Some as Vendas das três lojas, some os Pedidos das três lojas e divida um pelo outro.',
          ],
          commonErrors: [
            { answer: 181.67, message: 'Essa é a média simples dos tickets das lojas. A medida não tira média das linhas: ela divide as vendas totais pelos pedidos totais.' },
            { answer: 545, message: 'Você somou os tickets das lojas. Uma razão não é aditiva: no Total, a medida divide as vendas totais pelos pedidos totais.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'Uma analista exportou uma tabela por Categoria para o Excel, somou a coluna [Margem %] e obteve 87%. No Power BI, a linha de Total mostra 29%. Ela abriu um chamado dizendo que o Power BI "perde margem no total". Qual é o diagnóstico correto?',
          context: {
            code: { language: 'dax', source: 'Margem % = DIVIDE ( SUM ( fVendas[Lucro] ), SUM ( fVendas[Receita] ) )' },
          },
          options: [
            'É um bug de arredondamento do Power BI: o total de percentuais deve ser a soma das linhas',
            'O Total está correto: ele divide o lucro total pela receita total; somar percentuais de categorias com receitas diferentes não produz nenhuma margem real',
            'O total ignora as categorias sem vendas, por isso fica menor',
            'A medida precisa de SUMX sobre as categorias para que o total seja 87%',
          ],
          correct: 1,
          explanation:
            'Margem % é uma razão. No Total, numerador e denominador são recalculados para todas as categorias juntas, o que dá a margem ponderada pela receita. A soma das margens (87%) não tem significado de negócio; forçar esse número com SUMX produziria um indicador errado.',
          skills: ['pbi.unexpected-totals', 'pbi.divide'],
          hints: [
            'Pergunte-se o que significaria "87% de margem" para a empresa inteira: existe algum lucro que dividido por alguma receita dê esse número?',
            'Percentuais de grupos com bases diferentes não se somam; o total de uma razão é a razão dos totais.',
            'Veja qual opção explica que o total divide lucro total por receita total e por que somar margens não faz sentido.',
          ],
          commonErrors: [
            { option: 3, message: 'Dá para forçar o total com SUMX, mas o número resultante (soma de margens) não é margem de nada. O total de 29% já é o correto.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'A medida [Excedente] paga bônus sobre o que cada vendedor vendeu acima da própria meta. Numa tabela por Vendedor, as linhas mostram 100, 0 e 100. Qual valor aparece na linha de Total?',
          context: {
            table: {
              caption: 'Valores por vendedor no visual (fMetas e fVendas ligadas a dVendedor)',
              columns: ['Vendedor', 'Vendas', 'Meta', 'Excedente'],
              rows: [
                ['Ana', 500, 400, 100],
                ['Bia', 300, 450, 0],
                ['Caio', 700, 600, 100],
              ],
            },
            code: { language: 'dax', source: 'Excedente =\nIF ( [Vendas] > [Meta], [Vendas] - [Meta], 0 )' },
          },
          answers: [50],
          explanation:
            'No Total não há filtro de Vendedor: [Vendas] = 1500 e [Meta] = 1450. Como 1500 > 1450, o IF devolve 1500 - 1450 = 50. A empresa vai pagar bônus de 200 (100 + 0 + 100), mas o telão mostra 50 porque o déficit de Bia compensou o excedente dos outros no nível agregado.',
          skills: ['pbi.unexpected-totals', 'pbi.filter-context'],
          hints: [
            'O IF é avaliado uma única vez na linha de Total, com as vendas e a meta de todos os vendedores somadas.',
            'Calcule [Vendas] e [Meta] sem filtro de vendedor e aplique a condição do IF a esses dois totais.',
            'Vendas totais 500 + 300 + 700 e meta total 400 + 450 + 600: a venda total passa a meta? Por quanto?',
          ],
          commonErrors: [
            { answer: 200, message: '200 é a soma das linhas, que é o valor certo de bônus, mas não é o que a medida mostra: no Total, o IF compara as vendas totais com a meta total.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'Para o caso do [Excedente] (linhas 100, 0 e 100, Total 50), o RH quer que o Total mostre o bônus realmente pago, ou seja, a soma dos excedentes individuais. Qual medida atende sem mudar o valor das linhas?',
          context: {
            code: { language: 'dax', source: 'Excedente =\nIF ( [Vendas] > [Meta], [Vendas] - [Meta], 0 )' },
          },
          options: [
            'Excedente Total = CALCULATE ( [Excedente], ALL ( dVendedor ) )',
            'Excedente Total = IF ( HASONEVALUE ( dVendedor[Vendedor] ), [Excedente], BLANK () )',
            'Excedente Total = SUMX ( VALUES ( dVendedor[Vendedor] ), [Excedente] )',
            'Excedente Total = SUM ( fVendas[Valor] ) - SUM ( fMetas[Meta] )',
          ],
          correct: 2,
          explanation:
            'SUMX sobre VALUES(dVendedor[Vendedor]) avalia [Excedente] uma vez por vendedor (a transição de contexto filtra cada um) e soma os resultados: 100 + 0 + 100 = 200 no Total, e o próprio valor em cada linha. ALL devolveria 50 em todas as linhas; HASONEVALUE apenas esconde o total; a diferença simples daria 50 no Total e -150 para Bia.',
          skills: ['pbi.iterators', 'pbi.unexpected-totals', 'pbi.row-context'],
          hints: [
            'O bônus é definido vendedor a vendedor; o total certo precisa respeitar esse grão.',
            'Um iterador pode percorrer a lista de vendedores do contexto e avaliar a medida para cada um antes de somar.',
            'Procure a opção que itera os valores distintos de vendedor e soma o [Excedente] de cada um.',
          ],
          commonErrors: [
            { option: 1, message: 'HASONEVALUE só esconde o Total. O RH pediu o valor pago (200), não um total em branco.' },
            { option: 0, message: 'ALL remove o filtro de vendedor: todas as linhas passariam a mostrar 50, o excedente agregado da equipe.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'Um gráfico de colunas por mês mostra [Clientes] = 3 em janeiro, 4 em fevereiro e 2 em março. O cartão ao lado, com a mesma medida e o mesmo filtro de 1º trimestre, mostra outro número. Qual?',
          context: {
            table: {
              caption: 'fVendas (1º trimestre)',
              columns: ['Pedido', 'Mes', 'Cliente'],
              rows: [
                [1, 'Jan', 'Ana'], [2, 'Jan', 'Beto'], [3, 'Jan', 'Caio'], [4, 'Jan', 'Ana'],
                [5, 'Fev', 'Ana'], [6, 'Fev', 'Duda'], [7, 'Fev', 'Edu'], [8, 'Fev', 'Beto'],
                [9, 'Mar', 'Caio'], [10, 'Mar', 'Fabi'],
              ],
            },
            code: { language: 'dax', source: 'Clientes = DISTINCTCOUNT ( fVendas[Cliente] )' },
          },
          answers: [6],
          explanation:
            'O cartão conta clientes distintos no trimestre inteiro: Ana, Beto, Caio, Duda, Edu e Fabi = 6. As colunas somam 9 porque Ana, Beto e Caio compraram em dois meses e são contados uma vez em cada mês. Contagem distinta não é aditiva entre períodos.',
          skills: ['pbi.unexpected-totals', 'pbi.basic-measures'],
          hints: [
            'O cartão não soma as colunas: ele recalcula a contagem distinta sobre todas as linhas do trimestre.',
            'Um cliente que comprou em janeiro e em fevereiro aparece nas duas colunas, mas só uma vez no conjunto do trimestre.',
            'Liste os nomes diferentes que aparecem na tabela inteira, sem repetir ninguém.',
          ],
          commonErrors: [
            { answer: 9, message: '9 é a soma das colunas. Ana, Beto e Caio compraram em dois meses diferentes; no trimestre, cada um conta uma vez.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'Uma tabela por mês, com o segmentador Ano = 2025, mostra [Vendas] e [Vendas YTD]. Os dados de 2025 vão só até março. O diretor somou a coluna YTD e achou 750. Qual valor a linha de Total da coluna [Vendas YTD] mostra?',
          context: {
            table: {
              caption: 'Visual por mês, Ano = 2025',
              columns: ['Mes', 'Vendas', 'Vendas YTD'],
              rows: [['Jan', 100, 100], ['Fev', 150, 250], ['Mar', 150, 400]],
            },
            code: { language: 'dax', source: 'Vendas YTD = TOTALYTD ( [Vendas], dCalendario[Data] )' },
          },
          answers: [400],
          explanation:
            'No Total, o contexto é o ano de 2025 inteiro. TOTALYTD acumula do início do ano até a última data do contexto (31/12/2025), o que inclui todas as vendas do ano: 100 + 150 + 150 = 400. Somar uma coluna acumulada conta janeiro três vezes e fevereiro duas.',
          skills: ['pbi.unexpected-totals', 'pbi.ytd'],
          hints: [
            'Pense em qual intervalo de datas está no contexto da linha de Total quando o segmentador filtra só o ano.',
            'Uma medida acumulada no Total vai do primeiro dia do ano até o último dia do contexto, que é o fim do ano.',
            'Quanto foi vendido em 2025, do início do ano até o fim, somando os meses uma única vez?',
          ],
          commonErrors: [
            { answer: 750, message: 'Somar valores acumulados repete os meses anteriores. O Total recalcula o YTD para o ano inteiro: 400.' },
          ],
        },
      ],
    },
    // -----------------------------------------------------------------------
    // M2. Dados problemáticos: brancos, chaves e datas sem par
    // -----------------------------------------------------------------------
    {
      title: 'Os Brancos da Cidade',
      briefing:
        'Os telões do bairro portuário exibem linhas "(Em branco)", lojas que somem e vendas que mudam de ano. A culpa raramente é do visual: siga as chaves e as datas até a origem.',
      difficulty: 'hard',
      exercises: [
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'O visual mostra a soma de Valor por dProduto[Categoria] (dProduto 1:* fVendas, filtro único, por ID_Produto). Quanto aparece na linha "(Em branco)"?',
          context: {
            table: {
              caption: 'fVendas',
              columns: ['Pedido', 'ID_Produto', 'Valor'],
              rows: [[1, 'P1', 100], [2, 'P2', 80], [3, 'P9', 40], [4, null, 25], [5, 'P3', 60], [6, 'P2', 20]],
            },
            text: 'dProduto: P1 = Bebidas, P2 = Bebidas, P3 = Lanches.',
          },
          answers: [65],
          explanation:
            'Toda linha da fato sem par na dimensão vai para o membro em branco que o Power BI cria: P9 não existe em dProduto (40) e o pedido 4 não tem produto (25). 40 + 25 = 65. Chave nula e chave órfã acabam no mesmo grupo.',
          skills: ['pbi.keys', 'pbi.unexpected-totals'],
          hints: [
            'Compare cada ID_Produto da fato com a lista de produtos que existem na dimensão.',
            'Linhas da fato cuja chave não encontra par (inclusive chave vazia) são agrupadas num membro em branco da dimensão.',
            'Identifique os pedidos com produto inexistente em dProduto e o pedido sem produto; some os valores deles.',
          ],
          commonErrors: [
            { answer: 40, message: 'Você contou só o produto P9. A linha com ID_Produto vazio também não encontra par em dProduto e cai no mesmo "(Em branco)".' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'Em janeiro de 2026, um gráfico de Vendas por dCalendario[Ano] passou a mostrar uma coluna "(Em branco)" com as vendas da primeira semana do ano. Nada mudou no relatório. Qual é a causa mais provável e a correção adequada?',
          context: {
            code: { language: 'dax', source: 'dCalendario =\nADDCOLUMNS (\n    CALENDAR ( DATE ( 2023, 1, 1 ), DATE ( 2025, 12, 31 ) ),\n    "Ano", YEAR ( [Date] )\n)' },
          },
          options: [
            'O relacionamento ficou inativo na virada do ano; é preciso reativá-lo',
            'A calendário termina em 31/12/2025: as vendas de 2026 não encontram data na dimensão. Gere a calendário a partir das datas da fato, cobrindo anos completos (por exemplo, até 31/12 do ano da maior data)',
            'O formato da coluna Ano está como texto; basta mudar para número inteiro',
            'Vendas de anos novos sempre aparecem em branco até a próxima publicação do relatório',
          ],
          correct: 1,
          explanation:
            'A calendário tem um limite fixo. Datas da fato fora desse intervalo não têm par e vão para o membro em branco. A correção é gerar a calendário dinamicamente (início do ano da menor data até o fim do ano da maior data), mantendo-a contínua e em anos completos.',
          skills: ['pbi.calendar', 'pbi.keys'],
          hints: [
            'Leia com atenção o intervalo que a tabela calendário cobre e compare com as datas que chegaram em 2026.',
            'Uma data da fato que não existe na dimensão se comporta como uma chave órfã.',
            'A correção certa evita que o problema volte no próximo ano: o intervalo da calendário não pode ser fixo no código.',
          ],
          commonErrors: [
            { option: 0, message: 'Relacionamentos não ficam inativos sozinhos na virada do ano. O sintoma (só datas de 2026 em branco) aponta para datas que não existem na calendário.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'fVendas[DataHora] (tipo Data/Hora) foi relacionada a dCalendario[Data] (datas à meia-noite). Num visual de Vendas por dCalendario[Data], quanto aparece em "(Em branco)"?',
          context: {
            table: {
              caption: 'fVendas',
              columns: ['Pedido', 'DataHora', 'Valor'],
              rows: [
                [1, '2025-03-01 00:00', 50],
                [2, '2025-03-01 14:30', 70],
                [3, '2025-03-02 00:00', 30],
                [4, '2025-03-02 09:15', 20],
              ],
            },
          },
          answers: [90],
          explanation:
            'O relacionamento compara o valor completo: 01/03 14:30 não é igual a 01/03 00:00. Só as vendas registradas exatamente à meia-noite encontram par (50 e 30); 70 + 20 = 90 caem em branco. A correção é criar na fato uma coluna só de data no Power Query e relacionar por ela.',
          skills: ['pbi.calendar', 'pbi.keys', 'pbi.pq-types'],
          hints: [
            'Olhe a parte de hora de cada linha: a dimensão só tem datas à meia-noite.',
            'O relacionamento procura igualdade exata do valor da coluna, incluindo horas e minutos.',
            'Separe as linhas com hora 00:00 das demais; as demais não encontram dia na calendário.',
          ],
          commonErrors: [
            { answer: 0, message: 'O Power BI não ignora a hora ao relacionar. Valores com hora diferente de 00:00 não são iguais às datas da calendário.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'dLoja tem 5 lojas; em agosto só 3 venderam. Uma tabela tem dLoja[Loja] e a medida [Vendas Zero] (abaixo), com "Mostrar itens sem dados" desligado e segmentador Mês = agosto. Quantas linhas de loja a tabela exibe (sem contar o Total)?',
          context: {
            code: { language: 'dax', source: 'Vendas = SUM ( fVendas[Valor] )\nVendas Zero = [Vendas] + 0' },
          },
          answers: [5],
          explanation:
            'Um visual esconde as linhas em que todas as medidas são BLANK. Com + 0, a medida nunca é BLANK, então as 5 lojas aparecem (duas com 0). É por isso que "trocar branco por zero" pode inflar tabelas e listas de forma inesperada.',
          skills: ['pbi.basic-measures', 'pbi.filter-context'],
          hints: [
            'Pense em qual critério o visual usa para decidir se uma linha da dimensão aparece ou não.',
            'Linhas somem quando todas as medidas do visual retornam BLANK; zero não é BLANK.',
            'Para as 2 lojas sem venda, [Vendas] é BLANK; quanto vale BLANK + 0?',
          ],
          commonErrors: [
            { answer: 3, message: 'Com [Vendas] puro seriam 3 linhas. Somar 0 transforma BLANK em 0, e o visual passa a mostrar também as lojas sem venda.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'fVendas é o acréscimo (append) de dois sistemas: um grava o código da loja com zeros à esquerda, o outro sem. Ambas as colunas são texto. Num visual por dLoja[Loja], quanto aparece para a loja Porto?',
          context: {
            table: {
              caption: 'fVendas',
              columns: ['Origem', 'CodLoja', 'Valor'],
              rows: [['A', '007', 100], ['A', '012', 50], ['B', '12', 70], ['B', '7', 30], ['A', '015', 40]],
            },
            text: 'dLoja: 007 = Centro, 012 = Porto, 015 = Vale.',
          },
          answers: [50],
          explanation:
            'Como texto, "12" é diferente de "012": a venda de 70 do sistema B não encontra a loja e vai para "(Em branco)", junto com "7". Porto mostra só 50, quando o valor real é 120. A correção é padronizar a chave antes do acréscimo (por exemplo, Text.PadStart para 3 dígitos).',
          skills: ['pbi.keys', 'pbi.pq-merge-append', 'pbi.pq-clean'],
          hints: [
            'Compare o texto exato do código de cada linha da fato com o texto dos códigos da dimensão.',
            'Para uma coluna de texto, "12" e "012" são valores diferentes; o relacionamento não converte nada.',
            'Some apenas as linhas da fato cujo código é exatamente igual ao código da loja Porto em dLoja.',
          ],
          commonErrors: [
            { answer: 120, message: '120 seria o valor correto da loja, mas não é o que o visual mostra: "12" não é igual a "012" em texto, e essa venda cai em branco.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'O painel executivo mostra uma linha "(Em branco)" de R$ 18 mil numa tabela de R$ 2,4 mi por Categoria, causada por produtos novos que ainda não chegaram ao cadastro. A diretoria acha a linha feia. Qual é a melhor conduta?',
          options: [
            'Aplicar um filtro no visual "Categoria não está em branco" para esconder a linha',
            'Trocar a medida por uma que retorna 0 quando a categoria estiver em branco',
            'Tratar no modelo: corrigir o cadastro na origem e, enquanto isso, garantir na dimensão um membro "Não identificado" para as chaves órfãs, com um alerta para quem mantém o cadastro',
            'Mudar o relacionamento para bidirecional, para que os produtos novos encontrem a categoria',
          ],
          correct: 2,
          explanation:
            'Esconder a linha faz o total da tabela deixar de bater com o total da empresa e esconde um problema de dados. O certo é dar nome ao problema (membro "Não identificado"), monitorar e corrigir a origem.',
          skills: ['pbi.keys', 'pbi.unexpected-totals'],
          hints: [
            'Pense no que acontece com o total da tabela e com a confiança da diretoria se a linha simplesmente sumir.',
            'O problema nasce no cadastro de produtos; a solução precisa tornar o problema visível e rastreável, não invisível.',
            'Procure a opção que trata a chave órfã no modelo e ataca a causa na origem.',
          ],
          commonErrors: [
            { option: 0, message: 'O filtro esconde R$ 18 mil: o total da tabela deixa de bater com o total da empresa e o erro de cadastro continua sem dono.' },
          ],
        },
      ],
    },
    // -----------------------------------------------------------------------
    // M3. Erro pouco evidente: duplicação e filtros que não chegam
    // -----------------------------------------------------------------------
    {
      title: 'O Filtro que Não Chega',
      briefing:
        'No distrito dos cabos, alguns telões contam tudo duas vezes e outros ignoram os segmentadores. Os números parecem plausíveis, e é exatamente isso que os torna perigosos.',
      difficulty: 'hard',
      exercises: [
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'Para trazer o preço de lista, alguém mesclou fVendas com tPreco (por ID_Produto) no Power Query e expandiu a coluna Preco. Depois disso, qual é a soma de Qtd na tabela fVendas carregada?',
          context: {
            table: {
              caption: 'fVendas (antes da mesclagem)',
              columns: ['Pedido', 'ID_Produto', 'Qtd'],
              rows: [[1, 'P1', 10], [2, 'P2', 5], [3, 'P1', 3]],
            },
            text: 'tPreco: (P1, 2024, 8), (P1, 2025, 9), (P2, 2025, 20) nas colunas ID_Produto, Ano, Preco.',
          },
          answers: [31],
          explanation:
            'tPreco tem duas linhas para P1 (histórico de preços). A mesclagem com expansão gera uma linha para cada par encontrado: os pedidos 1 e 3 viram duas linhas cada. Qtd = 10×2 + 5 + 3×2 = 31, contra 18 reais. Antes de mesclar, garanta que a tabela da direita tem uma linha por chave (ou filtre o preço vigente).',
          skills: ['pbi.pq-merge-append', 'pbi.grain'],
          hints: [
            'Conte quantas linhas de tPreco existem para cada produto.',
            'Ao expandir uma mesclagem, cada linha da esquerda é repetida uma vez para cada linha correspondente da direita.',
            'Os pedidos de P1 aparecem duas vezes depois da expansão; refaça a soma com essa repetição.',
          ],
          commonErrors: [
            { answer: 18, message: '18 é a quantidade real, mas não a carregada: P1 tem dois preços em tPreco e cada pedido de P1 foi duplicado pela expansão.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'Modelo: dCliente 1:* fVendas *:1 dProduto, os dois relacionamentos com filtro único. Uma tabela por dCliente[Segmento] mostra [Qtd Clientes] e há um segmentador dProduto[Categoria] = "Bebidas". Qual valor aparece na linha Varejo?',
          context: {
            table: {
              caption: 'fVendas',
              columns: ['Pedido', 'ID_Cliente', 'Categoria do produto'],
              rows: [[1, 'C1', 'Bebidas'], [2, 'C3', 'Bebidas'], [3, 'C2', 'Lanches']],
            },
            text: 'dCliente: C1 = Varejo, C2 = Varejo, C3 = Atacado, C4 = Varejo.',
            code: { language: 'dax', source: 'Qtd Clientes = COUNTROWS ( dCliente )' },
          },
          answers: [3],
          explanation:
            'O filtro de dProduto chega a fVendas, mas não volta de fVendas para dCliente (filtro único, da dimensão para a fato). COUNTROWS(dCliente) só vê o filtro de Segmento: Varejo tem C1, C2 e C4 = 3, embora só C1 tenha comprado bebidas.',
          skills: ['pbi.filter-direction', 'pbi.filter-context'],
          hints: [
            'Desenhe o caminho do filtro: de dProduto para fVendas, e depois? Ele consegue subir para dCliente?',
            'Com filtro único, o filtro desce da dimensão para a fato, nunca da fato para outra dimensão.',
            'A medida conta linhas de dCliente; quais filtros realmente atingem dCliente na linha Varejo?',
          ],
          commonErrors: [
            { answer: 1, message: '1 é o que o usuário esperava (só C1 comprou bebidas), mas o filtro de produto não alcança dCliente: a medida conta todos os clientes do Varejo.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'No caso anterior, o comercial quer saber quantos clientes de cada segmento compraram a categoria do segmentador. O modelo é usado por outros 12 relatórios. Qual solução é a mais adequada?',
          options: [
            'Mudar o relacionamento dCliente-fVendas para bidirecional no modelo',
            'Contar os clientes pela fato: DISTINCTCOUNT ( fVendas[ID_Cliente] ), que já recebe os filtros de produto e de segmento',
            'Trocar o segmentador por um de dCliente[Segmento]',
            'Usar CALCULATE ( COUNTROWS ( dCliente ), ALL ( dProduto ) )',
          ],
          correct: 1,
          explanation:
            'A pergunta é "clientes que compraram", e a fato é filtrada tanto por dProduto quanto por dCliente. Contar os IDs distintos na fato responde sem alterar o modelo. Tornar o relacionamento bidirecional mudaria o comportamento dos outros 12 relatórios e pode criar ambiguidade; ALL(dProduto) removeria justamente o filtro que importa.',
          skills: ['pbi.filter-direction', 'pbi.basic-measures'],
          hints: [
            'Releia a pergunta de negócio: ela é sobre clientes cadastrados ou sobre clientes que compraram?',
            'Existe uma tabela que recebe ao mesmo tempo o filtro de produto e o de segmento; a contagem pode ser feita nela.',
            'Prefira a solução que resolve dentro de uma medida e não altera o comportamento do modelo compartilhado.',
          ],
          commonErrors: [
            { option: 0, message: 'Funciona neste visual, mas altera a propagação de filtros para os 12 relatórios que usam o modelo e pode gerar caminhos ambíguos. Resolva na medida.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'fVendas tem DataPedido (relacionamento ativo com dCalendario) e DataEntrega (relacionamento inativo). Alguém criou [Vendas Entregues] para um gráfico "vendas por mês de entrega". Qual valor a medida mostra na coluna de março?',
          context: {
            table: {
              caption: 'fVendas',
              columns: ['Pedido', 'DataPedido', 'DataEntrega', 'Valor'],
              rows: [
                [1, '2025-02-25', '2025-03-02', 100],
                [2, '2025-03-05', '2025-03-08', 50],
                [3, '2025-03-28', '2025-04-03', 80],
                [4, '2025-03-30', null, 40],
              ],
            },
            code: { language: 'dax', source: 'Vendas Entregues =\nCALCULATE ( [Vendas], fVendas[DataEntrega] <> BLANK () )' },
          },
          answers: [130],
          explanation:
            'O filtro sobre DataEntrega só descarta pedidos não entregues; o eixo de março continua filtrando pelo relacionamento ativo (DataPedido). Em março por pedido: 50 + 80 + 40, menos o pedido 4 sem entrega = 130. Por mês de entrega, o certo seria 100 + 50 = 150, com CALCULATE([Vendas], USERELATIONSHIP(fVendas[DataEntrega], dCalendario[Data])).',
          skills: ['pbi.inactive-relationship', 'pbi.calculate'],
          hints: [
            'Descubra qual relacionamento o eixo do gráfico está usando para decidir o que é "março".',
            'A condição sobre DataEntrega não troca o relacionamento ativo; ela só filtra linhas com entrega preenchida.',
            'Pegue os pedidos feitos em março e retire os que não têm data de entrega.',
          ],
          commonErrors: [
            { answer: 150, message: '150 seria o valor por mês de entrega, que é o que se queria. A medida, porém, continua usando DataPedido; para trocar o relacionamento é preciso USERELATIONSHIP.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'Numa tabela por dProduto[Produto], a medida [Meta] mostra o mesmo valor (a meta total da empresa) em todas as linhas, enquanto [Vendas] varia normalmente. fMetas tem uma linha por Mês e Categoria e está ligada apenas a dCalendario. Qual é o diagnóstico e a melhor correção?',
          options: [
            'A medida [Meta] usa SUM; trocar por SUMX resolve',
            'É o comportamento de ALL dentro da medida; basta removê-lo',
            'Nenhum filtro de dProduto chega a fMetas. Criar uma dimensão de Categoria compartilhada pelas duas fatos e mostrar a meta só no nível de categoria (ou acima), que é o grão da meta',
            'Relacionar fMetas diretamente com fVendas por Categoria, em muitos-para-muitos bidirecional',
          ],
          correct: 2,
          explanation:
            'Uma medida de uma tabela que não é alcançada pelo filtro mostra o total em todas as linhas. A meta tem grão de categoria: ela pode ser comparada por uma dimensão comum (dCategoria filtrando dProduto e fMetas), mas não por produto, que é um nível que a meta não tem.',
          skills: ['pbi.grain', 'pbi.star-schema', 'pbi.filter-context'],
          hints: [
            'Valor repetido em todas as linhas costuma significar que o filtro daquela coluna nunca chega à tabela da medida.',
            'Verifique por quais caminhos fMetas pode ser filtrada e em qual nível de detalhe a meta foi definida.',
            'A correção precisa de uma dimensão comum às duas fatos e respeitar o grão mais alto que ambas suportam.',
          ],
          commonErrors: [
            { option: 3, message: 'Ligar duas fatos diretamente, em muitos-para-muitos bidirecional, cria filtros imprevisíveis. Fatos se comparam por dimensões compartilhadas.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'O cadastro de promoções veio com o código A repetido para dois nomes, então o relacionamento dPromocao-fVendas ficou muitos-para-muitos (filtro de dPromocao para fVendas). As linhas de uma tabela por dPromocao[Nome] somam 370. Qual valor aparece na linha de Total?',
          context: {
            table: {
              caption: 'fVendas',
              columns: ['Pedido', 'CodPromo', 'Valor'],
              rows: [[1, 'A', 100], [2, 'A', 50], [3, 'B', 70]],
            },
            text: 'dPromocao: (A, Verão), (A, Verão Extra), (B, Inverno). Linhas do visual: Verão 150, Verão Extra 150, Inverno 70.',
          },
          answers: [220],
          explanation:
            'Cada linha do visual filtra as vendas cujo código pertence àquele nome: os pedidos 1 e 2 aparecem em Verão e em Verão Extra. O Total, sem filtro de promoção, soma cada venda uma vez: 100 + 50 + 70 = 220. Linhas que somam mais que o total são o sintoma de chave duplicada na dimensão.',
          skills: ['pbi.cardinality', 'pbi.keys', 'pbi.unexpected-totals'],
          hints: [
            'O Total não é a soma das linhas: ele avalia a medida sem nenhum filtro de promoção.',
            'Com a chave repetida, a mesma venda pertence a dois nomes; mas, sem filtro, cada linha da fato conta uma vez.',
            'Some o Valor de todas as linhas de fVendas.',
          ],
          commonErrors: [
            { answer: 370, message: '370 é a soma das linhas, que conta os pedidos 1 e 2 duas vezes. O Total recalcula sem filtro e cada venda entra uma vez.' },
          ],
        },
      ],
    },
    // -----------------------------------------------------------------------
    // M4. Decisão técnica sob restrições
    // -----------------------------------------------------------------------
    {
      title: 'A Escolha do Detetive',
      briefing:
        'Encontrar a causa é metade do caso. Agora cada correção tem uma restrição: o modelo é compartilhado, o negócio definiu a regra de um jeito específico, o tempo de resposta importa. Escolha a saída que resolve sem criar um novo crime.',
      difficulty: 'hard',
      exercises: [
        {
          kind: 'choice',
          prompt:
            'A diretoria definiu o KPI "ticket médio das lojas" como a média simples dos tickets de cada loja, para que lojas pequenas pesem o mesmo que as grandes. A medida atual [Ticket] = DIVIDE([Vendas], [Pedidos]) dá o valor certo em cada loja, mas o Total pondera pelos pedidos. Qual medida atende a definição no Total?',
          options: [
            'Ticket Lojas = DIVIDE ( SUM ( fVendas[Valor] ), COUNTROWS ( fVendas ) )',
            'Ticket Lojas = AVERAGE ( fVendas[Valor] )',
            'Ticket Lojas = SUMX ( VALUES ( dLoja[Loja] ), [Ticket] )',
            'Ticket Lojas = AVERAGEX ( VALUES ( dLoja[Loja] ), [Ticket] )',
          ],
          correct: 3,
          explanation:
            'AVERAGEX sobre as lojas avalia o ticket de cada loja (transição de contexto) e tira a média simples dos resultados, que é exatamente a definição do negócio. Nas linhas, a lista tem uma loja só e o valor não muda. AVERAGE de Valor é a média por linha da fato; SUMX somaria os tickets.',
          skills: ['pbi.iterators', 'pbi.unexpected-totals', 'pbi.requirements'],
          hints: [
            'A definição do negócio diz o que entra na média: um valor por loja, todos com o mesmo peso.',
            'Um iterador sobre a lista de lojas pode calcular o ticket de cada uma antes de agregar.',
            'Entre os iteradores, escolha o que agrega com média, e não com soma.',
          ],
          commonErrors: [
            { option: 1, message: 'AVERAGE(fVendas[Valor]) é a média por linha da fato (por item), não a média dos tickets das lojas.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'fItens tem uma linha por item com Qtd e PrecoUnit. A medida [Preco Medio] = AVERAGE(fItens[PrecoUnit]) está sendo usada no relatório de compras, que precisa do preço médio pago por unidade (itens com mais unidades pesam mais). Qual medida usar?',
          options: [
            'DIVIDE ( SUMX ( fItens, fItens[Qtd] * fItens[PrecoUnit] ), SUM ( fItens[Qtd] ) )',
            'AVERAGEX ( VALUES ( dProduto[Categoria] ), AVERAGE ( fItens[PrecoUnit] ) )',
            'DIVIDE ( SUM ( fItens[PrecoUnit] ), COUNTROWS ( fItens ) )',
            'SUMX ( fItens, fItens[PrecoUnit] ) / DISTINCTCOUNT ( fItens[ID_Produto] )',
          ],
          correct: 0,
          explanation:
            'Preço médio por unidade é o valor total gasto dividido pelo total de unidades: SUMX calcula Qtd × Preço linha a linha, e o resultado é dividido pela soma das quantidades. As outras opções são médias simples (por linha, por categoria ou por produto) que ignoram as quantidades.',
          skills: ['pbi.iterators', 'pbi.divide'],
          hints: [
            'O requisito fala em "por unidade": o peso de cada linha é a sua quantidade.',
            'Média ponderada = soma de (peso × valor) dividida pela soma dos pesos.',
            'Procure a opção que multiplica quantidade por preço em cada linha antes de dividir pelo total de unidades.',
          ],
          commonErrors: [
            { option: 2, message: 'Somar preços e dividir pelo número de linhas é a média simples (igual a AVERAGE). Ela ignora quantas unidades cada linha tem.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'O CRM exporta dCliente com mais de uma linha por ID_Cliente (uma por alteração de endereço). Por isso, o relacionamento com fVendas virou muitos-para-muitos e alguns totais por cidade ficaram estranhos. O relatório só precisa do endereço atual. Qual é a melhor correção?',
          options: [
            'Manter o muitos-para-muitos e mudar a direção para Ambas',
            'No Power Query, manter em dCliente apenas a linha mais recente de cada ID_Cliente, garantindo a chave única, e voltar o relacionamento para um-para-muitos',
            'Remover dCliente e usar só o ID_Cliente da fato nos visuais',
            'Criar uma medida com DISTINCTCOUNT em cada visual para disfarçar a duplicação',
          ],
          correct: 1,
          explanation:
            'A dimensão precisa ter uma linha por chave. Ficando com o registro mais recente de cada cliente, o relacionamento volta a ser 1:*, cada venda pertence a uma cidade só e os totais voltam a bater. Mudar a direção ou disfarçar na medida mantém a causa.',
          skills: ['pbi.cardinality', 'pbi.keys', 'pbi.pq-clean'],
          hints: [
            'Pergunte-se qual tabela deveria ter uma linha por cliente e por que ela deixou de ter.',
            'Uma dimensão saudável tem chave única; o histórico de endereços não é necessário para o requisito.',
            'Escolha a opção que restaura a chave única na dimensão e, com ela, a cardinalidade um-para-muitos.',
          ],
          commonErrors: [
            { option: 0, message: 'A direção do filtro não resolve chave duplicada: uma mesma venda continua pertencendo a mais de uma cidade.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'Numa matriz Loja × Mês, a gerência quer ver 0 nos meses em que uma loja não vendeu, mas não quer que apareçam meses futuros do ano nem linhas de lojas inauguradas depois do período. Qual abordagem atende?',
          context: {
            code: { language: 'dax', source: 'Vendas = SUM ( fVendas[Valor] )\nUltima Data Venda = CALCULATE ( MAX ( fVendas[Data] ), ALL ( fVendas ) )' },
          },
          options: [
            'Vendas 0 = [Vendas] + 0',
            'Vendas 0 = IF ( ISBLANK ( [Vendas] ), 0, [Vendas] )',
            'Ativar "Mostrar itens sem dados" nas linhas e nas colunas',
            'Vendas 0 = IF ( MIN ( dCalendario[Data] ) <= [Ultima Data Venda] && MIN ( dCalendario[Data] ) >= MIN ( dLoja[Inauguracao] ), [Vendas] + 0 )',
          ],
          correct: 3,
          explanation:
            'Trocar BLANK por 0 sem condição (opções com + 0 ou ISBLANK) preenche todas as combinações, inclusive meses futuros e meses anteriores à inauguração. A medida condicional devolve 0 apenas dentro do intervalo válido e BLANK fora dele, e o visual continua escondendo o que não faz sentido.',
          skills: ['pbi.basic-measures', 'pbi.filter-context'],
          hints: [
            'Pense em quais combinações Loja × Mês o 0 faz sentido e em quais ele seria ruído.',
            'Retornar 0 sempre faz o visual mostrar tudo; retornar BLANK fora do intervalo válido faz o visual esconder.',
            'Procure a medida que só soma 0 quando o mês está entre a inauguração da loja e a última data com dados.',
          ],
          commonErrors: [
            { option: 0, message: '+ 0 em todas as células faz aparecerem os meses futuros e os meses anteriores à inauguração, todos com 0.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'O modelo tem fVendas[Data] (2023 a 2025) e dCliente[Nascimento] (de 1948 a 2006). A calendário atual é CALENDARAUTO() e os gráficos de tendência começam em 1948 com dezenas de anos vazios. Qual definição de calendário resolve, mantendo-a contínua e em anos completos?',
          options: [
            'dCalendario = CALENDAR ( DATE ( YEAR ( MIN ( fVendas[Data] ) ), 1, 1 ), DATE ( YEAR ( MAX ( fVendas[Data] ) ), 12, 31 ) )',
            'dCalendario = CALENDAR ( MIN ( fVendas[Data] ), MAX ( fVendas[Data] ) )',
            'dCalendario = VALUES ( fVendas[Data] )',
            'Manter CALENDARAUTO() e filtrar os gráficos para Ano >= 2023',
          ],
          correct: 0,
          explanation:
            'CALENDARAUTO varre todas as colunas de data do modelo, inclusive datas de nascimento. Basear a calendário só nas datas da fato e expandir até o início e o fim dos anos mantém a tabela contínua e completa. VALUES(fVendas[Data]) cria buracos nos dias sem venda; MIN/MAX puros cortam o ano no meio, o que atrapalha medidas de ano.',
          skills: ['pbi.calendar'],
          hints: [
            'Descubra por que a calendário começa em 1948: de onde CALENDARAUTO tira as datas?',
            'A calendário deve ser contínua (sem buracos) e cobrir anos inteiros das datas de negócio.',
            'Procure a opção que usa só as datas da fato e arredonda o início para 1º de janeiro e o fim para 31 de dezembro.',
          ],
          commonErrors: [
            { option: 1, message: 'MIN e MAX puros geram uma calendário que começa e termina no meio do ano; funções de ano e comparações com o ano anterior ficam incompletas.' },
            { option: 2, message: 'VALUES(fVendas[Data]) só tem os dias com venda: a calendário fica com buracos e as funções de inteligência de tempo deixam de funcionar bem.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'A medida [Bonus] calcula o bônus de um vendedor num mês (a meta é mensal). No relatório anual, o Total por vendedor precisa ser a soma dos bônus mensais e o Total geral a soma de todos. A fato tem 30 milhões de linhas. Qual medida é correta e eficiente?',
          context: {
            code: { language: 'dax', source: 'Bonus =\nVAR Excesso = [Vendas] - [Meta]\nRETURN IF ( Excesso > 0, Excesso * 0.1, 0 )' },
          },
          options: [
            'Bonus Total = SUMX ( fVendas, [Bonus] )',
            'Bonus Total = SUMX ( VALUES ( dVendedor[Vendedor] ), [Bonus] )',
            'Bonus Total = SUMX ( CROSSJOIN ( VALUES ( dVendedor[Vendedor] ), VALUES ( dCalendario[AnoMes] ) ), [Bonus] )',
            'Bonus Total = CALCULATE ( [Bonus], ALL ( dCalendario ) )',
          ],
          correct: 2,
          explanation:
            'O bônus existe no grão vendedor × mês, então o iterador precisa percorrer exatamente esse grão. Iterar só vendedores calcularia o excesso anual (compensando meses bons e ruins). Iterar fVendas faz a transição de contexto em 30 milhões de linhas e avalia o bônus de cada venda, não de cada mês: lento e errado.',
          skills: ['pbi.iterators', 'pbi.grain', 'pbi.performance'],
          hints: [
            'Identifique em qual combinação de dimensões a regra do bônus é definida.',
            'O iterador deve percorrer uma tabela com uma linha por combinação desse grão, e não as linhas da fato.',
            'Procure a opção que itera vendedor e mês juntos.',
          ],
          commonErrors: [
            { option: 1, message: 'Iterar só vendedores calcula um excesso anual por vendedor: meses abaixo da meta compensam meses acima, e o bônus fica menor que o devido.' },
          ],
        },
      ],
    },
    // -----------------------------------------------------------------------
    // M5. Interpretar resultados
    // -----------------------------------------------------------------------
    {
      title: 'Leitura de Cena',
      briefing:
        'O número está certo; a leitura dele é que pode estar errada. Na sala de interrogatório, você explica o que cada telão realmente diz antes que alguém tome uma decisão com base nele.',
      difficulty: 'hard',
      exercises: [
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'Com o segmentador dLoja[Regiao] = "Sul", uma tabela por loja mostra [% do Total] e as linhas somam só 40%. Qual valor aparece na linha da loja L1, em %?',
          context: {
            table: {
              caption: 'Vendas por loja (sem filtros)',
              columns: ['Loja', 'Regiao', 'Vendas'],
              rows: [['L1', 'Sul', 300], ['L2', 'Sul', 100], ['L3', 'Norte', 400], ['L4', 'Norte', 200]],
            },
            code: { language: 'dax', source: '% do Total = DIVIDE ( [Vendas], CALCULATE ( [Vendas], ALL ( dLoja ) ) )' },
          },
          answers: [30],
          explanation:
            'ALL(dLoja) remove todos os filtros de dLoja, inclusive o do segmentador de Região. O denominador é a empresa inteira (1000), não o Sul (400). L1 = 300 / 1000 = 30%. Por isso as linhas do Sul somam 40%, a participação do Sul na empresa.',
          skills: ['pbi.all-removefilters', 'pbi.interpretation'],
          hints: [
            'O segmentador filtra uma coluna de dLoja. Verifique o que o ALL faz com esse filtro no denominador.',
            'ALL aplicado à tabela inteira remove o filtro de todas as colunas dela, inclusive Regiao.',
            'Divida as vendas de L1 pelas vendas de todas as lojas, de todas as regiões.',
          ],
          commonErrors: [
            { answer: 75, message: '75% seria a participação de L1 dentro do Sul. Mas ALL(dLoja) remove também o filtro de Região: o denominador é a empresa toda.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'Na mesma página do [% do Total], há também um segmentador de Loja. O gerente quer que as linhas visíveis sempre somem 100%, considerando o que estiver selecionado nos dois segmentadores (Região e Loja). Qual denominador atende?',
          options: [
            'CALCULATE ( [Vendas], ALL ( dLoja[Loja] ) )',
            'CALCULATE ( [Vendas], REMOVEFILTERS ( dLoja ) )',
            'CALCULATE ( [Vendas], ALLSELECTED ( dLoja ) )',
            'CALCULATE ( [Vendas], ALL ( fVendas ) )',
          ],
          correct: 2,
          explanation:
            'ALLSELECTED remove o filtro que vem das linhas do visual, mas mantém o que foi selecionado nos segmentadores. ALL(dLoja[Loja]) parece funcionar só com o segmentador de Região: ele também apagaria a seleção do segmentador de Loja, e as linhas deixariam de somar 100%.',
          skills: ['pbi.allselected', 'pbi.all-removefilters'],
          hints: [
            'O denominador deve ignorar a loja de cada linha, mas respeitar as escolhas feitas pelo usuário nos segmentadores.',
            'Existe uma função que remove o filtro das linhas do visual e preserva o que vem de fora do visual.',
            'Teste mentalmente cada opção com o usuário escolhendo só L1 e L2 no segmentador de Loja.',
          ],
          commonErrors: [
            { option: 0, message: 'ALL(dLoja[Loja]) mantém o filtro de Região, mas apaga a seleção do segmentador de Loja: o denominador incluiria lojas não selecionadas.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'Hoje é 13/10/2026. O cartão "Vendas Out vs Out LY" mostra -56%, e a diretoria já fala em crise. Calcule a variação justa, comparando o mesmo número de dias, em %.',
          context: {
            table: {
              caption: 'Dados disponíveis',
              columns: ['Período', 'Vendas'],
              rows: [
                ['01/10/2026 a 13/10/2026', 13640],
                ['Outubro/2025 inteiro', 31000],
                ['01/10/2025 a 13/10/2025', 12400],
              ],
            },
          },
          answers: [10],
          explanation:
            'O cartão compara 13 dias com o mês inteiro do ano anterior: 13640 / 31000 - 1 = -56%. A comparação justa usa os mesmos 13 dias: 13640 / 12400 - 1 = 0,10, ou seja, +10%. Medidas de período anterior precisam ser limitadas à última data com dados quando o período atual está incompleto.',
          skills: ['pbi.prior-period', 'pbi.interpretation'],
          hints: [
            'Quantos dias do mês atual já aconteceram, e quantos dias o número do ano anterior está cobrindo?',
            'Uma comparação justa usa o mesmo intervalo de dias nos dois anos.',
            'Divida as vendas de 01 a 13/10/2026 pelas vendas de 01 a 13/10/2025 e subtraia 1.',
          ],
          commonErrors: [
            { answer: -56, message: '-56% é o número do cartão, que compara 13 dias com 31. Compare com os mesmos 13 dias do ano anterior.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'A mesma medida [Vendas] mostra R$ 5,2 mi num cartão da página Resumo e R$ 4,8 mi num cartão da página Regiões. Ninguém mudou a medida. Qual é o primeiro passo da investigação?',
          options: [
            'Recriar a medida [Vendas] com SUMX',
            'Abrir o painel de Filtros e comparar os filtros de visual, de página e de relatório das duas páginas, além dos segmentadores e da sincronização entre páginas',
            'Atualizar o conjunto de dados, porque uma das páginas está com cache antigo',
            'Trocar os cartões por tabelas para ver o total',
          ],
          correct: 1,
          explanation:
            'Mesma medida e valores diferentes significam contextos de filtro diferentes. Os suspeitos usuais são um filtro de página ou de visual (às vezes oculto), um segmentador não sincronizado ou uma interação configurada de forma diferente.',
          skills: ['pbi.interactions', 'pbi.filter-context', 'pbi.interpretation'],
          hints: [
            'Se a fórmula é a mesma, o que muda entre os dois cartões é o conjunto de filtros que chega a cada um.',
            'Filtros podem vir de vários níveis: visual, página, relatório e segmentadores (sincronizados ou não).',
            'Escolha a ação que compara o contexto de filtro das duas páginas, em vez de mexer na medida.',
          ],
          commonErrors: [
            { option: 2, message: 'As duas páginas leem o mesmo modelo, com os mesmos dados. Diferença entre páginas aponta para filtros, não para atualização.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'O cartão [Media Diaria] da semana mostra um valor maior do que o gerente calculou à mão (vendas da semana ÷ 7 dias). Qual valor o cartão mostra?',
          context: {
            table: {
              caption: 'Vendas por dia da semana',
              columns: ['Dia', 'Vendas'],
              rows: [['Seg', 800], ['Ter', 600], ['Qua', null], ['Qui', 900], ['Sex', 500], ['Sab', 700], ['Dom', null]],
            },
            code: { language: 'dax', source: 'Media Diaria = AVERAGEX ( VALUES ( dCalendario[Data] ), [Vendas] )' },
          },
          answers: [700],
          explanation:
            'AVERAGEX percorre os 7 dias, mas ignora os resultados BLANK (quarta e domingo sem vendas). A média é 3500 / 5 = 700, e não 3500 / 7 = 500. Se o negócio quer média por dia de calendário, use [Vendas] + 0 dentro do AVERAGEX ou DIVIDE([Vendas], COUNTROWS(dCalendario)).',
          skills: ['pbi.iterators', 'pbi.interpretation'],
          hints: [
            'Repare nos dias sem venda: o que [Vendas] devolve para eles?',
            'Funções de média do DAX ignoram valores BLANK, mas contam zeros.',
            'Some as vendas da semana e divida pelo número de dias em que houve venda.',
          ],
          commonErrors: [
            { answer: 500, message: '500 é o cálculo do gerente (÷ 7). AVERAGEX ignora os dias em que [Vendas] é BLANK, então divide por 5.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'Uma tabela de Vendas por Produto tem um filtro de visual "Top 3 por Vendas". O Total da tabela é R$ 6.000, enquanto o cartão de Vendas da mesma página mostra R$ 9.000. O que isso indica?',
          options: [
            'O Total da tabela está errado porque a soma dos 3 produtos deveria ser 9.000',
            'O cartão está somando produtos duplicados',
            'Os dois estão certos: o filtro Top N do visual também restringe a linha de Total, que soma só os 3 produtos; os outros produtos respondem por R$ 3.000',
            'O filtro Top N só funciona com gráficos de barras',
          ],
          correct: 2,
          explanation:
            'Filtros de visual valem para o visual inteiro, inclusive para o Total. O cartão não tem esse filtro e mostra a empresa toda. Se a leitura pedir "Top 3 versus total", a tabela precisa de uma medida de % sobre o total geral ou de uma linha "Outros".',
          skills: ['pbi.interpretation', 'pbi.filter-context', 'pbi.unexpected-totals'],
          hints: [
            'Cada visual tem o seu próprio contexto de filtro. Compare os filtros aplicados à tabela e ao cartão.',
            'Um filtro de visual afeta todas as células daquele visual, inclusive a linha de Total.',
            'A diferença entre os dois números corresponde aos produtos que ficaram fora do Top 3.',
          ],
          commonErrors: [
            { option: 0, message: 'O Total está certo para o que a tabela mostra: o filtro Top 3 também se aplica à linha de Total.' },
          ],
        },
      ],
    },
    // -----------------------------------------------------------------------
    // M6. Armadilhas
    // -----------------------------------------------------------------------
    {
      title: 'Armadilhas de Neon',
      briefing:
        'Os becos da delegacia estão cheios de armadilhas: comparações que tratam vazio como zero, campos que se somam sozinhos, filtros que sobrescrevem filtros. Todas parecem inofensivas até o número chegar à diretoria.',
      difficulty: 'hard',
      exercises: [
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'A medida [Pedidos Sem Desconto] retornou um número maior do que a analista contou na tabela olhando os zeros. Qual valor a medida retorna?',
          context: {
            table: {
              caption: 'fPedidos',
              columns: ['Pedido', 'Desconto'],
              rows: [[1, 0], [2, 5], [3, null], [4, 0], [5, null], [6, 10]],
            },
            code: { language: 'dax', source: 'Pedidos Sem Desconto =\nCALCULATE ( COUNTROWS ( fPedidos ), fPedidos[Desconto] = 0 )' },
          },
          answers: [4],
          explanation:
            'No DAX, BLANK() = 0 é verdadeiro: na comparação com =, o vazio é tratado como zero. Os pedidos 1 e 4 (0) e 3 e 5 (vazios) passam no filtro: 4 pedidos. Se vazio significa "desconto não informado", use o operador estrito == 0, que separa BLANK de zero, e trate os vazios à parte.',
          skills: ['pbi.calculate', 'pbi.filter-function'],
          hints: [
            'Olhe para as linhas com Desconto vazio e pergunte como o DAX as compara com 0.',
            'O operador = do DAX converte BLANK para zero numa comparação numérica; existe um operador estrito que não faz isso.',
            'Conte os pedidos com desconto 0 e some os pedidos com desconto vazio.',
          ],
          commonErrors: [
            { answer: 2, message: '2 seria o resultado com o operador estrito ==. Com =, BLANK é igual a 0 e os dois pedidos sem desconto informado também entram.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'O modelo tem fVendas[Data] de 10/02/2023 a 30/11/2025 e dCliente[Nascimento] de 03/07/1948 a 19/05/2006. A calendário é CALENDARAUTO() (fim de ano fiscal padrão, em dezembro). Quantos anos completos ela cobre?',
          answers: [78],
          explanation:
            'CALENDARAUTO considera todas as colunas de data do modelo (exceto colunas e tabelas calculadas) e arredonda para anos completos: de 01/01/1948 a 31/12/2025. São 2025 - 1948 + 1 = 78 anos, quando o negócio só precisa de 3.',
          skills: ['pbi.calendar'],
          hints: [
            'CALENDARAUTO não olha só para a tabela de vendas: ela varre o modelo inteiro.',
            'O intervalo começa em 1º de janeiro do ano da menor data e termina em 31 de dezembro do ano da maior data encontrada.',
            'Identifique a menor e a maior data entre as duas colunas e conte os anos incluindo as duas pontas.',
          ],
          commonErrors: [
            { answer: 3, message: '3 anos é o que o negócio precisa (2023 a 2025), mas CALENDARAUTO também considera as datas de nascimento de dCliente.' },
            { answer: 77, message: 'Faltou contar um ano: de 1948 a 2025 inclusive são 2025 - 1948 + 1 = 78 anos.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'Numa tabela por dLoja[Regiao], a coluna [Vendas Sul] mostra o mesmo número na linha Norte e na linha Sul. Qual é esse número?',
          context: {
            table: {
              caption: '[Vendas] por Regiao',
              columns: ['Regiao', 'Vendas'],
              rows: [['Norte', 600], ['Sul', 400]],
            },
            code: { language: 'dax', source: 'Vendas Sul = CALCULATE ( [Vendas], dLoja[Regiao] = "Sul" )' },
          },
          answers: [400],
          explanation:
            'O filtro booleano do CALCULATE substitui o filtro existente na mesma coluna. Na linha Norte, o filtro Regiao = "Norte" é trocado por Regiao = "Sul", e a medida mostra 400. Para respeitar a linha (e mostrar vazio no Norte), use KEEPFILTERS(dLoja[Regiao] = "Sul").',
          skills: ['pbi.calculate', 'pbi.filter-function'],
          hints: [
            'A linha do visual e a medida filtram a mesma coluna. Qual dos dois filtros vence dentro do CALCULATE?',
            'Um filtro de coluna dentro do CALCULATE sobrescreve o filtro que vem do visual naquela coluna.',
            'Em todas as linhas, a medida acaba avaliando as vendas da região escolhida dentro da fórmula.',
          ],
          commonErrors: [
            { answer: 0, message: 'O CALCULATE não cruza os dois filtros: ele substitui o filtro da linha. Para cruzar (e obter vazio no Norte), seria preciso KEEPFILTERS.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'fVendas tem uma coluna numérica Ano. Um estagiário arrastou fVendas[Ano] para um cartão, com o filtro Ano = 2025, esperando ver "2025". Há 3 linhas de 2025 na fato. O que o cartão mostra?',
          answers: [6075],
          explanation:
            'Colunas numéricas viram medidas implícitas com resumo padrão Soma: 2025 × 3 linhas = 6075. Códigos, anos e IDs numéricos devem ter o resumo configurado como "Não resumir"; para mostrar o ano selecionado num cartão, use uma medida como SELECTEDVALUE(dCalendario[Ano]).',
          skills: ['pbi.basic-measures', 'pbi.column-vs-measure'],
          hints: [
            'Quando uma coluna numérica vai para um visual sem medida, o Power BI aplica uma agregação automática.',
            'A agregação padrão de colunas numéricas é Soma, inclusive para colunas que representam anos ou códigos.',
            'Multiplique o ano pelo número de linhas filtradas.',
          ],
          commonErrors: [
            { answer: 2025, message: 'Um cartão não mostra o valor da coluna, e sim uma agregação. Com resumo padrão Soma, as 3 linhas de 2025 viram 6075.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'O relatório tem um segmentador na coluna fVendas[Data] (da fato), com 2025 selecionado. A medida [Vendas LY] mostra vazio, embora 2024 tenha R$ 800 de vendas e 2025 tenha R$ 1.000. O que [Vendas LY] mostra e por quê?',
          context: {
            code: { language: 'dax', source: 'Vendas LY = CALCULATE ( [Vendas], SAMEPERIODLASTYEAR ( dCalendario[Data] ) )' },
          },
          options: [
            'Mostra 800, porque SAMEPERIODLASTYEAR desloca o segmentador para 2024',
            'Mostra 1.800, porque o deslocamento soma os dois anos',
            'Mostra vazio: o segmentador filtra a fato e não dCalendario; a medida desloca a calendário inteira (sem filtro), e o filtro de 2025 na fato continua valendo, então nenhuma venda está ao mesmo tempo em 2025 e no período deslocado',
            'Mostra 1.000, porque o segmentador da fato tem prioridade sobre o CALCULATE',
          ],
          correct: 2,
          explanation:
            'Funções de inteligência de tempo trabalham sobre o filtro da calendário. Com o segmentador na coluna da fato, dCalendario não está filtrada e o filtro de 2025 continua sobre fVendas. A interseção do período deslocado com 2025 é vazia. Segmentadores de data devem vir de dCalendario.',
          skills: ['pbi.prior-period', 'pbi.calendar', 'pbi.filter-context'],
          hints: [
            'Repare de qual tabela vem a coluna do segmentador e qual tabela a medida desloca.',
            'SAMEPERIODLASTYEAR só desloca o que está filtrado em dCalendario; o filtro feito diretamente na fato não é deslocado.',
            'Combine os dois filtros que sobram dentro do CALCULATE e veja se alguma venda satisfaz os dois.',
          ],
          commonErrors: [
            { option: 0, message: 'SAMEPERIODLASTYEAR só desloca filtros de dCalendario. O filtro de 2025 está na fato e continua valendo, o que zera a interseção.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'Uma tabela mostra três canais com [% Participacao] formatada sem casas decimais: 33%, 33% e 33%, e o Total 100%. Um diretor pergunta onde foi parar 1%. Os valores exatos são 1/3 para cada canal. O que responder?',
          options: [
            'Há um canal oculto com 1% das vendas',
            'A medida está errada e deveria usar SUMX',
            'É arredondamento de exibição: cada canal vale 33,33%, o total exato é 100%; com uma casa decimal a tabela mostraria 33,3% e a diferença fica explicada',
            'O total deveria ser 99% e está arredondado para cima por erro',
          ],
          correct: 2,
          explanation:
            'A formatação arredonda cada célula de forma independente. Os valores continuam exatos no modelo: 3 × 33,33% = 100%. Ao comunicar percentuais, escolha casas decimais que não criem diferenças visíveis ou explique o arredondamento.',
          skills: ['pbi.formatting', 'pbi.interpretation'],
          hints: [
            'Pense no que o formato "sem casas decimais" faz com um valor como 33,333...%.',
            'Cada célula é arredondada separadamente; o Total é calculado com os valores exatos e só depois arredondado.',
            'Compare o valor exato de cada canal com o que aparece na tela.',
          ],
          commonErrors: [
            { option: 3, message: 'O Total não está errado: 1/3 + 1/3 + 1/3 = 100%. O que está arredondado são as células dos canais.' },
          ],
        },
      ],
    },
    // -----------------------------------------------------------------------
    // M7. Desafio final
    // -----------------------------------------------------------------------
    {
      title: 'O Caso do Painel Inflado',
      briefing:
        'A rede Lanterna Azul trouxe um painel inteiro para a delegacia: vendas que não aparecem por ano, produtos sem categoria, um ticket médio contestado e uma queda de 81% que assustou o conselho. Use tudo o que você investigou para fechar o caso.',
      difficulty: 'hard',
      exercises: [
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'Caso Lanterna Azul. Num gráfico de Vendas por dCalendario[Ano], sem segmentadores, quanto aparece em "(Em branco)"?',
          context: {
            table: {
              caption: 'fVendas (Vendas = SUM(fVendas[Valor]))',
              columns: ['Pedido', 'Data', 'ID_Produto', 'Loja', 'Valor'],
              rows: [
                [1, '2025-01-05', 'P1', 'Lume', 100],
                [2, '2025-01-20', 'P2', 'Lume', 60],
                [3, '2025-02-03', 'P1', 'Farol', 80],
                [4, '2025-02-14', 'P3', 'Farol', 50],
                [5, '2025-02-28', 'P4', 'Lume', 40],
                [6, '2025-03-10', 'P2', 'Vela', 70],
                [7, '2026-01-02', 'P1', 'Farol', 30],
              ],
            },
            text: 'dProduto: P1 = Bebidas, P2 = Lanches, P3 = Lanches. dCalendario = CALENDAR(DATE(2025,1,1), DATE(2025,12,31)). Os dados foram atualizados em 02/01/2026.',
          },
          answers: [30],
          explanation:
            'A calendário termina em 31/12/2025; o pedido 7, de 02/01/2026, não encontra data e cai em branco: 30. O ano de 2025 mostra 400.',
          skills: ['pbi.calendar', 'pbi.keys'],
          hints: [
            'Compare as datas de cada pedido com o intervalo coberto pela calendário.',
            'Uma data da fato que não existe na dimensão vai para o membro em branco do eixo.',
            'Some os pedidos com data posterior ao último dia da calendário.',
          ],
          commonErrors: [
            { answer: 40, message: '40 é o pedido do produto P4, que fica em branco num visual por categoria, não por ano. Aqui a chave relevante é a data.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'Caso Lanterna Azul. Uma tabela por dProduto[Categoria] com o segmentador dCalendario[Ano] = 2025 mostra [% Categoria]. Qual valor aparece na linha Lanches, em %?',
          context: {
            table: {
              caption: 'fVendas',
              columns: ['Pedido', 'Data', 'ID_Produto', 'Valor'],
              rows: [
                [1, '2025-01-05', 'P1', 100],
                [2, '2025-01-20', 'P2', 60],
                [3, '2025-02-03', 'P1', 80],
                [4, '2025-02-14', 'P3', 50],
                [5, '2025-02-28', 'P4', 40],
                [6, '2025-03-10', 'P2', 70],
                [7, '2026-01-02', 'P1', 30],
              ],
            },
            text: 'dProduto: P1 = Bebidas, P2 = Lanches, P3 = Lanches (P4 não existe no cadastro). dCalendario cobre só 2025.',
            code: { language: 'dax', source: '% Categoria = DIVIDE ( [Vendas], CALCULATE ( [Vendas], ALL ( dProduto ) ) )' },
          },
          answers: [45],
          explanation:
            'Com Ano = 2025, ficam os pedidos 1 a 6 (400). ALL(dProduto) remove o filtro de categoria, então o denominador inclui também o pedido 5, de P4, que está em "(Em branco)": 400. Lanches = 60 + 50 + 70 = 180. 180 / 400 = 45%. A linha em branco também ocupa parte do total.',
          skills: ['pbi.all-removefilters', 'pbi.keys', 'pbi.unexpected-totals'],
          hints: [
            'Primeiro aplique o segmentador de ano; depois pense no que o ALL tira do denominador.',
            'Sem filtro em dProduto, entram no denominador todas as linhas da fato do ano, inclusive as que não têm produto cadastrado.',
            'Some os Lanches de 2025 e divida pelas vendas totais de 2025.',
          ],
          commonErrors: [
            { answer: 50, message: '50% considera só as categorias conhecidas (180 / 360). O denominador com ALL(dProduto) inclui o pedido de P4 que está em branco.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'Caso Lanterna Azul. Numa tabela por Loja com o segmentador Ano = 2025, as linhas de [Ticket] mostram Lume 66,67, Farol 65 e Vela 70. Qual valor aparece no Total? (2 casas)',
          context: {
            table: {
              caption: 'fVendas, apenas 2025',
              columns: ['Pedido', 'Loja', 'Valor'],
              rows: [[1, 'Lume', 100], [2, 'Lume', 60], [3, 'Farol', 80], [4, 'Farol', 50], [5, 'Lume', 40], [6, 'Vela', 70]],
            },
            code: { language: 'dax', source: 'Ticket = DIVIDE ( [Vendas], DISTINCTCOUNT ( fVendas[Pedido] ) )' },
          },
          answers: [66.67],
          explanation:
            'No Total, vendas de 2025 = 400 e pedidos distintos = 6: 400 / 6 = 66,67. Coincide com a loja Lume (200 / 3), mas não é a média das lojas (67,22) nem a soma (201,67).',
          skills: ['pbi.unexpected-totals', 'pbi.divide'],
          hints: [
            'A linha de Total recalcula a razão com todas as lojas juntas.',
            'Conte os pedidos distintos do ano e some as vendas do ano.',
            'Divida 400 pelo número de pedidos de 2025.',
          ],
          commonErrors: [
            { answer: 67.22, message: '67,22 é a média simples dos tickets das lojas. O Total divide as vendas totais pelos pedidos totais.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'Caso Lanterna Azul. O painel tem duas anomalias: o pedido 7 (02/01/2026) em branco no eixo de ano e o pedido 5 (produto P4) em branco nas categorias. Qual plano corrige as duas causas?',
          options: [
            'Filtrar os dois visuais para esconder os brancos',
            'Mudar os relacionamentos com dCalendario e dProduto para bidirecionais',
            'Gerar a calendário a partir das datas da fato em anos completos (cobrindo 2026) e cadastrar P4 em dProduto na origem, mantendo um membro "Não identificado" para futuros produtos órfãos',
            'Excluir os pedidos 5 e 7 no Power Query, porque são exceções',
          ],
          correct: 2,
          explanation:
            'São duas chaves sem correspondência, com causas diferentes: o intervalo fixo da calendário e o cadastro incompleto de produtos. Esconder ou excluir as linhas apaga R$ 70 de vendas reais; mudar a direção do filtro não cria as chaves que faltam.',
          skills: ['pbi.keys', 'pbi.calendar'],
          hints: [
            'Cada anomalia vem de uma dimensão diferente; trate a causa de cada uma.',
            'Linhas em branco aparecem quando a fato tem uma chave que a dimensão não conhece.',
            'Prefira a opção que completa as dimensões em vez de esconder ou apagar vendas reais.',
          ],
          commonErrors: [
            { option: 3, message: 'Os pedidos 5 e 7 são vendas reais. Excluí-los muda o faturamento; o problema está nas dimensões, não nas vendas.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'Caso Lanterna Azul. Depois de estender a calendário até 31/12/2026, o cartão [YoY %] filtrado em janeiro de 2026 mostra uma queda. Qual valor, em %? (2 casas)',
          context: {
            table: {
              caption: 'fVendas de janeiro',
              columns: ['Pedido', 'Data', 'Valor'],
              rows: [[1, '2025-01-05', 100], [2, '2025-01-20', 60], [7, '2026-01-02', 30]],
            },
            code: { language: 'dax', source: 'Vendas LY = CALCULATE ( [Vendas], SAMEPERIODLASTYEAR ( dCalendario[Data] ) )\nYoY % = DIVIDE ( [Vendas] - [Vendas LY], [Vendas LY] )' },
          },
          answers: [-81.25],
          explanation:
            'Janeiro/2026 = 30; janeiro/2025 inteiro = 100 + 60 = 160. (30 - 160) / 160 = -0,8125 = -81,25%. O cálculo está certo, mas compara 2 dias de 2026 com o mês inteiro de 2025.',
          skills: ['pbi.prior-period', 'pbi.divide'],
          hints: [
            'Identifique quais pedidos caem em janeiro de 2026 e quais caem em janeiro de 2025.',
            'SAMEPERIODLASTYEAR com o mês inteiro selecionado desloca o mês inteiro para o ano anterior.',
            'Calcule (vendas de jan/2026 - vendas de jan/2025) / vendas de jan/2025.',
          ],
          commonErrors: [
            { answer: -18.75, message: 'Você dividiu 30 por 160. O YoY % é a variação: (30 - 160) / 160.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'Caso Lanterna Azul. O conselho quer cortar o orçamento por causa do YoY de -81,25% em janeiro. Os dados foram atualizados em 02/01/2026. Qual é a leitura correta para levar ao conselho?',
          options: [
            'A queda é real e indica que a rede perdeu 81% das vendas',
            'O número é um erro de DAX e deve ser escondido do painel',
            'A comparação é injusta: janeiro/2026 tem só 2 dias de dados contra o mês inteiro de 2025. É preciso comparar com 01 a 02/01/2025 (ou esperar o mês fechar) e sinalizar no painel que o período está incompleto',
            'O correto é comparar janeiro/2026 com dezembro/2025, o mês mais recente',
          ],
          correct: 2,
          explanation:
            'A medida calcula corretamente o que foi pedido, mas o período atual está incompleto. Uma leitura honesta compara intervalos equivalentes (mesmos dias do ano anterior) e deixa claro no painel até que data os dados vão.',
          skills: ['pbi.interpretation', 'pbi.prior-period'],
          hints: [
            'Quantos dias de janeiro de 2026 já estavam disponíveis quando o painel foi atualizado?',
            'Comparações entre períodos só são justas quando cobrem o mesmo intervalo de dias.',
            'Escolha a leitura que explica a distorção e propõe uma comparação equivalente.',
          ],
          commonErrors: [
            { option: 0, message: 'O conselho estaria decidindo com base em 2 dias de dados contra 31. A queda é efeito do período incompleto.' },
          ],
        },
      ],
    },
  ],
  exam: [
    {
      prompt: 'Por que a linha de Total de uma medida como DIVIDE([Vendas], [Pedidos]) não é a soma das linhas?',
      options: [
        'Porque o Power BI arredonda os totais',
        'Porque o Total reavalia a medida num contexto sem o filtro das linhas: divide vendas totais por pedidos totais',
        'Porque o Total sempre mostra a média das linhas',
        'Porque DIVIDE ignora o Total',
      ],
      correct: 1,
      skill: 'Totais de medidas não aditivas',
      explanation: 'Totais em DAX não somam as células: a medida é calculada de novo com menos filtros. Para razões, o resultado é a razão dos totais.',
    },
    {
      prompt: 'Uma tabela por Categoria mostra uma linha "(Em branco)". Qual é a causa mais comum?',
      options: [
        'Linhas da fato com chave nula ou sem correspondência na dimensão',
        'Uma medida que retorna zero',
        'Um segmentador sem seleção',
        'Uma categoria com nome muito longo',
      ],
      correct: 0,
      skill: 'Integridade referencial',
      explanation: 'O Power BI cria um membro em branco na dimensão para as linhas da fato cuja chave não encontra par (ou é nula).',
    },
    {
      prompt: 'Depois de mesclar fVendas com outra tabela no Power Query e expandir uma coluna, o total de vendas aumentou. O que verificar primeiro?',
      options: [
        'Se a medida de vendas usa SUM',
        'Se o relacionamento está bidirecional',
        'Se a tabela da direita tem mais de uma linha por chave, o que multiplica as linhas da fato',
        'Se a tabela calendário está marcada',
      ],
      correct: 2,
      skill: 'Duplicação por mesclagem',
      explanation: 'A expansão gera uma linha para cada correspondência. Chaves repetidas na tabela da direita duplicam as linhas da esquerda.',
    },
    {
      prompt: 'Um segmentador de dProduto não altera uma medida que conta linhas de dCliente. Os relacionamentos são dCliente 1:* fVendas *:1 dProduto, com filtro único. Por quê?',
      options: [
        'Porque a medida tem erro de sintaxe',
        'Porque o filtro de dProduto chega a fVendas mas não sobe de fVendas para dCliente',
        'Porque dProduto não tem chave',
        'Porque segmentadores não filtram medidas',
      ],
      correct: 1,
      skill: 'Direção de filtro',
      explanation: 'Com filtro único, o filtro vai da dimensão para a fato. Para contar clientes que compraram, conte na fato (DISTINCTCOUNT) ou ajuste a direção só na medida.',
    },
    {
      prompt: 'Qual medida mostra as vendas por data de entrega, usando o relacionamento inativo fVendas[DataEntrega] → dCalendario[Data]?',
      options: [
        'CALCULATE ( [Vendas], fVendas[DataEntrega] <> BLANK () )',
        'CALCULATE ( [Vendas], ALL ( fVendas[DataPedido] ) )',
        'CALCULATE ( [Vendas], USERELATIONSHIP ( fVendas[DataEntrega], dCalendario[Data] ) )',
        'SUMX ( fVendas, fVendas[DataEntrega] )',
      ],
      correct: 2,
      skill: 'Relacionamento inativo',
      explanation: 'USERELATIONSHIP ativa o relacionamento inativo dentro do CALCULATE; filtrar a coluna de entrega não troca o relacionamento usado pelo eixo.',
    },
    {
      prompt: 'Em DAX, qual é o resultado de BLANK() = 0?',
      options: ['FALSE', 'Erro', 'BLANK', 'TRUE'],
      correct: 3,
      skill: 'BLANK em comparações',
      explanation: 'Na comparação com =, BLANK é convertido para 0 e o resultado é TRUE. O operador estrito == devolve FALSE.',
    },
    {
      prompt: 'Um cartão mostra a contagem distinta de clientes do trimestre (6), enquanto as colunas mensais somam 9. O que isso significa?',
      options: [
        'Há clientes que compraram em mais de um mês e são contados uma vez no trimestre',
        'O cartão tem um filtro escondido',
        'As colunas mensais estão duplicadas por relacionamento',
        'A medida deveria usar COUNT',
      ],
      correct: 0,
      skill: 'Contagem distinta',
      explanation: 'Contagens distintas não são aditivas: quem comprou em vários meses entra em cada mês, mas uma vez no período inteiro.',
    },
    {
      prompt: 'Uma tabela por produto tem filtro de visual Top 5. A linha de Total dessa tabela:',
      options: [
        'Mostra o total de todos os produtos',
        'Soma apenas os 5 produtos visíveis, porque o filtro de visual também vale para o Total',
        'Fica sempre em branco',
        'Mostra a média dos 5 produtos',
      ],
      correct: 1,
      skill: 'Filtros de visual',
      explanation: 'O filtro de visual define o contexto de todas as células, incluindo o Total.',
    },
    {
      prompt: 'O mês atual tem 10 dias de dados e o YoY mostra -65%. Qual é a melhor leitura antes de alarmar a diretoria?',
      options: [
        'A queda é real',
        'O DAX está errado',
        'Comparar com os mesmos 10 dias do ano anterior, porque o mês atual está incompleto',
        'Comparar com o mês anterior inteiro',
      ],
      correct: 2,
      skill: 'Período incompleto',
      explanation: 'Comparar um período parcial com um completo exagera a queda. Use intervalos equivalentes e informe a data dos dados.',
    },
    {
      prompt: 'Uma medida usa CALCULATE([Vendas], dLoja[Regiao] = "Sul") numa tabela por Regiao. O que aparece na linha Norte?',
      options: [
        'Vazio, porque Norte e Sul se excluem',
        'As vendas do Norte',
        'Zero',
        'As vendas do Sul, porque o filtro do CALCULATE substitui o filtro da linha',
      ],
      correct: 3,
      skill: 'CALCULATE sobrescreve filtros',
      explanation: 'Filtros de coluna no CALCULATE substituem os filtros existentes na mesma coluna. KEEPFILTERS faria a interseção.',
    },
  ],
  boss: {
    id: 'pbi-unexpected-boss',
    kind: 'quiz',
    name: 'A Duplicata',
    epithet: 'A Que Conta Duas Vezes',
    theme: 'Investigação de números inesperados',
    artKey: 'mask:powerbi:2X',
    difficulty: 'hard',
    xpReward: 280,
    coinReward: 110,
    description:
      'Uma máscara espelhada que sorri em dobro. Onde ela passa, cada venda vira duas e cada ticket médio parece um recorde.',
    lore:
      'A Duplicata vive nas mesclagens feitas às pressas. Ela nunca inventa uma venda: só repete as verdadeiras, o suficiente para que ninguém desconfie. Ela cai diante de quem conta as linhas antes e depois de cada etapa.',
    problem: `A rede Farol Neon quer o faturamento de maio por segmento de cliente. Um analista mesclou fVendas com tSegmentoHist (histórico de segmentos do CRM) por ID_Cliente no Power Query, expandiu a coluna Segmento e carregou o resultado como fVendas.

Medidas:
• Vendas = SUM ( fVendas[Valor] )
• Pedidos = DISTINCTCOUNT ( fVendas[Pedido] )
• Ticket = DIVIDE ( [Vendas], [Pedidos] )

O diretor diz que maio foi "o melhor mês da história". Responda às perguntas do caso. Cada resposta certa causa 20 de dano.`,
    context: {
      table: {
        caption: 'fVendas antes da mesclagem (maio/2025)',
        columns: ['Pedido', 'ID_Cliente', 'Valor'],
        rows: [
          [101, 'C1', 200],
          [102, 'C2', 150],
          [103, 'C1', 100],
          [104, 'C3', 250],
          [105, 'C9', 50],
        ],
      },
      code: {
        language: 'text',
        source: `tSegmentoHist
ID_Cliente | Segmento | Vigencia
C1         | Prata    | até 2024
C1         | Ouro     | desde 2025
C2         | Prata    | desde 2023
C3         | Ouro     | desde 2024`,
      },
    },
    objectives: [
      {
        id: 'pbi-unexpected-boss-card',
        label: 'O recorde falso',
        description: 'Valor do cartão de vendas depois da mesclagem.',
        damage: 20,
        mode: 'answer',
        skill: 'Duplicação por mesclagem',
        recoveryStage: 'pbi-unexpected',
        question: 'Depois da mesclagem, qual valor o cartão [Vendas] mostra para maio?',
        answers: [1050],
        format: 'number',
      },
      {
        id: 'pbi-unexpected-boss-ticket',
        label: 'O ticket inflado',
        description: 'Valor do ticket médio depois da mesclagem.',
        damage: 20,
        mode: 'answer',
        skill: 'Totais e contagem distinta',
        recoveryStage: 'pbi-unexpected',
        question: 'Depois da mesclagem, qual valor o cartão [Ticket] mostra?',
        answers: [210],
        format: 'number',
      },
      {
        id: 'pbi-unexpected-boss-silver',
        label: 'A prata dobrada',
        description: 'Valor da linha Prata no visual por segmento.',
        damage: 20,
        mode: 'answer',
        skill: 'Duplicação por mesclagem',
        recoveryStage: 'pbi-unexpected',
        question: 'Num visual de [Vendas] por fVendas[Segmento] (a coluna expandida), quanto aparece na linha Prata?',
        answers: [450],
        format: 'number',
      },
      {
        id: 'pbi-unexpected-boss-cause',
        label: 'A origem do espelho',
        description: 'Diagnosticar a causa e a correção.',
        damage: 20,
        mode: 'choice',
        skill: 'Grão e chaves',
        recoveryStage: 'pbi-unexpected',
        question: 'Qual é a causa dos números inflados e a correção adequada?',
        options: [
          'A medida Vendas deveria usar SUMX; a mesclagem está correta',
          'tSegmentoHist tem mais de uma linha por cliente (C1), e a expansão duplicou os pedidos de C1. Antes de mesclar, filtre o segmento vigente na data da venda (ou o atual), garantindo uma linha por cliente',
          'O relacionamento com dCalendario está bidirecional; basta mudar para filtro único',
          'O cliente C9 não existe no histórico; basta excluir o pedido 105',
        ],
        correct: 1,
      },
      {
        id: 'pbi-unexpected-boss-guard',
        label: 'A guarda permanente',
        description: 'Escolher uma verificação que pegaria o problema cedo.',
        damage: 20,
        mode: 'choice',
        skill: 'Validação de resultados',
        recoveryStage: 'pbi-unexpected',
        question: 'Qual verificação teria detectado a Duplicata antes de o painel chegar ao diretor?',
        options: [
          'Conferir se as cores do visual seguem o manual da marca',
          'Verificar se o relatório abre em menos de 5 segundos',
          'Checar se o cartão de Vendas é maior que o do mês anterior',
          'Comparar o número de linhas e a soma de Valor antes e depois da mesclagem e validar que COUNTROWS(fVendas) = DISTINCTCOUNT(fVendas[Pedido]) quando a fato deve ter uma linha por pedido',
        ],
        correct: 3,
      },
    ],
    hints: [
      { title: 'Conte os espelhos', cost: 10, body: 'Para cada cliente da fato, conte quantas linhas existem em tSegmentoHist. Cada linha encontrada gera uma cópia do pedido.' },
      { title: 'Reescreva a fato', cost: 20, body: 'Monte a fVendas depois da expansão: os pedidos 101 e 103 (cliente C1) aparecem uma vez como Prata e outra como Ouro. O pedido 105 (C9) fica com segmento vazio.' },
      { title: 'Contagem distinta não engana', cost: 30, body: 'DISTINCTCOUNT de Pedido continua contando 5 pedidos, mesmo com 7 linhas. Só a soma de Valor é inflada.' },
      { title: 'Quase lá', cost: 60, body: 'Vendas inflada = 200 × 2 + 150 + 100 × 2 + 250 + 50. A linha Prata recebe a cópia Prata de 101 e 103, mais o pedido de C2.' },
    ],
  },
}

export default stage
