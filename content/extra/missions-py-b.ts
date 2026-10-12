import type { ContentExtra } from './apply.ts'

const K = 'kingdom'
const F = 'forest'

/** Two new missions per stage: an applied business case and a pitfalls mission. */
export const extra: ContentExtra = {
  missions: {
    // -------------------------------------------------------------------------
    // 6. Limpeza
    // -------------------------------------------------------------------------
    'py-cleaning': [
      {
        title: 'O Relatório do Pântano',
        briefing: 'O mestre da guilda vai levar o caderno de campo ao Conselho e quer um relatório confiável por coletor, zona e mês. Limpe, conte e resuma, sem deixar a lama do field_log contaminar os números.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'python', dataset: F, difficulty: 'medium',
            prompt: 'Sem as duplicatas exatas de field_log, padronize collector (strip + title) e converta kg para número (strip, vírgula vira ponto, pd.to_numeric com errors="coerce"). Para cada coletor, devolva collector, registros (quantidade de registros) e kg_validos (quantos registros têm kg numérico válido).',
            expectedColumns: ['collector', 'registros', 'kg_validos'],
            starter: "fl = field_log.drop_duplicates()\nfl['collector'] = fl['collector'].str.strip().str.title()\nfl['kg'] = pd.to_numeric(..., errors='coerce')\nresultado = fl.groupby('collector', as_index=False).agg(...)",
            solution: "fl = field_log.drop_duplicates()\nfl['collector'] = fl['collector'].str.strip().str.title()\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nresultado = fl.groupby('collector', as_index=False).agg(registros=('log_id', 'count'), kg_validos=('kg', 'count'))",
          },
          {
            kind: 'python', dataset: F, difficulty: 'medium',
            prompt: 'Em qual zona os coletores mais esquecem de dar nota? Sem as duplicatas exatas, padronize zone para os nomes oficiais (strip, espaços repetidos viram um só, title e "B. Norte" vira "Bosque Norte") e calcule, por zona, o percentual (0 a 100, arredondado a 1 casa) de registros com quality nula. Devolva zone e pct_sem_nota.',
            expectedColumns: ['zone', 'pct_sem_nota'],
            starter: "fl = field_log.drop_duplicates()\nz = fl['zone'].str.strip().str.replace(r'\\s+', ' ', regex=True).str.title()\nfl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})\nfl['sem_nota'] = fl['quality'].isna()\nresultado = ...",
            solution: "fl = field_log.drop_duplicates()\nz = fl['zone'].str.strip().str.replace(r'\\s+', ' ', regex=True).str.title()\nfl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})\nfl['sem_nota'] = fl['quality'].isna()\nresultado = fl.groupby('zone', as_index=False)['sem_nota'].mean()\nresultado['sem_nota'] = (resultado['sem_nota'] * 100).round(1)\nresultado.columns = ['zone', 'pct_sem_nota']",
          },
          {
            kind: 'python', dataset: F, difficulty: 'medium',
            prompt: 'A data do caderno (logged_on) está guardada como texto "AAAA-MM-DD". Sem as duplicatas exatas, converta kg para número (como antes), descarte os registros sem data ou sem kg válido e use os 7 primeiros caracteres de logged_on (.str[:7]) como mês. Devolva mes e kg_total (soma de kg, arredondada a 2 casas).',
            expectedColumns: ['mes', 'kg_total'],
            starter: "fl = field_log.drop_duplicates()\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nfl = fl.dropna(subset=[...])\nfl['mes'] = fl['logged_on'].str[:7]\nresultado = ...",
            solution: "fl = field_log.drop_duplicates()\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nfl = fl.dropna(subset=['logged_on', 'kg'])\nfl['mes'] = fl['logged_on'].str[:7]\nresultado = fl.groupby('mes', as_index=False)['kg'].sum()\nresultado['kg'] = resultado['kg'].round(2)\nresultado.columns = ['mes', 'kg_total']",
          },
          {
            kind: 'python', dataset: F, difficulty: 'hard',
            prompt: 'Quem é o coletor que mais pesou em cada zona? Sem as duplicatas exatas, padronize collector (strip + title) e zone (nomes oficiais, como antes), converta kg para número e some kg por zona e coletor. Devolva zone, collector e kg_total apenas do coletor com maior kg_total de cada zona (uma linha por zona).',
            expectedColumns: ['zone', 'collector', 'kg_total'],
            starter: "fl = field_log.drop_duplicates()\n# padronize collector, zone e kg\nt = fl.groupby(['zone', 'collector'], as_index=False)['kg'].sum()\nresultado = ...",
            solution: "fl = field_log.drop_duplicates()\nfl['collector'] = fl['collector'].str.strip().str.title()\nz = fl['zone'].str.strip().str.replace(r'\\s+', ' ', regex=True).str.title()\nfl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nt = fl.groupby(['zone', 'collector'], as_index=False)['kg'].sum()\nresultado = t.sort_values('kg', ascending=False).drop_duplicates('zone')\nresultado.columns = ['zone', 'collector', 'kg_total']",
          },
          {
            kind: 'python', dataset: F, difficulty: 'hard',
            prompt: 'Relatório final do caderno, por zona oficial: sem as duplicatas exatas, padronize zone e converta kg para número. Devolva zone, registros (quantidade de registros), kg_total (soma dos kg válidos), kg_medio (média dos kg válidos) e pct_a (percentual, de 0 a 100, de registros com quality "A" entre TODOS os registros da zona, inclusive os sem nota). Arredonde tudo a 2 casas.',
            expectedColumns: ['zone', 'registros', 'kg_total', 'kg_medio', 'pct_a'],
            starter: "fl = field_log.drop_duplicates()\n# padronize zone, converta kg, crie a coluna nota_a (True/False)\nresultado = fl.groupby('zone', as_index=False).agg(...)",
            solution: "fl = field_log.drop_duplicates()\nz = fl['zone'].str.strip().str.replace(r'\\s+', ' ', regex=True).str.title()\nfl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nfl['nota_a'] = fl['quality'] == 'A'\nresultado = fl.groupby('zone', as_index=False).agg(registros=('log_id', 'count'), kg_total=('kg', 'sum'), kg_medio=('kg', 'mean'), pct_a=('nota_a', 'mean'))\nresultado['pct_a'] = resultado['pct_a'] * 100\nresultado = resultado.round(2)",
          },
        ],
      },
      {
        title: 'Armadilhas da Lama',
        briefing: 'No pântano, o que parece limpo engana: nulos disfarçados de texto, replace que não substitui, title que estraga nomes. Caia em cada armadilha de propósito e saia dela com o número certo.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'python', dataset: F, difficulty: 'medium',
            prompt: 'Nulo disfarçado: sem as duplicatas exatas, compare quantos registros têm kg nulo segundo isna() na coluna bruta (nulos_brutos) com quantos ficam sem kg válido depois da conversão completa (strip, vírgula vira ponto, pd.to_numeric com errors="coerce"), que pega também textos como "n/d" (sem_kg_valido). Devolva um DataFrame de uma linha com nulos_brutos e sem_kg_valido.',
            expectedColumns: ['nulos_brutos', 'sem_kg_valido'],
            starter: "fl = field_log.drop_duplicates()\nnulos_brutos = fl['kg'].isna().sum()\nnum = pd.to_numeric(..., errors='coerce')\nresultado = pd.DataFrame({'nulos_brutos': [nulos_brutos], 'sem_kg_valido': [...]})",
            solution: "fl = field_log.drop_duplicates()\nnulos_brutos = fl['kg'].isna().sum()\nnum = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nresultado = pd.DataFrame({'nulos_brutos': [nulos_brutos], 'sem_kg_valido': [num.isna().sum()]})",
          },
          {
            kind: 'python', dataset: F, difficulty: 'medium',
            prompt: 'Um colega converteu kg com fl["kg"].str.strip().replace(",", ".") (sem o .str antes do replace) e alguns pesos viraram NaN no pd.to_numeric. Sem as duplicatas exatas, encontre os registros que a versão do colega perde mas a versão correta (com .str.replace) converte. Devolva log_id, kg_original (o texto original) e kg (o valor correto).',
            expectedColumns: ['log_id', 'kg_original', 'kg'],
            starter: "fl = field_log.drop_duplicates()\nlimpo = fl['kg'].str.strip()\ncolega = pd.to_numeric(limpo.replace(',', '.'), errors='coerce')\ncerto = ...\nresultado = ...",
            solution: "fl = field_log.drop_duplicates()\nlimpo = fl['kg'].str.strip()\ncolega = pd.to_numeric(limpo.replace(',', '.'), errors='coerce')\ncerto = pd.to_numeric(limpo.str.replace(',', '.'), errors='coerce')\nperdidos = colega.isna() & certo.notna()\nresultado = pd.DataFrame({'log_id': fl['log_id'], 'kg_original': fl['kg'], 'kg': certo})[perdidos]",
          },
          {
            kind: 'python', dataset: F, difficulty: 'medium',
            prompt: 'title() ou capitalize()? Sem as duplicatas exatas, tire os espaços das pontas de species e conte quantos registros passam a casar exatamente com um nome do catálogo (species["name"], use isin) em cada método: strip + title e strip + capitalize. Devolva metodo ("title" ou "capitalize") e casam.',
            expectedColumns: ['metodo', 'casam'],
            starter: "fl = field_log.drop_duplicates()\ns = fl['species'].str.strip()\ncasam_title = s.str.title().isin(species['name']).sum()\ncasam_cap = ...\nresultado = pd.DataFrame({'metodo': ['title', 'capitalize'], 'casam': [...]})",
            solution: "fl = field_log.drop_duplicates()\ns = fl['species'].str.strip()\ncasam_title = s.str.title().isin(species['name']).sum()\ncasam_cap = s.str.capitalize().isin(species['name']).sum()\nresultado = pd.DataFrame({'metodo': ['title', 'capitalize'], 'casam': [casam_title, casam_cap]})",
          },
          {
            kind: 'python', dataset: F, difficulty: 'hard',
            prompt: 'Quantos registros (sem as duplicatas exatas) são da zona Bosque Norte? Calcule o jeito ingênuo, comparando a coluna bruta com == "Bosque Norte" (ingenuo), e o jeito correto, depois de padronizar zone para os nomes oficiais (strip, espaços repetidos viram um só, title e "B. Norte" vira "Bosque Norte") (correto). Devolva um DataFrame de uma linha com ingenuo e correto.',
            expectedColumns: ['ingenuo', 'correto'],
            starter: "fl = field_log.drop_duplicates()\ningenuo = (fl['zone'] == 'Bosque Norte').sum()\nz = ...\nresultado = pd.DataFrame({'ingenuo': [ingenuo], 'correto': [...]})",
            solution: "fl = field_log.drop_duplicates()\ningenuo = (fl['zone'] == 'Bosque Norte').sum()\nz = fl['zone'].str.strip().str.replace(r'\\s+', ' ', regex=True).str.title().replace({'B. Norte': 'Bosque Norte'})\nresultado = pd.DataFrame({'ingenuo': [ingenuo], 'correto': [(z == 'Bosque Norte').sum()]})",
          },
          {
            kind: 'python', dataset: F, difficulty: 'hard',
            prompt: 'O colega preencheu os kg inválidos com 0 antes de tirar a média, e o peso médio despencou. Sem as duplicatas exatas, converta kg para número (como antes) e preencha quality nula com "sem nota". Por quality, devolva quality, media_errada (média de kg depois de fillna(0)) e media_certa (média só dos kg válidos), arredondadas a 2 casas.',
            expectedColumns: ['quality', 'media_errada', 'media_certa'],
            starter: "fl = field_log.drop_duplicates()\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nfl['quality'] = fl['quality'].fillna('sem nota')\nerrada = fl.assign(kg=fl['kg'].fillna(0)).groupby('quality')['kg'].mean()\ncerta = ...\nresultado = ...",
            solution: "fl = field_log.drop_duplicates()\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nfl['quality'] = fl['quality'].fillna('sem nota')\nerrada = fl.assign(kg=fl['kg'].fillna(0)).groupby('quality')['kg'].mean()\ncerta = fl.groupby('quality')['kg'].mean()\nresultado = pd.DataFrame({'media_errada': errada, 'media_certa': certa}).round(2).rename_axis('quality').reset_index()",
          },
        ],
      },
    ],

    // -------------------------------------------------------------------------
    // 7. Merge
    // -------------------------------------------------------------------------
    'py-merge': [
      {
        title: 'O Mapa das Raízes',
        briefing: 'O Conselho pediu um mapa de quem gera valor: guildas, coletores fora de casa, vendedores, lojas e devoluções do reino. Nenhuma tabela responde sozinha; as respostas estão nas junções.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'python', dataset: F, difficulty: 'medium',
            prompt: 'Junte harvests com collectors (para a guild) e com species (para a category). Devolva guild, category e valor (soma de value, arredondada a 2 casas), uma linha por combinação existente.',
            expectedColumns: ['guild', 'category', 'valor'],
            starter: "m = (harvests\n     .merge(collectors[['collector_id', 'guild']], on='collector_id')\n     .merge(...))\nresultado = ...",
            solution: "m = harvests.merge(collectors[['collector_id', 'guild']], on='collector_id').merge(species[['species_id', 'category']], on='species_id')\nresultado = m.groupby(['guild', 'category'], as_index=False)['value'].sum().round(2)\nresultado.columns = ['guild', 'category', 'valor']",
          },
          {
            kind: 'python', dataset: F, difficulty: 'medium',
            prompt: 'Quem colhe longe de casa? Junte harvests com collectors (name e home_zone) e calcule, para cada coletor, o percentual (0 a 100, 2 casas) das suas colheitas feitas numa zona diferente da sua home_zone. Devolva name e pct_fora.',
            expectedColumns: ['name', 'pct_fora'],
            starter: "m = harvests.merge(collectors[['collector_id', 'name', 'home_zone']], on='collector_id')\nm['fora'] = ...\nresultado = ...",
            solution: "m = harvests.merge(collectors[['collector_id', 'name', 'home_zone']], on='collector_id')\nm['fora'] = m['zone'] != m['home_zone']\nresultado = m.groupby('name', as_index=False)['fora'].mean()\nresultado['fora'] = (resultado['fora'] * 100).round(2)\nresultado.columns = ['name', 'pct_fora']",
          },
          {
            kind: 'python', dataset: K, difficulty: 'medium',
            prompt: 'No reino, junte sales com sellers e com stores para ver o faturamento de cada vendedor com o nome da sua loja. sellers e stores têm a coluna name: use suffixes (ou renomeie) para não confundir. Devolva vendedor (nome do vendedor), loja (nome da loja) e faturamento (soma de total).',
            expectedColumns: ['vendedor', 'loja', 'faturamento'],
            starter: "m = (sales\n     .merge(sellers[['seller_id', 'name']], on='seller_id')\n     .merge(stores[['store_id', 'name']], on='store_id', suffixes=(...)))\nresultado = ...",
            solution: "m = sales.merge(sellers[['seller_id', 'name']], on='seller_id').merge(stores[['store_id', 'name']], on='store_id', suffixes=('_vendedor', '_loja'))\nresultado = m.groupby(['name_vendedor', 'name_loja'], as_index=False)['total'].sum()\nresultado.columns = ['vendedor', 'loja', 'faturamento']",
          },
          {
            kind: 'python', dataset: K, difficulty: 'hard',
            prompt: 'O tesoureiro quer saber qual tier de cliente mais devolve dinheiro. Junte sales com customers (tier) e, por tier, calcule o faturamento (soma de total) e, separadamente, as devoluções (returns ligadas às vendas): devolucoes (quantidade) e reembolso (soma de refund). Junte os dois resumos e devolva tier, devolucoes, reembolso e pct_reembolsado (reembolso / faturamento * 100, 2 casas).',
            expectedColumns: ['tier', 'devolucoes', 'reembolso', 'pct_reembolsado'],
            starter: "st = sales.merge(customers[['customer_id', 'tier']], on='customer_id')\nfat = st.groupby('tier', as_index=False)['total'].sum()\ndev = returns.merge(st[['sale_id', 'tier']], on='sale_id').groupby('tier', as_index=False).agg(...)\nresultado = ...",
            solution: "st = sales.merge(customers[['customer_id', 'tier']], on='customer_id')\nfat = st.groupby('tier', as_index=False)['total'].sum()\ndev = returns.merge(st[['sale_id', 'tier']], on='sale_id').groupby('tier', as_index=False).agg(devolucoes=('return_id', 'count'), reembolso=('refund', 'sum'))\nm = fat.merge(dev, on='tier', how='left')\nm['pct_reembolsado'] = (100 * m['reembolso'] / m['total']).round(2)\nresultado = m[['tier', 'devolucoes', 'reembolso', 'pct_reembolsado']]",
          },
          {
            kind: 'python', dataset: K, difficulty: 'hard',
            prompt: 'Quanto cada loja depende dos clientes "ouro"? Junte sales com customers (tier) e stores (name) e calcule, para cada loja, o percentual (0 a 100, 2 casas) do seu faturamento (soma de total) que veio de clientes do tier "ouro". Devolva name (nome da loja) e pct_ouro.',
            expectedColumns: ['name', 'pct_ouro'],
            starter: "m = sales.merge(customers[['customer_id', 'tier']], on='customer_id').merge(stores[['store_id', 'name']], on='store_id')\nm['ouro'] = m['total'].where(m['tier'] == 'ouro', 0)\nresultado = ...",
            solution: "m = sales.merge(customers[['customer_id', 'tier']], on='customer_id').merge(stores[['store_id', 'name']], on='store_id')\nm['ouro'] = m['total'].where(m['tier'] == 'ouro', 0)\ng = m.groupby('name', as_index=False)[['ouro', 'total']].sum()\ng['pct_ouro'] = (100 * g['ouro'] / g['total']).round(2)\nresultado = g[['name', 'pct_ouro']]",
          },
        ],
      },
      {
        title: 'As Raízes Traiçoeiras',
        briefing: 'Uma junção errada não dá erro: ela duplica dinheiro, some com linhas ou deixa de casar nomes. Cada missão aqui começa com o código de um colega que caiu numa armadilha.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'python', dataset: K, difficulty: 'medium',
            prompt: 'Para pegar o nome do vendedor, um colega juntou sales com sellers usando só store_id (cada loja tem 2 vendedores) e o faturamento dobrou. Calcule total_errado (soma de total depois do merge por store_id) e total_certo (soma de total depois do merge pela chave certa, seller_id). Devolva um DataFrame de uma linha com total_errado e total_certo.',
            expectedColumns: ['total_errado', 'total_certo'],
            starter: "errado = sales.merge(sellers[['store_id', 'name']], on='store_id')\ncerto = sales.merge(sellers[['seller_id', 'name']], on=...)\nresultado = pd.DataFrame({'total_errado': [...], 'total_certo': [...]})",
            solution: "errado = sales.merge(sellers[['store_id', 'name']], on='store_id')\ncerto = sales.merge(sellers[['seller_id', 'name']], on='seller_id')\nresultado = pd.DataFrame({'total_errado': [errado['total'].sum()], 'total_certo': [certo['total'].sum()]})",
          },
          {
            kind: 'python', dataset: F, difficulty: 'medium',
            prompt: 'O merge interno de harvests com species some com as colheitas de espécies fora do catálogo, e o valor total da floresta encolhe. Calcule o valor colhido (soma de value, 2 casas) por category mantendo TODAS as colheitas: as que não têm espécie no catálogo entram na categoria "Sem catálogo". Devolva category e valor.',
            expectedColumns: ['category', 'valor'],
            starter: "m = harvests.merge(species[['species_id', 'category']], on='species_id')  # o colega usou o merge interno\nresultado = m.groupby('category', as_index=False)['value'].sum()",
            solution: "m = harvests.merge(species[['species_id', 'category']], on='species_id', how='left')\nm['category'] = m['category'].fillna('Sem catálogo')\nresultado = m.groupby('category', as_index=False)['value'].sum().round(2)\nresultado.columns = ['category', 'valor']",
          },
          {
            kind: 'python', dataset: F, difficulty: 'medium',
            prompt: 'Chave suja não casa: juntar field_log direto com collectors pelo nome perde a maior parte dos registros, porque o caderno tem espaços e maiúsculas tortas. Sem as duplicatas exatas, padronize collector (strip + title), junte com collectors (left_on="collector", right_on="name") para obter a guild e conte os registros por guilda. Devolva guild e registros.',
            expectedColumns: ['guild', 'registros'],
            starter: "fl = field_log.drop_duplicates()\n# sem padronizar, poucos nomes casam:\nm = fl.merge(collectors[['name', 'guild']], left_on='collector', right_on='name')\nresultado = m.groupby('guild').size().reset_index(name='registros')",
            solution: "fl = field_log.drop_duplicates()\nfl['collector'] = fl['collector'].str.strip().str.title()\nm = fl.merge(collectors[['name', 'guild']], left_on='collector', right_on='name')\nresultado = m.groupby('guild').size().reset_index(name='registros')",
          },
          {
            kind: 'python', dataset: K, difficulty: 'hard',
            prompt: 'A planilha de metas chegou com store_id como texto, e o merge com o faturamento falha ("You are trying to merge on int64 and object columns"). Use a tabela do código inicial, converta store_id para inteiro e compare com o faturamento real (soma de total por store_id). Devolva store_id, faturamento, meta e pct_meta (faturamento / meta * 100, 2 casas).',
            expectedColumns: ['store_id', 'faturamento', 'meta', 'pct_meta'],
            context: { table: { caption: 'Metas do semestre (store_id veio como texto)', columns: ['store_id', 'meta'], rows: [['1', 5000], ['2', 6500], ['3', 8000], ['4', 6000], ['5', 5500], ['6', 4500]] } },
            starter: "metas = pd.DataFrame({'store_id': ['1', '2', '3', '4', '5', '6'], 'meta': [5000, 6500, 8000, 6000, 5500, 4500]})\nfat = sales.groupby('store_id', as_index=False)['total'].sum()\nm = fat.merge(metas, on='store_id')  # erro: int64 x object\nresultado = ...",
            solution: "metas = pd.DataFrame({'store_id': ['1', '2', '3', '4', '5', '6'], 'meta': [5000, 6500, 8000, 6000, 5500, 4500]})\nmetas['store_id'] = metas['store_id'].astype(int)\nfat = sales.groupby('store_id', as_index=False)['total'].sum()\nm = fat.merge(metas, on='store_id')\nm['pct_meta'] = (100 * m['total'] / m['meta']).round(2)\nresultado = m[['store_id', 'total', 'meta', 'pct_meta']]\nresultado.columns = ['store_id', 'faturamento', 'meta', 'pct_meta']",
          },
          {
            kind: 'python', dataset: F, difficulty: 'hard',
            prompt: 'Para TODOS os coletores de collectors, conte as colheitas de espécies da categoria "Resina" (quem não colheu resina aparece com 0). O colega fez o merge left e só DEPOIS filtrou category == "Resina", e o filtro apagou quem não tinha par. Filtre as colheitas antes e só então junte. Devolva collector_id, name e colheitas_resina.',
            expectedColumns: ['collector_id', 'name', 'colheitas_resina'],
            starter: "m = collectors[['collector_id', 'name']].merge(harvests, on='collector_id', how='left').merge(species[['species_id', 'category']], on='species_id', how='left')\nm = m[m['category'] == 'Resina']  # o filtro depois do left some com quem tem 0\nresultado = m.groupby(['collector_id', 'name']).size().reset_index(name='colheitas_resina')",
            solution: "r = harvests.merge(species[['species_id', 'category']], on='species_id')\nr = r[r['category'] == 'Resina']\nqtd = r.groupby('collector_id').size().reset_index(name='colheitas_resina')\nm = collectors[['collector_id', 'name']].merge(qtd, on='collector_id', how='left')\nm['colheitas_resina'] = m['colheitas_resina'].fillna(0)\nresultado = m",
          },
        ],
      },
    ],

    // -------------------------------------------------------------------------
    // 8. Datas
    // -------------------------------------------------------------------------
    'py-dates': [
      {
        title: 'O Calendário dos Alquimistas',
        briefing: 'Os alquimistas e o tesoureiro do reino querem respostas sobre o tempo: quando os pedidos atrasam, há quanto tempo cada um sumiu e quanto demora uma devolução. Cada pergunta mistura datas com o que você já domina.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'python', dataset: F, difficulty: 'medium',
            prompt: 'Pedir em certo dia da semana atrasa a entrega? Para os pedidos entregues de orders, calcule o prazo em dias (delivered_on - ordered_on) e a média por dia da semana de ordered_on (dt.dayofweek, 0 = segunda). Devolva dia_semana e prazo_medio (2 casas).',
            expectedColumns: ['dia_semana', 'prazo_medio'],
            starter: "e = orders[orders['status'] == 'entregue'].copy()\ne['dia_semana'] = e['ordered_on'].dt....\ne['dias'] = ...\nresultado = ...",
            solution: "e = orders[orders['status'] == 'entregue'].copy()\ne['dia_semana'] = e['ordered_on'].dt.dayofweek\ne['dias'] = (e['delivered_on'] - e['ordered_on']).dt.days\nresultado = e.groupby('dia_semana', as_index=False)['dias'].mean().round(2)\nresultado.columns = ['dia_semana', 'prazo_medio']",
          },
          {
            kind: 'python', dataset: F, difficulty: 'medium',
            prompt: 'Há quanto tempo cada coletor trabalha na temporada? Para cada coletor de harvests, ache a primeira e a última harvest_date e calcule dias_ativo (última - primeira, em dias). Junte com collectors para mostrar o nome. Devolva name, primeira, ultima e dias_ativo.',
            expectedColumns: ['name', 'primeira', 'ultima', 'dias_ativo'],
            starter: "g = harvests.groupby('collector_id', as_index=False).agg(primeira=('harvest_date', 'min'), ultima=(...))\ng['dias_ativo'] = ...\nresultado = ...",
            solution: "g = harvests.groupby('collector_id', as_index=False).agg(primeira=('harvest_date', 'min'), ultima=('harvest_date', 'max'))\ng['dias_ativo'] = (g['ultima'] - g['primeira']).dt.days\nm = g.merge(collectors[['collector_id', 'name']], on='collector_id')\nresultado = m[['name', 'primeira', 'ultima', 'dias_ativo']]",
          },
          {
            kind: 'python', dataset: F, difficulty: 'hard',
            prompt: 'No caderno de campo, logged_on é texto. Sem as duplicatas exatas, padronize collector (strip + title), converta logged_on com pd.to_datetime (as datas vazias viram NaT) e calcule, para cada coletor, quantos dias se passaram do seu último registro até 2026-05-31. Devolva collector e dias_sem_registro.',
            expectedColumns: ['collector', 'dias_sem_registro'],
            starter: "fl = field_log.drop_duplicates()\nfl['collector'] = fl['collector'].str.strip().str.title()\nfl['logged_on'] = pd.to_datetime(fl['logged_on'])\nultimo = ...\nresultado = ...",
            solution: "fl = field_log.drop_duplicates()\nfl['collector'] = fl['collector'].str.strip().str.title()\nfl['logged_on'] = pd.to_datetime(fl['logged_on'])\nu = fl.groupby('collector', as_index=False)['logged_on'].max()\nu['dias_sem_registro'] = (pd.Timestamp('2026-05-31') - u['logged_on']).dt.days\nresultado = u[['collector', 'dias_sem_registro']]",
          },
          {
            kind: 'python', dataset: K, difficulty: 'hard',
            prompt: 'Quanto tempo os clientes levam para devolver? Junte returns com sales (sale_date) e products (category) e calcule, para cada devolução, os dias entre sale_date e returned_on. Devolva category e dias_medio (média por categoria, 2 casas).',
            expectedColumns: ['category', 'dias_medio'],
            starter: "m = (returns\n     .merge(sales[['sale_id', 'sale_date', 'product_id']], on='sale_id')\n     .merge(products[['product_id', 'category']], on='product_id'))\nm['dias'] = ...\nresultado = ...",
            solution: "m = returns.merge(sales[['sale_id', 'sale_date', 'product_id']], on='sale_id').merge(products[['product_id', 'category']], on='product_id')\nm['dias'] = (m['returned_on'] - m['sale_date']).dt.days\nresultado = m.groupby('category', as_index=False)['dias'].mean().round(2)\nresultado.columns = ['category', 'dias_medio']",
          },
          {
            kind: 'python', dataset: K, difficulty: 'hard',
            prompt: 'Recência por tier: para cada cliente que comprou, calcule há quantos dias foi a sua compra mais recente na data de referência 2026-06-30 (referência - última sale_date). Junte com customers e devolva tier e recencia_media (média em dias, 2 casas).',
            expectedColumns: ['tier', 'recencia_media'],
            starter: "u = sales.groupby('customer_id', as_index=False)['sale_date'].max()\nu['recencia'] = ...\nresultado = ...",
            solution: "u = sales.groupby('customer_id', as_index=False)['sale_date'].max()\nu['recencia'] = (pd.Timestamp('2026-06-30') - u['sale_date']).dt.days\nm = u.merge(customers[['customer_id', 'tier']], on='customer_id')\nresultado = m.groupby('tier', as_index=False)['recencia'].mean().round(2)\nresultado.columns = ['tier', 'recencia_media']",
          },
        ],
      },
      {
        title: 'As Armadilhas da Ampulheta',
        briefing: 'O tempo engana quem conta rápido: fins de semana com número errado, limites de mês que escapam, meses de tamanhos diferentes e semanas vazias que somem. Cada armadilha aqui já pegou muito analista.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'python', dataset: F, difficulty: 'medium',
            prompt: 'Um colega contou as colheitas de fim de semana com dt.dayofweek em [6, 7], achando que a semana vai de 1 a 7. Em dt.dayofweek, segunda é 0 e domingo é 6. Conte as colheitas de harvests feitas no sábado ou no domingo do jeito certo e calcule o percentual (0 a 100, 2 casas) sobre o total de colheitas. Devolva um DataFrame de uma linha com colheitas_fds e pct_fds.',
            expectedColumns: ['colheitas_fds', 'pct_fds'],
            starter: "d = harvests['harvest_date'].dt.dayofweek\nfds = d.isin([6, 7])  # o colega errou a numeração\nresultado = pd.DataFrame({'colheitas_fds': [fds.sum()], 'pct_fds': [...]})",
            solution: "d = harvests['harvest_date'].dt.dayofweek\nfds = d.isin([5, 6])\nresultado = pd.DataFrame({'colheitas_fds': [fds.sum()], 'pct_fds': [round(fds.mean() * 100, 2)]})",
          },
          {
            kind: 'python', dataset: F, difficulty: 'medium',
            prompt: 'Para filtrar março, um colega usou harvest_date > "2026-03-01" e harvest_date < "2026-03-31" e perdeu as colheitas dos dias 1 e 31. Filtre março inteiro (do dia 1 ao dia 31, inclusive) e devolva um DataFrame de uma linha com colheitas (quantidade) e valor (soma de value, 2 casas).',
            expectedColumns: ['colheitas', 'valor'],
            starter: "h = harvests[(harvests['harvest_date'] > '2026-03-01') & (harvests['harvest_date'] < '2026-03-31')]  # limites errados\nresultado = pd.DataFrame({'colheitas': [len(h)], 'valor': [round(h['value'].sum(), 2)]})",
            solution: "h = harvests[harvests['harvest_date'].between('2026-03-01', '2026-03-31')]\nresultado = pd.DataFrame({'colheitas': [len(h)], 'valor': [round(h['value'].sum(), 2)]})",
          },
          {
            kind: 'python', dataset: F, difficulty: 'medium',
            prompt: 'Empilhe harvests_2025 (jul-dez/2025) e harvests (jan-jun/2026) e calcule o valor colhido (soma de value, 2 casas) por mês. Agrupar por dt.month poria janeiro de 2026 antes de julho de 2025: use o mês com ano (texto "AAAA-MM"). Devolva mes e valor em ordem cronológica.',
            expectedColumns: ['mes', 'valor'],
            ordered: true,
            starter: "todas = pd.concat([harvests_2025, harvests], ignore_index=True)\ntodas['mes'] = todas['harvest_date'].dt.month  # perde o ano\nresultado = todas.groupby('mes', as_index=False)['value'].sum()",
            solution: "todas = pd.concat([harvests_2025, harvests], ignore_index=True)\ntodas['mes'] = todas['harvest_date'].dt.strftime('%Y-%m')\nresultado = todas.groupby('mes', as_index=False)['value'].sum().sort_values('mes')\nresultado['value'] = resultado['value'].round(2)\nresultado.columns = ['mes', 'valor']",
          },
          {
            kind: 'python', dataset: F, difficulty: 'hard',
            prompt: 'Meses não têm todos 30 dias. Calcule, por mês de harvest_date (dt.to_period("M")), o kg colhido por dia: soma de kg dividida pelo número de dias daquele mês (dt.days_in_month: fevereiro de 2026 tem 28, janeiro tem 31), arredondado a 2 casas. Devolva mes (texto "AAAA-MM") e kg_por_dia.',
            expectedColumns: ['mes', 'kg_por_dia'],
            starter: "h = harvests.copy()\nh['mes'] = h['harvest_date'].dt.to_period('M')\ng = h.groupby('mes', as_index=False)['kg'].sum()\ng['kg_por_dia'] = g['kg'] / 30  # nem todo mês tem 30 dias\nresultado = ...",
            solution: "h = harvests.copy()\nh['mes'] = h['harvest_date'].dt.to_period('M')\ng = h.groupby('mes', as_index=False)['kg'].sum()\ng['kg_por_dia'] = (g['kg'] / g['mes'].dt.days_in_month).round(2)\ng['mes'] = g['mes'].astype(str)\nresultado = g[['mes', 'kg_por_dia']]",
          },
          {
            kind: 'python', dataset: F, difficulty: 'hard',
            prompt: 'Quantos pedidos os alquimistas fazem por semana, em média? Agrupar por semana só enxerga as semanas COM pedido e superestima a média. Use resample semanal ("W") sobre ordered_on de orders para contar os pedidos de cada semana, incluindo as semanas vazias com 0, e tire a média. Devolva um DataFrame de uma linha com media_semanal (2 casas).',
            expectedColumns: ['media_semanal'],
            starter: "semanas = orders.groupby(orders['ordered_on'].dt.to_period('W')).size()  # ignora semanas sem pedido\nresultado = pd.DataFrame({'media_semanal': [round(semanas.mean(), 2)]})",
            solution: "semanas = orders.resample('W', on='ordered_on').size()\nresultado = pd.DataFrame({'media_semanal': [round(semanas.mean(), 2)]})",
          },
        ],
      },
    ],

    // -------------------------------------------------------------------------
    // 9. Reshape
    // -------------------------------------------------------------------------
    'py-reshape': [
      {
        title: 'A Tapeçaria do Conselho',
        briefing: 'O Conselho quer painéis em forma de matriz: faturamento por tier e categoria, devoluções por região, crescimento de cada vendedor, metas por zona e o preço realmente obtido por quilo. Teça as tabelas no formato que cada pergunta pede.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'python', dataset: K, difficulty: 'medium',
            prompt: 'No reino, junte sales com customers (tier) e products (category) e monte uma pivot_table com uma linha por tier e uma coluna por category, com a soma de total (0 onde não houver venda), arredondada a 2 casas. Colunas: tier, Armaduras, Armas, Artefatos, Pergaminhos, Poções.',
            expectedColumns: ['tier', 'Armaduras', 'Armas', 'Artefatos', 'Pergaminhos', 'Poções'],
            starter: "m = sales.merge(customers[['customer_id', 'tier']], on='customer_id').merge(products[['product_id', 'category']], on='product_id')\nresultado = m.pivot_table(...)",
            solution: "m = sales.merge(customers[['customer_id', 'tier']], on='customer_id').merge(products[['product_id', 'category']], on='product_id')\nresultado = m.pivot_table(index='tier', columns='category', values='total', aggfunc='sum', fill_value=0).round(2)",
          },
          {
            kind: 'python', dataset: K, difficulty: 'medium',
            prompt: 'Preencha reason nula de returns com "não informado", junte com sales (store_id) e stores (region) e use pd.crosstab para contar as devoluções por region (linhas) e reason (colunas). Colunas: region, Arrependimento, Atraso na entrega, Defeito, Produto errado, não informado.',
            expectedColumns: ['region', 'Arrependimento', 'Atraso na entrega', 'Defeito', 'Produto errado', 'não informado'],
            starter: "r = returns.copy()\nr['reason'] = r['reason'].fillna('não informado')\nm = r.merge(...).merge(...)\nresultado = pd.crosstab(...)",
            solution: "r = returns.copy()\nr['reason'] = r['reason'].fillna('não informado')\nm = r.merge(sales[['sale_id', 'store_id']], on='sale_id').merge(stores[['store_id', 'region']], on='store_id')\nresultado = pd.crosstab(m['region'], m['reason'])",
          },
          {
            kind: 'python', dataset: K, difficulty: 'hard',
            prompt: 'Monte uma pivot_table de sales com uma linha por seller_id e uma coluna por trimestre de sale_date (dt.quarter: 1 e 2), com a soma de total (0 onde não houver venda). Acrescente crescimento_pct = (trimestre 2 / trimestre 1 - 1) * 100, arredondado a 2 casas. Colunas: seller_id, 1, 2, crescimento_pct.',
            expectedColumns: ['seller_id', '1', '2', 'crescimento_pct'],
            starter: "s = sales.copy()\ns['trimestre'] = s['sale_date'].dt.quarter\np = s.pivot_table(index='seller_id', columns='trimestre', values='total', aggfunc='sum', fill_value=0)\np['crescimento_pct'] = ...\nresultado = p",
            solution: "s = sales.copy()\ns['trimestre'] = s['sale_date'].dt.quarter\np = s.pivot_table(index='seller_id', columns='trimestre', values='total', aggfunc='sum', fill_value=0)\np['crescimento_pct'] = ((p[2] / p[1] - 1) * 100).round(2)\nresultado = p",
          },
          {
            kind: 'python', dataset: F, difficulty: 'hard',
            prompt: 'O Conselho mandou as metas de valor colhido em formato largo (uma coluna por mês, já no código inicial). Use melt para levá-las ao formato longo (zone, mes, meta), calcule o valor real (soma de value de harvests por zone e mês "AAAA-MM"), junte as duas tabelas e devolva só as combinações em que a meta foi batida (valor >= meta). Colunas: zone, mes, valor (2 casas) e meta.',
            expectedColumns: ['zone', 'mes', 'valor', 'meta'],
            context: {
              table: {
                caption: 'Metas de valor colhido por zona e mês',
                columns: ['zone', '2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06'],
                rows: [
                  ['Bosque Norte', 4000, 3500, 4500, 2500, 3000, 2000],
                  ['Clareira Dourada', 1500, 4000, 2000, 1500, 3000, 4000],
                  ['Pântano Antigo', 3000, 5000, 4000, 1500, 2000, 2000],
                  ['Vale Sombrio', 2000, 1000, 2000, 1000, 2000, 3000],
                ],
              },
            },
            starter: "metas = pd.DataFrame({\n    'zone': ['Bosque Norte', 'Clareira Dourada', 'Pântano Antigo', 'Vale Sombrio'],\n    '2026-01': [4000, 1500, 3000, 2000],\n    '2026-02': [3500, 4000, 5000, 1000],\n    '2026-03': [4500, 2000, 4000, 2000],\n    '2026-04': [2500, 1500, 1500, 1000],\n    '2026-05': [3000, 3000, 2000, 2000],\n    '2026-06': [2000, 4000, 2000, 3000],\n})\nlongo = metas.melt(...)\nresultado = ...",
            solution: "metas = pd.DataFrame({\n    'zone': ['Bosque Norte', 'Clareira Dourada', 'Pântano Antigo', 'Vale Sombrio'],\n    '2026-01': [4000, 1500, 3000, 2000],\n    '2026-02': [3500, 4000, 5000, 1000],\n    '2026-03': [4500, 2000, 4000, 2000],\n    '2026-04': [2500, 1500, 1500, 1000],\n    '2026-05': [3000, 3000, 2000, 2000],\n    '2026-06': [2000, 4000, 2000, 3000],\n})\nlongo = metas.melt(id_vars='zone', var_name='mes', value_name='meta')\nh = harvests.copy()\nh['mes'] = h['harvest_date'].dt.strftime('%Y-%m')\nreal = h.groupby(['zone', 'mes'], as_index=False)['value'].sum()\nm = real.merge(longo, on=['zone', 'mes'])\nm['valor'] = m['value'].round(2)\nresultado = m[m['valor'] >= m['meta']][['zone', 'mes', 'valor', 'meta']]",
          },
          {
            kind: 'python', dataset: F, difficulty: 'hard',
            prompt: 'Preço realizado por quilo: junte harvests com species (category, merge interno) e monte uma matriz com uma linha por zone e uma coluna por category, em que cada célula é a soma de value dividida pela soma de kg daquela combinação (dica: uma pivot_table para cada soma, ou values=["value", "kg"]), arredondada a 2 casas. Colunas: zone, Erva, Fruto, Fungo, Resina.',
            expectedColumns: ['zone', 'Erva', 'Fruto', 'Fungo', 'Resina'],
            starter: "m = harvests.merge(species[['species_id', 'category']], on='species_id')\np = m.pivot_table(index='zone', columns='category', values=['value', 'kg'], aggfunc='sum')\nresultado = ...",
            solution: "m = harvests.merge(species[['species_id', 'category']], on='species_id')\np = m.pivot_table(index='zone', columns='category', values=['value', 'kg'], aggfunc='sum')\nresultado = (p['value'] / p['kg']).round(2)",
          },
        ],
      },
      {
        title: 'Os Nós do Tear',
        briefing: 'Uma matriz bonita pode estar errada: média no lugar de soma, meses vazios ignorados, percentuais na direção errada, contagens que não são pessoas e categorias nulas que somem. Desfaça cada nó.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'python', dataset: K, difficulty: 'medium',
            prompt: 'Um colega montou a matriz de quantidade vendida sem informar aggfunc e entregou médias achando que eram totais (o padrão do pivot_table é a média). Junte sales com stores (region) e products (category) e monte a matriz com a SOMA de quantity, uma linha por region e uma coluna por category (0 onde não houver venda). Colunas: region, Armaduras, Armas, Artefatos, Pergaminhos, Poções.',
            expectedColumns: ['region', 'Armaduras', 'Armas', 'Artefatos', 'Pergaminhos', 'Poções'],
            starter: "m = sales.merge(stores[['store_id', 'region']], on='store_id').merge(products[['product_id', 'category']], on='product_id')\nresultado = m.pivot_table(index='region', columns='category', values='quantity')  # sem aggfunc",
            solution: "m = sales.merge(stores[['store_id', 'region']], on='store_id').merge(products[['product_id', 'category']], on='product_id')\nresultado = m.pivot_table(index='region', columns='category', values='quantity', aggfunc='sum', fill_value=0)",
          },
          {
            kind: 'python', dataset: F, difficulty: 'medium',
            prompt: 'Média mensal de kg por espécie, em que os meses sem colheita contam como 0: monte a pivot_table de harvests com uma linha por species_id e uma coluna por número do mês de harvest_date (soma de kg) e tire a média de cada linha nos 6 meses. Sem fill_value=0, os meses vazios ficam NaN e a média os ignora. Devolva species_id e kg_medio_mensal (2 casas).',
            expectedColumns: ['species_id', 'kg_medio_mensal'],
            starter: "h = harvests.copy()\nh['mes'] = h['harvest_date'].dt.month\np = h.pivot_table(index='species_id', columns='mes', values='kg', aggfunc='sum')  # meses vazios viram NaN\nresultado = p.mean(axis=1).round(2).rename('kg_medio_mensal').reset_index()",
            solution: "h = harvests.copy()\nh['mes'] = h['harvest_date'].dt.month\np = h.pivot_table(index='species_id', columns='mes', values='kg', aggfunc='sum', fill_value=0)\nresultado = p.mean(axis=1).round(2).rename('kg_medio_mensal').reset_index()",
          },
          {
            kind: 'python', dataset: F, difficulty: 'medium',
            prompt: 'A pergunta é: "de todas as colheitas de cada guilda, que percentual aconteceu em cada zona?". Então é cada COLUNA de guilda que soma 100, não cada linha. Junte harvests com collectors e monte um crosstab de zone (linhas) por guild (colunas) com esse percentual (0 a 100, 2 casas). Colunas: zone, Copa, Musgo, Raiz.',
            expectedColumns: ['zone', 'Copa', 'Musgo', 'Raiz'],
            starter: "m = harvests.merge(collectors[['collector_id', 'guild']], on='collector_id')\nresultado = (pd.crosstab(m['zone'], m['guild'], normalize='index') * 100).round(2)  # direção errada",
            solution: "m = harvests.merge(collectors[['collector_id', 'guild']], on='collector_id')\nresultado = (pd.crosstab(m['zone'], m['guild'], normalize='columns') * 100).round(2)",
          },
          {
            kind: 'python', dataset: F, difficulty: 'hard',
            prompt: 'O Conselho pediu quantos coletores DIFERENTES trabalharam em cada zona a cada mês, mas o crosstab conta colheitas, não pessoas. Monte a matriz com uma linha por zone e uma coluna por número do mês de harvest_date (1 a 6), contando collector_id distintos (0 onde não houver). Colunas: zone, 1, 2, 3, 4, 5, 6.',
            expectedColumns: ['zone', '1', '2', '3', '4', '5', '6'],
            starter: "h = harvests.copy()\nh['mes'] = h['harvest_date'].dt.month\nresultado = pd.crosstab(h['zone'], h['mes'])  # conta colheitas, não coletores",
            solution: "h = harvests.copy()\nh['mes'] = h['harvest_date'].dt.month\nresultado = h.pivot_table(index='zone', columns='mes', values='collector_id', aggfunc='nunique', fill_value=0)",
          },
          {
            kind: 'python', dataset: K, difficulty: 'hard',
            prompt: 'pd.crosstab de customers por city e tier deixa de fora, sem avisar, os clientes com city nula, e a matriz soma menos que o cadastro. Preencha city nula com "sem cidade" e conte os clientes por city (linhas) e tier (colunas). Colunas: city, bronze, ouro, prata.',
            expectedColumns: ['city', 'bronze', 'ouro', 'prata'],
            starter: "resultado = pd.crosstab(customers['city'], customers['tier'])  # some com quem não tem cidade",
            solution: "c = customers.copy()\nc['city'] = c['city'].fillna('sem cidade')\nresultado = pd.crosstab(c['city'], c['tier'])",
          },
        ],
      },
    ],

    // -------------------------------------------------------------------------
    // 10. Final
    // -------------------------------------------------------------------------
    'py-final': [
      {
        title: 'O Dossiê do Coração',
        briefing: 'Cinco pedidos reais do Conselho, sem dica de técnica: clientes fiéis, coletores em queda, alquimistas sumidos, o valor escondido no caderno de campo e o melhor mês de cada loja.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'python', dataset: K, difficulty: 'hard',
            prompt: 'Clientes fiéis: liste os clientes que compraram em pelo menos 5 dos 6 meses do semestre (meses distintos de sale_date). Devolva name, tier, meses (quantidade de meses distintos com compra) e total (soma de total gasto).',
            expectedColumns: ['name', 'tier', 'meses', 'total'],
            starter: "# sales tem customer_id e sale_date; customers tem name e tier\nresultado = ...",
            solution: "s = sales.copy()\ns['mes'] = s['sale_date'].dt.month\ng = s.groupby('customer_id', as_index=False).agg(meses=('mes', 'nunique'), total=('total', 'sum'))\ng = g[g['meses'] >= 5]\nresultado = g.merge(customers[['customer_id', 'name', 'tier']], on='customer_id')[['name', 'tier', 'meses', 'total']]",
          },
          {
            kind: 'python', dataset: F, difficulty: 'hard',
            prompt: 'Coletores em queda: compare o valor colhido (soma de value) de cada coletor no 1º trimestre (jan-mar) e no 2º trimestre (abr-jun) de harvests. Liste só os que colheram menos no 2º trimestre, com name, valor_t1, valor_t2 e variacao_pct ((valor_t2 / valor_t1 - 1) * 100), tudo arredondado a 2 casas.',
            expectedColumns: ['name', 'valor_t1', 'valor_t2', 'variacao_pct'],
            starter: "# collectors tem o name de cada collector_id\nresultado = ...",
            solution: "h = harvests.copy()\nh['tri'] = h['harvest_date'].dt.quarter\np = h.pivot_table(index='collector_id', columns='tri', values='value', aggfunc='sum', fill_value=0).reset_index()\np.columns = ['collector_id', 'valor_t1', 'valor_t2']\np = p.merge(collectors[['collector_id', 'name']], on='collector_id')\np['variacao_pct'] = (p['valor_t2'] / p['valor_t1'] - 1) * 100\nresultado = p[p['valor_t2'] < p['valor_t1']][['name', 'valor_t1', 'valor_t2', 'variacao_pct']].round(2)",
          },
          {
            kind: 'python', dataset: F, difficulty: 'hard',
            prompt: 'Quem anda sumido? Desconsiderando os pedidos cancelados, monte para cada client de orders: pedidos (quantidade), valor (soma de amount, 2 casas) e dias_sem_pedido (dias entre o pedido mais recente, ordered_on, e a data de referência 2026-06-30). Devolva client, pedidos, valor e dias_sem_pedido.',
            expectedColumns: ['client', 'pedidos', 'valor', 'dias_sem_pedido'],
            starter: "# status 'cancelado' fica de fora\nresultado = ...",
            solution: "o = orders[orders['status'] != 'cancelado']\ng = o.groupby('client', as_index=False).agg(pedidos=('order_id', 'count'), valor=('amount', 'sum'), ultimo=('ordered_on', 'max'))\ng['valor'] = g['valor'].round(2)\ng['dias_sem_pedido'] = (pd.Timestamp('2026-06-30') - g['ultimo']).dt.days\nresultado = g[['client', 'pedidos', 'valor', 'dias_sem_pedido']]",
          },
          {
            kind: 'python', dataset: F, difficulty: 'hard',
            prompt: 'Quanto vale o caderno de campo? Limpe field_log (sem duplicatas exatas, kg numérico, species no formato do catálogo e zone nos nomes oficiais), junte com species pelo nome para pegar price_kg e estime o valor de cada registro (kg * price_kg; registros sem kg válido não somam). Devolva zone e valor_estimado (soma por zona, 2 casas).',
            expectedColumns: ['zone', 'valor_estimado'],
            starter: "fl = field_log.drop_duplicates()\n# limpe kg, species e zone; depois junte com species[['name', 'price_kg']]\nresultado = ...",
            solution: "fl = field_log.drop_duplicates()\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nfl['species'] = fl['species'].str.strip().str.capitalize()\nfl['zone'] = fl['zone'].str.strip().str.replace(r'\\s+', ' ', regex=True).str.title().replace({'B. Norte': 'Bosque Norte'})\nm = fl.merge(species[['name', 'price_kg']], left_on='species', right_on='name')\nm['valor'] = m['kg'] * m['price_kg']\nresultado = m.groupby('zone', as_index=False)['valor'].sum().round(2)\nresultado.columns = ['zone', 'valor_estimado']",
          },
          {
            kind: 'python', dataset: K, difficulty: 'hard',
            prompt: 'O melhor mês de cada loja: para cada store_id, encontre o mês de sale_date (texto "AAAA-MM") com maior faturamento (soma de total) e quanto ele representa do faturamento total da loja no semestre (pct_loja, 0 a 100, 2 casas). Devolva store_id, mes e pct_loja (uma linha por loja).',
            expectedColumns: ['store_id', 'mes', 'pct_loja'],
            starter: "s = sales.copy()\ns['mes'] = s['sale_date'].dt.strftime('%Y-%m')\nresultado = ...",
            solution: "s = sales.copy()\ns['mes'] = s['sale_date'].dt.strftime('%Y-%m')\nt = s.groupby(['store_id', 'mes'], as_index=False)['total'].sum()\nt['pct_loja'] = 100 * t['total'] / t.groupby('store_id')['total'].transform('sum')\nresultado = t.loc[t.groupby('store_id')['total'].idxmax(), ['store_id', 'mes', 'pct_loja']].round(2)",
          },
        ],
      },
      {
        title: 'As Ilusões do Coração',
        briefing: 'O último teste da floresta não é de sintaxe: é de raciocínio. Médias de médias, quem some do relatório, vendas confundidas com clientes, índices repetidos e dias que não aparecem. Os números parecem certos, mas não são.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'python', dataset: K, difficulty: 'hard',
            prompt: 'Preço médio por unidade de cada category: a média simples de unit_price trata uma venda de 1 unidade igual a uma de 5. O preço médio certo é a soma de total dividida pela soma de quantity. Junte sales com products e devolva category, media_simples (média de unit_price das vendas) e preco_medio (soma de total / soma de quantity), as duas com 2 casas.',
            expectedColumns: ['category', 'media_simples', 'preco_medio'],
            starter: "m = sales.merge(products[['product_id', 'category']], on='product_id')\ng = m.groupby('category').agg(media_simples=('unit_price', 'mean'), total=(...), qtd=(...))\nresultado = ...",
            solution: "m = sales.merge(products[['product_id', 'category']], on='product_id')\ng = m.groupby('category', as_index=False).agg(media_simples=('unit_price', 'mean'), total=('total', 'sum'), qtd=('quantity', 'sum'))\ng['preco_medio'] = g['total'] / g['qtd']\nresultado = g[['category', 'media_simples', 'preco_medio']].round(2)",
          },
          {
            kind: 'python', dataset: K, difficulty: 'hard',
            prompt: 'Reembolso por vendedor para TODOS os vendedores de sellers: quem não teve nenhuma devolução precisa aparecer com 0 (o relatório do colega, com merge interno, simplesmente sumia com eles). Devolva name (nome do vendedor) e reembolso (soma de refund das devoluções das suas vendas).',
            expectedColumns: ['name', 'reembolso'],
            starter: "r = returns.merge(sales[['sale_id', 'seller_id']], on='sale_id')\nm = r.merge(sellers[['seller_id', 'name']], on='seller_id')  # quem não teve devolução some\nresultado = m.groupby('name', as_index=False)['refund'].sum()",
            solution: "r = returns.merge(sales[['sale_id', 'seller_id']], on='sale_id').groupby('seller_id', as_index=False)['refund'].sum()\nm = sellers[['seller_id', 'name']].merge(r, on='seller_id', how='left')\nm['refund'] = m['refund'].fillna(0)\nresultado = m[['name', 'refund']]\nresultado.columns = ['name', 'reembolso']",
          },
          {
            kind: 'python', dataset: K, difficulty: 'hard',
            prompt: 'O painel diz "clientes ativos por mês", mas conta vendas: um cliente que comprou 3 vezes vale 3. Para cada mês de sale_date (texto "AAAA-MM"), devolva mes, vendas (quantidade de vendas) e clientes (quantidade de customer_id distintos).',
            expectedColumns: ['mes', 'vendas', 'clientes'],
            starter: "s = sales.copy()\ns['mes'] = s['sale_date'].dt.strftime('%Y-%m')\nresultado = s.groupby('mes', as_index=False).agg(vendas=('sale_id', 'count'), clientes=('customer_id', 'count'))  # conta vendas, não clientes",
            solution: "s = sales.copy()\ns['mes'] = s['sale_date'].dt.strftime('%Y-%m')\nresultado = s.groupby('mes', as_index=False).agg(vendas=('sale_id', 'count'), clientes=('customer_id', 'nunique'))",
          },
          {
            kind: 'python', dataset: F, difficulty: 'hard',
            prompt: 'A colheita mais valiosa de cada zona nos dois períodos: empilhe harvests_2025 e harvests e, para cada zone, pegue a linha de maior value com idxmax + loc. Sem ignore_index=True, os índices se repetem depois do concat e o loc devolve linhas a mais. Devolva zone, harvest_id e value (uma linha por zona).',
            expectedColumns: ['zone', 'harvest_id', 'value'],
            starter: "todas = pd.concat([harvests_2025, harvests])  # índices repetidos\nresultado = todas.loc[todas.groupby('zone')['value'].idxmax(), ['zone', 'harvest_id', 'value']]",
            solution: "todas = pd.concat([harvests_2025, harvests], ignore_index=True)\nresultado = todas.loc[todas.groupby('zone')['value'].idxmax(), ['zone', 'harvest_id', 'value']]",
          },
          {
            kind: 'python', dataset: K, difficulty: 'hard',
            prompt: 'Faturamento médio diário de março de 2026 no reino, considerando os 31 dias do mês (dias sem venda contam 0). A média por data de venda só enxerga os dias com venda, e nem um resample sobre o recorte de março chega ao dia 31 se não houver venda nele. Devolva um DataFrame de uma linha com media_diaria (2 casas).',
            expectedColumns: ['media_diaria'],
            starter: "marco = sales[sales['sale_date'].between('2026-03-01', '2026-03-31')]\npor_dia = marco.groupby('sale_date')['total'].sum()  # só os dias com venda\nresultado = pd.DataFrame({'media_diaria': [round(por_dia.mean(), 2)]})",
            solution: "marco = sales[sales['sale_date'].between('2026-03-01', '2026-03-31')]\nresultado = pd.DataFrame({'media_diaria': [round(marco['total'].sum() / 31, 2)]})",
          },
        ],
      },
    ],
  },
}
