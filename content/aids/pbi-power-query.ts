import type { AidMap } from '../types.ts'

export default {
  'pbi-power-query-m1-e1': {
    skills: ['pbi.pq-types'],
    hints: [
      'O problema não está nos dados, está em como o computador lê ponto e vírgula: em inglês, a vírgula separa milhar e o ponto separa decimal.',
      'O Power Query permite converter o tipo informando a localidade de origem dos dados, em vez da localidade da máquina.',
      'Procure a opção que diz ao Power Query que "1.234,56" foi escrito no padrão brasileiro, sem mexer no texto com substituições.',
    ],
    commonErrors: [
      { option: 0, message: 'Apagar a vírgula junta parte inteira e decimais: "1.234,56" vira "1.23456" e o número sai errado. Informe a localidade na conversão de tipo.' },
    ],
  },
  'pbi-power-query-m1-e2': {
    skills: ['pbi.m-language', 'pbi.pq-clean'],
    hints: [
      'A etapa tem duas condições ligadas por and. Confira cada linha contra as duas.',
      'Com and, a linha só fica se as duas condições forem verdadeiras. E o operador > é estrito: o próprio limite não passa.',
      'Primeiro separe os pedidos "Pago". Depois, desses, fique só com os de Valor acima de 100, com atenção ao que vale exatamente 100.',
    ],
    commonErrors: [
      { answer: 3, message: 'Você incluiu o pedido de Valor exatamente 100. O operador > é estrito: 100 > 100 é falso.' },
      { answer: 4, message: 'Esses são todos os pedidos "Pago". O and também exige Valor > 100, e nem todos atendem.' },
    ],
  },
  'pbi-power-query-m1-e3': {
    skills: ['pbi.m-language', 'pbi.pq-clean'],
    hints: [
      'Agora as condições estão ligadas por or, não por and.',
      'Com or, basta uma das condições ser verdadeira para a linha ficar. E >= inclui o próprio limite.',
      'Marque as linhas com Status "Pendente" e, separadamente, as com Valor de 150 ou mais. Conte a união, sem contar duas vezes.',
    ],
    commonErrors: [
      { answer: 0, message: 'Você leu a condição como and. Com or, a linha fica se for "Pendente" OU tiver Valor >= 150.' },
      { answer: 3, message: 'Confira o pedido de Valor 150: o operador >= inclui o limite, então ele também passa.' },
    ],
  },
  'pbi-power-query-m1-e4': {
    skills: ['pbi.pq-types'],
    hints: [
      'Pense no que se faz com um CEP: ele é somado, usado em média, ou serve para identificar um endereço?',
      'Códigos que identificam algo são texto, mesmo quando são formados por dígitos. Números são para quantidades.',
      'Repare no hífen e no zero à esquerda de "01310-100". O que aconteceria com eles num tipo numérico?',
    ],
    commonErrors: [
      { option: 2, message: 'Como número, "01310-100" perde o zero à esquerda (e o hífen nem converte). CEP é um código, não uma quantidade.' },
    ],
  },
  'pbi-power-query-m1-e5': {
    skills: ['pbi.pq-clean', 'pbi.m-language'],
    hints: [
      'O enunciado avisa sobre o espaço na linha 3. Olhe também a caixa (maiúsculas e minúsculas) de cada valor.',
      'A comparação de texto em M é exata: diferencia maiúsculas de minúsculas e considera espaços.',
      'Só passam as linhas escritas exatamente como "Recife", letra por letra e sem espaço sobrando.',
    ],
    commonErrors: [
      { answer: 5, message: 'Você tratou todas as grafias como iguais. Em M, "recife", "RECIFE" e "Recife " são diferentes de "Recife": a comparação é exata.' },
      { answer: 4, message: 'Você ignorou a diferença de caixa, mas o = de texto em M diferencia maiúsculas e minúsculas.' },
    ],
  },
  'pbi-power-query-m2-e1': {
    skills: ['pbi.pq-merge-append'],
    hints: [
      'As duas tabelas têm as mesmas colunas. O que você quer é mais linhas ou mais colunas?',
      'Mesclar junta colunas de tabelas diferentes por uma chave. Acrescentar empilha linhas de tabelas com a mesma estrutura.',
      'Vendas de 2024 embaixo das de 2025, na mesma tabela: escolha a operação que empilha.',
    ],
    commonErrors: [
      { option: 1, message: 'Mesclar junta colunas por uma chave, como um JOIN. Para empilhar as linhas de 2024 e 2025, use Acrescentar.' },
    ],
  },
  'pbi-power-query-m2-e2': {
    skills: ['pbi.pq-merge-append', 'pbi.keys'],
    hints: [
      'Compare os ID_Cliente de Pedidos com a lista de Clientes: todos têm par?',
      'A Junção Interna mantém só as linhas com correspondência nas duas tabelas. Cliente sem pedido também não gera linha.',
      'Conte os pedidos cujo ID_Cliente está entre C1, C2, C3 e C4. Um mesmo cliente com dois pedidos gera duas linhas.',
    ],
    commonErrors: [
      { answer: 5, message: 'Esse seria o resultado com Externa Esquerda. A Interna descarta o pedido cujo cliente não existe no cadastro.' },
      { answer: 3, message: 'Você contou clientes distintos com pedido. A mesclagem gera uma linha por pedido que encontra par, e C2 tem dois pedidos.' },
    ],
  },
  'pbi-power-query-m2-e3': {
    skills: ['pbi.pq-merge-append'],
    hints: [
      'As duas tabelas não têm exatamente as mesmas colunas. Qual coluna existe só em uma delas?',
      'Acrescentar alinha as colunas pelo nome. Linhas vindas de uma tabela sem certa coluna recebem null nela.',
      'Canal só existe em Vendas_2025. Então quais linhas do resultado não têm de onde tirar um valor de Canal?',
    ],
    commonErrors: [
      { answer: 95, message: 'As 95 linhas de 2025 têm Canal preenchido. Quem fica com null são as linhas da tabela que não tem a coluna Canal.' },
      { answer: 215, message: 'Esse é o total de linhas do resultado. Só uma das tabelas fica com Canal = null.' },
    ],
  },
  'pbi-power-query-m2-e4': {
    skills: ['pbi.pq-merge-append', 'pbi.keys'],
    hints: [
      'O pedido é pelos pedidos SEM par no cadastro, não pelos que encontram cliente.',
      'O Power Query tem tipos de junção "anti", que devolvem só as linhas sem correspondência.',
      'Pedidos é a primeira tabela. Escolha a junção que devolve só linhas da primeira que não acharam par na segunda.',
    ],
    commonErrors: [
      { option: 3, message: 'A Externa Esquerda devolve todos os pedidos, com e sem cliente. Você ainda teria que filtrar os nulls; a Anti Esquerda já entrega só os órfãos.' },
    ],
  },
  'pbi-power-query-m2-e5': {
    skills: ['pbi.pq-merge-append', 'pbi.keys'],
    hints: [
      'O contexto avisa que um cliente está cadastrado duas vezes. Veja quantos pedidos esse cliente tem.',
      'Numa mesclagem, cada linha da primeira tabela vira uma linha para cada correspondência na segunda. Chave duplicada multiplica linhas.',
      'Para cada pedido, conte quantas linhas de Clientes têm o mesmo ID_Cliente (pode ser 0, 1 ou 2) e some.',
    ],
    commonErrors: [
      { answer: 4, message: 'Você considerou uma linha por pedido encontrado. Mas C2 está duas vezes em Clientes, e cada pedido de C2 vira duas linhas.' },
      { answer: 7, message: 'Na Junção Interna, o pedido de C5 não tem cliente correspondente e sai do resultado.' },
    ],
  },
  'pbi-power-query-m3-e1': {
    skills: ['pbi.pq-unpivot'],
    hints: [
      'Unpivot transforma cada célula de mês numa linha (Loja, Atributo, Valor). Olhe também a célula vazia.',
      'O unpivot do Power Query não gera linha para valores null.',
      'Multiplique lojas por meses e depois desconte as células vazias.',
    ],
    commonErrors: [
      { answer: 9, message: 'Seriam 3 × 3 pares, mas o unpivot do Power Query descarta células null: a célula vazia de Porto não vira linha.' },
    ],
  },
  'pbi-power-query-m3-e2': {
    skills: ['pbi.pq-folding'],
    hints: [
      'Query folding é traduzir as etapas para a consulta SQL do servidor. Pense em quais etapas têm equivalente em SQL.',
      'Filtrar (WHERE), remover colunas (SELECT) e agrupar (GROUP BY) têm tradução direta. Algumas etapas não têm, e a partir delas tudo roda localmente.',
      'Procure a etapa que numera linhas em sequência. Ela tem equivalente simples numa consulta nativa?',
    ],
    commonErrors: [
      { option: 2, message: 'Agrupar vira GROUP BY e costuma dobrar. Além disso, o folding já teria quebrado numa etapa anterior.' },
    ],
  },
  'pbi-power-query-m3-e3': {
    skills: ['pbi.pq-unpivot', 'pbi.m-language'],
    hints: [
      'Pense no que fica gravado no código M quando você seleciona colunas: os nomes delas.',
      'Se o código guarda os nomes dos meses, um mês novo fica de fora. Se guarda só a coluna fixa, todo o resto entra.',
      'A coluna que nunca muda é Loja. Escolha a forma de unpivot que parte dela.',
    ],
    commonErrors: [
      { option: 1, message: 'Selecionar os meses grava Jan, Fev e Mar no código. Quando Abr chegar, ela não entra no unpivot.' },
    ],
  },
  'pbi-power-query-m3-e4': {
    skills: ['pbi.pq-unpivot'],
    hints: [
      'Olhe a linha de Vale: uma das células está vazia.',
      'O unpivot descarta null, então a média de Vale é calculada só com as linhas que sobraram.',
      'Some os valores não nulos de Vale e divida pela quantidade deles, não pelo número de meses.',
    ],
    commonErrors: [
      { answer: 61.67, message: 'Você tratou a célula vazia como 0 e dividiu por 3. O unpivot descarta o null, então Vale fica com só duas linhas.' },
    ],
  },
  'pbi-power-query-m3-e5': {
    skills: ['pbi.pq-folding', 'pbi.performance'],
    hints: [
      'Lembre qual dessas etapas costuma quebrar o folding no SQL Server.',
      'Tudo o que vem depois de uma etapa que quebra o folding roda localmente, com os dados já baixados.',
      'Queremos que o servidor filtre, corte colunas e agregue primeiro. Onde fica a etapa que não dobra?',
    ],
    commonErrors: [
      { option: 1, message: 'O índice no meio da sequência quebra o folding: o agrupamento e o filtro de ano depois dele rodam localmente.' },
    ],
  },
  'pbi-power-query-m4-e1': {
    skills: ['pbi.pq-clean'],
    hints: [
      'As diferenças entre as grafias são de dois tipos: espaço sobrando e maiúsculas/minúsculas.',
      'Text.Trim tira espaços do começo e do fim; Text.Proper deixa a primeira letra de cada palavra maiúscula e o resto minúsculo.',
      'Aplique as duas funções em cada valor de Canal e conte quantos resultados diferentes sobram.',
    ],
    commonErrors: [
      { answer: 4, message: 'Você esqueceu de aplicar o Trim em "Site ". Depois de aparar o espaço, ele se junta aos outros Site.' },
    ],
  },
  'pbi-power-query-m4-e2': {
    skills: ['pbi.pq-clean'],
    hints: [
      'Depois da padronização, várias grafias viram Site. Mas o filtro de Status vem antes da soma.',
      'Some só as linhas que são do canal Site E têm Status "Entregue".',
      'Das três linhas que viram Site, uma tem outro Status. Deixe essa de fora e some as demais.',
    ],
    commonErrors: [
      { answer: 380, message: 'Você incluiu o pedido cancelado. O filtro Status = "Entregue" vem antes do agrupamento.' },
      { answer: 120, message: 'Você somou só "site". Depois de Trim e Proper, "SITE" também vira Site e entra no grupo.' },
    ],
  },
  'pbi-power-query-m4-e3': {
    skills: ['pbi.pq-merge-append', 'pbi.keys'],
    hints: [
      'Compare os canais da tabela agrupada com os canais cadastrados em dCanal.',
      'A Externa Esquerda mantém todas as linhas da primeira tabela; as que não acham par recebem null nas colunas expandidas.',
      'Qual canal da tabela agrupada não existe em dCanal? Lembre que canais só de dCanal não geram linha.',
    ],
    commonErrors: [
      { answer: 0, message: 'Marketplace não tem par na tabela agrupada, mas a Externa Esquerda só mantém linhas da primeira tabela. Procure o canal agrupado sem responsável.' },
    ],
  },
  'pbi-power-query-m4-e4': {
    skills: ['pbi.m-language', 'pbi.pq-clean'],
    hints: [
      'Agrupar não é filtrar nem adicionar coluna linha a linha. Comece descartando as funções que não agrupam.',
      'Table.Group recebe a tabela, as colunas de agrupamento e uma lista de agregações no formato {nome, função, tipo}.',
      'A agregação precisa ser uma função que roda em cada grupo. Compare as duas opções com Table.Group: qual delas cria essa função?',
    ],
    commonErrors: [
      { option: 1, message: 'Sem each, List.Sum([Valor]) não é uma função: [Valor] não tem a que linha ou grupo se referir. A agregação precisa de each.' },
      { option: 2, message: 'Table.AddColumn trabalha linha a linha e não agrupa: você continuaria com uma linha por pedido.' },
    ],
  },
  'pbi-power-query-m4-e5': {
    skills: ['pbi.grain', 'pbi.pq-clean'],
    hints: [
      'Imagine as perguntas que o e-commerce pode fazer na semana que vem: por mês, por status, ticket médio.',
      'Agregar no Power Query fixa o grão da tabela. Medidas DAX agregam na hora, a partir do grão carregado.',
      'Depois de agrupar por Canal, quais colunas deixam de existir no modelo?',
    ],
    commonErrors: [
      { option: 0, message: 'Hoje o total por canal basta, mas sem pedidos, datas e status nenhuma pergunta nova pode ser respondida sem refazer a consulta.' },
    ],
  },
  'pbi-power-query-m5-e1': {
    skills: ['pbi.pq-clean', 'pbi.m-language'],
    hints: [
      'A legenda da tabela distingue dois tipos de "vazio": null e texto vazio.',
      'Em M, texto vazio "" é um valor de texto, não é null. O filtro <> null só remove os nulos.',
      'Conte quantas linhas têm Email = null. Todas as outras, inclusive as de texto vazio, continuam.',
    ],
    commonErrors: [
      { answer: 3, message: 'Esses são os clientes com e-mail de verdade, mas o filtro <> null não remove texto vazio. Carla e Eva continuam.' },
    ],
  },
  'pbi-power-query-m5-e2': {
    skills: ['pbi.m-language', 'pbi.pq-clean'],
    hints: [
      'Duas linhas têm null em Qtd ou em Preco. Veja o que acontece com Total nelas.',
      'Em M, qualquer operação aritmética com null resulta em null. E List.Sum ignora os nulls, sem dar erro.',
      'Calcule Total só para as linhas com Qtd e Preco preenchidos e some esses resultados.',
    ],
    commonErrors: [
      { answer: 0, message: 'Um null em Total não faz a soma inteira virar null: List.Sum ignora os nulls e soma o resto.' },
    ],
  },
  'pbi-power-query-m5-e3': {
    skills: ['pbi.pq-types'],
    hints: [
      'Com localidade Inglês (Estados Unidos), a data é lida como mês/dia/ano, não dia/mês/ano.',
      'Releia cada texto trocando a ordem: o primeiro número vira o mês e o segundo vira o dia. Se o mês passar de 12, a conversão dá erro.',
      'Para cada linha, veja qual mês sai da leitura americana. Algum deles é abril?',
    ],
    commonErrors: [
      { answer: 3, message: 'Três vendas são de abril no padrão brasileiro, mas a leitura em inglês troca dia e mês. Releia cada data como mês/dia/ano.' },
    ],
  },
  'pbi-power-query-m5-e4': {
    skills: ['pbi.pq-types', 'pbi.pq-clean'],
    hints: [
      'Veja quais textos de Valor não podem virar número.',
      'Remover Erros não limpa só a célula: ele apaga a linha inteira que tem erro.',
      'Conte as linhas cujo Valor converte para número sem erro. As outras saem do modelo.',
    ],
    commonErrors: [
      { answer: 6, message: 'Remover Erros apaga as linhas inteiras com erro, não só o valor. Substituir Erros por null é que manteria os 6 pedidos.' },
    ],
  },
  'pbi-power-query-m5-e5': {
    skills: ['pbi.pq-clean', 'pbi.m-language'],
    hints: [
      'A opção de corresponder à célula inteira não foi marcada. O que isso muda na busca por "G"?',
      'Sem a célula inteira, a substituição troca trechos de texto: cada ocorrência de "G" dentro do valor é substituída.',
      'Quantas vezes a letra G aparece em "GG"? Cada uma vira o texto de substituição.',
    ],
    commonErrors: [
      { option: 1, message: 'Isso aconteceria com "Corresponder ao conteúdo da célula inteira" marcado. Sem ela, cada G dentro de GG é trocado.' },
      { option: 2, message: 'A substituição sem célula inteira não troca o valor todo de uma vez: ela troca cada ocorrência de "G" dentro do texto.' },
    ],
  },
} satisfies AidMap
