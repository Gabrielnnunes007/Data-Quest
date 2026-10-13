import type { AidMap } from '../types.ts'

export default {
  "py-cleaning-m1-e1": {
    skills: ["py.nulls"],
    hints: [
      "O pedido é um diagnóstico de field_log inteiro: uma linha por coluna, com quantos valores faltam em cada uma.",
      "isna() marca cada célula nula com True, e sum() soma esses True por coluna. O resultado é uma Series indexada pelos nomes das colunas.",
      "Para virar DataFrame, dê nome ao índice com rename_axis('coluna') e use reset_index(name='nulos').",
    ],
    explanation: "resultado = field_log.isna().sum().rename_axis('coluna').reset_index(name='nulos')\n\nisna().sum() conta os nulos de cada coluna, inclusive as que têm zero. rename_axis e reset_index transformam o índice com os nomes das colunas em uma coluna de verdade.",
    commonErrors: [
      { solution: "nulos = field_log.isna().sum()\nresultado = nulos[nulos > 0].rename_axis('coluna').reset_index(name='nulos')", message: "O filtro nulos > 0 tira as colunas sem nulos, mas o pedido quer uma linha para cada coluna de field_log, inclusive as com 0." },
    ],
  },
  "py-cleaning-m1-e2": {
    skills: ["py.duplicates", "py.nulls"],
    hints: [
      "Duas coisas atrapalham a contagem: linhas copiadas inteiras e quality vazia. Cada uma tem um tratamento.",
      "drop_duplicates() remove cópias exatas e fillna() troca nulos por um valor. Sem o fillna, o groupby descartaria os registros sem nota.",
      "fl['quality'] = fl['quality'].fillna('sem nota') e depois fl.groupby('quality').size().reset_index(name='registros').",
    ],
    explanation: "fl = field_log.drop_duplicates()\nfl['quality'] = fl['quality'].fillna('sem nota')\nresultado = fl.groupby('quality').size().reset_index(name='registros')\n\nSem drop_duplicates, as cópias contariam duas vezes. Sem fillna, os nulos sumiriam do groupby. Com os dois passos, 'sem nota' vira um grupo próprio.",
    commonErrors: [
      { solution: "fl = field_log.copy()\nfl['quality'] = fl['quality'].fillna('sem nota')\nresultado = fl.groupby('quality').size().reset_index(name='registros')", message: "Faltou remover as cópias exatas com drop_duplicates(). As linhas duplicadas estão sendo contadas duas vezes." },
      { solution: "fl = field_log.drop_duplicates()\nresultado = fl.groupby('quality').size().reset_index(name='registros')", message: "Sem fillna('sem nota'), o groupby descarta os registros com quality nula e o grupo 'sem nota' não aparece." },
    ],
  },
  "py-cleaning-m1-e3": {
    skills: ["py.duplicates"],
    hints: [
      "São duas medidas: quantas linhas repetem uma linha anterior e quantos log_id diferentes existem.",
      "duplicated() marca True só nas repetições, deixando a primeira ocorrência como False. nunique() conta valores distintos.",
      "duplicadas = field_log.duplicated().sum() e log_ids = field_log['log_id'].nunique(). Monte o DataFrame de uma linha com listas.",
    ],
    explanation: "duplicadas = field_log.duplicated().sum()\nlog_ids = field_log['log_id'].nunique()\nresultado = pd.DataFrame({'duplicadas': [duplicadas], 'log_ids': [log_ids]})\n\nPor padrão duplicated() usa keep=\"first\": a primeira aparição não conta como cópia. Somar os True dá o número de linhas a remover.",
    commonErrors: [
      { solution: "duplicadas = field_log.duplicated(keep=False).sum()\nlog_ids = field_log['log_id'].nunique()\nresultado = pd.DataFrame({'duplicadas': [duplicadas], 'log_ids': [log_ids]})", message: "Com keep=False, a linha original também é marcada, e cada par conta 2. O pedido é contar só as cópias de uma linha anterior." },
    ],
  },
  "py-cleaning-m1-e4": {
    skills: ["py.nulls", "py.mask"],
    hints: [
      "O percentual é de nulos por coluna sobre todas as linhas de field_log, e só interessam as colunas com algum nulo.",
      "A média de uma coluna booleana é a fração de True: isna().mean() dá a fração de nulos. Depois, filtre a Series com uma máscara.",
      "Com pct pronto, use pct[pct > 0] e então rename_axis('coluna').reset_index(name='pct_nulos').",
    ],
    explanation: "pct = (field_log.isna().mean() * 100).round(1)\npct = pct[pct > 0]\nresultado = pct.rename_axis('coluna').reset_index(name='pct_nulos')\n\nisna().mean() vezes 100 dá o percentual direto, sem dividir por len. A máscara pct > 0 tira as colunas completas.",
    commonErrors: [
      { solution: "pct = (field_log.isna().mean() * 100).round(1)\nresultado = pct.rename_axis('coluna').reset_index(name='pct_nulos')", message: "Faltou o filtro: as colunas sem nenhum nulo aparecem com 0. Mantenha só as que têm pct maior que zero." },
    ],
  },
  "py-cleaning-m1-e5": {
    skills: ["py.nulls", "py.duplicates"],
    hints: [
      "Para cada registro (linha), conte quantos dos seus campos estão vazios, depois de tirar as cópias exatas.",
      "isna().sum() soma por coluna. Para somar ao longo de cada linha, passe axis=1.",
      "fl['faltando'] = fl.isna().sum(axis=1) e filtre fl[fl['faltando'] > 0][['log_id', 'faltando']].",
    ],
    explanation: "fl = field_log.drop_duplicates()\nfl['faltando'] = fl.isna().sum(axis=1)\nresultado = fl[fl['faltando'] > 0][['log_id', 'faltando']]\n\nCom axis=1 a soma percorre as colunas de cada linha, dando o número de campos nulos daquele registro. O filtro > 0 deixa só os incompletos.",
    commonErrors: [
      { solution: "fl = field_log.drop_duplicates()\nfl['faltando'] = fl.isna().sum()\nresultado = fl[fl['faltando'] > 0][['log_id', 'faltando']]", message: "Sem axis=1, isna().sum() soma por coluna e devolve uma Series indexada pelos nomes das colunas, que não se alinha com as linhas. Some ao longo de cada linha com axis=1." },
    ],
  },
  "py-cleaning-m2-e1": {
    skills: ["py.text-clean", "py.duplicates"],
    hints: [
      "Os nomes em collector diferem por espaços nas pontas e por maiúsculas. As duas coisas precisam ser corrigidas.",
      "O acessor .str aplica métodos de texto à coluna: strip() remove espaços das pontas e title() põe maiúscula em cada palavra.",
      "fl['collector'] = fl['collector'].str.strip().str.title() e depois groupby('collector').size() com reset_index(name='registros').",
    ],
    explanation: "fl = field_log.drop_duplicates()\nfl['collector'] = fl['collector'].str.strip().str.title()\nresultado = fl.groupby('collector').size().reset_index(name='registros')\n\nDepois do strip e do title, \"AYLA MUSGO\" e \"  ayla musgo \" viram o mesmo texto e caem no mesmo grupo.",
    commonErrors: [
      { solution: "fl = field_log.drop_duplicates()\nfl['collector'] = fl['collector'].str.title()\nresultado = fl.groupby('collector').size().reset_index(name='registros')", message: "title() sozinho não remove os espaços das pontas, e \"Ayla Musgo \" continua diferente de \"Ayla Musgo\". Use strip() antes." },
    ],
  },
  "py-cleaning-m2-e2": {
    skills: ["py.text-clean"],
    hints: [
      "Há três problemas em zone: espaços nas pontas, espaços duplicados no meio e maiúsculas, além da abreviação \"B. Norte\".",
      "str.replace com regex=True troca o padrão r\"\\s+\" por um espaço só. O replace de Series, com dicionário, troca valores inteiros.",
      "Depois do strip, replace de espaços e title, aplique z.replace({'B. Norte': 'Bosque Norte'}) e conte por zone.",
    ],
    explanation: "fl = field_log.drop_duplicates()\nz = fl['zone'].str.strip().str.replace(r'\\s+', ' ', regex=True).str.title()\nfl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})\nresultado = fl.groupby('zone').size().reset_index(name='registros')\n\nCada passo resolve um tipo de sujeira. O último replace atua no valor inteiro, por isso vem depois do title, quando o texto já está como \"B. Norte\".",
    commonErrors: [
      { solution: "fl = field_log.drop_duplicates()\nfl['zone'] = fl['zone'].str.strip().str.replace(r'\\s+', ' ', regex=True).str.title()\nresultado = fl.groupby('zone').size().reset_index(name='registros')", message: "Faltou trocar a abreviação: \"B. Norte\" continua como uma zona à parte. Substitua por \"Bosque Norte\" com replace." },
    ],
  },
  "py-cleaning-m2-e3": {
    skills: ["py.text-clean"],
    hints: [
      "São duas contagens de nomes distintos na mesma coluna collector: uma do jeito que está e outra depois de limpar.",
      "nunique() conta valores distintos. Aplique strip() e title() com o acessor .str antes de contar o depois.",
      "depois = field_log['collector'].str.strip().str.title().nunique()",
    ],
    explanation: "antes = field_log['collector'].nunique()\ndepois = field_log['collector'].str.strip().str.title().nunique()\nresultado = pd.DataFrame({'antes': [antes], 'depois': [depois]})\n\nA diferença entre antes e depois mostra quantos \"coletores\" eram só variações de escrita da mesma pessoa.",
    commonErrors: [
      { solution: "antes = field_log['collector'].nunique()\ndepois = field_log['collector'].str.title().nunique()\nresultado = pd.DataFrame({'antes': [antes], 'depois': [depois]})", message: "Faltou o strip(): os espaços nas pontas continuam separando nomes iguais. O depois pede strip() e title()." },
    ],
  },
  "py-cleaning-m2-e4": {
    skills: ["py.text-clean", "py.groupby"],
    hints: [
      "Agrupe pela espécie já padronizada, mas conte os textos ORIGINAIS de species dentro de cada grupo.",
      "nunique() sobre a coluna original conta quantas grafias diferentes caíram no mesmo nome padronizado.",
      "fl.groupby('padrao')['species'].nunique(), depois rename_axis('species') e reset_index(name='grafias').",
    ],
    explanation: "fl = field_log.drop_duplicates()\nfl['padrao'] = fl['species'].str.strip().str.capitalize()\nresultado = fl.groupby('padrao')['species'].nunique().rename_axis('species').reset_index(name='grafias')\n\nA chave do groupby é o nome limpo e a coluna contada é o texto bruto. nunique ignora repetições da mesma grafia.",
    commonErrors: [
      { solution: "fl = field_log.drop_duplicates()\nfl['padrao'] = fl['species'].str.strip().str.capitalize()\nresultado = fl.groupby('padrao')['species'].count().rename_axis('species').reset_index(name='grafias')", message: "count() conta os registros de cada espécie, repetindo a mesma grafia. Para grafias diferentes, use nunique()." },
    ],
  },
  "py-cleaning-m2-e5": {
    skills: ["py.text-clean", "py.groupby"],
    hints: [
      "Duas colunas precisam de limpeza antes da conta: collector (o grupo) e zone (o que será contado).",
      "Padronize as duas como nos exercícios anteriores e use nunique() para contar zonas diferentes por coletor.",
      "Depois de limpar, fl.groupby('collector')['zone'].nunique().reset_index(name='zonas').",
    ],
    explanation: "fl = field_log.drop_duplicates()\nfl['collector'] = fl['collector'].str.strip().str.title()\nz = fl['zone'].str.strip().str.replace(r'\\s+', ' ', regex=True).str.title()\nfl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})\nresultado = fl.groupby('collector')['zone'].nunique().reset_index(name='zonas')\n\nSem padronizar zone, \"Vale  Sombrio\" e \"Vale Sombrio\" contariam como duas zonas. nunique conta cada zona oficial uma vez por coletor.",
    commonErrors: [
      { solution: "fl = field_log.drop_duplicates()\nfl['collector'] = fl['collector'].str.strip().str.title()\nz = fl['zone'].str.strip().str.replace(r'\\s+', ' ', regex=True).str.title()\nfl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})\nresultado = fl.groupby('collector')['zone'].count().reset_index(name='zonas')", message: "count() conta os registros do coletor, não as zonas diferentes. Use nunique() para contar cada zona uma vez." },
    ],
  },
  "py-cleaning-m3-e1": {
    skills: ["py.type-convert", "py.text-clean"],
    hints: [
      "kg está como texto, com espaços sobrando, vírgula decimal e valores que não são número.",
      "pd.to_numeric converte texto em número, e errors=\"coerce\" transforma o que não der em NaN em vez de dar erro.",
      "Antes de converter, limpe: fl['kg'].str.strip().str.replace(',', '.'), e passe isso para pd.to_numeric(..., errors='coerce').",
    ],
    explanation: "fl = field_log.drop_duplicates()\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nresultado = fl[['log_id', 'kg']]\n\nO pandas só entende ponto como separador decimal, então \"12,5\" precisa virar \"12.5\". O coerce deixa textos como \"n/d\" como nulos.",
    commonErrors: [
      { solution: "fl = field_log.drop_duplicates()\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip(), errors='coerce')\nresultado = fl[['log_id', 'kg']]", message: "Sem trocar vírgula por ponto, pesos como \"12,5\" viram NaN no coerce. Use .str.replace(',', '.') antes de converter." },
    ],
  },
  "py-cleaning-m3-e2": {
    skills: ["py.pipeline", "py.type-convert", "py.text-clean"],
    hints: [
      "São quatro passos em ordem: tirar cópias, converter kg, descartar kg inválido e padronizar species. Só então agrupe.",
      "dropna(subset=[\"kg\"]) remove só as linhas sem kg. Para o formato do catálogo, capitalize() põe maiúscula só na primeira letra.",
      "fl['species'] = fl['species'].str.strip().str.capitalize() e groupby('species', as_index=False)['kg'].sum().",
    ],
    explanation: "fl = field_log.drop_duplicates()\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nfl = fl.dropna(subset=['kg'])\nfl['species'] = fl['species'].str.strip().str.capitalize()\nresultado = fl.groupby('species', as_index=False)['kg'].sum()\nresultado.columns = ['species', 'kg_total']\n\ncapitalize() gera \"Erva-de-orvalho\", como no catálogo. title() geraria \"Erva-De-Orvalho\", porque trata o hífen como início de palavra.",
    commonErrors: [
      { solution: "fl = field_log.drop_duplicates()\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nfl = fl.dropna(subset=['kg'])\nfl['species'] = fl['species'].str.strip().str.title()\nresultado = fl.groupby('species', as_index=False)['kg'].sum()", message: "title() põe maiúscula depois de cada hífen e gera \"Erva-De-Orvalho\", fora do formato do catálogo. Use capitalize()." },
    ],
  },
  "py-cleaning-m3-e3": {
    skills: ["py.type-convert", "py.mask", "py.nulls"],
    hints: [
      "Interessam os registros que TINHAM algo escrito em kg, mas cujo texto não virou número na conversão.",
      "São duas condições juntas: o original não é nulo (notna) e o convertido é nulo (isna). Combine com &.",
      "mask = fl['kg'].notna() & num.isna(); depois selecione log_id e kg e renomeie kg para kg_original.",
    ],
    explanation: "fl = field_log.drop_duplicates()\nnum = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nmask = fl['kg'].notna() & num.isna()\nresultado = fl[mask][['log_id', 'kg']].rename(columns={'kg': 'kg_original'})\n\nnum.isna() sozinho pegaria também os campos que já estavam vazios. A condição notna() no original deixa só os textos inválidos, como \"n/d\".",
    commonErrors: [
      { solution: "fl = field_log.drop_duplicates()\nnum = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nmask = num.isna()\nresultado = fl[mask][['log_id', 'kg']].rename(columns={'kg': 'kg_original'})", message: "num.isna() inclui os registros que já tinham kg vazio. Some a condição fl['kg'].notna() para ficar só com textos inválidos." },
    ],
  },
  "py-cleaning-m3-e4": {
    skills: ["py.nulls", "py.type-convert", "py.groupby"],
    hints: [
      "Dois tipos de nulo aqui: kg inválido, que deve sair da conta, e quality vazia, que vira o grupo \"sem nota\".",
      "dropna(subset=[\"kg\"]) remove só as linhas sem peso. fillna(\"sem nota\") preenche a quality. Depois, mean() por grupo.",
      "groupby('quality', as_index=False)['kg'].mean(), depois rename para kg_medio e round(2).",
    ],
    explanation: "fl = field_log.drop_duplicates()\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nfl = fl.dropna(subset=['kg'])\nfl['quality'] = fl['quality'].fillna('sem nota')\nresultado = fl.groupby('quality', as_index=False)['kg'].mean().rename(columns={'kg': 'kg_medio'}).round(2)\n\nDescartar os kg inválidos evita que eles puxem a média. Preencher quality mantém os registros sem nota como um grupo próprio.",
    commonErrors: [
      { solution: "fl = field_log.drop_duplicates()\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce').fillna(0)\nfl['quality'] = fl['quality'].fillna('sem nota')\nresultado = fl.groupby('quality', as_index=False)['kg'].mean().rename(columns={'kg': 'kg_medio'}).round(2)", message: "Preencher kg inválido com 0 conta esses registros como colheitas de 0 kg e derruba a média. Descarte-os com dropna." },
    ],
  },
  "py-cleaning-m3-e5": {
    skills: ["py.pipeline", "py.isin-between", "py.text-clean"],
    hints: [
      "O relatório junta tudo: cópias, kg em texto, nomes tortos e um filtro de qualidade antes da soma.",
      "isin([\"A\", \"B\"]) testa se o valor está na lista e dá False para nulos, então os sem nota saem sozinhos.",
      "Depois de limpar kg e collector, filtre fl[fl['quality'].isin(['A', 'B'])] e some kg por collector com round(2).",
    ],
    explanation: "fl = field_log.drop_duplicates()\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nfl = fl.dropna(subset=['kg'])\nfl['collector'] = fl['collector'].str.strip().str.title()\nfl = fl[fl['quality'].isin(['A', 'B'])]\nresultado = fl.groupby('collector', as_index=False)['kg'].sum().rename(columns={'kg': 'kg_total'}).round(2)\n\nisin devolve False para NaN, então a mesma máscara mantém A e B e descarta os sem nota. A ordem dos filtros não muda a soma.",
    commonErrors: [
      { solution: "fl = field_log.drop_duplicates()\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nfl = fl.dropna(subset=['kg'])\nfl['collector'] = fl['collector'].str.strip().str.title()\nresultado = fl.groupby('collector', as_index=False)['kg'].sum().round(2)", message: "Faltou o filtro de qualidade: registros com outras notas e sem nota entraram na soma. Mantenha só quality \"A\" ou \"B\" com isin." },
    ],
  },
  "py-cleaning-m4-e1": {
    skills: ["py.named-agg", "py.nulls", "py.type-convert"],
    hints: [
      "Por coletor, são duas contagens diferentes: todos os registros e só os que têm kg numérico.",
      "Em named aggregation, 'count' ignora nulos. Contar log_id dá todos os registros; contar kg convertido dá só os válidos.",
      "agg(registros=('log_id', 'count'), kg_validos=('kg', 'count')) depois de padronizar collector e converter kg.",
    ],
    explanation: "fl = field_log.drop_duplicates()\nfl['collector'] = fl['collector'].str.strip().str.title()\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nresultado = fl.groupby('collector', as_index=False).agg(registros=('log_id', 'count'), kg_validos=('kg', 'count'))\n\nComo pd.to_numeric com coerce deixa os inválidos como NaN, 'count' em kg conta exatamente os pesos válidos.",
    commonErrors: [
      { solution: "fl = field_log.drop_duplicates()\nfl['collector'] = fl['collector'].str.strip().str.title()\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nresultado = fl.groupby('collector', as_index=False).agg(registros=('log_id', 'count'), kg_validos=('kg', 'size'))", message: "'size' conta todas as linhas do grupo, inclusive kg nulo, e kg_validos fica igual a registros. Use 'count', que ignora nulos." },
    ],
  },
  "py-cleaning-m4-e2": {
    skills: ["py.nulls", "py.text-clean", "py.share-of-total"],
    hints: [
      "Por zona oficial, você quer a fração de registros cuja quality está vazia, em percentual.",
      "A média de uma coluna booleana é a proporção de True. Com sem_nota = quality.isna(), mean() por zona dá a fração.",
      "groupby('zone', as_index=False)['sem_nota'].mean(), multiplique por 100 e arredonde com round(1).",
    ],
    explanation: "fl = field_log.drop_duplicates()\nz = fl['zone'].str.strip().str.replace(r'\\s+', ' ', regex=True).str.title()\nfl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})\nfl['sem_nota'] = fl['quality'].isna()\nresultado = fl.groupby('zone', as_index=False)['sem_nota'].mean()\nresultado['sem_nota'] = (resultado['sem_nota'] * 100).round(1)\nresultado.columns = ['zone', 'pct_sem_nota']\n\nmean() sobre True/False calcula a proporção direto, sem precisar contar e dividir. Padronizar zone antes junta as grafias da mesma zona.",
    commonErrors: [
      { solution: "fl = field_log.drop_duplicates()\nz = fl['zone'].str.strip().str.replace(r'\\s+', ' ', regex=True).str.title()\nfl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})\nfl['sem_nota'] = fl['quality'].isna()\nresultado = fl.groupby('zone', as_index=False)['sem_nota'].sum()", message: "sum() dá a quantidade de registros sem nota, não o percentual. Use mean() e multiplique por 100." },
    ],
  },
  "py-cleaning-m4-e3": {
    skills: ["py.type-convert", "py.str-filter", "py.groupby"],
    hints: [
      "logged_on é texto no formato \"AAAA-MM-DD\", então o mês está nos primeiros caracteres.",
      "Fatiar com .str[:7] pega \"AAAA-MM\". kg ainda precisa da conversão completa para número antes da soma.",
      "Converta kg com strip, troca de vírgula e to_numeric, faça dropna(subset=['logged_on', 'kg']), crie mes e some kg por mes.",
    ],
    explanation: "fl = field_log.drop_duplicates()\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nfl = fl.dropna(subset=['logged_on', 'kg'])\nfl['mes'] = fl['logged_on'].str[:7]\nresultado = fl.groupby('mes', as_index=False)['kg'].sum()\nresultado['kg'] = resultado['kg'].round(2)\nresultado.columns = ['mes', 'kg_total']\n\n.str[:7] corta o texto da data no mês, sem converter para datetime. A conversão de kg com troca de vírgula garante que pesos como \"12,5\" entrem na soma.",
    commonErrors: [
      { solution: "fl = field_log.drop_duplicates()\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip(), errors='coerce')\nfl = fl.dropna(subset=['logged_on', 'kg'])\nfl['mes'] = fl['logged_on'].str[:7]\nresultado = fl.groupby('mes', as_index=False)['kg'].sum().round(2)", message: "Sem trocar vírgula por ponto, os pesos com vírgula viram NaN e somem da soma. Complete a conversão com .str.replace." },
    ],
  },
  "py-cleaning-m4-e4": {
    skills: ["py.top-n", "py.text-clean", "py.groupby"],
    hints: [
      "Depois de limpar e somar por zona e coletor, você quer só a linha de maior kg dentro de cada zona.",
      "Ordenar por kg de forma decrescente e manter a primeira linha de cada zona dá o maior de cada grupo.",
      "t.sort_values('kg', ascending=False).drop_duplicates('zone') mantém a primeira ocorrência de cada zona.",
    ],
    explanation: "fl = field_log.drop_duplicates()\nfl['collector'] = fl['collector'].str.strip().str.title()\nz = fl['zone'].str.strip().str.replace(r'\\s+', ' ', regex=True).str.title()\nfl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nt = fl.groupby(['zone', 'collector'], as_index=False)['kg'].sum()\nresultado = t.sort_values('kg', ascending=False).drop_duplicates('zone')\nresultado.columns = ['zone', 'collector', 'kg_total']\n\ndrop_duplicates mantém a primeira linha de cada zone, e com a ordenação decrescente essa é a de maior kg. Sem ascending=False, ficaria o menor.",
    commonErrors: [
      { solution: "fl = field_log.drop_duplicates()\nfl['collector'] = fl['collector'].str.strip().str.title()\nz = fl['zone'].str.strip().str.replace(r'\\s+', ' ', regex=True).str.title()\nfl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nt = fl.groupby(['zone', 'collector'], as_index=False)['kg'].sum()\nresultado = t.sort_values('kg').drop_duplicates('zone')", message: "sort_values ordena em ordem crescente por padrão, então drop_duplicates mantém o MENOR de cada zona. Use ascending=False." },
    ],
  },
  "py-cleaning-m4-e5": {
    skills: ["py.named-agg", "py.nulls", "py.pipeline"],
    hints: [
      "São quatro medidas por zona oficial, e cada uma trata os nulos de um jeito: kg inválido fica fora da soma e da média, mas o registro conta.",
      "sum() e mean() já ignoram NaN. Para pct_a, crie uma coluna booleana quality == 'A', em que os nulos viram False.",
      "agg(registros=('log_id', 'count'), kg_total=('kg', 'sum'), kg_medio=('kg', 'mean'), pct_a=('nota_a', 'mean')) e multiplique pct_a por 100.",
    ],
    explanation: "fl = field_log.drop_duplicates()\nz = fl['zone'].str.strip().str.replace(r'\\s+', ' ', regex=True).str.title()\nfl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nfl['nota_a'] = fl['quality'] == 'A'\nresultado = fl.groupby('zone', as_index=False).agg(registros=('log_id', 'count'), kg_total=('kg', 'sum'), kg_medio=('kg', 'mean'), pct_a=('nota_a', 'mean'))\nresultado['pct_a'] = resultado['pct_a'] * 100\nresultado = resultado.round(2)\n\nComo fl['quality'] == 'A' dá False para nulos, a média de nota_a usa todos os registros da zona como denominador. Deixar kg como NaN mantém a média só sobre os pesos válidos.",
    commonErrors: [
      { solution: "fl = field_log.drop_duplicates()\nz = fl['zone'].str.strip().str.replace(r'\\s+', ' ', regex=True).str.title()\nfl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce').fillna(0)\nfl['nota_a'] = fl['quality'] == 'A'\nresultado = fl.groupby('zone', as_index=False).agg(registros=('log_id', 'count'), kg_total=('kg', 'sum'), kg_medio=('kg', 'mean'), pct_a=('nota_a', 'mean'))\nresultado['pct_a'] = resultado['pct_a'] * 100\nresultado = resultado.round(2)", message: "O fillna(0) em kg faz os pesos inválidos entrarem na média como 0 e derruba kg_medio. Deixe-os como NaN, que mean() ignora." },
    ],
  },
  "py-cleaning-m5-e1": {
    skills: ["py.nulls", "py.type-convert"],
    hints: [
      "São duas contagens de kg ausente: os nulos de verdade na coluna bruta e os que só aparecem depois da conversão.",
      "isna() na coluna bruta não vê textos como \"n/d\". Depois de pd.to_numeric com coerce, esses textos também viram NaN.",
      "num = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce') e sem_kg_valido é num.isna().sum().",
    ],
    explanation: "fl = field_log.drop_duplicates()\nnulos_brutos = fl['kg'].isna().sum()\nnum = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nresultado = pd.DataFrame({'nulos_brutos': [nulos_brutos], 'sem_kg_valido': [num.isna().sum()]})\n\nUm texto como \"n/d\" não é nulo para o pandas, então isna() na coluna bruta subestima o problema. Só a conversão revela os nulos disfarçados.",
    commonErrors: [
      { solution: "fl = field_log.drop_duplicates()\nnulos_brutos = fl['kg'].isna().sum()\nnum = pd.to_numeric(fl['kg'], errors='coerce')\nresultado = pd.DataFrame({'nulos_brutos': [nulos_brutos], 'sem_kg_valido': [num.isna().sum()]})", message: "A conversão foi feita sem a limpeza: pesos com vírgula também viraram NaN e inflaram sem_kg_valido. Use strip e troque vírgula por ponto antes." },
    ],
  },
  "py-cleaning-m5-e2": {
    skills: ["py.text-clean", "py.debug", "py.type-convert"],
    hints: [
      "Compare as duas conversões: os registros procurados são NaN na versão do colega e número na versão correta.",
      "Series.replace sem .str troca só valores INTEIROS iguais a \",\". O .str.replace troca o caractere dentro de cada texto.",
      "certo = pd.to_numeric(limpo.str.replace(',', '.'), errors='coerce') e a máscara é colega.isna() & certo.notna().",
    ],
    explanation: "fl = field_log.drop_duplicates()\nlimpo = fl['kg'].str.strip()\ncolega = pd.to_numeric(limpo.replace(',', '.'), errors='coerce')\ncerto = pd.to_numeric(limpo.str.replace(',', '.'), errors='coerce')\nperdidos = colega.isna() & certo.notna()\nresultado = pd.DataFrame({'log_id': fl['log_id'], 'kg_original': fl['kg'], 'kg': certo})[perdidos]\n\nO replace da Series procura células cujo valor inteiro é \",\", então \"12,5\" passa intacto e vira NaN. A máscara combinada isola só os pesos que a correção salva.",
    commonErrors: [
      { solution: "fl = field_log.drop_duplicates()\nlimpo = fl['kg'].str.strip()\ncolega = pd.to_numeric(limpo.replace(',', '.'), errors='coerce')\ncerto = pd.to_numeric(limpo.str.replace(',', '.'), errors='coerce')\nperdidos = colega.isna()\nresultado = pd.DataFrame({'log_id': fl['log_id'], 'kg_original': fl['kg'], 'kg': certo})[perdidos]", message: "colega.isna() sozinho traz também os registros que nenhuma versão converte. Exija certo.notna() na mesma máscara." },
    ],
  },
  "py-cleaning-m5-e3": {
    skills: ["py.text-clean", "py.isin-between"],
    hints: [
      "Os nomes do catálogo estão em species[\"name\"], no formato \"Erva-de-orvalho\". Compare cada método com eles.",
      "isin() testa se cada texto está na lista do catálogo, e sum() sobre os True conta quantos casam.",
      "casam_cap = s.str.capitalize().isin(species['name']).sum(), no mesmo molde de casam_title.",
    ],
    explanation: "fl = field_log.drop_duplicates()\ns = fl['species'].str.strip()\ncasam_title = s.str.title().isin(species['name']).sum()\ncasam_cap = s.str.capitalize().isin(species['name']).sum()\nresultado = pd.DataFrame({'metodo': ['title', 'capitalize'], 'casam': [casam_title, casam_cap]})\n\ntitle() põe maiúscula após cada hífen (\"Erva-De-Orvalho\") e deixa de casar com o catálogo. capitalize() reproduz o formato oficial.",
    commonErrors: [
      { solution: "fl = field_log.drop_duplicates()\ns = fl['species']\ncasam_title = s.str.title().isin(species['name']).sum()\ncasam_cap = s.str.capitalize().isin(species['name']).sum()\nresultado = pd.DataFrame({'metodo': ['title', 'capitalize'], 'casam': [casam_title, casam_cap]})", message: "Faltou o strip(): textos com espaço nas pontas não casam com o catálogo em nenhum método. Tire os espaços antes." },
    ],
  },
  "py-cleaning-m5-e4": {
    skills: ["py.text-clean", "py.mask"],
    hints: [
      "Olhe as grafias de zone em field_log: a mesma zona aparece com espaços extras, maiúsculas diferentes e até abreviada. Só uma dessas grafias é exatamente igual ao texto procurado.",
      "Comparar com == devolve True/False por linha, e sum() conta os True. Padronize com strip, regex de espaços, title e replace.",
      "z = fl['zone'].str.strip().str.replace(r'\\s+', ' ', regex=True).str.title().replace({'B. Norte': 'Bosque Norte'}) e conte (z == 'Bosque Norte').",
    ],
    explanation: "fl = field_log.drop_duplicates()\ningenuo = (fl['zone'] == 'Bosque Norte').sum()\nz = fl['zone'].str.strip().str.replace(r'\\s+', ' ', regex=True).str.title().replace({'B. Norte': 'Bosque Norte'})\nresultado = pd.DataFrame({'ingenuo': [ingenuo], 'correto': [(z == 'Bosque Norte').sum()]})\n\nA comparação exata não perdoa espaço, maiúscula ou abreviação. Só depois da padronização todas as grafias de Bosque Norte contam.",
    commonErrors: [
      { solution: "fl = field_log.drop_duplicates()\ningenuo = (fl['zone'] == 'Bosque Norte').sum()\nz = fl['zone'].str.strip().str.replace(r'\\s+', ' ', regex=True).str.title()\nresultado = pd.DataFrame({'ingenuo': [ingenuo], 'correto': [(z == 'Bosque Norte').sum()]})", message: "Faltou trocar \"B. Norte\" por \"Bosque Norte\": os registros com a abreviação ficam fora do correto." },
    ],
  },
  "py-cleaning-m5-e5": {
    skills: ["py.nulls", "py.business-metric"],
    hints: [
      "Por quality são duas médias de kg: uma com os inválidos virando 0 e outra só com os pesos válidos.",
      "mean() ignora NaN sozinho, então a média certa é só não preencher nada. Junte as duas Series num DataFrame.",
      "certa = fl.groupby('quality')['kg'].mean() e pd.DataFrame({'media_errada': errada, 'media_certa': certa}).round(2) com reset_index.",
    ],
    explanation: "fl = field_log.drop_duplicates()\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nfl['quality'] = fl['quality'].fillna('sem nota')\nerrada = fl.assign(kg=fl['kg'].fillna(0)).groupby('quality')['kg'].mean()\ncerta = fl.groupby('quality')['kg'].mean()\nresultado = pd.DataFrame({'media_errada': errada, 'media_certa': certa}).round(2).rename_axis('quality').reset_index()\n\nPreencher com 0 transforma \"não sei o peso\" em \"pesou zero\" e puxa a média para baixo. Deixar NaN faz mean() usar só os valores conhecidos.",
    commonErrors: [
      { solution: "fl = field_log.drop_duplicates()\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nerrada = fl.assign(kg=fl['kg'].fillna(0)).groupby('quality')['kg'].mean()\ncerta = fl.groupby('quality')['kg'].mean()\nresultado = pd.DataFrame({'media_errada': errada, 'media_certa': certa}).round(2).rename_axis('quality').reset_index()", message: "Faltou preencher quality nula com \"sem nota\": o groupby descarta esses registros e o grupo some do resultado." },
    ],
  },
} satisfies AidMap
