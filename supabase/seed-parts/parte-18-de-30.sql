-- DATA QUEST seed, parte 18 de 30. GERADO por scripts/build-content.mts.
-- Rode TODAS as partes, em ordem (01, 02, ...). Para repetir, repita a sequência inteira a partir da 01:
-- uma parte sozinha pode depender da anterior. Repetir a sequência não duplica nada.
begin;
insert into private.exercise_explanations (exercise_id, body) values
  ($q$py-dirty-m4-e6$q$, $q$Com uma lista fechada, a validação final (isin) é o que garante que nada passou torto: o apelido novo cai na revisão em vez de virar uma quinta zona. title() sozinho não resolve abreviações, o regex por inicial erra em nomes parecidos e descartar perde dados válidos.$q$),
  ($q$py-dirty-m5-e1$q$, $q$b = field_log
s = b.drop_duplicates().copy()
s['kg'] = pd.to_numeric(s['kg'].str.strip().str.replace(',', '.'), errors='coerce')
k = s.dropna(subset=['kg']).copy()
k['logged_on'] = pd.to_datetime(k['logged_on'], errors='coerce')
d = k.dropna(subset=['logged_on'])
resultado = pd.DataFrame({'etapa': ['bruto', 'sem duplicatas', 'kg valido', 'data valida'],
                          'linhas': [len(b), len(s), len(k), len(d)]})

O funil documenta a limpeza: mostra quantas linhas cada regra tirou e permite conferir que nenhuma etapa removeu mais do que deveria.$q$),
  ($q$py-dirty-m5-e2$q$, $q$41 / 48 = 0,8542, ou 85,42%. A base é a etapa "sem duplicatas": as 5 linhas copiadas nunca foram registros de verdade, então não entram no denominador.$q$),
  ($q$py-dirty-m5-e3$q$, $q$Cada coletor afetado tem exatamente um peso inválido; os 20% vêm de bases pequenas (5 registros), não de um padrão pessoal. Cinco pessoas diferentes errando uma vez cada sugere um campo livre mal desenhado. Heron, com mais registros, tem 0%, o que derruba a última opção.$q$),
  ($q$py-dirty-m5-e4$q$, $q$bruto = field_log.copy()
bruto['species'] = bruto['species'].str.strip().str.capitalize()
bruto['kg'] = pd.to_numeric(bruto['kg'], errors='coerce')
ingenuo = bruto.groupby('species')['kg'].sum()
fl = field_log.drop_duplicates().copy()
fl['collector'] = fl['collector'].str.strip().str.title()
fl['species'] = fl['species'].str.strip().str.capitalize()
z = fl['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title()
fl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
limpo = fl.groupby('species')['kg'].sum()
resultado = pd.DataFrame({'kg_ingenuo': ingenuo, 'kg_limpo': limpo}).round(2).rename_axis('species').reset_index()

Comparar as duas versões lado a lado mostra que a limpeza não é cosmética: algumas espécies ganham peso (vírgulas recuperadas) e outras perdem (cópias removidas).$q$),
  ($q$py-dirty-m5-e5$q$, $q$Com os dados disponíveis os meses empatam, e a incerteza dos 2 registros sem data é maior que a diferença observada. A conclusão correta reporta o empate e a limitação; afirmar qualquer vencedor (ou um empate garantido) vai além dos dados.$q$),
  ($q$py-dirty-m5-e6$q$, $q$fl = field_log.drop_duplicates().copy()
fl['collector'] = fl['collector'].str.strip().str.title()
fl['species'] = fl['species'].str.strip().str.capitalize()
z = fl['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title()
fl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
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
resultado = pd.DataFrame({'coluna': list(checks), 'pct_valido': [round(c.mean() * 100, 2) for c in checks.values()]})

Um dicionário de regras é uma documentação executável: o mesmo código que mede a qualidade descreve o que "válido" significa para cada coluna.$q$),
  ($q$py-dirty-m6-e1$q$, $q$fl = field_log.drop_duplicates()
resultado = fl[fl['quality'].notna() & (fl['quality'] != 'A')][['log_id', 'quality']]

!= é a única comparação que dá True com nulo, e por isso ela arrasta os registros sem nota para o filtro. "Nota conhecida" precisa virar uma condição explícita.$q$),
  ($q$py-dirty-m6-e2$q$, $q$fl = field_log.drop_duplicates().copy()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
resultado = fl[fl['kg'] > 9][['log_id', 'kg']]

Comparação de texto é alfabética, não numérica. Qualquer filtro de faixa exige o tipo certo antes, e a vírgula precisa ser tratada para "10,8" não virar NaN.$q$),
  ($q$py-dirty-m6-e3$q$, $q$fl = field_log.drop_duplicates().copy()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
validos = fl.dropna(subset=['kg'])
resultado = pd.DataFrame({'pct_acima_10': [round((validos['kg'] > 10).mean() * 100, 2)]})

A média de uma comparação usa todas as linhas como denominador, inclusive as NaN que viraram False. Definir a base antes de calcular é o que deixa o percentual honesto.$q$),
  ($q$py-dirty-m6-e4$q$, $q$drop_duplicates compara os valores exatamente como estão. Enquanto os nomes têm grafias diferentes, as linhas não são iguais; depois de strip + title elas ficam idênticas e a duplicata aparece.$q$),
  ($q$py-dirty-m6-e5$q$, $q$import io
dados = """dia;kg
2026-02-27;4,0
2026-02-30;3,5
2026-03-01;6,2
2026-03-15;2,0
2026-02-29;1,5
2026-03-31;5,0
2026-04-31;2,2
2026-04-02;3,3"""
df = pd.read_csv(io.StringIO(dados), sep=';', decimal=',')
df['dia'] = pd.to_datetime(df['dia'], format='%Y-%m-%d', errors='coerce')
ok = df.dropna(subset=['dia'])
resultado = ok.groupby(ok['dia'].dt.strftime('%Y-%m'))['kg'].sum().round(2).rename_axis('mes').reset_index()

O atalho de cortar texto (str[:7]) é rápido, mas aceita "2026-02-30". A conversão com errors="coerce" valida o calendário e transforma o impossível em NaT.$q$),
  ($q$py-dirty-m6-e6$q$, $q$precos = pd.DataFrame({
    'produto': ['Resina-âmbar', 'Seiva-azul', 'Trufa-sombria', 'Musgo-lunar'],
    'preco': ['1.250,00', '642,00', '2.150,50', '42,50'],
})
texto = precos['preco'].str.replace('.', '', regex=False).str.replace(',', '.', regex=False)
precos['preco'] = pd.to_numeric(texto)
resultado = precos

Com regex=True, "." casa com todo caractere e o texto fica vazio. regex=False trata o ponto literalmente; a ordem (milhar primeiro, depois a vírgula) evita confundir os dois separadores.$q$),
  ($q$py-dirty-m7-e1$q$, $q$import io
dados = """remessa;data;coletor_id;especie_id;kg;valor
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
R-114;13/06/2026;6;4;5,5;10,12"""
df = pd.read_csv(io.StringIO(dados), sep=';', decimal=',', thousands='.', na_values=['n/d'])
d1 = pd.to_datetime(df['data'], format='%Y-%m-%d', errors='coerce')
d2 = pd.to_datetime(df['data'], format='%d/%m/%Y', errors='coerce')
df['data'] = d1.fillna(d2)
df['chave'] = df['remessa'].str.strip().str.upper()
r1 = df.duplicated('chave')
r2 = df['data'].isna()
r3 = ~df['coletor_id'].isin(collectors['collector_id'])
r4 = ~df['especie_id'].isin(species['species_id'])
r5 = df['kg'].isna() | (df['kg'] <= 0) | (df['kg'] > 50)
df['motivo'] = np.select([r1, r2, r3, r4, r5], ['R1', 'R2', 'R3', 'R4', 'R5'], default='ok')
resultado = df[df['motivo'] != 'ok'][['remessa', 'motivo']]

Uma máscara por regra deixa cada critério testável isoladamente, e np.select aplica a prioridade sem if encadeado. duplicated() com keep padrão reprova só as ocorrências seguintes da chave.$q$),
  ($q$py-dirty-m7-e2$q$, $q$import io
dados = """remessa;data;coletor_id;especie_id;kg;valor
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
R-114;13/06/2026;6;4;5,5;10,12"""
df = pd.read_csv(io.StringIO(dados), sep=';', decimal=',', thousands='.', na_values=['n/d'])
d1 = pd.to_datetime(df['data'], format='%Y-%m-%d', errors='coerce')
d2 = pd.to_datetime(df['data'], format='%d/%m/%Y', errors='coerce')
df['data'] = d1.fillna(d2)
df['chave'] = df['remessa'].str.strip().str.upper()
r1 = df.duplicated('chave')
r2 = df['data'].isna()
r3 = ~df['coletor_id'].isin(collectors['collector_id'])
r4 = ~df['especie_id'].isin(species['species_id'])
r5 = df['kg'].isna() | (df['kg'] <= 0) | (df['kg'] > 50)
ok = df[~(r1 | r2 | r3 | r4 | r5)]
m = ok.merge(collectors, left_on='coletor_id', right_on='collector_id').merge(species, left_on='especie_id', right_on='species_id', suffixes=('', '_esp'))
m['valor_calc'] = (m['kg'] * m['price_kg']).round(2)
m['confere'] = (m['valor'] - m['valor_calc']).abs() <= 0.01
resultado = m[['remessa', 'name', 'name_esp', 'kg', 'valor_calc', 'confere']].rename(columns={'name': 'coletor', 'name_esp': 'especie'})

Recalcular a partir do catálogo é uma checagem cruzada: R-114 passa em todas as regras, mas seu valor informado (10,12) não confere com 5,5 kg de Erva-de-orvalho. Comparar com tolerância evita falsos alarmes de ponto flutuante.$q$),
  ($q$py-dirty-m7-e3$q$, $q$import io
dados = """remessa;data;coletor_id;especie_id;kg;valor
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
R-114;13/06/2026;6;4;5,5;10,12"""
df = pd.read_csv(io.StringIO(dados), sep=';', decimal=',', thousands='.', na_values=['n/d'])
d1 = pd.to_datetime(df['data'], format='%Y-%m-%d', errors='coerce')
d2 = pd.to_datetime(df['data'], format='%d/%m/%Y', errors='coerce')
df['data'] = d1.fillna(d2)
df['chave'] = df['remessa'].str.strip().str.upper()
r1 = df.duplicated('chave')
r2 = df['data'].isna()
r3 = ~df['coletor_id'].isin(collectors['collector_id'])
r4 = ~df['especie_id'].isin(species['species_id'])
r5 = df['kg'].isna() | (df['kg'] <= 0) | (df['kg'] > 50)
regras = {'R1': r1, 'R2': r2, 'R3': r3, 'R4': r4, 'R5': r5}
resultado = pd.DataFrame({'regra': list(regras), 'reprovadas': [int(r.sum()) for r in regras.values()]})

A contagem independente mostra quais regras mais pesam no lote, o que ajuda a priorizar correções no posto. Ela é diferente da quarentena, que atribui cada linha a uma única regra.$q$),
  ($q$py-dirty-m7-e4$q$, $q$Aprovadas: R-101 (12,4), R-102 (7,15), R-103 (4,8), R-111 (3,35), R-113 (11,6) e R-114 (5,5), somando 44,80 kg. A cópia "r-111 " fica fora por R1.$q$),
  ($q$py-dirty-m7-e5$q$, $q$import io
dados = """remessa;data;coletor_id;especie_id;kg;valor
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
R-114;13/06/2026;6;4;5,5;10,12"""
df = pd.read_csv(io.StringIO(dados), sep=';', decimal=',', thousands='.', na_values=['n/d'])
d1 = pd.to_datetime(df['data'], format='%Y-%m-%d', errors='coerce')
d2 = pd.to_datetime(df['data'], format='%d/%m/%Y', errors='coerce')
df['data'] = d1.fillna(d2)
df['chave'] = df['remessa'].str.strip().str.upper()
r1 = df.duplicated('chave')
r2 = df['data'].isna()
r3 = ~df['coletor_id'].isin(collectors['collector_id'])
r4 = ~df['especie_id'].isin(species['species_id'])
r5 = df['kg'].isna() | (df['kg'] <= 0) | (df['kg'] > 50)
ok = df[~(r1 | r2 | r3 | r4 | r5)]
m = ok.merge(collectors, left_on='coletor_id', right_on='collector_id').merge(species, left_on='especie_id', right_on='species_id')
m['valor_calc'] = m['kg'] * m['price_kg']
resultado = m.groupby('guild', as_index=False)['valor_calc'].sum().round(2)
resultado.columns = ['guild', 'valor']

Usar o valor recalculado neutraliza o erro de digitação de R-114. Arredondar só no fim evita acumular erros de arredondamento na soma.$q$),
  ($q$py-dirty-m7-e6$q$, $q$import io
dados = """remessa;data;coletor_id;especie_id;kg;valor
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
R-114;13/06/2026;6;4;5,5;10,12"""
df = pd.read_csv(io.StringIO(dados), sep=';', decimal=',', thousands='.', na_values=['n/d'])
d1 = pd.to_datetime(df['data'], format='%Y-%m-%d', errors='coerce')
d2 = pd.to_datetime(df['data'], format='%d/%m/%Y', errors='coerce')
df['data'] = d1.fillna(d2)
df['chave'] = df['remessa'].str.strip().str.upper()
r1 = df.duplicated('chave')
r2 = df['data'].isna()
r3 = ~df['coletor_id'].isin(collectors['collector_id'])
r4 = ~df['especie_id'].isin(species['species_id'])
r5 = df['kg'].isna() | (df['kg'] <= 0) | (df['kg'] > 50)
reprovada = r1 | r2 | r3 | r4 | r5
ok = df[~reprovada].merge(species, left_on='especie_id', right_on='species_id')
assert len(ok) + reprovada.sum() == len(df), 'aprovadas + quarentena precisa dar o lote'
resultado = pd.DataFrame({
    'linhas_lote': [len(df)],
    'aprovadas': [len(ok)],
    'quarentena': [int(reprovada.sum())],
    'kg_aprovado': [round(ok['kg'].sum(), 2)],
    'valor_aprovado': [round((ok['kg'] * ok['price_kg']).sum(), 2)],
})

Uma ficha de controle transforma a limpeza em algo auditável: quem lê vê quanto entrou, quanto saiu e por onde. O assert garante que o relatório não publica números que não fecham.$q$),
  ($q$py-pipeline-m1-e1$q$, $q$def converte_kg(df):
    df = df.copy()
    df['kg'] = pd.to_numeric(df['kg'].str.strip().str.replace(',', '.'), errors='coerce')
    return df

lote = converte_kg(field_log)
resultado = pd.DataFrame({'validos': [int(lote['kg'].notna().sum())], 'nulos': [int(lote['kg'].isna().sum())]})

A etapa faz uma coisa só (converter kg), não mexe no field_log original e devolve o resultado. Contar válidos e nulos depois dela é o primeiro teste: 48 registros têm peso e 5 não (3 "n/d" e 2 vazios).$q$),
  ($q$py-pipeline-m1-e2$q$, $q$Entrar um DataFrame, sair outro, sem efeitos colaterais: é o contrato que permite encadear, testar e reordenar etapas. Variáveis globais e impressões na tela quebram o encadeamento.$q$),
  ($q$py-pipeline-m1-e3$q$, $q$def padroniza_zona(df):
    df = df.copy()
    z = df['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title()
    df['zone'] = z.replace({'B. Norte': 'Bosque Norte'})
    return df

lote = padroniza_zona(field_log)
resultado = lote.groupby('zone', as_index=False).agg(registros=('log_id', 'count'))

Depois da etapa o caderno cai nas quatro zonas oficiais (Bosque Norte 15, Clareira Dourada 14, Pântano Antigo 16 e Vale Sombrio 8 registros, contando as duplicatas ainda não removidas). A contagem por zona é o teste natural da etapa.$q$),
  ($q$py-pipeline-m1-e4$q$, $q$def converte_kg(df):
    df = df.copy()
    df['kg'] = pd.to_numeric(df['kg'].str.strip().str.replace(',', '.'), errors='coerce')
    return df

lote = converte_kg(field_log)
resultado = pd.DataFrame({'linhas': [len(lote)]})

Etapas sem return são o erro mais comum ao montar pipelines: a etapa seguinte recebe None e tudo quebra com mensagens confusas. Com return df, o lote mantém as 53 linhas (esta etapa não remove nada).$q$),
  ($q$py-pipeline-m1-e5$q$, $q$def converte_kg(df):
    df = df.copy()
    df['kg'] = pd.to_numeric(df['kg'].str.strip().str.replace(',', '.'), errors='coerce')
    return df

amostra = pd.DataFrame({'kg': ['4,1', ' 7.5', 'n/d']})
saida = converte_kg(amostra)
resultado = pd.DataFrame({'soma': [round(saida['kg'].sum(), 2)], 'nulos': [int(saida['kg'].isna().sum())]})

Testar com poucas linhas conhecidas é o jeito mais barato de validar uma etapa: 4,1 + 7,5 = 11,6, e "n/d" vira o único nulo. Se a conta fechar na amostra, a etapa está pronta para o caderno inteiro.$q$),
  ($q$py-pipeline-m1-e6$q$, $q$Etapas nomeadas documentam a intenção (o nome diz o que faz), permitem testes isolados e reaproveitamento. Funções não aceleram o código por si, não impedem alterações nos dados e nunca dispensam a conferência.$q$),
  ($q$py-pipeline-m2-e1$q$, $q$def remove_duplicadas(df):
    return df.drop_duplicates()

def converte_kg(df):
    df = df.copy()
    df['kg'] = pd.to_numeric(df['kg'].str.strip().str.replace(',', '.'), errors='coerce')
    return df

limpo = field_log.pipe(remove_duplicadas).pipe(converte_kg)
resultado = pd.DataFrame({'registros': [len(limpo)], 'kg_total': [round(limpo['kg'].sum(), 2)]})

A cadeia lê-se como uma receita: tire as duplicatas, depois converta o peso. O resultado tem 48 registros e 333,2 kg. Sem a etapa de duplicatas, os registros repetidos inflariam o total.$q$),
  ($q$py-pipeline-m2-e2$q$, $q$df.pipe(f, a, b) chama f(df, a, b). A segunda opção chamaria acima("kg", 10) antes do pipe (faltando o df) e daria erro; o DataFrame não tem um método acima, e funções não têm método pipe.$q$),
  ($q$py-pipeline-m2-e3$q$, $q$def acima(df, coluna, limite):
    return df[df[coluna] > limite]

pesadas = harvests.pipe(acima, 'kg', 10)
resultado = pd.DataFrame({'colheitas': [len(pesadas)], 'valor_total': [round(pesadas['value'].sum(), 2)]})

Parametrizar coluna e limite deixa a mesma etapa servir para qualquer filtro numérico. São 50 colheitas acima de 10 kg, somando 33.324,96.$q$),
  ($q$py-pipeline-m2-e4$q$, $q$resultado = (
    harvests
    .assign(preco_kg=lambda d: d['value'] / d['kg'])
    .groupby('zone', as_index=False)
    .agg(preco_medio=('preco_kg', 'mean'))
    .round(2)
)

A média dos preços por kg de cada colheita é diferente do preço ponderado (soma do valor dividida pela soma dos kg): uma colheita de 0,5 kg pesa tanto quanto uma de 12 kg. A pergunta pedia a média dos preços, e assign dentro da cadeia entrega isso sem criar variáveis soltas.$q$),
  ($q$py-pipeline-m2-e5$q$, $q$A cadeia com pipe é lida de cima para baixo, na ordem em que o código roda, com cada etapa nomeada. Aninhar inverte a leitura, e reatribuir uma variável sem nome esconde o estado em cada ponto.$q$),
  ($q$py-pipeline-m2-e6$q$, $q$log = []

def marca(df, nome):
    log.append((nome, len(df)))
    return df

_ = field_log.pipe(marca, 'entrada').drop_duplicates().pipe(marca, 'sem duplicatas')
resultado = pd.DataFrame(log, columns=['etapa', 'linhas'])

Uma etapa "espiã" entre as outras mostra o tamanho do lote em cada ponto sem mudar o resultado: 53 linhas na entrada e 48 depois das duplicatas. Esse é o embrião de um registro de execução.$q$),
  ($q$py-pipeline-m3-e1$q$, $q$def resumo(df, chave):
    return (
        df.groupby(chave, as_index=False)
        .agg(kg_total=('kg', 'sum'), valor_total=('value', 'sum'))
        .round(2)
    )

resultado = resumo(harvests, 'zone')

Com a chave como parâmetro, a mesma função agrupa por zona, por coletor ou por espécie sem mudar uma linha. Este é o primeiro nível de reuso: tirar o valor fixo de dentro do código.$q$),
  ($q$py-pipeline-m3-e2$q$, $q$def resumo_zona(df, ano):
    r = df.groupby('zone', as_index=False).agg(valor_total=('value', 'sum')).round(2)
    r['ano'] = ano
    return r

resultado = pd.concat([resumo_zona(harvests, 2026), resumo_zona(harvests_2025, 2025)], ignore_index=True)

A função é escrita uma vez e aplicada a cada fonte, e o argumento ano mantém a origem de cada linha depois do empilhamento. Sem essa coluna, o resultado não diria de qual ano é cada valor.$q$),
  ($q$py-pipeline-m3-e3$q$, $q$Default mutável é uma pegadinha clássica: a lista é a mesma entre chamadas e acumula resíduos. Use None como padrão e crie a lista dentro da função. Em pipelines isso causaria resultados que dependem de quantas vezes a etapa já rodou.$q$),
  ($q$py-pipeline-m3-e4$q$, $q$def padroniza(df, colunas):
    df = df.copy()
    for c in colunas:
        df[c] = df[c].str.strip().str.title()
    return df

colunas = ['collector', 'species']
limpo = padroniza(field_log, colunas)
resultado = pd.DataFrame({'coluna': colunas, 'distintos': [limpo[c].nunique() for c in colunas]})

Sobram 9 coletores e 12 espécies, as quantidades reais, depois de eliminar espaços e variações de maiúsculas. Aceitar a lista de colunas como parâmetro evita repetir a mesma linha para cada coluna.$q$),
  ($q$py-pipeline-m3-e5$q$, $q$def acima_da_media(df, coluna='kg'):
    return df[df[coluna] > df[coluna].mean()]

resultado = pd.DataFrame({'acima': [len(acima_da_media(harvests_2025, coluna='value'))]})

Um parâmetro ignorado é um bug silencioso: o código roda e devolve um número plausível, só que de outra coluna. Ao testar uma função parametrizada, chame-a com um valor diferente do padrão.$q$),
  ($q$py-pipeline-m3-e6$q$, $q$Reaproveitar funções testadas é mais rápido e mais seguro: uma correção futura vale para todas as tabelas. Copiar cria versões divergentes; limpar à mão perde a reprodutibilidade; reescrever descarta o que já foi validado.$q$),
  ($q$py-pipeline-m4-e1$q$, $q$def valida(df):
    return pd.DataFrame({
        'regra': ['kg positivo', 'especie no catalogo', 'coletor valido'],
        'falhas': [
            int((df['kg'] <= 0).sum()),
            int((~df['species_id'].isin(species['species_id'])).sum()),
            int((~df['collector_id'].isin(collectors['collector_id'])).sum()),
        ],
    })

resultado = valida(harvests)

Um relatório de validação por regra diz o que está errado e quanto. Aqui só a regra do catálogo falha, com 3 colheitas da espécie 13, justamente as que um merge interno removeria sem avisar.$q$),
  ($q$py-pipeline-m4-e2$q$, $q$Para entradas externas, levante uma exceção explícita (ValueError) com uma mensagem acionável. assert serve para suposições internas; except: pass esconde o problema; um aviso impresso passa despercebido em execuções automáticas.$q$),
  ($q$py-pipeline-m4-e3$q$, $q$def exige_colunas(df, obrigatorias):
    faltam = [c for c in obrigatorias if c not in df.columns]
    if faltam:
        raise ValueError('faltam colunas: ' + ', '.join(faltam))
    return df

try:
    exige_colunas(field_log, ['logged_on', 'peso', 'turno'])
    mensagem = 'ok'
except ValueError as erro:
    mensagem = str(erro)
resultado = pd.DataFrame({'mensagem': [mensagem]})

Uma boa mensagem diz exatamente o que falta ("peso" e "turno", e não a lista toda), e quem chama pode capturar o ValueError e decidir o que fazer. Listar todas as obrigatórias esconde qual é o problema real.$q$),
  ($q$py-pipeline-m4-e4$q$, $q$antes = len(harvests)
m = harvests.merge(species, on='species_id')
depois = len(m)
resultado = pd.DataFrame({'antes': [antes], 'depois': [depois], 'perdidas': [antes - depois]})

O merge interno devolve 137 linhas das 140: três colheitas (espécie 13, fora do catálogo) sumiram sem erro nem aviso. Comparar o antes e o depois é a validação mais barata e pega esse tipo de perda.$q$),
  ($q$py-pipeline-m4-e5$q$, $q$lote = pd.DataFrame({'kg': [3.2, -1.0, 5.5]})
status = 'aprovado' if (lote['kg'] > 0).all() else 'reprovado'
resultado = pd.DataFrame({'status': [status], 'negativos': [int((lote['kg'] <= 0).sum())]})

any() responde "existe algum bom?", e basta um peso positivo para aprovar. A pergunta correta é "todos são bons?", que é all(). Validações precisam falhar quando UMA linha viola a regra.$q$),
  ($q$py-pipeline-m4-e6$q$, $q$Total inflado depois de um merge é quase sempre chave duplicada do outro lado (fan-out). Comparar len antes e depois, ou validate="m:1", denuncia o problema no ponto exato em que ele nasce.$q$),
  ($q$py-pipeline-m5-e1$q$, $q$def relatorio(df):
    return pd.DataFrame({
        'linhas': [len(df)],
        'kg_total': [round(df['kg'].sum(), 2)],
        'valor_total': [round(df['value'].sum(), 2)],
        'valor_medio': [round(df['value'].mean(), 2)],
    })

resultado = relatorio(harvests)

Fixar a forma do relatório (colunas e arredondamento) dentro da função garante que duas execuções sejam comparáveis. São 140 colheitas, 1.107,59 kg e 63.983,30 de valor, com média de 457,02.$q$),
  ($q$py-pipeline-m5-e2$q$, $q$Converter unidade acumula o efeito a cada execução (duas vezes viram um milhão). Limpezas como strip, title e drop_duplicates convergem: depois da primeira vez, a segunda não altera nada. Pipelines que podem ser reexecutados precisam de etapas idempotentes.$q$),
  ($q$py-pipeline-m5-e3$q$, $q$def converte_kg(df):
    df = df.copy()
    texto = df['kg'].astype(str).str.strip().str.replace(',', '.')
    df['kg'] = pd.to_numeric(texto, errors='coerce')
    return df

dois = converte_kg(converte_kg(field_log))
resultado = pd.DataFrame({'linhas': [len(dois)], 'kg_total': [round(dois['kg'].sum(), 2)]})

Tornar a etapa idempotente evita falhas quando o pipeline é reexecutado ou quando alguém aplica a etapa duas vezes sem querer. O resultado é o mesmo da primeira passada: 53 linhas (nenhuma duplicata foi removida aqui).$q$),
  ($q$py-pipeline-m5-e4$q$, $q$r = harvests.groupby('collector_id', as_index=False).agg(colheitas=('harvest_id', 'count'))
resultado = r.sort_values(['colheitas', 'collector_id'], ascending=[False, True]).head(4)

Três coletores empatam com 17 colheitas pela quarta vaga (4, 5 e 7). Sem um critério de desempate, a escolha depende do algoritmo de ordenação; com collector_id crescente, o relatório sempre traz o coletor 4.$q$),
  ($q$py-pipeline-m5-e5$q$, $q$linhas = []
for z in sorted(harvests['zone'].unique()):
    sub = harvests[harvests['zone'] == z]
    linhas.append({
        'zone': z,
        'colheitas': len(sub),
        'kg_total': round(sub['kg'].sum(), 2),
        'valor_total': round(sub['value'].sum(), 2),
    })
resultado = pd.DataFrame(linhas)

O laço sobre zonas ordenadas dá um relatório com ordem estável, e cada métrica sai do pedaço (sub) da zona atual. É a mesma ideia do groupby, escrita de forma explícita, útil quando cada grupo pede uma lógica própria.$q$),
  ($q$py-pipeline-m5-e6$q$, $q$O valor perdido corresponde às 3 colheitas da espécie 13 (fora do catálogo). Um merge interno retira linhas sem par sem aviso, então os dois relatórios medem populações diferentes. Documentar essa decisão (ou usar left join) evita a divergência.$q$),
  ($q$py-pipeline-m6-e1$q$, $q$log = []

def registra(df, nome, log):
    log.append({'etapa': nome, 'saida': len(df)})
    return df

def converte_kg(df):
    df = df.copy()
    df['kg'] = pd.to_numeric(df['kg'].str.strip().str.replace(',', '.'), errors='coerce')
    return df

df = registra(field_log, 'entrada', log)
df = registra(df.drop_duplicates(), 'sem duplicatas', log)
df = registra(converte_kg(df).dropna(subset=['kg']), 'com peso', log)
resultado = pd.DataFrame(log)

O registro conta a história do lote: 53 na entrada, 48 depois das duplicatas, 43 depois de descartar os pesos ausentes. Quando alguém perguntar por que o relatório tem 43 registros, a resposta está na tabela.$q$),
  ($q$py-pipeline-m6-e2$q$, $q$fl = field_log.drop_duplicates().copy()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
fl['motivo'] = np.select(
    [fl['kg'].isna(), fl['quality'].isna()],
    ['kg ausente', 'sem qualidade'],
    default='ok',
)
resultado = fl.groupby('motivo', as_index=False).agg(registros=('log_id', 'count'))

Uma quarentena com motivo (5 sem peso, 7 sem qualidade, 36 ok) permite auditar o que foi separado e decidir depois se vale recuperar. Descartar em silêncio apaga a evidência.$q$),
  ($q$py-pipeline-m6-e3$q$, $q$pesos = ['4,5', '7.2', 'n/d', 'abc', '10']
linhas = []
for p in pesos:
    try:
        float(p.replace(',', '.'))
        status = 'ok'
    except ValueError:
        status = 'erro'
    linhas.append({'peso': p, 'status': status})
resultado = pd.DataFrame(linhas)

Capturar o erro dentro do laço faz o pipeline continuar e produz uma tabela de status por item: "n/d" e "abc" ficam como erro e o resto como ok. Se o try cercasse o laço inteiro, o primeiro erro interromperia tudo.$q$),
  ($q$py-pipeline-m6-e4$q$, $q$A tabela é a prova: o merge devolveu mais linhas do que entraram, sinal de fan-out por chave duplicada na outra tabela. A agregação reduz linhas por natureza (4 zonas), e o filtro que não remove nada é suspeito mas inocente neste caso.$q$),
  ($q$py-pipeline-m6-e5$q$, $q$def comparacao(antes, depois):
    removidas = len(antes) - len(depois)
    return pd.DataFrame({'removidas': [removidas], 'pct': [round(removidas / len(antes) * 100, 2)]})

depois = field_log.drop_duplicates().copy()
depois['kg'] = pd.to_numeric(depois['kg'].str.strip().str.replace(',', '.'), errors='coerce')
depois = depois.dropna(subset=['kg'])
resultado = comparacao(field_log, depois)

Das 53 linhas de entrada sobram 43: 10 removidas (18,87%). Dividir pelo tamanho de antes responde "que parte do lote se perdeu?", e a base errada (depois) inflaria o percentual.$q$),
  ($q$py-pipeline-m6-e6$q$, $q$filtros = [
    ('kg > 5', lambda d: d[d['kg'] > 5]),
    ('value > 300', lambda d: d[d['value'] > 300]),
    ('Bosque Norte', lambda d: d[d['zone'] == 'Bosque Norte']),
]
lote = harvests
registro = []
for nome, f in filtros:
    lote = f(lote)
    registro.append({'filtro': nome, 'colheitas': len(lote)})
resultado = pd.DataFrame(registro)

Anexar o mesmo objeto várias vezes guarda várias referências a um dicionário só, e a última alteração vence. Um dicionário novo por volta preserva o estado de cada etapa, e o registro mostra o funil de filtros.$q$),
  ($q$py-pipeline-m7-e1$q$, $q$def remove_duplicadas(df):
    return df.drop_duplicates()

def padroniza_texto(df):
    df = df.copy()
    df['collector'] = df['collector'].str.strip().str.title()
    df['species'] = df['species'].str.strip().str.capitalize()
    z = df['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title()
    df['zone'] = z.replace({'B. Norte': 'Bosque Norte'})
    return df

def converte_kg(df):
    df = df.copy()
    df['kg'] = pd.to_numeric(df['kg'].str.strip().str.replace(',', '.'), errors='coerce')
    return df

limpo = field_log.pipe(remove_duplicadas).pipe(padroniza_texto).pipe(converte_kg)
resultado = limpo.groupby('zone', as_index=False).agg(registros=('log_id', 'count'), kg_medio=('kg', 'mean')).round(2)

Com a limpeza completa o relatório mostra as quatro zonas reais e médias de kg calculadas sobre os registros com peso. Pântano Antigo e Bosque Norte lideram em registros; sem a padronização as zonas se fragmentariam em variações do mesmo nome.$q$),
  ($q$py-pipeline-m7-e2$q$, $q$todas = pd.concat([harvests, harvests_2025], ignore_index=True)
m = todas.merge(species[['species_id', 'category']], on='species_id', how='left')
m['category'] = m['category'].fillna('sem catálogo')
resultado = m.groupby('category', as_index=False).agg(valor_total=('value', 'sum')).round(2)

Manter o left join e rotular o que ficou sem par transforma uma perda silenciosa em uma linha visível do relatório ("sem catálogo"). Assim o total geral continua batendo com as fontes.$q$),
  ($q$py-pipeline-m7-e3$q$, $q$def converte_kg(df):
    df = df.copy()
    df['kg'] = pd.to_numeric(df['kg'].str.strip().str.replace(',', '.'), errors='coerce')
    return df

def portao(df, limite=0.10):
    fracao = df['kg'].isna().mean()
    if fracao > limite:
        raise ValueError(f'kg nulo em {fracao:.1%} dos registros')
    return df

linhas = []
for versao, df in [('bruto', field_log), ('sem duplicatas', field_log.drop_duplicates())]:
    try:
        portao(converte_kg(df))
        status = 'aprovado'
    except ValueError:
        status = 'reprovado'
    linhas.append({'versao': versao, 'status': status})
resultado = pd.DataFrame(linhas)

No lote bruto os nulos são 5 em 53 (9,4%) e passam; sem duplicatas são 5 em 48 (10,4%) e o portão reprova. A mesma regra decide diferente conforme a ordem das etapas, por isso a validação precisa estar no ponto certo do pipeline.$q$),
  ($q$py-pipeline-m7-e4$q$, $q$Uma variação grande com o mesmo código quase sempre vem dos dados: lote duplicado, chave repetida em um merge, unidade trocada. O registro e as validações localizam a causa em minutos; publicar sem investigar leva o erro para a decisão de alguém.$q$),
  ($q$py-pipeline-m7-e5$q$, $q$def so_entregues(df):
    return df[df['status'] == 'entregue']

def calcula_prazo(df):
    return df.assign(prazo=(df['delivered_on'] - df['ordered_on']).dt.days)

def por_cliente(df):
    return df.groupby('client', as_index=False).agg(prazo_medio=('prazo', 'mean')).round(2)

resultado = orders.pipe(so_entregues).pipe(calcula_prazo).pipe(por_cliente)

Cada etapa tem uma responsabilidade, e a cadeia mostra a receita completa. O prazo médio varia de 8,5 dias (Botica do Corvo) a 12 (Laboratório Faísca). Calcular o prazo antes de filtrar misturaria pedidos sem data de entrega.$q$),
  ($q$py-pipeline-m7-e6$q$, $q$def remove_duplicadas(df):
    return df.drop_duplicates()

def converte_kg(df):
    df = df.copy()
    df['kg'] = pd.to_numeric(df['kg'].str.strip().str.replace(',', '.'), errors='coerce')
    return df

def executa(df, etapas):
    for etapa in etapas:
        df = etapa(df)
    return df

saida = executa(field_log, [remove_duplicadas, converte_kg])
resultado = pd.DataFrame({'linhas': [len(saida)], 'kg_total': [round(saida['kg'].sum(), 2)]})

Uma função que recebe a lista de etapas separa o que fazer (a lista) de como executar (o laço). Trocar a receita vira editar uma lista. O resultado são 48 registros e 333,2 kg.$q$),
  ($q$py-final-m1-e1$q$, $q$bruto = sales.groupby('store_id')['total'].sum()
dev = returns.merge(sales[['sale_id', 'store_id']], on='sale_id').groupby('store_id')['refund'].sum()
resultado = (bruto - dev.reindex(bruto.index, fill_value=0)).rename('receita_liquida').reset_index()

Agregar cada lado separadamente evita que o merge multiplique ou perca vendas. O reindex com fill_value=0 garante que uma loja sem devolução desconte 0 em vez de virar NaN na subtração.$q$),
  ($q$py-final-m1-e2$q$, $q$resultado = sales.groupby('customer_id').agg(compras=('sale_id', 'count'), total=('total', 'sum'), ultima_compra=('sale_date', 'max'))

Cada par (coluna, função) do agg vira uma coluna com o nome dado. Em datas, o max é a mais recente; o customer_id sai como índice e vira coluna no resultado.$q$),
  ($q$py-final-m1-e3$q$, $q$m = customers.merge(sales[['customer_id']].drop_duplicates(), on='customer_id', how='left', indicator=True)
resultado = m[m['_merge'] == 'left_only'][['customer_id', 'name', 'tier']]

O indicator cria a coluna _merge dizendo de onde veio cada linha; left_only são os clientes sem venda. O drop_duplicates evita que o merge repita clientes que compraram várias vezes.$q$),
  ($q$py-final-m1-e4$q$, $q$v = sales.merge(products[['product_id', 'category']], on='product_id')
bruto = v.groupby('category')['total'].sum()
dev = returns.merge(v[['sale_id', 'category']], on='sale_id').groupby('category')['refund'].sum().reindex(bruto.index, fill_value=0)
resultado = (100 * dev / bruto).round(2).rename('pct_devolvido').reset_index()

As duas Series ficam com o mesmo índice (category), então a divisão se alinha sozinha. O reindex mantém as categorias sem devolução com 0 em vez de sumirem.$q$),
  ($q$py-final-m1-e5$q$, $q$sales['mes'] = sales['sale_date'].dt.strftime('%Y-%m')
bruto = sales.groupby('mes')['total'].sum()
dev = returns.merge(sales[['sale_id', 'mes']], on='sale_id').groupby('mes')['refund'].sum().reindex(bruto.index, fill_value=0)
resultado = (bruto - dev).round(2).rename('receita_liquida').reset_index()

O merge por sale_id carrega o mês da venda para cada devolução, então uma venda de janeiro devolvida em fevereiro desconta de janeiro. O reindex alinha os meses e preenche com 0 os que não tiveram devolução.$q$),
  ($q$py-final-m1-e6$q$, $q$sales['devolvida'] = sales['sale_id'].isin(returns['sale_id']) * 100
resultado = sales.groupby('store_id', as_index=False).agg(taxa_pct=('devolvida', 'mean')).round(2)

Marcar cada venda como devolvida (100) ou não (0) e tirar a média por loja dá a taxa com o denominador certo (as vendas da loja). Fazer um merge com returns e contar linhas exigiria cuidado com lojas sem devolução, que sumiriam.$q$),
  ($q$py-final-m2-e1$q$, $q$harvests['mes'] = harvests['harvest_date'].dt.strftime('%Y-%m')
m = harvests.groupby('mes', as_index=False)['value'].sum().sort_values('mes')
m['crescimento_pct'] = m['value'].pct_change() * 100
resultado = m
resultado.columns = ['mes', 'valor', 'crescimento_pct']

O pct_change compara cada linha com a de cima, por isso a série precisa estar em ordem de mês. O texto "AAAA-MM" ordena cronologicamente, e o primeiro mês fica nulo por não ter anterior.$q$),
  ($q$py-final-m2-e2$q$, $q$t = harvests.groupby(['zone', 'species_id'], as_index=False)['value'].sum()
resultado = t.loc[t.groupby('zone')['value'].idxmax(), ['zone', 'species_id']]

O idxmax por grupo aponta a linha campeã de cada zona, e o loc as recupera. A agregação vem antes: a espécie líder é a de maior soma, não a da maior colheita isolada.$q$),
  ($q$py-final-m2-e3$q$, $q$z = harvests.groupby('zone', as_index=False)['value'].sum()
z['pct_valor'] = (100 * z['value'] / z['value'].sum()).round(2)
resultado = z.sort_values('pct_valor', ascending=False)[['zone', 'pct_valor']]

O z['value'].sum() é o total geral, o mesmo denominador para todas as zonas, então as participações somam 100. O ascending=False põe a maior primeiro.$q$),
  ($q$py-final-m2-e4$q$, $q$a = harvests_2025.groupby('zone', as_index=False)['value'].sum().rename(columns={'value': 'valor_2025'})
b = harvests.groupby('zone', as_index=False)['value'].sum().rename(columns={'value': 'valor_2026'})
m = a.merge(b, on='zone', how='outer')
m['crescimento_pct'] = (m['valor_2026'] / m['valor_2025'] - 1) * 100
resultado = m.round(2)

Renomear antes do merge evita colunas value_x e value_y. O how='outer' garante que uma zona presente em só um dos períodos não suma.$q$),
  ($q$py-final-m2-e5$q$, $q$m = harvests.merge(species[['species_id', 'category']], on='species_id')
m['mes'] = m['harvest_date'].dt.strftime('%Y-%m')
t = m.groupby(['category', 'mes'], as_index=False)['kg'].sum()
resultado = t.loc[t.groupby('category')['kg'].idxmax(), ['category', 'mes']]

O merge interno descarta as colheitas fora do catálogo. Somar por categoria e mês e depois aplicar o idxmax por categoria é o padrão "campeão de cada grupo".$q$),
  ($q$py-final-m2-e6$q$, $q$resultado = harvests.groupby('harvest_date', as_index=False).agg(valor=('value', 'sum')).round(2).nlargest(3, 'valor')

O dia mais valioso do semestre foi 25/02 (3.309,76), seguido de 28/06 e 01/03. Pegar as 3 maiores colheitas individuais (sem somar por dia) apontaria outras datas e outra conclusão.$q$),
  ($q$py-final-m3-e1$q$, $q$f = sales.groupby('product_id', as_index=False)['total'].sum().sort_values('total', ascending=False)
f['acum'] = 100 * f['total'].cumsum() / f['total'].sum()
f['classe'] = np.select([f['acum'] <= 80, f['acum'] <= 95], ['A', 'B'], default='C')
resultado = f[['product_id', 'classe']]

O np.select testa as condições em ordem e usa a primeira verdadeira, então quem tem acumulado até 80 é A antes de chegar no teste do B. Sem ordenar, o acumulado seguiria a ordem dos ids e as classes sairiam erradas.$q$),
  ($q$py-final-m3-e2$q$, $q$e = orders[orders['status'] == 'entregue'].copy()
e['no_prazo'] = (e['delivered_on'] - e['ordered_on']).dt.days <= 10
resultado = e.groupby('client', as_index=False)['no_prazo'].mean().assign(no_prazo=lambda d: d['no_prazo'] * 100)
resultado.columns = ['client', 'pct_no_prazo']

A média de uma coluna True/False é a fração de True, então mean() por cliente já é o nível de serviço. O <= é essencial: entregar no 10º dia ainda está no prazo.$q$),
  ($q$py-final-m3-e3$q$, $q$c = sales.groupby('customer_id', as_index=False)['total'].sum()
c['segmento'] = np.select([c['total'] >= 3000, c['total'] >= 1000], ['VIP', 'Regular'], default='Ocasional')
resultado = c.groupby('segmento').size().reset_index(name='clientes')

São dois níveis de agregação: vendas viram clientes (soma) e clientes viram segmentos (contagem). O np.select usa a primeira condição verdadeira, por isso a faixa de 3000 vem antes da de 1000.$q$),
  ($q$py-final-m3-e4$q$, $q$o = orders.assign(cancelado=orders['status'] == 'cancelado')
r = o.groupby('client', as_index=False)['cancelado'].mean()
r['pct_cancelado'] = (r['cancelado'] * 100).round(2)
resultado = r[['client', 'pct_cancelado']]

A média da coluna booleana divide os cancelados pelo total de pedidos de cada cliente de uma vez. Como todos os pedidos ficam na tabela, os clientes sem cancelamento aparecem com 0.$q$),
  ($q$py-final-m3-e5$q$, $q$c = sales.groupby('customer_id')['total'].sum().sort_values(ascending=False)
acum = 100 * c.cumsum() / c.sum()
n = int((acum < 50).sum()) + 1
resultado = pd.DataFrame({'clientes': [n]})

Os clientes com acumulado abaixo de 50 ainda não chegam lá; o seguinte é o primeiro a atingir 50%, por isso o + 1. Ordenar do maior para o menor garante o MENOR número de clientes.$q$),
  ($q$py-final-m3-e6$q$, $q$media_cliente = orders.groupby('client')['amount'].transform('mean')
resultado = orders.loc[orders['amount'] > 1.5 * media_cliente, ['order_id', 'client', 'amount']]

Comparar cada pedido com a média do PRÓPRIO cliente detecta exceções relativas: um pedido de 600 pode ser normal para um cliente grande e atípico para um pequeno. Usar a média geral marcaria só os pedidos dos clientes de ticket alto.$q$),
  ($q$py-final-m4-e1$q$, $q$s = sales.copy()
s['mes'] = s['sale_date'].dt.month
g = s.groupby('customer_id', as_index=False).agg(meses=('mes', 'nunique'), total=('total', 'sum'))
g = g[g['meses'] >= 5]
resultado = g.merge(customers[['customer_id', 'name', 'tier']], on='customer_id')[['name', 'tier', 'meses', 'total']]

O nunique conta meses distintos, então duas compras no mesmo mês valem um mês só. O filtro é feito depois da agregação, como um HAVING.$q$),
  ($q$py-final-m4-e2$q$, $q$h = harvests.copy()
h['tri'] = h['harvest_date'].dt.quarter
p = h.pivot_table(index='collector_id', columns='tri', values='value', aggfunc='sum', fill_value=0).reset_index()
p.columns = ['collector_id', 'valor_t1', 'valor_t2']
p = p.merge(collectors[['collector_id', 'name']], on='collector_id')
p['variacao_pct'] = (p['valor_t2'] / p['valor_t1'] - 1) * 100
resultado = p[p['valor_t2'] < p['valor_t1']][['name', 'valor_t1', 'valor_t2', 'variacao_pct']].round(2)

A pivot_table põe os dois trimestres na mesma linha, e aí a comparação vira conta entre colunas. O filtro valor_t2 < valor_t1 fica só com quem caiu, e a variação sai negativa.$q$),
  ($q$py-final-m4-e3$q$, $q$o = orders[orders['status'] != 'cancelado']
g = o.groupby('client', as_index=False).agg(pedidos=('order_id', 'count'), valor=('amount', 'sum'), ultimo=('ordered_on', 'max'))
g['valor'] = g['valor'].round(2)
g['dias_sem_pedido'] = (pd.Timestamp('2026-06-30') - g['ultimo']).dt.days
resultado = g[['client', 'pedidos', 'valor', 'dias_sem_pedido']]

O filtro vem antes da agregação, então os cancelados não entram em nenhuma das três medidas. O max de ordered_on é o pedido mais recente, e a diferença até a referência mede há quanto tempo o cliente sumiu.$q$),
  ($q$py-final-m4-e4$q$, $q$fl = field_log.drop_duplicates()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
fl['species'] = fl['species'].str.strip().str.capitalize()
fl['zone'] = fl['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title().replace({'B. Norte': 'Bosque Norte'})
m = fl.merge(species[['name', 'price_kg']], left_on='species', right_on='name')
m['valor'] = m['kg'] * m['price_kg']
resultado = m.groupby('zone', as_index=False)['valor'].sum().round(2)
resultado.columns = ['zone', 'valor_estimado']

Cada coluna tem o seu defeito: kg precisa virar número (vírgula decimal e "n/d" viram NaN com coerce), species precisa casar com o nome do catálogo e zone precisa dos nomes oficiais. O sum ignora os NaN, então registros sem kg válido não somam.$q$),
  ($q$py-final-m4-e5$q$, $q$s = sales.copy()
s['mes'] = s['sale_date'].dt.strftime('%Y-%m')
t = s.groupby(['store_id', 'mes'], as_index=False)['total'].sum()
t['pct_loja'] = 100 * t['total'] / t.groupby('store_id')['total'].transform('sum')
resultado = t.loc[t.groupby('store_id')['total'].idxmax(), ['store_id', 'mes', 'pct_loja']].round(2)

O transform devolve o total da loja alinhado a cada linha, o que permite dividir sem merge. O idxmax por loja escolhe o mês de maior faturamento.$q$),
  ($q$py-final-m4-e6$q$, $q$ref = pd.Timestamp('2026-06-30')
ultima = sales.groupby('customer_id', as_index=False).agg(ultima=('sale_date', 'max'))
ultima['dias_sem_compra'] = (ref - ultima['ultima']).dt.days
resultado = ultima.loc[ultima['dias_sem_compra'] > 60, ['customer_id', 'dias_sem_compra']]

Recência por cliente é o máximo da data de compra; a diferença para a referência dá o tempo parado. Mudar o limiar (30 em vez de 60) alteraria a lista, por isso o limite faz parte da definição do cliente "sumido".$q$),
  ($q$py-final-m5-e1$q$, $q$m = sales.merge(products[['product_id', 'category']], on='product_id')
g = m.groupby('category', as_index=False).agg(media_simples=('unit_price', 'mean'), total=('total', 'sum'), qtd=('quantity', 'sum'))
g['preco_medio'] = g['total'] / g['qtd']
resultado = g[['category', 'media_simples', 'preco_medio']].round(2)

Soma de total sobre soma de quantity faz cada unidade pesar igual, então vendas grandes pesam mais. A média de unit_price dá o mesmo peso a cada venda, por isso as duas colunas diferem.$q$),
  ($q$py-final-m5-e2$q$, $q$r = returns.merge(sales[['sale_id', 'seller_id']], on='sale_id').groupby('seller_id', as_index=False)['refund'].sum()
m = sellers[['seller_id', 'name']].merge(r, on='seller_id', how='left')
m['refund'] = m['refund'].fillna(0)
resultado = m[['name', 'refund']]
resultado.columns = ['name', 'reembolso']

O merge interno só mantém vendedores com devolução. Com sellers à esquerda e how='left' todos ficam, e o fillna(0) troca a ausência de devolução por zero.$q$),
  ($q$py-final-m5-e3$q$, $q$s = sales.copy()
s['mes'] = s['sale_date'].dt.strftime('%Y-%m')
resultado = s.groupby('mes', as_index=False).agg(vendas=('sale_id', 'count'), clientes=('customer_id', 'nunique'))

O count de customer_id conta as vendas de novo (cada venda tem um cliente). O nunique conta cada cliente uma vez por mês, que é o significado de "clientes ativos".$q$),
  ($q$py-final-m5-e4$q$, $q$todas = pd.concat([harvests_2025, harvests], ignore_index=True)
resultado = todas.loc[todas.groupby('zone')['value'].idxmax(), ['zone', 'harvest_id', 'value']]

O idxmax devolve rótulos de índice, não posições. Com rótulos repetidos, o loc traz uma linha de cada tabela para o mesmo rótulo; com ignore_index=True cada rótulo é único e sai uma linha por zona.$q$),
  ($q$py-final-m5-e5$q$, $q$marco = sales[sales['sale_date'].between('2026-03-01', '2026-03-31')]
resultado = pd.DataFrame({'media_diaria': [round(marco['total'].sum() / 31, 2)]})

Com os dias vazios valendo 0, a soma não muda e só o denominador cresce para 31. O groupby por data (e até um resample sobre o recorte) só enxerga os dias entre a primeira e a última venda, inflando a média.$q$),
  ($q$py-final-m5-e6$q$, $q$Taxas de grupos de tamanhos diferentes não se promediam: 5 + 3 = 8 devoluções em 120 vendas dão 6,67%. A média simples (10%) superestima porque dá à loja pequena o mesmo peso da grande.$q$),
  ($q$py-final-m6-e1$q$, $q$t = harvests.groupby('collector_id', as_index=False).agg(valor=('value', 'sum'))
t['dist_lider'] = t['valor'].max() - t['valor']
resultado = t.round(2)

Medir cada total contra o líder transforma um ranking em uma meta ("quanto falta para o primeiro"). Comparar com a média mostraria outra coisa: a distância ao centro, e não ao topo.$q$),
  ($q$py-final-m6-e2$q$, $q$h = harvests.assign(mes=harvests['harvest_date'].dt.strftime('%Y-%m'))
t = h.groupby(['zone', 'mes'], as_index=False).agg(valor=('value', 'sum'))
t['media_zona'] = t.groupby('zone')['valor'].transform('mean')
resultado = t.loc[t['valor'] < t['media_zona'], ['zone', 'mes']]

Agregar em duas etapas (soma mensal, depois média por zona) e comparar linha a linha com transform é o padrão para "abaixo do próprio normal". Comparar com uma média única da floresta penalizaria injustamente as zonas menores.$q$),
  ($q$py-final-m6-e3$q$, $q$t = harvests.groupby('collector_id').agg(valor=('value', 'sum'), kg=('kg', 'sum'))
t['preco_kg'] = t['valor'] / t['kg']
geral = harvests['value'].sum() / harvests['kg'].sum()
resultado = t.loc[t['preco_kg'] > geral, ['preco_kg']].round(2).reset_index()

O preço realizado é razão de somas (ponderado pelo peso). Usar a média dos preços dos coletores daria o mesmo peso a quem colheu pouco e a quem colheu muito e mudaria quem fica acima da linha.$q$),
  ($q$py-final-m6-e4$q$, $q$m = sales.merge(products[['product_id', 'category']], on='product_id')
t = m.groupby(['store_id', 'category'], as_index=False).agg(fat=('total', 'sum'))
t['pct'] = t['fat'] / t.groupby('store_id')['fat'].transform('sum') * 100
resultado = t.loc[t.groupby('store_id')['pct'].idxmax(), ['store_id', 'category', 'pct']].round(2)

Duas ideias combinadas: participação dentro do grupo (transform) e campeão do grupo (idxmax). Dividir pelo faturamento da rede inteira daria participações pequenas e sem relação com a dependência de cada loja.$q$),
  ($q$py-final-m6-e5$q$, $q$orders['cancelado_valor'] = orders['amount'].where(orders['status'] == 'cancelado', 0)
g = orders.groupby('client').agg(c=('cancelado_valor', 'sum'), t=('amount', 'sum'))
resultado = (g['c'] / g['t'] * 100).round(2).rename('pct_perdido').reset_index()

Medir em dinheiro e não em número de pedidos muda a resposta: um cancelamento grande pesa mais que vários pequenos. A coluna auxiliar (valor ou 0) é um truque comum para somar só o que interessa.$q$),
  ($q$py-final-m6-e6$q$, $q$Razão sobe se o numerador cai menos do que o denominador: com menos clientes ativos, o ticket por cliente pode subir mesmo com faturamento menor. Contar clientes e vendas dos dois meses localiza a causa antes de qualquer correção de código.$q$),
  ($q$py-final-m7-e1$q$, $q$a = sales['total'].sum()
b = sales.merge(stores[['store_id', 'region']], on='store_id')['total'].sum()
c = sales.merge(products[['product_id', 'category']], on='product_id')['total'].sum()
resultado = pd.DataFrame({'visao': ['sales', 'por loja', 'por categoria'], 'total': [round(a, 2), round(b, 2), round(c, 2)]})

Os três totais são 36.151,70. Se algum divergisse, o merge daquele caminho estaria duplicando ou perdendo vendas. Esta conciliação cruzada é uma defesa barata contra erros silenciosos.$q$),
  ($q$py-final-m7-e2$q$, $q$m = returns.merge(sales[['sale_id', 'sale_date']], on='sale_id')
corte = pd.Timestamp('2026-06-30')
resultado = pd.DataFrame({
    'futuras': [int((m['returned_on'] > corte).sum())],
    'antes_da_venda': [int((m['returned_on'] < m['sale_date']).sum())],
})

Uma devolução datada depois do corte (a da venda 117, em 09/07) é um erro de registro ou um dado de fora do período, e inclui no relatório algo que ainda não aconteceu. Nenhuma devolução precede a venda. Regras entre colunas de tabelas diferentes só são testáveis depois do merge.$q$),
  ($q$py-final-m7-e3$q$, $q$confere = np.isclose(sales['quantity'] * sales['unit_price'], sales['total'], atol=0.01)
resultado = pd.DataFrame({'inconsistentes': [int((~confere).sum())], 'total': [len(sales)]})

A comparação exata acusa inconsistências que são apenas ruído de arredondamento. Com tolerância de um centavo, nenhuma das 120 vendas diverge, e a conferência fica confiável.$q$),
  ($q$py-final-m7-e4$q$, $q$Para listar todas as entidades de um cadastro, o cadastro precisa ser o lado esquerdo do merge left. Começar pelas devoluções (ou usar merge interno) tira as lojas sem devolução do relatório, que é exatamente o contrário do pedido.$q$),
  ($q$py-final-m7-e5$q$, $q$m = returns.merge(sales[['sale_id', 'total']], on='sale_id')
m['pct_reembolso'] = (m['refund'] / m['total'] * 100).round(2)
resultado = m.loc[m['refund'] < m['total'], ['sale_id', 'pct_reembolso']]

Comparar o reembolso com o valor da própria venda separa a devolução total da parcial: 8 reembolsaram 100% e 3 apenas 50%. Usar <= incluiria as devoluções totais e não responderia à pergunta.$q$),
  ($q$py-final-m7-e6$q$, $q$A conta é 4 / 60 x 100 = 6,67%. O 7,5% do relatório equivale a dividir 4 por cerca de 53 pedidos, um denominador que não é o total e muda o significado da taxa. Conferir o denominador é a primeira auditoria de qualquer percentual.$q$),
  ($q$pbi-model-m1-e1$q$, $q$A fato registra eventos (cada item vendido) com chaves para as dimensões e valores numéricos para agregar. As outras tabelas descrevem produtos, lojas e datas: são dimensões.$q$),
  ($q$pbi-model-m1-e2$q$, $q$Na dimensão cada produto aparece uma única vez. Os IDs distintos da fato são 10, 12, 15 e 18: quatro linhas.$q$),
  ($q$pbi-model-m1-e3$q$, $q$O grão é o nível de detalhe de cada linha. Como cada produto de um pedido vira uma linha, o grão é "item de pedido". Definir o grão é o primeiro passo para saber o que pode ser somado e com quais dimensões a fato se liga.$q$),
  ($q$pbi-model-m1-e4$q$, $q$Ficam na fato: Data, ID_Pedido, ID_Produto, ID_Loja (chaves) e Quantidade, Valor (métricas) = 6. NomeProduto e Categoria vão para dProduto; Cidade vai para dLoja.$q$),
  ($q$pbi-model-m1-e5$q$, $q$O preço efetivamente cobrado varia a cada venda: é uma medida do evento e mora na fato. O preço de tabela descreve o produto e fica na dimensão. Se o preço de tabela antigo for necessário para análise histórica, ele também precisa ser gravado na fato no momento da venda.$q$),
  ($q$pbi-model-m2-e1$q$, $q$Cada cliente aparece uma vez na dimensão e várias vezes na fato. O lado "um" é sempre a tabela onde a chave é única.$q$),
  ($q$pbi-model-m2-e2$q$, $q$O filtro desce da dimensão para a fato, mas não sobe da fato para outras dimensões quando a direção é única. dCliente só seria filtrada com direção "Ambas" (ou CROSSFILTER numa medida).$q$),
  ($q$pbi-model-m2-e3$q$, $q$O filtro desce de dCliente para fVendas, mas não sobe de fVendas para dProduto com direção única. dProduto continua com as 6 linhas.$q$),
  ($q$pbi-model-m2-e4$q$, $q$Chave única dos dois lados gera 1:1. Duas tabelas que descrevem a mesma entidade só complicam o modelo: junte os atributos numa dimensão só.$q$),
  ($q$pbi-model-m2-e5$q$, $q$Os clientes de Recife (C1 e C3) filtram fVendas para os pedidos 1, 3, 4 e 6. Com direção Ambas, o filtro sobe para dProduto: P1 e P3, ou seja, 2 produtos.$q$),
  ($q$pbi-model-m3-e1$q$, $q$O 102 aparece duas vezes (provavelmente um cadastro repetido). Corrija a origem ou remova duplicatas da chave no Power Query para que dCliente fique do lado "um".$q$),
  ($q$pbi-model-m3-e2$q$, $q$Fatos com grãos diferentes se encontram por dimensões compartilhadas no nível comum (categoria e mês). Relacionar fato com fato ou repetir a meta em cada venda duplica valores e gera ambiguidade.$q$),
  ($q$pbi-model-m3-e3$q$, $q$Quando a fato tem chaves sem par na dimensão (falta de integridade referencial), o motor adiciona uma linha em branco na dimensão para não perder essas vendas. A correção é cadastrar os produtos que faltam ou tratar as chaves na origem.$q$),
  ($q$pbi-model-m3-e4$q$, $q$Os IDs 14 (duas vezes) e 99 (uma vez) não existem em dProduto: 3 linhas caem no "(Em branco)".$q$),
  ($q$pbi-model-m3-e5$q$, $q$A meta foi copiada nas 4 linhas: 4 × 1.000 = 4.000. Repetir um valor de grão maior no grão menor multiplica o número. Por isso fatos com grãos diferentes ficam em tabelas separadas, ligadas por dimensões compartilhadas.$q$),
  ($q$pbi-model-m4-e1$q$, $q$A dimensão guarda a chave (CodLoja) e os atributos que descrevem a loja (nome e cidade), uma linha por loja. Qtd e Valor são medidas do evento e ficam na fato; Produto e Categoria descrevem outro assunto (dProduto).$q$),
  ($q$pbi-model-m4-e2$q$, $q$Identificadores do evento sem atributos (nota, pedido, ticket) ficam na fato como dimensão degenerada. Criar uma dimensão de uma coluna só aumenta o modelo; colocar a NF em dLoja quebraria a unicidade da chave da loja.$q$),
  ($q$pbi-model-m4-e3$q$, $q$O filtro em dLoja deixa L1 (Farma Centro) e L3 (Farma Norte), as duas em Recife, e desce para a fato: 3 linhas de L1 + 2 de L3 = 5. Só a linha da Farma Praia (Olinda) fica de fora.$q$),
  ($q$pbi-model-m4-e4$q$, $q$O filtro de Dermo vai de dProduto para fVendas e deixa as linhas do Protetor Solar (L1 e L3). A medida fica em branco para a Farma Praia, e o visual esconde linhas com medida em branco: aparecem 2 lojas. dLoja não é filtrada; quem some é a linha sem valor.$q$),
  ($q$pbi-model-m4-e5$q$, $q$Sobrescrever (SCD tipo 1) reescreve o passado: todas as vendas antigas de L3 passariam a aparecer em Paulista. A dimensão de mudança lenta tipo 2 mantém uma linha por versão da loja, com chave substituta, e cada venda fica ligada à versão válida quando aconteceu.$q$),
  ($q$pbi-model-m5-e1$q$, $q$Com o novo relacionamento, o filtro de dCalendario chegaria a fVendas e fMetas por duas rotas: direto e passando por dLoja. O Power BI não permite caminhos ativos ambíguos até uma tabela. O relacionamento extra fica inativo e só é usado com USERELATIONSHIP numa medida. Na maioria dos casos, o certo é nem criar esse atalho.$q$),
  ($q$pbi-model-m5-e2$q$, $q$Essa é uma diferença clássica entre as camadas: M diferencia maiúsculas, o modelo (VertiPaq/DAX) não. Padronize a chave (Text.Upper e Text.Trim) antes de remover duplicatas, ou descubra na origem se são mesmo clientes diferentes.$q$),
  ($q$pbi-model-m5-e3$q$, $q$O gráfico usa o relacionamento ativo, ou seja, a data do pedido: pedidos 2 e 3 = 80 + 50 = 130. Por envio, março teria 100 + 80 = 180. Para ver envios, é preciso uma medida com USERELATIONSHIP (ou uma dimensão de data de envio).$q$),
  ($q$pbi-model-m5-e4$q$, $q$Um filtro numa coluna da fato fica preso naquela fato. Segmentadores devem usar colunas das dimensões, que propagam o filtro para todas as fatos ligadas a elas.$q$),
  ($q$pbi-model-m5-e5$q$, $q$As linhas mostram Ana 300 (L1), Bia 600 (L1 + L2) e Caio 150, que somam 1050, porque L1 é contada para dois gerentes. O total não soma as linhas: ele avalia a medida sem filtro de gerente e mostra as vendas reais, 750. Com muitos-para-muitos, as linhas se sobrepõem e o total não "fecha".$q$),
  ($q$pbi-power-query-m1-e1$q$, $q$A conversão "usando localidade" interpreta ponto como milhar e vírgula como decimal, sem gambiarras de substituição que podem corromper os valores.$q$),
  ($q$pbi-power-query-m1-e2$q$, $q$Só os pedidos 1 (150) e 4 (220) são "Pago" com Valor estritamente maior que 100. O pedido 6 tem exatamente 100 e fica de fora.$q$),
  ($q$pbi-power-query-m1-e3$q$, $q$Com "or", basta uma condição ser verdadeira: pedido 1 (150), 2 (Pendente), 4 (320) e 6 (Pendente). Os pedidos 3 e 5 não atendem nenhuma.$q$),
  ($q$pbi-power-query-m1-e4$q$, $q$Códigos (CEP, CPF, telefone) são identificadores, não quantidades. Convertê-los para número apaga zeros à esquerda e convida alguém a somá-los.$q$),
  ($q$pbi-power-query-m1-e5$q$, $q$A comparação de texto em M diferencia maiúsculas e minúsculas e considera espaços. Só as linhas 1 e 5 são exatamente "Recife". Antes de filtrar, padronize com Aparar (Text.Trim) e Colocar Cada Palavra em Maiúscula (Text.Proper).$q$),
  ($q$pbi-power-query-m2-e1$q$, $q$Acrescentar empilha linhas de tabelas com a mesma estrutura. Mesclar junta colunas de tabelas diferentes por uma chave.$q$),
  ($q$pbi-power-query-m2-e2$q$, $q$A junção interna mantém só os pedidos com cliente correspondente. O pedido 3 (C9) sai; C4 não tem pedido. Com Externa Esquerda seriam 5 linhas.$q$),
  ($q$pbi-power-query-m2-e3$q$, $q$Acrescentar empilha pelas colunas de mesmo nome. A coluna Canal só existe em 2025, então as 120 linhas de 2024 recebem null nela. O resultado tem 215 linhas.$q$),
  ($q$pbi-power-query-m2-e4$q$, $q$A junção Anti Esquerda devolve só as linhas da primeira tabela que não têm correspondência na segunda: exatamente os pedidos órfãos.$q$),
  ($q$pbi-power-query-m2-e5$q$, $q$Cada pedido de C2 encontra 2 clientes e vira 2 linhas: pedido 1 (1) + pedido 2 (2) + pedido 3 (1) + pedido 4 (2) = 6; o pedido 5 (C5) sai. Chave duplicada na tabela de pesquisa multiplica linhas e infla somas: remova duplicatas antes de mesclar.$q$),
  ($q$pbi-power-query-m3-e1$q$, $q$Seriam 3 lojas × 3 meses = 9 pares, mas o unpivot do Power Query descarta valores null: a célula vazia de Porto/Fev não vira linha.$q$),
  ($q$pbi-power-query-m3-e2$q$, $q$Filtros, seleção de colunas e agrupamentos dobram para SQL. O índice costuma quebrar o folding; por isso etapas assim devem ir para o fim (ou ser evitadas), e você pode conferir em "Exibir Consulta Nativa".$q$),
  ($q$pbi-power-query-m3-e3$q$, $q$"Outras colunas" grava no código só as colunas que ficam fixas (Loja); qualquer mês novo entra automaticamente. Selecionar os meses grava os nomes Jan, Fev, Mar e ignora os que chegarem depois.$q$),
  ($q$pbi-power-query-m3-e4$q$, $q$O unpivot descarta o null de Vale/Abr, então Vale fica com 2 linhas: (90 + 95) / 2 = 92,5. Se a célula vazia virasse 0, a média cairia para 61,67.$q$),
  ($q$pbi-power-query-m3-e5$q$, $q$Filtro, seleção de colunas e agrupamento dobram para SQL. O índice quebra o folding, então tudo o que vem depois dele roda localmente. Deixá-lo por último faz o servidor filtrar e agregar antes de enviar os dados.$q$),
  ($q$pbi-power-query-m4-e1$q$, $q$Antes eram 6 grafias diferentes. Depois de tirar o espaço do fim e padronizar a caixa, sobram Site, App e Loja: 3 valores.$q$),
  ($q$pbi-power-query-m4-e2$q$, $q$Entregues no Site: pedidos 1 (120) e 4 (200) = 320. O pedido 3 também é do Site, mas foi cancelado. Sem a padronização, "site" e "SITE" virariam dois grupos de 120 e 200.$q$),
  ($q$pbi-power-query-m4-e3$q$, $q$A externa esquerda mantém todas as linhas da tabela agrupada. Loja não existe em dCanal, então fica com Responsavel = null: 150. Marketplace não aparece, porque não está na primeira tabela.$q$),
  ($q$pbi-power-query-m4-e4$q$, $q$Table.Group recebe as colunas de agrupamento e uma lista de agregações {nome, função, tipo}. O "each" cria a função que roda em cada grupo, onde [Valor] é a lista de valores do grupo. Sem "each", [Valor] não tem a quem se referir; AddColumn age linha a linha, sem agrupar.$q$),
  ($q$pbi-power-query-m4-e5$q$, $q$Agregar no Power Query fixa o grão da fato no nível mais alto. As medidas DAX agregam na hora, então a fato deve ficar no menor grão útil (aqui, o pedido); agregações prévias só se justificam por volume muito grande.$q$),
  ($q$pbi-power-query-m5-e1$q$, $q$Texto vazio não é null. O filtro tira Bruno e Fábio, mas Carla e Eva continuam, com e-mail vazio: 5 linhas, só 3 com e-mail de verdade. O filtro certo é each [Email] <> null and Text.Trim([Email]) <> "".$q$),
  ($q$pbi-power-query-m5-e2$q$, $q$Em M, qualquer conta com null dá null: B e C ficam com Total = null. List.Sum ignora os nulls e soma 20 + 40 = 60, sem erro nem aviso. Dois produtos sumiram do total em silêncio; trate os nulls (com a regra do negócio) antes de calcular.$q$),
  ($q$pbi-power-query-m5-e3$q$, $q$Em inglês dos EUA a ordem é mês/dia: 03/04 vira 4 de março, 01/04 vira 4 de janeiro, 12/03 vira 3 de dezembro e 15/04 vira erro (não existe mês 15). Nenhuma fica em abril, embora três sejam de abril. Use Alterar Tipo > Usando Localidade com Português (Brasil).$q$),
  ($q$pbi-power-query-m5-e4$q$, $q$"N/D" e "-" não viram número e geram erro. Remover Erros apaga a linha inteira: os pedidos 3 e 5 somem de qualquer contagem. Se o pedido existe e só o valor é desconhecido, use Substituir Erros (por null) e mantenha a linha.$q$),
  ($q$pbi-power-query-m5-e5$q$, $q$Sem a opção de célula inteira, a substituição é de trecho de texto (Replacer.ReplaceText): cada "G" dentro do valor é trocado, e GG vira GrandeGrande. Para códigos curtos, marque a correspondência da célula inteira ou use uma tabela de-para mesclada.$q$),
  ($q$pbi-dax-basics-m1-e1$q$, $q$Medidas são calculadas no contexto do visual, ideais para agregações que mudam com os filtros (ticket, margem %). Valores fixos por linha, usados para filtrar ou agrupar, são colunas (de preferência criadas no Power Query).$q$),
  ($q$pbi-dax-basics-m1-e2$q$, $q$A coluna calcula 100, 120, 60, 50, 200 e 240 linha a linha; a medida soma tudo: 770.$q$),
  ($q$pbi-dax-basics-m1-e3$q$, $q$Linha a linha, os totais são 100, 120, 60, 50, 200 e 240. Só 60 e 50 ficam abaixo de 100: 110. A coluna serve para agrupar; a medida soma dentro de cada grupo.$q$),
  ($q$pbi-dax-basics-m1-e4$q$, $q$Uma coluna calculada tem contexto de linha, mas contexto de linha não filtra. SUM agrega a coluna inteira (sem filtros, na atualização), então toda linha recebe 13.$q$),
  ($q$pbi-dax-basics-m1-e5$q$, $q$770 / 13 = 59,23. AVERAGE dá o mesmo peso a cada pedido; a média ponderada pesa pela quantidade vendida, e os produtos baratos venderam mais unidades.$q$),
  ($q$pbi-dax-basics-m2-e1$q$, $q$Os pedidos do produto A são de Ana, Carla e Bruno: 3 clientes distintos (cada um conta uma vez).$q$),
  ($q$pbi-dax-basics-m2-e2$q$, $q$Produto A: 100 + 50 + 200 = 350 em 3 pedidos. 350 / 3 = 116,67.$q$),
  ($q$pbi-dax-basics-m2-e3$q$, $q$6 pedidos para 4 clientes distintos (Ana, Bruno, Carla, Davi): 6 / 4 = 1,5.$q$),
  ($q$pbi-dax-basics-m2-e4$q$, $q$Pedidos do produto A: quantidades 2, 1 e 4. (2 + 1 + 4) / 3 = 2,33.$q$),
  ($q$pbi-dax-basics-m2-e5$q$, $q$O total recalcula a medida sem o filtro de Produto: 770 / 4 clientes distintos = 192,5. Ele não é a soma nem a média das linhas (A 116,67, B 180, C 60).$q$),
  ($q$pbi-dax-basics-m3-e1$q$, $q$SUM(Qtd) = 13 e AVERAGE(PrecoUnit) = 410 / 6 = 68,33; 13 × 68,33 = 888,33. Agregar antes de multiplicar distorce o resultado; o certo é SUMX, que multiplica linha a linha.$q$),
  ($q$pbi-dax-basics-m3-e2$q$, $q$Uma medida avalia uma tabela inteira (no contexto de filtro), então referenciar uma coluna "solta" é ambíguo. Iteradores criam o contexto de linha necessário.$q$),
  ($q$pbi-dax-basics-m3-e3$q$, $q$SUM(Qtd) = 13 e SUM(PrecoUnit) = 410: 13 × 410 = 5.330, muito longe dos 770 reais. Somar preços unitários não tem significado; a multiplicação precisa acontecer linha a linha (SUMX).$q$),
  ($q$pbi-dax-basics-m3-e4$q$, $q$No contexto de linha de fVendas, RELATED segue o relacionamento até o lado "um" e busca o preço do produto daquela linha. Referenciar dProduto[Preco] direto é ambíguo, e SUM somaria todos os preços.$q$),
  ($q$pbi-dax-basics-m3-e5$q$, $q$Ana: SUM(Qtd) = 5 e AVERAGE(PrecoUnit) = (50 + 20) / 2 = 35, logo 175. O correto é 2×50 + 3×20 = 160. Diferença: 15. Para Produto = "A" a diferença seria 0, porque o preço é o mesmo em todas as linhas: o atalho só "funciona" por coincidência.$q$),
  ($q$pbi-dax-basics-m4-e1$q$, $q$SUMX calcula cada linha: 270, 60, 144, 300, 54, 80 e 36. Somando: 944 (bruto de 1000 menos 56 de desconto).$q$),
  ($q$pbi-dax-basics-m4-e2$q$, $q$A fato tem 7 linhas, mas só 5 pedidos distintos (101 a 105). 944 / 5 = 188,80. Com COUNTROWS no denominador, o "ticket" seria por item de pedido, não por pedido.$q$),
  ($q$pbi-dax-basics-m4-e3$q$, $q$Quantidades: 1 + 3 + 2 + 1 + 1 + 1 + 2 = 11 itens em 5 pedidos. 11 / 5 = 2,2.$q$),
  ($q$pbi-dax-basics-m4-e4$q$, $q$Lia tem 3 linhas: bruto 300 + 60 + 300 = 660 e desconto 30 + 0 + 0 = 30. 30 / 660 = 4,55%. O denominador precisa ser o bruto (antes do desconto), calculado linha a linha.$q$),
  ($q$pbi-dax-basics-m4-e5$q$, $q$AVERAGEX faz a média por linha da tabela iterada, e a linha de fItens é o item, não o pedido: 944 / 7 = 134,86. O ticket verdadeiro (por pedido) é 188,80. O grão da tabela que você itera define o que a média significa.$q$),
  ($q$pbi-dax-basics-m5-e1$q$, $q$COUNTROWS conta as 6 linhas; COUNT conta só os valores não vazios da coluna (4 datas de fechamento). 6 − 4 = 2 chamados abertos. COUNT e COUNTROWS só coincidem quando a coluna não tem vazios.$q$),
  ($q$pbi-dax-basics-m5-e2$q$, $q$AVERAGE ignora vazios, mas o zero é um valor e entra na conta: (10 + 8 + 0 + 6) / 4 = 6. Se os vazios tivessem virado 0 no Power Query, a média cairia para 4.$q$),
  ($q$pbi-dax-basics-m5-e3$q$, $q$Margens por linha: 10%, 30% e 5%; a média simples dá 15%. Mas a empresa lucrou 200 sobre 2000 vendidos: a margem real é 10%. Média de percentuais dá o mesmo peso à loja pequena B; use DIVIDE(SUM(Lucro), SUM(Valor)).$q$),
  ($q$pbi-dax-basics-m5-e4$q$, $q$No operador /, BLANK no denominador é tratado como zero, e número / 0 dá infinito. DIVIDE trata esse caso e devolve BLANK (ou um valor alternativo no 3º argumento).$q$),
  ($q$pbi-dax-basics-m5-e5$q$, $q$O mecanismo do modelo não diferencia maiúsculas: "Ana" e "ana" viram o mesmo valor (exibido com a primeira grafia carregada). São 3 clientes para o DAX, embora o Power Query enxergue 5 textos diferentes. Padronize a caixa na origem para não depender disso.$q$),
  ($q$pbi-relationships-m1-e1$q$, $q$O filtro de Categoria nasce em dProduto e desce pelo relacionamento 1:* até fVendas. Ficam os pedidos de Café e Chá (1, 3 e 5). SUMX multiplica cada Qtd pelo preço trazido com RELATED: 2 × 10 + 3 × 10 + 1 × 8 = 58.$q$),
  ($q$pbi-relationships-m1-e2$q$, $q$Recife tem duas clientes, Ana (C1) e Carla (C3). O filtro da linha desce de dCliente para fVendas e deixa os pedidos 1, 3, 4 e 6. Cada linha busca o preço em dProduto: 20 + 30 + 12 + 30 = 92. Uma mesma fato é filtrada por uma dimensão e busca valores em outra.$q$),
  ($q$pbi-relationships-m1-e3$q$, $q$O filtro de Cidade chega a fVendas, mas não sobe de fVendas para dProduto com direção única. Por isso as medidas sobre dProduto mostram 5 em todas as linhas. Contar os IDs distintos na própria fato respeita o filtro: Recife comprou P1, P4 e P3, ou seja, 3 produtos. COUNTROWS(fVendas) daria 4, porque conta pedidos.$q$),
  ($q$pbi-relationships-m1-e4$q$, $q$RELATED busca UM valor no lado "um" de uma cadeia de relacionamentos muitos-para-um. De dProduto até dCliente o caminho desce para a fato (muitos) e depois sobe: um produto tem vários pedidos de vários clientes, então não existe uma cidade única. A direção do filtro não muda isso.$q$),
  ($q$pbi-relationships-m1-e5$q$, $q$O faturamento total é 20 + 15 + 30 + 12 + 8 + 30 = 115. DISTINCTCOUNT na fato conta só quem comprou: C1, C2 e C3. 115 / 3 = 38,33. Davi está em dCliente, mas não tem pedidos, então não entra no denominador.$q$),
  ($q$pbi-relationships-m1-e6$q$, $q$Dois filtros chegam a fVendas ao mesmo tempo, cada um pelo seu relacionamento: Categoria = Padaria (P3 e P4) e Cidade = Recife (C1 e C3). Só os pedidos 4 (4 × 3 = 12) e 6 (2 × 15 = 30) atendem aos dois: 42. Filtros de dimensões diferentes se combinam com E na fato.$q$),
  ($q$pbi-relationships-m2-e1$q$, $q$Só um caminho entre duas tabelas pode estar ativo. O segundo fica inativo e é ligado apenas dentro de uma medida com USERELATIONSHIP. Trocar o ativo quebraria todos os visuais do comercial, e o Power BI não aceita dois caminhos ativos.$q$),
  ($q$pbi-relationships-m2-e2$q$, $q$Com USERELATIONSHIP, o mês de dCalendario filtra fVendas pela DataEntrega. Foram entregues em abril os pedidos 4 (02/04, 12), 5 (01/04, 8) e 6 (04/04, 30): 50. Pelo relacionamento ativo (data do pedido), abril teria só 30.$q$),
  ($q$pbi-relationships-m2-e3$q$, $q$[Faturamento] usa a data do pedido: março tem os pedidos 1 a 5 = 85. [Faturamento Entregue] usa a data de entrega: em março foram entregues os pedidos 1, 2 e 3 = 65. A diferença, 20, são os pedidos 4 e 5, feitos no fim de março e entregues em abril.$q$),
  ($q$pbi-relationships-m2-e4$q$, $q$USERELATIONSHIP vale só dentro da medida que o chama. Dois segmentadores da mesma dCalendario filtram a mesma coluna, pelo mesmo caminho ativo. Para filtros independentes por papel, a dimensão é duplicada (role-playing): cada cópia tem o seu relacionamento ativo.$q$),
  ($q$pbi-relationships-m2-e5$q$, $q$Cada segmentador filtra fVendas pelo seu caminho, e os dois filtros se combinam com E. Pedidos feitos E entregues em março: 1, 2 e 3. Os pedidos 4 e 5 foram feitos em março, mas entregues em abril.$q$),
  ($q$pbi-relationships-m2-e6$q$, $q$Padaria são P3 e P4. Os pedidos desses produtos são 2 (C2), 4 (C1) e 6 (C1). Ana comprou duas vezes, mas conta uma: 2 clientes. O filtro de dProduto chega a fVendas, e a contagem distinta na fato responde sem precisar de direção Ambas.$q$),
  ($q$pbi-relationships-m3-e1$q$, $q$O pedido 7 fica ligado à linha em branco de dProduto, e RELATED devolve BLANK para o preço. 5 × BLANK é BLANK, e SUMX ignora o vazio. O cartão mostra 115, sem nenhum erro: os 45 do Biscoito somem em silêncio. A correção é cadastrar P6 na dimensão.$q$),
  ($q$pbi-relationships-m3-e2$q$, $q$Com P1 duas vezes, dProduto deixa de ter chave única e o relacionamento cai para muitos-para-muitos. Nele não existe "a" linha relacionada, então RELATED não tem o que buscar. A dimensão precisa de uma linha por chave; preços que mudam no tempo pedem uma tabela de histórico (ou o preço registrado na própria venda).$q$),
  ($q$pbi-relationships-m3-e3$q$, $q$RELATED precisa de um contexto de linha em fVendas para saber qual pedido está olhando. Numa medida não há linha atual; SUMX cria esse contexto e, em cada pedido, RELATED busca o preço do produto daquele pedido. Somar antes e multiplicar depois distorce o resultado.$q$),
  ($q$pbi-relationships-m3-e4$q$, $q$O relacionamento inativo parece inútil no diagrama, mas é ele que USERELATIONSHIP liga durante o cálculo. Sem ele, a função não tem o que ativar. A correção é recriar o relacionamento (inativo) entre dCalendario[Data] e fVendas[DataEntrega].$q$),
  ($q$pbi-relationships-m3-e5$q$, $q$O relacionamento compara o valor inteiro, com a hora. Só as vendas 1 e 4, registradas exatamente à meia-noite, encontram uma data em dCalendario (maio = 75). As outras caem na linha em branco: 30 + 40 + 60 = 130. A correção é criar no Power Query uma coluna só com a data (tipo Data) e relacionar por ela.$q$),
  ($q$pbi-relationships-m3-e6$q$, $q$Com direção única, o filtro de Cidade para em fVendas e o segmentador de produtos continua mostrando os 5 itens. Em Ambas, o filtro sobe da fato para dProduto: só sobram P3 e P2, comprados pelo cliente de Natal nos pedidos 2 e 5. Ninguém apagou nada; o filtro viajou além do esperado.$q$),
  ($q$pbi-relationships-m4-e1$q$, $q$Uma boa chave é única, estável e compacta. E-mails mudam, têm variações de grafia e são textos longos repetidos em cada linha da fato. Uma chave substituta inteira resolve os três problemas; o e-mail continua como atributo em dCliente.$q$),
  ($q$pbi-relationships-m4-e2$q$, $q$Durante a medida, o relacionamento dProduto ↔ fVendas filtra nos dois sentidos. O filtro de Natal desce até fVendas (pedidos 2 e 5) e sobe até dProduto, que fica com P3 e P2. COUNTROWS conta 2. Fora desta medida, o modelo continua com direção única.$q$),
  ($q$pbi-relationships-m4-e3$q$, $q$Uma direção Ambas no modelo vale para tudo: segmentadores encolhem, totais mudam e filtros podem chegar a outras fatos por caminhos inesperados. CROSSFILTER (ou uma contagem distinta na fato) resolve a necessidade pontual sem mexer no resto do relatório.$q$),
  ($q$pbi-relationships-m4-e4$q$, $q$Relacionamentos no Power BI usam uma coluna de cada lado. Quando a chave é composta, combine as colunas numa só chave nas duas tabelas. Em fPrecos ela fica única (lado "um") e RELATED volta a funcionar.$q$)
on conflict (exercise_id) do update set body = excluded.body;

insert into private.exercise_explanations (exercise_id, body) values
  ($q$pbi-relationships-m4-e5$q$, $q$O filtro de Bolo desce até fVendas (pedidos 2 e 6), sobe para dCliente pela direção Ambas (C2 e C1) e desce para fChamados: chamados 1, 2 e 3. Ninguém pediu para filtrar chamados por produto, mas a direção Ambas levou o filtro até lá.$q$),
  ($q$pbi-relationships-m4-e6$q$, $q$Em ambos os casos o preço é buscado linha a linha e somado, então os números batem. A coluna fica armazenada no modelo (útil se for usada como filtro ou eixo); a medida não ocupa memória e é recalculada a cada visual. A escolha é de armazenamento e uso, não de resultado.$q$),
  ($q$pbi-relationships-m5-e1$q$, $q$O gráfico usa o relacionamento ativo, a data do pedido. Maio tem os pedidos 101 (2 × 40 = 80), 102 (90), 103 (150) e 104 (3 × 40 = 120): 440.$q$),
  ($q$pbi-relationships-m5-e2$q$, $q$Entregues em junho: 102 (90), 103 (150), 105 (2 × 90 = 180) e 106 (90) = 510. O pedido 105 é da loja L4, que não está em dLoja, mas o kit K2 existe em dKit, então o preço é encontrado e o valor entra no total do mês.$q$),
  ($q$pbi-relationships-m5-e3$q$, $q$A célula combina dois filtros: Cidade = Recife (lojas L1 e L2) pelo relacionamento de dLoja e junho pela DataEntrega (ativada na medida). Atendem aos dois os pedidos 102 (90) e 103 (150): 240. O 105 foi entregue em junho, mas a L4 não está em Recife (nem em dLoja).$q$),
  ($q$pbi-relationships-m5-e4$q$, $q$Os pedidos de K2 são 102 (L2), 105 (L4) e 106 (L3): 3 lojas distintas. A contagem é feita na fato, então inclui a L4, que nem está cadastrada em dLoja. Antes de apresentar "3 lojas", vale avisar que uma delas não existe no cadastro.$q$),
  ($q$pbi-relationships-m5-e5$q$, $q$Natal tem só a loja L3, com os pedidos 104 (3 × 40 = 120) e 106 (90). Faturamento 210, em 2 pedidos: ticket de 105. Numerador e denominador recebem o mesmo filtro de cidade.$q$),
  ($q$pbi-relationships-m5-e6$q$, $q$A linha em branco é o modelo avisando que há pedidos com chave sem par na dimensão. Esconder o aviso tira 180 do total e deixa o painel incoerente com o resto da empresa. A correção é de dados: completar a dimensão ou corrigir a chave na origem.$q$),
  ($q$pbi-calculate-m1-e1$q$, $q$CALCULATE aplica o filtro Categoria = Bebidas: 300 + 500 + 250 = 1050.$q$),
  ($q$pbi-calculate-m1-e2$q$, $q$O filtro booleano substitui o filtro de Categoria vindo da coluna (Snacks), mas mantém o filtro de Regiao (Norte). Resultado: Norte × Bebidas = 300.$q$),
  ($q$pbi-calculate-m1-e3$q$, $q$IN aceita uma lista de valores: Norte (300 + 200) + Sul (500 + 100) = 1.100.$q$),
  ($q$pbi-calculate-m1-e4$q$, $q$Vários argumentos de filtro no CALCULATE são combinados com E: Snacks no Norte (200) e no Leste (150) = 350.$q$),
  ($q$pbi-calculate-m1-e5$q$, $q$O filtro de CALCULATE substitui o filtro de Regiao da linha (Norte vira Sul), mas o filtro de Categoria do segmentador continua valendo: Sul × Bebidas = 500.$q$),
  ($q$pbi-calculate-m1-e6$q$, $q$Vários argumentos de filtro no CALCULATE são combinados com E. Como uma linha de dProduto não pode ter as duas categorias, o resultado é vazio. Com IN { "Bebidas", "Snacks" } (ou ||) a medida devolve 1.500. O && repete o mesmo E num argumento só.$q$),
  ($q$pbi-calculate-m2-e1$q$, $q$Sul = 500 + 100 = 600. O denominador remove o filtro de Regiao: 1500. 600 / 1500 = 40%.$q$),
  ($q$pbi-calculate-m2-e2$q$, $q$ALL remove só o filtro de Regiao; o de Categoria (Bebidas) continua. Denominador = todas as regiões em Bebidas = 1050. 500 / 1050 = 47,62%.$q$),
  ($q$pbi-calculate-m2-e3$q$, $q$Snacks = 200 + 100 + 150 = 450. O denominador remove o filtro de Categoria: 1.500. 450 / 1.500 = 30%.$q$),
  ($q$pbi-calculate-m2-e4$q$, $q$ALL tira só o filtro de Categoria; o de Regiao (Norte) fica. Denominador = Norte inteiro = 500. 200 / 500 = 40%: é a participação de Snacks dentro do Norte.$q$),
  ($q$pbi-calculate-m2-e5$q$, $q$ALL ignora também o segmentador: o denominador é o total de todas as regiões, 1.500. Norte = 500, então 33,33%, e as duas barras não somam 100%. Com ALLSELECTED(dLoja[Regiao]) o denominador seria 1.100 e o Norte teria 45,45%.$q$),
  ($q$pbi-calculate-m2-e6$q$, $q$O denominador precisa remover o filtro que vem do eixo (Regiao). ALL(dProduto[Categoria]) remove um filtro que nem existe no gráfico, então o denominador de cada barra é a própria região. Com ALL(dLoja[Regiao]) o denominador vira 1.500 e o Sul fica com 40%. O relacionamento está ativo: [Vendas] já separa as regiões corretamente.$q$),
  ($q$pbi-calculate-m3-e1$q$, $q$ALLEXCEPT remove todos os filtros de dLoja menos Regiao. O denominador é o total do Sul (600). 250 / 600 = 41,67%.$q$),
  ($q$pbi-calculate-m3-e2$q$, $q$KEEPFILTERS faz a interseção com o filtro existente em vez de substituí-lo. Na linha Vermelho, Cor = Vermelho e Cor = Azul ao mesmo tempo não tem linhas: BLANK.$q$),
  ($q$pbi-calculate-m3-e3$q$, $q$ALL(dLoja) remove todos os filtros da tabela dLoja: o denominador é 900. 180 / 900 = 20%.$q$),
  ($q$pbi-calculate-m3-e4$q$, $q$FILTER percorre dLoja linha a linha; a medida [Vendas] sofre transição de contexto e calcula as vendas de cada cidade. Só Porto Alegre (350) e Curitiba (250) passam do corte: 600.$q$),
  ($q$pbi-calculate-m3-e5$q$, $q$ALLEXCEPT só preserva filtros aplicados DIRETAMENTE em Regiao. Aqui o único filtro é em Cidade, que é removido, e não há filtro em Regiao: o denominador vira o total geral (900). 120 / 900 = 13,33%. Numa tabela com Regiao e Cidade, a Regiao estaria filtrada e o resultado seria 40%.$q$),
  ($q$pbi-calculate-m3-e6$q$, $q$Com Loja no visual, ALL(dLoja[Cidade]) deixa o filtro de Loja no denominador, que vira a própria loja: 100%. ALLEXCEPT(dLoja, dLoja[Regiao]) remove todos os filtros de dLoja (Cidade, Loja e qualquer outra coluna) e guarda só Regiao. ALL(dLoja) também tira a região e dá o peso no total geral.$q$),
  ($q$pbi-calculate-m4-e1$q$, $q$Site (400 + 100 + 500 = 1000) + App (300 + 150 = 450) = 1450. O IN funciona como um OU dentro da mesma coluna.$q$),
  ($q$pbi-calculate-m4-e2$q$, $q$ALL(dCanal) remove só o filtro de canal; o de Acessórios continua. Denominador: Acessórios em todos os canais = 100 + 150 + 50 = 300. 150 / 300 = 50%.$q$),
  ($q$pbi-calculate-m4-e3$q$, $q$O numerador respeita o segmentador: Notebooks no Site e no App = 500 (o App não vende notebooks). O denominador remove TODOS os filtros, inclusive o do segmentador: 2000. 500 / 2000 = 25%. Se a ideia fosse o % dentro da seleção, o denominador seria outro.$q$),
  ($q$pbi-calculate-m4-e4$q$, $q$FILTER percorre as categorias, e [Vendas] é avaliada para cada uma no contexto da linha (Site): Celulares 400 (não é > 400), Acessórios 100, Notebooks 500. Só Notebooks passa: 500. No total geral, passariam Celulares (900) e Notebooks (800).$q$),
  ($q$pbi-calculate-m4-e5$q$, $q$REMOVEFILTERS(dProduto) apaga o filtro de categoria e mantém o de canal: o denominador é o total da Loja, 200 + 50 + 300 = 550. 200 / 550 = 36,36%.$q$),
  ($q$pbi-calculate-m4-e6$q$, $q$REMOVEFILTERS(dProduto) mantém o filtro de Canal, então o denominador é o total de cada canal. 300 / 550 = 54,55% e 500 / 1.000 = 50%. Percentuais com bases diferentes falam de composição (mix), não de volume: para comparar volume, olhe [Vendas].$q$),
  ($q$pbi-calculate-m5-e1$q$, $q$ALL remove o filtro de Regiao, mas o filtro que o visual aplica é em Cidade, e ele continua: o denominador também é Salvador (600). Todas as linhas mostram 100%. Remova o filtro da coluna que está no visual, ou a tabela inteira: ALL(dLoja).$q$),
  ($q$pbi-calculate-m5-e2$q$, $q$Coluna calculada tem contexto de linha, mas não de filtro: SUM vê a fato inteira e todas as linhas mostram 250. Com CALCULATE ( SUM ( fVendas[Valor] ) ), a transição de contexto transforma a linha de Bia em filtro e o resultado seria 50.$q$),
  ($q$pbi-calculate-m5-e3$q$, $q$Filtros booleanos no CALCULATE só aceitam condições sobre colunas, não sobre medidas. Para filtrar por uma medida, itere uma tabela com FILTER: para cada cliente, [Vendas] é avaliada (transição de contexto) e só os acima de 1000 ficam. O IF testaria o total do contexto, não cada cliente.$q$),
  ($q$pbi-calculate-m5-e4$q$, $q$ALL(fVendas) como filtro remove os filtros da fato e de todas as tabelas que ela "enxerga" pelos relacionamentos (a tabela expandida), incluindo dLoja. O filtro de Norte some e toda linha mostra 120 + 200 + 150 = 470. O certo é o filtro de coluna: CALCULATE([Vendas], fVendas[Valor] > 100), que dá 120 no Norte.$q$),
  ($q$pbi-calculate-m5-e5$q$, $q$O visual esconde só as linhas em que TODAS as medidas estão em branco. A nova medida ignora o filtro de produto e mostra o total de 2025 em cada linha, inclusive nos 6 produtos sem venda: as 10 aparecem. Medidas que nunca ficam em branco "explodem" tabelas e matrizes.$q$),
  ($q$pbi-calculate-m5-e6$q$, $q$O filtro booleano da medida A vira FILTER(ALL(dLoja[Regiao]), ...) e substitui a região da linha. Já FILTER(dLoja, ...) percorre só as linhas de dLoja visíveis no contexto: na linha Norte, não há loja do Sul, a tabela resultante é vazia e o resultado é BLANK. No total, o filtro alcança as lojas do Sul: 600.$q$),
  ($q$pbi-context-m1-e1$q$, $q$Numa coluna calculada existe contexto de linha, mas nenhum filtro. CALCULATE faz a transição de contexto: a linha de Bruno vira o filtro ID_Cliente = C2, que desce até fVendas. Pedidos 3 e 5: 100 + 100 = 200. Sem CALCULATE, SUM devolveria 320 em todas as linhas.$q$),
  ($q$pbi-context-m1-e2$q$, $q$FILTER percorre dCliente com contexto de linha. Chamar a medida [Vendas] ali dentro faz uma transição de contexto implícita: cada cliente vira filtro. Ana 90, Bruno 200, Carla 30, Davi em branco. Passam Ana e Bruno: 2.$q$),
  ($q$pbi-context-m1-e3$q$, $q$VALUES devolve os clientes que aparecem em fVendas: C1, C2 e C3. Para cada um, [Vendas] é recalculada com transição de contexto: 90, 200 e 30. A média é 320 / 3 = 106,67. A média por pedido seria 53,33.$q$),
  ($q$pbi-context-m1-e4$q$, $q$MAXX percorre dCliente e calcula [Vendas] para cada cliente (transição de contexto): 90, 200, 30 e em branco. O maior é 200, de Bruno. MAX ( fVendas[Valor] ) daria 100, o maior pedido isolado.$q$),
  ($q$pbi-context-m1-e5$q$, $q$Primeiro vem o contexto de filtro da linha: dCliente fica só com Varejo (Ana, Carla e Davi). FILTER percorre essas três, e em cada uma [Vendas] é calculada para o cliente: 90, 30 e em branco. Só Ana passa.$q$),
  ($q$pbi-context-m1-e6$q$, $q$SUMX cria contexto de linha em dCliente, mas SUM não é uma medida nem está dentro de CALCULATE: não há transição de contexto. Em cada uma das 4 linhas, SUM enxerga a fato inteira (320). 4 × 320 = 1280. Trocar SUM ( fVendas[Valor] ) por [Vendas] daria 320.$q$),
  ($q$pbi-context-m2-e1$q$, $q$SUMX percorre fItens; em cada linha, RELATED segue o relacionamento até dProduto e traz o preço do produto daquela linha: 3 × 10 + 5 × 8 + 2 × 15 + 1 × 10 + 4 × 15 = 30 + 40 + 30 + 10 + 60 = 170.$q$),
  ($q$pbi-context-m2-e2$q$, $q$O filtro da linha Bolo chega a fItens (pedidos 102 e 103). Receita = 2 × 15 + 4 × 15 = 90; Custo = 2 × 9 + 4 × 9 = 54. (90 − 54) / 90 = 40%. As duas medidas recebem o mesmo filtro antes de iterar.$q$),
  ($q$pbi-context-m2-e3$q$, $q$RELATEDTABLE é o caminho inverso do RELATED: a partir de uma linha do lado "um", devolve as linhas relacionadas do lado "muitos". Para Bolo (P3), são as linhas de 102 e 103: 2 + 4 = 6. Internamente, RELATEDTABLE equivale a um CALCULATETABLE com transição de contexto.$q$),
  ($q$pbi-context-m2-e4$q$, $q$Para cada produto, RELATEDTABLE devolve as suas linhas em fItens: Café 2, Chá 1, Bolo 2. Café e Bolo ficam Recorrente; Chá, Eventual. A linha Recorrente conta 2 produtos. Como coluna, a classificação pode ir para um segmentador, coisa que uma medida não permite.$q$),
  ($q$pbi-context-m2-e5$q$, $q$VALUES traz os pedidos distintos: 101, 102 e 103. Em cada um, [Receita] sofre transição de contexto e soma todos os itens do pedido: 70, 30 e 70. Média: 170 / 3 = 56,67. Iterar fItens daria a média por item (34).$q$),
  ($q$pbi-context-m2-e6$q$, $q$O grão pedido não existe como tabela; VALUES ( fItens[Pedido] ) cria essa lista. Para cada pedido, a medida [Receita] faz transição de contexto e soma todos os itens: 70, 30, 70. O maior é 70. Iterar fItens devolve o maior item (60); o SUMX sem medida não sofre transição e dá 170 em todos os pedidos.$q$),
  ($q$pbi-context-m3-e1$q$, $q$A medida faz transição de contexto: a linha vira filtro em TODAS as colunas (Data, Cliente, Valor). As duas primeiras linhas são idênticas, então o filtro de cada uma enxerga as duas: 40 em cada. A coluna fica 40, 40, 35, 15 = 130, embora a venda real seja 90. Transição de contexto em tabelas sem chave única duplica valores.$q$),
  ($q$pbi-context-m3-e2$q$, $q$EARLIER lê a linha do contexto de linha EXTERNO (a linha da coluna calculada), escondido pelo FILTER. Uma VAR declarada antes do FILTER guarda esse valor e fica fixa durante a iteração. Declarar a VAR dentro do FILTER captura a linha interna, e a comparação vira sempre verdadeira.$q$),
  ($q$pbi-context-m3-e3$q$, $q$O FILTER abre um novo contexto de linha que esconde o da coluna. Os dois lados de fVendas[ID_Cliente] = fVendas[ID_Cliente] leem a mesma linha interna, então a condição é sempre verdadeira: o SUMX soma a tabela inteira, 320, em todas as linhas. O esperado para o pedido 3 (Bruno) seria 200.$q$),
  ($q$pbi-context-m3-e4$q$, $q$O total não soma as linhas: ele recalcula a medida sem o filtro de cliente. Ali, [Vendas] = 320, que é maior que 100, então o bônus é 32. A soma das linhas é 20. Medidas com regra por linha precisam de um iterador para o total bater.$q$),
  ($q$pbi-context-m3-e5$q$, $q$SUMX percorre os clientes visíveis e aplica a regra em cada um; como [Vendas] é medida, cada linha vira filtro. Na linha de um cliente, SUMX vê só ele; no total, soma 0 + 20 + 0 + 0 = 20. Com SUM no lugar da medida não há transição: cada cliente veria 320.$q$),
  ($q$pbi-context-m3-e6$q$, $q$Cada chamada de [Media] dentro do FILTER acontece no contexto de linha de fVendas e, por ser medida, vira filtro daquela linha. Como cada pedido é único, a média é o próprio Valor, e Valor > Valor é falso. COUNTROWS de uma tabela vazia é BLANK. A correção é guardar a média numa VAR antes do FILTER.$q$),
  ($q$pbi-context-m4-e1$q$, $q$A VAR é avaliada uma vez, no contexto de filtro do cartão (sem filtros): 320 / 6 = 53,33. Dentro do FILTER ela é só um número fixo. Passam os pedidos 3 e 5 (100 cada): 2.$q$),
  ($q$pbi-context-m4-e2$q$, $q$Medidas não podem ser colocadas em segmentadores nem em eixos como categorias. A coluna calculada guarda a faixa por cliente; o CALCULATE é necessário para a transição de contexto. O preço disso é que a faixa é estática: um filtro de ano não reclassifica ninguém.$q$),
  ($q$pbi-context-m4-e3$q$, $q$A coluna classifica cada cliente: Ana 90 (Prata), Bruno 200 (Ouro), Carla 30 (Prata), Davi em branco (Prata, porque BLANK >= 100 é falso). A barra Prata soma as vendas de Ana e Carla: 90 + 30 = 120. Davi está na faixa, mas não soma nada.$q$),
  ($q$pbi-context-m4-e4$q$, $q$Chamar uma medida dentro de um iterador põe um CALCULATE implícito em cada linha: filtro por todas as colunas da linha, depois soma. Isso custa caro numa fato grande e erra quando há linhas duplicadas. Para cálculos linha a linha, use as colunas direto no iterador.$q$),
  ($q$pbi-context-m4-e5$q$, $q$A medida itera a DIMENSÃO, que tem todos os clientes, inclusive Davi. Para ele, [Vendas] é BLANK: 1 inativo. Se iterasse VALUES ( fVendas[ID_Cliente] ), só veria quem comprou e nunca encontraria um inativo.$q$),
  ($q$pbi-context-m4-e6$q$, $q$O requisito põe todos os cadastrados no denominador: 320 / 4 = 80. AVERAGEX ignora os resultados em branco (Davi) e daria 320 / 3 = 106,67, igual ao AVERAGEX sobre os clientes da fato. AVERAGE da fato é a média por pedido (53,33).$q$),
  ($q$pbi-context-m5-e1$q$, $q$FILTER percorre dAluno e, com a transição de contexto da medida, calcula a receita de cada aluno: Lia 300, Rui 600, Téo 240, Ivo 600, Bia em branco. Passam Lia (300 é >= 300), Rui e Ivo: 3.$q$),
  ($q$pbi-context-m5-e2$q$, $q$A linha Mensal deixa visíveis só Lia, Téo e Bia. FILTER percorre esses três: 300, 240 e em branco. Só Lia passa.$q$),
  ($q$pbi-context-m5-e3$q$, $q$Na linha Mensal, MAXX percorre Lia, Téo e Bia: o maior é 300 (Lia). O denominador [Receita] também está filtrado para Mensal: 300 + 240 = 540. 300 / 540 = 55,56%. O maior aluno sozinho responde por mais da metade do plano.$q$),
  ($q$pbi-context-m5-e4$q$, $q$A coluna conta, para cada aluno, as linhas relacionadas: Lia 3, Rui 1, Téo 2, Ivo 1, Bia em branco. O FILTER deixa só quem tem pagamento (4 alunos) e a média é 7 / 4 = 1,75. Aqui FILTER usa uma coluna, sem transição de contexto: o valor já está guardado na linha.$q$),
  ($q$pbi-context-m5-e5$q$, $q$A VAR guarda a tabela dos alunos com receita: Lia, Rui, Téo e Ivo. SUMX sobre ela soma 300 + 600 + 240 + 600 = 1740 (cada linha com transição de contexto), e COUNTROWS dá 4. 1740 / 4 = 435. A mesma VAR é reaproveitada nas duas partes, sem repetir o FILTER.$q$),
  ($q$pbi-context-m5-e6$q$, $q$Numa coluna da fato, a transição de contexto cria um filtro com os valores de todas as colunas da linha. Como Pagamento é único, o denominador enxerga só a própria linha: 100%. ALLEXCEPT remove os filtros das outras colunas e mantém só o do aluno. Para o pagamento 1, de Lia, o certo é 100 / 300 = 33,33%.$q$),
  ($q$pbi-time-m1-e1$q$, $q$As funções de tempo deslocam e acumulam datas; se faltar algum dia (ou o ano estiver incompleto), os resultados ficam errados.$q$),
  ($q$pbi-time-m1-e2$q$, $q$CALENDAR gera um dia por linha, com os limites incluídos. 2024 é bissexto: 366 dias.$q$),
  ($q$pbi-time-m1-e3$q$, $q$CALENDARAUTO cobre os anos completos entre a menor e a maior data do modelo: 01/01/2025 a 31/12/2026. 365 + 365 = 730.$q$),
  ($q$pbi-time-m1-e4$q$, $q$Texto é ordenado em ordem alfabética. "Classificar por coluna" diz ao Power BI para ordenar NomeMes pelos valores de NumMes (1 a 12).$q$),
  ($q$pbi-time-m1-e5$q$, $q$São dois anos fiscais completos: jul/2023 a jun/2024 inclui 29/02/2024 (366 dias) e jul/2024 a jun/2025 tem 365. Total: 731.$q$),
  ($q$pbi-time-m1-e6$q$, $q$dCalendario[Data] guarda cada dia à meia-noite. 05/03/2025 14:32 não é igual a nenhum valor do calendário, então a venda fica sem dimensão e cai na linha em branco. Separar a data (sem hora) na fato faz as chaves baterem. Marcar a tabela de datas não muda a correspondência das chaves.$q$),
  ($q$pbi-time-m2-e1$q$, $q$Acumulado de 2025 até março: 110 + 150 + 135 = 395.$q$),
  ($q$pbi-time-m2-e2$q$, $q$SAMEPERIODLASTYEAR desloca o período um ano para trás: abril de 2024 = 130.$q$),
  ($q$pbi-time-m2-e3$q$, $q$Acumulado de 2025 até abril: 110 + 150 + 135 + 160 = 555.$q$),
  ($q$pbi-time-m2-e4$q$, $q$O contexto é deslocado para março de 2024 e o YTD é calculado lá: 100 + 120 + 150 = 370.$q$),
  ($q$pbi-time-m2-e5$q$, $q$YTD 2025 até abril = 555; YTD 2024 até abril = 100 + 120 + 150 + 130 = 500. (555 − 500) / 500 = 11%. No acumulado, a queda de março é compensada pelos outros meses.$q$),
  ($q$pbi-time-m2-e6$q$, $q$Os dois lados de uma comparação precisam cobrir o mesmo tipo de período. 555 é jan a abr de 2025; 130 é só abril de 2024. O par correto é YTD contra YTD LY: 555 / 500 − 1 = 11%. Para o mês, seria 160 contra 130.$q$),
  ($q$pbi-time-m3-e1$q$, $q$(150 − 120) / 120 = 0,25, ou seja, 25%.$q$),
  ($q$pbi-time-m3-e2$q$, $q$DATEADD(-1, MONTH) em março de 2025 traz fevereiro de 2025 (150). (135 − 150) / 150 = −10%.$q$),
  ($q$pbi-time-m3-e3$q$, $q$Quando há base, as duas fórmulas são equivalentes. Sem base, o "− 1" fora do DIVIDE transforma o BLANK em −1. Mantenha toda a conta dentro do DIVIDE.$q$),
  ($q$pbi-time-m3-e4$q$, $q$(160 − 130) / 130 = 0,2308, ou seja, 23,08%.$q$),
  ($q$pbi-time-m3-e5$q$, $q$T1 2025 = 110 + 150 + 135 = 395; T1 2024 = 100 + 120 + 150 = 370. (395 − 370) / 370 = 6,76%. Não é a média dos YoY mensais (10%, 25% e −10%).$q$),
  ($q$pbi-time-m3-e6$q$, $q$Variação é (atual − base) / base. A medida faz (120 − 150) / 120 = −25%, o mesmo valor com o sinal trocado. O certo é (150 − 120) / 120 = +25%. Dividir por [Vendas] daria 20%, que mede outra coisa.$q$),
  ($q$pbi-time-m4-e1$q$, $q$Acumulado de janeiro a maio de 2025: 220 + 210 + 230 + 260 + 270 = 1190.$q$),
  ($q$pbi-time-m4-e2$q$, $q$YTD 2025 até maio = 1190. YTD 2024 até maio = 200 + 180 + 240 + 210 + 250 = 1080. (1190 − 1080) / 1080 = 10,19%.$q$),
  ($q$pbi-time-m4-e3$q$, $q$Maio fica no 2º trimestre, que começa em abril: 260 + 270 = 530.$q$),
  ($q$pbi-time-m4-e4$q$, $q$A janela parte do último dia de junho e volta 3 meses: abril, maio e junho de 2025 = 260 + 270 + 240 = 770.$q$),
  ($q$pbi-time-m4-e5$q$, $q$YoY por mês: Jan 10,00%, Fev 16,67%, Mar −4,17%, Abr 23,81%, Mai 8,00%, Jun 4,35%. Acima de 10%: fevereiro e abril. Janeiro fica exatamente em 10% e não conta.$q$),
  ($q$pbi-time-m4-e6$q$, $q$Março soma jan a mar (220 + 210 + 230 = 660); abril soma fev a abr (210 + 230 + 260 = 700). Os meses do meio se repetem, então a diferença é o mês que entra menos o que sai. Abril vendeu 260 e cresceu 30 sobre março.$q$),
  ($q$pbi-time-m5-e1$q$, $q$Quando o contexto é o mês completo, o deslocamento de um ano devolve o mês completo do ano anterior, incluindo o dia 29: 560 + 20 = 580. Não existe 29/02/2025, mas o mês inteiro de fevereiro de 2024 entra.$q$),
  ($q$pbi-time-m5-e2$q$, $q$As linhas mostram 50%, −10% e 10% (média simples de 16,67%). Mas o total recalcula a medida no trimestre: (660 − 600) / 600 = 10%. Percentuais não se somam nem se tiram média: o total compara os totais.$q$),
  ($q$pbi-time-m5-e3$q$, $q$O filtro é o ano de 2025 inteiro, então [Vendas LY] traz 2024 inteiro (2900), enquanto 2025 só tem seis meses (1430): (1430 − 2900) / 2900 = −50,69%. Comparando períodos equivalentes (jan a jun de 2024 = 1410), o crescimento real é +1,42%. Limite o LY à última data com vendas.$q$),
  ($q$pbi-time-m5-e4$q$, $q$dCalendario tem todos os dias, então o denominador é 31: 620 / 31 = 20. Se a pergunta for "por dia de funcionamento", o denominador é DISTINCTCOUNT(fVendas[Data]) = 20 e o resultado é 31. Os dois estão certos; o erro é não deixar claro qual dos dois o cartão mostra.$q$),
  ($q$pbi-time-m5-e5$q$, $q$Sem filtro, o contexto tem todas as datas, e o YTD usa a última delas (31/12/2026): acumula 2026, que está vazio. Filtre o cartão por ano, ou limite o calendário/medida à última data com vendas.$q$),
  ($q$pbi-time-m5-e6$q$, $q$SAMEPERIODLASTYEAR desloca as datas do contexto um ano para trás, mas só devolve datas presentes em dCalendario[Data]. Como 2024 não existe lá, o filtro fica vazio. As vendas de 2024 continuam na fato (o cartão sem filtro as soma), mas não têm data na dimensão. Calendário completo resolve as duas coisas.$q$),
  ($q$pbi-pq-advanced-m1-e1$q$, $q$A lista começa em 01/02/2024 e tem 60 datas. 2024 é bissexto: fevereiro contribui com 29 datas (01 a 29/02). Sobram 31, que cobrem março inteiro (01 a 31/03). Contar fevereiro com 28 dias levaria a 32 datas em março, o que não existe.$q$),
  ($q$pbi-pq-advanced-m1-e2$q$, $q$Inicio = 15/03/2025 e Fim = 10/05/2025. A diferença é de 56 dias (17 até 01/04, mais 30 de abril, mais 9 até 10/05); o + 1 inclui a última data. São 57 linhas: 17 de março, 30 de abril e 10 de maio.$q$),
  ($q$pbi-pq-advanced-m1-e3$q$, $q$A tabela marcada como tabela de datas precisa ser contínua, e a inteligência de tempo trabalha com anos: acumulados e deslocamentos de período precisam encontrar todas as datas do ano. Começar no primeiro dia de vendas deixa janeiro e fevereiro de fora.$q$),
  ($q$pbi-pq-advanced-m1-e4$q$, $q$#date recebe ano, mês e dia, todos números. Com dia 1, cada meta cai no primeiro dia do mês e encontra a data correspondente em dCalendario. O operador & não junta números em M (dá erro), #date sem o dia está incompleto e Date.StartOfMonth precisa de uma data, não de um número.$q$),
  ($q$pbi-pq-advanced-m1-e5$q$, $q$Date.Month devolve só o número do mês, sem o ano. Março de 2024 e março de 2025 viram o mesmo grupo: 50 + 100 + 40 = 190. Para separar os anos, agrupe por Ano e Mes (ou por uma coluna de início do mês).$q$),
  ($q$pbi-pq-advanced-m1-e6$q$, $q$Uma razão calculada na preparação fica congelada no grão em que foi feita: não é possível filtrar por loja nem ver o trimestre sem distorcer a conta. Indicadores que mudam com o contexto do relatório devem ser medidas.$q$),
  ($q$pbi-pq-advanced-m2-e1$q$, $q$A externa completa mantém as linhas das duas tabelas. Os pedidos 1, 2, 4 e 5 encontram cliente (4 linhas). O pedido 3 (C5) entra com o cliente null (1 linha). Davi (C4) entra com o pedido null (1 linha). Total: 6.$q$),
  ($q$pbi-pq-advanced-m2-e2$q$, $q$As junções anti devolvem as linhas SEM par. Com Pedidos como primeira tabela, os clientes estão na segunda; a anti direita devolve os clientes sem pedido: Davi (C4). A anti esquerda devolveria o pedido 3, de um cliente que não existe no cadastro.$q$),
  ($q$pbi-pq-advanced-m2-e3$q$, $q$A externa direita mantém todos os clientes da segunda tabela. Ana (C1) tem 2 pedidos (2 linhas), Bruno 1, Carla 1, e Davi entra uma vez, com o pedido null. Total 5. O pedido 3 (C5) fica de fora, porque C5 não está em Clientes.$q$),
  ($q$pbi-pq-advanced-m2-e4$q$, $q$Recife tem Ana (C1) e Carla (C3). Pedidos de C1: 100 e 30; de C3: 60. Total 190. O pedido 3 (C5) vira Cidade = null e forma um grupo próprio com 80, que precisa ser explicado no relatório.$q$),
  ($q$pbi-pq-advanced-m2-e5$q$, $q$Acrescentar empilha as linhas: 3 + 4 = 7. C1 e C2 aparecem nos dois sistemas. Removendo duplicatas pela chave ficam C1, C2, C3, C4 e C5: 5 linhas, uma por cliente, prontas para o lado "um" do relacionamento.$q$),
  ($q$pbi-pq-advanced-m2-e6$q$, $q$Consultas de preparação (staging) são etapas do caminho, não tabelas do modelo. Sem a carga, elas continuam sendo avaliadas para alimentar dCliente, mas não ocupam memória nem confundem quem monta relatórios. Excluí-las quebraria dCliente, que as referencia.$q$),
  ($q$pbi-pq-advanced-m3-e1$q$, $q$Cada pedido de C1 encontra DUAS linhas em Clientes e vira duas linhas ao expandir. Os pedidos 1 (100) e 4 (30) são contados duas vezes: 320 + 130 = 450. Nenhuma etapa dá erro. A correção é deixar a chave única em Clientes antes de mesclar.$q$),
  ($q$pbi-pq-advanced-m3-e2$q$, $q$Nomes de coluna em M diferenciam maiúsculas e minúsculas. O acréscimo cria duas colunas, Valor e valor. As 4 linhas de março ficam com Valor = null (e as 5 de jan e fev ficam com valor = null). Renomeie a coluna de março antes de acrescentar.$q$),
  ($q$pbi-pq-advanced-m3-e3$q$, $q$A mesclagem padrão compara textos diferenciando maiúsculas e minúsculas: "c2" não encontra "C2". Passam 11 (C1), 13 (C3) e 14 (C1). O 15 (C9) não existe no cadastro. A correção é aplicar Text.Upper (ou Text.Trim e Text.Upper) na chave das duas tabelas antes de mesclar.$q$),
  ($q$pbi-pq-advanced-m3-e4$q$, $q$"Não Agregar" exige no máximo um valor para cada combinação de linha e coluna. Centro × Jan tem 10 e 3. Com Soma, a célula vira 13; se as duas linhas forem duplicatas indevidas, elas devem ser removidas antes.$q$),
  ($q$pbi-pq-advanced-m3-e5$q$, $q$Depois da mesclagem, cada linha é um pedido. Recife tem 3 pedidos (1 e 4 de Ana, 5 de Carla), e Contar Linhas devolve 3, embora sejam 2 clientes. Para clientes, use a operação Contar Linhas Distintas sobre ID_Cliente: List.Count ( List.Distinct ( [ID_Cliente] ) ).$q$),
  ($q$pbi-pq-advanced-m3-e6$q$, $q$As etapas guardam os nomes das colunas no código M. Renomear a coluna nova para o nome que o resto da consulta espera conserta a cadeia inteira com uma linha. Remover Erros remove LINHAS com erro, não resolve uma coluna que não existe; deixar tudo como texto empurra o problema para o modelo.$q$),
  ($q$pbi-pq-advanced-m4-e1$q$, $q$Parâmetros centralizam valores que mudam entre ambientes: uma troca afeta todas as consultas, e o valor pode ser alterado nas configurações do conjunto de dados no serviço, sem abrir o arquivo.$q$),
  ($q$pbi-pq-advanced-m4-e2$q$, $q$Ficam as datas a partir de 01/04/2025, inclusive: 02/04 (70), 30/04 (30) e 10/05 (60) = 160. Com o corte num parâmetro, a mesma consulta pode carregar só um período em desenvolvimento e o histórico inteiro em produção.$q$),
  ($q$pbi-pq-advanced-m4-e3$q$, $q$Navegar até a tabela e transformar no Power Query permite que o motor traduza filtros, colunas e agrupamentos para SQL. Uma consulta nativa digitada costuma ser o ponto final do folding: o que vem depois é processado localmente. "Exibir Consulta Nativa" mostra até onde o folding chega.$q$),
  ($q$pbi-pq-advanced-m4-e4$q$, $q$O SQL Server não consegue fazer um join com uma planilha que ele não enxerga. O motor do Power Query busca os dados e faz o join localmente. Quanto menos linhas chegarem, melhor; muitas vezes o mais simples é não mesclar e relacionar as tabelas no modelo.$q$),
  ($q$pbi-pq-advanced-m4-e5$q$, $q$O pivot cria uma coluna por mês e uma linha por loja. Com List.Sum, as duas linhas de Centro × Jan (10 e 3) viram uma célula com 13. Centro × Mar fica null, porque não há venda. O pivot é útil para exibir; para o modelo, o formato longo continua sendo o preferido.$q$),
  ($q$pbi-pq-advanced-m4-e6$q$, $q$Remover Duplicatas mantém a primeira linha que encontra, e a ordem em que as linhas chegam não é garantida (uma ordenação anterior pode ser ignorada sem Table.Buffer). Agrupar pela data máxima e mesclar de volta escolhe a versão certa de forma explícita, qualquer que seja a ordem.$q$),
  ($q$pbi-pq-advanced-m5-e1$q$, $q$São 2 lojas × 3 meses = 6 pares, mas o unpivot descarta valores null: a meta vazia de L1 em março não vira linha. Ficam 5.$q$),
  ($q$pbi-pq-advanced-m5-e2$q$, $q$Depois do acréscimo há 7 vendas. Agrupando por Loja e Mes: L1 tem janeiro e fevereiro (2 linhas); L2 tem janeiro, fevereiro e março (3 linhas). Total 5. Aqui todas as datas são de 2025, então agrupar pelo número do mês não mistura anos.$q$),
  ($q$pbi-pq-advanced-m5-e3$q$, $q$A chave aqui é composta (Loja + Mes). Na mesclagem, as colunas são pareadas pela ordem em que são selecionadas, e os valores precisam ser iguais e do mesmo tipo: "Jan" (texto) nunca encontra 1 (número). Mesclar só por Loja multiplicaria as linhas (cada mês de vendas com as três metas).$q$),
  ($q$pbi-pq-advanced-m5-e4$q$, $q$Totais: L1 jan 110 (meta 100, bateu), L1 fev 130 (meta 120, bateu), L2 jan 40 (meta 80), L2 fev 70 (meta 90), L2 mar 120 (meta 95, bateu). São 3 linhas.$q$),
  ($q$pbi-pq-advanced-m5-e5$q$, $q$Vendas da L2: 40 + 70 + 100 + 20 = 230. Metas da L2: 80 + 90 + 95 = 265. 230 / 265 = 86,79%. Note que a média dos atingimentos mensais (50%, 77,78% e 126,32%) daria outro número: o atingimento do período divide os totais.$q$),
  ($q$pbi-pq-advanced-m5-e6$q$, $q$A tabela mesclada perde o detalhe diário e de produto: os novos filtros não teriam onde agir. Duas fatos com grãos diferentes, ligadas por dimensões compartilhadas, deixam cada uma no seu nível e as medidas fazem a comparação. Repetir a meta em cada venda faria a soma da meta explodir.$q$),
  ($q$pbi-visuals-m1-e1$q$, $q$Séries temporais contínuas são lidas como tendência; a linha mostra direção, picos e sazonalidade.$q$),
  ($q$pbi-visuals-m1-e2$q$, $q$Barras alinhadas na mesma base facilitam comparar comprimentos e ler rankings; nomes longos cabem melhor na horizontal.$q$),
  ($q$pbi-visuals-m1-e3$q$, $q$A cascata parte de um valor inicial, mostra cada contribuição positiva ou negativa como um degrau e chega ao valor final: é o visual de "ponte" entre dois totais.$q$),
  ($q$pbi-visuals-m1-e4$q$, $q$Com duas dimensões e 96 células, a matriz mantém os valores legíveis, e a escala de cor faz os pontos fracos saltarem aos olhos.$q$),
  ($q$pbi-visuals-m1-e5$q$, $q$A pergunta é sobre composição ao longo do tempo. As colunas 100% normalizam cada mês, então a oscilação do total não esconde a mudança de participação. As colunas absolutas misturam as duas coisas.$q$),
  ($q$pbi-visuals-m1-e6$q$, $q$Linhas ligam pontos em sequência e o leitor lê subida e descida como tendência. Categorias sem ordem natural não têm "entre": Higiene não vem depois de Bebidas. Barras ordenadas do maior para o menor mostram a comparação e o ranking.$q$),
  ($q$pbi-visuals-m2-e1$q$, $q$A sincronização aplica a seleção do segmentador em várias páginas ao mesmo tempo.$q$),
  ($q$pbi-visuals-m2-e2$q$, $q$O clique na barra não afeta o cartão (interação "Nenhum"), mas o segmentador sim: total de 2025 = 420 + 380 + 200 + 80 = 1080.$q$),
  ($q$pbi-visuals-m2-e3$q$, $q$O realce mostra a parte dentro do todo (útil para proporções); o filtro redesenha o visual só com os dados selecionados.$q$),
  ($q$pbi-visuals-m2-e4$q$, $q$Os três níveis de filtro se acumulam: 2025 E Loja E Sul. Linhas que passam: 200 e 120 = 320.$q$),
  ($q$pbi-visuals-m2-e5$q$, $q$Ctrl + clique seleciona as duas barras; o cartão é filtrado para Sul ou Leste, e o segmentador mantém 2025: 380 + 200 = 580.$q$),
  ($q$pbi-visuals-m2-e6$q$, $q$As barras batem com a soma de 2024 e 2025 (Norte 300 + 420 + 80, Sul 500 + 380, Leste 200), e o cartão bate com 2025 (1.080). Só o gráfico ignora o ano: é a interação do segmentador com ele que está em "Nenhum". Realçar vale para cliques entre visuais, não para segmentadores.$q$),
  ($q$pbi-visuals-m3-e1$q$, $q$Atingimentos: A 95%, B 80%, C 109%, D 86%, E 88%, F 100%. Abaixo de 90%: B, D e E.$q$),
  ($q$pbi-visuals-m3-e2$q$, $q$Leitores de tela usam o texto alternativo e a ordem de tabulação; contraste e marcadores além da cor ajudam pessoas com baixa visão ou daltonismo.$q$),
  ($q$pbi-visuals-m3-e3$q$, $q$Crescimentos: A 15%, B 2,5%, C −4%, D 8,33%, E 10%, F 0%. Amarelo (de 0% até menos de 10%): B, D e F. E fica verde porque a regra é ≥ 10%.$q$),
  ($q$pbi-visuals-m3-e4$q$, $q$Com "Valor do campo", a cor vem de uma medida DAX: toda a lógica fica num só lugar, responde aos filtros e pode ser reutilizada em vários visuais.$q$),
  ($q$pbi-visuals-m3-e5$q$, $q$O gradiente vai do mínimo ao máximo; um outlier comprime todo o resto numa faixa só. Medir algo comparável (% da meta) ou definir limites/regras devolve o contraste útil, sem esconder dados.$q$),
  ($q$pbi-visuals-m3-e6$q$, $q$A regra compara o valor guardado, não o formatado. Todos os atingimentos ficam entre 0,8 e 1,1, todos menores que 90, então as 6 lojas ficam vermelhas. A regra certa é "menor que 0,9": só B (0,80), D (0,86) e E (0,88).$q$),
  ($q$pbi-visuals-m4-e1$q$, $q$Barras na mesma base deixam comparar vendas e meta por comprimento, e a ordenação põe as lojas abaixo da meta juntas. Sete medidores ocupam a página toda e dificultam comparar uma loja com outra.$q$),
  ($q$pbi-visuals-m4-e2$q$, $q$As 3 maiores são C (780), E (610) e A (520). O filtro Superior N vale para o visual inteiro, e o total soma só as lojas que ficaram: 1910.$q$),
  ($q$pbi-visuals-m4-e3$q$, $q$O drill through leva o filtro Loja = D e, com "Manter todos os filtros", também o segmentador Ano = 2025 da página de origem: 460. Desativando a opção, só a loja seria filtrada e o cartão mostraria 760.$q$),
  ($q$pbi-visuals-m4-e4$q$, $q$Pequenos múltiplos repetem o gráfico para cada categoria com a mesma escala, o que permite comparar formas e níveis sem sobreposição.$q$),
  ($q$pbi-visuals-m4-e5$q$, $q$O Superior N é calculado depois dos outros filtros: entre as lojas do Sul (B 310, D 460, F 300, G 150), as 3 maiores são D, B e F = 1070. Não é "as 3 maiores da empresa filtradas pelo Sul".$q$),
  ($q$pbi-visuals-m4-e6$q$, $q$O drill through leva o valor do campo configurado (Loja). Os demais filtros da origem, como o segmentador de Ano, só são levados com "Manter todos os filtros" ligado (ou com Ano também como campo de drill). Por isso o detalhe mostra 760, e não 460.$q$),
  ($q$pbi-visuals-m5-e1$q$, $q$O que se vê é o comprimento acima de 940: A tem 20 e B tem 60, então B parece 3 vezes maior. A diferença real é de pouco mais de 4%. Em colunas e barras, o eixo começa em zero.$q$),
  ($q$pbi-visuals-m5-e2$q$, $q$Colunas numéricas viram "Soma de" por padrão: 2024 + 2024 + 2025 + 2025 + 2025 = 10123. Defina Resumir por como "Não resumir" (ou use o Ano da dCalendario) para o ano agrupar em vez de somar.$q$),
  ($q$pbi-visuals-m5-e3$q$, $q$A coluna é somada por padrão: três vendas de A a 50 viram 150, um "preço" que não existe. Preço é atributo do produto (dProduto) ou deve ser mostrado com média ou mínimo, nunca com soma.$q$),
  ($q$pbi-visuals-m5-e4$q$, $q$Segmentador sem seleção não filtra nada: é o mesmo que "tudo". O cartão mostra 2025 de todas as regiões: 420 + 380 + 200 = 1000. Quem espera ver zero se engana.$q$),
  ($q$pbi-visuals-m5-e5$q$, $q$Com dois eixos Y, quem escolhe as escalas decide onde as séries se cruzam. Esse "cruzamento" é um artefato visual. Use eixo secundário com escala honesta (de preferência começando em zero) ou dois gráficos alinhados.$q$),
  ($q$pbi-visuals-m5-e6$q$, $q$Num eixo categórico, o Power BI esconde os itens em que a medida é BLANK. Março desaparece e a linha liga fevereiro a abril, escondendo a interrupção. Com a medida devolvendo 0 nesses meses (por exemplo, [Vendas] + 0 restrito ao período com dados), março aparece no zero e a história fica honesta.$q$),
  ($q$pbi-unexpected-m1-e1$q$, $q$No Total, a medida é avaliada de novo sem o filtro de Loja: Vendas = 1200 + 600 + 1000 = 2800 e Pedidos = 10 + 2 + 8 = 20, logo 2800 / 20 = 140. A soma das linhas (545) e a média simples das lojas (181,67) não são o que a medida calcula: o ticket do total é ponderado pelos pedidos.$q$),
  ($q$pbi-unexpected-m1-e2$q$, $q$Margem % é uma razão. No Total, numerador e denominador são recalculados para todas as categorias juntas, o que dá a margem ponderada pela receita. A soma das margens (87%) não tem significado de negócio; forçar esse número com SUMX produziria um indicador errado.$q$),
  ($q$pbi-unexpected-m1-e3$q$, $q$No Total não há filtro de Vendedor: [Vendas] = 1500 e [Meta] = 1450. Como 1500 > 1450, o IF devolve 1500 - 1450 = 50. A empresa vai pagar bônus de 200 (100 + 0 + 100), mas o telão mostra 50 porque o déficit de Bia compensou o excedente dos outros no nível agregado.$q$),
  ($q$pbi-unexpected-m1-e4$q$, $q$SUMX sobre VALUES(dVendedor[Vendedor]) avalia [Excedente] uma vez por vendedor (a transição de contexto filtra cada um) e soma os resultados: 100 + 0 + 100 = 200 no Total, e o próprio valor em cada linha. ALL devolveria 50 em todas as linhas; HASONEVALUE apenas esconde o total; a diferença simples daria 50 no Total e -150 para Bia.$q$),
  ($q$pbi-unexpected-m1-e5$q$, $q$O cartão conta clientes distintos no trimestre inteiro: Ana, Beto, Caio, Duda, Edu e Fabi = 6. As colunas somam 9 porque Ana, Beto e Caio compraram em dois meses e são contados uma vez em cada mês. Contagem distinta não é aditiva entre períodos.$q$),
  ($q$pbi-unexpected-m1-e6$q$, $q$No Total, o contexto é o ano de 2025 inteiro. TOTALYTD acumula do início do ano até a última data do contexto (31/12/2025), o que inclui todas as vendas do ano: 100 + 150 + 150 = 400. Somar uma coluna acumulada conta janeiro três vezes e fevereiro duas.$q$),
  ($q$pbi-unexpected-m2-e1$q$, $q$Toda linha da fato sem par na dimensão vai para o membro em branco que o Power BI cria: P9 não existe em dProduto (40) e o pedido 4 não tem produto (25). 40 + 25 = 65. Chave nula e chave órfã acabam no mesmo grupo.$q$),
  ($q$pbi-unexpected-m2-e2$q$, $q$A calendário tem um limite fixo. Datas da fato fora desse intervalo não têm par e vão para o membro em branco. A correção é gerar a calendário dinamicamente (início do ano da menor data até o fim do ano da maior data), mantendo-a contínua e em anos completos.$q$),
  ($q$pbi-unexpected-m2-e3$q$, $q$O relacionamento compara o valor completo: 01/03 14:30 não é igual a 01/03 00:00. Só as vendas registradas exatamente à meia-noite encontram par (50 e 30); 70 + 20 = 90 caem em branco. A correção é criar na fato uma coluna só de data no Power Query e relacionar por ela.$q$),
  ($q$pbi-unexpected-m2-e4$q$, $q$Um visual esconde as linhas em que todas as medidas são BLANK. Com + 0, a medida nunca é BLANK, então as 5 lojas aparecem (duas com 0). É por isso que "trocar branco por zero" pode inflar tabelas e listas de forma inesperada.$q$),
  ($q$pbi-unexpected-m2-e5$q$, $q$Como texto, "12" é diferente de "012": a venda de 70 do sistema B não encontra a loja e vai para "(Em branco)", junto com "7". Porto mostra só 50, quando o valor real é 120. A correção é padronizar a chave antes do acréscimo (por exemplo, Text.PadStart para 3 dígitos).$q$),
  ($q$pbi-unexpected-m2-e6$q$, $q$Esconder a linha faz o total da tabela deixar de bater com o total da empresa e esconde um problema de dados. O certo é dar nome ao problema (membro "Não identificado"), monitorar e corrigir a origem.$q$),
  ($q$pbi-unexpected-m3-e1$q$, $q$tPreco tem duas linhas para P1 (histórico de preços). A mesclagem com expansão gera uma linha para cada par encontrado: os pedidos 1 e 3 viram duas linhas cada. Qtd = 10×2 + 5 + 3×2 = 31, contra 18 reais. Antes de mesclar, garanta que a tabela da direita tem uma linha por chave (ou filtre o preço vigente).$q$),
  ($q$pbi-unexpected-m3-e2$q$, $q$O filtro de dProduto chega a fVendas, mas não volta de fVendas para dCliente (filtro único, da dimensão para a fato). COUNTROWS(dCliente) só vê o filtro de Segmento: Varejo tem C1, C2 e C4 = 3, embora só C1 tenha comprado bebidas.$q$),
  ($q$pbi-unexpected-m3-e3$q$, $q$A pergunta é "clientes que compraram", e a fato é filtrada tanto por dProduto quanto por dCliente. Contar os IDs distintos na fato responde sem alterar o modelo. Tornar o relacionamento bidirecional mudaria o comportamento dos outros 12 relatórios e pode criar ambiguidade; ALL(dProduto) removeria justamente o filtro que importa.$q$),
  ($q$pbi-unexpected-m3-e4$q$, $q$O filtro sobre DataEntrega só descarta pedidos não entregues; o eixo de março continua filtrando pelo relacionamento ativo (DataPedido). Em março por pedido: 50 + 80 + 40, menos o pedido 4 sem entrega = 130. Por mês de entrega, o certo seria 100 + 50 = 150, com CALCULATE([Vendas], USERELATIONSHIP(fVendas[DataEntrega], dCalendario[Data])).$q$),
  ($q$pbi-unexpected-m3-e5$q$, $q$Uma medida de uma tabela que não é alcançada pelo filtro mostra o total em todas as linhas. A meta tem grão de categoria: ela pode ser comparada por uma dimensão comum (dCategoria filtrando dProduto e fMetas), mas não por produto, que é um nível que a meta não tem.$q$),
  ($q$pbi-unexpected-m3-e6$q$, $q$Cada linha do visual filtra as vendas cujo código pertence àquele nome: os pedidos 1 e 2 aparecem em Verão e em Verão Extra. O Total, sem filtro de promoção, soma cada venda uma vez: 100 + 50 + 70 = 220. Linhas que somam mais que o total são o sintoma de chave duplicada na dimensão.$q$),
  ($q$pbi-unexpected-m4-e1$q$, $q$AVERAGEX sobre as lojas avalia o ticket de cada loja (transição de contexto) e tira a média simples dos resultados, que é exatamente a definição do negócio. Nas linhas, a lista tem uma loja só e o valor não muda. AVERAGE de Valor é a média por linha da fato; SUMX somaria os tickets.$q$),
  ($q$pbi-unexpected-m4-e2$q$, $q$Preço médio por unidade é o valor total gasto dividido pelo total de unidades: SUMX calcula Qtd × Preço linha a linha, e o resultado é dividido pela soma das quantidades. As outras opções são médias simples (por linha, por categoria ou por produto) que ignoram as quantidades.$q$),
  ($q$pbi-unexpected-m4-e3$q$, $q$A dimensão precisa ter uma linha por chave. Ficando com o registro mais recente de cada cliente, o relacionamento volta a ser 1:*, cada venda pertence a uma cidade só e os totais voltam a bater. Mudar a direção ou disfarçar na medida mantém a causa.$q$),
  ($q$pbi-unexpected-m4-e4$q$, $q$Trocar BLANK por 0 sem condição (opções com + 0 ou ISBLANK) preenche todas as combinações, inclusive meses futuros e meses anteriores à inauguração. A medida condicional devolve 0 apenas dentro do intervalo válido e BLANK fora dele, e o visual continua escondendo o que não faz sentido.$q$),
  ($q$pbi-unexpected-m4-e5$q$, $q$CALENDARAUTO varre todas as colunas de data do modelo, inclusive datas de nascimento. Basear a calendário só nas datas da fato e expandir até o início e o fim dos anos mantém a tabela contínua e completa. VALUES(fVendas[Data]) cria buracos nos dias sem venda; MIN/MAX puros cortam o ano no meio, o que atrapalha medidas de ano.$q$),
  ($q$pbi-unexpected-m4-e6$q$, $q$O bônus existe no grão vendedor × mês, então o iterador precisa percorrer exatamente esse grão. Iterar só vendedores calcularia o excesso anual (compensando meses bons e ruins). Iterar fVendas faz a transição de contexto em 30 milhões de linhas e avalia o bônus de cada venda, não de cada mês: lento e errado.$q$),
  ($q$pbi-unexpected-m5-e1$q$, $q$ALL(dLoja) remove todos os filtros de dLoja, inclusive o do segmentador de Região. O denominador é a empresa inteira (1000), não o Sul (400). L1 = 300 / 1000 = 30%. Por isso as linhas do Sul somam 40%, a participação do Sul na empresa.$q$),
  ($q$pbi-unexpected-m5-e2$q$, $q$ALLSELECTED remove o filtro que vem das linhas do visual, mas mantém o que foi selecionado nos segmentadores. ALL(dLoja[Loja]) parece funcionar só com o segmentador de Região: ele também apagaria a seleção do segmentador de Loja, e as linhas deixariam de somar 100%.$q$),
  ($q$pbi-unexpected-m5-e3$q$, $q$O cartão compara 13 dias com o mês inteiro do ano anterior: 13640 / 31000 - 1 = -56%. A comparação justa usa os mesmos 13 dias: 13640 / 12400 - 1 = 0,10, ou seja, +10%. Medidas de período anterior precisam ser limitadas à última data com dados quando o período atual está incompleto.$q$),
  ($q$pbi-unexpected-m5-e4$q$, $q$Mesma medida e valores diferentes significam contextos de filtro diferentes. Os suspeitos usuais são um filtro de página ou de visual (às vezes oculto), um segmentador não sincronizado ou uma interação configurada de forma diferente.$q$),
  ($q$pbi-unexpected-m5-e5$q$, $q$AVERAGEX percorre os 7 dias, mas ignora os resultados BLANK (quarta e domingo sem vendas). A média é 3500 / 5 = 700, e não 3500 / 7 = 500. Se o negócio quer média por dia de calendário, use [Vendas] + 0 dentro do AVERAGEX ou DIVIDE([Vendas], COUNTROWS(dCalendario)).$q$),
  ($q$pbi-unexpected-m5-e6$q$, $q$Filtros de visual valem para o visual inteiro, inclusive para o Total. O cartão não tem esse filtro e mostra a empresa toda. Se a leitura pedir "Top 3 versus total", a tabela precisa de uma medida de % sobre o total geral ou de uma linha "Outros".$q$),
  ($q$pbi-unexpected-m6-e1$q$, $q$No DAX, BLANK() = 0 é verdadeiro: na comparação com =, o vazio é tratado como zero. Os pedidos 1 e 4 (0) e 3 e 5 (vazios) passam no filtro: 4 pedidos. Se vazio significa "desconto não informado", use o operador estrito == 0, que separa BLANK de zero, e trate os vazios à parte.$q$),
  ($q$pbi-unexpected-m6-e2$q$, $q$CALENDARAUTO considera todas as colunas de data do modelo (exceto colunas e tabelas calculadas) e arredonda para anos completos: de 01/01/1948 a 31/12/2025. São 2025 - 1948 + 1 = 78 anos, quando o negócio só precisa de 3.$q$),
  ($q$pbi-unexpected-m6-e3$q$, $q$O filtro booleano do CALCULATE substitui o filtro existente na mesma coluna. Na linha Norte, o filtro Regiao = "Norte" é trocado por Regiao = "Sul", e a medida mostra 400. Para respeitar a linha (e mostrar vazio no Norte), use KEEPFILTERS(dLoja[Regiao] = "Sul").$q$),
  ($q$pbi-unexpected-m6-e4$q$, $q$Colunas numéricas viram medidas implícitas com resumo padrão Soma: 2025 × 3 linhas = 6075. Códigos, anos e IDs numéricos devem ter o resumo configurado como "Não resumir"; para mostrar o ano selecionado num cartão, use uma medida como SELECTEDVALUE(dCalendario[Ano]).$q$),
  ($q$pbi-unexpected-m6-e5$q$, $q$Funções de inteligência de tempo trabalham sobre o filtro da calendário. Com o segmentador na coluna da fato, dCalendario não está filtrada e o filtro de 2025 continua sobre fVendas. A interseção do período deslocado com 2025 é vazia. Segmentadores de data devem vir de dCalendario.$q$),
  ($q$pbi-unexpected-m6-e6$q$, $q$A formatação arredonda cada célula de forma independente. Os valores continuam exatos no modelo: 3 × 33,33% = 100%. Ao comunicar percentuais, escolha casas decimais que não criem diferenças visíveis ou explique o arredondamento.$q$),
  ($q$pbi-unexpected-m7-e1$q$, $q$A calendário termina em 31/12/2025; o pedido 7, de 02/01/2026, não encontra data e cai em branco: 30. O ano de 2025 mostra 400.$q$),
  ($q$pbi-unexpected-m7-e2$q$, $q$Com Ano = 2025, ficam os pedidos 1 a 6 (400). ALL(dProduto) remove o filtro de categoria, então o denominador inclui também o pedido 5, de P4, que está em "(Em branco)": 400. Lanches = 60 + 50 + 70 = 180. 180 / 400 = 45%. A linha em branco também ocupa parte do total.$q$),
  ($q$pbi-unexpected-m7-e3$q$, $q$No Total, vendas de 2025 = 400 e pedidos distintos = 6: 400 / 6 = 66,67. Coincide com a loja Lume (200 / 3), mas não é a média das lojas (67,22) nem a soma (201,67).$q$),
  ($q$pbi-unexpected-m7-e4$q$, $q$São duas chaves sem correspondência, com causas diferentes: o intervalo fixo da calendário e o cadastro incompleto de produtos. Esconder ou excluir as linhas apaga R$ 70 de vendas reais; mudar a direção do filtro não cria as chaves que faltam.$q$),
  ($q$pbi-unexpected-m7-e5$q$, $q$Janeiro/2026 = 30; janeiro/2025 inteiro = 100 + 60 = 160. (30 - 160) / 160 = -0,8125 = -81,25%. O cálculo está certo, mas compara 2 dias de 2026 com o mês inteiro de 2025.$q$),
  ($q$pbi-unexpected-m7-e6$q$, $q$A medida calcula corretamente o que foi pedido, mas o período atual está incompleto. Uma leitura honesta compara intervalos equivalentes (mesmos dias do ano anterior) e deixa claro no painel até que data os dados vão.$q$)
on conflict (exercise_id) do update set body = excluded.body;

insert into private.exercise_explanations (exercise_id, body) values
  ($q$pbi-requirements-m1-e1$q$, $q$"Por cliente atendido" define o denominador: clientes distintos que compraram no contexto (vendedor e mês). COUNTROWS(fVendas) e AVERAGE dão média por item; COUNTROWS(dCliente) usaria todos os clientes cadastrados, inclusive os que não foram atendidos.$q$),
  ($q$pbi-requirements-m1-e2$q$, $q$A base (denominador) são os 5 clientes do T1. Desses, Beto e Duda compraram no T2. 2 / 5 = 40%. Fabi e Gil são novos no T2 e não entram em nenhuma das duas partes.$q$),
  ($q$pbi-requirements-m1-e3$q$, $q$Pedidos entregues: 1, 3 e 5. Receita líquida = (500 - 50) + (200 - 20) + (100 - 0) = 450 + 180 + 100 = 730. A definição tem duas regras (status e desconto), e as duas mudam o número.$q$),
  ($q$pbi-requirements-m1-e4$q$, $q$O CALCULATE restringe o contexto aos pedidos entregues e o SUMX subtrai o desconto linha a linha. A opção com <> "Cancelado" mantém os devolvidos; a última subtrai os descontos de todos os pedidos, inclusive dos que não foram entregues.$q$),
  ($q$pbi-requirements-m1-e5$q$, $q$Lucro total = 4000 - 2300 = 1700; receita total = 4000. 1700 / 4000 = 42,5%. A média simples das margens (43,33%) dá a Doces, que é pequena, o mesmo peso de Bebidas.$q$),
  ($q$pbi-requirements-m1-e6$q$, $q$DATESINPERIOD cria uma janela de 90 dias que termina no MAX da data do contexto, e DISTINCTCOUNT conta quem aparece na fato nessa janela. Num visual mensal, cada mês olha para os 90 dias que terminam no último dia dele, e não só para o próprio mês.$q$),
  ($q$pbi-requirements-m2-e1$q$, $q$Participação de Lume = 300.000 / 450.000 = 2/3. Meta = 90.000 × 2/3 = 60.000. A meta nasce no grão região × mês; descer para loja exige uma regra de rateio definida pelo negócio, não uma divisão igual.$q$),
  ($q$pbi-requirements-m2-e2$q$, $q$O frete é um atributo do pedido, não do item. Cada pedido conta uma vez: 20 + 15 + 10 = 45. SUM(fItens[Frete]) daria 95, porque repete o frete do pedido 1 três vezes e o do pedido 3 duas.$q$),
  ($q$pbi-requirements-m2-e3$q$, $q$Cada fato deve guardar medidas do seu próprio grão. Uma fPedidos com uma linha por pedido resolve de vez; o SUMX sobre pedidos distintos com MAX pega o frete uma vez por pedido e funciona em qualquer filtro. Média por item não é custo total.$q$),
  ($q$pbi-requirements-m2-e4$q$, $q$Pelo mês de criação, janeiro tem 40 pedidos e 3 + 2 = 5 cancelados (inclusive os cancelados em fevereiro). 5 / 40 = 12,5%. No modelo, isso significa usar a data de criação (relacionamento ativo) mesmo para contar cancelamentos, e o número de janeiro pode mudar depois que o mês fecha.$q$),
  ($q$pbi-requirements-m2-e5$q$, $q$Em jan/2024, todos os clientes antigos parecem novos porque não há compras anteriores no sistema. É um efeito do início dos dados, não do negócio. Ou se traz o histórico, ou se mostra o KPI só quando ele é confiável, com a limitação registrada.$q$),
  ($q$pbi-requirements-m2-e6$q$, $q$No cartão, Vendas = 2500 (com a loja Nova) e Meta = 2000 (sem meta para Nova): 125%. Comparando só lojas com meta, o atingimento é 2000 / 2000 = 100%. O requisito precisa dizer o que fazer com lojas sem meta: excluí-las do numerador ou cadastrar uma meta.$q$),
  ($q$pbi-requirements-m3-e1$q$, $q$A janela de 90 dias até 30/09/2026 começa no início de julho. Compraram nela: A (10/09), C (20/08) e E (28/09) = 3. A medida atual mostra 4 (A, B, D, E), porque o campo do CRM está desatualizado: B e D não compram há meses e C voltou a comprar.$q$),
  ($q$pbi-requirements-m3-e2$q$, $q$A base de churn é quem podia ser perdido: os ativos no início do período. A base no fim já perdeu os clientes que saíram e ganhou os novos, o que muda a taxa conforme o volume de aquisição.$q$),
  ($q$pbi-requirements-m3-e3$q$, $q$O numerador acumula o ano (620), mas o denominador é só a meta de junho (100): 620%. A comparação precisa estar no mesmo período: vendas YTD ÷ meta YTD = 620 / 600 = 103,33%. A medida certa usa algo como TOTALYTD([Meta], dCalendario[Data]) no denominador.$q$),
  ($q$pbi-requirements-m3-e4$q$, $q$Promotores (9 ou 10): 5 de 10 = 50%. Detratores (0 a 6): notas 6, 3 e 5 = 30%. NPS = 50 - 30 = 20. A média das notas (7,6) é outro indicador, com outra escala: o painel estava respondendo a outra pergunta.$q$),
  ($q$pbi-requirements-m3-e5$q$, $q$O grão da fato é o item. COUNTROWS conta itens, então a medida calcula "valor médio por item". O requisito pede por pedido: o denominador é o número de pedidos distintos.$q$),
  ($q$pbi-requirements-m3-e6$q$, $q$A medida inverte a ordem e a base: (1000 - 1200) / 1200 = -16,67%. A definição de crescimento é (atual - anterior) / anterior = (1200 - 1000) / 1000 = +20%.$q$),
  ($q$pbi-requirements-m4-e1$q$, $q$Cada público tem uma pergunta e uma frequência diferentes. Separar as páginas por decisão (rumo, ação do dia, investigação) mantém cada página enxuta, e o drill through liga o resumo ao detalhe sem poluir a visão executiva.$q$),
  ($q$pbi-requirements-m4-e2$q$, $q$A meta não existe por dia, mas a pergunta "estou no ritmo?" pode ser respondida comparando o acumulado do mês com a meta proporcional ao tempo decorrido. Mostrar a meta inteira no dia 1, ou repeti-la em todos os dias, distorce a leitura.$q$),
  ($q$pbi-requirements-m4-e3$q$, $q$Meta proporcional = 31.000 × 13 / 31 = 13.000. Atingimento = 11.700 / 13.000 = 90%. Contra a meta cheia, o cartão mostraria 37,74%, um número que parece péssimo só porque o mês não acabou.$q$),
  ($q$pbi-requirements-m4-e4$q$, $q$Colunas calculadas são avaliadas na atualização do modelo e não enxergam segmentadores. Se a faixa depende do ano escolhido, ela precisa ser calculada por uma medida, no contexto de filtro do visual.$q$),
  ($q$pbi-requirements-m4-e5$q$, $q$Por pedido: (2 + 10 + 6) / 3 = 6 dias. AVERAGE(fItens[DiasEntrega]) daria (4×2 + 10 + 6) / 6 = 4, porque o pedido com 4 itens pesa 4 vezes. A medida certa itera os pedidos: AVERAGEX(VALUES(fItens[Pedido]), CALCULATE(MAX(fItens[DiasEntrega]))).$q$),
  ($q$pbi-requirements-m4-e6$q$, $q$Requisito não é só a lista pedida: é o uso. Priorizar com o próprio diretor, a partir das decisões, mantém a página legível e não perde nenhum indicador, que continua disponível nas páginas de detalhe.$q$),
  ($q$pbi-requirements-m5-e1$q$, $q$Diferenças por região: Sul +150, Norte -180, Leste -70. O total de -100 esconde que as regiões abaixo da meta somam -250, e que o Norte sozinho responde por 72% disso (atingimento de 80%).$q$),
  ($q$pbi-requirements-m5-e2$q$, $q$Vendas = pedidos × ticket. Agosto: 1.000 × 50 = 50.000. Setembro: 800 × 55 = 44.000. 44.000 / 50.000 - 1 = -12%. O aumento de 10% no ticket não compensou a queda de 20% no volume (0,8 × 1,1 = 0,88).$q$),
  ($q$pbi-requirements-m5-e3$q$, $q$Taxas com denominadores minúsculos oscilam muito: uma venda a mais ou a menos muda a taxa da Nova em 25 pontos. Um KPI comparativo precisa de base mínima e de contexto de volume para não premiar o acaso.$q$),
  ($q$pbi-requirements-m5-e4$q$, $q$Falta 12 - 8,1 = 3,9 mi em 3 meses: 1,3 mi por mês. A média até agora é 0,9 mi por mês; o painel deve mostrar que o ritmo precisa subir 44%, e não só que o atingimento está em 67,5%.$q$),
  ($q$pbi-requirements-m5-e5$q$, $q$Vendas = pedidos × ticket: 1,25 × 0,92 = 1,15, exatamente os +15% observados. Um KPI isolado em vermelho não conta a história; o painel deve mostrar os componentes juntos para evitar decisões erradas.$q$),
  ($q$pbi-requirements-m5-e6$q$, $q$Período 2: (16 + 15) / (50 + 250) = 31 / 300 = 10,33%, contra 35 / 200 = 17,5% no período 1. Loja foi de 30% para 32% e Site de 5% para 6%, mas o mix mudou: o Site, que converte menos, passou a ter a maior parte das visitas.$q$),
  ($q$pbi-requirements-m6-e1$q$, $q$De 4% para 5% são +1 ponto percentual (p.p.), mas a variação relativa é 5 / 4 - 1 = +25%. Em KPIs que já são percentuais, deixe explícito se a variação é em p.p. ou relativa.$q$),
  ($q$pbi-requirements-m6-e2$q$, $q$690.000 / 23 = 30.000 por dia útil. Por dia corrido seriam 22.258,06. "Média diária" é ambígua: o requisito precisa dizer qual calendário usar, e o modelo precisa de uma coluna de dia útil na dCalendario.$q$),
  ($q$pbi-requirements-m6-e3$q$, $q$11 está acima de 8, então a regra copiada pinta de verde. A polaridade do KPI (maior é melhor ou menor é melhor) faz parte da definição e precisa ser registrada e aplicada na formatação.$q$),
  ($q$pbi-requirements-m6-e4$q$, $q$Variações percentuais se multiplicam: 1,10 × 0,90 = 0,99, ou seja, -1% em relação a julho. A queda de 10% incide sobre uma base maior que a do aumento.$q$),
  ($q$pbi-requirements-m6-e5$q$, $q$Quando o grupo medido muda, a média muda mesmo que ninguém mude de comportamento (viés de sobrevivência). Para avaliar a política, compare o mesmo conjunto de clientes antes e depois.$q$),
  ($q$pbi-requirements-m6-e6$q$, $q$Receita recorrente de 2025 = 1.250.000 - 250.000 = 1.000.000. Meta = 1.000.000 × 1,2 = 1.200.000. Aplicar os 20% sobre o total (1.500.000) transformaria um evento único numa meta impossível.$q$),
  ($q$pbi-requirements-m7-e1$q$, $q$Concluídos: 120 + 60 + 200 + 90 + 50 = 520. Os cancelados (80, 40 e 30) ficam fora. Em DAX: CALCULATE(SUM(fPedidos[Valor]), fPedidos[Status] = "Concluído").$q$),
  ($q$pbi-requirements-m7-e2$q$, $q$Faturamento líquido 520 ÷ 5 pedidos concluídos = 104. Dividir por todos os 8 pedidos (65) misturaria cancelados no denominador e deixaria numerador e denominador com bases diferentes.$q$),
  ($q$pbi-requirements-m7-e3$q$, $q$Faturamento líquido do Porto = 200 + 90 + 50 = 340. 340 / 300 = 113,33%. A meta foi definida sobre faturamento líquido, então os cancelados (40 e 30) ficam fora; com eles, o número seria 136,67%.$q$),
  ($q$pbi-requirements-m7-e4$q$, $q$A frase admite definições diferentes, que dão números diferentes. A escolha da função DAX ou do visual vem depois; primeiro o negócio precisa fixar o período de referência e o tratamento de cancelados.$q$),
  ($q$pbi-requirements-m7-e5$q$, $q$Pedidos concluídos por cliente: Ana 2, Caio 2, Duda 1 (o segundo foi cancelado), Beto 0, Edu 0. Só Ana e Caio = 2. Em DAX: COUNTROWS(FILTER(VALUES(fPedidos[Cliente]), CALCULATE(COUNTROWS(fPedidos), fPedidos[Status] = "Concluído") >= 2)).$q$),
  ($q$pbi-requirements-m7-e6$q$, $q$Validação de requisito compara o painel com uma referência independente (o fechamento do financeiro), envolve quem conhece a operação (os gerentes), testa as regras nas bordas e deixa as definições documentadas para quem vier depois.$q$),
  ($q$pbi-storytelling-m1-e1$q$, $q$Leitores ocidentais começam no canto superior esquerdo; a hierarquia visual deve seguir a ordem das perguntas: como estamos, por quê, onde.$q$),
  ($q$pbi-storytelling-m1-e2$q$, $q$Um número sem comparação não diz se é bom ou ruim. Meta, variação e tendência dão o contexto para a decisão.$q$),
  ($q$pbi-storytelling-m1-e3$q$, $q$Cor é um recurso escasso: usá-la só no que importa leva o olhar direto à mensagem. O cinza mantém o contexto sem competir.$q$),
  ($q$pbi-storytelling-m1-e4$q$, $q$1.175.000 / 1.250.000 = 0,94; 0,94 − 1 = −0,06, ou seja, −6% vs meta.$q$),
  ($q$pbi-storytelling-m1-e5$q$, $q$Uma boa narrativa vai do "o quê" (KPI) ao "onde" e "por quê" (drivers) e termina no "e agora" (ação). Detalhes ficam acessíveis, mas não competem com a mensagem.$q$),
  ($q$pbi-storytelling-m1-e6$q$, $q$A cor precisa dizer se o resultado é bom, e isso depende da direção do indicador. Frete 8% acima da meta é ruim; em verde, o executivo lê o contrário em dez segundos. Cada KPI precisa da sua regra, e sinal ou ícone ajudam quem não distingue cores.$q$),
  ($q$pbi-storytelling-m2-e1$q$, $q$O motor VertiPaq comprime por coluna, e colunas com muitos valores distintos comprimem mal. Menos colunas e menor cardinalidade = modelo menor e mais rápido.$q$),
  ($q$pbi-storytelling-m2-e2$q$, $q$Data: no máximo 365 valores. Hora: no máximo 24 × 60 × 60 = 86.400 valores. Soma: 86.765, contra 31,5 milhões da coluna original.$q$),
  ($q$pbi-storytelling-m2-e3$q$, $q$Quase todo o tempo está na consulta DAX. Copie a consulta, analise a medida (ex.: FILTER sobre a fato, colunas de alta cardinalidade) e o modelo; mexer no visual não ajudaria.$q$),
  ($q$pbi-storytelling-m2-e4$q$, $q$Sem centavos, sobram os inteiros de 0 a 999: 1.000 valores possíveis, 100 vezes menos. Menor cardinalidade significa melhor compressão no VertiPaq.$q$),
  ($q$pbi-storytelling-m2-e5$q$, $q$Com a opção ligada, o Power BI cria uma tabela de datas oculta para cada coluna de data. Desligá-la remove essas tabelas; a dCalendario única atende a todas as análises.$q$),
  ($q$pbi-storytelling-m2-e6$q$, $q$IdTransacao é a maior coluna e nada depende dela: removê-la no Power Query libera 310 MB sem efeito colateral. Ocultar não reduz nada. Remover DataHora quebra o gráfico diário (o certo seria separá-la em Data e Hora, um bom segundo passo), e remover Email quebra a RLS.$q$),
  ($q$pbi-storytelling-m3-e1$q$, $q$O filtro de RLS em dLoja deixa visíveis L1 e L3 e se propaga para a fato: 200 + 150 + 100 = 450.$q$),
  ($q$pbi-storytelling-m3-e2$q$, $q$Com RLS dinâmica, mudar quem vê o quê é só atualizar a tabela de permissões, sem editar funções nem republicar o modelo.$q$),
  ($q$pbi-storytelling-m3-e3$q$, $q$Funções de RLS se somam (união): o usuário vê Sul ou Leste. L1 (200 + 100) + L3 (150 + 70) = 520.$q$),
  ($q$pbi-storytelling-m3-e4$q$, $q$Quem pode editar o conteúdo do workspace não é filtrado pela RLS. Consumidores devem ser Visualizadores ou receber o conteúdo por app.$q$),
  ($q$pbi-storytelling-m3-e5$q$, $q$Para bia, a tabela de permissões devolve Norte e Leste. Ela vê L2 (300 + 50) e L3 (150 + 70) = 570. Para dar o Sul a ela, basta incluir uma linha na tabela, sem editar a regra.$q$),
  ($q$pbi-storytelling-m3-e6$q$, $q$A RLS filtra a tabela onde está e propaga pelos relacionamentos no sentido do filtro (do lado 1 para o lado *). Na fato, ela não sobe para dLoja, que continua inteira. Na dimensão, ela filtra dLoja e, pelo relacionamento, fVendas. Direção Ambas sozinha não basta: o filtro de segurança só sobe com a opção específica de aplicar segurança nas duas direções.$q$),
  ($q$pbi-storytelling-m4-e1$q$, $q$Faltas: 96 + 104 + 70 + 30 = 300. Agendamentos: 3500. 300 / 3500 = 8,57%. A média simples das taxas das unidades (8,5%) daria peso igual à pequena Oeste.$q$),
  ($q$pbi-storytelling-m4-e2$q$, $q$Taxas: Centro 8%, Norte 13%, Sul 7%, Oeste 6%. O título-conclusão aponta o problema e dá a referência. Volume de agendamentos não é problema, e títulos descritivos deixam a conclusão para o leitor.$q$),
  ($q$pbi-storytelling-m4-e3$q$, $q$Ela vê Norte e Oeste: (104 + 30) / (800 + 500) = 134 / 1300 = 10,31%. O mesmo cartão mostra um número diferente para cada usuário, por isso o KPI precisa ser uma razão de somas, que se recalcula corretamente para qualquer recorte.$q$),
  ($q$pbi-storytelling-m4-e4$q$, $q$A pergunta é "mudou depois de julho?": a linha no tempo mostra o antes e o depois, a anotação marca o evento e a série de referência ajuda a separar o efeito da campanha de uma queda que aconteceu em todas as unidades.$q$),
  ($q$pbi-storytelling-m4-e5$q$, $q$8% de 800 = 64 faltas. O Norte tem 104: precisa de 40 faltas a menos. Traduzir a meta percentual em "pacientes" torna o objetivo concreto para a equipe da unidade.$q$),
  ($q$pbi-storytelling-m4-e6$q$, $q$A taxa da rede responde "de cada 100 agendamentos, quantos faltaram": 300 / 3.500 = 8,57%. A média simples das taxas (8 + 13 + 7 + 6) / 4 = 8,5% pondera igual unidades de tamanhos diferentes. Hoje a diferença é pequena, mas com unidades mais desiguais ela pode inverter conclusões.$q$),
  ($q$pbi-storytelling-m5-e1$q$, $q$A diferença entre dois percentuais é +2 pontos percentuais (p.p.). Em termos relativos, (22 − 20) / 20 = +10%. Escreva "+2 p.p." para não confundir o leitor.$q$),
  ($q$pbi-storytelling-m5-e2$q$, $q$2025: 234 / 1400 = 16,71%, contra 340 / 1400 = 24,29% em 2024. Cada canal melhorou 1 p.p. (App 30% → 31%, Site 10% → 11%), mas as visitas migraram para o Site, que converte menos. É o paradoxo de Simpson: a história certa é "a mudança de mix derrubou a conversão", não "a conversão piorou".$q$),
  ($q$pbi-storytelling-m5-e3$q$, $q$Ocultar é organização da exibição. Só remover a coluna (de preferência numa etapa que dobre para a fonte) tira os dados do modelo.$q$),
  ($q$pbi-storytelling-m5-e4$q$, $q$Percentuais sobre bases pequenas parecem enormes. +300% sobre 10 vendas pesa menos que +5% sobre 2.000. Sem a base, o título desvia a atenção do conselho.$q$),
  ($q$pbi-storytelling-m5-e5$q$, $q$A RLS filtra dLoja e desce para fVendas, mas não sobe para dCliente com direção única: o usuário vê os 8 clientes da empresa (e os nomes de todos). Só C1 e C3 compraram no Sul. Para proteger dCliente, aplique a regra nela também ou ative "Aplicar filtro de segurança em ambas as direções" no relacionamento, com cuidado.$q$),
  ($q$pbi-storytelling-m5-e6$q$, $q$Funcionários, área e vendas crescem juntos: a área (tamanho da loja) explica as outras duas. O título afirma causa e propõe uma decisão cara sem evidência. Um título honesto descreve a associação e indica como testar a hipótese.$q$),
  ($q$pbi-storytelling-m6-e1$q$, $q$Os dados mudam uma vez por dia e o modelo cabe na memória: importar dá a melhor velocidade e todo o DAX. Uma atualização após a carga noturna entrega o dado do dia. DirectQuery mandaria cada clique ao banco sem ganho de atualidade, porque nada muda durante o dia.$q$),
  ($q$pbi-storytelling-m6-e2$q$, $q$O serviço roda na nuvem e não enxerga a rede interna. O gateway local é a ponte: fica dentro da rede, acessa o banco e entrega os dados ao serviço com as credenciais cadastradas. DirectQuery para uma fonte interna também precisaria do gateway.$q$),
  ($q$pbi-storytelling-m6-e3$q$, $q$Atualizar quando a origem não mudou só consome recursos. Os dados mudam duas vezes por dia, então duas atualizações logo após os fechamentos entregam tudo o que existe de novo. O pedido "de hora em hora" vem da vontade de ver o dado fresco; explicar o ritmo da origem resolve isso.$q$),
  ($q$pbi-storytelling-m6-e4$q$, $q$A atualização incremental divide a fato em partições por período e só reprocessa as recentes: 10 dias × 6 s = 60 s, contra 1.825 × 6 = 10.950 s (cerca de 3 horas) da carga completa. Os dias arquivados ficam como estão.$q$),
  ($q$pbi-storytelling-m6-e5$q$, $q$A margem somada é igual à soma dos valores menos a soma dos custos, então uma medida resolve sem guardar nada por linha. Coluna calculada, coluna do Power Query e tabela nova armazenam 200 milhões de valores a mais, justamente o que o limite de memória não permite.$q$),
  ($q$pbi-storytelling-m6-e6$q$, $q$"Exibir como" (no Desktop e no serviço) simula a função e o usuário informado, então USERPRINCIPALNAME devolve o e-mail do gerente escolhido. Você confere os totais sem senha de ninguém. Administradores, Membros e Colaboradores não são filtrados pela RLS, então testar com a sua conta não prova nada.$q$),
  ($q$pbi-storytelling-m7-e1$q$, $q$Vendas 2025 da rede = 420 + 690 + 470 + 330 + 240 = 2.150; meta = 2.200. 2.150 / 2.200 − 1 = −2,27%. A rede cresceu 7,5% sobre 2024, mas ficou abaixo da meta.$q$),
  ($q$pbi-storytelling-m7-e2$q$, $q$O título deve dizer o resultado e onde está o problema. A rede cresceu, mas não bateu a meta, e Belém é a loja mais distante dela (470 contra 550). Falar só do crescimento esconde a meta perdida; Joinville passou da meta.$q$),
  ($q$pbi-storytelling-m7-e3$q$, $q$A regra filtra dLoja para Norte e Leste, e o filtro desce para fVendas e fMetas. Vendas = 470 + 330 + 240 = 1.040; meta = 550 + 300 + 250 = 1.100. 1.040 / 1.100 = 94,55%.$q$),
  ($q$pbi-storytelling-m7-e4$q$, $q$Crescimento sobre 2024: Pelotas 5%, Joinville 15%, Belém −6%, Manaus 10%, Vitória 20%. Acima de 7,5% ficam Joinville, Manaus e Vitória; dessas, só Vitória (240 contra meta de 250) ficou abaixo da meta. A meta dela foi ambiciosa; a loja não está mal.$q$),
  ($q$pbi-storytelling-m7-e5$q$, $q$FILTER sobre fVendas percorre 50 milhões de linhas e chama RELATED em cada uma. O filtro booleano em dLoja[Regiao] filtra uma dimensão de poucas linhas e deixa o relacionamento propagar para a fato. O resultado é o mesmo e a consulta fica muito mais barata. O gargalo está na consulta DAX, não na renderização.$q$),
  ($q$pbi-storytelling-m7-e6$q$, $q$"Publicar na Web" gera um link público, sem login e sem RLS: qualquer pessoa veria todas as regiões, o que quebra o R3. O caminho é publicar num workspace ou app e dar acesso de Visualizador, onde a RLS vale, inclusive no aplicativo móvel.$q$),
  ($q$pbi-final-m1-e1$q$, $q$Doces tem Beto, Ana e Caio: 3 clientes. Sem o filtro de Categoria, a cafeteria tem 4 clientes distintos. 3 / 4 = 75%.$q$),
  ($q$pbi-final-m1-e2$q$, $q$Ana aparece em três categorias, Beto e Caio em duas. Medidas não aditivas não devem ser "somadas" no total; o total certo é 4.$q$),
  ($q$pbi-final-m1-e3$q$, $q$Café: 30 + 45 + 25 = 100, comprados por Ana, Caio e Beto (3 clientes). 100 / 3 = 33,33.$q$),
  ($q$pbi-final-m1-e4$q$, $q$SUMX percorre cada categoria visível e, pela transição de contexto, calcula [Clientes] dentro de cada uma; depois soma. Numa linha ele dá o mesmo valor de [Clientes]; no total dá 8. A versão com CALCULATE e ALL daria 4 em todas as linhas.$q$),
  ($q$pbi-final-m1-e5$q$, $q$Para cada cliente, CALCULATE converte a linha em filtro e conta as categorias dele: Ana 3, Beto 2 (Doces, Café), Caio 2 (Café, Doces), Duda 1. Três clientes compram mais de uma categoria.$q$),
  ($q$pbi-final-m1-e6$q$, $q$COUNT conta linhas com Cliente preenchido, ou seja, pedidos. Janeiro tem 3 pedidos (Ana, Beto, Ana), mas só 2 clientes: Ana entra duas vezes. O total "bater" foi coincidência dos dados: a medida passou a medir outra coisa.$q$),
  ($q$pbi-final-m2-e1$q$, $q$Fevereiro: 45 + 25 + 40 + 35 = 145, com 4 clientes distintos (Caio, Beto, Duda, Ana). 145 / 4 = 36,25.$q$),
  ($q$pbi-final-m2-e2$q$, $q$Para cada cliente de fevereiro, a transição de contexto calcula a primeira compra de todos os tempos. Caio (02/02) e Duda (20/02) começaram em fevereiro; Ana e Beto já compravam em janeiro.$q$),
  ($q$pbi-final-m2-e3$q$, $q$Janeiro: 30 + 20 + 15 = 65. Fevereiro: 45 + 25 + 40 + 35 = 145. (145 − 65) / 65 = 123,08%.$q$),
  ($q$pbi-final-m2-e4$q$, $q$Em fevereiro, Caio (primeira compra em 02/02) e Duda (20/02) são novos; Ana e Beto já compravam em janeiro. Caio 45 + Duda 40 = 85, mais da metade dos 145 do mês.$q$),
  ($q$pbi-final-m2-e5$q$, $q$Janeiro: 65 / 3 pedidos = 21,67. Fevereiro: 145 / 4 = 36,25. (36,25 − 21,67) / 21,67 = 67,31%. O mês cresceu mais pelo valor de cada pedido do que pelo número de pedidos.$q$),
  ($q$pbi-final-m2-e6$q$, $q$Em março, ClientesPeriodo = {Caio}, e a primeira compra dele (02/02) é anterior a 01/03. O FILTER fica vazio e COUNTROWS devolve BLANK, que aparece como célula vazia. O dado existe; o que falta é deixar claro que o resultado é zero.$q$),
  ($q$pbi-final-m3-e1$q$, $q$Crescimento total: 2600 − 2300 = 300. Salgados cresceu 140. 140 / 300 = 46,67%. Café contribui 66,67% e Doces −13,33%: a soma dá 100%.$q$),
  ($q$pbi-final-m3-e2$q$, $q$A meta tem grão mensal: mostrá-la por dia só faz sentido se houver regra de rateio. Repetir o valor em todos os dias multiplicaria a meta do mês.$q$),
  ($q$pbi-final-m3-e3$q$, $q$(760 − 800) / 800 = −0,05, ou seja, −5%.$q$),
  ($q$pbi-final-m3-e4$q$, $q$2025: 640 / 2.600 = 24,62%. 2024: 500 / 2.300 = 21,74%. Diferença: 2,88 pontos percentuais. Variação de participação se mede em p.p., não em % de crescimento.$q$),
  ($q$pbi-final-m3-e5$q$, $q$Janeiro tem 31 dias: meta diária = 1.000 / 31 = 32,258. Em 10 dias: 10 × 1.000 / 31 = 322,58. Comparar as vendas até o dia 10 com a meta do mês inteiro faria a loja parecer sempre atrasada.$q$),
  ($q$pbi-final-m3-e6$q$, $q$O crescimento líquido é 200 − 40 + 140 = 300. Café 200 / 300 = 66,67%, Salgados 46,67% e Doces −13,33%. Quando alguma parte cai, as que sobem passam de 100% do líquido. Vale mostrar isso num gráfico de cascata, para o negativo ficar visível.$q$),
  ($q$pbi-final-m4-e1$q$, $q$Abril: 60 + 45 + 30 + 80 = 215. Maio: 55 + 70 + 40 + 35 + 90 = 290. (290 − 215) / 215 = 34,88%.$q$),
  ($q$pbi-final-m4-e2$q$, $q$Boa Viagem em maio: 70 + 40 = 110. O denominador remove o filtro de bairro e mantém o de maio: 290. 110 / 290 = 37,93%.$q$),
  ($q$pbi-final-m4-e3$q$, $q$Para cada cliente de maio (Bruno, Davi, Ana, Eva, Clara), a transição de contexto conta os pedidos dele em abril. Bruno, Ana e Clara compraram em abril; Davi e Eva são novos. Recorrentes: 3.$q$),
  ($q$pbi-final-m4-e4$q$, $q$O YTD de maio acumula de janeiro a maio, e a RLS deixa só os pedidos do Espinheiro: 80 (abril) + 35 + 90 (maio) = 205. A RLS filtra antes de qualquer medida, inclusive as de tempo.$q$),
  ($q$pbi-final-m4-e5$q$, $q$Uma mesma dimensão com dois papéis (role-playing) só pode ter um caminho ativo. USERELATIONSHIP resolve medidas pontuais; dimensões duplicadas permitem segmentadores independentes para entrega e coleta.$q$),
  ($q$pbi-final-m4-e6$q$, $q$A RLS age antes de qualquer medida: para essa usuária, fPedidos só tem as linhas do Espinheiro. ALL remove filtros do visual, mas não devolve linhas escondidas pela segurança. O denominador vira 125 (35 + 90), igual ao numerador: 100%. Para mostrar o peso no total da cidade, seria preciso uma tabela agregada fora do alcance da regra.$q$),
  ($q$pbi-final-m5-e1$q$, $q$O total não faz a média das linhas (55,88): ele recalcula a medida nos dois meses juntos, 505 / 9 pedidos = 56,11. Maio pesa mais porque teve mais pedidos.$q$),
  ($q$pbi-final-m5-e2$q$, $q$Chamar a medida dentro do SUMX dispara a transição de contexto: cada linha vira um filtro por TODAS as colunas. As duas linhas idênticas de Ana geram o mesmo filtro e cada uma devolve 100: 100 + 100 + 30 + 20 = 250, contra SUM = 150. Duplicatas mais transição de contexto multiplicam valores; a fato precisa de uma chave única (e de deduplicação no Power Query).$q$),
  ($q$pbi-final-m5-e3$q$, $q$Colunas calculadas são computadas na atualização, sem RLS, e gravadas no modelo: Ana mostra 160, incluindo os 60 do Norte. Uma MEDIDA com a mesma fórmula respeitaria a RLS e mostraria 100. Colunas calculadas com agregações podem vazar dados entre funções.$q$),
  ($q$pbi-final-m5-e4$q$, $q$Abril tem 3 clientes e maio tem 5, mas de janeiro a maio os clientes distintos são Ana, Bruno, Clara, Davi e Eva: 5, não 8. Acumulados de contagem distinta não são a soma dos meses.$q$),
  ($q$pbi-final-m5-e5$q$, $q$Sem filtro na dCalendario, o deslocamento atua sobre todas as datas e o filtro de AnoMes da fato segura o mês atual: o "LY" vira o próprio mês. Inteligência de tempo pressupõe que o período venha da tabela de datas marcada.$q$),
  ($q$pbi-final-m5-e6$q$, $q$DISTINCTCOUNT conta o BLANK como um valor distinto: Ana, Bruno e o vazio = 3. Os dois convidados viram um "cliente" fantasma. DISTINCTCOUNTNOBLANK (ou um filtro de Cliente não vazio) devolve 2, e o número de convidados pode virar uma medida à parte.$q$),
  ($q$pbi-final-m6-e1$q$, $q$Remover duplicatas no Power Query compara texto com diferença de caixa, então "ab12" e "AB12" sobrevivem. O motor do modelo compara sem diferença de caixa e enxerga duplicata. Padronizar a caixa nos dois lados resolve sem esconder o problema num relacionamento muitos-para-muitos.$q$),
  ($q$pbi-final-m6-e2$q$, $q$P3 e P4 não existem em dProduto. Essas vendas ficam órfãs e o modelo as agrupa na linha em branco da dimensão: 30 + 10 = 40. O total continua 210; o conserto é cadastrar os produtos ou investigar a origem das chaves.$q$),
  ($q$pbi-final-m6-e3$q$, $q$Receita líquida = 100 + 60 + 80 − 60 = 180. Pedidos de venda = 3 (a devolução não é pedido novo). 180 / 3 = 60. A medida atual divide por 4 linhas e mostra 45: a devolução entra duas vezes, no valor e na contagem.$q$),
  ($q$pbi-final-m6-e4$q$, $q$Com localidade pt-BR, "03/04/2025" é lido como dia 3 do mês 4 (3 de abril), quando o fornecedor quis dizer 4 de março, e "04/13/2025" vira erro porque não existe mês 13. Alterar o tipo usando a localidade de origem (en-US) interpreta mês/dia corretamente só nessa coluna. Substituir erros esconde vendas, e trocar o idioma do arquivo afeta todas as outras colunas.$q$),
  ($q$pbi-final-m6-e5$q$, $q$No cartão, [Vendas] soma as três lojas (2.300), mas [Meta] só tem A e B (2.000). 2.300 / 2.000 = 115%: as vendas da loja nova inflam o atingimento. Para comparar o que é comparável, use só lojas com meta no numerador (100%) ou cadastre a meta de C.$q$),
  ($q$pbi-final-m6-e6$q$, $q$O arquivo de janeiro entrou duas vezes. Remover a cópia (ou filtrar os nomes na etapa da pasta) ataca a causa, e conferir PedidoID distintos contra linhas detecta a repetição se voltar a acontecer. Remover duplicatas por todas as colunas pode apagar vendas reais idênticas; a medida que divide por 2 quebra no mês seguinte.$q$),
  ($q$pbi-final-m7-e1$q$, $q$Março = 5 + 8 + 8 + 5 = 26; abril = 5 + 8 + 6 + 6 + 5 = 30. (30 − 26) / 26 = 15,38%. A base da variação é o mês anterior.$q$),
  ($q$pbi-final-m7-e2$q$, $q$ALL(dEstacao[Bairro]) remove o bairro, e o filtro de mês continua: o denominador é a receita de abril, 30. A Orla teve uma viagem de 8 em abril: 8 / 30 = 26,67%.$q$),
  ($q$pbi-final-m7-e3$q$, $q$A regra filtra dEstacao e o filtro desce para fViagens: só as viagens da Orla ficam visíveis. Em março são as viagens 2 (U2) e 3 (U1): 2 usuários distintos. A rede toda teve 3 em março (U1, U2, U3).$q$),
  ($q$pbi-final-m7-e4$q$, $q$Por bairro: Centro 10 → 10 (0), Orla 16 → 8 (−8), Parque 0 → 12 (+12). Crescimento total = +4. Parque explica 12 / 4 = 300% da alta: ele sozinho cobriu a queda da Orla e ainda gerou todo o crescimento.$q$),
  ($q$pbi-final-m7-e5$q$, $q$O título precisa responder à pergunta feita: a alta veio do Parque, que também cobriu a queda da Orla. A queda da Orla é verdadeira e merece destaque, mas sozinha não explica por que a receita subiu.$q$),
  ($q$pbi-final-m7-e6$q$, $q$COUNT conta viagens, não usuários (quebra o R2). ALL(dCalendario) remove o mês e dá o peso do bairro em todo o período (quebra o R3). Ocultar páginas não é segurança: os dados continuam acessíveis (quebra o R4). Só o segundo plano atende a tudo.$q$),
  ($q$proj-planning-m1-e1$q$, $q$Uma boa pergunta de negócio é específica, mensurável e ligada à decisão (criar ou não o programa para novatos). As outras são descritivas ou vagas demais.$q$),
  ($q$proj-planning-m1-e2$q$, $q$Some antes de dividir: (55 + 63 + 22) / (220 + 180 + 100) = 140 / 500 = 28%. A média das taxas por unidade daria um número errado porque as unidades têm tamanhos diferentes.$q$),
  ($q$proj-planning-m1-e3$q$, $q$Perguntar pela decisão (e pelo que mudaria com cada resultado) transforma um pedido vago em um problema com objetivo. Ferramenta, tabelas e formato vêm depois.$q$),
  ($q$proj-planning-m1-e4$q$, $q$Redução relativa = (28 - 21) / 28 = 7 / 28 = 0,25 = 25%. Em pontos percentuais a queda é de 7 p.p.; deixar claro qual dos dois a meta usa evita mal-entendidos na hora de avaliar o resultado.$q$),
  ($q$proj-planning-m1-e5$q$, $q$Um objetivo bom tem métrica definida (NPS), recorte (unidade), decisão (onde investir), meta e prazo. "Ver o que aparece" e "todos os dados" não dizem quando o projeto terminou nem se deu certo.$q$),
  ($q$proj-planning-m2-e1$q$, $q$O cadastro de equipamentos não ajuda a responder a pergunta sobre cancelamento de novatos. Registrá-lo como fora do escopo (e talvez como próximo projeto) protege o prazo.$q$),
  ($q$proj-planning-m2-e2$q$, $q$Quem toma a decisão com base no projeto precisa participar da definição do objetivo e das métricas. O TI é quem conhece os dados; os gerentes são os usuários da ação.$q$),
  ($q$proj-planning-m2-e3$q$, $q$Mudança de escopo é decisão de quem patrocina o projeto, não de quem pede. Registrar e negociar troca, adiamento ou novo prazo evita o scope creep sem fechar a porta para ideias boas.$q$),
  ($q$proj-planning-m2-e4$q$, $q$Alto poder e baixo interesse = "manter satisfeito". Sem o TI os dados não chegam, mas eles não precisam opinar sobre a recomendação. Alinhar cedo evita que o acesso vire o gargalo.$q$),
  ($q$proj-planning-m2-e5$q$, $q$O modelo preditivo tem impacto menor na decisão atual e esforço muito alto para 3 semanas. Ele é um bom "próximo passo", enquanto A, B e D respondem diretamente à pergunta com esforço viável.$q$),
  ($q$proj-planning-m3-e1$q$, $q$Uma hipótese testável define grupos, métrica e comparação que os dados disponíveis conseguem medir. "Não gostam" e "vai resolver" não têm como ser verificados com esses dados.$q$),
  ($q$proj-planning-m3-e3$q$, $q$Para comparar grupos você precisa do atributo que define o grupo (aula experimental) e do desfecho no tempo certo (cancelou em até 3 meses depois da matrícula). Alunos ativos hoje escondem quem já saiu.$q$),
  ($q$proj-planning-m3-e4$q$, $q$Com aula: 54 / 300 = 18%. Sem aula: 70 / 200 = 35%. Diferença = 35 - 18 = 17 p.p. A hipótese é sustentada, mas lembre: quem escolhe fazer a aula pode já ser mais engajado (associação, não prova de causa).$q$),
  ($q$proj-planning-m3-e5$q$, $q$Um critério de sucesso diz o que será entregue, até quando, quem valida e qual decisão será apoiada. Gosto pessoal, quantidade de gráficos e ferramentas não indicam se o problema foi resolvido.$q$),
  ($q$proj-planning-m4-e1$q$, $q$A pergunta boa nasce da decisão (criar ou não a pausa): ela define o grupo (quem cancelou), o recorte que importa (motivos temporários) e a medida de valor (receita). As outras são descritivas ou não dizem quando o projeto termina.$q$),
  ($q$proj-planning-m4-e2$q$, $q$120 / 1.600 = 0,075 = 7,5%. Os 240 novos não entram no denominador da definição acordada: eles nem estavam na base quando o mês começou. Essa será a linha de base do projeto.$q$),
  ($q$proj-planning-m4-e3$q$, $q$A regra muda o tamanho do churn e, portanto, a conclusão. Quem decide e quem vai acompanhar o número depois precisam concordar com ela antes, senão o resultado será contestado na apresentação.$q$),
  ($q$proj-planning-m4-e4$q$, $q$A queda é de 1,5 p.p.: 1,5% de 1.600 = 24 assinantes a menos cancelando por mês. 24 × R$ 90 = R$ 2.160 por mês. Traduzir a meta em dinheiro ajuda a fundadora a decidir quanto vale investir na mudança.$q$),
  ($q$proj-planning-m4-e5$q$, $q$O plano completo tem grupo de comparação no mesmo período (o sorteio neutraliza sazonalidade), métrica principal com janela definida, métrica de proteção e um critério de decisão escrito antes do resultado. Comparar outubro com setembro mistura o efeito da pausa com tudo o que mudou entre os meses.$q$),
  ($q$proj-planning-m5-e1$q$, $q$96 / 1.500 = 6,4%. Com os novos no denominador o churn cai para 5,3% e parece melhor do que é: quem acabou de entrar quase não teve tempo de cancelar. Mudar o denominador sem avisar é uma das formas mais comuns de "melhorar" uma métrica sem melhorar o negócio.$q$),
  ($q$proj-planning-m5-e2$q$, $q$Só as coortes de janeiro a março já completaram 3 meses: (100 + 91 + 69) / (400 + 350 + 250) = 260 / 1.000 = 26%. Abril, maio e junho ainda estão dentro da janela, então os cancelamentos deles ainda vão aparecer. Somar tudo daria 18,8% e subestimaria o problema.$q$),
  ($q$proj-planning-m5-e3$q$, $q$Sazonalidade contamina comparações entre meses diferentes. Comparar o mesmo mês do ano anterior reduz o efeito, e um grupo de comparação no mesmo período é ainda mais forte, porque também neutraliza mudanças da economia e do mercado.$q$),
  ($q$proj-planning-m5-e4$q$, $q$Quando uma métrica vira meta, as pessoas otimizam a métrica, não o objetivo: encerrar a ligação rápido sem resolver bate a meta e piora o atendimento. A métrica de proteção denuncia esse efeito colateral.$q$),
  ($q$proj-planning-m5-e5$q$, $q$Os dois números estão certos para definições diferentes. O erro é usar o mesmo nome para coisas distintas. Definição explícita, com dono e fórmula, encerra a discussão sobre o número e devolve a conversa para a decisão.$q$),
  ($q$proj-data-m1-e2$q$, $q$Cada linha tem um sale_id único e um único product_id: é uma transação de um produto. Saber a granularidade evita somar coisas no nível errado.$q$),
  ($q$proj-data-m1-e4$q$, $q$returns.sale_id aponta para sales.sale_id e não se repete, então cada venda tem 0 ou 1 devolução. Saber isso garante que um LEFT JOIN de sales com returns não duplica vendas.$q$),
  ($q$proj-data-m2-e4$q$, $q$Total = 3 + 2 + 2 + 1 + 3 = 11 devoluções; sem motivo = 3. 3 / 11 = 27,27%. Mais de um quarto sem motivo limita qualquer conclusão sobre as causas: isso vai para a seção de problemas de qualidade.$q$),
  ($q$proj-data-m3-e4$q$, $q$As duas regras são válidas e dão números mensais diferentes. Registrar qual foi escolhida (e por quê) evita que outra análise "não bata" e gere discussão sobre o número em vez da decisão.$q$),
  ($q$proj-data-m4-e3$q$, $q$3.681,90 / 36.151,70 = 10,18%. Só 3 de 20 clientes não têm cidade, mas eles respondem por cerca de um décimo do faturamento. Medir o impacto em valor, e não só em linhas, mostra se o problema pode ser ignorado ou precisa ir para o relatório.$q$),
  ($q$proj-data-m5-e5$q$, $q$O JOIN com sellers pela loja repete cada venda uma vez por vendedor da loja: como cada loja tem 2 vendedores, tudo sai dobrado. 20.618,80 / 2 = 10.309,40. Antes de somar, confira a granularidade de cada tabela do JOIN; aqui sellers nem era necessária.$q$),
  ($q$proj-analysis-m1-e2$q$, $q$(4735,20 - 5442,90) / 5442,90 = -0,130, ou seja, queda de 13%. Variação percentual é sempre (novo - antigo) / antigo.$q$),
  ($q$proj-analysis-m1-e4$q$, $q$T1 = 6.474,80 + 5.842,80 + 6.940,00 = 19.257,60. T2 = 5.442,90 + 4.735,20 + 6.716,00 = 16.894,10. (16.894,10 - 19.257,60) / 19.257,60 = -12,27%. Agrupar meses suaviza a oscilação mensal e mostra a direção da tendência.$q$),
  ($q$proj-analysis-m2-e2$q$, $q$Volume e valor respondem perguntas diferentes. A recomendação boa aproveita os dois papéis e propõe uma ação testável, em vez de cortar ou concentrar tudo.$q$),
  ($q$proj-analysis-m2-e4$q$, $q$Total = 36.151,70. Armaduras + Artefatos = 20.993,00. 20.993 / 36.151,70 = 58,07%. Duas categorias concentram mais da metade do valor: um risco a monitorar (dependência) e um foco para estoque e promoção.$q$),
  ($q$proj-analysis-m3-e2$q$, $q$A loja 3 devolve R$ 1.772,60 de R$ 8.723,30, cerca de 20%, contra menos de 10% nas demais. Olhar só o bruto colocaria a loja 3 como exemplo, quando ela precisa de investigação.$q$),
  ($q$proj-analysis-m3-e4$q$, $q$Artefatos: 1.650 / 9.485 = 17,4%, contra 12% de Pergaminhos, 8% de Armas e menos de 4% nas demais. O valor absoluto de reembolso também é o maior, mas é a taxa que permite comparar categorias de tamanhos diferentes.$q$),
  ($q$proj-analysis-m4-e3$q$, $q$Líquidos: Edrin 3.744,70; Aric 3.706,00; Caelum 3.304,50; Faela 3.206,00; Helia 3.143,10; Garen 3.104,90. Faela cai do 2º para o 4º lugar porque R$ 818 das vendas dela voltaram em reembolso. O critério do prêmio muda o vencedor, por isso precisa ser definido antes.$q$),
  ($q$proj-analysis-m4-e5$q$, $q$A recomendação boa usa o critério que reflete o valor que ficou no reino, é transparente sobre a margem pequena (R$ 38,70) e olha a causa antes de culpar alguém: uma devolução por defeito de produto não é desempenho do vendedor.$q$),
  ($q$proj-analysis-m5-e1$q$, $q$Some antes de dividir: 36.151,70 / 120 vendas = 301,26. A média dos tickets dá o mesmo peso à loja 6 (16 vendas) e à loja 3 (24 vendas). Aqui a diferença é pequena, mas com lojas de tamanhos muito diferentes ela pode inverter conclusões.$q$),
  ($q$proj-analysis-m5-e3$q$, $q$Taxas calculadas sobre poucos casos oscilam muito: uma devolução a menos levaria o Orbe a 17%. Mostre a contagem junto da taxa e decida com base na causa (motivos) e em mais dados, não no ranking.$q$),
  ($q$proj-analysis-m5-e4$q$, $q$É o Paradoxo de Simpson: a composição dos grupos (A recebeu 80% de recorrentes, B só 20%) inverte a conclusão no agregado. Compare dentro de segmentos homogêneos ou garanta que os grupos tenham a mesma composição, por exemplo sorteando quem recebe cada modelo.$q$),
  ($q$proj-analysis-m5-e5$q$, $q$0,80 × 1,20 = 0,96: junho ficou 4% abaixo de abril. Variações percentuais se multiplicam, não se somam, e a alta de 20% incide sobre uma base menor. Para voltar ao nível de abril seria preciso subir 25%.$q$),
  ($q$proj-dashboard-m1-e1$q$, $q$KPIs devem estar ligados à pergunta do público (entregas no prazo) e vir com referência (meta ou período anterior) para indicar se o número é bom ou ruim.$q$),
  ($q$proj-dashboard-m1-e2$q$, $q$1843 / (1843 + 212 + 95) = 1843 / 2150 = 85,72%. O denominador é o total de pedidos entregues, incluindo todos os atrasados.$q$),
  ($q$proj-dashboard-m1-e3$q$, $q$Um total acumulado desde sempre só cresce e não indica se a operação está melhor ou pior agora. Métricas acionáveis mostram o estado atual e mudam quando o desempenho muda.$q$),
  ($q$proj-dashboard-m1-e4$q$, $q$85,72 - 88,10 = -2,38 p.p. Para indicadores que já são percentuais, mostre a variação em pontos percentuais; "-2,7%" (variação relativa) confunde o leitor.$q$),
  ($q$proj-dashboard-m1-e5$q$, $q$90% de 2.400 = 2.160 pedidos. Traduzir a meta percentual em quantidade ajuda a operação a planejar: com 2.100 no prazo (87,5%), faltariam 60 entregas.$q$),
  ($q$proj-dashboard-m2-e1$q$, $q$Linhas mostram tendência ao longo do tempo; a linha de meta indica quando o desempenho ficou abaixo do esperado.$q$),
  ($q$proj-dashboard-m2-e2$q$, $q$Leitores ocidentais começam no canto superior esquerdo. Hierarquia visual e espaço em branco guiam o olhar do resumo para o detalhe.$q$),
  ($q$proj-dashboard-m2-e3$q$, $q$Comparar categorias é trabalho de barras. Ordenar do maior para o menor mostra o ranking de imediato, e as barras horizontais deixam os nomes legíveis.$q$),
  ($q$proj-dashboard-m2-e4$q$, $q$Filtros dão autonomia: o gerente da região Sul vê os números dele no mesmo painel. Coloque-os em lugar previsível e mostre claramente qual filtro está ativo.$q$),
  ($q$proj-dashboard-m2-e5$q$, $q$Em linhas, um eixo ajustado é aceitável para ver variações, desde que esteja explícito e com referência (meta, rótulos). Em barras, o comprimento representa o valor, então o eixo deve começar em zero para não distorcer.$q$),
  ($q$proj-dashboard-m3-e1$q$, $q$Plataformas de publicação pública abrem no navegador. Nunca use "Publicar na Web" com dados confidenciais: o link fica aberto para qualquer pessoa.$q$),
  ($q$proj-dashboard-m3-e3$q$, $q$Um painel bonito com número errado destrói a confiança no projeto inteiro. Reconciliar os totais com outra fonte e testar os filtros pega erros de relacionamento e de medida.$q$),
  ($q$proj-dashboard-m3-e4$q$, $q$Sem data de atualização, o leitor não sabe se está vendo o mês atual ou dados velhos. Fonte e data são parte da credibilidade do painel.$q$),
  ($q$proj-dashboard-m3-e5$q$, $q$"Publicar na Web" deixa o painel aberto para qualquer pessoa, e dados de clientes são confidenciais (e pessoais, pela LGPD). Recriar com dados públicos ou sintéticos mostra a habilidade sem expor a empresa.$q$),
  ($q$proj-dashboard-m4-e1$q$, $q$Os cartões certos respondem às decisões do público (estoque e investigação) e trazem referência (mês anterior, meta). Totais acumulados e contagens de cadastro não mudam com o desempenho do mês.$q$),
  ($q$proj-dashboard-m4-e3$q$, $q$(5.761,40 - 3.833,20) / 3.833,20 = 0,5030 = +50,30%. Com a comparação, o cartão deixa de ser só um valor e passa a dizer se o mês foi bom ou ruim.$q$),
  ($q$proj-dashboard-m4-e5$q$, $q$Barras ordenadas permitem comparar, a linha de meta dá a referência, a cor de destaque aponta a exceção e o título-conclusão diz a mensagem. Taxas de lojas diferentes não são partes de um todo, então pizza não faz sentido.$q$),
  ($q$proj-dashboard-m5-e1$q$, $q$Com o eixo começando em 80, as barras desenhadas medem 5 e 10: B parece o dobro de A. A diferença real é 90 / 85 ≈ 1,06, ou seja, cerca de 6%. Em barras, o comprimento é o valor: o eixo precisa começar em zero.$q$),
  ($q$proj-dashboard-m5-e2$q$, $q$(48.000 - 45.000) / 45.000 = +6,67%. Comparar um mês incompleto com um mês fechado sempre mostra uma "queda". Compare o mesmo intervalo de dias (mês até a data) ou espere o mês fechar, e deixe claro no cartão qual período está sendo mostrado.$q$),
  ($q$proj-dashboard-m5-e3$q$, $q$A cor deve dizer "bom ou ruim", não "subiu ou desceu". Em reembolso, custo e prazo de entrega, subir é ruim. Texto junto da cor também ajuda quem tem daltonismo.$q$),
  ($q$proj-dashboard-m5-e4$q$, $q$Pizza só faz sentido quando as fatias são partes exclusivas que somam 100%. Em perguntas de múltipla escolha, o gráfico de pizza recalcula as fatias e distorce o peso de cada opção.$q$),
  ($q$proj-dashboard-m5-e5$q$, $q$Texto ordena alfabeticamente. Uma série temporal precisa de uma chave que ordene cronologicamente: a data, o número do mês ou um texto no formato YYYY-MM, que por acaso ordena certo.$q$),
  ($q$proj-portfolio-m1-e1$q$, $q$Uma estrutura previsível permite que outra pessoa entenda a ordem do trabalho e reproduza a análise.$q$),
  ($q$proj-portfolio-m1-e3$q$, $q$Arquivos com credenciais (.env, chaves de API, senhas) devem ficar no .gitignore. Se precisar mostrar quais variáveis existem, publique um .env.example sem os valores.$q$),
  ($q$proj-portfolio-m1-e4$q$, $q$Listar dependências com versão torna o projeto reproduzível. Sem isso, uma atualização de biblioteca pode quebrar seu código na máquina de quem avalia.$q$),
  ($q$proj-portfolio-m1-e5$q$, $q$analise-churn-streaming: tudo minúsculo, sem acento e com hífens. Nomes assim ficam legíveis na URL e dizem do que o projeto trata antes mesmo de abrir o README.$q$),
  ($q$proj-portfolio-m2-e1$q$, $q$git add move a alteração para a staging area; depois, git commit -m "mensagem" grava e git push envia para o GitHub.$q$),
  ($q$proj-portfolio-m2-e2$q$, $q$Commits antigos guardam o arquivo. CPF é dado pessoal pela LGPD, então o vazamento exige remoção do histórico e comunicação a quem responde pelos dados.$q$),
  ($q$proj-portfolio-m2-e3$q$, $q$git commit -m "mensagem" grava o que está na staging area no histórico local. Para enviar ao GitHub, falta o git push.$q$),
  ($q$proj-portfolio-m2-e4$q$, $q$Branches isolam experimentos: a main continua estável, e o merge ou pull request integra a mudança quando ela estiver pronta, com o histórico completo.$q$),
  ($q$proj-portfolio-m2-e5$q$, $q$O remoto tem commits mais novos. git pull traz e integra essas mudanças; depois o push funciona. --force apagaria o trabalho do remoto e deve ser evitado em branches compartilhadas.$q$),
  ($q$proj-portfolio-m3-e1$q$, $q$A pirâmide invertida coloca o mais importante primeiro: o leitor apressado vê o resultado, e quem quer detalhes encontra metodologia e reprodução depois.$q$)
on conflict (exercise_id) do update set body = excluded.body;
commit;
