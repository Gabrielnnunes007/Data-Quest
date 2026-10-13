import type { NewStage } from './helpers.ts'

/**
 * py-dirty (avancado): dados sujos de ponta a ponta. Diagnosticar, limpar,
 * validar e documentar o caderno de campo (field_log) e lotes reais que
 * chegam em CSV (embutidos no código com io.StringIO).
 */
const py = String.raw
const exp = (solution: string, why: string) => `${solution}\n\n${why}`

const HINT_COSTS = [10, 20, 30, 60] as const
const hints = (...items: [string, string][]) => items.map(([title, body], i) => ({ title, body, cost: HINT_COSTS[i] }))

// Lote de remessas de junho do posto do Vale (padrão brasileiro, com defeitos de propósito).
const REM = `remessa;data;coletor_id;especie_id;kg;valor
R-101;2026-06-02;3;5;12,4;345,96
R-102;2026-06-02;8;9;7,15;459,03
R-103;03/06/2026;1;1;4,8;204,00
R-104;2026-06-04;6;13;2,5;112,50
R-105;2026-06-05;99;4;9,0;165,60
R-106;05/06/2026;5;8;1.250,0;150.000,00
R-107;2026-06-06;2;10;-3,2;-75,52
R-108;2026-06-07;;7;6,0;76,50
R-109;2026-06-08;4;3;n/d;
R-110;2026-06-08;7;11;0;0,00
R-111;09/06/2026;9;2;3,35;294,80
r-111 ;09/06/2026;9;2;3,35;294,80
R-112;2026-06-31;5;6;8,1;271,35
R-113;12/06/2026;8;12;11,6;438,48
R-114;13/06/2026;6;4;5,5;10,12`

const LER = py`import io
dados = """${REM}"""
df = pd.read_csv(io.StringIO(dados), sep=';', decimal=',', thousands='.', na_values=['n/d'])`

const DATAS = py`d1 = pd.to_datetime(df['data'], format='%Y-%m-%d', errors='coerce')
d2 = pd.to_datetime(df['data'], format='%d/%m/%Y', errors='coerce')
df['data'] = d1.fillna(d2)`

const REGRAS = 'Regras do lote. R1: remessa única (compare sem espaços nas pontas e em maiúsculas; vale a primeira ocorrência). R2: data válida, escrita como AAAA-MM-DD ou DD/MM/AAAA. R3: coletor_id existe em collectors. R4: especie_id existe em species. R5: kg preenchido, maior que 0 e no máximo 50.'

const LIMPA = py`fl = field_log.drop_duplicates().copy()
fl['collector'] = fl['collector'].str.strip().str.title()
fl['species'] = fl['species'].str.strip().str.capitalize()
z = fl['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title()
fl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')`

const FEIRA = `pedido;data;valor
P1;03/06/2026;120,00
P2;05/06/2026;80,50
P3;15/06/2026;200,00
P4;28/06/2026;95,30
P5;07/07/2026;150,00
P6;21/07/2026;60,00`

const CLIENTES = `nome;email;cidade
Ana Lima;ana.lima@botica.com;Eldoria
ANA LIMA ; Ana.Lima@Botica.com ;eldoria
Bruno Reis;bruno@corvo.com;Vesna
Caio Dantas;caio@nevoa.com;Porto Cinza
bruno reis;BRUNO@CORVO.COM;Vesna
Dora Prado;dora@mirtilo.com;Eldoria
Caio Dantas;caio@nevoa.com;Porto Cinza
Eli Torres;eli@faisca.com;Vesna
Fia Moura;fia@ebano.com;eldoria `

const ATUALIZACOES = `cliente;email;cidade;atualizado_em
C01;ana@botica.com;Eldoria;2026-03-01
C02;bruno@corvo.com;Vesna;2026-03-02
C01;ana.lima@botica.com;Eldoria;2026-05-10
C03;caio@nevoa.com;Pedra Alta;2026-04-11
C02;bruno@corvo.com;Vesna;2026-03-02
C04;dora@mirtilo.com;Eldoria;2026-02-20
C03;caio@nevoa.com;Porto Cinza;2026-06-01
C05;eli@faisca.com;Vesna;2026-01-15
C04;dora@mirtilo.com;Pedra Alta;2026-01-05`

const PESAGENS = `remessa;balanca;kg
R-201;B1;4,2
R-202;B1;7,0
R-201;B1;4,2
R-203;B2;9,8
R-204;B2;3,1
R-203;B2;9,3
R-205;B1;6,6
R-204;B2;3,1
R-206;B1;2,4
R-206;B1;2,9`

const DIARIO = `dia;kg
2026-02-27;4,0
2026-02-30;3,5
2026-03-01;6,2
2026-03-15;2,0
2026-02-29;1,5
2026-03-31;5,0
2026-04-31;2,2
2026-04-02;3,3`

// ---------------------------------------------------------------------------
// Soluções (reutilizadas na explicação)
// ---------------------------------------------------------------------------
const M1E1 = py`fl = field_log.drop_duplicates().copy()
fl['collector'] = fl['collector'].str.strip().str.title()
m = fl.merge(collectors, left_on='collector', right_on='name', how='left', validate='many_to_one')
assert m['guild'].notna().all(), 'há coletor sem cadastro'
resultado = m.groupby('guild').size().reset_index(name='registros')`

const M1E2 = py`fl = field_log.drop_duplicates().copy()
fl['species'] = fl['species'].str.strip().str.capitalize()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
m = fl.merge(species, left_on='species', right_on='name', how='left')
assert m['category'].notna().all(), 'há espécie fora do catálogo'
resultado = m.groupby('category', as_index=False)['kg'].sum().round(2)
resultado.columns = ['category', 'kg_total']`

const M1E3 = py`fl = field_log.drop_duplicates().copy()
fl['data'] = pd.to_datetime(fl['logged_on'], errors='coerce')
fl['mes'] = fl['data'].dt.strftime('%Y-%m').fillna('sem data')
resultado = fl.groupby('mes').size().reset_index(name='registros')`

const M1E4 = py`fl = field_log.drop_duplicates().copy()
fl['collector'] = fl['collector'].str.strip().str.title()
z = fl['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title()
fl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})
m = fl.merge(collectors, left_on='collector', right_on='name', how='left')
resultado = m[m['zone'] != m['home_zone']][['log_id', 'collector', 'zone', 'home_zone']]`

const M1E6 = py`${LIMPA}
cad = fl.merge(collectors, left_on='collector', right_on='name').groupby('name')['kg'].sum()
periodo = harvests[harvests['harvest_date'].between('2026-04-01', '2026-05-31')]
sis = periodo.merge(collectors, on='collector_id').groupby('name')['kg'].sum()
r = cad.to_frame('kg_caderno').join(sis.rename('kg_sistema'), how='left')
r['diferenca'] = r['kg_caderno'] - r['kg_sistema']
resultado = r.round(2).rename_axis('name').reset_index()`

const M2E1 = py`${LER}
resultado = df[['remessa', 'kg', 'valor']]`

const M2E2 = py`${LER}
${DATAS}
resultado = df[['remessa', 'data']]`

const M2E3 = py`${LER}
fora = df['kg'].isna() | (df['kg'] <= 0) | (df['kg'] > 50)
r = df[fora].copy()
r['motivo'] = np.where(r['kg'].isna(), 'sem peso', 'fora da faixa')
resultado = r[['remessa', 'kg', 'motivo']]`

const M2E4 = py`${LER}
df['coletor_ok'] = df['coletor_id'].isin(collectors['collector_id'])
df['especie_ok'] = df['especie_id'].isin(species['species_id'])
resultado = df[~(df['coletor_ok'] & df['especie_ok'])][['remessa', 'coletor_ok', 'especie_ok']]`

const M2E5 = py`${LER}
df['chave'] = df['remessa'].str.strip().str.upper()
contagem = df.groupby('chave').size().reset_index(name='linhas')
resultado = contagem[contagem['linhas'] > 1]`

const M3E1 = py`fl = field_log.drop_duplicates().copy()
z = fl['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title()
fl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})
fl['quality'] = fl['quality'].str.strip().str.upper()
fl['com_nota'] = fl['quality'].notna()
resultado = fl.groupby('zone', as_index=False)['com_nota'].mean()
resultado['com_nota'] = (resultado['com_nota'] * 100).round(2)
resultado.columns = ['zone', 'pct_com_nota']`

const M3E1_BUG = py`fl = field_log.drop_duplicates().copy()
z = fl['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title()
fl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})
fl['quality'] = fl['quality'].astype(str).str.strip().str.upper()
fl['com_nota'] = fl['quality'].notna()
resultado = fl.groupby('zone', as_index=False)['com_nota'].mean()
resultado['com_nota'] = (resultado['com_nota'] * 100).round(2)
resultado.columns = ['zone', 'pct_com_nota']`

const M3E2_BUG = py`import io
dados = """${FEIRA}"""
df = pd.read_csv(io.StringIO(dados), sep=';', decimal=',')
df['data'] = pd.to_datetime(df['data'], errors='coerce')
df['mes'] = df['data'].dt.strftime('%Y-%m')
resultado = df.groupby('mes', as_index=False)['valor'].sum()`

const M3E2 = py`import io
dados = """${FEIRA}"""
df = pd.read_csv(io.StringIO(dados), sep=';', decimal=',')
df['data'] = pd.to_datetime(df['data'], format='%d/%m/%Y', errors='coerce')
assert df['data'].notna().all(), 'data fora do formato'
df['mes'] = df['data'].dt.strftime('%Y-%m')
resultado = df.groupby('mes', as_index=False)['valor'].sum()`

const M3E3_BUG = py`m = harvests.merge(species, on='species_id')
resultado = m.groupby('category', as_index=False)['kg'].sum().round(2)`

const M3E3 = py`m = harvests.merge(species, on='species_id', how='left')
m['category'] = m['category'].fillna('Sem catálogo')
assert round(m['kg'].sum(), 2) == round(harvests['kg'].sum(), 2)
resultado = m.groupby('category', as_index=False)['kg'].sum().round(2)
resultado.columns = ['category', 'kg_total']`

const M3E4_BUG = py`import io
dados = """${CLIENTES}"""
df = pd.read_csv(io.StringIO(dados), sep=';')
df = df.drop_duplicates()
df['email'] = df['email'].str.strip().str.lower()
df['cidade'] = df['cidade'].str.strip().str.title()
resultado = df.groupby('cidade').size().reset_index(name='clientes')`

const M3E4 = py`import io
dados = """${CLIENTES}"""
df = pd.read_csv(io.StringIO(dados), sep=';')
df['email'] = df['email'].str.strip().str.lower()
df['cidade'] = df['cidade'].str.strip().str.title()
df = df.drop_duplicates(subset='email')
resultado = df.groupby('cidade').size().reset_index(name='clientes')`

const M3E6_BUG = py`fl = field_log.drop_duplicates()
resultado = (fl['quality'].value_counts(normalize=True) * 100).round(2)`

const M3E6 = py`fl = field_log.drop_duplicates()
q = fl['quality'].fillna('sem nota')
resultado = (q.value_counts(normalize=True) * 100).round(2).rename_axis('quality').reset_index(name='pct')`

const M4E2 = py`${LIMPA}
mediana = fl.groupby('species')['kg'].transform('median')
fl['imputado'] = fl['kg'].isna()
fl['kg'] = fl['kg'].fillna(mediana)
resultado = fl.groupby('species', as_index=False).agg(kg_total=('kg', 'sum'), imputados=('imputado', 'sum'))
resultado['kg_total'] = resultado['kg_total'].round(2)`

const M4E3 = py`import io
dados = """${ATUALIZACOES}"""
df = pd.read_csv(io.StringIO(dados), sep=';', parse_dates=['atualizado_em'])
df = df.sort_values('atualizado_em').drop_duplicates('cliente', keep='last')
resultado = df[['cliente', 'email', 'cidade']]`

const M4E4 = py`fl = field_log.drop_duplicates().copy()
fl['collector'] = fl['collector'].str.strip().str.title()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
fl['invalido'] = fl['kg'].isna()
r = fl.groupby('collector', as_index=False)['invalido'].mean()
r['pct_invalido'] = (r['invalido'] * 100).round(2)
r['decisao'] = np.where(r['pct_invalido'] <= 15, 'aceitar', 'revisar')
resultado = r[['collector', 'pct_invalido', 'decisao']]`

const M4E5 = py`import io
dados = """${PESAGENS}"""
df = pd.read_csv(io.StringIO(dados), sep=';', decimal=',')
rep = df[df.duplicated('remessa', keep=False)]
versoes = rep.groupby('remessa')['kg'].nunique()
resultado = pd.DataFrame({'remessa': versoes.index, 'tipo': np.where(versoes > 1, 'conflito', 'exata')})`

const M5E1 = py`b = field_log
s = b.drop_duplicates().copy()
s['kg'] = pd.to_numeric(s['kg'].str.strip().str.replace(',', '.'), errors='coerce')
k = s.dropna(subset=['kg']).copy()
k['logged_on'] = pd.to_datetime(k['logged_on'], errors='coerce')
d = k.dropna(subset=['logged_on'])
resultado = pd.DataFrame({'etapa': ['bruto', 'sem duplicatas', 'kg valido', 'data valida'],
                          'linhas': [len(b), len(s), len(k), len(d)]})`

