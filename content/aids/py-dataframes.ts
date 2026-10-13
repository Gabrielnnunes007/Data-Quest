import type { AidMap } from '../types.ts'

export default {
  "py-dataframes-m1-e1": {
    skills: ["py.dataframe"],
    hints: [
      "A pergunta é sobre o tamanho do DataFrame sales inteiro, nos dois sentidos: linhas e colunas.",
      "Todo DataFrame tem um atributo (sem parênteses) que devolve a tupla (linhas, colunas).",
      "Acesse o atributo shape direto em sales: resultado = sales.atributo.",
    ],
    explanation: "resultado = sales.shape\n\nshape é um atributo, não um método, e devolve a tupla (linhas, colunas). len(sales) daria só as linhas.",
    commonErrors: [
      { solution: "resultado = len(sales)", message: "len devolve só a quantidade de linhas. O pedido inclui também o número de colunas: use o atributo shape." },
    ],
  },
  "py-dataframes-m1-e2": {
    skills: ["py.nulls", "py.dataframe"],
    hints: [
      "Só a coluna city de customers importa, e o que você procura são os vazios nela.",
      "isna() marca True onde o valor é nulo; somar uma coluna de True/False conta os True.",
      "Encadeie customers['city'].isna() com .sum().",
    ],
    explanation: "resultado = customers['city'].isna().sum()\n\nisna() cria uma máscara booleana e .sum() conta os True, porque True vale 1. Isso dá a quantidade de cidades nulas.",
    commonErrors: [
      { solution: "resultado = customers['city'].count()", message: "count() conta os valores preenchidos, ignorando os nulos. Você quer o contrário: marque os nulos com isna() e some." },
    ],
  },
  "py-dataframes-m1-e3": {
    skills: ["py.eda", "py.dataframe"],
    hints: [
      "A coluna tier de customers tem poucos valores que se repetem; a pergunta é quantas vezes cada um aparece.",
      "value_counts() devolve uma Series com cada valor distinto e sua frequência.",
      "Chame value_counts() direto em customers['tier'] e guarde a Series em resultado.",
    ],
    explanation: "resultado = customers['tier'].value_counts()\n\nvalue_counts agrupa os valores iguais e conta cada um, já devolvendo tier e count. nunique daria só quantos tiers existem.",
    commonErrors: [
      { solution: "resultado = customers['tier'].nunique()", message: "nunique() diz quantos tiers diferentes existem, não quantos clientes há em cada um. Use value_counts()." },
    ],
  },
  "py-dataframes-m1-e4": {
    skills: ["py.nulls", "py.dataframe"],
    hints: [
      "Agora a contagem de vazios vale para cada coluna de returns, não para uma só.",
      "isna() no DataFrame inteiro marca cada célula; .sum() soma por coluna e devolve uma Series.",
      "Depois de returns.isna().sum(), converta a Series com .to_dict() para ter {coluna: nulos}.",
    ],
    explanation: "resultado = returns.isna().sum().to_dict()\n\nisna().sum() no DataFrame soma coluna a coluna, incluindo as que têm zero nulos, e to_dict transforma a Series no dicionário pedido.",
    commonErrors: [
      { solution: "resultado = returns.isna().sum().sum()", message: "O segundo .sum() junta tudo num total único. O pedido é a contagem de cada coluna separada: pare no primeiro sum e use to_dict()." },
    ],
  },
  "py-dataframes-m1-e5": {
    skills: ["py.dtypes", "py.dataframe"],
    hints: [
      "Nem toda coluna de sales é número: sale_date é data. Você quer separar só as numéricas.",
      "select_dtypes('number') devolve um DataFrame só com colunas inteiras e decimais.",
      "Guarde o retorno de select_dtypes e pegue a segunda posição do shape, que é a quantidade de colunas.",
    ],
    explanation: "numericas = sales.select_dtypes('number')\nresultado = numericas.shape[1]\n\nselect_dtypes('number') filtra as colunas pelo tipo, e shape[1] conta as colunas do recorte. len(sales.columns) contaria também a data.",
    commonErrors: [
      { solution: "resultado = len(sales.columns)", message: "len(sales.columns) conta todas as colunas, inclusive sale_date, que é data. Filtre antes com select_dtypes." },
    ],
  },
  "py-dataframes-m2-e1": {
    skills: ["py.select"],
    hints: [
      "Todas as linhas de products ficam; o recorte é só nas colunas.",
      "Para escolher várias colunas, passe uma lista de nomes entre colchetes: df[[...]].",
      "Use colchetes duplos: products[['name', 'category', ...]], na ordem pedida.",
    ],
    explanation: "resultado = products[['name', 'category', 'unit_price']]\n\nOs colchetes externos selecionam e a lista interna diz quais colunas, na ordem em que aparecem no resultado.",
    commonErrors: [
      { solution: "resultado = products[['name', 'unit_price']]", message: "Faltou a coluna category. O pedido tem três colunas: name, category e unit_price." },
    ],
  },
  "py-dataframes-m2-e2": {
    skills: ["py.select"],
    hints: [
      "A 11ª linha está na posição 10, porque iloc conta posições a partir de 0.",
      "No fatiamento do iloc, o início entra e o fim não entra, como nas listas do Python.",
      "A fatia vai de 10 até a posição logo depois da 20ª linha: sales.iloc[10:...][['sale_id', 'total']].",
    ],
    explanation: "resultado = sales.iloc[10:20][['sale_id', 'total']]\n\niloc usa posições começando em 0 e exclui o fim da fatia, então iloc[10:20] pega as posições 10 a 19, que são da 11ª à 20ª linha.",
    commonErrors: [
      { solution: "resultado = sales.iloc[11:21][['sale_id', 'total']]", message: "Você contou a partir de 1. iloc começa em 0: a 11ª linha está na posição 10, e o fim da fatia não entra." },
    ],
  },
  "py-dataframes-m2-e3": {
    skills: ["py.select"],
    hints: [
      "Aqui você seleciona pelo rótulo do índice de products, não pela posição.",
      "loc[linhas, colunas] aceita uma fatia de rótulos e uma lista de colunas, e inclui o rótulo final.",
      "O formato é products.loc[inicio:fim, lista_de_colunas]; preencha os rótulos da fatia e a lista com as duas colunas.",
    ],
    explanation: "resultado = products.loc[5:9, ['name', 'unit_price']]\n\nAo contrário do iloc, o loc inclui o limite final da fatia, então 5:9 traz os rótulos 5, 6, 7, 8 e 9.",
    commonErrors: [
      { solution: "resultado = products.iloc[5:9][['name', 'unit_price']]", message: "Com iloc o fim da fatia não entra e você perde o rótulo 9. Use loc, que inclui o limite final." },
    ],
  },
  "py-dataframes-m2-e4": {
    skills: ["py.select"],
    hints: [
      "As últimas linhas de sales podem ser contadas a partir do fim da tabela.",
      "Índices negativos contam de trás para frente: -1 é a última posição.",
      "Uma fatia que começa em -5 e não tem fim vai até a última linha: sales.iloc[-5:].",
    ],
    explanation: "resultado = sales.iloc[-5:][['sale_id', 'sale_date', 'total']]\n\niloc[-5:] começa cinco posições antes do fim e, sem limite final, vai até a última linha. Colocar -1 como fim deixaria a última de fora.",
    commonErrors: [
      { solution: "resultado = sales.iloc[-5:-1][['sale_id', 'sale_date', 'total']]", message: "O fim da fatia não entra: com -1 como limite, a última linha fica de fora. Deixe o fim em branco." },
    ],
  },
  "py-dataframes-m2-e5": {
    skills: ["py.select", "py.dataframe"],
    hints: [
      "Os números 3, 8 e 15 são valores de customer_id, não posições nem rótulos do índice atual.",
      "set_index('customer_id') transforma a coluna em índice, e então loc passa a procurar por esses ids.",
      "Depois do set_index, use clientes.loc[[3, 8, 15], ['name', 'tier']].",
    ],
    explanation: "clientes = customers.set_index('customer_id')\nresultado = clientes.loc[[3, 8, 15], ['name', 'tier']]\n\nSem o set_index, o índice é 0, 1, 2... e loc[[3, 8, 15]] pegaria outros clientes. Com customer_id no índice, o loc busca pelo id certo e o índice volta como coluna no resultado.",
    commonErrors: [
      { solution: "resultado = customers.loc[[3, 8, 15], ['name', 'tier']]", message: "Sem set_index, os rótulos 3, 8 e 15 são do índice padrão (posições), não customer_id. Coloque customer_id no índice antes do loc." },
    ],
  },
  "py-dataframes-m3-e1": {
    skills: ["py.new-columns"],
    hints: [
      "A nova coluna sai da coluna total de sales, linha a linha.",
      "Operações aritméticas numa coluna são vetorizadas: valem para todas as linhas de uma vez.",
      "Escreva sales['comissao'] = sales['total'] * fator, onde 8% vira o decimal correspondente.",
    ],
    explanation: "sales['comissao'] = sales['total'] * 0.08\nresultado = sales[['sale_id', 'total', 'comissao']]\n\nMultiplicar a coluna por 0.08 calcula a comissão de todas as vendas de uma vez. 8% em decimal é 0.08, não 0.8.",
    commonErrors: [
      { solution: "sales['comissao'] = sales['total'] * 0.8\nresultado = sales[['sale_id', 'total', 'comissao']]", message: "0.8 é 80%, não 8%. Converta a porcentagem dividindo por 100." },
    ],
  },
  "py-dataframes-m3-e2": {
    skills: ["py.new-columns", "py.vectorize"],
    hints: [
      "A regra depende só da coluna quantity de sales e de um limite.",
      "np.where(condição, valor_se_verdadeiro, valor_se_falso) cria a coluna de uma vez.",
      "A condição é sales['quantity'] >= 4; atenção ao sinal, 4 unidades já é atacado.",
    ],
    explanation: "sales['tipo'] = np.where(sales['quantity'] >= 4, 'atacado', 'varejo')\nresultado = sales[['sale_id', 'quantity', 'tipo']]\n\nnp.where avalia a condição em todas as linhas e escolhe entre os dois textos. O limite é inclusivo: quantity igual a 4 é atacado.",
    commonErrors: [
      { solution: "sales['tipo'] = np.where(sales['quantity'] > 4, 'atacado', 'varejo')\nresultado = sales[['sale_id', 'quantity', 'tipo']]", message: "Com > 4, as vendas de exatamente 4 unidades viram varejo. O atacado começa em quantity >= 4." },
    ],
  },
  "py-dataframes-m3-e3": {
    skills: ["py.new-columns"],
    hints: [
      "O preço promocional vem de unit_price de products e precisa ser arredondado.",
      "Desconto de 15% significa pagar 85% do preço; .round(2) arredonda a coluna toda.",
      "Escreva (products['unit_price'] * fator).round(2), com o fator que sobra depois do desconto.",
    ],
    explanation: "products['preco_promo'] = (products['unit_price'] * 0.85).round(2)\nresultado = products[['product_id', 'unit_price', 'preco_promo']]\n\nPagar com 15% de desconto é multiplicar por 0.85. Os parênteses garantem que o round seja aplicado ao resultado da multiplicação.",
    commonErrors: [
      { solution: "products['preco_promo'] = (products['unit_price'] * 0.15).round(2)\nresultado = products[['product_id', 'unit_price', 'preco_promo']]", message: "Multiplicar por 0.15 calcula o valor do desconto, não o preço com desconto. Multiplique pelo que sobra: 1 - 0.15." },
    ],
  },
  "py-dataframes-m3-e4": {
    skills: ["py.new-columns", "py.datetime"],
    hints: [
      "O mês sai de sale_date; o trimestre sai do mês com uma conta inteira.",
      ".dt.month extrai o mês de uma coluna de datas, e // faz divisão inteira.",
      "Use a fórmula do enunciado com parênteses: (sales['mes'] - 1) // 3 + 1.",
    ],
    explanation: "sales['mes'] = sales['sale_date'].dt.month\nsales['trimestre'] = (sales['mes'] - 1) // 3 + 1\nresultado = sales[['sale_id', 'mes', 'trimestre']]\n\nSubtrair 1 deixa os meses de 0 a 11, a divisão inteira por 3 agrupa de três em três e o + 1 numera os trimestres a partir de 1.",
    commonErrors: [
      { solution: "sales['mes'] = sales['sale_date'].dt.month\nsales['trimestre'] = sales['mes'] // 3 + 1\nresultado = sales[['sale_id', 'mes', 'trimestre']]", message: "Sem o - 1, março e junho caem no trimestre seguinte. Subtraia 1 do mês antes da divisão inteira." },
    ],
  },
  "py-dataframes-m3-e5": {
    skills: ["py.new-columns", "py.vectorize"],
    hints: [
      "São três faixas de total em sales, e a última já está no default do np.select.",
      "np.select usa a primeira condição verdadeira de cada linha, então a ordem das condições importa.",
      "Teste primeiro total < 200 e depois total < 600, alinhados com ['pequena', 'média'].",
    ],
    explanation: "condicoes = [sales['total'] < 200, sales['total'] < 600]\nescolhas = ['pequena', 'média']\nsales['faixa'] = np.select(condicoes, escolhas, default='grande')\nresultado = sales[['sale_id', 'total', 'faixa']]\n\nComo np.select escolhe a primeira condição verdadeira, basta testar os limites em ordem crescente; quem não cai em nenhuma recebe o default grande.",
    commonErrors: [
      { solution: "condicoes = [sales['total'] < 600, sales['total'] < 200]\nescolhas = ['média', 'pequena']\nsales['faixa'] = np.select(condicoes, escolhas, default='grande')\nresultado = sales[['sale_id', 'total', 'faixa']]", message: "Testando total < 600 primeiro, toda venda pequena já vira 'média'. Coloque a condição mais restrita (< 200) antes." },
    ],
  },
  "py-dataframes-m4-e1": {
    skills: ["py.nulls", "py.share-of-total"],
    hints: [
      "A coluna que importa é delivered_on de orders: os pedidos sem entrega têm data vazia.",
      "A média de uma máscara booleana é a proporção de True; multiplique por 100 para ter percentual.",
      "Use orders['delivered_on'].isna().mean() * 100 dentro de round com 2 casas.",
    ],
    explanation: "resultado = round(orders['delivered_on'].isna().mean() * 100, 2)\n\nisna() vira True/False e a média disso é a fração de nulos. Vezes 100 transforma a fração em percentual.",
    commonErrors: [
      { solution: "resultado = round(orders['delivered_on'].isna().mean(), 2)", message: "Isso é a proporção de 0 a 1. O pedido é o percentual de 0 a 100: multiplique por 100 antes de arredondar." },
    ],
  },
  "py-dataframes-m4-e2": {
    skills: ["py.new-columns", "py.select"],
    hints: [
      "Duas colunas de harvests mudam de nome, e uma coluna nova usa valor e kg.",
      "rename(columns={antigo: novo}) devolve um DataFrame com os nomes trocados; a coluna nova usa os nomes já trocados.",
      "Depois do rename, crie ficha['valor_kg'] = (ficha['valor'] / ficha['kg']).round(2).",
    ],
    explanation: "ficha = harvests.rename(columns={'harvest_id': 'colheita', 'value': 'valor'})\nficha['valor_kg'] = (ficha['valor'] / ficha['kg']).round(2)\nresultado = ficha[['colheita', 'valor', 'valor_kg']]\n\nO rename devolve uma cópia com os nomes em português, então as contas seguintes usam valor. valor_kg é valor dividido por kg, arredondado.",
    commonErrors: [
      { solution: "ficha = harvests.rename(columns={'harvest_id': 'colheita', 'value': 'valor'})\nficha['valor_kg'] = (ficha['kg'] / ficha['valor']).round(2)\nresultado = ficha[['colheita', 'valor', 'valor_kg']]", message: "A divisão está invertida: kg / valor dá quilos por moeda. Valor por kg é valor dividido por kg." },
    ],
  },
  "py-dataframes-m4-e3": {
    skills: ["py.new-columns", "py.eda"],
    hints: [
      "A faixa depende do amount de cada pedido de orders, com limites 200 e 500.",
      "np.select usa a primeira condição verdadeira; teste do limite menor para o maior.",
      "As condições são orders['amount'] < 200 e depois orders['amount'] < 500; no fim, value_counts na coluna faixa.",
    ],
    explanation: "condicoes = [orders['amount'] < 200, orders['amount'] < 500]\nescolhas = ['pequeno', 'médio']\norders['faixa'] = np.select(condicoes, escolhas, default='grande')\nresultado = orders['faixa'].value_counts()\n\nTestando o menor limite primeiro, cada pedido cai na primeira faixa que serve e o default cobre os grandes. value_counts então conta cada faixa.",
    commonErrors: [
      { solution: "condicoes = [orders['amount'] < 500, orders['amount'] < 200]\nescolhas = ['pequeno', 'médio']\norders['faixa'] = np.select(condicoes, escolhas, default='grande')\nresultado = orders['faixa'].value_counts()", message: "Com amount < 500 em primeiro lugar, todo pedido abaixo de 500 vira 'pequeno'. A condição mais restrita deve vir antes." },
    ],
  },
  "py-dataframes-m4-e4": {
    skills: ["py.apply-map", "py.eda"],
    hints: [
      "A categoria está em species; harvests só tem species_id. O dicionário faz a ponte.",
      ".map(dicionario) troca cada species_id pela categoria; ids ausentes viram NaN.",
      "Crie harvests['categoria'] com .map(categoria) e conte com value_counts(), que ignora os NaN por padrão.",
    ],
    explanation: "categoria = dict(zip(species['species_id'], species['category']))\nharvests['categoria'] = harvests['species_id'].map(categoria)\nresultado = harvests['categoria'].value_counts()\n\nmap consulta o dicionário para cada linha e devolve NaN quando o id não existe. value_counts ignora esses NaN por padrão, como pede o enunciado.",
    commonErrors: [
      { solution: "categoria = dict(zip(species['species_id'], species['category']))\nharvests['categoria'] = harvests['species_id'].map(categoria)\nresultado = harvests['categoria'].value_counts(dropna=False)", message: "Com dropna=False aparece uma linha para os NaN. O enunciado pede que as colheitas sem categoria fiquem fora da contagem." },
    ],
  },
  "py-dataframes-m4-e5": {
    skills: ["py.select", "py.share-of-total"],
    hints: [
      "Você só olha as últimas linhas de orders e, nelas, a coluna status.",
      "iloc com índice negativo pega o final da tabela; value_counts(normalize=True) dá proporções de 0 a 1.",
      "Use orders.iloc[-10:] e multiplique o value_counts(normalize=True) por 100 antes do rename('pct').",
    ],
    explanation: "ultimos = orders.iloc[-10:]\nresultado = (ultimos['status'].value_counts(normalize=True) * 100).rename('pct')\n\niloc[-10:] pega as 10 últimas linhas, normalize=True transforma contagens em proporções e o * 100 vira percentual.",
    commonErrors: [
      { solution: "ultimos = orders.iloc[-10:]\nresultado = ultimos['status'].value_counts(normalize=True).rename('pct')", message: "normalize=True dá proporções de 0 a 1. O pedido é de 0 a 100: multiplique por 100." },
      { solution: "ultimos = orders.iloc[:10]\nresultado = (ultimos['status'].value_counts(normalize=True) * 100).rename('pct')", message: "iloc[:10] pega as 10 primeiras linhas, os pedidos mais antigos. Para as últimas, use um índice negativo." },
    ],
  },
  "py-dataframes-m5-e1": {
    skills: ["py.dataframe", "py.debug"],
    hints: [
      "Uma devolução é uma linha de returns. O número do escriba multiplica linhas por colunas.",
      "Para contar linhas use len(df) ou a primeira posição de shape.",
      "Troque returns.size por len(returns).",
    ],
    explanation: "resultado = len(returns)\n\nsize conta células (linhas vezes colunas). len(returns) e returns.shape[0] contam só as linhas.",
    commonErrors: [
      { solution: "resultado = returns.size", message: "size conta células, linhas vezes colunas. Para a quantidade de devoluções, conte as linhas." },
    ],
  },
  "py-dataframes-m5-e2": {
    skills: ["py.nulls", "py.eda", "py.debug"],
    hints: [
      "O unique() da coluna city de customers inclui o NaN como se fosse mais uma cidade.",
      "Existe um método que conta valores distintos e ignora nulos por padrão.",
      "Use customers['city'].nunique().",
    ],
    explanation: "resultado = customers['city'].nunique()\n\nnunique conta valores distintos descartando NaN, enquanto unique devolve o NaN junto e o len o conta como cidade.",
    commonErrors: [
      { solution: "resultado = len(customers['city'].unique())", message: "unique() inclui o NaN na lista, então len conta o vazio como cidade. Use nunique()." },
    ],
  },
  "py-dataframes-m5-e3": {
    skills: ["py.nulls", "py.eda"],
    hints: [
      "O value_counts da coluna city de customers esconde a linha dos nulos.",
      "value_counts tem um parâmetro para não descartar os NaN.",
      "Passe dropna=False para value_counts em customers['city'].",
    ],
    explanation: "resultado = customers['city'].value_counts(dropna=False)\n\nPor padrão value_counts descarta NaN. Com dropna=False, os clientes sem cidade aparecem numa linha própria.",
    commonErrors: [
      { solution: "resultado = customers['city'].value_counts()", message: "Esse é o código original: value_counts descarta os nulos por padrão. Use dropna=False." },
    ],
  },
  "py-dataframes-m5-e4": {
    skills: ["py.new-columns", "py.debug"],
    hints: [
      "A condição kg >= 3 também é verdadeira para quem tem kg >= 8, e ela vem antes.",
      "np.select pega a primeira condição verdadeira; teste primeiro a faixa mais restrita.",
      "Inverta as listas: condições [kg >= 8, kg >= 3] com escolhas ['pesada', 'média'].",
    ],
    explanation: "condicoes = [harvests['kg'] >= 8, harvests['kg'] >= 3]\nescolhas = ['pesada', 'média']\nharvests['faixa'] = np.select(condicoes, escolhas, default='leve')\nresultado = harvests[['harvest_id', 'kg', 'faixa']]\n\nUma colheita de 9 kg satisfaz as duas condições, e np.select usa a primeira. Testando kg >= 8 antes, as pesadas aparecem.",
    commonErrors: [
      { solution: "condicoes = [harvests['kg'] >= 3, harvests['kg'] >= 8]\nescolhas = ['média', 'pesada']\nharvests['faixa'] = np.select(condicoes, escolhas, default='leve')\nresultado = harvests[['harvest_id', 'kg', 'faixa']]", message: "Esse é o código do escriba: kg >= 3 captura também as pesadas antes de kg >= 8 ser testado. Troque a ordem." },
    ],
  },
  "py-dataframes-m5-e5": {
    skills: ["py.dtypes", "py.validation", "py.debug"],
    hints: [
      "quantity * unit_price pode dar algo como 136.49999999 e não bater com o total 136.50.",
      "Arredonde o produto a 2 casas (ou use np.isclose) antes de comparar com total.",
      "Calcule calculado = (sales['quantity'] * sales['unit_price']).round(2) e compare sales['total'] == calculado no np.where.",
    ],
    explanation: "calculado = (sales['quantity'] * sales['unit_price']).round(2)\nsales['confere'] = np.where(sales['total'] == calculado, 'ok', 'diverge')\nresultado = sales['confere'].value_counts()\n\nNúmeros de ponto flutuante carregam pequenos erros de representação. Arredondar a 2 casas (ou usar np.isclose) compara o que importa: os centavos.",
    commonErrors: [
      { solution: "sales['confere'] = np.where(sales['total'] == sales['quantity'] * sales['unit_price'], 'ok', 'diverge')\nresultado = sales['confere'].value_counts()", message: "Comparar floats com == falha por diferenças minúsculas de representação. Arredonde o produto a 2 casas antes de comparar." },
    ],
  },
} satisfies AidMap