const M5E4 = py`bruto = field_log.copy()
bruto['species'] = bruto['species'].str.strip().str.capitalize()
bruto['kg'] = pd.to_numeric(bruto['kg'], errors='coerce')
ingenuo = bruto.groupby('species')['kg'].sum()
${LIMPA}
limpo = fl.groupby('species')['kg'].sum()
resultado = pd.DataFrame({'kg_ingenuo': ingenuo, 'kg_limpo': limpo}).round(2).rename_axis('species').reset_index()`

const M5E6 = py`${LIMPA}
fl['logged_on'] = pd.to_datetime(fl['logged_on'], errors='coerce')
oficiais = ['Bosque Norte', 'Vale Sombrio', 'Clareira Dourada', 'Pântano Antigo']
checks = {
    'logged_on': fl['logged_on'].notna(),
    'collector': fl['collector'].isin(collectors['name']),
    'species': fl['species'].isin(species['name']),
    'zone': fl['zone'].isin(oficiais),
    'kg': (fl['kg'] > 0) & (fl['kg'] <= 50),
    'quality': fl['quality'].notna(),
}
resultado = pd.DataFrame({'coluna': list(checks), 'pct_valido': [round(c.mean() * 100, 2) for c in checks.values()]})`

const M6E1 = py`fl = field_log.drop_duplicates()
resultado = fl[fl['quality'].notna() & (fl['quality'] != 'A')][['log_id', 'quality']]`

const M6E2 = py`fl = field_log.drop_duplicates().copy()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
resultado = fl[fl['kg'] > 9][['log_id', 'kg']]`

const M6E3 = py`fl = field_log.drop_duplicates().copy()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
validos = fl.dropna(subset=['kg'])
resultado = pd.DataFrame({'pct_acima_10': [round((validos['kg'] > 10).mean() * 100, 2)]})`

const M6E5 = py`import io
dados = """${DIARIO}"""
df = pd.read_csv(io.StringIO(dados), sep=';', decimal=',')
df['dia'] = pd.to_datetime(df['dia'], format='%Y-%m-%d', errors='coerce')
ok = df.dropna(subset=['dia'])
resultado = ok.groupby(ok['dia'].dt.strftime('%Y-%m'))['kg'].sum().round(2).rename_axis('mes').reset_index()`

const PRECOS = py`precos = pd.DataFrame({
    'produto': ['Resina-âmbar', 'Seiva-azul', 'Trufa-sombria', 'Musgo-lunar'],
    'preco': ['1.250,00', '642,00', '2.150,50', '42,50'],
})`

const M6E6 = py`${PRECOS}
texto = precos['preco'].str.replace('.', '', regex=False).str.replace(',', '.', regex=False)
precos['preco'] = pd.to_numeric(texto)
resultado = precos`

// Final: quarentena, aprovadas e documentação do lote.
const BASE7 = py`${LER}
${DATAS}
df['chave'] = df['remessa'].str.strip().str.upper()
r1 = df.duplicated('chave')
r2 = df['data'].isna()
r3 = ~df['coletor_id'].isin(collectors['collector_id'])
r4 = ~df['especie_id'].isin(species['species_id'])
r5 = df['kg'].isna() | (df['kg'] <= 0) | (df['kg'] > 50)`

const M7E1 = py`${BASE7}
df['motivo'] = np.select([r1, r2, r3, r4, r5], ['R1', 'R2', 'R3', 'R4', 'R5'], default='ok')
resultado = df[df['motivo'] != 'ok'][['remessa', 'motivo']]`

const M7E2 = py`${BASE7}
ok = df[~(r1 | r2 | r3 | r4 | r5)]
m = ok.merge(collectors, left_on='coletor_id', right_on='collector_id').merge(species, left_on='especie_id', right_on='species_id', suffixes=('', '_esp'))
m['valor_calc'] = (m['kg'] * m['price_kg']).round(2)
m['confere'] = (m['valor'] - m['valor_calc']).abs() <= 0.01
resultado = m[['remessa', 'name', 'name_esp', 'kg', 'valor_calc', 'confere']].rename(columns={'name': 'coletor', 'name_esp': 'especie'})`

const M7E3 = py`${BASE7}
regras = {'R1': r1, 'R2': r2, 'R3': r3, 'R4': r4, 'R5': r5}
resultado = pd.DataFrame({'regra': list(regras), 'reprovadas': [int(r.sum()) for r in regras.values()]})`

const M7E5 = py`${BASE7}
ok = df[~(r1 | r2 | r3 | r4 | r5)]
m = ok.merge(collectors, left_on='coletor_id', right_on='collector_id').merge(species, left_on='especie_id', right_on='species_id')
m['valor_calc'] = m['kg'] * m['price_kg']
resultado = m.groupby('guild', as_index=False)['valor_calc'].sum().round(2)
resultado.columns = ['guild', 'valor']`

const M7E6 = py`${BASE7}
reprovada = r1 | r2 | r3 | r4 | r5
ok = df[~reprovada].merge(species, left_on='especie_id', right_on='species_id')
assert len(ok) + reprovada.sum() == len(df), 'aprovadas + quarentena precisa dar o lote'
resultado = pd.DataFrame({
    'linhas_lote': [len(df)],
    'aprovadas': [len(ok)],
    'quarentena': [int(reprovada.sum())],
    'kg_aprovado': [round(ok['kg'].sum(), 2)],
    'valor_aprovado': [round((ok['kg'] * ok['price_kg']).sum(), 2)],
})`

const stage: NewStage = {
  id: 'py-dirty',
  name: 'DIRTY DATA',
  subtitle: 'O Brejo das Fontes Cruzadas',
  description: 'Dados sujos de ponta a ponta: diagnosticar, limpar, validar e documentar um conjunto realista com tipos errados, textos tortos, datas em dois formatos, duplicatas, chaves órfãs e valores fora da faixa.',
  narrative: 'No coração da floresta, três rios de registros se encontram: o caderno de campo, o cadastro da guilda e os lotes que chegam dos postos. Onde eles se cruzam, a água vira brejo. Quem atravessa sem medir a profundidade afunda junto com os números.',
  artKey: 'sieve',
  published: true,
  xpReward: 145,
  coinReward: 48,
  missions: [
    // M1 integração
    {
      title: 'O Caderno Encontra o Cadastro',
      briefing: 'O caderno de campo foi escrito à mão, o cadastro da guilda foi escrito pelo escrivão. Para cruzar os dois, a limpeza das fases anteriores precisa trabalhar junto com junções, datas e agregações, sem perder um registro pelo caminho.',
      difficulty: 'hard',
      exercises: [
        {
          kind: 'python', dataset: 'forest',
          prompt: 'O caderno (field_log) guarda o nome do coletor como foi digitado; o cadastro (collectors) guarda o nome oficial em name. Sem as duplicatas exatas, padronize collector (strip + title), junte com collectors pelo nome e conte os registros por guilda. Antes de agregar, garanta com um assert que nenhum registro ficou sem par no cadastro. Devolva guild e registros.',
          expectedColumns: ['guild', 'registros'],
          starter: "fl = field_log.drop_duplicates().copy()\nfl['collector'] = ...\nm = fl.merge(collectors, left_on='collector', right_on='name', how='left')\nassert ...\nresultado = ...",
          solution: M1E1,
          skills: ['py.merge', 'py.text-clean', 'py.validation'],
          hints: [
            'A chave da junção é o texto do nome: só casa se as duas tabelas escreverem cada coletor exatamente igual.',
            'Padronize antes de juntar e use how="left" para que um nome sem par apareça com guild nula em vez de sumir.',
            "Depois do merge, assert m['guild'].notna().all() prova que todos casaram; então groupby('guild').size().",
          ],
          explanation: exp(M1E1, 'Com how="left", um nome que não casa vira guild nula e o assert denuncia; com o merge interno ele sumiria em silêncio. validate="many_to_one" ainda garante que o cadastro não duplica linhas.'),
          commonErrors: [
            { solution: "m = field_log.drop_duplicates().merge(collectors, left_on='collector', right_on='name')\nresultado = m.groupby('guild').size().reset_index(name='registros')", message: 'Sem padronizar collector, só casam os nomes digitados exatamente como no cadastro. O merge interno descartou a maior parte do caderno sem avisar.' },
            { solution: "fl = field_log.copy()\nfl['collector'] = fl['collector'].str.strip().str.title()\nm = fl.merge(collectors, left_on='collector', right_on='name')\nresultado = m.groupby('guild').size().reset_index(name='registros')", message: 'Faltou remover as duplicatas exatas: as linhas sincronizadas duas vezes contam em dobro para a guilda.' },
          ],
        },
        {
          kind: 'python', dataset: 'forest',
          prompt: 'A guilda quer o peso colhido por categoria do catálogo. Sem as duplicatas exatas, padronize species para o formato do catálogo (strip + capitalize, ex.: "Erva-de-orvalho"), converta kg para número (strip, vírgula vira ponto, pd.to_numeric com errors="coerce") e junte com species pelo nome. Garanta que toda espécie do caderno foi encontrada no catálogo. Devolva category e kg_total (2 casas).',
          expectedColumns: ['category', 'kg_total'],
          starter: "fl = field_log.drop_duplicates().copy()\nfl['species'] = ...\nfl['kg'] = ...\nm = fl.merge(species, left_on='species', right_on='name', how='left')\nresultado = ...",
          solution: M1E2,
          skills: ['py.merge', 'py.type-convert', 'py.text-clean'],
          hints: [
            'São três consertos antes da soma: a espécie precisa casar com o catálogo, o peso precisa ser número e as cópias precisam sair.',
            'O catálogo escreve "Erva-de-orvalho": só a primeira letra maiúscula. title() deixaria "Erva-De-Orvalho" e não casaria.',
            "Depois do merge com how='left', confira m['category'].notna().all() e some kg por category; os kg inválidos (NaN) não entram na soma.",
          ],
          explanation: exp(M1E2, 'capitalize() reproduz o formato do catálogo; title() maiusculiza cada pedaço depois do hífen e nada casa. O assert depois do merge à esquerda é o que prova que nenhuma colheita ficou fora da categoria.'),
          commonErrors: [
            { solution: "fl = field_log.drop_duplicates().copy()\nfl['species'] = fl['species'].str.strip().str.title()\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nm = fl.merge(species, left_on='species', right_on='name')\nresultado = m.groupby('category', as_index=False)['kg'].sum().round(2)", message: 'title() escreve "Erva-De-Orvalho", que não existe no catálogo. Com merge interno, essas espécies somem e o total por categoria fica menor.' },
          ],
        },
        {
          kind: 'python', dataset: 'forest',
          prompt: 'logged_on chegou como texto e tem lacunas. Sem as duplicatas exatas, converta logged_on para data (errors="coerce") e conte os registros por mês no formato AAAA-MM. Registros sem data não podem sumir do relatório: eles formam o grupo "sem data". Devolva mes e registros.',
          expectedColumns: ['mes', 'registros'],
          starter: "fl = field_log.drop_duplicates().copy()\nfl['data'] = pd.to_datetime(fl['logged_on'], errors='coerce')\nfl['mes'] = ...\nresultado = ...",
          solution: M1E3,
          skills: ['py.datetime', 'py.nulls'],
          hints: [
            'Conte quantas linhas o caderno tem sem duplicatas e confira se a soma dos meses chega nesse número.',
            'dt.strftime("%Y-%m") devolve NaN para datas NaT, e o groupby descarta chaves nulas por padrão.',
            "Preencha o mês ausente antes de agrupar: fl['mes'] = fl['data'].dt.strftime('%Y-%m').fillna('sem data').",
          ],
          explanation: exp(M1E3, 'O groupby ignora chaves nulas, então sem o fillna os registros sem data desapareceriam e a soma dos meses não fecharia com o total do caderno.'),
          commonErrors: [
            { solution: "fl = field_log.drop_duplicates().copy()\nfl['mes'] = pd.to_datetime(fl['logged_on'], errors='coerce').dt.strftime('%Y-%m')\nresultado = fl.groupby('mes').size().reset_index(name='registros')", message: 'O groupby descartou os registros sem data (chave nula). O pedido exige que eles apareçam como "sem data".' },
          ],
        },
        {
          kind: 'python', dataset: 'forest',
          prompt: 'A guilda suspeita de colheitas lançadas fora da zona de origem do coletor. Sem as duplicatas exatas, padronize collector (strip + title) e zone (strip, espaços repetidos viram um só, title e "B. Norte" vira "Bosque Norte"), junte com collectors e liste os registros cuja zone é diferente da home_zone do coletor. Devolva log_id, collector, zone e home_zone.',
          expectedColumns: ['log_id', 'collector', 'zone', 'home_zone'],
          starter: "fl = field_log.drop_duplicates().copy()\n# padronize collector e zone\nm = fl.merge(collectors, left_on='collector', right_on='name', how='left')\nresultado = ...",
          solution: M1E4,
          skills: ['py.merge', 'py.text-clean', 'py.mask'],
          hints: [
            'A comparação é entre duas colunas de texto que vêm de fontes diferentes: as duas precisam estar no mesmo padrão.',
            'home_zone já usa os nomes oficiais. Se zone continuar com " BOSQUE NORTE" ou "B. Norte", a comparação acusa diferença onde não há.',
            "Padronize zone com strip, replace(r'\\s+', ' ', regex=True), title e o dicionário do apelido; depois filtre m[m['zone'] != m['home_zone']].",
          ],
          explanation: exp(M1E4, 'A máscara compara texto com texto: sem padronizar zone, quase todo registro pareceria fora da zona. Limpar primeiro faz a diferença refletir a realidade, não a grafia.'),
          commonErrors: [
            { solution: "fl = field_log.drop_duplicates().copy()\nfl['collector'] = fl['collector'].str.strip().str.title()\nm = fl.merge(collectors, left_on='collector', right_on='name', how='left')\nresultado = m[m['zone'] != m['home_zone']][['log_id', 'collector', 'zone', 'home_zone']]", message: 'zone não foi padronizada: "bosque norte" e "Bosque Norte" são textos diferentes, e registros dentro da zona aparecem como se estivessem fora.' },
          ],
        },
        {
          kind: 'choice',
          prompt: 'Um colega rodou o código abaixo e estranhou: field_log tem 53 linhas, mas o resultado soma só 20 registros (Copa 6, Musgo 10, Raiz 4). O que explica a diferença?',
          context: { code: { language: 'python', source: "m = field_log.merge(collectors, left_on='collector', right_on='name')\nm.groupby('guild').size()" } },
          options: [
            'O merge interno descartou, sem aviso, as linhas cujo texto de collector não é idêntico ao name do cadastro (espaços e maiúsculas diferentes)',
            'O merge removeu automaticamente as duplicatas exatas do caderno antes de juntar',
            'O groupby descartou as linhas que têm kg nulo ou "n/d"',
            'O cadastro tem coletores repetidos e o merge eliminou as repetições',
          ],
          correct: 0,
          explanation: 'O merge padrão é interno: só ficam as linhas cuja chave existe dos dois lados, e "  Heron Seiva" não é igual a "Heron Seiva". Nada avisa que 33 linhas sumiram. Padronize a chave e use how="left" com uma checagem de nulos para enxergar quem não casou.',
          skills: ['py.merge', 'py.interpretation'],
          hints: [
            'Pense em quais linhas de field_log conseguem encontrar um par em collectors só comparando o texto.',
            'O merge sem how= é interno. O que ele faz com as linhas sem par?',
            'Compare "  Heron Seiva" com "Heron Seiva" letra por letra: para o pandas são chaves diferentes.',
          ],
          commonErrors: [{ option: 1, message: 'merge não remove duplicatas: cópias exatas que casam com o cadastro continuam todas no resultado. A perda vem das chaves que não casam.' }],
        },
        {
          kind: 'python', dataset: 'forest',
          prompt: 'O caderno cobre abril e maio de 2026, e o sistema (harvests) também registra colheitas. Compare as duas fontes por coletor: kg_caderno é a soma do kg do caderno limpo (sem duplicatas, collector padronizado e ligado ao cadastro, kg convertido; inválidos não somam) e kg_sistema é a soma de kg em harvests com harvest_date de 2026-04-01 a 2026-05-31. Devolva name, kg_caderno, kg_sistema e diferenca (kg_caderno - kg_sistema), com 2 casas, uma linha por coletor que aparece no caderno.',
          expectedColumns: ['name', 'kg_caderno', 'kg_sistema', 'diferenca'],
          starter: "fl = field_log.drop_duplicates().copy()\n# limpe collector e kg\ncad = ...\nperiodo = harvests[...]\nsis = ...\nresultado = ...",
          solution: M1E6,
          skills: ['py.merge', 'py.datetime', 'py.business-metric'],
          hints: [
            'São duas somas por coletor vindas de fontes diferentes; a chave comum é o nome oficial do cadastro.',
            'Do lado do caderno, limpe e junte com collectors pelo nome; do lado do sistema, filtre o período e junte com collectors por collector_id.',
            "Use between('2026-04-01', '2026-05-31') em harvest_date, some por name nos dois lados e alinhe as Series pelo índice (join ou DataFrame).",
          ],
          explanation: exp(M1E6, 'Reconciliar fontes exige a mesma chave e o mesmo período dos dois lados. Somar harvests do semestre inteiro, ou juntar o caderno sem padronizar nomes, cria diferenças que não existem.'),
          commonErrors: [
            { solution: py`${LIMPA}
cad = fl.merge(collectors, left_on='collector', right_on='name').groupby('name')['kg'].sum()
sis = harvests.merge(collectors, on='collector_id').groupby('name')['kg'].sum()
r = cad.to_frame('kg_caderno').join(sis.rename('kg_sistema'), how='left')
r['diferenca'] = r['kg_caderno'] - r['kg_sistema']
resultado = r.round(2).rename_axis('name').reset_index()`, message: 'harvests não foi filtrado para abril e maio: o sistema soma o semestre inteiro e a diferença deixa de comparar o mesmo período.' },
            { solution: py`${LIMPA}
cad = fl.merge(collectors, left_on='collector', right_on='name').groupby('name')['kg'].sum()
periodo = harvests[(harvests['harvest_date'] >= '2026-04-01') & (harvests['harvest_date'] < '2026-05-01')]
sis = periodo.merge(collectors, on='collector_id').groupby('name')['kg'].sum()
r = cad.to_frame('kg_caderno').join(sis.rename('kg_sistema'), how='left')
r['diferenca'] = r['kg_caderno'] - r['kg_sistema']
resultado = r.round(2).rename_axis('name').reset_index()`, message: 'O filtro cortou o período em 2026-05-01 e deixou maio de fora. O caderno cobre abril e maio, o sistema precisa cobrir o mesmo intervalo.' },
          ],
        },
      ],
    },
    // M2 dados problemáticos
    {
      title: 'Lama de Várias Fontes',
      briefing: 'O posto do Vale mandou o lote de remessas de junho em CSV, no padrão de planilha brasileira. Ele chega com vírgula decimal, ponto de milhar, datas em dois formatos, chaves digitadas à mão, coletores que não existem e pesos impossíveis. O texto do lote já está no editor.',
      difficulty: 'hard',
      exercises: [
        {
          kind: 'python', dataset: 'forest',
          prompt: 'Leia o lote de remessas (texto já no editor) com pd.read_csv de forma que kg e valor cheguem como números: separador ";", vírgula decimal, ponto de milhar e "n/d" como valor ausente. Devolva remessa, kg e valor de todas as linhas do lote.',
          expectedColumns: ['remessa', 'kg', 'valor'],
          starter: py`import io
dados = """${REM}"""
df = pd.read_csv(io.StringIO(dados), sep=';')
resultado = df[['remessa', 'kg', 'valor']]`,
          solution: M2E1,
          context: { text: REGRAS },
          skills: ['py.io', 'py.type-convert'],
          hints: [
            'Olhe as linhas R-106 e R-109: um peso escrito com ponto de milhar e um peso escrito como texto.',
            'read_csv tem parâmetros para cada costume da planilha: decimal, thousands e na_values. Se um único valor não converte, a coluna inteira fica texto.',
            "Acrescente decimal=',', thousands='.' e na_values=['n/d'] ao read_csv e confira df.dtypes: kg e valor precisam sair float64.",
          ],
          explanation: exp(M2E1, 'Basta um "1.250,0" ou um "n/d" para a coluna inteira virar texto. Declarar decimal, thousands e na_values na leitura resolve na origem, sem replace manual depois.'),
          commonErrors: [
            { solution: py`import io
dados = """${REM}"""
df = pd.read_csv(io.StringIO(dados), sep=';', decimal=',', na_values=['n/d'])
resultado = df[['remessa', 'kg', 'valor']]`, message: 'Faltou thousands=".": "1.250,0" e "150.000,00" não convertem e kg e valor continuam texto.' },
            { solution: py`import io
dados = """${REM}"""
df = pd.read_csv(io.StringIO(dados), sep=';', decimal=',', thousands='.')
resultado = df[['remessa', 'kg', 'valor']]`, message: 'Faltou na_values=["n/d"]: o "n/d" de R-109 impede a conversão e a coluna kg inteira fica como texto.' },
          ],
        },
        {
          kind: 'python', dataset: 'forest',
          prompt: 'A coluna data do lote mistura dois formatos (AAAA-MM-DD e DD/MM/AAAA) e tem pelo menos uma data impossível. Converta-a para data aceitando os dois formatos, sem deixar o pandas adivinhar, e deixe as inválidas como NaT. Devolva remessa e data.',
          expectedColumns: ['remessa', 'data'],
          starter: py`${LER}
# converta df['data'] aceitando AAAA-MM-DD e DD/MM/AAAA
resultado = df[['remessa', 'data']]`,
          solution: M2E2,
          context: { text: REGRAS },
          skills: ['py.datetime', 'py.io'],
          hints: [
            'Conte quantas datas o pandas converte se você não informar o formato. Algum formato inteiro some?',
            'Sem format, o pandas 2 deduz o formato pela primeira linha e aplica a todas; o que não segue vira NaT com errors="coerce".',
            "Converta duas vezes, uma com format='%Y-%m-%d' e outra com format='%d/%m/%Y', ambas com errors='coerce', e junte com fillna.",
          ],
          explanation: exp(M2E2, 'Cada conversão só aceita o seu formato, e o fillna completa uma com a outra. "2026-06-31" falha nas duas e fica NaT, que é exatamente o que a regra R2 precisa enxergar.'),
          commonErrors: [
            { solution: py`${LER}
df['data'] = pd.to_datetime(df['data'], errors='coerce')
resultado = df[['remessa', 'data']]`, message: 'Sem format, o pandas deduziu AAAA-MM-DD pela primeira linha e transformou todas as datas DD/MM/AAAA em NaT, sem erro.' },
          ],
        },
        {
          kind: 'python', dataset: 'forest',
          prompt: 'Aplique a regra R5 (kg preenchido, maior que 0 e no máximo 50) ao lote lido corretamente. Liste as remessas que violam R5 com o motivo: "sem peso" quando kg é nulo e "fora da faixa" nos demais casos. Devolva remessa, kg e motivo.',
          expectedColumns: ['remessa', 'kg', 'motivo'],
          starter: py`${LER}
fora = ...
r = df[fora].copy()
r['motivo'] = ...
resultado = r[['remessa', 'kg', 'motivo']]`,
          solution: M2E3,
          context: { text: REGRAS },
          skills: ['py.validation', 'py.isin-between', 'py.nulls'],
          hints: [
            'Há três jeitos de violar R5 neste lote: peso ausente, peso zero ou negativo e peso absurdo.',
            'between(0, 50) inclui as duas pontas, então aceitaria kg igual a 0. E qualquer comparação com NaN dá False.',
            "Monte a máscara com isna() | (kg <= 0) | (kg > 50) e use np.where(r['kg'].isna(), 'sem peso', 'fora da faixa').",
          ],
          explanation: exp(M2E3, 'R5 tem a ponta de baixo aberta (0 não vale) e a de cima fechada (50 vale). Escrever as comparações à mão deixa isso explícito; between incluiria o zero.'),
          commonErrors: [
            { solution: py`${LER}
fora = ~df['kg'].between(0, 50)
r = df[fora].copy()
r['motivo'] = np.where(r['kg'].isna(), 'sem peso', 'fora da faixa')
resultado = r[['remessa', 'kg', 'motivo']]`, message: 'between(0, 50) inclui o 0, então a remessa com peso zero passou. R5 pede kg maior que 0.' },
          ],
        },
        {
          kind: 'python', dataset: 'forest',
          prompt: 'Aplique as regras R3 e R4: coletor_id precisa existir em collectors e especie_id em species (um coletor_id vazio também é falha). Liste as remessas que quebram pelo menos uma das duas, com coletor_ok e especie_ok (True/False). Devolva remessa, coletor_ok e especie_ok.',
          expectedColumns: ['remessa', 'coletor_ok', 'especie_ok'],
          starter: py`${LER}
df['coletor_ok'] = ...
df['especie_ok'] = ...
resultado = ...`,
          solution: M2E4,
          context: { text: REGRAS },
          skills: ['py.anti-join', 'py.validation', 'py.nulls'],
          hints: [
            'Uma chave órfã é um código que aponta para um cadastro onde ele não existe. Aqui há dois cadastros para conferir.',
            'isin contra a coluna de ids do cadastro responde "existe?" linha a linha, e um NaN nunca está na lista.',
            "Crie as duas colunas com isin e filtre as linhas em que (coletor_ok & especie_ok) é False, sem descartar as linhas com coletor vazio.",
          ],
          explanation: exp(M2E4, 'isin devolve False para NaN, então o coletor vazio cai como falha sem tratamento especial. Remover os vazios antes (dropna) esconderia justamente uma das remessas problemáticas.'),
          commonErrors: [
            { solution: py`${LER}
df = df.dropna(subset=['coletor_id'])
df['coletor_ok'] = df['coletor_id'].isin(collectors['collector_id'])
df['especie_ok'] = df['especie_id'].isin(species['species_id'])
resultado = df[~(df['coletor_ok'] & df['especie_ok'])][['remessa', 'coletor_ok', 'especie_ok']]`, message: 'O dropna em coletor_id apagou a remessa sem coletor antes da checagem. Coletor vazio também quebra R3 e precisa aparecer.' },
          ],
        },
        {
          kind: 'python', dataset: 'forest',
          prompt: 'Regra R1: a remessa é a chave do lote, mas o posto digitou algumas à mão. Compare a chave sem espaços nas pontas e em maiúsculas e conte quantas linhas cada chave tem. Devolva só as chaves repetidas, com chave e linhas.',
          expectedColumns: ['chave', 'linhas'],
          starter: py`${LER}
df['chave'] = ...
resultado = ...`,
          solution: M2E5,
          context: { text: REGRAS },
          skills: ['py.duplicates', 'py.text-clean'],
          hints: [
            'Leia a coluna remessa linha por linha: alguma aparece duas vezes com grafia um pouco diferente?',
            'duplicated() na coluna bruta compara texto exato; normalize a chave antes de procurar repetições.',
            "df['chave'] = df['remessa'].str.strip().str.upper(), depois groupby('chave').size() e filtre linhas > 1.",
          ],
          explanation: exp(M2E5, '"r-111 " e "R-111" são a mesma remessa: a diferença está só na digitação. Normalizar a chave antes de contar é o que revela a duplicata.'),
          commonErrors: [
            { solution: py`${LER}
contagem = df.groupby('remessa').size().reset_index(name='linhas')
resultado = contagem[contagem['linhas'] > 1]`, message: 'A contagem usou a remessa bruta: "r-111 " e "R-111" parecem diferentes e nenhuma repetição aparece. Normalize a chave antes.' },
          ],
        },
        {
          kind: 'answer',
          prompt: 'Aplicando as cinco regras ao lote de remessas (em R1, a primeira ocorrência de cada chave fica e as seguintes são reprovadas), quantas remessas ficam aprovadas?',
          context: { text: REGRAS, code: { language: 'text', source: REM } },
          answers: [6],
          format: 'number',
          explanation: 'Aprovadas: R-101, R-102, R-103, R-111, R-113 e R-114. Caem R-104 (espécie 13 órfã), R-105 (coletor 99), R-106 (1.250 kg), R-107 (peso negativo), R-108 (sem coletor), R-109 (sem peso), R-110 (peso zero), "r-111 " (cópia de R-111) e R-112 (31 de junho não existe).',
          skills: ['py.validation', 'py.interpretation'],
          hints: [
            'Passe por cada linha e marque a primeira regra que ela quebra. Uma linha só precisa falhar em uma.',
            'Atenção aos casos-limite: 0 kg não vale, 2026-06-31 não existe e "r-111 " é a mesma chave de R-111.',
            'São 15 linhas; 9 delas quebram alguma regra (2 por chave órfã ou vazia, 4 por peso, 1 por data, 1 por duplicata, 1 por espécie).',
          ],
          commonErrors: [{ answer: 7, message: 'Você aprovou "r-111 " como remessa nova. Sem espaços e em maiúsculas ela é R-111, e R1 reprova a segunda ocorrência.' }],
        },
      ],
    },
    // M3 erro não óbvio
    {
      title: 'O Erro Que Não Grita',
      briefing: 'Os piores erros do brejo não quebram o código: eles devolvem um número bonito e errado. Cada script desta missão roda sem nenhum aviso. Descubra onde a verdade foi engolida e devolva o resultado certo.',
      difficulty: 'hard',
      exercises: [
        {
          kind: 'python', dataset: 'forest',
          prompt: 'O relatório abaixo diz que 100% dos registros de todas as zonas têm nota de qualidade, mas você sabe que há notas em branco no caderno. Encontre o erro, corrija e devolva zone e pct_com_nota (0 a 100, 2 casas).',
          context: { code: { language: 'python', source: M3E1_BUG } },
          expectedColumns: ['zone', 'pct_com_nota'],
          starter: M3E1_BUG,
          solution: M3E1,
          skills: ['py.debug', 'py.nulls', 'py.dtypes'],
          hints: [
            'Rode o script até a linha de quality e olhe fl["quality"].unique(): os vazios ainda são nulos?',
            'Converter uma coluna com astype(str) transforma None em um texto de verdade, e notna() passa a dizer True para ele.',
            'Os métodos .str já ignoram nulos sozinhos: retire o astype(str) e os vazios continuam nulos para o notna().',
          ],
          explanation: exp(M3E1, 'astype(str) troca None pelo texto "None" (e NaN por "nan"). A partir daí nenhum nulo existe, notna() é sempre True e o percentual vira 100. Os acessores .str já preservam os nulos.'),
          commonErrors: [{ solution: M3E1_BUG, message: 'Este é o código original: astype(str) transformou os nulos em texto "NONE" e notna() conta todos como preenchidos.' }],
        },
        {
          kind: 'python', dataset: 'forest',
          prompt: 'A feira de junho e julho vendeu bem, mas o relatório mensal abaixo mostra vendas em março e maio e esquece metade dos pedidos. As datas do arquivo estão todas em DD/MM/AAAA. Corrija e devolva mes (AAAA-MM) e valor (soma).',
          context: { code: { language: 'python', source: M3E2_BUG } },
          expectedColumns: ['mes', 'valor'],
          starter: M3E2_BUG,
          solution: M3E2,
          skills: ['py.debug', 'py.datetime'],
          hints: [
            'Imprima df["data"] depois da conversão e compare com o texto original de cada pedido.',
            'Sem format, o pandas deduz MM/DD/AAAA pela primeira linha: 03/06 vira 6 de março, e 15/06 não cabe e vira NaT em silêncio por causa do errors="coerce".',
            "Informe format='%d/%m/%Y' na conversão e acrescente um assert de que nenhuma data ficou NaT.",
          ],
          explanation: exp(M3E2, 'errors="coerce" é útil, mas esconde o problema quando o formato está errado. Fixar format e checar que não sobrou NaT transforma um erro silencioso em um erro barulhento.'),
          commonErrors: [{ solution: M3E2_BUG, message: 'Este é o código original: sem format, 03/06 vira março e as datas com dia maior que 12 viram NaT e somem do groupby.' }],
        },
        {
          kind: 'python', dataset: 'forest',
          prompt: 'O relatório de kg por categoria abaixo não fecha com o total de harvests, e ninguém sabe por quê. Corrija-o para que a soma das categorias bata com a soma de kg de harvests: colheitas cuja espécie não está no catálogo entram como category "Sem catálogo". Devolva category e kg_total (2 casas).',
          context: { code: { language: 'python', source: M3E3_BUG } },
          expectedColumns: ['category', 'kg_total'],
          starter: M3E3_BUG,
          solution: M3E3,
          skills: ['py.debug', 'py.merge', 'py.validation'],
          hints: [
            'Compare harvests["kg"].sum() com a soma da coluna de kg do relatório. A diferença corresponde a quais colheitas?',
            'O merge interno descarta colheitas cujo species_id não existe em species: são chaves órfãs.',
            "Use how='left', preencha category nula com 'Sem catálogo' e confira com um assert que a soma bate com a de harvests.",
          ],
          explanation: exp(M3E3, 'Toda junção que alimenta um total deve terminar com uma soma de controle. O merge interno perdeu as três colheitas com species_id 13 e nada avisou; o merge à esquerda as mantém e o rótulo deixa a falha visível no relatório.'),
          commonErrors: [{ solution: M3E3_BUG, message: 'Este é o código original: o merge interno descarta as colheitas com espécie fora do catálogo e o total fica menor que o de harvests.' }],
        },
        {
          kind: 'python', dataset: 'forest',
          prompt: 'O cadastro de clientes da botica precisa de uma contagem de clientes únicos por cidade, e a identidade de um cliente é o email (sem espaços e minúsculo). O código abaixo conta gente a mais em duas cidades. Corrija e devolva cidade e clientes.',
          context: { code: { language: 'python', source: M3E4_BUG } },
          expectedColumns: ['cidade', 'clientes'],
          starter: M3E4_BUG,
          solution: M3E4,
          skills: ['py.debug', 'py.duplicates', 'py.text-clean'],
          hints: [
            'Procure no arquivo pessoas que aparecem duas vezes com o email escrito de outro jeito.',
            'drop_duplicates() compara os textos como estão naquele momento. A ordem das etapas decide o que ele enxerga.',
            "Padronize email e cidade primeiro e só depois remova duplicatas com subset='email'.",
          ],
          explanation: exp(M3E4, 'Antes da padronização, " Ana.Lima@Botica.com " e "ana.lima@botica.com" são textos diferentes, então o drop_duplicates mantém os dois. Limpar e depois deduplicar pela chave de identidade resolve.'),
          commonErrors: [{ solution: M3E4_BUG, message: 'Este é o código original: a deduplicação rodou antes da padronização e as variações de email do mesmo cliente sobreviveram.' }],
        },
        {
          kind: 'choice',
          prompt: 'Depois de converter kg (os inválidos viraram NaN), um colega quer um único assert que garanta "nenhum peso negativo e nenhum peso faltando". Qual das versões abaixo passa sem erro mesmo com NaN na coluna, dando uma falsa sensação de segurança?',
          options: [
            "assert not (fl['kg'] < 0).any()",
            "assert (fl['kg'] >= 0).all()",
            "assert fl['kg'].between(0, 50).all()",
            "assert fl['kg'].notna().all() and (fl['kg'] >= 0).all()",
          ],
          correct: 0,
          explanation: 'NaN < 0 é False, então "nenhum negativo" é verdadeiro mesmo com pesos faltando, e o assert passa. Nas outras versões a comparação com NaN também dá False, mas ela está do lado que precisa ser True, e o assert falha como deveria. Para checar ausência, teste notna() explicitamente.',
          skills: ['py.validation', 'py.nulls'],
          hints: [
            'Toda comparação com NaN (<, >=, between) devolve False. Pense em qual lado do assert esse False cai.',
            'Em "not (x < 0).any()", um False vira motivo para passar; em "(x >= 0).all()", um False reprova.',
            'Procure a versão em que o NaN, ao virar False, ajuda o assert a ser verdadeiro.',
          ],
          commonErrors: [{ option: 1, message: 'NaN >= 0 é False, e basta um False para all() reprovar: esta versão falha com pesos faltando. A que passa em silêncio é a que testa a ausência de negativos.' }],
        },
        {
          kind: 'python', dataset: 'forest',
          prompt: 'O resumo de notas abaixo soma 100% sem mostrar quem ficou sem nota, e o mestre da guilda acha que todo registro foi avaliado. Refaça sem as duplicatas exatas: percentual (0 a 100, 2 casas) de cada quality sobre TODOS os registros, com as notas em branco aparecendo como "sem nota". Devolva quality e pct.',
          context: { code: { language: 'python', source: M3E6_BUG } },
          expectedColumns: ['quality', 'pct'],
          starter: M3E6_BUG,
          solution: M3E6,
          skills: ['py.debug', 'py.nulls', 'py.share-of-total'],
          hints: [
            'Some os percentuais do resultado e compare a quantidade de registros com notas com o total do caderno.',
            'value_counts ignora nulos por padrão, inclusive no denominador do normalize=True.',
            "Transforme os nulos em uma categoria antes de contar: fl['quality'].fillna('sem nota').value_counts(normalize=True).",
          ],
          explanation: exp(M3E6, 'Com os nulos fora, o denominador encolhe e as notas parecem mais frequentes do que são. Rotular a ausência mantém o denominador igual ao total de registros (value_counts(dropna=False) também mostraria os nulos).'),
          commonErrors: [{ solution: M3E6_BUG, message: 'Este é o código original: value_counts descartou as notas em branco e os percentuais foram calculados só sobre os registros avaliados.' }],
        },
      ],
    },
    // M4 decisões técnicas
    {
      title: 'Escolhas Sob Pressão',
      briefing: 'Limpar não é só aplicar funções: cada conserto é uma decisão com consequência. A guilda impõe restrições de verdade (o total tem de fechar, a média não pode mentir, o cadastro precisa estar atualizado) e você escolhe o caminho que as respeita.',
      difficulty: 'hard',
      exercises: [
        {
          kind: 'choice',
          prompt: 'O relatório de kg por zona tem duas exigências: a média de kg de cada zona não pode ser distorcida por pesos inválidos, e o número de registros de cada zona precisa bater com o caderno. O que fazer com os 5 registros (sem duplicatas) que ficaram sem kg válido?',
          options: [
            'Manter os registros com kg como NaN (sum e mean do pandas ignoram NaN) e informar à parte quantos ficaram sem peso',
            'Preencher kg inválido com 0, para nenhum registro se perder',
            'Apagar os registros com dropna(subset=["kg"]), já que não têm peso',
            'Preencher kg inválido com a média geral do caderno, para não mexer na média',
          ],
          correct: 0,
          explanation: 'Só manter o NaN atende às duas exigências: a contagem continua completa e a média usa apenas pesos reais. Zero puxa a média para baixo, dropna quebra a contagem, e a média geral inventa pesos que alteram a média de cada zona (ela só preserva a média do caderno inteiro).',
          skills: ['py.nulls', 'py.interpretation'],
          hints: [
            'Teste cada opção contra as duas exigências: a contagem de registros e a média por zona.',
            'Pense no que cada valor de preenchimento faz com a média de uma zona específica, não com a do caderno inteiro.',
            'O pandas já ignora NaN em sum e mean: às vezes a melhor decisão é não preencher e documentar.',
          ],
          commonErrors: [{ option: 1, message: 'Com 0 a contagem fecha, mas cada zero entra na média como um peso real e derruba o kg médio da zona.' }],
        },
        {
          kind: 'python', dataset: 'forest',
          prompt: 'Para estimar o faturamento, a guilda precisa de um peso para todo registro e decidiu: kg inválido é preenchido com a mediana de kg da própria espécie, e o relatório informa quantos pesos foram imputados. Sem as duplicatas exatas, padronize species (strip + capitalize) e converta kg. Devolva species, kg_total (com imputação, 2 casas) e imputados.',
          expectedColumns: ['species', 'kg_total', 'imputados'],
          starter: "fl = field_log.drop_duplicates().copy()\n# padronize species e converta kg\nmediana = fl.groupby('species')['kg'].transform(...)\nfl['imputado'] = ...\nfl['kg'] = ...\nresultado = ...",
          solution: M4E2,
          skills: ['py.transform', 'py.nulls'],
          hints: [
            'Cada espécie tem uma mediana diferente, e o valor imputado precisa ficar alinhado linha a linha com o registro que falta.',
            'groupby(...).transform("median") devolve a mediana do grupo repetida em cada linha, pronta para o fillna.',
            "Marque fl['imputado'] = fl['kg'].isna() ANTES do fillna e depois agregue com kg_total=('kg', 'sum') e imputados=('imputado', 'sum').",
          ],
          explanation: exp(M4E2, 'transform devolve uma Series do tamanho do DataFrame, então o fillna encaixa a mediana certa em cada linha. Marcar o imputado antes do preenchimento é o que documenta a decisão.'),
          commonErrors: [
            { solution: py`${LIMPA}
fl['imputado'] = fl['kg'].isna()
fl['kg'] = fl['kg'].fillna(fl['kg'].median())
resultado = fl.groupby('species', as_index=False).agg(kg_total=('kg', 'sum'), imputados=('imputado', 'sum'))
resultado['kg_total'] = resultado['kg_total'].round(2)`, message: 'Você usou a mediana geral do caderno. A decisão foi imputar com a mediana da própria espécie (groupby + transform).' },
          ],
        },
        {
          kind: 'python', dataset: 'forest',
          prompt: 'O cadastro de clientes chegou como histórico de atualizações, fora de ordem cronológica. Restrição: cada cliente aparece uma única vez, com a versão mais recente segundo atualizado_em. Devolva cliente, email e cidade.',
          context: { code: { language: 'text', source: ATUALIZACOES } },
          expectedColumns: ['cliente', 'email', 'cidade'],
          starter: py`import io
dados = """${ATUALIZACOES}"""
df = pd.read_csv(io.StringIO(dados), sep=';', parse_dates=['atualizado_em'])
resultado = ...`,
          solution: M4E3,
          skills: ['py.duplicates', 'py.sort', 'py.datetime'],
          hints: [
            'Olhe o cliente C04: a última linha dele no arquivo não é a atualização mais recente.',
            'drop_duplicates com keep="last" fica com a última linha na ordem atual do DataFrame, não com a data maior.',
            "Ordene por atualizado_em antes e então use drop_duplicates('cliente', keep='last').",
          ],
          explanation: exp(M4E3, 'keep="last" é posicional. Só depois de ordenar por data a última posição de cada cliente passa a ser a versão mais recente.'),
          commonErrors: [
            { solution: py`import io
dados = """${ATUALIZACOES}"""
df = pd.read_csv(io.StringIO(dados), sep=';')
df = df.drop_duplicates('cliente', keep='last')
resultado = df[['cliente', 'email', 'cidade']]`, message: 'Sem ordenar por atualizado_em, keep="last" pega a última linha do arquivo. Para C04 isso é a versão de janeiro, mais antiga.' },
          ],
        },
        {
          kind: 'python', dataset: 'forest',
          prompt: 'Regra da guilda: os registros de um coletor só entram no relatório se no máximo 15% deles tiverem kg inválido; acima disso, voltam para revisão. Sem as duplicatas exatas, padronize collector (strip + title) e converta kg. Devolva collector, pct_invalido (0 a 100, 2 casas) e decisao ("aceitar" ou "revisar").',
          expectedColumns: ['collector', 'pct_invalido', 'decisao'],
          starter: "fl = field_log.drop_duplicates().copy()\n# padronize collector e converta kg\nfl['invalido'] = ...\nr = fl.groupby('collector', as_index=False)['invalido'].mean()\nresultado = ...",
          solution: M4E4,
          skills: ['py.validation', 'py.business-metric', 'py.groupby'],
          hints: [
            'A decisão é por coletor: primeiro meça a fração de registros com kg inválido de cada um.',
            'A média de uma coluna booleana é a fração de True. Multiplique por 100 e compare com o limite.',
            "Com pct_invalido pronto, np.where(r['pct_invalido'] <= 15, 'aceitar', 'revisar') aplica a regra (15% ainda é aceito).",
          ],
          explanation: exp(M4E4, 'Transformar a regra em código deixa a decisão auditável. As duplicatas precisam sair antes, senão as cópias mudam o denominador de quem foi sincronizado duas vezes.'),
          commonErrors: [
            { solution: "fl = field_log.copy()\nfl['collector'] = fl['collector'].str.strip().str.title()\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nfl['invalido'] = fl['kg'].isna()\nr = fl.groupby('collector', as_index=False)['invalido'].mean()\nr['pct_invalido'] = (r['invalido'] * 100).round(2)\nr['decisao'] = np.where(r['pct_invalido'] <= 15, 'aceitar', 'revisar')\nresultado = r[['collector', 'pct_invalido', 'decisao']]", message: 'Faltou remover as duplicatas exatas: as cópias entram no denominador e mudam o percentual de quem teve linhas sincronizadas duas vezes.' },
          ],
        },
        {
          kind: 'python', dataset: 'forest',
          prompt: 'No arquivo de pesagens abaixo, algumas remessas aparecem duas vezes. Decisão da guilda: repetição idêntica é removida sem perguntar; a mesma remessa com pesos diferentes é um conflito que vai para revisão humana. Classifique cada remessa repetida. Devolva remessa e tipo ("exata" ou "conflito").',
          context: { code: { language: 'text', source: PESAGENS } },
          expectedColumns: ['remessa', 'tipo'],
          starter: py`import io
dados = """${PESAGENS}"""
df = pd.read_csv(io.StringIO(dados), sep=';', decimal=',')
resultado = ...`,
          solution: M4E5,
          skills: ['py.duplicates', 'py.groupby'],
          hints: [
            'Há dois tipos de repetição aqui: mesma chave com mesmo conteúdo e mesma chave com conteúdo diferente.',
            'duplicated("remessa", keep=False) marca todas as linhas de uma chave repetida; nunique de kg por remessa diz se as versões concordam.',
            "rep = df[df.duplicated('remessa', keep=False)]; conte rep.groupby('remessa')['kg'].nunique() e classifique com np.where(> 1, 'conflito', 'exata').",
          ],
          explanation: exp(M4E5, 'duplicated() sem subset só vê cópias exatas e deixaria os conflitos de fora. Repetir pela chave e medir quantas versões existem separa o que pode ser automático do que precisa de alguém decidindo.'),
          commonErrors: [
            { solution: py`import io
dados = """${PESAGENS}"""
df = pd.read_csv(io.StringIO(dados), sep=';', decimal=',')
rep = df[df.duplicated(keep=False)]
versoes = rep.groupby('remessa')['kg'].nunique()
resultado = pd.DataFrame({'remessa': versoes.index, 'tipo': np.where(versoes > 1, 'conflito', 'exata')})`, message: 'duplicated() sem subset só encontra linhas idênticas. As remessas com pesos diferentes, que são os conflitos, ficaram de fora.' },
          ],
        },
        {
          kind: 'choice',
          prompt: 'A lista oficial de zonas é fechada (quatro nomes) e novos lotes podem trazer abreviações que você ainda não viu, como "V. Sombrio". Qual estratégia de padronização atende melhor a essa restrição?',
          options: [
            'Normalizar (strip, espaços repetidos, title), aplicar um dicionário com os apelidos conhecidos e conferir com isin na lista oficial, separando para revisão o que não casar',
            'Aplicar apenas strip().str.title(), que resolve maiúsculas e espaços de qualquer grafia',
            'Usar um replace com regex que troque qualquer texto iniciado pela mesma letra pelo nome oficial correspondente',
            'Descartar os registros cuja zona não esteja escrita exatamente como na lista oficial',
          ],
          correct: 0,
          explanation: 'Com uma lista fechada, a validação final (isin) é o que garante que nada passou torto: o apelido novo cai na revisão em vez de virar uma quinta zona. title() sozinho não resolve abreviações, o regex por inicial erra em nomes parecidos e descartar perde dados válidos.',
          skills: ['py.text-clean', 'py.validation'],
          hints: [
            'Pergunte o que acontece com "V. Sombrio" em cada estratégia.',
            'Normalizar resolve maiúsculas e espaços, mas não ensina o código que "V." quer dizer "Vale".',
            'Quando a lista de valores válidos é conhecida, use-a como checagem no fim da limpeza.',
          ],
          commonErrors: [{ option: 1, message: 'title() deixa "V. Sombrio" como "V. Sombrio": uma quinta zona aparece no relatório sem ninguém perceber.' }],
        },
      ],
    },
    // M5 interpretar resultados
    {
      title: 'O Que os Números Contam',
      briefing: 'O Conselho não quer só o caderno limpo: quer saber quanto se perdeu na limpeza, onde estão os problemas e que conclusões ainda são seguras. Meça, documente e interprete.',
      difficulty: 'hard',
      exercises: [
        {
          kind: 'python', dataset: 'forest',
          prompt: 'Monte o funil de limpeza do caderno: quantas linhas restam depois de cada etapa, nesta ordem: "bruto" (field_log como chegou), "sem duplicatas", "kg valido" (kg convertido e não nulo) e "data valida" (logged_on convertida e não nula). Cada etapa parte do resultado da anterior. Devolva etapa e linhas, na ordem do funil.',
          expectedColumns: ['etapa', 'linhas'],
          ordered: true,
          starter: "b = field_log\ns = b.drop_duplicates().copy()\n# kg valido parte de s, data valida parte de kg valido\nresultado = pd.DataFrame({'etapa': ['bruto', 'sem duplicatas', 'kg valido', 'data valida'], 'linhas': [...]})",
          solution: M5E1,
          skills: ['py.validation', 'py.interpretation'],
          hints: [
            'Um funil é cumulativo: cada etapa filtra o que sobrou da etapa anterior, não o caderno original.',
            'Guarde cada etapa em uma variável (s, k, d) e use len() de cada uma.',
            "k = s com kg convertido e dropna(subset=['kg']); d = k com logged_on convertida e dropna(subset=['logged_on']).",
          ],
          explanation: exp(M5E1, 'O funil documenta a limpeza: mostra quantas linhas cada regra tirou e permite conferir que nenhuma etapa removeu mais do que deveria.'),
          commonErrors: [
            { solution: "b = field_log\ns = b.drop_duplicates().copy()\ns['kg'] = pd.to_numeric(s['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nk = s.dropna(subset=['kg'])\ns['logged_on'] = pd.to_datetime(s['logged_on'], errors='coerce')\nd = s.dropna(subset=['logged_on'])\nresultado = pd.DataFrame({'etapa': ['bruto', 'sem duplicatas', 'kg valido', 'data valida'], 'linhas': [len(b), len(s), len(k), len(d)]})", message: 'A etapa "data valida" partiu de s (sem duplicatas), não de k. Num funil cada etapa filtra o que sobrou da anterior.' },
          ],
        },
        {
          kind: 'answer',
          prompt: 'Com o funil abaixo, que percentual dos registros únicos (sem duplicatas) chega ao fim da limpeza? Responda de 0 a 100, com 2 casas.',
          context: { table: { caption: 'Funil de limpeza do caderno', columns: ['etapa', 'linhas'], rows: [['bruto', 53], ['sem duplicatas', 48], ['kg valido', 43], ['data valida', 41]] } },
          answers: [85.42],
          format: 'number',
          explanation: '41 / 48 = 0,8542, ou 85,42%. A base é a etapa "sem duplicatas": as 5 linhas copiadas nunca foram registros de verdade, então não entram no denominador.',
          skills: ['py.interpretation', 'py.share-of-total'],
          hints: [
            'Identifique qual linha do funil é a base pedida e qual é o fim da limpeza.',
            'A base são os registros únicos, não as linhas brutas: as cópias não contam como registros perdidos.',
            'Divida as linhas da última etapa pelas linhas de "sem duplicatas" e multiplique por 100.',
          ],
          commonErrors: [{ answer: 77.36, message: 'Você dividiu por 53, as linhas brutas. A pergunta usa os registros únicos (48) como base.' }],
        },
        {
          kind: 'choice',
          prompt: 'A tabela mostra, por coletor (sem duplicatas), os registros, os pesos inválidos e o percentual inválido. O que ela permite concluir?',
          context: { table: { caption: 'kg inválido por coletor', columns: ['collector', 'registros', 'invalidos', 'pct_invalido'], rows: [['Ayla Musgo', 3, 0, 0], ['Bento Carvalho', 5, 1, 20], ['Cora Samambaia', 5, 1, 20], ['Davi Junco', 6, 1, 16.67], ['Elora Cipreste', 6, 0, 0], ['Fausto Liquen', 5, 1, 20], ['Gaia Orvalho', 5, 1, 20], ['Heron Seiva', 7, 0, 0], ['Iris Bétula', 6, 0, 0]] } },
          options: [
            'Os pesos inválidos estão espalhados (um por coletor em cinco coletores), o que aponta mais para o processo de registro do peso do que para uma pessoa específica',
            'Bento, Cora, Fausto e Gaia concentram os erros e devem ser treinados antes dos demais',
            'Como ninguém passa de 20%, a qualidade do kg é boa e não exige nenhuma ação',
            'Ayla, Elora, Heron e Iris ficaram em 0% porque registraram menos colheitas que os outros',
          ],
          correct: 0,
          explanation: 'Cada coletor afetado tem exatamente um peso inválido; os 20% vêm de bases pequenas (5 registros), não de um padrão pessoal. Cinco pessoas diferentes errando uma vez cada sugere um campo livre mal desenhado. Heron, com mais registros, tem 0%, o que derruba a última opção.',
          skills: ['py.interpretation'],
          hints: [
            'Olhe a coluna invalidos antes da coluna de percentual.',
            'Percentuais sobre bases pequenas parecem grandes: 1 em 5 já é 20%.',
            'Se o erro se repete uma vez em muitas pessoas, a causa provável é comum a todas elas.',
          ],
          commonErrors: [{ option: 1, message: 'Os 20% desses coletores são 1 erro em 5 registros, o mesmo único erro de Davi. Não há concentração em pessoas.' }],
        },
        {
          kind: 'python', dataset: 'forest',
          prompt: 'Meça o impacto da limpeza no peso de cada espécie. kg_ingenuo: o caderno bruto (com duplicatas), species padronizada (strip + capitalize) e kg convertido direto com pd.to_numeric(errors="coerce"), sem tratar a vírgula. kg_limpo: sem duplicatas, kg com strip e vírgula trocada por ponto. Devolva species, kg_ingenuo e kg_limpo (2 casas).',
          expectedColumns: ['species', 'kg_ingenuo', 'kg_limpo'],
          starter: "bruto = field_log.copy()\nbruto['species'] = bruto['species'].str.strip().str.capitalize()\nbruto['kg'] = pd.to_numeric(bruto['kg'], errors='coerce')\ningenuo = ...\n# versão limpa\nresultado = ...",
          solution: M5E4,
          skills: ['py.type-convert', 'py.duplicates', 'py.interpretation'],
          hints: [
            'São duas somas por espécie sobre o mesmo caderno, tratado de dois jeitos diferentes.',
            'A versão ingênua erra para os dois lados: as cópias inflam o total e os pesos com vírgula viram NaN e somem.',
            'Calcule as duas Series com groupby("species")["kg"].sum() e junte-as num DataFrame pelo índice.',
          ],
          explanation: exp(M5E4, 'Comparar as duas versões lado a lado mostra que a limpeza não é cosmética: algumas espécies ganham peso (vírgulas recuperadas) e outras perdem (cópias removidas).'),
          commonErrors: [
            { solution: "bruto = field_log.copy()\nbruto['species'] = bruto['species'].str.strip().str.capitalize()\nbruto['kg'] = pd.to_numeric(bruto['kg'].str.strip().str.replace(',', '.'), errors='coerce')\ningenuo = bruto.groupby('species')['kg'].sum()\nfl = field_log.drop_duplicates().copy()\nfl['species'] = fl['species'].str.strip().str.capitalize()\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nlimpo = fl.groupby('species')['kg'].sum()\nresultado = pd.DataFrame({'kg_ingenuo': ingenuo, 'kg_limpo': limpo}).round(2).rename_axis('species').reset_index()", message: 'Na versão ingênua você já tratou a vírgula. O pedido é converter o kg bruto direto, para medir quanto a vírgula ignorada custa.' },
          ],
        },
        {
          kind: 'choice',
          prompt: 'Depois da limpeza, o caderno tem 23 registros em 2026-04, 23 em 2026-05 e 2 sem data. O mestre da guilda quer anunciar que "maio teve mais registros que abril". Qual é a resposta mais honesta?',
          options: [
            'Não dá para afirmar: há empate entre os meses com data, e os 2 registros sem data podem pertencer a qualquer um deles',
            'Maio teve mais, porque os registros sem data provavelmente são os mais recentes',
            'Abril teve mais, porque os registros sem data devem ser descartados da comparação',
            'Os meses empataram, então a diferença real é zero com certeza',
          ],
          correct: 0,
          explanation: 'Com os dados disponíveis os meses empatam, e a incerteza dos 2 registros sem data é maior que a diferença observada. A conclusão correta reporta o empate e a limitação; afirmar qualquer vencedor (ou um empate garantido) vai além dos dados.',
          skills: ['py.interpretation', 'py.datetime'],
          hints: [
            'Compare o tamanho da diferença entre os meses com o tamanho do grupo sem data.',
            'Uma conclusão honesta diz o que os dados mostram e o que eles não permitem saber.',
            'Se os registros sem data puderem mudar o resultado, a afirmação não se sustenta.',
          ],
          commonErrors: [{ option: 3, message: 'O empate é entre os registros com data. Os 2 sem data podem desempatar para qualquer lado, então nem o empate é garantido.' }],
        },
        {
          kind: 'python', dataset: 'forest',
          prompt: 'Documente a qualidade do caderno: para cada coluna, o percentual (0 a 100, 2 casas) de registros sem duplicatas que passam na sua regra. logged_on: converte para data; collector: depois de strip + title, existe em collectors.name; species: depois de strip + capitalize, existe em species.name; zone: depois de padronizada, está entre os 4 nomes oficiais; kg: convertido, maior que 0 e no máximo 50; quality: preenchida. Devolva coluna e pct_valido.',
          expectedColumns: ['coluna', 'pct_valido'],
          starter: py`${LIMPA}
fl['logged_on'] = pd.to_datetime(fl['logged_on'], errors='coerce')
oficiais = ['Bosque Norte', 'Vale Sombrio', 'Clareira Dourada', 'Pântano Antigo']
checks = {'logged_on': ..., 'collector': ..., 'species': ..., 'zone': ..., 'kg': ..., 'quality': ...}
resultado = ...`,
          solution: M5E6,
          skills: ['py.validation', 'py.dict-comprehension'.replace('dict-comprehension', 'comprehension'), 'py.dataframe'],
          hints: [
            'Cada regra vira uma máscara booleana do tamanho do caderno; o percentual válido é a média dessa máscara.',
            'Guarde as máscaras num dicionário {coluna: máscara}. isin resolve as checagens contra o cadastro, o catálogo e a lista oficial.',
            "Monte o resultado com pd.DataFrame({'coluna': list(checks), 'pct_valido': [round(c.mean() * 100, 2) for c in checks.values()]}).",
          ],
          explanation: exp(M5E6, 'Um dicionário de regras é uma documentação executável: o mesmo código que mede a qualidade descreve o que "válido" significa para cada coluna.'),
          commonErrors: [
            { solution: py`${LIMPA.replace('field_log.drop_duplicates()', 'field_log')}
fl['logged_on'] = pd.to_datetime(fl['logged_on'], errors='coerce')
oficiais = ['Bosque Norte', 'Vale Sombrio', 'Clareira Dourada', 'Pântano Antigo']
checks = {
    'logged_on': fl['logged_on'].notna(),
    'collector': fl['collector'].isin(collectors['name']),
    'species': fl['species'].isin(species['name']),
    'zone': fl['zone'].isin(oficiais),
    'kg': (fl['kg'] > 0) & (fl['kg'] <= 50),
    'quality': fl['quality'].notna(),
}
resultado = pd.DataFrame({'coluna': list(checks), 'pct_valido': [round(c.mean() * 100, 2) for c in checks.values()]})`, message: 'Você mediu o caderno sem remover as duplicatas exatas: as linhas copiadas contaram duas vezes e deslocaram os percentuais. O enunciado pede registros sem duplicatas.' },
          ],
        },
      ],
    },
    // M6 armadilhas
    {
      title: 'Armadilhas do Brejo',
      briefing: 'O brejo esconde poços sob a lama: comparações que tratam nulo como resposta, textos que parecem números, denominadores que encolhem, datas que não existem e um ponto que apaga tudo. Pise em cada um com cuidado.',
      difficulty: 'hard',
      exercises: [
        {
          kind: 'python', dataset: 'forest',
          prompt: 'Liste os registros do caderno (sem duplicatas exatas) que têm nota de qualidade conhecida e diferente de "A". Devolva log_id e quality.',
          expectedColumns: ['log_id', 'quality'],
          starter: "fl = field_log.drop_duplicates()\nresultado = fl[...][['log_id', 'quality']]",
          solution: M6E1,
          skills: ['py.mask', 'py.nulls'],
          hints: [
            'Confira se alguma linha do seu resultado tem quality vazia.',
            'Para o pandas, um valor nulo é "diferente de A": a comparação != devolve True para NaN e None.',
            "Combine duas condições: fl['quality'].notna() & (fl['quality'] != 'A').",
          ],
          explanation: exp(M6E1, '!= é a única comparação que dá True com nulo, e por isso ela arrasta os registros sem nota para o filtro. "Nota conhecida" precisa virar uma condição explícita.'),
          commonErrors: [{ solution: "fl = field_log.drop_duplicates()\nresultado = fl[fl['quality'] != 'A'][['log_id', 'quality']]", message: 'Os registros sem nota entraram: None != "A" é True. Exija também quality.notna().' }],
        },
        {
          kind: 'python', dataset: 'forest',
          prompt: 'Um colega listou as colheitas "pesadas" (mais de 9 kg) com fl[fl["kg"].str.strip() > "9"] e o resultado incluiu 9,7 mas deixou 12,1 de fora. Liste corretamente os registros sem duplicatas com mais de 9 kg. Devolva log_id e kg (numérico).',
          expectedColumns: ['log_id', 'kg'],
          starter: "fl = field_log.drop_duplicates().copy()\nfl['kg'] = ...\nresultado = ...",
          solution: M6E2,
          skills: ['py.type-convert', 'py.mask'],
          hints: [
            'Pense em como o Python compara "12.1" com "9" quando os dois são texto.',
            'Textos são comparados caractere a caractere: "1" vem antes de "9", então "12.1" < "9".',
            'Converta kg para número (strip, vírgula vira ponto, to_numeric) antes de filtrar com > 9.',
          ],
          explanation: exp(M6E2, 'Comparação de texto é alfabética, não numérica. Qualquer filtro de faixa exige o tipo certo antes, e a vírgula precisa ser tratada para "10,8" não virar NaN.'),
          commonErrors: [
            { solution: "fl = field_log.drop_duplicates().copy()\nr = fl[fl['kg'].str.strip() > '9']\nresultado = pd.DataFrame({'log_id': r['log_id'], 'kg': pd.to_numeric(r['kg'].str.strip().str.replace(',', '.'), errors='coerce')})", message: 'O filtro foi feito no texto: "12.1" < "9" em ordem alfabética, e pesos acima de 10 ficaram de fora.' },
            { solution: "fl = field_log.drop_duplicates().copy()\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip(), errors='coerce')\nresultado = fl[fl['kg'] > 9][['log_id', 'kg']]", message: 'A vírgula não foi trocada por ponto: "10,8" e "11,0" viraram NaN e saíram do filtro.' },
          ],
        },
        {
          kind: 'python', dataset: 'forest',
          prompt: 'Entre os registros sem duplicatas que têm kg válido, que percentual passa de 10 kg? Responda de 0 a 100, com 2 casas, num DataFrame de uma linha com a coluna pct_acima_10.',
          expectedColumns: ['pct_acima_10'],
          starter: "fl = field_log.drop_duplicates().copy()\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nresultado = pd.DataFrame({'pct_acima_10': [...]})",
          solution: M6E3,
          skills: ['py.nulls', 'py.share-of-total'],
          hints: [
            'A pergunta define a base: só os registros com kg válido.',
            '(kg > 10) dá False para NaN, e a média conta esses False no denominador.',
            "Filtre os válidos antes (dropna(subset=['kg'])) e só então calcule (validos['kg'] > 10).mean() * 100.",
          ],
          explanation: exp(M6E3, 'A média de uma comparação usa todas as linhas como denominador, inclusive as NaN que viraram False. Definir a base antes de calcular é o que deixa o percentual honesto.'),
          commonErrors: [{ solution: "fl = field_log.drop_duplicates().copy()\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nresultado = pd.DataFrame({'pct_acima_10': [round((fl['kg'] > 10).mean() * 100, 2)]})", message: 'Os pesos inválidos entraram no denominador como False. A base pedida são só os registros com kg válido.' }],
        },
        {
          kind: 'choice',
          prompt: 'Dois registros são a mesma colheita, mas um tem collector " Ayla Musgo" e o outro "AYLA MUSGO"; todo o resto é igual. Em que ordem as etapas pegam essa duplicata?',
          options: [
            'Padronizar os textos primeiro e só depois remover as duplicatas',
            'Remover duplicatas primeiro, porque drop_duplicates ignora espaços e maiúsculas',
            'A ordem não importa: drop_duplicates normaliza os textos antes de comparar',
            'Remover duplicatas com keep=False antes de padronizar, para apagar as duas versões',
          ],
          correct: 0,
          explanation: 'drop_duplicates compara os valores exatamente como estão. Enquanto os nomes têm grafias diferentes, as linhas não são iguais; depois de strip + title elas ficam idênticas e a duplicata aparece.',
          skills: ['py.duplicates', 'py.text-clean'],
          hints: [
            'O que drop_duplicates compara: o valor como está ou o valor "que a pessoa quis dizer"?',
            'Duas linhas só são iguais para o pandas quando todos os caracteres coincidem.',
            'Pense em qual etapa torna as duas linhas idênticas.',
          ],
          commonErrors: [{ option: 1, message: 'drop_duplicates não ignora espaços nem maiúsculas. " Ayla Musgo" e "AYLA MUSGO" continuam diferentes até a padronização.' }],
        },
        {
          kind: 'python', dataset: 'forest',
          prompt: 'O diário de pesagens abaixo tem datas que não existem no calendário (2026 não é bissexto). Some kg por mês (AAAA-MM) considerando apenas os dias válidos. Devolva mes e kg (2 casas).',
          context: { code: { language: 'text', source: DIARIO } },
          expectedColumns: ['mes', 'kg'],
          starter: py`import io
dados = """${DIARIO}"""
df = pd.read_csv(io.StringIO(dados), sep=';', decimal=',')
resultado = ...`,
          solution: M6E5,
          skills: ['py.datetime', 'py.validation'],
          hints: [
            'Procure no arquivo dias como 30 de fevereiro e 31 de abril.',
            'Recortar o texto com str[:7] aceita qualquer coisa que pareça data; só a conversão para data verifica o calendário.',
            "Converta com pd.to_datetime(..., format='%Y-%m-%d', errors='coerce'), descarte os NaT e agrupe por dt.strftime('%Y-%m').",
          ],
          explanation: exp(M6E5, 'O atalho de cortar texto (str[:7]) é rápido, mas aceita "2026-02-30". A conversão com errors="coerce" valida o calendário e transforma o impossível em NaT.'),
          commonErrors: [
            { solution: py`import io
dados = """${DIARIO}"""
df = pd.read_csv(io.StringIO(dados), sep=';', decimal=',')
resultado = df.groupby(df['dia'].str[:7])['kg'].sum().round(2).rename_axis('mes').reset_index()`, message: 'str[:7] não valida a data: 30/02, 29/02 e 31/04 entraram nas somas como se existissem.' },
          ],
        },
        {
          kind: 'python', dataset: 'forest',
          prompt: 'A tabela de preços abaixo foi lida como texto no padrão brasileiro ("1.250,00"). Um colega tirou o ponto de milhar com .str.replace(".", "", regex=True) e todos os preços viraram NaN. Converta preco para número corretamente. Devolva produto e preco.',
          context: { code: { language: 'python', source: PRECOS } },
          expectedColumns: ['produto', 'preco'],
          starter: py`${PRECOS}
texto = precos['preco'].str.replace('.', '', regex=True).str.replace(',', '.')
precos['preco'] = pd.to_numeric(texto, errors='coerce')
resultado = precos`,
          solution: M6E6,
          skills: ['py.type-convert', 'py.strings'],
          hints: [
            'Imprima o texto depois do primeiro replace: sobrou alguma coisa?',
            'Em expressão regular o ponto significa "qualquer caractere", então trocar "." por "" com regex=True apaga tudo.',
            "Use regex=False (ou escape o ponto com r'\\.') e só depois troque a vírgula por ponto.",
          ],
          explanation: exp(M6E6, 'Com regex=True, "." casa com todo caractere e o texto fica vazio. regex=False trata o ponto literalmente; a ordem (milhar primeiro, depois a vírgula) evita confundir os dois separadores.'),
          commonErrors: [
            { solution: py`${PRECOS}
texto = precos['preco'].str.replace(',', '.', regex=False).str.replace('.', '', regex=False)
precos['preco'] = pd.to_numeric(texto, errors='coerce')
resultado = precos`, message: 'A ordem dos replaces está invertida: a vírgula virou ponto e depois todos os pontos sumiram, então 642,00 virou 64200.' },
          ],
        },
      ],
    },
    // M7 desafio final
    {
      title: 'O Relatório Final do Brejo',
      briefing: 'O Conselho vai decidir se o posto do Vale continua fornecendo para a guilda. Ele quer o lote de junho inteiro passado a limpo: o que foi reprovado e por quê, o que foi aprovado e quanto vale, e uma conta que prove que nada sumiu. Use as regras R1 a R5 e o lote do editor.',
      difficulty: 'hard',
      exercises: [
        {
          kind: 'python', dataset: 'forest',
          prompt: 'Monte a quarentena do lote: cada remessa reprovada com o motivo, que é a primeira regra que ela quebra na ordem R1, R2, R3, R4, R5 (em R1, a primeira ocorrência de cada chave fica e as seguintes são reprovadas). Devolva remessa (como veio no arquivo) e motivo ("R1" a "R5").',
          context: { text: REGRAS },
          expectedColumns: ['remessa', 'motivo'],
          starter: py`${LER}
${DATAS}
df['chave'] = df['remessa'].str.strip().str.upper()
r1 = ...
r2 = ...
r3 = ...
r4 = ...
r5 = ...
resultado = ...`,
          solution: M7E1,
          skills: ['py.validation', 'py.duplicates', 'py.conditionals'],
          hints: [
            'Escreva uma máscara booleana por regra; o motivo é a primeira máscara verdadeira de cada linha.',
            'np.select percorre as condições na ordem dada e para na primeira verdadeira, exatamente como a prioridade das regras.',
            "r1 = df.duplicated('chave'); r2 = data NaT; r3 e r4 com ~isin; r5 com isna | <= 0 | > 50. Depois np.select([r1, ..., r5], ['R1', ..., 'R5'], default='ok').",
          ],
          explanation: exp(M7E1, 'Uma máscara por regra deixa cada critério testável isoladamente, e np.select aplica a prioridade sem if encadeado. duplicated() com keep padrão reprova só as ocorrências seguintes da chave.'),
          commonErrors: [
            { solution: py`${LER}
${DATAS}
r1 = df.duplicated('remessa')
r2 = df['data'].isna()
r3 = ~df['coletor_id'].isin(collectors['collector_id'])
r4 = ~df['especie_id'].isin(species['species_id'])
r5 = df['kg'].isna() | (df['kg'] <= 0) | (df['kg'] > 50)
df['motivo'] = np.select([r1, r2, r3, r4, r5], ['R1', 'R2', 'R3', 'R4', 'R5'], default='ok')
resultado = df[df['motivo'] != 'ok'][['remessa', 'motivo']]`, message: 'R1 foi checada na remessa bruta: "r-111 " parece nova e escapa da quarentena. Normalize a chave antes do duplicated.' },
          ],
        },
        {
          kind: 'python', dataset: 'forest',
          prompt: 'Para as remessas aprovadas (que não quebram nenhuma regra), traga o nome do coletor (coletor, de collectors.name) e o nome da espécie (especie, de species.name), recalcule o valor como kg * price_kg (valor_calc, 2 casas) e indique se o valor informado no arquivo confere com o recalculado (confere: diferença absoluta de no máximo 0,01). Devolva remessa, coletor, especie, kg, valor_calc e confere.',
          context: { text: REGRAS },
          expectedColumns: ['remessa', 'coletor', 'especie', 'kg', 'valor_calc', 'confere'],
          starter: py`${BASE7}
ok = df[~(r1 | r2 | r3 | r4 | r5)]
# junte com collectors e species, recalcule e compare
resultado = ...`,
          solution: M7E2,
          skills: ['py.merge', 'py.validation', 'py.new-columns'],
          hints: [
            'As aprovadas já têm chaves válidas, então as duas junções devem preservar todas as linhas.',
            'collectors e species têm uma coluna name cada: use suffixes ou renomeie para não confundir coletor com espécie.',
            "Compare (m['valor'] - m['valor_calc']).abs() <= 0.01 em vez de igualdade exata: valores decimais quase nunca batem no último bit.",
          ],
          explanation: exp(M7E2, 'Recalcular a partir do catálogo é uma checagem cruzada: R-114 passa em todas as regras, mas seu valor informado (10,12) não confere com 5,5 kg de Erva-de-orvalho. Comparar com tolerância evita falsos alarmes de ponto flutuante.'),
          commonErrors: [
            { solution: py`${BASE7}
ok = df[~(r1 | r2 | r3 | r4 | r5)]
m = ok.merge(collectors, left_on='coletor_id', right_on='collector_id').merge(species, left_on='especie_id', right_on='species_id', suffixes=('', '_esp'))
m['valor_calc'] = (m['kg'] * m['price_kg']).round(2)
m['confere'] = m['valor'] == m['valor_calc'] * 10
resultado = m[['remessa', 'name', 'name_esp', 'kg', 'valor_calc', 'confere']]`, message: 'A coluna confere não compara o valor informado com o recalculado dentro da tolerância de 0,01. Use a diferença absoluta.' },
          ],
        },
        {
          kind: 'python', dataset: 'forest',
          prompt: 'Documente o peso de cada regra no lote: para cada regra (R1 a R5), quantas linhas a violam, contando cada regra de forma independente (uma linha pode aparecer em mais de uma regra). Devolva regra e reprovadas.',
          context: { text: REGRAS },
          expectedColumns: ['regra', 'reprovadas'],
          starter: py`${BASE7}
regras = {'R1': r1, 'R2': r2, 'R3': r3, 'R4': r4, 'R5': r5}
resultado = ...`,
          solution: M7E3,
          skills: ['py.validation', 'py.dicts', 'py.comprehension'],
          hints: [
            'Aqui não há prioridade: cada regra é contada sobre o lote inteiro.',
            'Somar uma máscara booleana conta os True.',
            "Percorra o dicionário de regras: [int(r.sum()) for r in regras.values()] ao lado de list(regras).",
          ],
          explanation: exp(M7E3, 'A contagem independente mostra quais regras mais pesam no lote, o que ajuda a priorizar correções no posto. Ela é diferente da quarentena, que atribui cada linha a uma única regra.'),
          commonErrors: [
            { solution: py`${BASE7}
r1 = df.duplicated('chave', keep=False)
regras = {'R1': r1, 'R2': r2, 'R3': r3, 'R4': r4, 'R5': r5}
resultado = pd.DataFrame({'regra': list(regras), 'reprovadas': [int(r.sum()) for r in regras.values()]})`, message: 'R1 ficou com 2 reprovadas: duplicated(keep=False) marca as duas cópias, inclusive a primeira ocorrência, que vale. A regra reprova só a segunda ocorrência da chave.' },
          ],
        },
        {
          kind: 'answer',
          prompt: 'Qual é o kg total das remessas aprovadas do lote (as que não quebram nenhuma das regras R1 a R5)? Responda com 2 casas.',
          context: { text: REGRAS, code: { language: 'text', source: REM } },
          answers: [44.8],
          format: 'number',
          explanation: 'Aprovadas: R-101 (12,4), R-102 (7,15), R-103 (4,8), R-111 (3,35), R-113 (11,6) e R-114 (5,5), somando 44,80 kg. A cópia "r-111 " fica fora por R1.',
          skills: ['py.validation', 'py.interpretation'],
          hints: [
            'Primeiro identifique as aprovadas; só elas entram na soma.',
            'A cópia de R-111 precisa ficar de fora, senão o mesmo peso conta duas vezes.',
            'São seis remessas aprovadas; some os kg delas com cuidado com a vírgula decimal.',
          ],
          commonErrors: [{ answer: 48.15, message: 'Você somou também "r-111 ", a cópia de R-111. R1 reprova a segunda ocorrência da chave.' }],
        },
        {
          kind: 'python', dataset: 'forest',
          prompt: 'O Conselho quer o valor aprovado por guilda, usando o valor recalculado (kg * price_kg) e não o informado no arquivo, já que um deles não confere. Considere só as remessas aprovadas. Devolva guild e valor (2 casas).',
          context: { text: REGRAS },
          expectedColumns: ['guild', 'valor'],
          starter: py`${BASE7}
ok = df[~(r1 | r2 | r3 | r4 | r5)]
resultado = ...`,
          solution: M7E5,
          skills: ['py.merge', 'py.business-metric', 'py.groupby'],
          hints: [
            'O valor precisa vir do catálogo, e a guilda vem do cadastro: são duas junções a partir das aprovadas.',
            'Junte ok com collectors (coletor_id = collector_id) e com species (especie_id = species_id).',
            "Calcule valor_calc = kg * price_kg e some por guild com groupby, arredondando no fim.",
          ],
          explanation: exp(M7E5, 'Usar o valor recalculado neutraliza o erro de digitação de R-114. Arredondar só no fim evita acumular erros de arredondamento na soma.'),
          commonErrors: [
            { solution: py`${BASE7}
ok = df[~(r1 | r2 | r3 | r4 | r5)]
m = ok.merge(collectors, left_on='coletor_id', right_on='collector_id')
resultado = m.groupby('guild', as_index=False)['valor'].sum().round(2)`, message: 'Você somou o valor informado no arquivo. O de R-114 está errado (10,12 em vez de 101,20); o pedido é usar kg * price_kg.' },
          ],
        },
        {
          kind: 'python', dataset: 'forest',
          prompt: 'Feche o relatório com a ficha de controle do lote, num DataFrame de uma linha: linhas_lote, aprovadas, quarentena, kg_aprovado e valor_aprovado (valor recalculado, kg * price_kg), com 2 casas. Inclua um assert provando que aprovadas + quarentena = linhas_lote.',
          context: { text: REGRAS },
          expectedColumns: ['linhas_lote', 'aprovadas', 'quarentena', 'kg_aprovado', 'valor_aprovado'],
          starter: py`${BASE7}
reprovada = r1 | r2 | r3 | r4 | r5
ok = ...
assert ...
resultado = pd.DataFrame({...})`,
          solution: M7E6,
          skills: ['py.validation', 'py.business-metric'],
          hints: [
            'A ficha junta números que você já calculou: tamanho do lote, aprovadas, reprovadas e duas somas.',
            'A soma de controle é a prova de que nenhuma linha sumiu nem foi contada duas vezes entre aprovadas e quarentena.',
            'Use reprovada = r1 | r2 | r3 | r4 | r5; ok = df[~reprovada] com price_kg do catálogo; e monte o DataFrame com listas de um elemento.',
          ],
          explanation: exp(M7E6, 'Uma ficha de controle transforma a limpeza em algo auditável: quem lê vê quanto entrou, quanto saiu e por onde. O assert garante que o relatório não publica números que não fecham.'),
          commonErrors: [
            { solution: py`${BASE7}
reprovada = r2 | r3 | r4 | r5
ok = df[~reprovada].merge(species, left_on='especie_id', right_on='species_id')
resultado = pd.DataFrame({
    'linhas_lote': [len(df)],
    'aprovadas': [len(ok)],
    'quarentena': [int(reprovada.sum())],
    'kg_aprovado': [round(ok['kg'].sum(), 2)],
    'valor_aprovado': [round((ok['kg'] * ok['price_kg']).sum(), 2)],
})`, message: 'A regra R1 ficou de fora: a cópia de R-111 entrou nas aprovadas e o kg e o valor ficaram inflados.' },
          ],
        },
      ],
    },
  ],
  exam: [
    { prompt: 'Um CSV brasileiro tem "1.250,0" na coluna kg. Qual leitura entrega kg como número?', options: ["pd.read_csv(f, sep=';')", "pd.read_csv(f, sep=';', decimal=',')", "pd.read_csv(f, sep=';', decimal=',', thousands='.')", "pd.read_csv(f, sep=';', thousands=',')"], correct: 2, skill: 'Ler CSV no padrão brasileiro', explanation: 'decimal="," trata a vírgula como separador decimal e thousands="." remove o ponto de milhar. Sem os dois, a coluna continua texto.' },
    { prompt: 'Uma coluna mistura "2026-06-02" e "05/06/2026". O que acontece com pd.to_datetime(s, errors="coerce") no pandas 2?', options: ['As duas formas são convertidas corretamente', 'O formato é deduzido pela primeira linha e as datas do outro formato viram NaT sem erro', 'O pandas levanta um erro e para', 'Todas as datas viram NaT'], correct: 1, skill: 'Datas em formatos mistos', explanation: 'O pandas 2 infere um formato único a partir da primeira data. Com errors="coerce", o que não segue esse formato vira NaT em silêncio.' },
    { prompt: 'Qual destas checagens passa mesmo havendo NaN em kg?', options: ["assert (df['kg'] > 0).all()", "assert df['kg'].notna().all()", "assert not (df['kg'] <= 0).any()", "assert df['kg'].between(0.01, 50).all()"], correct: 2, skill: 'Validação com nulos', explanation: 'NaN <= 0 é False, então "não existe nenhum <= 0" é verdade mesmo com NaN. As demais dão False para NaN do lado que precisa ser True.' },
    { prompt: 'Por que merge(..., how="left") seguido de uma checagem de nulos é melhor que um merge interno ao ligar o caderno ao cadastro?', options: ['Porque é mais rápido', 'Porque as linhas sem par continuam visíveis, com nulos que denunciam a chave órfã', 'Porque remove duplicatas do cadastro', 'Porque converte os tipos das chaves automaticamente'], correct: 1, skill: 'Chaves órfãs', explanation: 'O merge interno descarta linhas sem par sem avisar. Com how="left", elas aparecem com nulos e uma checagem (assert ou isna) as revela.' },
    { prompt: 'fl["quality"].astype(str) foi aplicado numa coluna com valores ausentes. Qual é o efeito?', options: ['Os ausentes continuam nulos', 'Os ausentes viram textos como "None" ou "nan" e deixam de ser detectados por isna()', 'A coluna vira numérica', 'As linhas com ausentes são removidas'], correct: 1, skill: 'Tipos e nulos', explanation: 'astype(str) transforma o ausente em um texto de verdade. Os acessores .str já ignoram nulos, então o astype é desnecessário e perigoso.' },
    { prompt: 'Para manter a versão mais recente de cada cliente num histórico fora de ordem, qual sequência é correta?', options: ["drop_duplicates('cliente', keep='last')", "sort_values('atualizado_em') e depois drop_duplicates('cliente', keep='last')", "drop_duplicates('cliente', keep='first') e depois sort_values", "drop_duplicates() sem argumentos"], correct: 1, skill: 'Deduplicar por recência', explanation: 'keep="last" é posicional: só depois de ordenar por data a última posição corresponde à versão mais recente.' },
    { prompt: 'Uma mesma remessa aparece duas vezes com pesos diferentes. Qual é o tratamento mais seguro?', options: ['Manter a primeira', 'Manter a de maior peso', 'Tratar como conflito e mandar para revisão, separando-a das duplicatas exatas', 'Tirar a média dos dois pesos'], correct: 2, skill: 'Duplicatas x conflitos', explanation: 'Duplicata exata pode ser removida automaticamente; conflito de conteúdo exige decisão de alguém que conheça o processo. Escolher uma versão por regra arbitrária esconde o problema.' },
    { prompt: 'Num funil de limpeza, a etapa "data válida" deve partir de qual conjunto?', options: ['Do caderno bruto', 'Do resultado da etapa anterior', 'Do cadastro de coletores', 'De qualquer etapa, o resultado é o mesmo'], correct: 1, skill: 'Documentar a limpeza', explanation: 'O funil é cumulativo: cada etapa filtra o que sobrou da anterior, e as diferenças entre etapas mostram quanto cada regra removeu.' },
    { prompt: 'Para trocar o ponto de milhar em "2.150,50", qual chamada funciona?', options: [".str.replace('.', '', regex=True)", ".str.replace('.', '', regex=False)", ".str.replace(',', '')", ".str.strip('.')"], correct: 1, skill: 'Converter texto em número', explanation: 'Em regex o ponto casa com qualquer caractere e apagaria o texto inteiro. Com regex=False o ponto é literal.' },
    { prompt: 'Num lote, 5 coletores têm exatamente 1 peso inválido cada, em 5 a 6 registros. Qual leitura é mais defensável?', options: ['Esses cinco coletores precisam de treinamento individual', 'O problema parece estar no processo de registro do peso, comum a todos', 'Os dados estão bons porque nenhum passa de 20%', 'Não há problema algum'], correct: 1, skill: 'Interpretar a qualidade', explanation: 'Um erro isolado repetido em várias pessoas aponta para uma causa comum, como um campo livre sem validação. Percentuais altos sobre bases pequenas enganam.' },
  ],
  boss: {
    id: 'py-dirty-boss',
    kind: 'python',
    name: 'O Golem de Lama',
    epithet: 'Feito de Todas as Fontes',
    theme: 'Dados sujos de ponta a ponta: tipos, textos, datas, duplicatas, chaves órfãs e faixas',
    artKey: 'golem:python:NaT',
    dataset: 'forest',
    difficulty: 'hard',
    xpReward: 300,
    coinReward: 115,
    description: 'Um gigante moldado com a lama de três fontes: o caderno de campo, o cadastro da guilda e o sistema de colheitas. Cada registro torto é uma pedra no corpo dele.',
    lore: 'Dizem que o Golem nasceu quando alguém juntou fontes sem limpá-las. Ele só desmorona diante de quem prova, número por número, que os dados fecham.',
    problem: `O Golem exige o caderno de campo (field_log) passado a limpo e ligado às outras fontes. Em todos os itens, parta de field_log sem as duplicatas exatas e padronize: collector com strip + title; species com strip + capitalize; zone com strip, espaços repetidos trocados por um só, title e "B. Norte" virando "Bosque Norte"; kg com strip, vírgula trocada por ponto e pd.to_numeric(errors="coerce"); logged_on com pd.to_datetime(errors="coerce").

Um registro é "problemático" se tiver pelo menos um destes defeitos: kg inválido (nulo depois da conversão ou fora da faixa maior que 0 e até 50), logged_on sem data válida ou quality nula.

• Lista (uma coluna, log_id): os registros problemáticos.
• Por guilda (guild, ligando collector ao collectors.name): o total de kg válido.
• Por mês (mes, texto AAAA-MM de logged_on, com "sem data" para os registros sem data): a quantidade de registros.
• Por zona padronizada (zone): o percentual (0 a 100) de registros problemáticos.
• Por categoria (category) de harvests: o total de value, com as colheitas cuja espécie não está no catálogo agrupadas como "Sem catálogo".`,
    objectives: [
      { id: 'py-dirty-boss-problemas', label: 'Pedras soltas', description: 'log_id dos registros problemáticos.', damage: 20, mode: 'resultset', skill: 'Validar regras de qualidade', recoveryStage: 'py-dirty', solution: py`${LIMPA}
fl['logged_on'] = pd.to_datetime(fl['logged_on'], errors='coerce')
kg_ruim = fl['kg'].isna() | (fl['kg'] <= 0) | (fl['kg'] > 50)
problema = kg_ruim | fl['logged_on'].isna() | fl['quality'].isna()
resultado = fl.loc[problema, 'log_id']` },
      { id: 'py-dirty-boss-guilda', label: 'Peso por guilda', description: 'Soma de kg válido por guild.', damage: 20, mode: 'column', keyColumns: ['guild'], skill: 'Limpar a chave antes do merge', recoveryStage: 'py-dirty', solution: py`${LIMPA}
m = fl.merge(collectors, left_on='collector', right_on='name', how='left')
resultado = m.groupby('guild', as_index=False).agg(v=('kg', 'sum'))`, solutionColumn: 'v' },
      { id: 'py-dirty-boss-mes', label: 'Meses do caderno', description: 'Registros por mês, com "sem data".', damage: 20, mode: 'column', keyColumns: ['mes'], skill: 'Datas com lacunas', recoveryStage: 'py-dirty', solution: py`fl = field_log.drop_duplicates().copy()
fl['mes'] = pd.to_datetime(fl['logged_on'], errors='coerce').dt.strftime('%Y-%m').fillna('sem data')
resultado = fl.groupby('mes', as_index=False).agg(v=('log_id', 'count'))`, solutionColumn: 'v' },
      { id: 'py-dirty-boss-zona', label: 'Zonas doentes', description: 'Percentual de registros problemáticos por zona.', damage: 20, mode: 'column', keyColumns: ['zone'], skill: 'Documentar a qualidade', recoveryStage: 'py-dirty', solution: py`${LIMPA}
fl['logged_on'] = pd.to_datetime(fl['logged_on'], errors='coerce')
kg_ruim = fl['kg'].isna() | (fl['kg'] <= 0) | (fl['kg'] > 50)
fl['problema'] = kg_ruim | fl['logged_on'].isna() | fl['quality'].isna()
resultado = fl.groupby('zone', as_index=False).agg(v=('problema', 'mean'))
resultado['v'] = resultado['v'] * 100`, solutionColumn: 'v' },
      { id: 'py-dirty-boss-orfas', label: 'Raízes órfãs', description: 'Soma de value por category, com "Sem catálogo".', damage: 20, mode: 'column', keyColumns: ['category'], skill: 'Chaves órfãs sem perder valor', recoveryStage: 'py-dirty', solution: py`m = harvests.merge(species, on='species_id', how='left')
m['category'] = m['category'].fillna('Sem catálogo')
resultado = m.groupby('category', as_index=False).agg(v=('value', 'sum'))`, solutionColumn: 'v' },
    ],
    hints: hints(
      ['Limpe uma vez, use cinco', 'Escreva a limpeza do caderno uma única vez no topo (drop_duplicates, collector, species, zone, kg, logged_on) e reaproveite o DataFrame limpo em todos os itens.'],
      ['Defeito é uma máscara', 'Cada defeito vira uma máscara booleana; o registro problemático é o OU (|) entre elas. Lembre que comparações com NaN dão False, então o kg nulo precisa de isna() explícito.'],
      ['Nada pode sumir', 'Nos agrupamentos, um mês nulo ou uma espécie órfã desaparece sem aviso. Use fillna antes do groupby e merge com how="left" antes de agrupar por category.'],
      ['Solução parcial', "fl['logged_on'] = pd.to_datetime(fl['logged_on'], errors='coerce')\nkg_ruim = fl['kg'].isna() | (fl['kg'] <= 0) | (fl['kg'] > 50)\nfl['problema'] = kg_ruim | fl['logged_on'].isna() | fl['quality'].isna()\nresultado = fl.groupby('zone', as_index=False)['problema'].mean()"],
    ),
  },
}

export default stage
