-- DATA QUEST seed, parte 6 de 7. GERADO por scripts/build-content.mts.
-- Rode as partes em ordem no SQL Editor. Cada uma pode ser repetida sem duplicar nada.
begin;
insert into public.bosses (id, stage_id, name, epithet, theme, description, lore, problem, art_key, dataset_id, difficulty, max_hp, xp_reward, coin_reward, kind, context) values
  ($q$the-archivist$q$, $q$sql-select$q$, $q$O Arquivista$q$, $q$Guardião dos Registros Adormecidos$q$, $q$SELECT / colunas calculadas / DISTINCT$q$, $q$Um espectro feito de fichas antigas. Ele só devolve a memória do reino a quem pede exatamente o que precisa.$q$, $q$O Arquivista guardou cada registro do reino enquanto todos dormiam. Ele não tolera SELECT * nem colunas sem nome: para ele, uma pergunta mal feita é um insulto aos arquivos.$q$, $q$O Arquivista vai reabrir os arquivos, mas exige provas de que você sabe ler cada tabela.

Ele quer:
• o nome de cada produto (por product_id);
• o preço de cada produto com 10% de desconto da feira de inverno (por product_id);
• a lista das categorias de produtos, sem repetição (uma coluna só);
• a cidade de cada loja (por store_id);
• a loja de cada vendedor (por seller_id).

Envie quantas consultas quiser. Cada informação correta causa dano.$q$, $q$wraith:sql:SEL$q$, $q$kingdom$q$, $q$easy$q$, 100, 200, 80, $q$sql$q$, null),
  ($q$valdris$q$, $q$sql-filters$q$, $q$Valdris$q$, $q$O Golem da Peneira$q$, $q$WHERE / AND / OR / IN / BETWEEN / LIKE / IS NULL$q$, $q$Um golem de pedra que deixa passar só o que é pedido. Um filtro errado e ele esmaga o relatório inteiro.$q$, $q$Valdris foi construído para guardar o portão das listas. Ele aceita listas perfeitas e devolve, com um rugido, as que têm uma linha a mais ou a menos.$q$, $q$Valdris exige cinco listas exatas. Cada lista deve ter UMA coluna só, com o id pedido.

1. sale_id das vendas da loja 3 com total acima de 500.
2. customer_id dos clientes sem cidade registrada.
3. product_id dos produtos da categoria 'Artefatos' ou com preço unitário abaixo de 30.
4. sale_id das vendas feitas em março de 2026.
5. customer_id dos clientes cujo nome começa com a letra 'M' ou 'O'.

A ordem das linhas não importa, mas nenhuma pode faltar ou sobrar.$q$, $q$golem:sql:WHR$q$, $q$kingdom$q$, $q$easy$q$, 100, 200, 80, $q$sql$q$, null),
  ($q$the-order-knight$q$, $q$sql-order-by$q$, $q$Sir Ordem$q$, $q$O Cavaleiro das Fileiras$q$, $q$ORDER BY / LIMIT / top N$q$, $q$Um cavaleiro que só respeita quem sabe quem vem primeiro. Ele testa rankings, não listas.$q$, $q$Sir Ordem organiza os torneios do reino. Para ele, um ranking sem critério de desempate é uma traição.$q$, $q$Sir Ordem quer cinco rankings. Cada resposta é uma lista de UMA coluna com os ids; a ordem das linhas não importa, mas o conjunto precisa ser exatamente o top pedido.

1. product_id dos 3 produtos mais caros.
2. sale_id das 4 vendas de maior total.
3. seller_id dos 2 vendedores contratados mais recentemente.
4. customer_id dos 3 clientes mais antigos (data de cadastro).
5. sale_id das 5 vendas de menor total feitas em junho de 2026.$q$, $q$knight:sql:TOP$q$, $q$kingdom$q$, $q$easy$q$, 100, 210, 85, $q$sql$q$, null),
  ($q$the-merchant$q$, $q$sql-group-by$q$, $q$The Merchant$q$, $q$Senhor das Caravanas$q$, $q$GROUP BY / agregações$q$, $q$Um mercador ancestral que pesa cada moeda do reino. Ele só respeita quem consegue transformar milhares de transações em decisões.$q$, $q$Dizem que The Merchant nunca leu uma venda individual. Ele enxerga o reino em totais, médias e tendências, e devora aventureiros que se perdem nos detalhes.$q$, $q$O Mestre Comerciante precisa decidir quais lojas recebem a próxima caravana de mercadorias.

Para cada loja (identificada por store_id), ele quer entender:
• quanto a loja faturou no total;
• quanto vale, em média, uma compra típica nessa loja;
• quantos clientes diferentes ela atendeu;
• quanto ela faturou a partir de 1º de abril de 2026, quando a nova rota comercial foi aberta.

Ele também quer um segundo relatório, por produto (product_id), dizendo quantas unidades de cada produto saíram das prateleiras.

Você pode enviar mais de uma consulta. Cada informação correta causa dano ao boss. Valores monetários podem ter qualquer número de casas decimais: o reino arredonda para 2.$q$, $q$merchant$q$, $q$kingdom$q$, $q$medium$q$, 100, 250, 100, $q$sql$q$, null),
  ($q$the-gatekeeper$q$, $q$sql-join$q$, $q$The Gatekeeper$q$, $q$Guardião dos Arquivos Partidos$q$, $q$JOIN$q$, $q$Uma sentinela de pedra que guarda a ponte entre os arquivos do Norte e do Sul. Ela só abre o portão para quem reconstrói as relações perdidas.$q$, $q$Quando a Grande Corrupção partiu os registros do reino, o Norte guardou os ids dos clientes e o Sul guardou apenas códigos antigos. The Gatekeeper nasceu dessa ruptura e se alimenta de relações quebradas.$q$, $q$Duas regiões do reino perderam a ligação entre clientes e pedidos.

• O arquivo do Norte (north_orders) ainda sabe o customer_id de cada pedido.
• O arquivo do Sul (south_orders) só guardou um código antigo do cliente (client_code).
• O cadastro (customers) liga cada cliente à sua cidade, e cada cidade pertence a uma região.

O conselho do reino precisa de uma visão única por cliente (customer_id):
• a região onde o cliente mora (nome da região);
• quanto ele gastou nos pedidos do Norte;
• quanto ele gastou nos pedidos do Sul;
• quanto ele gastou no total, somando as duas regiões.
Todo cliente do cadastro deve aparecer, mesmo quem não comprou em alguma região (use 0 ou vazio).

Além disso, o tesoureiro desconfia que existem pedidos do Sul cujo código de cliente não existe mais no cadastro. Liste order_id e client_code desses pedidos.$q$, $q$gatekeeper$q$, $q$gatekeeper$q$, $q$hard$q$, 100, 250, 100, $q$sql$q$, null),
  ($q$the-alchemist$q$, $q$sql-case$q$, $q$A Alquimista$q$, $q$Senhora das Lacunas$q$, $q$CASE WHEN / COALESCE / NULLIF / contagem condicional$q$, $q$Ela transforma dados crus em categorias e faz o vazio explodir nas mãos de quem não o respeita.$q$, $q$A Alquimista coleciona NULLs como outros colecionam gemas. Cada lacuna esconde uma armadilha: uma média que mente, uma contagem que some, um rótulo que não aparece.$q$, $q$A Alquimista propõe cinco transmutações. Todas devem trazer a chave pedida ao lado do valor.

• Por loja (store_id): quantas vendas foram "grandes" (total de 500 ou mais). Lojas sem venda grande teriam 0.
• Por cliente (customer_id): a cidade do cliente, com 'Não informada' quando estiver vazia.
• Por devolução (return_id): o motivo, com 'Sem motivo' quando estiver vazio.
• Por categoria (category): quantos produtos são "caros" (preço unitário acima de 150).
• Por nível (tier): o percentual de clientes sem cidade registrada (0 a 100).$q$, $q$witch:sql:NUL$q$, $q$kingdom$q$, $q$medium$q$, 100, 240, 95, $q$sql$q$, null),
  ($q$the-chronos$q$, $q$sql-dates$q$, $q$Chronos$q$, $q$O Dragão do Calendário$q$, $q$Datas: DATE_TRUNC / EXTRACT / intervalos / períodos$q$, $q$Um dragão que devora quem confunde dia, mês e trimestre. Cada escama é um carimbo de data.$q$, $q$Chronos dorme sobre o calendário do reino. Quem soma meses errados ou esquece um fim de semana vira cinza antes do próximo trimestre.$q$, $q$Chronos quer a linha do tempo do reino.

• Por mês (mes, no formato 'YYYY-MM'): o faturamento total.
• Por vendedor (seller_id): a data da primeira venda.
• Por vendedor (seller_id): quantos dias se passaram entre a primeira e a última venda.
• Por loja (store_id): quantas vendas aconteceram em fins de semana (sábado ou domingo).
• Por loja (store_id): o faturamento do 2º trimestre de 2026 (abril a junho).$q$, $q$dragon:sql:T+$q$, $q$kingdom$q$, $q$medium$q$, 100, 250, 100, $q$sql$q$, null),
  ($q$the-hydra$q$, $q$sql-subqueries$q$, $q$A Hidra Aninhada$q$, $q$Cada cabeça esconde outra consulta$q$, $q$Subqueries / IN / EXISTS / correlacionadas$q$, $q$Corte uma cabeça e outra pergunta nasce dentro dela. Só vence quem pensa em camadas.$q$, $q$A Hidra vive no fundo do poço das consultas. Suas cabeças respondem umas às outras: a média de um grupo, a existência de um registro, a ausência de outro.$q$, $q$A Hidra tem cinco cabeças.

1. Lista (uma coluna, product_id): produtos com preço unitário acima da média de preço de todos os produtos.
2. Lista (uma coluna, customer_id): clientes que nunca compraram nada.
3. Lista (uma coluna, seller_id): vendedores que venderam pelo menos um produto da categoria 'Artefatos'.
4. Por loja (store_id): quantas vendas da loja ficaram acima do ticket médio da PRÓPRIA loja.
5. Por cliente (customer_id): o gasto total, mas só para os clientes cujo gasto total supera a média de gasto entre os clientes que compraram.$q$, $q$serpent:sql:IN$q$, $q$kingdom$q$, $q$medium$q$, 100, 260, 100, $q$sql$q$, null),
  ($q$the-cartographer$q$, $q$sql-cte$q$, $q$O Cartógrafo$q$, $q$Autômato dos Mapas em Camadas$q$, $q$CTE / WITH / consultas em etapas$q$, $q$Uma máquina que desenha o reino em camadas. Ela exige que cada etapa do raciocínio tenha nome.$q$, $q$O Cartógrafo não aceita consultas em um bloco só. Cada mapa dele é feito de camadas nomeadas: primeiro o terreno, depois as estradas, por fim as cidades.$q$, $q$O Cartógrafo quer cinco mapas. Construa cada um em etapas (CTEs ajudam muito).

• Por loja (store_id): a participação da loja no faturamento total do reino, em % (0 a 100).
• Por vendedor (seller_id): a diferença entre o faturamento do vendedor e a média de faturamento dos vendedores da MESMA loja.
• Por categoria (category): o product_id do produto de maior faturamento da categoria.
• Por mês (mes, 'YYYY-MM'): quantos clientes fizeram a PRIMEIRA compra naquele mês.
• Por região (region): o faturamento médio por loja da região.$q$, $q$automaton:sql:WITH$q$, $q$kingdom$q$, $q$medium$q$, 100, 270, 105, $q$sql$q$, null),
  ($q$the-oracle$q$, $q$sql-window-functions$q$, $q$The Oracle$q$, $q$Vidente das Linhas do Tempo$q$, $q$WINDOW FUNCTIONS$q$, $q$Uma figura encapuzada que observa todas as linhas do tempo ao mesmo tempo. Ela vê cada venda e, ao mesmo tempo, o todo ao qual ela pertence.$q$, $q$The Oracle nunca agrupa. Ela enxerga cada registro sem perder de vista a janela que o cerca: o que veio antes, o que vem depois e o peso de cada momento no destino de quem o viveu.$q$, $q$O gerente do reino quer analisar o desempenho dos vendedores sem perder o detalhe de cada venda.

Para cada venda (sale_id), ele quer ver:
• o valor da venda (total);
• o total vendido pelo vendedor dessa venda, considerando todas as vendas dele;
• a posição da venda entre as vendas do mesmo vendedor (1 = venda de maior valor);
• o valor da venda anterior do mesmo vendedor, em ordem cronológica;
• a diferença entre a venda atual e a anterior;
• o percentual que a venda representa no total do vendedor (de 0 a 100).

Na primeira venda de cada vendedor não existe venda anterior: deixe vazio (NULL) ou 0 na venda anterior e na diferença.
O resultado deve ter uma linha por venda.$q$, $q$oracle$q$, $q$kingdom$q$, $q$hard$q$, 100, 300, 120, $q$sql$q$, null),
  ($q$the-counselor$q$, $q$sql-business$q$, $q$O Conselheiro$q$, $q$A Máscara do Conselho$q$, $q$SQL de negócio: KPIs, taxas, crescimento$q$, $q$Atrás da máscara, um estrategista que não aceita números sem significado. Ele pergunta o que importa para o negócio.$q$, $q$O Conselheiro sobreviveu a três reis porque nunca levou ao trono um número que não soubesse explicar. Ele não quer consultas: quer indicadores.$q$, $q$O Conselho quer o painel de indicadores do semestre.

• Por loja (store_id): a taxa de devolução, em % (vendas da loja que tiveram devolução / vendas da loja x 100).
• Por loja (store_id): o faturamento líquido (soma dos totais menos a soma dos reembolsos das devoluções da loja).
• Por nível (tier): o faturamento por cliente comprador (faturamento do nível / clientes do nível que compraram).
• Por categoria (category): o crescimento do 2º trimestre sobre o 1º, em % ((Q2 - Q1) / Q1 x 100).
• Por loja (store_id): o crescimento de junho sobre maio, em %.

Cuidado com JOINs que multiplicam linhas: o Conselheiro confere os totais.$q$, $q$mask:sql:KPI$q$, $q$kingdom$q$, $q$hard$q$, 100, 290, 110, $q$sql$q$, null),
  ($q$the-sovereign$q$, $q$sql-final-boss$q$, $q$O Soberano dos Registros$q$, $q$Rei Final do SQL Kingdom$q$, $q$Tudo: agregações, JOINs, CTEs, window functions e negócio$q$, $q$O guardião do trono. Ele reúne o poder de todos os bosses do reino em uma única batalha.$q$, $q$O Soberano foi o primeiro analista do reino e o último a ver os registros antes do grande apagão. Ele só entrega a coroa a quem consegue responder, sozinho, às perguntas que derrubaram todos os outros.$q$, $q$O Soberano exige o relatório definitivo do reino. Nenhuma dica de técnica: só perguntas de negócio.

• Por loja (store_id): o seller_id do vendedor campeão (maior faturamento na loja).
• Por mês (mes, 'YYYY-MM'): o faturamento acumulado do semestre até aquele mês (inclusive).
• Por cliente (customer_id), entre os que compraram: em quantos meses diferentes o cliente comprou.
• Por produto (product_id): a classe da curva ABC (Pareto) por faturamento. Ordene os produtos do maior para o menor faturamento e calcule o percentual acumulado ANTES de cada produto: classe 'A' se esse acumulado anterior for menor que 80%, 'B' se for menor que 95%, e 'C' nos outros casos.
• Por loja (store_id): o percentual de clientes da loja que compraram nela 2 vezes ou mais (0 a 100).$q$, $q$dragon:final:SQL$q$, $q$kingdom$q$, $q$hard$q$, 100, 500, 200, $q$sql$q$, null),
  ($q$serpent-of-indentation$q$, $q$py-basics$q$, $q$A Serpente da Indentação$q$, $q$Guardiã das Primeiras Raízes$q$, $q$Fundamentos de Python: funções, laços, dicionários$q$, $q$Uma serpente que se enrola em blocos de código. Um espaço fora do lugar e ela dá o bote.$q$, $q$A Serpente nasceu do primeiro script esquecido na floresta. Ela respeita quem escreve funções claras e despreza quem copia e cola a mesma conta dez vezes.$q$, $q$A Serpente quer ver se você domina o básico de Python sobre os dados da floresta (harvests, species, collectors).

• Por espécie (species_id): o preço por kg com a taxa de 10% da guilda (price_kg x 1,1).
• Por colheita (harvest_id): o porte, 'grande' quando kg for 8 ou mais e 'pequena' nos outros casos.
• Por coletor (collector_id): o nome em letras MAIÚSCULAS.
• Por espécie (species_id): quantos caracteres tem o nome.
• Uma lista (uma coluna) com as zonas que aparecem em harvests, sem repetição.

Deixe cada resposta em `resultado`. Envie quantas tentativas quiser.$q$, $q$serpent:python:def$q$, $q$forest$q$, $q$easy$q$, 100, 200, 80, $q$python$q$, null),
  ($q$column-golem$q$, $q$py-dataframes$q$, $q$O Golem das Colunas$q$, $q$Feito de Séries Empilhadas$q$, $q$DataFrames: seleção, colunas calculadas, inspeção$q$, $q$Cada bloco do golem é uma coluna. Selecione a errada e ele desaba sobre você.$q$, $q$O Golem foi montado com as primeiras planilhas da guilda. Ele só obedece a quem sabe exatamente qual coluna pegar e como criar uma nova.$q$, $q$O Golem testa sua leitura dos DataFrames da floresta.

• Por colheita (harvest_id): o valor efetivo por kg (value / kg).
• Por colheita (harvest_id): a taxa de 5% que a guilda cobra sobre value.
• Por coletor (collector_id): a guilda (guild).
• Por espécie (species_id): a categoria (category).
• Quantas linhas tem a tabela harvests (um número).$q$, $q$golem:python:df$q$, $q$forest$q$, $q$easy$q$, 100, 210, 85, $q$python$q$, null),
  ($q$sieve-witch$q$, $q$py-filters$q$, $q$A Bruxa da Peneira$q$, $q$Senhora das Máscaras Booleanas$q$, $q$Filtros: máscaras booleanas, isin, between, str.contains, isna$q$, $q$Ela peneira a floresta linha por linha. Quem esquece um parêntese vê a lista inteira virar pó.$q$, $q$A Bruxa costurou sua peneira com condições: & para "e", | para "ou", ~ para "não". Cada furo errado deixa passar uma linha que não devia.$q$, $q$A Bruxa quer cinco listas exatas, cada uma com UMA coluna (o id pedido). A ordem não importa.

1. harvest_id das colheitas do 'Vale Sombrio' com kg acima de 8.
2. species_id das espécies das categorias 'Fungo' ou 'Resina'.
3. harvest_id das colheitas feitas em março de 2026.
4. order_id dos pedidos ainda não entregues (delivered_on vazio).
5. collector_id dos coletores cujo nome contém "ar" (sem diferenciar maiúsculas).$q$, $q$witch:python:[?]$q$, $q$forest$q$, $q$easy$q$, 100, 220, 85, $q$python$q$, null),
  ($q$knight-of-order$q$, $q$py-sorting$q$, $q$O Cavaleiro da Ordem Natural$q$, $q$Juiz dos Rankings da Floresta$q$, $q$Ordenação: sort_values, nlargest, nsmallest, rank$q$, $q$Um cavaleiro de casca de árvore que só cede passagem a quem sabe quem vem primeiro.$q$, $q$Nos torneios da floresta, o Cavaleiro decide quem sobe ao pódio. Ele odeia rankings sem critério e listas cortadas no lugar errado.$q$, $q$O Cavaleiro exige cinco rankings.

1. Lista (uma coluna, species_id): as 3 espécies de maior preço por kg.
2. Lista (uma coluna, harvest_id): as 5 colheitas de maior valor (value).
3. Lista (uma coluna, collector_id): os 3 coletores mais antigos na guilda (joined_on).
4. Por espécie (species_id): a posição no ranking de preço por kg (1 = mais cara).
5. Lista (uma coluna, harvest_id): as 4 colheitas com menos kg na 'Clareira Dourada'.$q$, $q$knight:python:↓$q$, $q$forest$q$, $q$easy$q$, 100, 230, 90, $q$python$q$, null),
  ($q$aggregator-automaton$q$, $q$py-groupby$q$, $q$O Autômato Agregador$q$, $q$Máquina de Resumir a Floresta$q$, $q$groupby, agg, size, nunique$q$, $q$Uma engrenagem viva que transforma milhares de folhas em poucos números. Ela só respeita quem escolhe o nível certo de resumo.$q$, $q$O Autômato foi construído pela guilda para fechar o caixa de cada estação. Ele devora quem confunde contar linhas com contar valores diferentes.$q$, $q$O Autômato pede os resumos da temporada (tabela harvests).

• Por zona (zone): o total de kg colhido.
• Por coletor (collector_id): o número de colheitas.
• Por espécie (species_id): a média de kg por colheita.
• Por zona (zone): o valor médio por colheita (value).
• Por zona (zone): quantas espécies diferentes foram colhidas.$q$, $q$automaton:python:Σ$q$, $q$forest$q$, $q$medium$q$, 100, 250, 95, $q$python$q$, null),
  ($q$swamp-wraith$q$, $q$py-cleaning$q$, $q$O Espectro do Pântano$q$, $q$Feito de Registros Encharcados$q$, $q$Limpeza: duplicatas, nulos, strings, tipos$q$, $q$O caderno de campo caiu no pântano e virou este espectro. Cada dado sujo é uma parte do corpo dele.$q$, $q$Nomes em caixa alta, quilos escritos com vírgula, linhas copiadas duas vezes, notas que nunca foram dadas. O Espectro só se desfaz quando o caderno volta a ser confiável.$q$, $q$O caderno de campo (field_log) está um caos. Em todos os itens, primeiro remova as linhas duplicadas exatas. Padronize coletores com strip + title (ex.: "Ayla Musgo"), zonas com strip, espaços repetidos trocados por um só, title e "B. Norte" virando "Bosque Norte", e kg com strip, vírgula trocada por ponto e pd.to_numeric(errors="coerce").

• Quantas linhas duplicadas exatas existem no caderno (um número).
• Por coletor padronizado (collector): o total de kg válido.
• Por zona padronizada (zone): a média de kg válido.
• Por coletor padronizado (collector): quantos registros têm kg inválido (que virou nulo). Coletores sem nenhum inválido aparecem com 0.
• Por nota (quality, com nulos preenchidos como "sem nota"): o total de kg válido.$q$, $q$wraith:python:NaN$q$, $q$forest$q$, $q$medium$q$, 100, 260, 100, $q$python$q$, null),
  ($q$two-faced-mask$q$, $q$py-merge$q$, $q$A Máscara de Duas Faces$q$, $q$Guardiã das Junções$q$, $q$merge, how=, indicator, concat$q$, $q$Uma face olha para a esquerda, a outra para a direita. Quem junta as tabelas do jeito errado perde linhas sem perceber.$q$, $q$A Máscara une os registros da guilda: coletores, espécies e colheitas de dois anos. Ela sabe exatamente quem ficou de fora de cada junção.$q$, $q$A Máscara testa suas junções (harvests, species, collectors, harvests_2025).

• Por categoria (category): o valor total colhido (harvests com species).
• Por guilda (guild): o total de kg colhido (harvests com collectors).
• Lista (uma coluna, collector_id): coletores que não têm nenhuma colheita em harvests.
• Lista (uma coluna, species_id): espécies que aparecem em harvests mas não existem no catálogo species.
• Por zona (zone): o total de kg somando harvests e harvests_2025 (empilhe as duas tabelas).$q$, $q$mask:python:⋈$q$, $q$forest$q$, $q$medium$q$, 100, 270, 100, $q$python$q$, null),
  ($q$sap-serpent$q$, $q$py-dates$q$, $q$A Serpente de Seiva$q$, $q$A Que Marca as Estações$q$, $q$Datas: dt accessor, períodos, diferenças$q$, $q$Uma serpente cujos anéis são meses. Ela escorre devagar, mas nunca perde a conta dos dias.$q$, $q$A Serpente de Seiva mede o tempo pela resina que escorre das árvores. Quem confunde dias com meses fica preso nela para sempre.$q$, $q$A Serpente quer a linha do tempo da floresta (harvests e orders).

• Por mês (mes, no formato 'YYYY-MM'): o valor total colhido.
• Por pedido entregue (order_id): quantos dias se passaram entre ordered_on e delivered_on. Só pedidos com delivered_on preenchido.
• Por coletor (collector_id): a data da primeira colheita.
• Por status do pedido (status): a média de dias entre ordered_on e shipped_on, considerando só os pedidos já enviados.
• Por zona (zone): quantas colheitas aconteceram em sábado ou domingo.$q$, $q$serpent:python:dt$q$, $q$forest$q$, $q$medium$q$, 100, 280, 105, $q$python$q$, null),
  ($q$loom-golem$q$, $q$py-reshape$q$, $q$O Golem do Tear$q$, $q$Tecelão de Linhas e Colunas$q$, $q$pivot_table, crosstab, melt$q$, $q$Ele tece tabelas largas em compridas e compridas em largas. Quem perde o fio vira parte do tecido.$q$, $q$O Golem do Tear monta os quadros que o Conselho da floresta pendura na parede: zonas nas linhas, categorias nas colunas, nenhum buraco sem um zero.$q$, $q$O Golem quer uma tabela dinâmica: zonas nas linhas e categorias de espécie nas colunas, com a soma de kg (junte harvests com species; colheitas de espécies fora do catálogo ficam de fora; use 0 onde não houver colheita).

• Por zona (zone): kg de Fungo.
• Por zona (zone): kg de Erva.
• Por zona (zone): kg de Resina.
• Por zona (zone): kg de Fruto.

E uma tabela cruzada: por categoria (category), o número de colheitas no 'Bosque Norte'.$q$, $q$golem:python:⊞$q$, $q$forest$q$, $q$medium$q$, 100, 290, 110, $q$python$q$, null),
  ($q$python-final-boss$q$, $q$py-final$q$, $q$A Árvore-Mãe Corrompida$q$, $q$Guardiã Final da Python Forest$q$, $q$Tudo: limpeza, merge, groupby, datas e reshape em análise de negócio$q$, $q$A raiz de toda a floresta foi corrompida por dados sem dono. Só uma análise completa devolve a vida a ela.$q$, $q$A Árvore-Mãe guarda a memória de cada colheita, cada pedido e cada coletor. Para curá-la, você precisa responder ao Conselho sem nenhuma pista de qual função usar.$q$, $q$O Conselho da floresta quer o relatório final da temporada (jan-jun/2026).

• Por coletor (collector_id), entre os que colheram: a participação no valor total colhido, em % (0 a 100).
• Por zona (zone): o mês de maior valor colhido, no formato 'YYYY-MM'.
• Por espécie do catálogo (species_id de 1 a 12): o crescimento de kg do 2º trimestre (abr-jun) sobre o 1º (jan-mar), em %.
• Por cliente (client): quantos pedidos levaram mais de 7 dias entre ordered_on e delivered_on. Inclua todos os clientes, com 0 quando não houver.
• Por guilda (guild): o valor médio por colheita.$q$, $q$dragon:final:py$q$, $q$forest$q$, $q$hard$q$, 100, 500, 200, $q$python$q$, null),
  ($q$pbi-the-architect$q$, $q$pbi-model$q$, $q$The Architect$q$, $q$Construtor de Estrelas Tortas$q$, $q$Modelagem / star schema$q$, $q$Um golem de concreto e cabos que ergueu metade dos prédios de Power BI City. Todos parecem firmes, até alguém tentar filtrar alguma coisa.$q$, $q$The Architect liga qualquer tabela a qualquer tabela, em qualquer direção. Seus modelos funcionam na demonstração e desabam na primeira reunião de diretoria. Ele só cai diante de quem enxerga a estrela escondida no caos.$q$, $q$A rede Neon Mart importou para o Power BI a tabela de vendas e a tabela de lojas abaixo. O relatório "Vendas por Região" mostra uma linha estranha chamada "(Em branco)" e o diretor quer explicações.

Modelo atual:
• fVendas (tabela abaixo): uma linha por pedido.
• dLoja (no bloco de código): uma linha por loja, com a região.
• dProduto e dCalendario também existem e se ligam a fVendas.

Responda às perguntas do caso. Cada resposta certa causa 20 de dano.$q$, $q$golem:powerbi:PK$q$, null, $q$easy$q$, 100, 200, 80, $q$quiz$q$, $q${"table":{"caption":"fVendas","columns":["ID_Pedido","ID_Loja","ID_Produto","Valor"],"rows":[[1001,1,10,120],[1002,2,12,80],[1003,5,10,45],[1004,3,15,200],[1005,1,12,60],[1006,7,18,30],[1007,4,10,150],[1008,5,15,25]]},"code":{"language":"text","source":"dLoja\nID_Loja | Loja        | Regiao\n1       | Neon Centro | Sul\n2       | Neon Porto  | Sudeste\n3       | Neon Vale   | Sul\n4       | Neon Duna   | Nordeste"}}$q$::jsonb),
  ($q$pbi-the-alchemist$q$, $q$pbi-power-query$q$, $q$The Alchemist$q$, $q$Destiladora de Planilhas$q$, $q$Power Query / M$q$, $q$Uma bruxa que vive no subsolo da cidade, transformando planilhas tortas em tabelas limpas. Ou em veneno, quando alguém erra uma etapa.$q$, $q$Ninguém entrega dados limpos à The Alchemist. Ela recebe planilhas com meses nas colunas, células vazias e preços em outro arquivo, e exige que cada etapa aplicada seja feita com intenção.$q$, $q$O time comercial manda todo mês a planilha abaixo: uma linha por produto e uma coluna por mês com a quantidade vendida (célula vazia = null). Os preços vêm de outra consulta, Precos (no bloco de código), que só tem P01, P02 e P03.

Você escreveu esta consulta:
1. Fonte = planilha abaixo
2. Unpivot: selecionar Produto e "Transformar Outras Colunas em Linhas" (colunas Atributo e Valor, renomeadas para Mes e Qtd)
3. Mesclar com Precos por Produto, Junção Externa Esquerda, e expandir Preco
4. Coluna personalizada Receita = [Qtd] * [Preco]

Responda às perguntas do caso.$q$, $q$witch:powerbi:M$q$, null, $q$easy$q$, 100, 210, 85, $q$quiz$q$, $q${"table":{"caption":"Planilha Vendas_Trimestre (quantidades)","columns":["Produto","Jan","Fev","Mar"],"rows":[["P01",10,12,null],["P02",5,null,8],["P03",7,9,11],["P04",null,null,4]]},"code":{"language":"text","source":"Precos\nProduto | Preco\nP01     | 20\nP02     | 50\nP03     | 10\n\n// Etapas 2 a 4 em M\nUnpivot = Table.UnpivotOtherColumns(Fonte, {\"Produto\"}, \"Mes\", \"Qtd\"),\nMesclado = Table.NestedJoin(Unpivot, {\"Produto\"}, Precos, {\"Produto\"}, \"P\", JoinKind.LeftOuter),\nExpandido = Table.ExpandTableColumn(Mesclado, \"P\", {\"Preco\"}),\nReceita = Table.AddColumn(Expandido, \"Receita\", each [Qtd] * [Preco], type number)"}}$q$::jsonb),
  ($q$pbi-the-abacus$q$, $q$pbi-dax-basics$q$, $q$The Abacus$q$, $q$Autômato das Contas Tortas$q$, $q$DAX básico / medidas$q$, $q$Um autômato de bronze com mil contas girando no peito. Ele calcula rápido e erra com convicção sempre que alguém confunde coluna com medida.$q$, $q$The Abacus foi construído para somar o faturamento da cidade, mas alguém o programou com SUM onde deveria haver SUMX. Desde então ele multiplica médias, divide por zero e apresenta tudo em cartões bonitos.$q$, $q$A livraria-loja Prisma quer um painel com as medidas abaixo. A tabela fPedidos (abaixo) tem uma linha por pedido: quantidade, preço unitário e desconto (0,1 = 10%).

Medidas e colunas do modelo (bloco de código):
• Receita: SUMX linha a linha, considerando o desconto.
• Clientes: contagem distinta de clientes.
• Faixa: coluna calculada que marca pedidos de preço alto.

Responda às perguntas do caso. Valores podem ter até 2 casas decimais.$q$, $q$automaton:powerbi:Σ$q$, null, $q$medium$q$, 100, 230, 90, $q$quiz$q$, $q${"table":{"caption":"fPedidos","columns":["Pedido","Cliente","Categoria","Qtd","Preco","Desconto"],"rows":[["P1","Lia","Eletrônicos",1,1500,0],["P2","Rui","Livros",3,40,0],["P3","Lia","Livros",2,40,0.1],["P4","Mia","Eletrônicos",2,900,0.05],["P5","Rui","Eletrônicos",1,1500,0],["P6","Téo","Casa",4,75,0],["P7","Mia","Casa",1,75,0],["P8","Lia","Casa",2,75,0.2]]},"code":{"language":"dax","source":"Receita =\nSUMX ( fPedidos, fPedidos[Qtd] * fPedidos[Preco] * ( 1 - fPedidos[Desconto] ) )\n\nClientes = DISTINCTCOUNT ( fPedidos[Cliente] )\n\nReceita por Cliente = DIVIDE ( [Receita], [Clientes] )\n\n-- coluna calculada em fPedidos\nFaixa = IF ( fPedidos[Preco] >= 500, \"Premium\", \"Padrão\" )"}}$q$::jsonb),
  ($q$pbi-the-warden$q$, $q$pbi-calculate$q$, $q$The Warden$q$, $q$Carcereiro dos Contextos$q$, $q$CALCULATE / contexto de filtro$q$, $q$Um cavaleiro de armadura espelhada que decide quais filtros entram e quais saem de cada célula. Quem não entende o contexto fica preso para sempre numa matriz.$q$, $q$The Warden guarda a prisão de CALCULATE. Ele substitui filtros sem avisar, apaga segmentadores com ALL e ri dos analistas que esperavam ver outro número no total.$q$, $q$A marca de moda Vértice tem a matriz abaixo: linhas = dCanal[Canal], colunas = dProduto[Categoria]. Para simplificar, a fato fVendas tem exatamente estas 6 linhas (uma por canal e categoria), ligadas a dCanal e dProduto por relacionamentos 1:* com filtro único.

As medidas estão no bloco de código. Responda às perguntas; percentuais com 2 casas (ex.: 12.34).$q$, $q$knight:powerbi:CALC$q$, null, $q$medium$q$, 100, 240, 95, $q$quiz$q$, $q${"table":{"caption":"fVendas (6 linhas)","columns":["Canal","Categoria","Valor"],"rows":[["Loja Física","Roupas",400],["Loja Física","Calçados",300],["Loja Física","Acessórios",100],["E-commerce","Roupas",600],["E-commerce","Calçados",200],["E-commerce","Acessórios",400]]},"code":{"language":"dax","source":"Vendas = SUM ( fVendas[Valor] )\n\nVendas Roupas =\nCALCULATE ( [Vendas], dProduto[Categoria] = \"Roupas\" )\n\n% no Canal =\nDIVIDE ( [Vendas], CALCULATE ( [Vendas], ALL ( dProduto[Categoria] ) ) )\n\n% Total =\nDIVIDE ( [Vendas], CALCULATE ( [Vendas], REMOVEFILTERS () ) )\n\nVendas Grandes =\nCALCULATE ( [Vendas], FILTER ( fVendas, fVendas[Valor] >= 300 ) )"}}$q$::jsonb),
  ($q$pbi-the-chronomancer$q$, $q$pbi-time$q$, $q$The Chronomancer$q$, $q$Espectro do Ano Anterior$q$, $q$Inteligência de tempo$q$, $q$Um espectro que vive entre dois anos ao mesmo tempo. Ele compara tudo com o passado e embaralha os calendários de quem não marcou a tabela de datas.$q$, $q$The Chronomancer acumula meses como quem acumula almas. Quem confunde acumulado com mensal, ou ano civil com ano fiscal, vira mais um ponto no gráfico dele.$q$, $q$A cafeteria Ampulheta tem uma dCalendario contínua (2024 e 2025 completos), marcada como tabela de datas e ligada a fVendas[Data]. A tabela abaixo mostra [Vendas] por mês.

As medidas de tempo estão no bloco de código. Responda às perguntas; percentuais em % com 2 casas (ex.: -3.25).$q$, $q$wraith:powerbi:YTD$q$, null, $q$medium$q$, 100, 260, 100, $q$quiz$q$, $q${"table":{"caption":"[Vendas] por mês (em milhares)","columns":["Mês","2024","2025"],"rows":[["Jan",200,230],["Fev",180,190],["Mar",220,260],["Abr",240,228],["Mai",210,252],["Jun",250,300]]},"code":{"language":"dax","source":"Vendas YTD = TOTALYTD ( [Vendas], dCalendario[Data] )\n\nVendas LY = CALCULATE ( [Vendas], SAMEPERIODLASTYEAR ( dCalendario[Data] ) )\n\nVendas YTD LY =\nCALCULATE ( [Vendas YTD], SAMEPERIODLASTYEAR ( dCalendario[Data] ) )\n\nYoY % = DIVIDE ( [Vendas] - [Vendas LY], [Vendas LY] )\n\nMedia Movel 3M =\nCALCULATE (\n    AVERAGEX ( VALUES ( dCalendario[AnoMes] ), [Vendas] ),\n    DATESINPERIOD ( dCalendario[Data], MAX ( dCalendario[Data] ), -3, MONTH )\n)"}}$q$::jsonb),
  ($q$pbi-the-mirage$q$, $q$pbi-visuals$q$, $q$The Mirage$q$, $q$Máscara dos Gráficos Mentirosos$q$, $q$Visuais e interações$q$, $q$Uma máscara flutuante que projeta gráficos lindos e enganosos nos telões da cidade. Pizza com 14 fatias, cores que somem para daltônicos, totais que escondem problemas.$q$, $q$The Mirage não mente com números: mente com escolhas. O visual errado, o nível de detalhe errado, a interação esquecida. Só quem escolhe com intenção enxerga através da máscara.$q$, $q$A varejista Lumen tem a tabela abaixo (Vendas e Meta por subcategoria em 2025) e um relatório com: gráfico de barras com hierarquia Categoria > Subcategoria (drill), formatação condicional em vermelho quando Atingimento < 100% (Atingimento = Vendas / Meta), um segmentador de Categoria e um cartão "Vendas da empresa".

Responda às perguntas do caso.$q$, $q$mask:powerbi:VIS$q$, null, $q$medium$q$, 100, 270, 105, $q$quiz$q$, $q${"table":{"caption":"Vendas x Meta 2025","columns":["Categoria","Subcategoria","Vendas","Meta"],"rows":[["Eletro","TV",500,450],["Eletro","Áudio",200,260],["Casa","Móveis",350,300],["Casa","Decoração",150,200],["Moda","Calçados",300,280]]}}$q$::jsonb),
  ($q$pbi-the-herald$q$, $q$pbi-storytelling$q$, $q$The Herald$q$, $q$Dragão do Conselho$q$, $q$Storytelling, performance e RLS$q$, $q$Um dragão que guarda a sala do conselho no topo da cidade. Ele só deixa passar dashboards que contam uma história clara, carregam rápido e mostram a cada um só o que lhe cabe.$q$, $q$The Herald já queimou relatórios com 40 colunas, títulos genéricos e gerentes vendo dados de outras regiões. Ele exige três coisas: mensagem, velocidade e sigilo.$q$, $q$A rede Farol vai publicar o painel de vendas no serviço do Power BI. Cada gerente regional deve ver apenas a sua região, via RLS dinâmica.

• A tabela abaixo resume as vendas por loja (dLoja ligada a fVendas, 1:*, filtro único).
• dAcesso (bloco de código) diz quais regiões cada e-mail pode ver. Ela não se relaciona com o modelo: é usada só pela regra de RLS.
• A regra da função "Gerentes" está aplicada em dLoja.

Responda às perguntas; percentuais em % com 2 casas.$q$, $q$dragon:powerbi:RLS$q$, null, $q$hard$q$, 100, 290, 115, $q$quiz$q$, $q${"table":{"caption":"Vendas por loja","columns":["Loja","Regiao","Vendas"],"rows":[["L1","Sul",400],["L2","Sul",250],["L3","Norte",300],["L4","Norte",150],["L5","Leste",500]]},"code":{"language":"dax","source":"-- dAcesso\n-- Email             | Regiao\n-- ana@farol.com     | Sul\n-- bia@farol.com     | Norte\n-- caio@farol.com    | Leste\n-- dani@farol.com    | Sul\n-- dani@farol.com    | Norte\n\n-- Regra da função \"Gerentes\" na tabela dLoja\ndLoja[Regiao]\n    IN CALCULATETABLE (\n        VALUES ( dAcesso[Regiao] ),\n        dAcesso[Email] = USERPRINCIPALNAME ()\n    )\n\n-- Medidas\nVendas = SUM ( fVendas[Valor] )\n% da Rede = DIVIDE ( [Vendas], CALCULATE ( [Vendas], ALL ( dLoja ) ) )"}}$q$::jsonb),
  ($q$powerbi-final-boss$q$, $q$pbi-final$q$, $q$The Mayor$q$, $q$Prefeito Eterno de Power BI City$q$, $q$Caso integrado: modelo, DAX, tempo e RLS$q$, $q$Uma serpente de luz que se enrola em todos os prédios da cidade. Ela governa o modelo, as medidas, o calendário e as permissões, e cobra de quem chega ao topo tudo o que foi aprendido no caminho.$q$, $q$The Mayor nunca perdeu uma reunião de resultados. Ele sabe onde cada número nasce e para onde cada filtro corre. Para tomar a cidade, você terá de explicar o painel inteiro dele: do relacionamento quebrado ao último percentual.$q$, $q$A rede de cafeterias Aurora pediu a revisão completa do painel antes da reunião anual.

Modelo:
• fVendas (resumo abaixo, uma linha por loja e mês) ligada a dLoja por ID_Loja (1:*, filtro único) e a dCalendario por Data (dCalendario contínua, marcada como tabela de datas, cobre 2024 e 2025).
• dLoja tem apenas L1 (Sul), L2 (Norte) e L3 (Norte). A loja L4 abriu em fevereiro de 2025 e ainda não foi cadastrada.
• Existe a função de RLS "Norte" com a regra dLoja[Regiao] = "Norte".

As medidas estão no bloco de código. Responda às perguntas; percentuais em % com 2 casas.$q$, $q$serpent:final:DAX$q$, null, $q$hard$q$, 100, 500, 200, $q$quiz$q$, $q${"table":{"caption":"fVendas (resumo por loja e mês)","columns":["Ano","Mes","ID_Loja","Vendas"],"rows":[[2024,"Jan","L1",100],[2024,"Jan","L2",80],[2024,"Fev","L1",120],[2024,"Fev","L2",90],[2024,"Fev","L3",50],[2025,"Jan","L1",130],[2025,"Jan","L2",70],[2025,"Jan","L3",40],[2025,"Fev","L1",150],[2025,"Fev","L2",100],[2025,"Fev","L3",60],[2025,"Fev","L4",30]]},"code":{"language":"dax","source":"Vendas = SUM ( fVendas[Vendas] )\n\nVendas YTD = TOTALYTD ( [Vendas], dCalendario[Data] )\n\nVendas LY = CALCULATE ( [Vendas], SAMEPERIODLASTYEAR ( dCalendario[Data] ) )\n\nYoY % = DIVIDE ( [Vendas] - [Vendas LY], [Vendas LY] )\n\n% da Regiao =\nDIVIDE ( [Vendas], CALCULATE ( [Vendas], ALL ( dLoja[Regiao] ) ) )"}}$q$::jsonb),
  ($q$proj-scope-wraith$q$, $q$proj-planning$q$, $q$The Scope Wraith$q$, $q$Devorador de Pedidos Vagos$q$, $q$Pergunta de negócio, métricas e escopo$q$, $q$Um espectro que se alimenta de pedidos vagos como "quero um dashboard com tudo". Cada projeto sem pergunta clara engorda sua névoa.$q$, $q$Dizem que The Scope Wraith já foi um analista brilhante que aceitou todos os pedidos de todos os stakeholders ao mesmo tempo. Nunca entregou nada. Hoje ele sussurra "só mais um gráfico" no ouvido de quem começa um projeto sem plano.$q$, $q$A diretora comercial da Casa Lumen, um e-commerce de artigos para casa, mandou a seguinte mensagem:

"Preciso de um dashboard com tudo sobre vendas. A receita até subiu, mas sinto que os clientes não estão voltando. Quero algo para a reunião de planejamento do T3, daqui a 4 semanas."

Você conversou com ela e descobriu que a decisão em jogo é onde investir o orçamento de CRM do próximo trimestre (programa de fidelidade, cupons de recompra ou campanha de aquisição). O time de dados entregou o resumo trimestral da tabela abaixo.

Responda às perguntas do caso. Cada resposta correta causa 20 de dano.$q$, $q$wraith:project:?$q$, null, $q$medium$q$, 100, 200, 80, $q$quiz$q$, $q${"table":{"caption":"Resumo trimestral (Casa Lumen)","columns":["Trimestre","Clientes ativos","Clientes com 2+ pedidos","Pedidos","Receita (R$)"],"rows":[["T1 2026",2400,744,3360,412800],["T2 2026",2600,702,3510,429000]]}}$q$::jsonb),
  ($q$proj-corrupted-ledger$q$, $q$proj-data$q$, $q$The Corrupted Ledger$q$, $q$Golem dos Registros Quebrados$q$, $q$Qualidade de dados e dicionário de dados$q$, $q$Um golem feito de planilhas mal exportadas. Cada linha duplicada é uma pedra a mais em seu corpo; cada nulo, uma rachadura por onde ele enxerga.$q$, $q$The Corrupted Ledger nasceu quando um analista apressado juntou três exportações de sistemas diferentes sem olhar o que havia dentro. Desde então, ele protege a mentira de que "os dados já vêm prontos".$q$, $q$Você recebeu uma amostra do extrato de pedidos de março de uma rede de lojas, exportado do ERP para CSV. Antes de qualquer análise, precisa avaliar a qualidade dos dados e registrar o que encontrou.

A chave de negócio esperada é pedido_id (um pedido por linha). valor_total deveria ser qtd x preço unitário, já com descontos.

Responda às perguntas. Cada resposta correta causa 20 de dano.$q$, $q$golem:project:NULL$q$, null, $q$medium$q$, 100, 220, 90, $q$quiz$q$, $q${"table":{"caption":"pedidos_marco.csv (amostra)","columns":["pedido_id","data","cliente_id","cidade","qtd","valor_total"],"rows":[[1001,"2026-03-02","C17","São Paulo",2,180],[1002,"2026-03-02","C08","sao paulo",1,95],[1003,"2026-03-03",null,"Campinas",3,210],[1003,"2026-03-03",null,"Campinas",3,210],[1004,"2026-03-04","C21","SP",-1,-95],[1005,"2026-13-04","C17","São Paulo",1,120],[1006,"2026-03-05","C30","Santos",4,360],[1007,"2026-03-05","C08","São Paulo",2,0]]}}$q$::jsonb),
  ($q$proj-insight-automaton$q$, $q$proj-analysis$q$, $q$The Insight Automaton$q$, $q$Máquina que Separa Ruído de Sinal$q$, $q$Análise de negócio com SQL$q$, $q$Um autômato de engrenagens de bronze que só aceita conclusões sustentadas por números. Achismos fazem suas engrenagens travarem e cuspirem faíscas.$q$, $q$Construído pelos contadores de Eldoria para auditar relatórios, The Insight Automaton se voltou contra os próprios criadores quando percebeu que eles apresentavam faturamento bruto como se fosse lucro.$q$, $q$O conselho de Eldoria vai decidir onde investir no segundo semestre e pediu a você a análise que sustenta a decisão. Use as tabelas sales, returns, products, customers e stores.

O conselho quer:
• por loja (store_id): o faturamento líquido, isto é, a soma de total das vendas menos a soma dos reembolsos (refund) das devoluções dessas vendas;
• por loja (store_id): a taxa de reembolso, em percentual de 0 a 100 = 100 x reembolsos / faturamento bruto;
• por categoria de produto (coluna category): o faturamento bruto;
• por mês (coluna mes, no formato 'YYYY-MM', ex.: '2026-01'): o faturamento bruto;
• por nível de fidelidade do cliente (coluna tier): o faturamento bruto.

Uma devolução se liga à venda por sale_id; cada venda tem no máximo uma devolução. Lojas sem reembolso têm taxa 0. Você pode enviar várias consultas; cada informação correta causa dano.$q$, $q$automaton:project:SUM$q$, $q$kingdom$q$, $q$medium$q$, 100, 250, 100, $q$sql$q$, null),
  ($q$proj-vanity-mask$q$, $q$proj-dashboard$q$, $q$The Vanity Mask$q$, $q$Senhora das Métricas de Vaidade$q$, $q$KPIs, visualização e layout de dashboard$q$, $q$Uma máscara dourada coberta de gráficos de pizza 3D. Ela encanta diretores com cores e animações, enquanto as decisões apodrecem por trás do brilho.$q$, $q$The Vanity Mask colecionou mil dashboards que ninguém abria depois da primeira semana. Ela sabe que um painel bonito sem pergunta é só um quadro na parede.$q$, $q$A diretoria de uma distribuidora pediu um dashboard mensal de vendas por região. O primeiro rascunho tem 14 visuais em uma página: 3 gráficos de pizza 3D, um velocímetro por região, uma tabela com 40 colunas e nenhum comparativo com a meta. O diretor comercial reclamou: "abro e não sei se estamos bem ou mal".

Você vai refazer o painel. Os dados de junho estão abaixo. Atingimento da meta = receita / meta x 100.

Responda às perguntas. Cada resposta correta causa 20 de dano.$q$, $q$mask:project:KPI$q$, null, $q$medium$q$, 100, 270, 105, $q$quiz$q$, $q${"table":{"caption":"Junho 2026 por região","columns":["Região","Receita (R$)","Meta (R$)","Pedidos"],"rows":[["Norte",520000,500000,4000],["Sul",380000,450000,3100],["Leste",610000,600000,5300],["Oeste",290000,300000,2600]]}}$q$::jsonb),
  ($q$portfolio-boss$q$, $q$proj-portfolio$q$, $q$The Forgotten Repository$q$, $q$Serpente dos Commits Perdidos$q$, $q$README, Git/GitHub e publicação$q$, $q$Uma serpente que se enrola em repositórios abandonados: notebooks chamados Untitled, chaves de API expostas e READMEs vazios. Recrutadores passam por ela e nunca voltam.$q$, $q$The Forgotten Repository guarda milhares de projetos bons que ninguém viu. Ela se alimenta do medo de publicar e da pressa de publicar sem revisar.$q$, $q$Uma colega vai mandar o link do projeto "analise-vendas" para uma vaga de analista júnior amanhã e pediu sua revisão. Este é o estado atual do repositório e do README:

O repositório já está público há 2 dias. Responda às perguntas da revisão. Cada resposta correta causa 20 de dano.$q$, $q$serpent:project:git$q$, null, $q$hard$q$, 100, 300, 120, $q$quiz$q$, $q${"code":{"language":"text","source":"analise-vendas/\n├── .env                      # DB_PASSWORD=Sup3rS3cret\n├── Untitled3.ipynb\n├── analise_final_v2_AGORA_VAI.ipynb\n├── clientes_completo.csv     # nome, CPF, telefone, e-mail (120 mil linhas)\n├── dashboard.pbix\n└── README.md\n\n--- README.md ---\n# analise-vendas\nProjeto de análise de dados.\nRodar o notebook.\n\n--- git log --oneline ---\na91f3c2 update\n7be0d14 update\n19c44e8 asdf\n0f2ab77 first commit"}}$q$::jsonb),
  ($q$project-final-boss$q$, $q$proj-final$q$, $q$The Realm Devourer$q$, $q$Dragão do Projeto Sem Fim$q$, $q$Projeto de dados ponta a ponta$q$, $q$O dragão que devora projetos pela metade: análises sem pergunta, dashboards sem decisão e repositórios sem README. Só um projeto completo, do problema à publicação, consegue feri-lo.$q$, $q$Diz a lenda que cada projeto abandonado no meio vira uma escama de The Realm Devourer. Ele é imenso. Para vencê-lo, o aventureiro precisa provar que sabe ir do pedido vago à recomendação publicada.$q$, $q$O Clube Grão, um clube de assinatura de café, contratou você para um projeto completo. A CEO disse: "estamos perdendo assinantes e não sei onde agir primeiro". A decisão é qual plano deve receber o orçamento de retenção do próximo trimestre.

Você extraiu os dados de setembro (tabela). Churn mensal = cancelamentos / assinantes no início do mês. Receita mensal recorrente (MRR) perdida = cancelamentos x mensalidade.

Responda às perguntas, cobrindo o projeto inteiro. Cada resposta correta causa 20 de dano.$q$, $q$dragon:final:END$q$, null, $q$hard$q$, 100, 500, 200, $q$quiz$q$, $q${"table":{"caption":"Clube Grão — setembro 2026","columns":["Plano","Assinantes no início","Cancelamentos","Mensalidade (R$)"],"rows":[["Básico",4000,360,49.9],["Plus",2500,125,79.9],["Premium",1000,30,129.9]]}}$q$::jsonb),
  ($q$en-lexicon-wraith$q$, $q$en-vocabulary$q$, $q$The Lexicon Wraith$q$, $q$Devorador de Significados$q$, $q$Vocabulário técnico de dados e falsos cognatos$q$, $q$Um espectro feito de palavras mal traduzidas. Ele sussurra "eventually" e o aventureiro entende "talvez"; diz "actually" e ouvem "atualmente".$q$, $q$Contam que o Wraith nasceu de mil reuniões em que ninguém teve coragem de perguntar o que um termo significava. Cada mal-entendido o deixou mais forte.$q$, $q$Você acaba de entrar num time de dados internacional. Sua líder, Laura, postou a mensagem abaixo no canal do time no Slack. O Wraith vai testar se você entendeu exatamente o que ela disse, sem cair nos falsos cognatos.

Leia o texto e responda cada pergunta. Cada resposta correta causa dano ao boss.$q$, $q$wraith:english:ABC$q$, null, $q$easy$q$, 100, 200, 80, $q$quiz$q$, $q${"text":"Laura (Data Lead) — #data-team\n\nHi team! Quick update on the churn project.\n\nThe pipeline broke last night because the upstream API changed its schema, so yesterday's data is missing from the daily_orders table. Eventually we'll backfill it, but for now please don't use that table in any report.\n\nAlso, I noticed a few outliers in the order_value column: some orders above $50,000, which is weird for a retail store whose average order is around $80. Can someone look into it?\n\nOur main stakeholder, the CFO, wants the KPI report by Friday. Actually, she asked for one extra metric: retention rate by cohort.\n\nThanks!"}$q$::jsonb),
  ($q$en-changelog-golem$q$, $q$en-reading$q$, $q$The Changelog Golem$q$, $q$Guardião das Notas de Versão$q$, $q$Leitura de documentação técnica$q$, $q$Um colosso de pedra gravado com notas de versão. Quem atualiza uma biblioteca sem ler o que está escrito nele vê o pipeline desmoronar.$q$, $q$O Golem não ataca: ele apenas espera. Mais cedo ou mais tarde, alguém roda "pip install --upgrade" numa sexta-feira à tarde sem ler o changelog.$q$, $q$Seu time usa a biblioteca fictícia tablekit no pipeline de vendas. O servidor roda Python 3.9 e o código tem estas linhas:

    t = read_table('vendas.csv', sep=';')
    t.to_excel('relatorio.xlsx')
    resultado = t.merge(clientes)   # tabelas com ~50 milhões de linhas

Alguém propôs atualizar para a tablekit 3.0.0. Leia as notas de versão e responda o que vai acontecer.$q$, $q$golem:english:v3.0$q$, null, $q$medium$q$, 100, 220, 85, $q$quiz$q$, $q${"code":{"language":"text","source":"## tablekit 3.0.0 (2026-09-01)\n\n### Breaking changes\n- read_table() no longer accepts the \"sep\" argument. Use \"delimiter\" instead.\n- Python 3.8 and 3.9 are no longer supported. The minimum version is now 3.10.\n\n### Deprecations\n- Table.to_excel() is deprecated and will be removed in 4.0.\n  Use Table.export(format=\"xlsx\") instead.\n\n### Fixes\n- Fixed a bug where dropna() ignored the \"subset\" argument on empty tables.\n\n### Known issues\n- merge() may be up to 2x slower on tables with more than 10 million rows.\n  A fix is planned for 3.0.1."}}$q$::jsonb),
  ($q$en-inbox-serpent$q$, $q$en-emails$q$, $q$The Inbox Serpent$q$, $q$A Caixa de Entrada Sem Fim$q$, $q$E-mails de trabalho, prazos e tom$q$, $q$Uma serpente que se enrola em threads intermináveis. Cada resposta mal escrita gera mais três e-mails, e ela cresce mais um anel.$q$, $q$A Serpente se alimenta de "reply all" desnecessários, prazos mal lidos e respostas defensivas. Só um e-mail claro, educado e no prazo a faz recuar.$q$, $q$Você é Lucas, analista de dados. Na segunda de manhã chega o e-mail abaixo do Head of Sales. Ele está irritado e com pressa.

Entenda o pedido, o prazo e quem precisa entrar na conversa, e escolha a melhor forma de responder.$q$, $q$serpent:english:@$q$, null, $q$medium$q$, 100, 240, 90, $q$quiz$q$, $q${"text":"From: Mark Turner (Head of Sales)\nTo: Lucas Silva\nSubject: Weekly report vs CRM - numbers don't match\n\nHi Lucas,\n\nThe numbers in the weekly report don't match the CRM. The report says we closed 412 deals in August, but the CRM shows 398.\n\nI'm presenting to the board next Monday at 10 a.m., so I need this sorted out by Friday noon at the latest. Can you look into it and get back to me?\n\nAlso, please loop in Priya from Finance, since she owns the revenue figures.\n\nThanks,\nMark"}$q$::jsonb),
  ($q$en-boardroom-mask$q$, $q$en-meetings$q$, $q$The Boardroom Mask$q$, $q$O Rosto Impassível do Conselho$q$, $q$Apresentar resultados e descrever tendências$q$, $q$Uma máscara sem expressão que preside o conselho. Ela não reage a slides bonitos: só a frases precisas sobre o que os números mostram.$q$, $q$Dizem que por trás da Máscara há um diretor que já ouviu "the numbers went up a lot" vezes demais. Agora ele exige percentuais, pontos percentuais e verbos certos.$q$, $q$Você vai apresentar os resultados do ano ao board de uma startup de assinaturas. A tabela abaixo está no seu slide principal.

Responda as perguntas da Máscara usando o vocabulário certo para tendências e comparações. Percentuais podem ser digitados com ou sem o símbolo %.$q$, $q$mask:english:KPI$q$, null, $q$medium$q$, 100, 260, 95, $q$quiz$q$, $q${"table":{"caption":"Annual results by quarter","columns":["Quarter","Revenue ($k)","Active users","Churn rate"],"rows":[["Q1",800,10000,"5.0%"],["Q2",920,11500,"4.0%"],["Q3",900,12400,"4.5%"],["Q4",1150,13000,"3.5%"]]}}$q$::jsonb),
  ($q$en-syntax-automaton$q$, $q$en-grammar$q$, $q$The Syntax Automaton$q$, $q$A Máquina que Corrige$q$, $q$Gramática de relatórios$q$, $q$Um autômato de engrenagens que lê cada relatório com uma lupa. Para cada erro de gramática, uma engrenagem gira e o texto inteiro perde credibilidade.$q$, $q$Foi construído por um editor que cansou de ver "since six months" em relatórios trimestrais. Ele não descansa até cada verbo estar no tempo certo.$q$, $q$Antes de enviar o relatório mensal para a matriz em Londres, você pediu a um colega para revisar o rascunho. Ele marcou cinco frases com erro.

Corrija cada uma. Nas perguntas abertas, escreva só a palavra ou forma verbal corrigida.$q$, $q$automaton:english:Aa$q$, null, $q$medium$q$, 100, 270, 100, $q$quiz$q$, $q${"text":"DRAFT - Monthly churn report\n\n(1) Last month, the churn rate has decreased from 6% to 4.8%.\n(2) The decrease was mainly drove by the new onboarding flow, which launched on March 3.\n(3) We have been tracking this metric since six months.\n(4) If the trend continues, we reach our annual target in October.\n(5) Less customers contacted support in April than in March."}$q$::jsonb),
  ($q$en-behavioral-witch$q$, $q$en-interview$q$, $q$The Behavioral Witch$q$, $q$A Feiticeira das Perguntas Comportamentais$q$, $q$Entrevista em inglês e método STAR$q$, $q$Uma feiticeira que lê histórias como quem lê cartas de tarô. Ela sabe quando uma resposta não tem resultado, quando o candidato diz "we" demais e quando ele está enrolando.$q$, $q$Seu feitiço favorito é "Tell me about a time when...". Candidatos sem uma história estruturada ficam presos no próprio silêncio.$q$, $q$Você está treinando para uma entrevista e gravou sua resposta para a pergunta comportamental "Tell me about a time you dealt with a difficult stakeholder." A transcrição está abaixo.

A Feiticeira vai analisar a estrutura da sua história e testar como você lida com as perguntas seguintes.$q$, $q$witch:english:STAR$q$, null, $q$medium$q$, 100, 280, 110, $q$quiz$q$, $q${"text":"Candidate:\n\"Last year, I was the only analyst supporting the marketing team at an e-commerce company. The marketing director wanted a new campaign dashboard in one week, but the data from our two ad platforms didn't match, and she was frustrated with the delays.\n\nFirst, I scheduled a 15-minute call to understand which decisions the dashboard would support. Then I proposed delivering a first version with only the platform we trusted, and I documented the discrepancy so everyone knew the limitation. I also set up a weekly check-in with her.\n\nWe delivered the first version in five days. After I reconciled the two sources, the second version reduced manual reporting by 6 hours per week, and the director started using the dashboard in her Monday meetings.\""}$q$::jsonb),
  ($q$interview-boss$q$, $q$en-final$q$, $q$The Hiring Dragon$q$, $q$Senhor da Última Entrevista$q$, $q$Entrevista completa em inglês para Data Analyst$q$, $q$O dragão que guarda a última porta do English World. Ele conduz a entrevista inteira em inglês: apresentação, requisitos, raciocínio com números, histórias e perguntas finais.$q$, $q$Do alto da torre, o Dragão já entrevistou milhares de analistas. Ele não procura inglês perfeito: procura clareza, honestidade e números certos. Quem passa por ele recebe a oferta.$q$, $q$Esta é a entrevista final para a vaga abaixo, com uma empresa americana. A entrevistadora é Rachel, Analytics Manager. Leia a descrição da vaga e responda cada momento da entrevista.

Você tem 2 anos de experiência com SQL e Power BI, usa Python em análises e nunca trabalhou com dbt.$q$, $q$dragon:final:HIRE$q$, null, $q$hard$q$, 100, 500, 200, $q$quiz$q$, $q${"text":"JOB POSTING - Data Analyst (Mid-level) - Remote (LATAM)\n\nAbout the role: You will partner with Product and Marketing to turn data into decisions.\n\nRequirements:\n- 2+ years of experience with SQL\n- Experience with Python or R\n- Power BI or Tableau\n- Advanced English for daily communication with US stakeholders\n\nNice to have:\n- dbt\n- A/B testing\n\nINTERVIEW (excerpts)\n\nRachel: \"Let's start. Tell me about yourself.\"\nRachel: \"I see dbt in our posting. Have you used it?\"\nRachel: \"Quick one: our weekly active users went from 40,000 to 34,000 last month. What's the percentage decrease?\"\nRachel: \"Tell me about a time your analysis was wrong.\"\nRachel: \"We'd like someone to start soon. How much notice do you need to give your current employer?\""}$q$::jsonb),
  ($q$the-empty-profile$q$, $q$car-github$q$, $q$O Perfil Vazio$q$, $q$Golem dos Repositórios Sem Nome$q$, $q$GitHub como vitrine profissional$q$, $q$Um golem feito de repositórios "teste1", forks esquecidos e quadradinhos verdes sem significado.$q$, $q$Recrutadores abrem o perfil, veem o Perfil Vazio e fecham a aba em 10 segundos. Derrote-o e seu GitHub passa a falar por você.$q$, $q$Uma recrutadora técnica vai olhar o GitHub do Rafael, candidato a analista de dados júnior, por 60 segundos. Este é o perfil hoje. Responda à revisão.$q$, $q$golem:career:GIT$q$, null, $q$medium$q$, 100, 220, 85, $q$quiz$q$, $q${"code":{"language":"text","source":"github.com/rafa-2003\nBio: (vazia)    Foto: avatar padrão    README de perfil: não existe\n\nPinned (fixados): nenhum\nRepositórios públicos (10):\n  teste1, teste2, aula-python-3, Untitled, curso-sql-modulo-4,\n  fork-de-awesome-python (fork sem alterações),\n  analise-vendas-ecommerce   (README completo, SQL + Power BI, 34 commits)\n  churn-telecom              (notebook + README com conclusões, 21 commits)\n  dashboard-rh-powerbi       (README com prints, 12 commits)\n  meu-site                   (HTML de 2019)\n\nÚltimo commit: há 3 dias (analise-vendas-ecommerce)"}}$q$::jsonb),
  ($q$the-ats-sentinel$q$, $q$car-resume$q$, $q$A Sentinela ATS$q$, $q$Autômato que Lê Currículos$q$, $q$Currículo, ATS e bullets de impacto$q$, $q$Uma máquina que filtra currículos antes de qualquer humano. Ela não entende colunas criativas nem frases vagas.$q$, $q$A Sentinela guarda a porta de milhares de vagas. Ela não é cruel: só procura as palavras certas, em um formato que consiga ler.$q$, $q$A Camila vai se candidatar à vaga abaixo. Leia a vaga e o trecho do currículo e responda à Sentinela.$q$, $q$automaton:career:ATS$q$, null, $q$medium$q$, 100, 240, 90, $q$quiz$q$, $q${"text":"**Vaga: Analista de Dados Júnior (Varejo)**\nRequisitos: SQL, Python, Power BI, Excel, Git e noções de estatística. Diferencial: experiência com indicadores de vendas.\n\n**Currículo da Camila (trecho)**\nFormato: PDF em duas colunas, com ícones e barras de nível (\"SQL ●●●●○\").\nHabilidades: SQL, Excel avançado, Power BI.\nExperiência: Assistente Comercial, Loja Aurora (2023-2025)\n• Responsável por relatórios.\n• Criei um dashboard de vendas no Power BI que reduziu o fechamento mensal de 6 horas para 1h30."}$q$::jsonb),
  ($q$the-silent-network$q$, $q$car-linkedin$q$, $q$A Rede Silenciosa$q$, $q$Máscara das Conexões Sem Resposta$q$, $q$LinkedIn, networking e mensagens$q$, $q$Uma máscara que sorri para todos e não responde a ninguém. Ela vive de convites genéricos e perfis sem história.$q$, $q$A Rede Silenciosa guarda as portas dos bastidores do mercado: indicações, conversas e vagas que nunca chegam aos sites. Só quem constrói relações de verdade passa por ela.$q$, $q$O Lucas quer usar o LinkedIn para conseguir a primeira vaga em dados. Veja o plano e o perfil dele e responda.$q$, $q$mask:career:in$q$, null, $q$medium$q$, 100, 250, 95, $q$quiz$q$, $q${"text":"**Perfil atual**\nTítulo (headline): \"Desempregado\"\nSobre: vazio. Projetos: nenhum. Foto: de uma festa, cortada.\n\n**Plano de networking**\nEnviar 5 convites personalizados por dia útil (5 dias por semana) durante 4 semanas para analistas e líderes de dados da região. A taxa de aceite estimada para convites personalizados é de 40%.\n\n**Mensagem que ele pretende mandar**\n\"Oi, tudo bem? Me arruma uma vaga aí?\""}$q$::jsonb),
  ($q$the-whiteboard-wraith$q$, $q$car-technical$q$, $q$O Espectro do Quadro Branco$q$, $q$Guardião da Entrevista Técnica$q$, $q$SQL, estatística e case de entrevista$q$, $q$Ele aparece no quadro branco quando o entrevistador diz "pode pensar em voz alta". Quem trava em silêncio é engolido.$q$, $q$O Espectro coleciona respostas certas dadas sem explicação e respostas erradas dadas com confiança. Ele só respeita quem mostra o raciocínio.$q$, $q$Esta é a etapa técnica de uma vaga de Analista de Dados Júnior em um e-commerce. O entrevistador mostra os dados abaixo e faz cinco perguntas.$q$, $q$wraith:career:SQL$q$, null, $q$hard$q$, 100, 280, 110, $q$quiz$q$, $q${"text":"**clientes**: 1 Ana, 2 Bia, 3 Caio, 4 Davi\n**pedidos** (pedido_id, cliente_id, valor): (10, 1, 120), (11, 1, 80), (12, 2, 200), (13, 2, 80), (14, 3, 520)\n\n**Teste A/B do checkout**\nVersão A: 1.000 visitantes, 50 compras. Versão B: 1.000 visitantes, 62 compras.","code":{"language":"sql","source":"SELECT c.nome, COUNT(p.pedido_id) AS pedidos\nFROM clientes c\nLEFT JOIN pedidos p ON p.cliente_id = c.cliente_id\nGROUP BY c.nome;"}}$q$::jsonb),
  ($q$the-mirror-witch$q$, $q$car-behavioral$q$, $q$A Bruxa do Espelho$q$, $q$Guardiã da Entrevista Comportamental$q$, $q$STAR, perguntas difíceis, salário e perguntas ao entrevistador$q$, $q$O espelho dela mostra como você soa para quem está do outro lado da mesa. Respostas vagas viram fumaça.$q$, $q$A Bruxa do Espelho fez milhares de entrevistas. Ela sabe que a pergunta "fale de um erro" não é sobre o erro, e sim sobre o que você fez depois.$q$, $q$A Júlia está na entrevista comportamental com a gestora de dados. Leia a resposta dela para "Conte sobre uma vez em que você errou" e responda à Bruxa.$q$, $q$witch:career:STAR$q$, null, $q$hard$q$, 100, 290, 110, $q$quiz$q$, $q${"text":"**Resposta da Júlia**\n\"(1) No estágio, eu era responsável pelo relatório semanal de vendas da diretoria.\n(2) Numa segunda-feira, percebi que o relatório da semana anterior tinha somado as devoluções como venda.\n(3) Avisei minha gestora na hora, corrigi a consulta, reenviei o relatório com uma nota explicando a diferença e criei uma checagem que compara o total com o sistema financeiro antes de cada envio.\n(4) Desde então, não tivemos nenhuma divergência em 8 meses, e a checagem virou padrão para outros dois relatórios.\""}$q$::jsonb),
  ($q$career-final-boss$q$, $q$car-final$q$, $q$O Comitê de Contratação$q$, $q$Guardião Final do Career Realm$q$, $q$O processo seletivo completo, da candidatura à oferta$q$, $q$Três cavaleiros em uma armadura só: o recrutador, a gestora e o diretor. Eles decidem juntos quem atravessa o portão.$q$, $q$O Comitê de Contratação já viu candidatos brilhantes caírem por um e-mail sem resposta e candidatos medianos vencerem pela clareza. Ele avalia o processo inteiro, não um momento.$q$, $q$O Pedro está na reta final de dois processos seletivos para Analista de Dados Júnior. Leia a linha do tempo e as duas ofertas, e responda ao Comitê.$q$, $q$knight:final:JOB$q$, null, $q$hard$q$, 100, 500, 200, $q$quiz$q$, $q${"text":"**Linha do tempo**\n• Segunda: candidatura na empresa Orion (vaga pede SQL, Power BI e comunicação com áreas de negócio).\n• Quarta: teste técnico da Orion com prazo de 3 dias. O Pedro não sabe resolver uma das 5 questões.\n• Sexta: entrevista final na empresa Vega.\n• Segunda seguinte: duas ofertas na mesa.\n\n**Oferta A (Orion)**: CLT, R$ 4.500 por mês, com 13º salário, férias remuneradas com 1/3 e plano de saúde.\n**Oferta B (Vega)**: PJ, R$ 5.200 por mês, 12 meses por ano, sem benefícios."}$q$::jsonb)
on conflict (id) do update set stage_id = excluded.stage_id, name = excluded.name, epithet = excluded.epithet, theme = excluded.theme, description = excluded.description, lore = excluded.lore, problem = excluded.problem, art_key = excluded.art_key, dataset_id = excluded.dataset_id, difficulty = excluded.difficulty, max_hp = excluded.max_hp, xp_reward = excluded.xp_reward, coin_reward = excluded.coin_reward, kind = excluded.kind, context = excluded.context;

update public.boss_objectives set position = position + 10000 where position < 10000;
insert into public.boss_objectives (id, boss_id, position, label, description, damage, mode, key_columns, skill_tag, recovery_stage_id, question, options, answer_format) values
  ($q$archivist-names$q$, $q$the-archivist$q$, 1, $q$Nomes do inventário$q$, $q$Nome de cada produto, por product_id.$q$, 20, $q$column$q$, array[$q$product_id$q$]::text[], $q$Selecionar colunas$q$, $q$sql-select$q$, null, null, null),
  ($q$archivist-discount$q$, $q$the-archivist$q$, 2, $q$Preço de feira$q$, $q$Preço com 10% de desconto, por product_id.$q$, 20, $q$column$q$, array[$q$product_id$q$]::text[], $q$Colunas calculadas$q$, $q$sql-select$q$, null, null, null),
  ($q$archivist-categories$q$, $q$the-archivist$q$, 3, $q$Categorias únicas$q$, $q$Lista de categorias sem repetição (uma coluna).$q$, 20, $q$resultset$q$, array[]::text[], $q$DISTINCT$q$, $q$sql-select$q$, null, null, null),
  ($q$archivist-store-city$q$, $q$the-archivist$q$, 4, $q$Mapa das lojas$q$, $q$Cidade de cada loja, por store_id.$q$, 20, $q$column$q$, array[$q$store_id$q$]::text[], $q$Selecionar colunas$q$, $q$sql-select$q$, null, null, null),
  ($q$archivist-seller-store$q$, $q$the-archivist$q$, 5, $q$Lotação dos vendedores$q$, $q$Loja de cada vendedor, por seller_id.$q$, 20, $q$column$q$, array[$q$seller_id$q$]::text[], $q$Selecionar colunas$q$, $q$sql-select$q$, null, null, null),
  ($q$valdris-store3$q$, $q$valdris$q$, 1, $q$Grandes vendas da loja 3$q$, $q$sale_id das vendas da loja 3 com total > 500.$q$, 20, $q$resultset$q$, array[]::text[], $q$AND com comparação$q$, $q$sql-filters$q$, null, null, null),
  ($q$valdris-no-city$q$, $q$valdris$q$, 2, $q$Clientes sem cidade$q$, $q$customer_id com cidade nula.$q$, 20, $q$resultset$q$, array[]::text[], $q$IS NULL$q$, $q$sql-filters$q$, null, null, null),
  ($q$valdris-artifacts$q$, $q$valdris$q$, 3, $q$Artefatos ou baratos$q$, $q$product_id de 'Artefatos' ou preço < 30.$q$, 20, $q$resultset$q$, array[]::text[], $q$OR$q$, $q$sql-filters$q$, null, null, null),
  ($q$valdris-march$q$, $q$valdris$q$, 4, $q$Vendas de março$q$, $q$sale_id das vendas de março/2026.$q$, 20, $q$resultset$q$, array[]::text[], $q$BETWEEN com datas$q$, $q$sql-filters$q$, null, null, null),
  ($q$valdris-names$q$, $q$valdris$q$, 5, $q$Nomes em M ou O$q$, $q$customer_id dos nomes iniciados por 'M' ou 'O'.$q$, 20, $q$resultset$q$, array[]::text[], $q$LIKE$q$, $q$sql-filters$q$, null, null, null),
  ($q$knight-expensive$q$, $q$the-order-knight$q$, 1, $q$Os mais caros$q$, $q$Os 3 produtos de maior preço.$q$, 20, $q$resultset$q$, array[]::text[], $q$ORDER BY DESC + LIMIT$q$, $q$sql-order-by$q$, null, null, null),
  ($q$knight-top-sales$q$, $q$the-order-knight$q$, 2, $q$As maiores vendas$q$, $q$As 4 vendas de maior total.$q$, 20, $q$resultset$q$, array[]::text[], $q$Top N$q$, $q$sql-order-by$q$, null, null, null),
  ($q$knight-newest$q$, $q$the-order-knight$q$, 3, $q$Os novatos$q$, $q$Os 2 vendedores contratados mais recentemente.$q$, 20, $q$resultset$q$, array[]::text[], $q$Ordenar datas$q$, $q$sql-order-by$q$, null, null, null),
  ($q$knight-veterans$q$, $q$the-order-knight$q$, 4, $q$Os veteranos$q$, $q$Os 3 clientes cadastrados há mais tempo.$q$, 20, $q$resultset$q$, array[]::text[], $q$Ordenar datas$q$, $q$sql-order-by$q$, null, null, null),
  ($q$knight-june-small$q$, $q$the-order-knight$q$, 5, $q$Os menores de junho$q$, $q$As 5 menores vendas de junho/2026.$q$, 20, $q$resultset$q$, array[]::text[], $q$Filtro + ORDER BY + LIMIT$q$, $q$sql-order-by$q$, null, null, null),
  ($q$merchant-revenue$q$, $q$the-merchant$q$, 1, $q$Faturamento por loja$q$, $q$Quanto cada loja faturou no total.$q$, 20, $q$column$q$, array[$q$store_id$q$]::text[], $q$SUM com GROUP BY$q$, $q$sql-group-by$q$, null, null, null),
  ($q$merchant-ticket$q$, $q$the-merchant$q$, 2, $q$Ticket médio$q$, $q$O valor de uma compra típica em cada loja.$q$, 20, $q$column$q$, array[$q$store_id$q$]::text[], $q$AVG / razão entre agregações$q$, $q$sql-group-by$q$, null, null, null),
  ($q$merchant-customers$q$, $q$the-merchant$q$, 3, $q$Clientes atendidos$q$, $q$Quantos clientes diferentes cada loja atendeu.$q$, 20, $q$column$q$, array[$q$store_id$q$]::text[], $q$COUNT(DISTINCT ...)$q$, $q$sql-group-by$q$, null, null, null),
  ($q$merchant-new-route$q$, $q$the-merchant$q$, 4, $q$Efeito da nova rota$q$, $q$Faturamento de cada loja a partir de 01/04/2026.$q$, 20, $q$column$q$, array[$q$store_id$q$]::text[], $q$Agregação condicional$q$, $q$sql-filters$q$, null, null, null),
  ($q$merchant-units$q$, $q$the-merchant$q$, 5, $q$Giro de produtos$q$, $q$Unidades vendidas de cada produto.$q$, 20, $q$column$q$, array[$q$product_id$q$]::text[], $q$Escolher o nível de agregação$q$, $q$sql-group-by$q$, null, null, null),
  ($q$gatekeeper-region$q$, $q$the-gatekeeper$q$, 1, $q$Região de cada cliente$q$, $q$O nome da região onde cada cliente mora.$q$, 20, $q$column$q$, array[$q$customer_id$q$]::text[], $q$JOIN em cadeia (várias tabelas)$q$, $q$sql-join$q$, null, null, null),
  ($q$gatekeeper-north$q$, $q$the-gatekeeper$q$, 2, $q$Gasto no Norte$q$, $q$Total gasto por cliente nos pedidos do Norte.$q$, 20, $q$column$q$, array[$q$customer_id$q$]::text[], $q$LEFT JOIN preservando linhas$q$, $q$sql-join$q$, null, null, null),
  ($q$gatekeeper-south$q$, $q$the-gatekeeper$q$, 3, $q$Gasto no Sul$q$, $q$Total gasto por cliente nos pedidos do Sul.$q$, 20, $q$column$q$, array[$q$customer_id$q$]::text[], $q$JOIN por chave alternativa$q$, $q$sql-join$q$, null, null, null),
  ($q$gatekeeper-total$q$, $q$the-gatekeeper$q$, 4, $q$Visão consolidada$q$, $q$Total gasto por cliente somando Norte e Sul.$q$, 20, $q$column$q$, array[$q$customer_id$q$]::text[], $q$Evitar duplicação de linhas em JOINs$q$, $q$sql-subqueries$q$, null, null, null),
  ($q$gatekeeper-orphans$q$, $q$the-gatekeeper$q$, 5, $q$Pedidos órfãos$q$, $q$Pedidos do Sul cujo cliente não existe no cadastro (order_id, client_code).$q$, 20, $q$resultset$q$, array[]::text[], $q$Anti-join (LEFT JOIN ... IS NULL / NOT EXISTS)$q$, $q$sql-join$q$, null, null, null),
  ($q$alchemist-big-sales$q$, $q$the-alchemist$q$, 1, $q$Vendas grandes$q$, $q$Vendas com total >= 500, por loja.$q$, 20, $q$column$q$, array[$q$store_id$q$]::text[], $q$Contagem condicional$q$, $q$sql-case$q$, null, null, null),
  ($q$alchemist-city$q$, $q$the-alchemist$q$, 2, $q$Cidades preenchidas$q$, $q$Cidade ou 'Não informada', por cliente.$q$, 20, $q$column$q$, array[$q$customer_id$q$]::text[], $q$COALESCE$q$, $q$sql-case$q$, null, null, null),
  ($q$alchemist-reason$q$, $q$the-alchemist$q$, 3, $q$Motivos das devoluções$q$, $q$Motivo ou 'Sem motivo', por devolução.$q$, 20, $q$column$q$, array[$q$return_id$q$]::text[], $q$COALESCE$q$, $q$sql-case$q$, null, null, null),
  ($q$alchemist-expensive$q$, $q$the-alchemist$q$, 4, $q$Produtos caros$q$, $q$Produtos com preço > 150, por categoria.$q$, 20, $q$column$q$, array[$q$category$q$]::text[], $q$SUM(CASE WHEN ...)$q$, $q$sql-case$q$, null, null, null),
  ($q$alchemist-pct-null$q$, $q$the-alchemist$q$, 5, $q$Cadastros incompletos$q$, $q$% de clientes sem cidade, por nível.$q$, 20, $q$column$q$, array[$q$tier$q$]::text[], $q$Percentual com CASE$q$, $q$sql-case$q$, null, null, null),
  ($q$chronos-monthly$q$, $q$the-chronos$q$, 1, $q$Faturamento mensal$q$, $q$Faturamento por mês ('YYYY-MM').$q$, 20, $q$column$q$, array[$q$mes$q$]::text[], $q$Agrupar por mês$q$, $q$sql-dates$q$, null, null, null),
  ($q$chronos-first-sale$q$, $q$the-chronos$q$, 2, $q$Primeira venda$q$, $q$Data da primeira venda, por vendedor.$q$, 20, $q$column$q$, array[$q$seller_id$q$]::text[], $q$MIN em datas$q$, $q$sql-dates$q$, null, null, null),
  ($q$chronos-span$q$, $q$the-chronos$q$, 3, $q$Tempo de atividade$q$, $q$Dias entre a primeira e a última venda, por vendedor.$q$, 20, $q$column$q$, array[$q$seller_id$q$]::text[], $q$Diferença entre datas$q$, $q$sql-dates$q$, null, null, null),
  ($q$chronos-weekend$q$, $q$the-chronos$q$, 4, $q$Fins de semana$q$, $q$Vendas em sábado ou domingo, por loja.$q$, 20, $q$column$q$, array[$q$store_id$q$]::text[], $q$EXTRACT(DOW ...)$q$, $q$sql-dates$q$, null, null, null),
  ($q$chronos-q2$q$, $q$the-chronos$q$, 5, $q$Segundo trimestre$q$, $q$Faturamento de abr-jun/2026, por loja.$q$, 20, $q$column$q$, array[$q$store_id$q$]::text[], $q$Filtrar períodos$q$, $q$sql-dates$q$, null, null, null),
  ($q$hydra-above-avg$q$, $q$the-hydra$q$, 1, $q$Acima da média$q$, $q$Produtos com preço acima da média.$q$, 20, $q$resultset$q$, array[]::text[], $q$Subquery escalar$q$, $q$sql-subqueries$q$, null, null, null),
  ($q$hydra-never$q$, $q$the-hydra$q$, 2, $q$Clientes fantasmas$q$, $q$Clientes sem nenhuma compra.$q$, 20, $q$resultset$q$, array[]::text[], $q$NOT EXISTS / NOT IN$q$, $q$sql-subqueries$q$, null, null, null),
  ($q$hydra-artifacts$q$, $q$the-hydra$q$, 3, $q$Mercadores de artefatos$q$, $q$Vendedores com venda de 'Artefatos'.$q$, 20, $q$resultset$q$, array[]::text[], $q$EXISTS / IN$q$, $q$sql-subqueries$q$, null, null, null),
  ($q$hydra-store-avg$q$, $q$the-hydra$q$, 4, $q$Acima da própria média$q$, $q$Vendas acima do ticket médio da loja, por loja.$q$, 20, $q$column$q$, array[$q$store_id$q$]::text[], $q$Subquery correlacionada$q$, $q$sql-subqueries$q$, null, null, null),
  ($q$hydra-big-spenders$q$, $q$the-hydra$q$, 5, $q$Os grandes compradores$q$, $q$Gasto total dos clientes acima da média.$q$, 20, $q$column$q$, array[$q$customer_id$q$]::text[], $q$Subquery em HAVING$q$, $q$sql-subqueries$q$, null, null, null),
  ($q$cartographer-share$q$, $q$the-cartographer$q$, 1, $q$Fatia de cada loja$q$, $q$% do faturamento total, por loja.$q$, 20, $q$column$q$, array[$q$store_id$q$]::text[], $q$CTE com total geral$q$, $q$sql-cte$q$, null, null, null),
  ($q$cartographer-seller-gap$q$, $q$the-cartographer$q$, 2, $q$Acima ou abaixo da loja$q$, $q$Faturamento do vendedor menos a média da loja.$q$, 20, $q$column$q$, array[$q$seller_id$q$]::text[], $q$CTE em duas etapas$q$, $q$sql-cte$q$, null, null, null),
  ($q$cartographer-best-product$q$, $q$the-cartographer$q$, 3, $q$Joia de cada categoria$q$, $q$Produto de maior faturamento, por categoria.$q$, 20, $q$column$q$, array[$q$category$q$]::text[], $q$CTE + máximo por grupo$q$, $q$sql-cte$q$, null, null, null),
  ($q$cartographer-cohort$q$, $q$the-cartographer$q$, 4, $q$Novos clientes por mês$q$, $q$Clientes com primeira compra no mês.$q$, 20, $q$column$q$, array[$q$mes$q$]::text[], $q$CTE de primeira ocorrência$q$, $q$sql-cte$q$, null, null, null),
  ($q$cartographer-region$q$, $q$the-cartographer$q$, 5, $q$Média por região$q$, $q$Faturamento médio por loja, por região.$q$, 20, $q$column$q$, array[$q$region$q$]::text[], $q$Agregação em dois níveis$q$, $q$sql-cte$q$, null, null, null),
  ($q$oracle-seller-total$q$, $q$the-oracle$q$, 1, $q$Total do vendedor$q$, $q$Total vendido pelo vendedor, em cada linha de venda.$q$, 20, $q$column$q$, array[$q$sale_id$q$]::text[], $q$SUM() OVER (PARTITION BY ...)$q$, $q$sql-window-functions$q$, null, null, null),
  ($q$oracle-rank$q$, $q$the-oracle$q$, 2, $q$Ranking da venda$q$, $q$Posição da venda entre as vendas do vendedor.$q$, 20, $q$column$q$, array[$q$sale_id$q$]::text[], $q$RANK / ROW_NUMBER$q$, $q$sql-window-functions$q$, null, null, null),
  ($q$oracle-previous$q$, $q$the-oracle$q$, 3, $q$Venda anterior$q$, $q$Valor da venda anterior do mesmo vendedor.$q$, 20, $q$column$q$, array[$q$sale_id$q$]::text[], $q$LAG()$q$, $q$sql-window-functions$q$, null, null, null),
  ($q$oracle-diff$q$, $q$the-oracle$q$, 4, $q$Diferença$q$, $q$Diferença entre a venda atual e a anterior.$q$, 20, $q$column$q$, array[$q$sale_id$q$]::text[], $q$Expressões com window functions$q$, $q$sql-window-functions$q$, null, null, null),
  ($q$oracle-share$q$, $q$the-oracle$q$, 5, $q$Percentual do total$q$, $q$Quanto a venda representa no total do vendedor (0 a 100).$q$, 20, $q$column$q$, array[$q$sale_id$q$]::text[], $q$Razão com agregação em janela$q$, $q$sql-window-functions$q$, null, null, null),
  ($q$counselor-return-rate$q$, $q$the-counselor$q$, 1, $q$Taxa de devolução$q$, $q$% de vendas devolvidas, por loja.$q$, 20, $q$column$q$, array[$q$store_id$q$]::text[], $q$Taxas com LEFT JOIN$q$, $q$sql-business$q$, null, null, null),
  ($q$counselor-net$q$, $q$the-counselor$q$, 2, $q$Faturamento líquido$q$, $q$Total menos reembolsos, por loja.$q$, 20, $q$column$q$, array[$q$store_id$q$]::text[], $q$Receita líquida$q$, $q$sql-business$q$, null, null, null),
  ($q$counselor-arpu$q$, $q$the-counselor$q$, 3, $q$Receita por cliente$q$, $q$Faturamento / clientes compradores, por nível.$q$, 20, $q$column$q$, array[$q$tier$q$]::text[], $q$Receita por cliente$q$, $q$sql-business$q$, null, null, null),
  ($q$counselor-qoq$q$, $q$the-counselor$q$, 4, $q$Crescimento trimestral$q$, $q$% de crescimento Q2 sobre Q1, por categoria.$q$, 20, $q$column$q$, array[$q$category$q$]::text[], $q$Crescimento entre períodos$q$, $q$sql-business$q$, null, null, null),
  ($q$counselor-mom$q$, $q$the-counselor$q$, 5, $q$Junho contra maio$q$, $q$% de crescimento de junho sobre maio, por loja.$q$, 20, $q$column$q$, array[$q$store_id$q$]::text[], $q$Crescimento mensal$q$, $q$sql-business$q$, null, null, null),
  ($q$sovereign-champion$q$, $q$the-sovereign$q$, 1, $q$Campeões das lojas$q$, $q$Vendedor de maior faturamento, por loja.$q$, 20, $q$column$q$, array[$q$store_id$q$]::text[], $q$Top 1 por grupo$q$, $q$sql-window-functions$q$, null, null, null),
  ($q$sovereign-running$q$, $q$the-sovereign$q$, 2, $q$Acumulado do semestre$q$, $q$Faturamento acumulado, por mês.$q$, 20, $q$column$q$, array[$q$mes$q$]::text[], $q$Soma acumulada$q$, $q$sql-window-functions$q$, null, null, null),
  ($q$sovereign-active-months$q$, $q$the-sovereign$q$, 3, $q$Fidelidade$q$, $q$Meses distintos com compra, por cliente.$q$, 20, $q$column$q$, array[$q$customer_id$q$]::text[], $q$COUNT DISTINCT de períodos$q$, $q$sql-dates$q$, null, null, null),
  ($q$sovereign-abc$q$, $q$the-sovereign$q$, 4, $q$Curva ABC$q$, $q$Classe A, B ou C, por produto.$q$, 20, $q$column$q$, array[$q$product_id$q$]::text[], $q$Pareto com window functions$q$, $q$sql-window-functions$q$, null, null, null),
  ($q$sovereign-repeat$q$, $q$the-sovereign$q$, 5, $q$Clientes que voltam$q$, $q$% de clientes com 2+ compras na loja.$q$, 20, $q$column$q$, array[$q$store_id$q$]::text[], $q$Recompra$q$, $q$sql-business$q$, null, null, null),
  ($q$serpent-tax$q$, $q$serpent-of-indentation$q$, 1, $q$Taxa da guilda$q$, $q$price_kg x 1,1, por species_id.$q$, 20, $q$column$q$, array[$q$species_id$q$]::text[], $q$Operações com colunas$q$, $q$py-basics$q$, null, null, null),
  ($q$serpent-size$q$, $q$serpent-of-indentation$q$, 2, $q$Porte das colheitas$q$, $q$'grande' (kg >= 8) ou 'pequena', por harvest_id.$q$, 20, $q$column$q$, array[$q$harvest_id$q$]::text[], $q$Funções e condicionais$q$, $q$py-basics$q$, null, null, null),
  ($q$serpent-upper$q$, $q$serpent-of-indentation$q$, 3, $q$Nomes em maiúsculas$q$, $q$Nome em maiúsculas, por collector_id.$q$, 20, $q$column$q$, array[$q$collector_id$q$]::text[], $q$Métodos de string$q$, $q$py-basics$q$, null, null, null),
  ($q$serpent-len$q$, $q$serpent-of-indentation$q$, 4, $q$Tamanho dos nomes$q$, $q$Caracteres do nome, por species_id.$q$, 20, $q$column$q$, array[$q$species_id$q$]::text[], $q$len e list comprehension$q$, $q$py-basics$q$, null, null, null),
  ($q$serpent-zones$q$, $q$serpent-of-indentation$q$, 5, $q$Zonas da floresta$q$, $q$Zonas de harvests, sem repetição.$q$, 20, $q$resultset$q$, array[]::text[], $q$Conjuntos / unique$q$, $q$py-basics$q$, null, null, null),
  ($q$golem-price-kg$q$, $q$column-golem$q$, 1, $q$Valor por kg$q$, $q$value / kg, por harvest_id.$q$, 20, $q$column$q$, array[$q$harvest_id$q$]::text[], $q$Colunas calculadas$q$, $q$py-dataframes$q$, null, null, null),
  ($q$golem-fee$q$, $q$column-golem$q$, 2, $q$Taxa da guilda$q$, $q$5% de value, por harvest_id.$q$, 20, $q$column$q$, array[$q$harvest_id$q$]::text[], $q$Colunas calculadas$q$, $q$py-dataframes$q$, null, null, null),
  ($q$golem-guild$q$, $q$column-golem$q$, 3, $q$Guildas$q$, $q$guild, por collector_id.$q$, 20, $q$column$q$, array[$q$collector_id$q$]::text[], $q$Selecionar colunas$q$, $q$py-dataframes$q$, null, null, null),
  ($q$golem-category$q$, $q$column-golem$q$, 4, $q$Categorias$q$, $q$category, por species_id.$q$, 20, $q$column$q$, array[$q$species_id$q$]::text[], $q$Selecionar colunas$q$, $q$py-dataframes$q$, null, null, null),
  ($q$golem-rows$q$, $q$column-golem$q$, 5, $q$Tamanho do registro$q$, $q$Número de linhas de harvests.$q$, 20, $q$resultset$q$, array[]::text[], $q$shape / len$q$, $q$py-dataframes$q$, null, null, null),
  ($q$sieve-vale$q$, $q$sieve-witch$q$, 1, $q$Colheitas pesadas do Vale$q$, $q$Vale Sombrio e kg > 8.$q$, 20, $q$resultset$q$, array[]::text[], $q$Máscara com &$q$, $q$py-filters$q$, null, null, null),
  ($q$sieve-categories$q$, $q$sieve-witch$q$, 2, $q$Fungos e resinas$q$, $q$Categorias Fungo ou Resina.$q$, 20, $q$resultset$q$, array[]::text[], $q$isin$q$, $q$py-filters$q$, null, null, null),
  ($q$sieve-march$q$, $q$sieve-witch$q$, 3, $q$Colheitas de março$q$, $q$Março de 2026.$q$, 20, $q$resultset$q$, array[]::text[], $q$between em datas$q$, $q$py-filters$q$, null, null, null),
  ($q$sieve-open-orders$q$, $q$sieve-witch$q$, 4, $q$Pedidos pendentes$q$, $q$delivered_on vazio.$q$, 20, $q$resultset$q$, array[]::text[], $q$isna$q$, $q$py-filters$q$, null, null, null),
  ($q$sieve-names$q$, $q$sieve-witch$q$, 5, $q$Nomes com "ar"$q$, $q$Nomes que contêm "ar".$q$, 20, $q$resultset$q$, array[]::text[], $q$str.contains$q$, $q$py-filters$q$, null, null, null),
  ($q$pyknight-top-species$q$, $q$knight-of-order$q$, 1, $q$As mais valiosas$q$, $q$3 espécies de maior price_kg.$q$, 20, $q$resultset$q$, array[]::text[], $q$nlargest$q$, $q$py-sorting$q$, null, null, null),
  ($q$pyknight-top-harvests$q$, $q$knight-of-order$q$, 2, $q$Colheitas de ouro$q$, $q$5 colheitas de maior value.$q$, 20, $q$resultset$q$, array[]::text[], $q$sort_values + head$q$, $q$py-sorting$q$, null, null, null),
  ($q$pyknight-veterans$q$, $q$knight-of-order$q$, 3, $q$Veteranos$q$, $q$3 coletores mais antigos.$q$, 20, $q$resultset$q$, array[]::text[], $q$Ordenar datas$q$, $q$py-sorting$q$, null, null, null),
  ($q$pyknight-rank$q$, $q$knight-of-order$q$, 4, $q$Ranking de preço$q$, $q$Posição por price_kg (1 = mais cara).$q$, 20, $q$column$q$, array[$q$species_id$q$]::text[], $q$rank$q$, $q$py-sorting$q$, null, null, null),
  ($q$pyknight-light$q$, $q$knight-of-order$q$, 5, $q$As mais leves da Clareira$q$, $q$4 colheitas com menos kg na Clareira Dourada.$q$, 20, $q$resultset$q$, array[]::text[], $q$Filtro + nsmallest$q$, $q$py-sorting$q$, null, null, null),
  ($q$automaton-kg$q$, $q$aggregator-automaton$q$, 1, $q$Peso por zona$q$, $q$Soma de kg, por zone.$q$, 20, $q$column$q$, array[$q$zone$q$]::text[], $q$groupby + sum$q$, $q$py-groupby$q$, null, null, null),
  ($q$automaton-count$q$, $q$aggregator-automaton$q$, 2, $q$Colheitas por coletor$q$, $q$Número de colheitas, por collector_id.$q$, 20, $q$column$q$, array[$q$collector_id$q$]::text[], $q$groupby + size$q$, $q$py-groupby$q$, null, null, null),
  ($q$automaton-mean$q$, $q$aggregator-automaton$q$, 3, $q$Média por espécie$q$, $q$Média de kg, por species_id.$q$, 20, $q$column$q$, array[$q$species_id$q$]::text[], $q$groupby + mean$q$, $q$py-groupby$q$, null, null, null),
  ($q$automaton-ticket$q$, $q$aggregator-automaton$q$, 4, $q$Valor médio por zona$q$, $q$Média de value, por zone.$q$, 20, $q$column$q$, array[$q$zone$q$]::text[], $q$groupby + mean$q$, $q$py-groupby$q$, null, null, null),
  ($q$automaton-variety$q$, $q$aggregator-automaton$q$, 5, $q$Variedade por zona$q$, $q$Espécies distintas, por zone.$q$, 20, $q$column$q$, array[$q$zone$q$]::text[], $q$nunique$q$, $q$py-groupby$q$, null, null, null),
  ($q$wraith-dups$q$, $q$swamp-wraith$q$, 1, $q$Cópias fantasmas$q$, $q$Número de duplicatas exatas.$q$, 20, $q$resultset$q$, array[]::text[], $q$duplicated$q$, $q$py-cleaning$q$, null, null, null),
  ($q$wraith-collector-kg$q$, $q$swamp-wraith$q$, 2, $q$Peso por coletor$q$, $q$Soma de kg válido, por coletor padronizado.$q$, 20, $q$column$q$, array[$q$collector$q$]::text[], $q$Padronizar texto + to_numeric$q$, $q$py-cleaning$q$, null, null, null),
  ($q$wraith-zone-mean$q$, $q$swamp-wraith$q$, 3, $q$Média por zona$q$, $q$Média de kg válido, por zona padronizada.$q$, 20, $q$column$q$, array[$q$zone$q$]::text[], $q$Padronizar categorias$q$, $q$py-cleaning$q$, null, null, null),
  ($q$wraith-invalid$q$, $q$swamp-wraith$q$, 4, $q$Quilos ilegíveis$q$, $q$Registros com kg inválido, por coletor padronizado.$q$, 20, $q$column$q$, array[$q$collector$q$]::text[], $q$isna + agregação$q$, $q$py-cleaning$q$, null, null, null),
  ($q$wraith-quality$q$, $q$swamp-wraith$q$, 5, $q$Peso por nota$q$, $q$Soma de kg válido, por quality (nulos = "sem nota").$q$, 20, $q$column$q$, array[$q$quality$q$]::text[], $q$fillna$q$, $q$py-cleaning$q$, null, null, null),
  ($q$mask-category$q$, $q$two-faced-mask$q$, 1, $q$Valor por categoria$q$, $q$Soma de value, por category.$q$, 20, $q$column$q$, array[$q$category$q$]::text[], $q$merge inner$q$, $q$py-merge$q$, null, null, null),
  ($q$mask-guild$q$, $q$two-faced-mask$q$, 2, $q$Peso por guilda$q$, $q$Soma de kg, por guild.$q$, 20, $q$column$q$, array[$q$guild$q$]::text[], $q$merge$q$, $q$py-merge$q$, null, null, null),
  ($q$mask-idle$q$, $q$two-faced-mask$q$, 3, $q$Coletores parados$q$, $q$Coletores sem colheitas.$q$, 20, $q$resultset$q$, array[]::text[], $q$Anti-join (how="left", indicator)$q$, $q$py-merge$q$, null, null, null),
  ($q$mask-unknown$q$, $q$two-faced-mask$q$, 4, $q$Espécies sem catálogo$q$, $q$species_id de harvests fora de species.$q$, 20, $q$resultset$q$, array[]::text[], $q$isin negado$q$, $q$py-merge$q$, null, null, null),
  ($q$mask-two-years$q$, $q$two-faced-mask$q$, 5, $q$Dois anos de floresta$q$, $q$kg de harvests + harvests_2025, por zone.$q$, 20, $q$column$q$, array[$q$zone$q$]::text[], $q$concat$q$, $q$py-merge$q$, null, null, null),
  ($q$sap-monthly$q$, $q$sap-serpent$q$, 1, $q$Valor mensal$q$, $q$Soma de value por mês ('YYYY-MM').$q$, 20, $q$column$q$, array[$q$mes$q$]::text[], $q$dt.strftime / to_period$q$, $q$py-dates$q$, null, null, null),
  ($q$sap-delivery$q$, $q$sap-serpent$q$, 2, $q$Tempo de entrega$q$, $q$Dias entre pedido e entrega, por order_id.$q$, 20, $q$column$q$, array[$q$order_id$q$]::text[], $q$Diferença de datas (dt.days)$q$, $q$py-dates$q$, null, null, null),
  ($q$sap-first$q$, $q$sap-serpent$q$, 3, $q$Primeira colheita$q$, $q$Data da primeira colheita, por collector_id.$q$, 20, $q$column$q$, array[$q$collector_id$q$]::text[], $q$min em datas$q$, $q$py-dates$q$, null, null, null),
  ($q$sap-ship$q$, $q$sap-serpent$q$, 4, $q$Tempo de envio$q$, $q$Média de dias até o envio, por status.$q$, 20, $q$column$q$, array[$q$status$q$]::text[], $q$Diferença de datas + groupby$q$, $q$py-dates$q$, null, null, null),
  ($q$sap-weekend$q$, $q$sap-serpent$q$, 5, $q$Colheitas de fim de semana$q$, $q$Colheitas em sábado/domingo, por zone.$q$, 20, $q$column$q$, array[$q$zone$q$]::text[], $q$dt.dayofweek$q$, $q$py-dates$q$, null, null, null),
  ($q$loom-fungo$q$, $q$loom-golem$q$, 1, $q$Fungos por zona$q$, $q$kg de Fungo, por zone.$q$, 20, $q$column$q$, array[$q$zone$q$]::text[], $q$pivot_table$q$, $q$py-reshape$q$, null, null, null),
  ($q$loom-erva$q$, $q$loom-golem$q$, 2, $q$Ervas por zona$q$, $q$kg de Erva, por zone.$q$, 20, $q$column$q$, array[$q$zone$q$]::text[], $q$pivot_table$q$, $q$py-reshape$q$, null, null, null),
  ($q$loom-resina$q$, $q$loom-golem$q$, 3, $q$Resinas por zona$q$, $q$kg de Resina, por zone.$q$, 20, $q$column$q$, array[$q$zone$q$]::text[], $q$pivot_table$q$, $q$py-reshape$q$, null, null, null),
  ($q$loom-fruto$q$, $q$loom-golem$q$, 4, $q$Frutos por zona$q$, $q$kg de Fruto, por zone.$q$, 20, $q$column$q$, array[$q$zone$q$]::text[], $q$pivot_table$q$, $q$py-reshape$q$, null, null, null),
  ($q$loom-crosstab$q$, $q$loom-golem$q$, 5, $q$Bosque Norte por categoria$q$, $q$Colheitas no Bosque Norte, por category.$q$, 20, $q$column$q$, array[$q$category$q$]::text[], $q$crosstab$q$, $q$py-reshape$q$, null, null, null),
  ($q$tree-share$q$, $q$python-final-boss$q$, 1, $q$Participação dos coletores$q$, $q$% do valor total, por collector_id.$q$, 20, $q$column$q$, array[$q$collector_id$q$]::text[], $q$Percentual do total$q$, $q$py-groupby$q$, null, null, null),
  ($q$tree-best-month$q$, $q$python-final-boss$q$, 2, $q$Melhor mês de cada zona$q$, $q$Mês de maior valor ('YYYY-MM'), por zone.$q$, 20, $q$column$q$, array[$q$zone$q$]::text[], $q$groupby + idxmax$q$, $q$py-dates$q$, null, null, null),
  ($q$tree-growth$q$, $q$python-final-boss$q$, 3, $q$Crescimento por espécie$q$, $q$% de crescimento de kg Q2 sobre Q1, por species_id.$q$, 20, $q$column$q$, array[$q$species_id$q$]::text[], $q$Comparar períodos$q$, $q$py-reshape$q$, null, null, null),
  ($q$tree-late$q$, $q$python-final-boss$q$, 4, $q$Entregas lentas$q$, $q$Pedidos com mais de 7 dias, por client.$q$, 20, $q$column$q$, array[$q$client$q$]::text[], $q$Datas + contagem condicional$q$, $q$py-dates$q$, null, null, null),
  ($q$tree-guild$q$, $q$python-final-boss$q$, 5, $q$Valor médio por guilda$q$, $q$Média de value por colheita, por guild.$q$, 20, $q$column$q$, array[$q$guild$q$]::text[], $q$merge + groupby$q$, $q$py-merge$q$, null, null, null),
  ($q$pbi-the-architect-relationship$q$, $q$pbi-the-architect$q$, 1, $q$O elo certo$q$, $q$Configurar a relação entre dLoja e fVendas.$q$, 20, $q$choice$q$, array[]::text[], $q$Cardinalidade e direção de filtro$q$, $q$pbi-model$q$, $q$Como deve ser configurado o relacionamento entre dLoja e fVendas?$q$, $q$["Muitos-para-muitos, direção Ambas, para garantir que todo filtro funcione","Um-para-um entre dLoja[ID_Loja] e fVendas[ID_Pedido]","Um (dLoja[ID_Loja]) para muitos (fVendas[ID_Loja]), filtro único da dimensão para a fato","Muitos (dLoja) para um (fVendas), filtro da fato para a dimensão"]$q$::jsonb, null),
  ($q$pbi-the-architect-blank$q$, $q$pbi-the-architect$q$, 2, $q$O fantasma em branco$q$, $q$Quanto vale a linha "(Em branco)" do visual.$q$, 20, $q$answer$q$, array[]::text[], $q$Integridade referencial$q$, $q$pbi-model$q$, $q$No visual de Vendas (soma de Valor) por dLoja[Regiao], quanto aparece na linha "(Em branco)"?$q$, null, $q$number$q$),
  ($q$pbi-the-architect-diagnosis$q$, $q$pbi-the-architect$q$, 3, $q$A causa da ruína$q$, $q$Explicar por que a linha em branco existe.$q$, 20, $q$choice$q$, array[]::text[], $q$Integridade referencial$q$, $q$pbi-model$q$, $q$Qual é a causa da linha "(Em branco)" e a correção adequada?$q$, $q$["Há lojas na fato (5 e 7) que não existem em dLoja; a dimensão precisa receber essas lojas (ou a origem precisa ser corrigida)","A direção do filtro está errada; basta trocar para Ambas","A coluna Valor tem nulos; basta substituir por zero no Power Query","O visual está sem a medida certa; basta trocar soma por contagem"]$q$::jsonb, null),
  ($q$pbi-the-architect-south$q$, $q$pbi-the-architect$q$, 4, $q$Peso do Sul$q$, $q$Total de vendas da região Sul.$q$, 20, $q$answer$q$, array[]::text[], $q$Propagação de filtro dimensão → fato$q$, $q$pbi-model$q$, $q$Com o relacionamento correto, quanto o visual mostra de Vendas para a região Sul?$q$, null, $q$number$q$),
  ($q$pbi-the-architect-shortcut$q$, $q$pbi-the-architect$q$, 5, $q$O atalho proibido$q$, $q$Avaliar a proposta de um colega para o modelo.$q$, 20, $q$choice$q$, array[]::text[], $q$Star schema$q$, $q$pbi-model$q$, $q$Um colega sugere trazer Regiao e Loja para dentro de fVendas (mesclando no Power Query) e apagar dLoja, "para ter uma tabela só". Qual é a melhor resposta?$q$, $q$["Ótima ideia: uma tabela única sempre é mais rápida e simples no Power BI","Indiferente: o Power BI trata tabela única e star schema da mesma forma","Só funciona se todos os relacionamentos forem bidirecionais","Melhor manter o star schema: atributos descritivos ficam na dimensão, a fato fica estreita e o DAX (filtros, ALL, inteligência de tempo) fica mais previsível"]$q$::jsonb, null),
  ($q$pbi-the-alchemist-rows$q$, $q$pbi-the-alchemist$q$, 1, $q$Linhas destiladas$q$, $q$Quantas linhas existem depois do unpivot.$q$, 20, $q$answer$q$, array[]::text[], $q$Unpivot$q$, $q$pbi-power-query$q$, $q$Quantas linhas a consulta tem logo após a etapa de unpivot (etapa 2)?$q$, null, $q$number$q$),
  ($q$pbi-the-alchemist-revenue$q$, $q$pbi-the-alchemist$q$, 2, $q$Ouro do trimestre$q$, $q$Soma da coluna Receita.$q$, 20, $q$answer$q$, array[]::text[], $q$Mesclar e colunas personalizadas$q$, $q$pbi-power-query$q$, $q$Qual é a soma da coluna Receita no fim da consulta? (Lembre que null multiplicado por número dá null, e a soma ignora null.)$q$, null, $q$number$q$),
  ($q$pbi-the-alchemist-anti$q$, $q$pbi-the-alchemist$q$, 3, $q$Os sem preço$q$, $q$Encontrar produtos sem preço cadastrado.$q$, 20, $q$choice$q$, array[]::text[], $q$Tipos de junção$q$, $q$pbi-power-query$q$, $q$O financeiro quer uma consulta só com os produtos vendidos que NÃO têm preço cadastrado. Qual tipo de junção na mesclagem com Precos entrega isso diretamente?$q$, $q$["Junção Interna","Anti Esquerda","Externa Completa","Acrescentar Precos abaixo da tabela de vendas"]$q$::jsonb, null),
  ($q$pbi-the-alchemist-date$q$, $q$pbi-the-alchemist$q$, 4, $q$O tempo perdido$q$, $q$Preparar a coluna de mês para o modelo.$q$, 20, $q$choice$q$, array[]::text[], $q$Tipos de dados e colunas personalizadas$q$, $q$pbi-power-query$q$, $q$Depois do unpivot, a coluna Mes tem os textos "Jan", "Fev" e "Mar". Qual é a melhor preparação para relacionar essa tabela com a dCalendario?$q$, $q$["Deixar como texto e relacionar Mes com dCalendario[NomeMes]","Classificar Mes em ordem alfabética para o eixo ficar correto","Criar no Power Query uma coluna Data com o primeiro dia de cada mês (ex.: 01/01/2026), tipada como Data, e relacioná-la com dCalendario[Data]","Converter Mes para número inteiro direto, sem mapeamento"]$q$::jsonb, null),
  ($q$pbi-the-alchemist-april$q$, $q$pbi-the-alchemist$q$, 5, $q$A planilha de abril$q$, $q$Garantir que a consulta aguente uma coluna nova.$q$, 20, $q$choice$q$, array[]::text[], $q$Consultas robustas$q$, $q$pbi-power-query$q$, $q$Em abril a planilha vai ganhar a coluna "Abr". O que acontece com a sua etapa 2?$q$, $q$["Ela incorpora Abr automaticamente, porque transforma em linhas todas as colunas exceto Produto","Ela quebra com erro, porque a lista de colunas foi fixada no código","Ela ignora Abr até alguém editar a etapa","Ela transforma Produto em linhas também"]$q$::jsonb, null),
  ($q$pbi-the-abacus-revenue$q$, $q$pbi-the-abacus$q$, 1, $q$A conta verdadeira$q$, $q$Receita total do cartão.$q$, 20, $q$answer$q$, array[]::text[], $q$Iteradores (SUMX)$q$, $q$pbi-dax-basics$q$, $q$Qual valor o cartão com a medida [Receita] mostra, sem nenhum filtro?$q$, null, $q$number$q$),
  ($q$pbi-the-abacus-per-customer$q$, $q$pbi-the-abacus$q$, 2, $q$Valor de cada alma$q$, $q$Receita por cliente no total.$q$, 20, $q$answer$q$, array[]::text[], $q$DIVIDE e DISTINCTCOUNT$q$, $q$pbi-dax-basics$q$, $q$Qual valor o cartão com [Receita por Cliente] mostra, sem filtros?$q$, null, $q$number$q$),
  ($q$pbi-the-abacus-wrong$q$, $q$pbi-the-abacus$q$, 3, $q$A engrenagem torta$q$, $q$Diagnosticar uma medida errada.$q$, 20, $q$choice$q$, array[]::text[], $q$Contexto de linha$q$, $q$pbi-dax-basics$q$, $q$Um estagiário criou Receita Rápida = SUM(fPedidos[Qtd]) * SUM(fPedidos[Preco]). Por que ela está errada?$q$, $q$["Porque SUM não aceita colunas numéricas com decimais","Porque multiplica totais já agregados: soma as quantidades e os preços separadamente, em vez de multiplicar linha a linha e depois somar","Porque medidas não podem multiplicar duas funções","Ela está certa; só falta aplicar o desconto"]$q$::jsonb, null),
  ($q$pbi-the-abacus-premium$q$, $q$pbi-the-abacus$q$, 4, $q$A faixa dourada$q$, $q$Receita dos pedidos Premium.$q$, 20, $q$answer$q$, array[]::text[], $q$Colunas calculadas como eixo/filtro$q$, $q$pbi-dax-basics$q$, $q$Num gráfico de [Receita] por fPedidos[Faixa], qual valor aparece na barra "Premium"?$q$, null, $q$number$q$),
  ($q$pbi-the-abacus-divide$q$, $q$pbi-the-abacus$q$, 5, $q$Divisão pelo vazio$q$, $q$Entender o comportamento do DIVIDE.$q$, 20, $q$choice$q$, array[]::text[], $q$DIVIDE$q$, $q$pbi-dax-basics$q$, $q$Num visual por Categoria que inclui uma categoria nova sem pedidos (Clientes = 0 ou em branco), o que [Receita por Cliente] retorna para ela?$q$, $q$["Um erro de divisão por zero que quebra o visual","Zero","Infinito","BLANK (em branco), porque DIVIDE trata denominador zero ou vazio sem erro"]$q$::jsonb, null),
  ($q$pbi-the-warden-override$q$, $q$pbi-the-warden$q$, 1, $q$O filtro substituído$q$, $q$Valor de Vendas Roupas numa célula de outra categoria.$q$, 20, $q$choice$q$, array[]::text[], $q$CALCULATE substitui filtros$q$, $q$pbi-calculate$q$, $q$Na matriz, qual valor [Vendas Roupas] mostra na célula E-commerce × Calçados?$q$, $q$["200","600","1000","(em branco)"]$q$::jsonb, null),
  ($q$pbi-the-warden-channel$q$, $q$pbi-the-warden$q$, 2, $q$Fatia do canal$q$, $q$% no Canal de uma célula.$q$, 20, $q$answer$q$, array[]::text[], $q$ALL em uma coluna$q$, $q$pbi-calculate$q$, $q$Qual o valor de [% no Canal] na célula E-commerce × Acessórios (em %)?$q$, null, $q$number$q$),
  ($q$pbi-the-warden-total$q$, $q$pbi-the-warden$q$, 3, $q$Fatia do império$q$, $q$% Total de uma célula.$q$, 20, $q$answer$q$, array[]::text[], $q$% do total com REMOVEFILTERS$q$, $q$pbi-calculate$q$, $q$Qual o valor de [% Total] na célula Loja Física × Roupas (em %)?$q$, null, $q$number$q$),
  ($q$pbi-the-warden-slicer$q$, $q$pbi-the-warden$q$, 4, $q$A cela do segmentador$q$, $q$Corrigir o % quando há segmentador.$q$, 20, $q$choice$q$, array[]::text[], $q$ALLSELECTED x REMOVEFILTERS$q$, $q$pbi-calculate$q$, $q$A gerente coloca um segmentador Canal = E-commerce e quer que [% Total] some 100% dentro do que está selecionado. Hoje o total da matriz mostra 60%. Qual ajuste resolve?$q$, $q$["Trocar REMOVEFILTERS() por ALL(fVendas[Valor])","Trocar DIVIDE pelo operador /","Trocar REMOVEFILTERS() por ALLSELECTED(), que respeita os filtros externos ao visual (como o segmentador)","Desligar a interação do segmentador com a matriz"]$q$::jsonb, null),
  ($q$pbi-the-warden-big$q$, $q$pbi-the-warden$q$, 5, $q$Só os grandes$q$, $q$Vendas Grandes para um canal.$q$, 20, $q$answer$q$, array[]::text[], $q$FILTER como argumento do CALCULATE$q$, $q$pbi-calculate$q$, $q$Qual valor [Vendas Grandes] mostra na linha E-commerce (total da linha)?$q$, null, $q$number$q$),
  ($q$pbi-the-chronomancer-ytd$q$, $q$pbi-the-chronomancer$q$, 1, $q$O acúmulo$q$, $q$Vendas YTD em junho de 2025.$q$, 20, $q$answer$q$, array[]::text[], $q$TOTALYTD$q$, $q$pbi-time$q$, $q$Qual valor [Vendas YTD] mostra para junho de 2025?$q$, null, $q$number$q$),
  ($q$pbi-the-chronomancer-ytd-growth$q$, $q$pbi-the-chronomancer$q$, 2, $q$O semestre contra o passado$q$, $q$Crescimento do acumulado do ano.$q$, 20, $q$answer$q$, array[]::text[], $q$YTD x YTD do ano anterior$q$, $q$pbi-time$q$, $q$Em junho de 2025, qual é o crescimento de [Vendas YTD] sobre [Vendas YTD LY], em %?$q$, null, $q$number$q$),
  ($q$pbi-the-chronomancer-april$q$, $q$pbi-the-chronomancer$q$, 3, $q$O mês que caiu$q$, $q$YoY % de abril de 2025.$q$, 20, $q$answer$q$, array[]::text[], $q$SAMEPERIODLASTYEAR e YoY %$q$, $q$pbi-time$q$, $q$Qual o valor de [YoY %] em abril de 2025, em %?$q$, null, $q$number$q$),
  ($q$pbi-the-chronomancer-fiscal$q$, $q$pbi-the-chronomancer$q$, 4, $q$O ano que começa em abril$q$, $q$Ajustar o acumulado para o ano fiscal.$q$, 20, $q$choice$q$, array[]::text[], $q$Ano fiscal no TOTALYTD$q$, $q$pbi-time$q$, $q$A controladoria avisa que o ano fiscal da Ampulheta vai de 1º de abril a 31 de março. Como ajustar o acumulado?$q$, $q$["TOTALYTD ( [Vendas], dCalendario[Data], \"03-31\" )","TOTALYTD ( [Vendas], dCalendario[Data], \"04-01\" )","TOTALYTD ( [Vendas], DATEADD ( dCalendario[Data], 3, MONTH ) )","Não é possível; é preciso criar uma segunda tabela de fatos"]$q$::jsonb, null),
  ($q$pbi-the-chronomancer-moving$q$, $q$pbi-the-chronomancer$q$, 5, $q$A média que anda$q$, $q$Média móvel de 3 meses.$q$, 20, $q$answer$q$, array[]::text[], $q$DATESINPERIOD$q$, $q$pbi-time$q$, $q$Qual valor [Media Movel 3M] mostra para junho de 2025?$q$, null, $q$number$q$),
  ($q$pbi-the-mirage-pie$q$, $q$pbi-the-mirage$q$, 1, $q$A pizza de 14 fatias$q$, $q$Escolher o visual certo para comparar categorias.$q$, 20, $q$choice$q$, array[]::text[], $q$Escolha de visual$q$, $q$pbi-visuals$q$, $q$Na versão completa do relatório há 14 subcategorias num gráfico de pizza, e o diretor quer saber "quais vendem mais". Qual troca é melhor?$q$, $q$["Gráfico de rosca com legenda à direita","Gráfico de barras horizontais ordenado do maior para o menor, com rótulos de dados","Gráfico de linhas com uma linha por subcategoria","Mapa de árvore sem rótulos, ordenado alfabeticamente"]$q$::jsonb, null),
  ($q$pbi-the-mirage-best$q$, $q$pbi-the-mirage$q$, 2, $q$Quem bateu a meta$q$, $q$Melhor atingimento no nível Categoria.$q$, 20, $q$answer$q$, array[]::text[], $q$Drill e níveis de hierarquia$q$, $q$pbi-visuals$q$, $q$No nível Categoria (antes do drill), qual categoria tem o maior Atingimento? Responda com o nome.$q$, null, $q$text$q$),
  ($q$pbi-the-mirage-red$q$, $q$pbi-the-mirage$q$, 3, $q$O vermelho escondido$q$, $q$Contar subcategorias em vermelho.$q$, 20, $q$answer$q$, array[]::text[], $q$Formatação condicional$q$, $q$pbi-visuals$q$, $q$Depois de expandir para o nível Subcategoria (todas as categorias), quantas barras ficam vermelhas?$q$, null, $q$number$q$),
  ($q$pbi-the-mirage-card$q$, $q$pbi-the-mirage$q$, 4, $q$O cartão que não deve mudar$q$, $q$Configurar interações.$q$, 20, $q$choice$q$, array[]::text[], $q$Interações e segmentadores$q$, $q$pbi-visuals$q$, $q$O cartão "Vendas da empresa" deve mostrar sempre o total geral (1500), mesmo quando alguém escolhe uma categoria no segmentador. Qual é a solução mais simples e transparente?$q$, $q$["Em Editar Interações, selecionar o segmentador e marcar \"Nenhum\" no cartão","Duplicar a página sem o segmentador","Trocar o segmentador por um filtro no nível do relatório","Ativar a sincronização de segmentadores"]$q$::jsonb, null),
  ($q$pbi-the-mirage-a11y$q$, $q$pbi-the-mirage$q$, 5, $q$Vermelho para quem?$q$, $q$Acessibilidade da formatação condicional.$q$, 20, $q$choice$q$, array[]::text[], $q$Acessibilidade$q$, $q$pbi-visuals$q$, $q$Parte da diretoria tem daltonismo vermelho-verde. Qual ajuste mantém a regra de alerta acessível?$q$, $q$["Trocar o vermelho por laranja e o verde por amarelo","Remover a formatação condicional","Aumentar a saturação das cores","Complementar a cor com ícone ou rótulo (ex.: \"abaixo da meta\" e o % de atingimento) e usar uma paleta segura para daltonismo, com bom contraste"]$q$::jsonb, null),
  ($q$pbi-the-herald-dani$q$, $q$pbi-the-herald$q$, 1, $q$Duas coroas$q$, $q$O que a gerente de duas regiões enxerga.$q$, 20, $q$answer$q$, array[]::text[], $q$RLS dinâmica$q$, $q$pbi-storytelling$q$, $q$Quando dani@farol.com abre o relatório, qual valor o cartão de [Vendas] (sem outros filtros) mostra?$q$, null, $q$number$q$),
  ($q$pbi-the-herald-share$q$, $q$pbi-the-herald$q$, 2, $q$O todo que ela vê$q$, $q$% da Rede sob RLS.$q$, 20, $q$answer$q$, array[]::text[], $q$RLS x ALL$q$, $q$pbi-storytelling$q$, $q$Para ana@farol.com, qual valor [% da Rede] mostra na linha da loja L1, em %?$q$, null, $q$number$q$),
  ($q$pbi-the-herald-director$q$, $q$pbi-the-herald$q$, 3, $q$A diretora$q$, $q$Dar visão completa a quem precisa.$q$, 20, $q$choice$q$, array[]::text[], $q$Publicação e funções de RLS$q$, $q$pbi-storytelling$q$, $q$A diretora comercial, que é Visualizador no workspace, precisa ver todas as regiões, sem ganhar permissão de edição no workspace. Qual é a abordagem correta?$q$, $q$["Adicionar o e-mail dela em dAcesso com Regiao = \"Todas\"","Torná-la Administradora do workspace para não ser filtrada","Enviar a ela o arquivo .pbix por e-mail","Criar a função \"Diretoria\" sem regra de filtro (vê tudo) e atribuir a diretora a essa função no conjunto de dados publicado"]$q$::jsonb, null),
  ($q$pbi-the-herald-story$q$, $q$pbi-the-herald$q$, 4, $q$A mensagem do conselho$q$, $q$Montar a página executiva.$q$, 20, $q$choice$q$, array[]::text[], $q$Storytelling com dados$q$, $q$pbi-storytelling$q$, $q$Qual estrutura de página executiva tem mais chance de ser entendida em 10 segundos pelo conselho?$q$, $q$["Uma tabela com todas as lojas e 20 colunas, para o conselho tirar as próprias conclusões","Título com a conclusão (\"Sul responde por 41% das vendas; Norte abaixo da meta\"), KPIs com comparação à meta no topo, tendência no meio e detalhe por loja embaixo","Seis gráficos de pizza do mesmo tamanho, um por indicador","Um mapa grande com bolhas e o título \"Dashboard de Vendas\""]$q$::jsonb, null),
  ($q$pbi-the-herald-speed$q$, $q$pbi-the-herald$q$, 5, $q$O sopro lento$q$, $q$Diagnosticar lentidão.$q$, 20, $q$choice$q$, array[]::text[], $q$Performance do modelo$q$, $q$pbi-storytelling$q$, $q$O Performance Analyzer mostra que a página leva 9 s. O modelo tem a coluna DataHora (com segundos) em fVendas, 60 colunas não usadas e "Data/hora automática" ativada. Qual pacote de ações mais ajuda?$q$, $q$["Trocar todos os visuais por tabelas","Ativar relacionamentos bidirecionais para acelerar os filtros","Remover colunas não usadas, separar DataHora em Data e Hora (ou descartar a hora), desativar Data/hora automática e usar uma dCalendario","Converter todas as medidas em colunas calculadas"]$q$::jsonb, null),
  ($q$powerbi-final-boss-ytd$q$, $q$powerbi-final-boss$q$, 1, $q$O acumulado da coroa$q$, $q$Vendas YTD da rede em fevereiro de 2025.$q$, 20, $q$answer$q$, array[]::text[], $q$TOTALYTD e integridade do modelo$q$, $q$pbi-time$q$, $q$Um cartão filtrado apenas por dCalendario em fevereiro de 2025, sem RLS, mostra [Vendas YTD]. Qual é o valor?$q$, null, $q$number$q$),
  ($q$powerbi-final-boss-yoy$q$, $q$powerbi-final-boss$q$, 2, $q$O Norte contra o passado$q$, $q$YoY % do Norte em fevereiro de 2025.$q$, 20, $q$answer$q$, array[]::text[], $q$SAMEPERIODLASTYEAR com filtro de dimensão$q$, $q$pbi-time$q$, $q$Numa matriz por dLoja[Regiao] e mês, qual é o [YoY %] da região Norte em fevereiro de 2025, em %?$q$, null, $q$number$q$),
  ($q$powerbi-final-boss-blank$q$, $q$powerbi-final-boss$q$, 3, $q$A loja fantasma$q$, $q$Diagnosticar a linha em branco.$q$, 20, $q$choice$q$, array[]::text[], $q$Integridade referencial$q$, $q$pbi-model$q$, $q$A matriz por Regiao mostra, em fevereiro de 2025, uma linha "(Em branco)" com 30. Qual é o diagnóstico e a correção certa?$q$, $q$["Erro de SAMEPERIODLASTYEAR, que cria linhas vazias quando o ano anterior não tem dados; trocar por DATEADD","L4 existe em fVendas mas não em dLoja; cadastrar L4 (com sua região) na origem de dLoja e atualizar o modelo","O relacionamento deveria ser bidirecional para a fato preencher a dimensão","É um subtotal da matriz; basta desligar os subtotais"]$q$::jsonb, null),
  ($q$powerbi-final-boss-share$q$, $q$powerbi-final-boss$q$, 4, $q$A fatia do Sul$q$, $q$% da Regiao do Sul em fevereiro de 2025.$q$, 20, $q$answer$q$, array[]::text[], $q$ALL e linhas sem correspondência$q$, $q$pbi-calculate$q$, $q$Na mesma matriz (Regiao × mês, sem RLS e ainda sem corrigir L4), qual é o [% da Regiao] do Sul em fevereiro de 2025, em %?$q$, null, $q$number$q$),
  ($q$powerbi-final-boss-rls$q$, $q$powerbi-final-boss$q$, 5, $q$O olhar do Norte$q$, $q$O que a função Norte enxerga.$q$, 20, $q$choice$q$, array[]::text[], $q$RLS e propagação de filtro$q$, $q$pbi-storytelling$q$, $q$Um gerente na função "Norte" abre um cartão de [Vendas] filtrado para o ano de 2025. Que valor ele vê?$q$, $q$["300","310","270","580"]$q$::jsonb, null),
  ($q$proj-scope-wraith-question$q$, $q$proj-scope-wraith$q$, 1, $q$A pergunta certa$q$, $q$Transformar o pedido vago em uma pergunta de negócio.$q$, 20, $q$choice$q$, array[]::text[], $q$Pergunta de negócio$q$, $q$proj-planning$q$, $q$Qual destas é a melhor pergunta de negócio para guiar o projeto?$q$, $q$["Como estão as vendas da Casa Lumen?","Quais gráficos a diretoria gostaria de ver no dashboard de vendas?","A taxa de recompra caiu entre T1 e T2? Em quais segmentos de clientes, e qual alavanca de CRM tem mais chance de recuperá-la no T3?","Qual foi a receita total de 2026 por categoria de produto?"]$q$::jsonb, null),
  ($q$proj-scope-wraith-drop$q$, $q$proj-scope-wraith$q$, 2, $q$O tamanho da queda$q$, $q$Medir a variação da taxa de recompra.$q$, 20, $q$answer$q$, array[]::text[], $q$Definição e cálculo de métricas$q$, $q$proj-planning$q$, $q$Taxa de recompra = clientes com 2+ pedidos / clientes ativos. Em quantos pontos percentuais a taxa de recompra caiu de T1 para T2? (responda só o número, ex.: 2.5)$q$, null, $q$number$q$),
  ($q$proj-scope-wraith-metric$q$, $q$proj-scope-wraith$q$, 3, $q$A métrica que importa$q$, $q$Escolher a métrica principal do projeto.$q$, 20, $q$choice$q$, array[]::text[], $q$Métrica principal$q$, $q$proj-planning$q$, $q$A receita cresceu cerca de 4% no T2. Por que ela NÃO deve ser a métrica principal deste projeto?$q$, $q$["Porque o crescimento veio de mais clientes ativos e esconde a piora na retenção, que é o problema que a decisão de CRM precisa resolver","Porque receita não pode ser calculada por trimestre","Porque o ticket médio subiu muito e distorce a receita","Porque receita é uma métrica financeira e projetos de dados não devem usá-la"]$q$::jsonb, null),
  ($q$proj-scope-wraith-ticket$q$, $q$proj-scope-wraith$q$, 4, $q$Ticket médio$q$, $q$Checar se o ticket explica o crescimento.$q$, 20, $q$answer$q$, array[]::text[], $q$Métricas de apoio$q$, $q$proj-planning$q$, $q$Qual foi o ticket médio (receita / pedidos) do T2, em reais, com 2 casas decimais?$q$, null, $q$number$q$),
  ($q$proj-scope-wraith-scope$q$, $q$proj-scope-wraith$q$, 5, $q$Cortar a névoa$q$, $q$Definir o que fica fora do escopo.$q$, 20, $q$choice$q$, array[]::text[], $q$Escopo e hipóteses$q$, $q$proj-planning$q$, $q$Com 4 semanas de prazo, qual item faz mais sentido deixar FORA do escopo da primeira entrega?$q$, $q$["Comparar a recompra de clientes que usaram cupom com a de quem não usou","Documentar a definição de \"cliente ativo\" e de \"recompra\" com a diretora","Construir um modelo de previsão de demanda por SKU para o estoque","Segmentar a taxa de recompra por canal de aquisição e por categoria da primeira compra"]$q$::jsonb, null),
  ($q$proj-corrupted-ledger-dedup$q$, $q$proj-corrupted-ledger$q$, 1, $q$Duplicatas$q$, $q$Contar as linhas após remover duplicatas exatas.$q$, 20, $q$answer$q$, array[]::text[], $q$Duplicidade e chave primária$q$, $q$proj-data$q$, $q$Quantas linhas restam na amostra depois de remover as duplicatas exatas?$q$, null, $q$number$q$),
  ($q$proj-corrupted-ledger-nulls$q$, $q$proj-corrupted-ledger$q$, 2, $q$Completude$q$, $q$Medir o percentual de nulos.$q$, 20, $q$answer$q$, array[]::text[], $q$Completude (nulos)$q$, $q$proj-data$q$, $q$Depois de remover a duplicata, qual o percentual de linhas sem cliente_id? (2 casas decimais, sem o símbolo %)$q$, null, $q$number$q$),
  ($q$proj-corrupted-ledger-city$q$, $q$proj-corrupted-ledger$q$, 3, $q$Padronização$q$, $q$Tratar a coluna cidade.$q$, 20, $q$choice$q$, array[]::text[], $q$Consistência e padronização$q$, $q$proj-data$q$, $q$Qual é o tratamento mais adequado para a coluna cidade?$q$, $q$["Criar uma tabela de-para (ex.: \"sao paulo\" e \"SP\" → \"São Paulo\"), aplicar na limpeza e registrar a regra no log de qualidade","Deixar como está: o Power BI agrupa automaticamente valores parecidos","Trocar a cidade pelo cliente_id, que é mais confiável","Excluir as linhas com \"sao paulo\" e \"SP\", pois estão erradas"]$q$::jsonb, null),
  ($q$proj-corrupted-ledger-negative$q$, $q$proj-corrupted-ledger$q$, 4, $q$O pedido negativo$q$, $q$Decidir o que fazer com quantidades negativas.$q$, 20, $q$choice$q$, array[]::text[], $q$Validade e regras de negócio$q$, $q$proj-data$q$, $q$O pedido 1004 tem qtd -1 e valor -95,00. O que fazer?$q$, $q$["Trocar o sinal para positivo e seguir a análise","Confirmar com o dono do sistema se é estorno/devolução; se for, separar como devolução, não como venda, e documentar a regra","Substituir pela média de quantidade das outras linhas","Apagar a linha, porque quantidade negativa é impossível"]$q$::jsonb, null),
  ($q$proj-corrupted-ledger-issues$q$, $q$proj-corrupted-ledger$q$, 5, $q$Inventário de problemas$q$, $q$Identificar todos os problemas de validade.$q$, 20, $q$choice$q$, array[]::text[], $q$Perfil de dados$q$, $q$proj-data$q$, $q$Além da duplicata, dos nulos, da cidade e do pedido negativo, quais outros dois problemas a amostra tem?$q$, $q$["Pedido 1006 com qtd 4 acima da média e pedido 1001 com valor alto","Pedido 1002 com valor de 95,00 e pedido 1006 em Santos, fora da capital","Não há outros problemas na amostra","Pedido 1005 com data inválida (mês 13) e pedido 1007 com qtd 2 e valor_total 0,00"]$q$::jsonb, null),
  ($q$proj-insight-automaton-net$q$, $q$proj-insight-automaton$q$, 1, $q$Faturamento líquido$q$, $q$Bruto menos reembolsos, por loja.$q$, 20, $q$column$q$, array[$q$store_id$q$]::text[], $q$LEFT JOIN + agregação$q$, $q$proj-analysis$q$, null, null, null),
  ($q$proj-insight-automaton-refund-rate$q$, $q$proj-insight-automaton$q$, 2, $q$Taxa de reembolso$q$, $q$Percentual reembolsado, por loja.$q$, 20, $q$column$q$, array[$q$store_id$q$]::text[], $q$Razão entre agregações$q$, $q$proj-analysis$q$, null, null, null),
  ($q$proj-insight-automaton-category$q$, $q$proj-insight-automaton$q$, 3, $q$Mix de categorias$q$, $q$Faturamento bruto por categoria.$q$, 20, $q$column$q$, array[$q$category$q$]::text[], $q$JOIN com dimensão$q$, $q$proj-analysis$q$, null, null, null),
  ($q$proj-insight-automaton-month$q$, $q$proj-insight-automaton$q$, 4, $q$Tendência mensal$q$, $q$Faturamento bruto por mês.$q$, 20, $q$column$q$, array[$q$mes$q$]::text[], $q$Agregação por período$q$, $q$proj-analysis$q$, null, null, null),
  ($q$proj-insight-automaton-tier$q$, $q$proj-insight-automaton$q$, 5, $q$Valor por fidelidade$q$, $q$Faturamento bruto por tier de cliente.$q$, 20, $q$column$q$, array[$q$tier$q$]::text[], $q$Segmentação de clientes$q$, $q$proj-data$q$, null, null, null),
  ($q$proj-vanity-mask-attainment$q$, $q$proj-vanity-mask$q$, 1, $q$Atingimento total$q$, $q$Calcular o KPI principal do painel.$q$, 20, $q$answer$q$, array[]::text[], $q$Cálculo de KPI$q$, $q$proj-dashboard$q$, $q$Qual o atingimento total da meta da empresa em junho, em %, com 2 casas decimais?$q$, null, $q$number$q$),
  ($q$proj-vanity-mask-worst$q$, $q$proj-vanity-mask$q$, 2, $q$O ponto de atenção$q$, $q$Encontrar a região que precisa de ação.$q$, 20, $q$answer$q$, array[]::text[], $q$Leitura de KPI$q$, $q$proj-dashboard$q$, $q$Qual região tem o menor atingimento da meta? (responda o nome da região)$q$, null, $q$text$q$),
  ($q$proj-vanity-mask-visual$q$, $q$proj-vanity-mask$q$, 3, $q$O visual certo$q$, $q$Escolher como comparar realizado e meta.$q$, 20, $q$choice$q$, array[]::text[], $q$Escolha de visual$q$, $q$proj-dashboard$q$, $q$Qual visual comunica melhor o realizado versus a meta das 4 regiões?$q$, $q$["Um gráfico de pizza com a receita de cada região","Barras horizontais com a receita por região e um marcador da meta em cada barra (bullet chart), ordenadas por atingimento","Um mapa de calor com cores por região, sem números","Quatro velocímetros (gauges), um por região"]$q$::jsonb, null),
  ($q$proj-vanity-mask-layout$q$, $q$proj-vanity-mask$q$, 4, $q$Hierarquia$q$, $q$Organizar o layout para o público.$q$, 20, $q$choice$q$, array[]::text[], $q$Layout e público$q$, $q$proj-dashboard$q$, $q$Qual layout atende melhor ao diretor comercial?$q$, $q$["Cartões de KPI no topo (receita, meta, atingimento, variação vs mês anterior), abaixo o comparativo por região e, por fim, detalhe em outra página ou via drill-through","A tabela de 40 colunas no topo, para o diretor tirar as próprias conclusões","Um único número gigante de receita total e nada mais","Os 14 visuais mantidos, só com cores mais sóbrias"]$q$::jsonb, null),
  ($q$proj-vanity-mask-ticket$q$, $q$proj-vanity-mask$q$, 5, $q$Diagnóstico$q$, $q$Explicar o desempenho da região crítica.$q$, 20, $q$choice$q$, array[]::text[], $q$Métricas de apoio$q$, $q$proj-analysis$q$, $q$Comparando ticket médio (receita / pedidos) das regiões, o que se pode dizer da região com pior atingimento?$q$, $q$["Ela tem o maior número de pedidos, então o problema é desconto excessivo","Seu ticket médio é o menor de todas as regiões, o que explica a meta não batida","Seu ticket (≈ R$ 122,58) está entre os maiores; o problema parece estar no volume de pedidos, não no valor por pedido","Não é possível calcular ticket médio sem a tabela de clientes"]$q$::jsonb, null),
  ($q$portfolio-boss-critical$q$, $q$portfolio-boss$q$, 1, $q$O risco crítico$q$, $q$Identificar o problema mais urgente.$q$, 20, $q$choice$q$, array[]::text[], $q$Segurança e dados pessoais$q$, $q$proj-portfolio$q$, $q$Qual problema precisa ser resolvido PRIMEIRO?$q$, $q$["As mensagens de commit não explicam nada","O repositório público expõe uma senha (.env) e dados pessoais de clientes (CPF, telefone): é risco de segurança e de LGPD","O README é curto demais","O nome dos notebooks está pouco profissional"]$q$::jsonb, null),
  ($q$portfolio-boss-secret$q$, $q$portfolio-boss$q$, 2, $q$Segredo vazado$q$, $q$Tratar uma credencial já publicada.$q$, 20, $q$choice$q$, array[]::text[], $q$Git: histórico e .gitignore$q$, $q$proj-portfolio$q$, $q$Qual é o tratamento correto para o .env que já foi publicado?$q$, $q$["Trocar (revogar) a senha imediatamente, remover o arquivo do histórico (ou recriar o repositório), adicionar .env ao .gitignore e usar um .env.example sem valores","Tornar o repositório privado por um dia e depois público de novo","Renomear o arquivo para .env.old","Apagar o arquivo em um novo commit; isso remove a senha do GitHub"]$q$::jsonb, null),
  ($q$portfolio-boss-status$q$, $q$portfolio-boss$q$, 3, $q$Antes de cada commit$q$, $q$Conhecer o comando de inspeção do Git.$q$, 20, $q$answer$q$, array[]::text[], $q$Git básico$q$, $q$proj-portfolio$q$, $q$Qual comando do Git mostra quais arquivos estão modificados, preparados (staged) ou ainda não rastreados, antes de você fazer o commit?$q$, null, $q$text$q$),
  ($q$portfolio-boss-readme$q$, $q$portfolio-boss$q$, 4, $q$O README que vende$q$, $q$Escolher a abertura do README.$q$, 20, $q$choice$q$, array[]::text[], $q$README de portfólio$q$, $q$proj-portfolio$q$, $q$Qual abertura de README é a mais forte para um recrutador que vai ler por 30 segundos?$q$, $q$["\"# analise-vendas — Projeto feito com muito carinho durante o curso de dados. Espero que gostem!\"","\"# Análise de Vendas — Para rodar: pip install -r requirements.txt e depois jupyter notebook.\"","\"# Análise de Vendas — Este projeto usa Python, SQL, pandas, numpy, matplotlib, seaborn, scikit-learn, Power BI, Excel e Git.\"","\"# Análise de Vendas — Uma rede de 6 lojas perdia 8,6% do faturamento em reembolsos. Analisei 120 vendas e 11 devoluções em SQL e mostrei que uma única loja concentra 57% dos reembolsos. [Dashboard] [Notebook]\""]$q$::jsonb, null),
  ($q$portfolio-boss-commits$q$, $q$portfolio-boss$q$, 5, $q$Histórico legível$q$, $q$Escrever commits que contam a história.$q$, 20, $q$choice$q$, array[]::text[], $q$Boas práticas de commit$q$, $q$proj-portfolio$q$, $q$Qual sequência de mensagens de commit segue as boas práticas?$q$, $q$["\"update\", \"update 2\", \"final\", \"final agora vai\"","\"Adiciona limpeza de duplicatas em pedidos\", \"Cria consulta de faturamento líquido por loja\", \"Documenta métricas no README\"","\"mudei umas coisas no notebook e no dashboard e no readme também\"","\"commit\", \"commit\", \"commit\""]$q$::jsonb, null),
  ($q$project-final-boss-churn$q$, $q$project-final-boss$q$, 1, $q$Churn geral$q$, $q$Calcular a métrica principal.$q$, 20, $q$answer$q$, array[]::text[], $q$Métricas de retenção$q$, $q$proj-planning$q$, $q$Qual foi o churn geral do clube em setembro, em %, com 2 casas decimais?$q$, null, $q$number$q$),
  ($q$project-final-boss-mrr$q$, $q$project-final-boss$q$, 2, $q$O tamanho da perda$q$, $q$Quantificar o impacto financeiro.$q$, 20, $q$answer$q$, array[]::text[], $q$Impacto financeiro$q$, $q$proj-analysis$q$, $q$Quanto de MRR (em reais) o clube perdeu com os cancelamentos de setembro, somando os 3 planos?$q$, null, $q$number$q$),
  ($q$project-final-boss-priority$q$, $q$project-final-boss$q$, 3, $q$Onde agir$q$, $q$Transformar números em recomendação.$q$, 20, $q$choice$q$, array[]::text[], $q$Recomendação de negócio$q$, $q$proj-analysis$q$, $q$Qual recomendação é a mais bem sustentada pelos dados?$q$, $q$["Dividir o orçamento igualmente entre os planos, já que todos têm cancelamentos","Não agir: churn de 6,87% é normal em qualquer mercado","Priorizar o Premium, porque é o plano mais caro","Priorizar o Básico: tem o maior churn (9%) e responde por mais da metade do MRR perdido; propor um teste de ação de retenção nesse plano"]$q$::jsonb, null),
  ($q$project-final-boss-causal$q$, $q$project-final-boss$q$, 4, $q$A armadilha causal$q$, $q$Evitar uma conclusão sem sustentação.$q$, 20, $q$choice$q$, array[]::text[], $q$Correlação e causalidade$q$, $q$proj-analysis$q$, $q$Um gerente sugere: "o Premium tem churn de 3%; se migrarmos todo mundo para o Premium, o churn cai". Qual é a melhor resposta?$q$, $q$["Os dados mostram associação, não causa: quem escolhe o Premium já é um cliente mais engajado (viés de seleção). Para medir o efeito, seria preciso um teste controlado, como uma oferta de upgrade para um grupo aleatório","Discordo, porque o Premium tem menos assinantes e por isso o número não conta","Concordo, desde que o preço do Premium seja reduzido para o do Básico","Concordo: os dados provam que o plano Premium causa retenção"]$q$::jsonb, null),
  ($q$project-final-boss-delivery$q$, $q$project-final-boss$q$, 5, $q$A entrega final$q$, $q$Fechar o projeto do jeito profissional.$q$, 20, $q$choice$q$, array[]::text[], $q$Entrega e publicação$q$, $q$proj-portfolio$q$, $q$Qual pacote de entrega fecha o projeto de forma mais profissional?$q$, $q$["Enviar o notebook por e-mail para a CEO, com o código completo","Publicar só o dashboard, sem documentação, para não confundir a CEO","Resumo executivo de 1 página (problema, números, recomendação, próximos passos), dashboard com churn e MRR perdido por plano, e repositório com README, consultas, dicionário de dados e limitações (ex.: só 1 mês de dados)","Uma apresentação de 40 slides com todos os gráficos explorados durante a análise"]$q$::jsonb, null),
  ($q$en-lexicon-wraith-eventually$q$, $q$en-lexicon-wraith$q$, 1, $q$Eventually$q$, $q$Entender o falso cognato "eventually".$q$, 20, $q$choice$q$, array[]::text[], $q$Falsos cognatos$q$, $q$en-vocabulary$q$, $q$Na frase "Eventually we'll backfill it", o que Laura promete?$q$, $q$["Talvez, se der tempo, os dados sejam recuperados","Os dados já foram recuperados hoje de manhã","Os dados de ontem nunca serão recuperados","Em algum momento (mais tarde) os dados faltantes serão preenchidos retroativamente"]$q$::jsonb, null),
  ($q$en-lexicon-wraith-cause$q$, $q$en-lexicon-wraith$q$, 2, $q$A causa da falha$q$, $q$Entender o que quebrou o pipeline.$q$, 20, $q$choice$q$, array[]::text[], $q$Vocabulário de pipeline$q$, $q$en-vocabulary$q$, $q$Segundo Laura, por que o pipeline quebrou?$q$, $q$["A fonte de dados anterior ao pipeline (a API) mudou a estrutura dos dados","A tabela daily_orders foi apagada por engano","O CFO pediu uma métrica nova","Os outliers de order_value travaram a carga"]$q$::jsonb, null),
  ($q$en-lexicon-wraith-outlier$q$, $q$en-lexicon-wraith$q$, 3, $q$O limiar do outlier$q$, $q$Ler no texto o valor que Laura considera anormal.$q$, 20, $q$answer$q$, array[]::text[], $q$Outliers$q$, $q$en-vocabulary$q$, $q$Acima de qual valor em dólares Laura viu pedidos que considera outliers? Responda só o número.$q$, null, $q$number$q$),
  ($q$en-lexicon-wraith-actually$q$, $q$en-lexicon-wraith$q$, 4, $q$Actually$q$, $q$Entender o falso cognato "actually".$q$, 20, $q$choice$q$, array[]::text[], $q$Falsos cognatos$q$, $q$en-vocabulary$q$, $q$Qual é a melhor tradução de "Actually, she asked for one extra metric"?$q$, $q$["Atualmente, ela pede uma métrica extra","Na verdade, ela pediu uma métrica a mais","Ela pediu, de fato, para tirar uma métrica","Eventualmente ela vai pedir uma métrica extra"]$q$::jsonb, null),
  ($q$en-lexicon-wraith-stakeholder$q$, $q$en-lexicon-wraith$q$, 5, $q$O stakeholder$q$, $q$Identificar quem é o principal interessado no relatório.$q$, 20, $q$answer$q$, array[]::text[], $q$Stakeholders$q$, $q$en-vocabulary$q$, $q$Quem é o principal stakeholder do relatório de KPIs? Escreva a sigla do cargo, como no texto.$q$, null, $q$text$q$),
  ($q$en-changelog-golem-install$q$, $q$en-changelog-golem$q$, 1, $q$O servidor$q$, $q$Entender o impacto da versão mínima de Python.$q$, 20, $q$choice$q$, array[]::text[], $q$Breaking changes$q$, $q$en-reading$q$, $q$O que acontece se o time tentar usar a tablekit 3.0.0 no servidor atual?$q$, $q$["Funciona, mas com um aviso de deprecation","Funciona normalmente, porque só o 3.8 deixou de ser suportado","Não é suportado: é preciso atualizar o Python para 3.10 ou mais antes","Funciona até a versão 4.0"]$q$::jsonb, null),
  ($q$en-changelog-golem-sep$q$, $q$en-changelog-golem$q$, 2, $q$O argumento removido$q$, $q$Encontrar o substituto do argumento removido.$q$, 20, $q$answer$q$, array[]::text[], $q$Leitura de changelog$q$, $q$en-reading$q$, $q$Qual argumento deve substituir sep na chamada de read_table? Escreva só o nome.$q$, null, $q$text$q$),
  ($q$en-changelog-golem-deprecated$q$, $q$en-changelog-golem$q$, 3, $q$O método obsoleto$q$, $q$Entender a diferença entre deprecated e removed.$q$, 20, $q$choice$q$, array[]::text[], $q$Deprecations$q$, $q$en-reading$q$, $q$E a linha t.to_excel('relatorio.xlsx') na versão 3.0.0?$q$, $q$["Ainda funciona, mas deve ser migrada para export(format=\"xlsx\") antes da 4.0","Quebra imediatamente na 3.0.0","Foi corrigida e agora é mais rápida","Precisa do argumento subset para funcionar"]$q$::jsonb, null),
  ($q$en-changelog-golem-merge$q$, $q$en-changelog-golem$q$, 4, $q$O problema conhecido$q$, $q$Avaliar o risco do known issue no caso do time.$q$, 20, $q$choice$q$, array[]::text[], $q$Known issues$q$, $q$en-reading$q$, $q$O known issue do merge() afeta o pipeline do time?$q$, $q$["Não, porque ele só afeta tabelas vazias","Não, porque já foi corrigido na 3.0.0","Só se o time usar Python 3.8","Sim: as tabelas têm mais de 10 milhões de linhas, então o merge pode ficar até 2x mais lento"]$q$::jsonb, null),
  ($q$en-changelog-golem-fix$q$, $q$en-changelog-golem$q$, 5, $q$A correção planejada$q$, $q$Ler a versão em que a lentidão será corrigida.$q$, 20, $q$answer$q$, array[]::text[], $q$Leitura de changelog$q$, $q$en-reading$q$, $q$Em qual versão a correção da lentidão do merge está planejada?$q$, null, $q$text$q$),
  ($q$en-inbox-serpent-gap$q$, $q$en-inbox-serpent$q$, 1, $q$A diferença$q$, $q$Calcular a divergência citada no e-mail.$q$, 20, $q$answer$q$, array[]::text[], $q$Leitura de e-mail$q$, $q$en-emails$q$, $q$Quantos negócios (deals) de diferença existem entre o relatório e o CRM?$q$, null, $q$number$q$),
  ($q$en-inbox-serpent-deadline$q$, $q$en-inbox-serpent$q$, 2, $q$O prazo real$q$, $q$Identificar até quando Lucas precisa entregar.$q$, 20, $q$choice$q$, array[]::text[], $q$Prazos$q$, $q$en-emails$q$, $q$Até quando, no máximo, Lucas precisa resolver o problema?$q$, $q$["Segunda-feira às 10h","Sexta-feira ao meio-dia","Sexta-feira no fim do dia","Até o fim de agosto"]$q$::jsonb, null),
  ($q$en-inbox-serpent-loop$q$, $q$en-inbox-serpent$q$, 3, $q$Loop in$q$, $q$Entender a expressão "loop in".$q$, 20, $q$choice$q$, array[]::text[], $q$Expressões de e-mail$q$, $q$en-emails$q$, $q$O que Mark pede com "please loop in Priya from Finance"?$q$, $q$["Que Lucas deixe Priya fora da conversa","Que Lucas peça a Priya para refazer o relatório","Que Lucas inclua Priya na conversa (por exemplo, em cópia no e-mail)","Que Lucas marque uma reunião recorrente com Priya"]$q$::jsonb, null),
  ($q$en-inbox-serpent-reply$q$, $q$en-inbox-serpent$q$, 4, $q$A resposta$q$, $q$Escolher a primeira resposta com o melhor tom.$q$, 20, $q$choice$q$, array[]::text[], $q$Tom profissional$q$, $q$en-emails$q$, $q$Qual é a melhor primeira resposta de Lucas?$q$, $q$["np, will check lol","Hi Mark, the report is correct. The CRM is probably wrong, as usual.","Hi Mark, I will fix everything in five minutes, don't worry!!!","Hi Mark, thanks for flagging this. I'm looking into the discrepancy now and will get back to you by Thursday EOD with an explanation. I've cc'd Priya. Best, Lucas"]$q$::jsonb, null),
  ($q$en-inbox-serpent-owner$q$, $q$en-inbox-serpent$q$, 5, $q$O dono dos números$q$, $q$Identificar quem é responsável pelos números de receita.$q$, 20, $q$answer$q$, array[]::text[], $q$Leitura de e-mail$q$, $q$en-emails$q$, $q$Quem é o "owner" dos números de receita? Escreva o primeiro nome.$q$, null, $q$text$q$),
  ($q$en-boardroom-mask-revenue$q$, $q$en-boardroom-mask$q$, 1, $q$A frase da receita$q$, $q$Descrever corretamente a tendência da receita.$q$, 20, $q$choice$q$, array[]::text[], $q$Descrever tendências$q$, $q$en-meetings$q$, $q$Qual frase descreve corretamente a receita ao longo do ano?$q$, $q$["Revenue grew in Q2, dipped slightly in Q3 and peaked in Q4.","Revenue increased steadily every quarter.","Revenue peaked in Q2 and then declined.","Revenue remained flat throughout the year."]$q$::jsonb, null),
  ($q$en-boardroom-mask-churn-peak$q$, $q$en-boardroom-mask$q$, 2, $q$O pico do churn$q$, $q$Identificar o trimestre de maior churn.$q$, 20, $q$answer$q$, array[]::text[], $q$Peak$q$, $q$en-meetings$q$, $q$In which quarter did the churn rate peak? Responda como na tabela.$q$, null, $q$text$q$),
  ($q$en-boardroom-mask-growth$q$, $q$en-boardroom-mask$q$, 3, $q$Crescimento anual$q$, $q$Calcular a variação percentual da receita de Q1 para Q4.$q$, 20, $q$answer$q$, array[]::text[], $q$Variação percentual$q$, $q$en-meetings$q$, $q$By what percentage did revenue increase from Q1 to Q4? Responda só o número (ex.: 12.5).$q$, null, $q$number$q$),
  ($q$en-boardroom-mask-pp$q$, $q$en-boardroom-mask$q$, 4, $q$Pontos percentuais$q$, $q$Descrever a variação do churn de Q2 para Q3.$q$, 20, $q$choice$q$, array[]::text[], $q$Percent x percentage points$q$, $q$en-meetings$q$, $q$Qual frase descreve corretamente o churn de Q2 para Q3?$q$, $q$["Churn fell by 0.5 percentage points.","Churn rose by 0.5%.","Churn rose by 0.5 percentage points.","Churn rose by 12.5 percentage points."]$q$::jsonb, null),
  ($q$en-boardroom-mask-walk$q$, $q$en-boardroom-mask$q$, 5, $q$Walk us through$q$, $q$Entender o pedido de um membro do board.$q$, 20, $q$choice$q$, array[]::text[], $q$Phrasal verbs de reunião$q$, $q$en-meetings$q$, $q$Um membro do board diz: "Can you walk us through the Q3 dip?". O que ele quer?$q$, $q$["Que você pule o assunto do Q3","Que você explique, passo a passo, o que causou a pequena queda no Q3","Que você caminhe até o slide do Q4","Que você mande o arquivo do Q3 por e-mail depois"]$q$::jsonb, null)
on conflict (id) do update set boss_id = excluded.boss_id, position = excluded.position, label = excluded.label, description = excluded.description, damage = excluded.damage, mode = excluded.mode, key_columns = excluded.key_columns, skill_tag = excluded.skill_tag, recovery_stage_id = excluded.recovery_stage_id, question = excluded.question, options = excluded.options, answer_format = excluded.answer_format;

insert into public.boss_objectives (id, boss_id, position, label, description, damage, mode, key_columns, skill_tag, recovery_stage_id, question, options, answer_format) values
  ($q$en-syntax-automaton-past$q$, $q$en-syntax-automaton$q$, 1, $q$Frase 1$q$, $q$Tempo verbal com marcador de passado.$q$, 20, $q$answer$q$, array[]::text[], $q$Past simple x present perfect$q$, $q$en-grammar$q$, $q$Frase (1): qual a forma verbal correta para substituir "has decreased"?$q$, null, $q$text$q$),
  ($q$en-syntax-automaton-participle$q$, $q$en-syntax-automaton$q$, 2, $q$Frase 2$q$, $q$Particípio na voz passiva.$q$, 20, $q$answer$q$, array[]::text[], $q$Voz passiva$q$, $q$en-grammar$q$, $q$Frase (2): qual palavra deve substituir "drove"?$q$, null, $q$text$q$),
  ($q$en-syntax-automaton-for$q$, $q$en-syntax-automaton$q$, 3, $q$Frase 3$q$, $q$Since x for.$q$, 20, $q$choice$q$, array[]::text[], $q$Preposições de tempo$q$, $q$en-grammar$q$, $q$Frase (3): qual é a versão correta?$q$, $q$["We are tracking this metric since six months.","We have been tracking this metric during six months ago.","We tracked this metric since six months.","We have been tracking this metric for six months."]$q$::jsonb, null),
  ($q$en-syntax-automaton-conditional$q$, $q$en-syntax-automaton$q$, 4, $q$Frase 4$q$, $q$Primeira condicional.$q$, 20, $q$choice$q$, array[]::text[], $q$Condicionais$q$, $q$en-grammar$q$, $q$Frase (4): qual é a versão correta?$q$, $q$["If the trend continues, we will reach our annual target in October.","If the trend will continue, we reach our annual target in October.","If the trend continued, we will reach our annual target in October.","If the trend continues, we would have reached our annual target in October."]$q$::jsonb, null),
  ($q$en-syntax-automaton-fewer$q$, $q$en-syntax-automaton$q$, 5, $q$Frase 5$q$, $q$Less x fewer.$q$, 20, $q$answer$q$, array[]::text[], $q$Contáveis e incontáveis$q$, $q$en-grammar$q$, $q$Frase (5): qual palavra deve substituir "Less"?$q$, null, $q$text$q$),
  ($q$en-behavioral-witch-task$q$, $q$en-behavioral-witch$q$, 1, $q$Situation x Task$q$, $q$Identificar a tarefa/desafio da história.$q$, 20, $q$choice$q$, array[]::text[], $q$Método STAR$q$, $q$en-interview$q$, $q$Qual trecho corresponde melhor ao T (Task) do STAR?$q$, $q$["\"Last year, I was the only analyst supporting the marketing team\"","\"First, I scheduled a 15-minute call\"","\"The marketing director wanted a new campaign dashboard in one week, but the data from our two ad platforms didn't match\"","\"the second version reduced manual reporting by 6 hours per week\""]$q$::jsonb, null),
  ($q$en-behavioral-witch-days$q$, $q$en-behavioral-witch$q$, 2, $q$Primeira entrega$q$, $q$Ler um dado do Result.$q$, 20, $q$answer$q$, array[]::text[], $q$Listening por transcrição$q$, $q$en-interview$q$, $q$Em quantos dias a primeira versão foi entregue? Responda só o número.$q$, null, $q$number$q$),
  ($q$en-behavioral-witch-hours$q$, $q$en-behavioral-witch$q$, 3, $q$O impacto$q$, $q$Ler a métrica de impacto.$q$, 20, $q$answer$q$, array[]::text[], $q$Resultados quantificados$q$, $q$en-interview$q$, $q$Quantas horas de trabalho manual por semana a segunda versão economizou?$q$, null, $q$number$q$),
  ($q$en-behavioral-witch-differently$q$, $q$en-behavioral-witch$q$, 4, $q$O que faria diferente$q$, $q$Responder bem a um follow-up comportamental.$q$, 20, $q$choice$q$, array[]::text[], $q$Perguntas comportamentais$q$, $q$en-interview$q$, $q$A entrevistadora pergunta: "What would you do differently?". Qual é a melhor resposta?$q$, $q$["\"Nothing, honestly. It went perfectly.\"","\"I would have talked to the director in the first week instead of waiting until she was frustrated. Now I set expectations about data limitations at the start of every project.\"","\"I would have refused the project, because one week was not enough.\"","\"I don't know, maybe I would use another tool.\""]$q$::jsonb, null),
  ($q$en-behavioral-witch-weakness$q$, $q$en-behavioral-witch$q$, 5, $q$A fraqueza$q$, $q$Responder a "What is your biggest weakness?".$q$, 20, $q$choice$q$, array[]::text[], $q$Perguntas comportamentais$q$, $q$en-interview$q$, $q$Em seguida vem: "What is your biggest weakness?". Qual resposta funciona melhor?$q$, $q$["\"I'm a perfectionist and I work too hard.\"","\"I don't really have weaknesses.\"","\"I hate working with other people, so I prefer to be alone.\"","\"Public speaking used to make me nervous, so I started presenting our weekly metrics to the team. After a few months, I feel much more comfortable, and I keep practicing.\""]$q$::jsonb, null),
  ($q$interview-boss-intro$q$, $q$interview-boss$q$, 1, $q$Tell me about yourself$q$, $q$Abrir a entrevista com um pitch relevante.$q$, 20, $q$choice$q$, array[]::text[], $q$Pitch pessoal$q$, $q$en-interview$q$, $q$Qual é a melhor abertura para "Tell me about yourself"?$q$, $q$["\"I was born in Recife, I have two brothers and I love football. I studied engineering, then...\"","\"Well, it's all on my resume, so you can read it there.\"","\"I'm a data analyst with two years of experience in SQL and Power BI. In my current role, I built the sales dashboards used by 40 managers and cut reporting time by half. Now I'm looking to work closer to Product, which is why this role caught my attention.\"","\"I need a remote job and your company pays in dollars.\""]$q$::jsonb, null),
  ($q$interview-boss-dbt$q$, $q$interview-boss$q$, 2, $q$O requisito que falta$q$, $q$Responder com honestidade sobre um "nice to have" que você não tem.$q$, 20, $q$choice$q$, array[]::text[], $q$Perguntas técnicas leves$q$, $q$en-final$q$, $q$Como responder à pergunta sobre dbt?$q$, $q$["\"Not in production yet. But I write modular SQL with CTEs and version it in Git, which is the core idea of dbt, and I've started the dbt Fundamentals course to get up to speed.\"","\"Yes, I'm an expert in dbt.\" (mesmo sem nunca ter usado)","\"No.\" (e esperar a próxima pergunta)","\"dbt is not important, Power BI is enough for everything.\""]$q$::jsonb, null),
  ($q$interview-boss-math$q$, $q$interview-boss$q$, 3, $q$O cálculo ao vivo$q$, $q$Calcular a queda percentual de usuários ativos.$q$, 20, $q$answer$q$, array[]::text[], $q$Variação percentual$q$, $q$en-meetings$q$, $q$Qual é a queda percentual de weekly active users? Responda só o número.$q$, null, $q$number$q$),
  ($q$interview-boss-wrong$q$, $q$interview-boss$q$, 4, $q$A análise errada$q$, $q$Contar uma história STAR sobre um erro próprio.$q$, 20, $q$choice$q$, array[]::text[], $q$Método STAR$q$, $q$en-interview$q$, $q$Qual resposta funciona melhor para "Tell me about a time your analysis was wrong"?$q$, $q$["\"My analyses are never wrong, I always double-check.\"","\"Once the data team gave me wrong data, so it was their fault, not mine.\"","\"I don't remember any specific case.\"","\"Last year I reported a 20% increase in conversion, but I had double-counted returning users. I told my manager the same day, sent a corrected number, and added a duplicate check to my queries. Since then, every report I send has a validation step.\""]$q$::jsonb, null),
  ($q$interview-boss-notice$q$, $q$interview-boss$q$, 5, $q$Notice period$q$, $q$Conhecer o termo usado para o aviso prévio.$q$, 20, $q$answer$q$, array[]::text[], $q$Vocabulário de entrevista$q$, $q$en-interview$q$, $q$Para responder, você diz: "My notice ______ is 30 days." Qual palavra completa a frase?$q$, null, $q$text$q$),
  ($q$empty-profile-pins$q$, $q$the-empty-profile$q$, 1, $q$O que fixar$q$, $q$Escolher os repositórios em destaque.$q$, 20, $q$choice$q$, array[]::text[], $q$Pinned repositories$q$, $q$car-github$q$, $q$Quais repositórios o Rafael deve fixar no perfil?$q$, $q$["fork-de-awesome-python, porque o projeto original tem muitas estrelas","curso-sql-modulo-4 e aula-python-3, para mostrar que estuda","Os 6 mais recentes, para mostrar atividade","analise-vendas-ecommerce, churn-telecom e dashboard-rh-powerbi: projetos completos, com README e relevantes para a vaga"]$q$::jsonb, null),
  ($q$empty-profile-readme-repo$q$, $q$the-empty-profile$q$, 2, $q$README de perfil$q$, $q$Nome do repositório especial.$q$, 20, $q$answer$q$, array[]::text[], $q$README de perfil$q$, $q$car-github$q$, $q$Para criar o README que aparece no topo do perfil, qual deve ser o nome exato do repositório público do Rafael?$q$, null, $q$text$q$),
  ($q$empty-profile-cleanup$q$, $q$the-empty-profile$q$, 3, $q$O que fazer com o resto$q$, $q$Lidar com repositórios de curso.$q$, 20, $q$choice$q$, array[]::text[], $q$Curadoria do perfil$q$, $q$car-github$q$, $q$O que fazer com teste1, teste2, Untitled e o fork sem alterações?$q$, $q$["Fazer commits vazios para parecerem ativos","Deixar como estão: quantidade impressiona","Arquivar, tornar privados ou apagar, para que o perfil mostre só trabalho que representa o nível atual","Renomear todos para \"projeto-final\""]$q$::jsonb, null),
  ($q$empty-profile-count$q$, $q$the-empty-profile$q$, 4, $q$Projetos de vitrine$q$, $q$Contar os projetos apresentáveis.$q$, 20, $q$answer$q$, array[]::text[], $q$Avaliar portfólio$q$, $q$car-github$q$, $q$Quantos dos 10 repositórios já estão prontos para servir de vitrine (projeto de dados completo, com README)? Responda com um número.$q$, null, $q$number$q$),
  ($q$empty-profile-bio$q$, $q$the-empty-profile$q$, 5, $q$A primeira linha$q$, $q$Escolher a bio.$q$, 20, $q$choice$q$, array[]::text[], $q$Bio e headline$q$, $q$car-github$q$, $q$Qual bio é a melhor para o objetivo do Rafael?$q$, $q$["\"Procuro qualquer vaga\"","\"Apaixonado por tecnologia 🚀\"","\"Estudante\"","\"Analista de Dados em formação | SQL, Python (pandas) e Power BI | projetos de vendas, churn e RH fixados abaixo\""]$q$::jsonb, null),
  ($q$ats-missing$q$, $q$the-ats-sentinel$q$, 1, $q$Palavras ausentes$q$, $q$Contar os requisitos que faltam.$q$, 20, $q$answer$q$, array[]::text[], $q$Palavras-chave da vaga$q$, $q$car-resume$q$, $q$Dos 6 requisitos da vaga (SQL, Python, Power BI, Excel, Git, estatística), quantos NÃO aparecem no currículo? Responda com um número.$q$, null, $q$number$q$),
  ($q$ats-format$q$, $q$the-ats-sentinel$q$, 2, $q$Formato legível$q$, $q$Corrigir o formato.$q$, 20, $q$choice$q$, array[]::text[], $q$Formato ATS$q$, $q$car-resume$q$, $q$Qual mudança de formato mais ajuda a Sentinela a ler o currículo?$q$, $q$["Transformar o currículo em imagem","Colocar as habilidades em um gráfico de radar","Adicionar mais cores","Uma coluna, títulos padrão (Experiência, Formação, Habilidades), texto selecionável e sem barras de nível"]$q$::jsonb, null),
  ($q$ats-impact$q$, $q$the-ats-sentinel$q$, 3, $q$O tamanho do impacto$q$, $q$Calcular a redução.$q$, 20, $q$answer$q$, array[]::text[], $q$Quantificar resultados$q$, $q$car-resume$q$, $q$O fechamento caiu de 6 horas para 1h30. De quantos por cento foi a redução? Responda com um número.$q$, null, $q$number$q$),
  ($q$ats-bullet$q$, $q$the-ats-sentinel$q$, 4, $q$Reescrever o bullet$q$, $q$Escolher a melhor versão.$q$, 20, $q$choice$q$, array[]::text[], $q$Bullets de impacto$q$, $q$car-resume$q$, $q$Qual versão substitui melhor "Responsável por relatórios"?$q$, $q$["\"Responsável por relatórios e outras atividades\"","\"Relatórios (Excel)\"","\"Fazia relatórios todos os dias\"","\"Automatizei 4 relatórios semanais de vendas com SQL e Excel, liberando 5h por semana da equipe comercial\""]$q$::jsonb, null),
  ($q$ats-honesty$q$, $q$the-ats-sentinel$q$, 5, $q$O que falta$q$, $q$Lidar com requisitos ausentes.$q$, 20, $q$choice$q$, array[]::text[], $q$Honestidade e aderência$q$, $q$car-resume$q$, $q$A Camila estuda Python há 2 meses e tem um projeto com pandas no GitHub. Como colocar isso?$q$, $q$["Listar Python (pandas) em Habilidades e citar o projeto com link, sem exagerar o nível","Copiar a descrição da vaga inteira no currículo","Escrever \"Python avançado\"","Omitir Python"]$q$::jsonb, null),
  ($q$network-headline$q$, $q$the-silent-network$q$, 1, $q$O título$q$, $q$Escolher o headline.$q$, 20, $q$choice$q$, array[]::text[], $q$Headline$q$, $q$car-linkedin$q$, $q$Qual título faz o perfil do Lucas aparecer nas buscas certas?$q$, $q$["\"Analista de Dados Júnior | SQL · Python · Power BI | Projetos de vendas e churn\"","\"Sonhador\"","\"Open to work\"","\"Desempregado | Aceito qualquer vaga\""]$q$::jsonb, null),
  ($q$network-math$q$, $q$the-silent-network$q$, 2, $q$Novas conexões$q$, $q$Calcular o resultado do plano.$q$, 20, $q$answer$q$, array[]::text[], $q$Planejamento de networking$q$, $q$car-linkedin$q$, $q$Seguindo o plano, quantas conexões novas o Lucas deve ganhar em 4 semanas? Responda com um número.$q$, null, $q$number$q$),
  ($q$network-message$q$, $q$the-silent-network$q$, 3, $q$A mensagem$q$, $q$Escolher a abordagem.$q$, 20, $q$choice$q$, array[]::text[], $q$Mensagens a profissionais$q$, $q$car-linkedin$q$, $q$Qual mensagem tem mais chance de gerar uma conversa?$q$, $q$["Enviar o currículo em PDF sem texto","\"Vi que você trabalha na empresa X. Tem vaga?\" para 200 pessoas","\"Oi, tudo bem? Me arruma uma vaga aí?\"","\"Oi, Ana! Li seu post sobre o dashboard de logística e me ajudou no meu projeto de vendas. Estou começando em dados e queria saber: o que você mais olha em um analista júnior?\""]$q$::jsonb, null),
  ($q$network-featured$q$, $q$the-silent-network$q$, 4, $q$Prova de trabalho$q$, $q$O que destacar.$q$, 20, $q$choice$q$, array[]::text[], $q$Seção Destaques$q$, $q$car-linkedin$q$, $q$O que o Lucas deve colocar na seção de Destaques (Featured)?$q$, $q$["Links para os 2 ou 3 melhores projetos (GitHub ou dashboard publicado) com uma frase sobre o resultado","Memes sobre dados","Nada: a seção é opcional","Certificados de cursos de 2 horas"]$q$::jsonb, null),
  ($q$network-post$q$, $q$the-silent-network$q$, 5, $q$Conteúdo$q$, $q$Escolher o post.$q$, 20, $q$choice$q$, array[]::text[], $q$Publicações$q$, $q$car-linkedin$q$, $q$Qual post ajuda o Lucas a ser lembrado por recrutadores?$q$, $q$["Compartilhar vagas sem comentário","Um post por hora sobre qualquer assunto","\"Estou triste, ninguém me contrata\"","Uma análise curta de um projeto: a pergunta, um gráfico, o insight principal e o link para o código"]$q$::jsonb, null),
  ($q$whiteboard-rows$q$, $q$the-whiteboard-wraith$q$, 1, $q$Linhas do resultado$q$, $q$Ler a consulta.$q$, 20, $q$answer$q$, array[]::text[], $q$LEFT JOIN + GROUP BY$q$, $q$car-technical$q$, $q$Quantas linhas a consulta devolve? Responda com um número.$q$, null, $q$number$q$),
  ($q$whiteboard-davi$q$, $q$the-whiteboard-wraith$q$, 2, $q$O cliente sem pedido$q$, $q$Valor para o Davi.$q$, 20, $q$answer$q$, array[]::text[], $q$COUNT(coluna) com nulos$q$, $q$car-technical$q$, $q$Qual valor aparece na coluna pedidos para o Davi? Responda com um número.$q$, null, $q$number$q$),
  ($q$whiteboard-median$q$, $q$the-whiteboard-wraith$q$, 3, $q$Pedido típico$q$, $q$Calcular a mediana.$q$, 20, $q$answer$q$, array[]::text[], $q$Média x mediana$q$, $q$car-technical$q$, $q$A média dos 5 pedidos é 200. Qual é a mediana do valor dos pedidos? Responda com um número.$q$, null, $q$number$q$),
  ($q$whiteboard-lift$q$, $q$the-whiteboard-wraith$q$, 4, $q$Ganho do teste$q$, $q$Calcular o lift relativo.$q$, 20, $q$answer$q$, array[]::text[], $q$Taxa de conversão e lift$q$, $q$car-technical$q$, $q$Em quantos por cento a taxa de conversão de B é maior que a de A (variação relativa)? Responda com um número.$q$, null, $q$number$q$),
  ($q$whiteboard-decision$q$, $q$the-whiteboard-wraith$q$, 5, $q$A recomendação$q$, $q$Interpretar o teste.$q$, 20, $q$choice$q$, array[]::text[], $q$Raciocínio de negócio$q$, $q$car-technical$q$, $q$O gerente pergunta se já pode lançar a versão B para todos. Qual resposta mostra mais maturidade?$q$, $q$["\"B parece melhor, mas com 50 x 62 compras a diferença pode ser acaso. Eu checaria a significância estatística e se o teste rodou tempo suficiente antes de decidir.\"","\"Não, testes A/B não funcionam.\"","\"Depende da cor do botão.\"","\"Sim, B ganhou.\""]$q$::jsonb, null),
  ($q$mirror-action$q$, $q$the-mirror-witch$q$, 1, $q$O trecho da Ação$q$, $q$Identificar o A do STAR.$q$, 20, $q$answer$q$, array[]::text[], $q$Método STAR$q$, $q$car-behavioral$q$, $q$No método STAR, qual trecho numerado da resposta corresponde à Ação? Responda com o número.$q$, null, $q$number$q$),
  ($q$mirror-r$q$, $q$the-mirror-witch$q$, 2, $q$O R do STAR$q$, $q$Nomear a última etapa.$q$, 20, $q$answer$q$, array[]::text[], $q$Método STAR$q$, $q$car-behavioral$q$, $q$O que significa o R do método STAR? Responda com uma palavra em português.$q$, null, $q$text$q$),
  ($q$mirror-why$q$, $q$the-mirror-witch$q$, 3, $q$Por que funciona$q$, $q$Avaliar a resposta.$q$, 20, $q$choice$q$, array[]::text[], $q$Pergunta sobre erro$q$, $q$car-behavioral$q$, $q$Por que a resposta da Júlia é forte?$q$, $q$["Porque ela diz que nunca erra","Porque assume o erro, mostra ação rápida e transparente, previne a repetição e traz um resultado mensurável","Porque culpa o sistema","Porque é curta"]$q$::jsonb, null),
  ($q$mirror-salary$q$, $q$the-mirror-witch$q$, 4, $q$A pergunta do salário$q$, $q$Responder à pretensão.$q$, 20, $q$choice$q$, array[]::text[], $q$Pretensão salarial$q$, $q$car-behavioral$q$, $q$A gestora pergunta a pretensão salarial. A Júlia pesquisou que júnior na região ganha de R$ 3.800 a R$ 4.800. Qual é a melhor resposta?$q$, $q$["\"Pesquisei a faixa para júnior na região e minha pretensão é entre R$ 4.200 e R$ 4.600, considerando o pacote de benefícios. Está alinhado com o que vocês planejam?\"","\"Quero R$ 9.000.\"","\"Prefiro não falar sobre isso.\"","\"O que vocês pagarem está ótimo.\""]$q$::jsonb, null),
  ($q$mirror-questions$q$, $q$the-mirror-witch$q$, 5, $q$Sua vez de perguntar$q$, $q$Escolher a pergunta final.$q$, 20, $q$choice$q$, array[]::text[], $q$Perguntas ao entrevistador$q$, $q$car-behavioral$q$, $q$No fim, a gestora pergunta: "Você tem alguma pergunta?". Qual pergunta causa a melhor impressão?$q$, $q$["\"Como seria o sucesso nesta vaga nos primeiros 90 dias, e quais dados a equipe mais usa hoje?\"","\"Posso trabalhar só de casa desde o primeiro dia?\"","\"Não, tudo certo.\"","\"Quantos dias de folga eu tenho?\""]$q$::jsonb, null),
  ($q$committee-test$q$, $q$career-final-boss$q$, 1, $q$A questão travada$q$, $q$O que fazer no teste técnico.$q$, 20, $q$choice$q$, array[]::text[], $q$Teste técnico$q$, $q$car-technical$q$, $q$O que o Pedro deve fazer com a questão que ele não sabe resolver?$q$, $q$["Entregar a melhor tentativa explicando o raciocínio, as hipóteses e o que faria com mais tempo ou dados","Desistir do processo","Pedir para um amigo resolver","Entregar em branco sem comentário"]$q$::jsonb, null),
  ($q$committee-annual$q$, $q$career-final-boss$q$, 2, $q$Oferta A em 12 meses$q$, $q$Calcular o bruto anual da CLT.$q$, 20, $q$answer$q$, array[]::text[], $q$Comparar ofertas$q$, $q$car-final$q$, $q$Considerando 12 salários, o 13º e o 1/3 de férias, qual é o total bruto anual da oferta A, em reais? Responda com um número.$q$, null, $q$number$q$),
  ($q$committee-compare$q$, $q$career-final-boss$q$, 3, $q$A comparação justa$q$, $q$Interpretar as ofertas.$q$, 20, $q$choice$q$, array[]::text[], $q$Comparar ofertas$q$, $q$car-final$q$, $q$A oferta B soma R$ 62.400 no ano. Qual leitura é a mais correta?$q$, $q$["B é claramente melhor porque o número é maior","A diferença bruta é pequena; B não tem plano de saúde, férias pagas nem FGTS e tem impostos e custos de PJ, então A pode valer mais. É preciso comparar o líquido e os benefícios.","As duas são iguais","CLT é sempre pior"]$q$::jsonb, null),
  ($q$committee-followup$q$, $q$career-final-boss$q$, 4, $q$Depois da entrevista$q$, $q$Escolher o follow-up.$q$, 20, $q$choice$q$, array[]::text[], $q$Follow-up$q$, $q$car-behavioral$q$, $q$Depois da entrevista final na Vega, o que o Pedro deve fazer?$q$, $q$["Não fazer nada para não incomodar","Mandar mensagem para o diretor no Instagram","Ligar todo dia perguntando o resultado","Enviar no mesmo dia um e-mail curto agradecendo, retomando um ponto da conversa e reforçando o interesse"]$q$::jsonb, null),
  ($q$committee-decline$q$, $q$career-final-boss$q$, 5, $q$Recusar com elegância$q$, $q$Fechar a porta sem queimar a ponte.$q$, 20, $q$choice$q$, array[]::text[], $q$Profissionalismo$q$, $q$car-final$q$, $q$O Pedro aceitou a oferta A. Como ele deve lidar com a Vega?$q$, $q$["Pedir para a Vega cobrir a oferta sem intenção de aceitar","Postar no LinkedIn que recusou a Vega","Simplesmente parar de responder","Responder em até 1 ou 2 dias agradecendo, informando que aceitou outra proposta e deixando a porta aberta para o futuro"]$q$::jsonb, null)
on conflict (id) do update set boss_id = excluded.boss_id, position = excluded.position, label = excluded.label, description = excluded.description, damage = excluded.damage, mode = excluded.mode, key_columns = excluded.key_columns, skill_tag = excluded.skill_tag, recovery_stage_id = excluded.recovery_stage_id, question = excluded.question, options = excluded.options, answer_format = excluded.answer_format;

delete from private.boss_objective_keys;
insert into private.boss_objective_keys (objective_id, fingerprint) values
  ($q$archivist-names$q$, $q$e745c58cc595c076cc0bb9e6f079cda2d1b729287aa3cd7ea92de7c1713774e8$q$),
  ($q$archivist-discount$q$, $q$979677d3ce9cafe235f7ae00581cc6223d8235d71f521dc3c9483fc60262567f$q$),
  ($q$archivist-categories$q$, $q$1b08bba6645fe242b4a97f0f0ac60468b0eed7f58e11fa00bdc69906f67134ab$q$),
  ($q$archivist-store-city$q$, $q$78de81c7d5ff753fb191f9ae32c8b086c924189a57e3aed06a6f1d73f2abf80c$q$),
  ($q$archivist-seller-store$q$, $q$7f600bfc93303d7cc7a5f1e4c39b46a041c1ef33ba830d908d1f693dea195dbd$q$),
  ($q$valdris-store3$q$, $q$c7fcb4fec1b6b1d06102f0292d34a2d5aa0a25cfde2a82b046ed6e8aad909a38$q$),
  ($q$valdris-no-city$q$, $q$96469b870973c604701bdbd5400008bc8f30bce5b5878ba7e5c193a4d2eb4d07$q$),
  ($q$valdris-artifacts$q$, $q$2025a2ce9b19034293064caa8dcca8e28f34f580afc02a45656cee4c80c989d9$q$),
  ($q$valdris-march$q$, $q$6ee0ac607f927014b67d6a03ff950df607e3e83b07c40582faeb63944904f30a$q$),
  ($q$valdris-names$q$, $q$ae68438f38348071bf5029f2659aa1ece30e131c2c8d3ffe0e73b098e233fff2$q$),
  ($q$knight-expensive$q$, $q$a804351798cc2eda0132fa5d21aaae8de625e6b56aca2113fdd2241c2b46bdd8$q$),
  ($q$knight-top-sales$q$, $q$fc139629deee12ff4e89b85d4360619f1a2e3b05a325ec8525d05a673a674c06$q$),
  ($q$knight-newest$q$, $q$d24aef43184079da90e83d98ce8a0a30564b04bbab4df7e62781bb18b2af52b8$q$),
  ($q$knight-veterans$q$, $q$fdd8e0ad90afca259ad3952a548bd14965b860a3dd8eeadca33e990466b4f8dd$q$),
  ($q$knight-june-small$q$, $q$6206869944040d98b586c757033b46126fc13b432fcb4fcc7b2631572901ac95$q$),
  ($q$merchant-revenue$q$, $q$41248531da1152a1a7ebee678d7dd57bf23681965e6ea16c1104c9f4a29c3bd7$q$),
  ($q$merchant-ticket$q$, $q$7cf3bfc2b8d7a356b3f2faa16e8fca1bf321704c47da2c8c5d3beeca64752d85$q$),
  ($q$merchant-customers$q$, $q$4e508afa81de1f73c64b2d9e62e83aa6ee0c94b3a8e42b2a169793ea56150ca9$q$),
  ($q$merchant-new-route$q$, $q$bf77fbb288af8447d632f47c785b5e637a9393c1c730429e31513592a0bee554$q$),
  ($q$merchant-units$q$, $q$cd88bca1f9ee05058261347134dd5d1a9fa3ba36ca8a51610a5e463390072031$q$),
  ($q$gatekeeper-region$q$, $q$ba25fa02e80fa120d701966e82af561c3c8878295d771a22a0dce418ce1d9b00$q$),
  ($q$gatekeeper-north$q$, $q$261050cf8a803d49b28467c3456759c1e44fc4bef5117d2c9dd783de79004976$q$),
  ($q$gatekeeper-south$q$, $q$40c7748c1a611d6ceb073b6417c06d1b485231ab9d342bf08ad50713b4f067aa$q$),
  ($q$gatekeeper-total$q$, $q$2bed3728df8981b562b6e22398e6803d0b65f64bfe35b64677e237dc1e718d76$q$),
  ($q$gatekeeper-orphans$q$, $q$1829012e6e93e61770ff86e2e160d978ebe26fbdd1f5ea2ca033caedd9c275c1$q$),
  ($q$alchemist-big-sales$q$, $q$5c40cc49dc07124cdca9c5a1032c2be5476ecbf118ba09b10e993ac906e2dbdb$q$),
  ($q$alchemist-city$q$, $q$c2f495b11dceaf415cd2a06cf066a7e986d6ad6db44ee2e6d42187812bdcc65b$q$),
  ($q$alchemist-reason$q$, $q$0a9aee6f8e3614557a532b11a58f70a261a09ff3a586d4d7cf405221eb731c1b$q$),
  ($q$alchemist-expensive$q$, $q$5c2f141496777084dbc234e7153753648adca943f137095f46fdc79d237cd46d$q$),
  ($q$alchemist-pct-null$q$, $q$6e631e43f8e1f6d5bdf8b3eff03ac15ab6627a6eb5af15e254f57655ee33bebe$q$),
  ($q$chronos-monthly$q$, $q$bd46190b58d3b207668554eb02ea7204878af0f0c911f86991bfd0a4bfd129dd$q$),
  ($q$chronos-first-sale$q$, $q$f30aff7184ba022367521653ed28263dab81979de94ca202c7bd86b436fcb9b2$q$),
  ($q$chronos-span$q$, $q$20fba394fd03085817a54c623d9ce63e0b16b7cd3944833034fc88d62413facf$q$),
  ($q$chronos-weekend$q$, $q$9fd95f1c99a1a870a07e61b824cb96bc08199a2ccbfd594a8bc38dfaf6ee685d$q$),
  ($q$chronos-q2$q$, $q$bf77fbb288af8447d632f47c785b5e637a9393c1c730429e31513592a0bee554$q$),
  ($q$hydra-above-avg$q$, $q$e09e0d9bd84dc234ee78db02294cc7472b5d3f4d3648f64753266e34e19cfe42$q$),
  ($q$hydra-never$q$, $q$9e152ec9c5692ef97f31fcf9cd1e799cf8243f13ee7a497ae34fa8ad1f981dab$q$),
  ($q$hydra-artifacts$q$, $q$b2e91daf1f642298fb22ef4b63069318bc672b72ed042d0b08bd45672859932e$q$),
  ($q$hydra-store-avg$q$, $q$f9759cd13bcdf36699f200d83d0b89e34390b7c17017b6c4e99a0aec502d7980$q$),
  ($q$hydra-big-spenders$q$, $q$b002742def0e272623b4698cb3321593ce82dd2c22b293050bd3a7a154fcf7b9$q$),
  ($q$cartographer-share$q$, $q$986d75e9d7cd2346feecea132a73c1b202b20d72472d46bd913afef8b9a07e82$q$),
  ($q$cartographer-seller-gap$q$, $q$977c70f24fec0f2a3870e92255954eca7e694e4bc9211f688a3c4f5715647cfb$q$),
  ($q$cartographer-best-product$q$, $q$06919773fb3ee7db59f5461307fa4e02a300878753bd04e8ed3ce2594fa854c7$q$),
  ($q$cartographer-cohort$q$, $q$7b13e7c6b16916151b37095e7f5fa75fd43266e7ae3aa4a0dcafc4efcefdf83b$q$),
  ($q$cartographer-region$q$, $q$a05104db039933994bdfeee02a5ca407fa72dca3d081ed088b855374ce2cde68$q$),
  ($q$oracle-seller-total$q$, $q$bfb131e4b0020a2a98ca4454763e4617bd7cd31f679e7a541048c3a298bab883$q$),
  ($q$oracle-rank$q$, $q$a3bf56f7fef63d8e38190a35d7195c405080eabc1dc8584897d270400fc79520$q$),
  ($q$oracle-previous$q$, $q$68f48e5aa01d1cb9902e79a66b933437549dcfb25905896b49c664777a0980af$q$),
  ($q$oracle-diff$q$, $q$ed8008de3ddb3ab124884569782509e90bf14934faa4010c671de24c563455f4$q$),
  ($q$oracle-share$q$, $q$a5c933074cd3acbebc53fa9138bf1ef4cb96951bd3ab71ee968aeb58a5743ec2$q$),
  ($q$counselor-return-rate$q$, $q$2d31000896f58de009092418cb1c2f2f5424724f42210f931789d9ded35475a9$q$),
  ($q$counselor-net$q$, $q$7bbe0749b9f0694abaf1e68be2c5066af4228d0a54cf6bb1cca84a9461e26b5c$q$),
  ($q$counselor-arpu$q$, $q$08616a7d677fc8bf749d51c7717e625d42a53aa83fdde9fb67b281fd4dc147e8$q$),
  ($q$counselor-qoq$q$, $q$a56618a9c83e51fbdb36d884aebe888b233cf10e5fd5827a41403295db8441f2$q$),
  ($q$counselor-mom$q$, $q$58e4488d23a969abc12ba34824bc31b5a0d72ce36f9280ba1d58dc3340041375$q$),
  ($q$sovereign-champion$q$, $q$1c2b0be3317b58f87af20b644275e377210c435a6eca75f515805c7e76a7f80e$q$),
  ($q$sovereign-running$q$, $q$56123fff47741dce3be0da869bdbee54bdc9c74c274c82e47f39ee2803761dcb$q$),
  ($q$sovereign-active-months$q$, $q$14974d49d6be3ee3e5ba9d050874e51931eaee09e081576eeb5956663e803df9$q$),
  ($q$sovereign-abc$q$, $q$7929533f659cd88f0c00130ed8cf154f6e6162d3564d544df230a0e22606c929$q$),
  ($q$sovereign-repeat$q$, $q$1601e0c7567ffc4b7521e12780bec4a8105a7566f913701923fdd8ef13361898$q$),
  ($q$serpent-tax$q$, $q$057d67aba7024e3b4853df05764a4309ab70c3f665986b4678e0985bdc55d088$q$),
  ($q$serpent-size$q$, $q$767686a02772d4426a5d551afb41cead0a2b35748597071f8bf0b7d7c49fc5a2$q$),
  ($q$serpent-upper$q$, $q$a96f0bffa072ac0ed8de2f76bb53fecd5d7cce007defa54c06c5a7e6ae8c8a1c$q$),
  ($q$serpent-len$q$, $q$39bcddff0f5eb15e0de7dab91863c5705c2fb9865497f6686c7c4cf9cf7b78b7$q$),
  ($q$serpent-zones$q$, $q$30b1f8cb94c9938cb91ccf1e77cc72e82ba1ee856cc35fe5e03fddd7f93cdb17$q$),
  ($q$golem-price-kg$q$, $q$097f520f75a10d0bee41b6352ed90c6e4ac36b8d9c76facbc1b217bb5d99054c$q$),
  ($q$golem-fee$q$, $q$53d2854e9b20db088df0ae991bb163dfa4caec5bda3353e9e9dce95f2fb1cc4c$q$),
  ($q$golem-guild$q$, $q$ec82bdff04a4ac024690b14f40e912079dd162d02baf494452013fa84aa8c84b$q$),
  ($q$golem-category$q$, $q$21a2fefd6bcae98079466ff78b7693c1e2d623f40c78e15bbbc266885fd0236e$q$),
  ($q$golem-rows$q$, $q$1dfb299da2cc8a9f7b656e27bae726f59668bae3fefd78766f285120974d40a9$q$),
  ($q$sieve-vale$q$, $q$85750839bb273d35ef3aacc2e7a0dbf6be36ba97d03fb3a453414e2a689a0d59$q$),
  ($q$sieve-categories$q$, $q$612041ac4186823a03d465362a35de0f4900952240137a393f4f08c1a87c354d$q$),
  ($q$sieve-march$q$, $q$fad2446d480af987cad7b7dc720a1da48407383908c5c9a74cccc5e6ea53b3d0$q$),
  ($q$sieve-open-orders$q$, $q$97cb4b01fd2e450ddb8808cd5c72a55c16af8437d2b6862ad82ead05609379df$q$),
  ($q$sieve-names$q$, $q$e5afe60c3cf50f0ecf4798fb3eb183304ab4159d2d7d4306fa1e32e6e2f27172$q$),
  ($q$pyknight-top-species$q$, $q$accf5d6d41b1dc03ca906c6f8a9def8c96923ab85f95ade13f7b1c58d571794e$q$),
  ($q$pyknight-top-harvests$q$, $q$2e4030be6f1314b5d66a35026f617005a86dc30d1085469ae208aeb86453b507$q$),
  ($q$pyknight-veterans$q$, $q$2aa915146d1cabb5ed09ec9c198ecc033e6f4a84c4c60de0a2608dde8f81458a$q$),
  ($q$pyknight-rank$q$, $q$7413612a4c4448aaf4be885f94fcff0710dbd05548c90d23a926dec9aa74ce6a$q$),
  ($q$pyknight-light$q$, $q$8cfb641e815c093e07763e5fd355898d1304acb76a0471246dbe9020f883302c$q$),
  ($q$automaton-kg$q$, $q$1eb17ae3c42107a91a161c0d527343a6e02ecd6071f71a8202381e28f90a59f3$q$),
  ($q$automaton-count$q$, $q$7950d05a14f17a9762eeda27664db098ae7d702beb8cb2398278609bd75d95ba$q$),
  ($q$automaton-mean$q$, $q$10bc5a6fb3656d7d4de39e224a6c2537b5e1f92eaabed2db28d0851ff70aace9$q$),
  ($q$automaton-ticket$q$, $q$a0ae4592f2e89215140cd317d858a68a5ca7de5ef69ef98ad359a47ad3e57c95$q$),
  ($q$automaton-variety$q$, $q$5d515aa6c6688a148838cf3967f4efeb4c26fb4d2eaad208655089286412a562$q$),
  ($q$wraith-dups$q$, $q$e8b1f8576d1d004fddeb31b15d31b24a01cfd53d3ae0073fc4777db2fe55d162$q$),
  ($q$wraith-collector-kg$q$, $q$878b90263dc44fc2d20b03f5d3b35a1672b8fbaf4ce02c210192dae1edd61e36$q$),
  ($q$wraith-zone-mean$q$, $q$61d40a1acc20249cbfe072636f9996f358717140a19501aab4f9e0c0121f04d2$q$),
  ($q$wraith-invalid$q$, $q$f04425376fb13fb5de7929d7b44008954dddd26da023a0da4b352c818e3f4fd5$q$),
  ($q$wraith-quality$q$, $q$d8f247b573084e4af97e667672902fae8da927bd8c125c3488154e47f52cfe15$q$),
  ($q$mask-category$q$, $q$f0a04247cea8647d98a81a0428e735988115f9d8e18db25664c8653de07f5530$q$),
  ($q$mask-guild$q$, $q$bc1eba6be15cc7de69bff85983eb2e70cfac97493817d0abd38f88671d034285$q$),
  ($q$mask-idle$q$, $q$25e3f5c4767c65720313865712dbd8d79143d8409088ee441d8e0f44b59d10e3$q$),
  ($q$mask-unknown$q$, $q$10d418b6a6b1635d5ee9b6d2e3170f0940ff7d88b55fbe87e0f9398ea645a582$q$),
  ($q$mask-two-years$q$, $q$98bcc4616cdc7f8ddbe0a04a2cd3689bb287b19b237bf64d69f722715772743a$q$),
  ($q$sap-monthly$q$, $q$0d23942a82b3799535903a7d7ca3d38509ff6e502a30c92e04a441dd643e6f29$q$),
  ($q$sap-delivery$q$, $q$cac5ec1940b9efb541a3ec8da98fcc3c9964fbf6a86e02465ed4f8fc8bbaca7a$q$),
  ($q$sap-first$q$, $q$42523f872bafdfabfb90b5174d5cafb16db872ffb95fcc90767e0286ffcc1f88$q$),
  ($q$sap-ship$q$, $q$31087ed60377c966126d53e693a517e6cbedba5a86a93a2194a28ea1c4c897e6$q$),
  ($q$sap-weekend$q$, $q$d9f49cd145b1a9e4f04cbc3884f1114a201c31339eb76fca46fbd5f773f67bee$q$),
  ($q$loom-fungo$q$, $q$14e6ee835fd7c1f1546d1037306f56673664e028c5dbd3cc4add83be9223d5a9$q$),
  ($q$loom-erva$q$, $q$524612b2b33397920409c614d7fd38ef11006f618dcb454becbfd55719fca108$q$),
  ($q$loom-resina$q$, $q$375c56e79d7ca898f12733c291197b29b466a4f26b7ea8427f856a348d272ede$q$),
  ($q$loom-fruto$q$, $q$4cd826d868a9cba2518463769b7d2ab186d5b345a2b04ec70e2f9f73e0cdaf6c$q$),
  ($q$loom-crosstab$q$, $q$770d7a9a0366c6f8817d3de300224e4bc2662e53f6d4f74d80cfc2e300344a08$q$),
  ($q$tree-share$q$, $q$6af91751351a08e8c98676db41471c5f724dc340a9e184c35cc6f693947fa3ae$q$),
  ($q$tree-best-month$q$, $q$979eaf6890d87e7924d18bbd95838a85d94afec3524f134d0939af0867562077$q$),
  ($q$tree-growth$q$, $q$651ef39b6f39b2ec926dd338b6cdbeeae13f163987f4f1ed315069e9dd4f1cb3$q$),
  ($q$tree-late$q$, $q$ab683f230abd274ff4f4b55eb2f12af493ca50b6f2e8fb2c727c55dd08c4dbb0$q$),
  ($q$tree-guild$q$, $q$504f7621a7c59dfea5c34a0173b582e1536fada03414e107c73c9b7477352730$q$),
  ($q$pbi-the-architect-relationship$q$, $q$5c2edcbb669cb8b1295ccdae24b68a0a902639eec3053b172d031ed945a24d5c$q$),
  ($q$pbi-the-architect-blank$q$, $q$033597a4e5a729516aabb08a226e06f5af690d572077ad3d79036018d778236c$q$),
  ($q$pbi-the-architect-diagnosis$q$, $q$8d0bfe977a0f92d77573557e40fd1c014cfc491c5e17e2335fe196ff72134dfb$q$),
  ($q$pbi-the-architect-south$q$, $q$92dbac9bd682dd706b902f047265f98b49ad3fd87d80b9ce8ab97b0999f59441$q$),
  ($q$pbi-the-architect-shortcut$q$, $q$8c598fe1ebd40efc6682b134882908918cd907fc4dfbdcc5cbb42a6e73bdb44a$q$),
  ($q$pbi-the-alchemist-rows$q$, $q$6613122a843b062dbf9a9bddbd5e41adf32d63232649154a85992f766b5d1e44$q$),
  ($q$pbi-the-alchemist-revenue$q$, $q$ea7da94a1a2160dba2271b2e5888f151ed67ee80407c45fd27cdae61f390282b$q$),
  ($q$pbi-the-alchemist-anti$q$, $q$bfd868f9bd14cee595d3d40a56cc64791b87701ebdace5d4f63351070b63597c$q$),
  ($q$pbi-the-alchemist-date$q$, $q$355fa1e3c19bf04b55bfb3eb63c625d697d76cef5e4786c70612f9cab9e30176$q$),
  ($q$pbi-the-alchemist-april$q$, $q$dc37d610deedc63447637a98cabe76373e11201a3829300dfd0cc46d1205272a$q$),
  ($q$pbi-the-abacus-revenue$q$, $q$8d0b1cca27c2bce4eb8093653f99d799fe1d285be59e070c669610486f995cfa$q$),
  ($q$pbi-the-abacus-per-customer$q$, $q$066878c75f612d5f870551e13dcad18d9838f4cc7fbe0fbe4e39b220b33ae127$q$),
  ($q$pbi-the-abacus-wrong$q$, $q$d24b680f4325b7640f7edd1723e2f4682b9a920f636cb76335b3fe0e2771d162$q$),
  ($q$pbi-the-abacus-premium$q$, $q$afca293d511ab95cded8f4f3cf9464b31fcb888afecad866111fc22568615561$q$),
  ($q$pbi-the-abacus-divide$q$, $q$aa334c443b0b75758706140ca1d54faa7e79fbf7ef2643865100aa024fde1c0b$q$),
  ($q$pbi-the-warden-override$q$, $q$c60bab74bd42d35512cc8d6696c0c557bb3bc12ed1dc45c4e94e038101214ff9$q$),
  ($q$pbi-the-warden-channel$q$, $q$02d9301fad5ec1597ee27cfdef6a4083888634ebaec13f4b566798c83c833639$q$),
  ($q$pbi-the-warden-total$q$, $q$e50d9cfafe5e37303b18798726bebc2a7f2fcab4be375b8a91d82becc10276f9$q$),
  ($q$pbi-the-warden-slicer$q$, $q$f86b182989f7a747f825f18e7c7a4c9d8d57d9d824158ea8fe994e97e78e7e80$q$),
  ($q$pbi-the-warden-big$q$, $q$88b5871e14b70686b0d64f421baf7e9547d1724c353fdeaca5b31e52d27c8735$q$),
  ($q$pbi-the-chronomancer-ytd$q$, $q$653a191f7be6f2971acd96d8522c1797652c92a7184ebabb03395c8241d40996$q$),
  ($q$pbi-the-chronomancer-ytd-growth$q$, $q$e729685568918b2aa37918f88b47d5aba69957727ca6290d71b32a523d08e99f$q$),
  ($q$pbi-the-chronomancer-april$q$, $q$84cce8e41ef4728aa930286fc1c5b3acf19d933d67593733b2f12775e878d046$q$),
  ($q$pbi-the-chronomancer-fiscal$q$, $q$e3ad01066cc372c9b5cda1eae784e16714a9ec3084491badf7cd99968b17e905$q$),
  ($q$pbi-the-chronomancer-moving$q$, $q$ac5f3f09a9f9a6cccfd05244d95f1973dfe42b238bc62a9cf83ae56d91c7fda5$q$),
  ($q$pbi-the-mirage-pie$q$, $q$7b12bb111fc8e37ecfc4913fa5b5ad7d9e57e9d311ab955a4a7131f209b9f56b$q$),
  ($q$pbi-the-mirage-best$q$, $q$229354677b1600e269fe81d1bb83c4a5da20fff37191ff612a5617b53613e763$q$),
  ($q$pbi-the-mirage-red$q$, $q$4626a9350015f427ad34b1480679836861f46892c612fbbe94e6541ec17417ad$q$),
  ($q$pbi-the-mirage-card$q$, $q$b1cbc36b56e58b10b7cac9aefa6edb41d8aa11bc6b26d159ebb7948fdf6a26ef$q$),
  ($q$pbi-the-mirage-a11y$q$, $q$72ed01248a45cde8319dbb7c59ca64837c151c26748fcddfe24ab332a07d0de2$q$),
  ($q$pbi-the-herald-dani$q$, $q$a8055d9d1af59f0d018e640b0aedc0c5d669d9a5d27e112bcc3aaf1e2af9f799$q$),
  ($q$pbi-the-herald-share$q$, $q$72194cecb12c764ccbc8a2a586aff51c1525007eeee5efdb6d41b0fee8d9b5be$q$),
  ($q$pbi-the-herald-director$q$, $q$91f9fd1a30ef6c64d542adc61dd0c6e8735d1ee3b0e25945d8316f8779ebedb2$q$),
  ($q$pbi-the-herald-story$q$, $q$306baa9974b44c00b18c16b379dee7778a1f456be9d409f96d0088bf27b775ce$q$),
  ($q$pbi-the-herald-speed$q$, $q$24351824fd7a40902fb82acd5382037107334be30af2f1f66cfa9ed08e32ea19$q$),
  ($q$powerbi-final-boss-ytd$q$, $q$0084d4578a52330779c0f0019b421b50e4663f18ef7863ff739a6c3d16ed2f2c$q$),
  ($q$powerbi-final-boss-yoy$q$, $q$2a4e3ba788e47196e444fa53673b7086577da34939daa325dc4fe0159eff655b$q$),
  ($q$powerbi-final-boss-blank$q$, $q$23c0a473cef5e99cda4b10add4ad31daa141147b27bed9e5a2a21e509aae7d98$q$),
  ($q$powerbi-final-boss-share$q$, $q$df298f2fa09272bbce80516eea6342c7b4c3aa60b1774fc57a8a3bcc3bfaacb2$q$),
  ($q$powerbi-final-boss-rls$q$, $q$8729b3c2c127ba5945edf84c23ff4f0ffea77a152be4d7ccd38b3b1037636f13$q$),
  ($q$proj-scope-wraith-question$q$, $q$f5e95c59b78569a6a4b7a2916801e67cd56ec60a61581cca90fba631799358fe$q$),
  ($q$proj-scope-wraith-drop$q$, $q$e6349c297b6bc82aa29addabd43cf03da805a7ec12f6e391be6e282c9b113e0f$q$),
  ($q$proj-scope-wraith-metric$q$, $q$a7ea033eee47ea765c5cb4e88ae8c78c67361f0be662ab02381fc9badf77b4f6$q$),
  ($q$proj-scope-wraith-ticket$q$, $q$55c83d65ee29be0435c5e18d49ec6e5b2c4320e08a802f694d9ab53b7f54ea7e$q$),
  ($q$proj-scope-wraith-scope$q$, $q$727c0c662f5f6cb15d13094cbeff18ce65f7acd39d977922e8212a51053f28bb$q$),
  ($q$proj-corrupted-ledger-dedup$q$, $q$2d7da22d6fc5f1c8e781d021850bcd88fffb036ce93ea28f39e28afba1ca481f$q$),
  ($q$proj-corrupted-ledger-nulls$q$, $q$eacaa74720d4ae1f87995e118c38f0a5e804871e1e45f88181795e257cdc6af1$q$),
  ($q$proj-corrupted-ledger-city$q$, $q$88ad39280054f569fb1ba9406b1913ef4b92ea0815e636e603711b4e89f617b2$q$),
  ($q$proj-corrupted-ledger-negative$q$, $q$ba093dd86033c1133e1befe3f0811a1ca760714756330e7516e7618438bb15ed$q$),
  ($q$proj-corrupted-ledger-issues$q$, $q$0563ebbed81f3618aeaa06c01fbe02ce5d48a01d3526a2e13d81c65c58fa3320$q$),
  ($q$proj-insight-automaton-net$q$, $q$7bbe0749b9f0694abaf1e68be2c5066af4228d0a54cf6bb1cca84a9461e26b5c$q$),
  ($q$proj-insight-automaton-refund-rate$q$, $q$af8fe5bab7d63133d3c14a3f23ef95f67ad07ff0069f796a89b84750d1a39409$q$),
  ($q$proj-insight-automaton-category$q$, $q$c26cdc2b193a62c250f6d963f142afd34b3e1988cbd4e437082c85b9e891c25c$q$),
  ($q$proj-insight-automaton-month$q$, $q$bd46190b58d3b207668554eb02ea7204878af0f0c911f86991bfd0a4bfd129dd$q$),
  ($q$proj-insight-automaton-tier$q$, $q$f591225acc176040963c1dbfb43adf7647322f4da6a2d5584b1bf77c75bc5358$q$),
  ($q$proj-vanity-mask-attainment$q$, $q$0f799f70eac1f29964293de1654bdffbd8f873fdd07a93e4a6cb5be685b7b716$q$),
  ($q$proj-vanity-mask-worst$q$, $q$c5b488a5a08fa4ef7a440c71b1f7a8eec4275e48a68b062d168fd72b1f87ba5f$q$),
  ($q$proj-vanity-mask-worst$q$, $q$166b0857869221fad02f2e3ae3f71059f8021a76419820c5ee592cf24e90a9e5$q$),
  ($q$proj-vanity-mask-visual$q$, $q$386d7a1705a40e31c2784975f9df974bfc4ec65a0d817f0a02f90166d77487de$q$),
  ($q$proj-vanity-mask-layout$q$, $q$23f992bf4327365e82ef958b8dd9b7dc6efbe6fa5c2bc8c3d54981130bc1e890$q$),
  ($q$proj-vanity-mask-ticket$q$, $q$902e00ad1cc78d54f89890e9c49117dc5ca3b9f5f35638504a6719e61ae7ffdd$q$),
  ($q$portfolio-boss-critical$q$, $q$483792ee4de1abba06228ffd1fea0e31315f09bb06b7f4ef15c02ab2b0399fe0$q$),
  ($q$portfolio-boss-secret$q$, $q$9ef75e0018dbb64755577da661686bc8522ce5b298651afa571147b047ddee56$q$),
  ($q$portfolio-boss-status$q$, $q$d6b66635fc3d575df967b5f2f1e09b6446f079e4bc69b8b55ec1ac9c1167e0e3$q$),
  ($q$portfolio-boss-readme$q$, $q$b2223f4cc99b041f951f98588e77dd5f40630f9fef5d0a76b7918cc3b2faa26c$q$),
  ($q$portfolio-boss-commits$q$, $q$6a0b0f2939ebc296ac912070cd727f7ff990791f25c84475cba759b6b157ad5d$q$),
  ($q$project-final-boss-churn$q$, $q$12690fedeeb047eb06bb3afbff1f0c6bc17c40b67924cc40aad5a4e228280e90$q$),
  ($q$project-final-boss-mrr$q$, $q$68e0332203c4ccb835b01374e40a86ecd5e3f80377e77b95a32589582c03d697$q$),
  ($q$project-final-boss-priority$q$, $q$cc27d39a2d80e511bcdcbd8bf644200f6a7ed33635ad9e17e34250528cd1d701$q$),
  ($q$project-final-boss-causal$q$, $q$ff76e8f83eb280f5c929ec6446219d1869b340ba2a8633c5e58753c4382934a0$q$),
  ($q$project-final-boss-delivery$q$, $q$f8c7d7c49dc21aa8db1bbfe782ef6d92779d0d694299c5aba6c552ac968ca768$q$),
  ($q$en-lexicon-wraith-eventually$q$, $q$3ba5fadec3fce6bb0d22e5fb98ee0ca3feb9afbf47edb75c0bd70a22368b9503$q$),
  ($q$en-lexicon-wraith-cause$q$, $q$8a9493150a9973793a66ca96a1e79d96adb1df0b1ba94cc5c123e0cc9b7802c6$q$),
  ($q$en-lexicon-wraith-outlier$q$, $q$3cfd4cf77870363205854978f86ce789b2c07a7c6960e2ebcaf4900e26c38eaa$q$),
  ($q$en-lexicon-wraith-actually$q$, $q$df57cf34e1a676f179dedb49397ed1efaee96e8e78979e1f6b418c089875225e$q$),
  ($q$en-lexicon-wraith-stakeholder$q$, $q$0d6abf87f31c1a75712db875f897f50dff34a15e22032306edb2fa1105b676d5$q$),
  ($q$en-lexicon-wraith-stakeholder$q$, $q$7a6c3e849fedb08c080bef4bab5a3742096139325344b3d08de5d603daeb5146$q$),
  ($q$en-changelog-golem-install$q$, $q$08f57746cd515b1c17a6c0a7545937e009357eca4964b1e053e7fffa8b07cc2e$q$),
  ($q$en-changelog-golem-sep$q$, $q$d270ef59a0fda0d64b0a61c7e2b224599e076bb2f19ea6b69ea7313ce5761b48$q$),
  ($q$en-changelog-golem-sep$q$, $q$4fde20f42fa7857cab98691b067d7daf89e0f320c20a8caa460d08cbccdd4d41$q$),
  ($q$en-changelog-golem-deprecated$q$, $q$8c9ab42dd6e941cf8dd193e55b384ec1ea9bfe2177fe728e8a8b8604a2376078$q$),
  ($q$en-changelog-golem-merge$q$, $q$92ec1a64235b119891c7eb12995426f3a7d9f88b0978c712f1b58ced14564e12$q$),
  ($q$en-changelog-golem-fix$q$, $q$0b02c15327e18519ebb607e050354afb6f97230d02d9172aa3b98719135646b4$q$),
  ($q$en-changelog-golem-fix$q$, $q$d579a9681151cf56eb2f3e1e0a24aec1e20aa1967687e54802a84854c57b32a9$q$),
  ($q$en-changelog-golem-fix$q$, $q$1cd75277e951dbdf479d05cb71b12caa0b290468a9d8c3ba28bc4b7f973e33f9$q$),
  ($q$en-inbox-serpent-gap$q$, $q$442bdc352a4c38f24cb6081fa2a4eaeddf155cb0c819dfc982cc451aae2e2bfe$q$),
  ($q$en-inbox-serpent-deadline$q$, $q$fd8a8036e8348746fde53bfa86bed5cd6d244c76ee317d3f9ab1920e1e7ab1b8$q$),
  ($q$en-inbox-serpent-loop$q$, $q$030e9122033ec51012e658c33d9dd5c19abafc79e8a77e8e1f2ebe68e05b2d8c$q$),
  ($q$en-inbox-serpent-reply$q$, $q$f2bb0f4389b22f7bc63566eeb59629630685a23d2efd0ccb0adc696591d2182b$q$),
  ($q$en-inbox-serpent-owner$q$, $q$d39ce1f312ea8060beedfe41b9482813138328174ae880beef693b2cc180bd6c$q$)
on conflict (objective_id, fingerprint) do nothing;

insert into private.boss_objective_keys (objective_id, fingerprint) values
  ($q$en-boardroom-mask-revenue$q$, $q$ef764daafaec8e51b3d0de63ee8fb9edc4328ff55b90cb9836906d5e58e14c6f$q$),
  ($q$en-boardroom-mask-churn-peak$q$, $q$c49e70cf05c7f0bfc6d083d54de23158919dfbd8cd863349ea4b09f6087ed316$q$),
  ($q$en-boardroom-mask-churn-peak$q$, $q$03d158a3a9f95728cfca235678f6a637fed02044f6c2f5eba3494c3a84d40746$q$),
  ($q$en-boardroom-mask-churn-peak$q$, $q$d5cdd65e70a5c9e32202d52dc337c2bc949d74313fb75589d98fb523f69b5042$q$),
  ($q$en-boardroom-mask-growth$q$, $q$6c17b8113bd4974722af64e5eb950eac5357710cff8e871e8cdcbd4b1851645a$q$),
  ($q$en-boardroom-mask-pp$q$, $q$2b24df9eccf68b9d719c4dc16f053a9734d39cf505cc00ee0f5039b011700198$q$),
  ($q$en-boardroom-mask-walk$q$, $q$675157f8830e4f82e98ffb7c56e776e27f286309a1f91ea8fc744569eb1e2540$q$),
  ($q$en-syntax-automaton-past$q$, $q$8df5ef633ca21f875317075541096e5fe1a3b4f9cea7b68abbf4ba63ea157e7f$q$),
  ($q$en-syntax-automaton-participle$q$, $q$001e13f1ded26cd6240eec4b520dfa43241dcde4bf8d0a5d7866d2dadba8e34a$q$),
  ($q$en-syntax-automaton-for$q$, $q$8c7d0ea3a6358809357d7c12517d688228ae6067fe1c5c865fe4928148c3cb5b$q$),
  ($q$en-syntax-automaton-conditional$q$, $q$1f9fe9c1f8164b4c02b15e99d94fde3df3f65f8b2a60793ca2ebc55e925c4bdd$q$),
  ($q$en-syntax-automaton-fewer$q$, $q$c1dfa7dd25d8940408bfd5a4b2363caebfe563e5137673e17e77820986a4634b$q$),
  ($q$en-behavioral-witch-task$q$, $q$8a6d1824a1fe5f9b9a098689b65a99c93375e8410c8281aa182bb08ec60fe527$q$),
  ($q$en-behavioral-witch-days$q$, $q$0c793ac97ecf86ee290e809c2b5324e2ce5ae93f381dc655349934bba18ba1c8$q$),
  ($q$en-behavioral-witch-hours$q$, $q$ede076a19cc31648313aa4c8b3527044c0f4ccec32ec5c589ce0165b36838ff6$q$),
  ($q$en-behavioral-witch-differently$q$, $q$9d60963d8502be41677e860606f36e98dae83ae741b03991882db72707bf03db$q$),
  ($q$en-behavioral-witch-weakness$q$, $q$3f0d60e589516eb487e955c6a48821c5e539dbde7a1d68f36744e6df1063a285$q$),
  ($q$interview-boss-intro$q$, $q$6cc2c9509b5c1f0cf1410b52c324317a8ba5f60151adf5576f77b3a42e88f06b$q$),
  ($q$interview-boss-dbt$q$, $q$d8c1b05c8f475d161a69cce96de460236cba99c7d3743799f094a665cae359e2$q$),
  ($q$interview-boss-math$q$, $q$30794e47821867aa3c82570faedee42eceba43c81eea1bc38ba5319623bed744$q$),
  ($q$interview-boss-wrong$q$, $q$c849200940b272810b8d4bccf454519fa6164422da16d35ca869aab4ca887547$q$),
  ($q$interview-boss-notice$q$, $q$a8f34adb094c3d61ef5bc16ae607a7b04e8cca9122e7755b31efb218a8767485$q$),
  ($q$empty-profile-pins$q$, $q$58e275948c5f60c766169faa944a490c6b72096dd739e64a305d09ec9e317c88$q$),
  ($q$empty-profile-readme-repo$q$, $q$3c754f9dc223885ee63cb5e0f418502077f4e0a94ed3391dab626107752b355b$q$),
  ($q$empty-profile-readme-repo$q$, $q$9a199ca2e6ac4eae96013954bbb53883385247e6f268805bf954bb8418cbd213$q$),
  ($q$empty-profile-cleanup$q$, $q$68d4701314eb584108259f80fe89a45f7898f3f8d4aead064ed4e3d2917389ad$q$),
  ($q$empty-profile-count$q$, $q$771cf5009842538b164d0d7283aca8ee5fe62684ac4a035abefc02caf727aad7$q$),
  ($q$empty-profile-bio$q$, $q$6fcb7d43be588414040e8ba009808376bd619b8bcd2a9f8e361e39bd6949cf1d$q$),
  ($q$ats-missing$q$, $q$5f9458085bfa422bad00412c90213479286deb056731fc4615fed38532265cd7$q$),
  ($q$ats-format$q$, $q$7ea4d3e30b85b506fcb10f25c47bb087b1777e6bfa3f0d492b694065c696cfeb$q$),
  ($q$ats-impact$q$, $q$cb3570dbe224838de306f6a1e309ac8b3377e20d9bd5eb83723726e9415f270d$q$),
  ($q$ats-bullet$q$, $q$d82fb63df093ca477c58fdeea4c0e4d123a7ad8c897ab58d0d4c176849c4516b$q$),
  ($q$ats-honesty$q$, $q$a2719fb41c47c3cdaad7073cfd97e6a56d5080a28196f69767c1608ad94918ee$q$),
  ($q$network-headline$q$, $q$3cc31df43fb10258f5b4b90ad07c89ef251fc70775b9dad4dad2ca8b6cfe1556$q$),
  ($q$network-math$q$, $q$7606a0165748d899ef5763fa5a06cdaa0e999be1df561f29442077f9495cc938$q$),
  ($q$network-message$q$, $q$da3240d24c32924de58f5a1eba5a7a63250bbb9d8bb6cb8551c4609f06989395$q$),
  ($q$network-featured$q$, $q$6ed8417471b46bde5703f68641bea1e34ae8583095c1bd8fe624f3a5a2b61564$q$),
  ($q$network-post$q$, $q$bbcb10b7539336088354982733970e64896098956ccc32bffc0384627acd4174$q$),
  ($q$whiteboard-rows$q$, $q$e2b3107e90fadbc859eab4e8eb1a924b007e4fef5037abfa523195ec2b7d43fd$q$),
  ($q$whiteboard-davi$q$, $q$8f6ebd80fa0236773793ecad922498e32ba618066cce60f97cfa8b7eb8e03f85$q$),
  ($q$whiteboard-median$q$, $q$43edd99b0c2b43263bd2926987e41fb8f67aa65d5f9455b96f5dff83e05c210a$q$),
  ($q$whiteboard-lift$q$, $q$9e0bb8876643dc4b31acc7285e3c9575624a2377d6119f02ba2002501f848081$q$),
  ($q$whiteboard-decision$q$, $q$35199af3cd753daeb61ee9e4fe1d22262a36300abcd69e41c109a6c8bfa46303$q$),
  ($q$mirror-action$q$, $q$3f5ec3f9097322d67a399a320605fc88656bb7077b449e6329312cfc515eef83$q$),
  ($q$mirror-r$q$, $q$259bf0f4e214fe378f34cf6cf77d2ded0c32fc0d80e46e41f197669b7315c576$q$),
  ($q$mirror-r$q$, $q$0ab164d353a6fbcb1ef151e6d4f5fcc746898b5ec888a34e4d2a0127a7188bb2$q$),
  ($q$mirror-why$q$, $q$9f417ff6915e6b84369ca6a55d9fe53f23237a25383cd7501a9841fda6af0a08$q$),
  ($q$mirror-salary$q$, $q$45a09778fcb15b76134bbf2539a4584ac62a2267f0900939fa32c9013a56d640$q$),
  ($q$mirror-questions$q$, $q$6667a6abfc51af9e414f9a34ae2d23361aca7eb616e0a3e35a6df038f8d98aaf$q$),
  ($q$committee-test$q$, $q$bf89ab64244822c7d91dcda89f4ff167348935dca03c6874fe66b5aa27a24019$q$),
  ($q$committee-annual$q$, $q$99fe026c53729c88e471b13067b2b4fa3d80c042ade3ff99ed035b7abf66d844$q$),
  ($q$committee-compare$q$, $q$99f08de0d996114d58b761c98af80d8c66a605524ed46af3d772b04f56c8daf8$q$),
  ($q$committee-followup$q$, $q$d14d9ad24079489f826f92d7e10f6fcf3fe5787056e33460eec64e0d0cb9d8e9$q$),
  ($q$committee-decline$q$, $q$aa97e5ee1207fce24fca979cb57c0fb8bae5e779f16f23a29400c007a4a01c40$q$)
on conflict (objective_id, fingerprint) do nothing;

insert into public.boss_hint_slots (id, boss_id, level, title, cost) values
  ($q$the-archivist-hint-1$q$, $q$the-archivist$q$, 1, $q$Uma tabela por pergunta$q$, 10),
  ($q$the-archivist-hint-2$q$, $q$the-archivist$q$, 2, $q$A chave junto da resposta$q$, 20),
  ($q$the-archivist-hint-3$q$, $q$the-archivist$q$, 3, $q$Cálculo no SELECT$q$, 30),
  ($q$the-archivist-hint-4$q$, $q$the-archivist$q$, 4, $q$Solução parcial$q$, 60),
  ($q$valdris-hint-1$q$, $q$valdris$q$, 1, $q$Só a coluna pedida$q$, 10),
  ($q$valdris-hint-2$q$, $q$valdris$q$, 2, $q$O vazio não é igual a nada$q$, 20),
  ($q$valdris-hint-3$q$, $q$valdris$q$, 3, $q$Intervalos e padrões$q$, 30),
  ($q$valdris-hint-4$q$, $q$valdris$q$, 4, $q$Solução parcial$q$, 60),
  ($q$the-order-knight-hint-1$q$, $q$the-order-knight$q$, 1, $q$Primeiro ordene, depois corte$q$, 10),
  ($q$the-order-knight-hint-2$q$, $q$the-order-knight$q$, 2, $q$Maior ou menor?$q$, 20),
  ($q$the-order-knight-hint-3$q$, $q$the-order-knight$q$, 3, $q$Filtrar antes de ordenar$q$, 30),
  ($q$the-order-knight-hint-4$q$, $q$the-order-knight$q$, 4, $q$Solução parcial$q$, 60),
  ($q$the-merchant-hint-1$q$, $q$the-merchant$q$, 1, $q$Pense no formato do relatório$q$, 10),
  ($q$the-merchant-hint-2$q$, $q$the-merchant$q$, 2, $q$Ferramentas de resumo$q$, 20),
  ($q$the-merchant-hint-3$q$, $q$the-merchant$q$, 3, $q$Somar só uma parte$q$, 30),
  ($q$the-merchant-hint-4$q$, $q$the-merchant$q$, 4, $q$Solução parcial$q$, 60),
  ($q$the-gatekeeper-hint-1$q$, $q$the-gatekeeper$q$, 1, $q$Encontre a ponte$q$, 10),
  ($q$the-gatekeeper-hint-2$q$, $q$the-gatekeeper$q$, 2, $q$Ninguém fica de fora$q$, 20),
  ($q$the-gatekeeper-hint-3$q$, $q$the-gatekeeper$q$, 3, $q$Cuidado com a multiplicação$q$, 30),
  ($q$the-gatekeeper-hint-4$q$, $q$the-gatekeeper$q$, 4, $q$Solução parcial$q$, 60),
  ($q$the-alchemist-hint-1$q$, $q$the-alchemist$q$, 1, $q$Zero também é resposta$q$, 10),
  ($q$the-alchemist-hint-2$q$, $q$the-alchemist$q$, 2, $q$Trocar o vazio$q$, 20),
  ($q$the-alchemist-hint-3$q$, $q$the-alchemist$q$, 3, $q$Contar com condição$q$, 30),
  ($q$the-alchemist-hint-4$q$, $q$the-alchemist$q$, 4, $q$Solução parcial$q$, 60),
  ($q$the-chronos-hint-1$q$, $q$the-chronos$q$, 1, $q$Texto ou data?$q$, 10),
  ($q$the-chronos-hint-2$q$, $q$the-chronos$q$, 2, $q$Datas também se agregam$q$, 20),
  ($q$the-chronos-hint-3$q$, $q$the-chronos$q$, 3, $q$Que dia da semana é?$q$, 30),
  ($q$the-chronos-hint-4$q$, $q$the-chronos$q$, 4, $q$Solução parcial$q$, 60),
  ($q$the-hydra-hint-1$q$, $q$the-hydra$q$, 1, $q$Pergunta dentro da pergunta$q$, 10),
  ($q$the-hydra-hint-2$q$, $q$the-hydra$q$, 2, $q$Existir ou não existir$q$, 20),
  ($q$the-hydra-hint-3$q$, $q$the-hydra$q$, 3, $q$A média de cada um$q$, 30),
  ($q$the-hydra-hint-4$q$, $q$the-hydra$q$, 4, $q$Solução parcial$q$, 60),
  ($q$the-cartographer-hint-1$q$, $q$the-cartographer$q$, 1, $q$Nomeie as etapas$q$, 10),
  ($q$the-cartographer-hint-2$q$, $q$the-cartographer$q$, 2, $q$Média de somas$q$, 20),
  ($q$the-cartographer-hint-3$q$, $q$the-cartographer$q$, 3, $q$Primeira vez$q$, 30),
  ($q$the-cartographer-hint-4$q$, $q$the-cartographer$q$, 4, $q$Solução parcial$q$, 60),
  ($q$the-oracle-hint-1$q$, $q$the-oracle$q$, 1, $q$Olhe para trás$q$, 10),
  ($q$the-oracle-hint-2$q$, $q$the-oracle$q$, 2, $q$Uma janela sobre os dados$q$, 20),
  ($q$the-oracle-hint-3$q$, $q$the-oracle$q$, 3, $q$O nome do feitiço$q$, 30),
  ($q$the-oracle-hint-4$q$, $q$the-oracle$q$, 4, $q$Solução parcial$q$, 60),
  ($q$the-counselor-hint-1$q$, $q$the-counselor$q$, 1, $q$Defina o indicador antes$q$, 10),
  ($q$the-counselor-hint-2$q$, $q$the-counselor$q$, 2, $q$Preserve todas as vendas$q$, 20),
  ($q$the-counselor-hint-3$q$, $q$the-counselor$q$, 3, $q$Dois períodos, uma linha$q$, 30),
  ($q$the-counselor-hint-4$q$, $q$the-counselor$q$, 4, $q$Solução parcial$q$, 60),
  ($q$the-sovereign-hint-1$q$, $q$the-sovereign$q$, 1, $q$Granularidade primeiro$q$, 10),
  ($q$the-sovereign-hint-2$q$, $q$the-sovereign$q$, 2, $q$Janelas sobre agregados$q$, 20),
  ($q$the-sovereign-hint-3$q$, $q$the-sovereign$q$, 3, $q$O acumulado anterior$q$, 30),
  ($q$the-sovereign-hint-4$q$, $q$the-sovereign$q$, 4, $q$Solução parcial$q$, 60),
  ($q$serpent-of-indentation-hint-1$q$, $q$serpent-of-indentation$q$, 1, $q$A chave sempre junto$q$, 10),
  ($q$serpent-of-indentation-hint-2$q$, $q$serpent-of-indentation$q$, 2, $q$Funções aplicadas$q$, 20),
  ($q$serpent-of-indentation-hint-3$q$, $q$serpent-of-indentation$q$, 3, $q$Strings em série$q$, 30),
  ($q$serpent-of-indentation-hint-4$q$, $q$serpent-of-indentation$q$, 4, $q$Solução parcial$q$, 60),
  ($q$column-golem-hint-1$q$, $q$column-golem$q$, 1, $q$Dois colchetes$q$, 10),
  ($q$column-golem-hint-2$q$, $q$column-golem$q$, 2, $q$Contas entre colunas$q$, 20),
  ($q$column-golem-hint-3$q$, $q$column-golem$q$, 3, $q$Tamanho$q$, 30),
  ($q$column-golem-hint-4$q$, $q$column-golem$q$, 4, $q$Solução parcial$q$, 60),
  ($q$sieve-witch-hint-1$q$, $q$sieve-witch$q$, 1, $q$Uma coluna só$q$, 10),
  ($q$sieve-witch-hint-2$q$, $q$sieve-witch$q$, 2, $q$Parênteses salvam vidas$q$, 20),
  ($q$sieve-witch-hint-3$q$, $q$sieve-witch$q$, 3, $q$Ferramentas da peneira$q$, 30),
  ($q$sieve-witch-hint-4$q$, $q$sieve-witch$q$, 4, $q$Solução parcial$q$, 60),
  ($q$knight-of-order-hint-1$q$, $q$knight-of-order$q$, 1, $q$Ordenar e cortar$q$, 10),
  ($q$knight-of-order-hint-2$q$, $q$knight-of-order$q$, 2, $q$Mais antigo = menor data$q$, 20),
  ($q$knight-of-order-hint-3$q$, $q$knight-of-order$q$, 3, $q$Posição sem ordenar a tabela$q$, 30),
  ($q$knight-of-order-hint-4$q$, $q$knight-of-order$q$, 4, $q$Solução parcial$q$, 60),
  ($q$aggregator-automaton-hint-1$q$, $q$aggregator-automaton$q$, 1, $q$Uma linha por grupo$q$, 10),
  ($q$aggregator-automaton-hint-2$q$, $q$aggregator-automaton$q$, 2, $q$Várias métricas de uma vez$q$, 20),
  ($q$aggregator-automaton-hint-3$q$, $q$aggregator-automaton$q$, 3, $q$Índice ou coluna?$q$, 30),
  ($q$aggregator-automaton-hint-4$q$, $q$aggregator-automaton$q$, 4, $q$Solução parcial$q$, 60),
  ($q$swamp-wraith-hint-1$q$, $q$swamp-wraith$q$, 1, $q$A ordem da limpeza$q$, 10),
  ($q$swamp-wraith-hint-2$q$, $q$swamp-wraith$q$, 2, $q$Quilos que são texto$q$, 20),
  ($q$swamp-wraith-hint-3$q$, $q$swamp-wraith$q$, 3, $q$Contar inválidos$q$, 30),
  ($q$swamp-wraith-hint-4$q$, $q$swamp-wraith$q$, 4, $q$Solução parcial$q$, 60),
  ($q$two-faced-mask-hint-1$q$, $q$two-faced-mask$q$, 1, $q$Qual chave?$q$, 10),
  ($q$two-faced-mask-hint-2$q$, $q$two-faced-mask$q$, 2, $q$Quem ficou de fora$q$, 20),
  ($q$two-faced-mask-hint-3$q$, $q$two-faced-mask$q$, 3, $q$Empilhar não é juntar$q$, 30),
  ($q$two-faced-mask-hint-4$q$, $q$two-faced-mask$q$, 4, $q$Solução parcial$q$, 60),
  ($q$sap-serpent-hint-1$q$, $q$sap-serpent$q$, 1, $q$As datas já são datas$q$, 10),
  ($q$sap-serpent-hint-2$q$, $q$sap-serpent$q$, 2, $q$Subtrair datas$q$, 20),
  ($q$sap-serpent-hint-3$q$, $q$sap-serpent$q$, 3, $q$Fim de semana$q$, 30),
  ($q$sap-serpent-hint-4$q$, $q$sap-serpent$q$, 4, $q$Solução parcial$q$, 60),
  ($q$loom-golem-hint-1$q$, $q$loom-golem$q$, 1, $q$Largo ou comprido?$q$, 10),
  ($q$loom-golem-hint-2$q$, $q$loom-golem$q$, 2, $q$Nenhum buraco$q$, 20),
  ($q$loom-golem-hint-3$q$, $q$loom-golem$q$, 3, $q$Contagem cruzada$q$, 30),
  ($q$loom-golem-hint-4$q$, $q$loom-golem$q$, 4, $q$Solução parcial$q$, 60),
  ($q$python-final-boss-hint-1$q$, $q$python-final-boss$q$, 1, $q$Desenhe a tabela final$q$, 10),
  ($q$python-final-boss-hint-2$q$, $q$python-final-boss$q$, 2, $q$O maior de cada grupo$q$, 20),
  ($q$python-final-boss-hint-3$q$, $q$python-final-boss$q$, 3, $q$Dois trimestres lado a lado$q$, 30),
  ($q$python-final-boss-hint-4$q$, $q$python-final-boss$q$, 4, $q$Solução parcial$q$, 60),
  ($q$pbi-the-architect-hint-1$q$, $q$pbi-the-architect$q$, 1, $q$Quem descreve, quem mede$q$, 10),
  ($q$pbi-the-architect-hint-2$q$, $q$pbi-the-architect$q$, 2, $q$Siga as chaves$q$, 20),
  ($q$pbi-the-architect-hint-3$q$, $q$pbi-the-architect$q$, 3, $q$Some por grupo$q$, 30),
  ($q$pbi-the-architect-hint-4$q$, $q$pbi-the-architect$q$, 4, $q$Quase lá$q$, 60),
  ($q$pbi-the-alchemist-hint-1$q$, $q$pbi-the-alchemist$q$, 1, $q$Linhas que somem$q$, 10),
  ($q$pbi-the-alchemist-hint-2$q$, $q$pbi-the-alchemist$q$, 2, $q$Junções e nulls$q$, 20),
  ($q$pbi-the-alchemist-hint-3$q$, $q$pbi-the-alchemist$q$, 3, $q$Monte a tabela longa$q$, 30),
  ($q$pbi-the-alchemist-hint-4$q$, $q$pbi-the-alchemist$q$, 4, $q$Quase lá$q$, 60),
  ($q$pbi-the-abacus-hint-1$q$, $q$pbi-the-abacus$q$, 1, $q$Linha a linha$q$, 10),
  ($q$pbi-the-abacus-hint-2$q$, $q$pbi-the-abacus$q$, 2, $q$Contando gente$q$, 20),
  ($q$pbi-the-abacus-hint-3$q$, $q$pbi-the-abacus$q$, 3, $q$Desconto$q$, 30),
  ($q$pbi-the-abacus-hint-4$q$, $q$pbi-the-abacus$q$, 4, $q$Quase lá$q$, 60),
  ($q$pbi-the-warden-hint-1$q$, $q$pbi-the-warden$q$, 1, $q$Dois tipos de filtro$q$, 10),
  ($q$pbi-the-warden-hint-2$q$, $q$pbi-the-warden$q$, 2, $q$O que cada ALL apaga$q$, 20),
  ($q$pbi-the-warden-hint-3$q$, $q$pbi-the-warden$q$, 3, $q$Totais de referência$q$, 30),
  ($q$pbi-the-warden-hint-4$q$, $q$pbi-the-warden$q$, 4, $q$Quase lá$q$, 60),
  ($q$pbi-the-chronomancer-hint-1$q$, $q$pbi-the-chronomancer$q$, 1, $q$Acumular é somar até aqui$q$, 10),
  ($q$pbi-the-chronomancer-hint-2$q$, $q$pbi-the-chronomancer$q$, 2, $q$Crescimento$q$, 20),
  ($q$pbi-the-chronomancer-hint-3$q$, $q$pbi-the-chronomancer$q$, 3, $q$Ano fiscal$q$, 30),
  ($q$pbi-the-chronomancer-hint-4$q$, $q$pbi-the-chronomancer$q$, 4, $q$Quase lá$q$, 60),
  ($q$pbi-the-mirage-hint-1$q$, $q$pbi-the-mirage$q$, 1, $q$Comparar é alinhar$q$, 10),
  ($q$pbi-the-mirage-hint-2$q$, $q$pbi-the-mirage$q$, 2, $q$Some antes de dividir$q$, 20),
  ($q$pbi-the-mirage-hint-3$q$, $q$pbi-the-mirage$q$, 3, $q$O total esconde$q$, 30),
  ($q$pbi-the-mirage-hint-4$q$, $q$pbi-the-mirage$q$, 4, $q$Quase lá$q$, 60),
  ($q$pbi-the-herald-hint-1$q$, $q$pbi-the-herald$q$, 1, $q$Quem vê o quê$q$, 10),
  ($q$pbi-the-herald-hint-2$q$, $q$pbi-the-herald$q$, 2, $q$RLS vem antes de tudo$q$, 20),
  ($q$pbi-the-herald-hint-3$q$, $q$pbi-the-herald$q$, 3, $q$Visualizador x funções$q$, 30),
  ($q$pbi-the-herald-hint-4$q$, $q$pbi-the-herald$q$, 4, $q$Quase lá$q$, 60),
  ($q$powerbi-final-boss-hint-1$q$, $q$powerbi-final-boss$q$, 1, $q$Siga cada filtro$q$, 10),
  ($q$powerbi-final-boss-hint-2$q$, $q$powerbi-final-boss$q$, 2, $q$O fantasma no total$q$, 20),
  ($q$powerbi-final-boss-hint-3$q$, $q$powerbi-final-boss$q$, 3, $q$Organize os números$q$, 30),
  ($q$powerbi-final-boss-hint-4$q$, $q$powerbi-final-boss$q$, 4, $q$Quase lá$q$, 60),
  ($q$proj-scope-wraith-hint-1$q$, $q$proj-scope-wraith$q$, 1, $q$Qual decisão está em jogo?$q$, 10),
  ($q$proj-scope-wraith-hint-2$q$, $q$proj-scope-wraith$q$, 2, $q$Métrica alinhada à decisão$q$, 20),
  ($q$proj-scope-wraith-hint-3$q$, $q$proj-scope-wraith$q$, 3, $q$Faça as contas$q$, 30),
  ($q$proj-scope-wraith-hint-4$q$, $q$proj-scope-wraith$q$, 4, $q$Quase lá$q$, 60),
  ($q$proj-corrupted-ledger-hint-1$q$, $q$proj-corrupted-ledger$q$, 1, $q$Dimensões de qualidade$q$, 10),
  ($q$proj-corrupted-ledger-hint-2$q$, $q$proj-corrupted-ledger$q$, 2, $q$Linha por linha$q$, 20),
  ($q$proj-corrupted-ledger-hint-3$q$, $q$proj-corrupted-ledger$q$, 3, $q$Contas da completude$q$, 30),
  ($q$proj-corrupted-ledger-hint-4$q$, $q$proj-corrupted-ledger$q$, 4, $q$Quase lá$q$, 60),
  ($q$proj-insight-automaton-hint-1$q$, $q$proj-insight-automaton$q$, 1, $q$Uma linha por resposta$q$, 10),
  ($q$proj-insight-automaton-hint-2$q$, $q$proj-insight-automaton$q$, 2, $q$Não perca vendas$q$, 20),
  ($q$proj-insight-automaton-hint-3$q$, $q$proj-insight-automaton$q$, 3, $q$Ferramentas$q$, 30),
  ($q$proj-insight-automaton-hint-4$q$, $q$proj-insight-automaton$q$, 4, $q$Solução parcial$q$, 60),
  ($q$proj-vanity-mask-hint-1$q$, $q$proj-vanity-mask$q$, 1, $q$Comece pela pergunta$q$, 10),
  ($q$proj-vanity-mask-hint-2$q$, $q$proj-vanity-mask$q$, 2, $q$Totais primeiro$q$, 20),
  ($q$proj-vanity-mask-hint-3$q$, $q$proj-vanity-mask$q$, 3, $q$Menos é mais$q$, 30),
  ($q$proj-vanity-mask-hint-4$q$, $q$proj-vanity-mask$q$, 4, $q$Quase lá$q$, 60),
  ($q$portfolio-boss-hint-1$q$, $q$portfolio-boss$q$, 1, $q$Prioridades$q$, 10),
  ($q$portfolio-boss-hint-2$q$, $q$portfolio-boss$q$, 2, $q$Git lembra de tudo$q$, 20),
  ($q$portfolio-boss-hint-3$q$, $q$portfolio-boss$q$, 3, $q$Leitura de 30 segundos$q$, 30),
  ($q$portfolio-boss-hint-4$q$, $q$portfolio-boss$q$, 4, $q$Quase lá$q$, 60),
  ($q$project-final-boss-hint-1$q$, $q$project-final-boss$q$, 1, $q$O ciclo completo$q$, 10),
  ($q$project-final-boss-hint-2$q$, $q$project-final-boss$q$, 2, $q$Totais antes de taxas$q$, 20),
  ($q$project-final-boss-hint-3$q$, $q$project-final-boss$q$, 3, $q$Dinheiro em jogo$q$, 30),
  ($q$project-final-boss-hint-4$q$, $q$project-final-boss$q$, 4, $q$Quase lá$q$, 60),
  ($q$en-lexicon-wraith-hint-1$q$, $q$en-lexicon-wraith$q$, 1, $q$Leia duas vezes$q$, 10),
  ($q$en-lexicon-wraith-hint-2$q$, $q$en-lexicon-wraith$q$, 2, $q$Os traidores$q$, 20),
  ($q$en-lexicon-wraith-hint-3$q$, $q$en-lexicon-wraith$q$, 3, $q$Upstream$q$, 30),
  ($q$en-lexicon-wraith-hint-4$q$, $q$en-lexicon-wraith$q$, 4, $q$Quase lá$q$, 60),
  ($q$en-changelog-golem-hint-1$q$, $q$en-changelog-golem$q$, 1, $q$Seções$q$, 10),
  ($q$en-changelog-golem-hint-2$q$, $q$en-changelog-golem$q$, 2, $q$Compare com o caso$q$, 20),
  ($q$en-changelog-golem-hint-3$q$, $q$en-changelog-golem$q$, 3, $q$Deprecated não é removed$q$, 30),
  ($q$en-changelog-golem-hint-4$q$, $q$en-changelog-golem$q$, 4, $q$Quase lá$q$, 60),
  ($q$en-inbox-serpent-hint-1$q$, $q$en-inbox-serpent$q$, 1, $q$Os números$q$, 10),
  ($q$en-inbox-serpent-hint-2$q$, $q$en-inbox-serpent$q$, 2, $q$Prazo x evento$q$, 20),
  ($q$en-inbox-serpent-hint-3$q$, $q$en-inbox-serpent$q$, 3, $q$Tom$q$, 30),
  ($q$en-inbox-serpent-hint-4$q$, $q$en-inbox-serpent$q$, 4, $q$Quase lá$q$, 60),
  ($q$en-boardroom-mask-hint-1$q$, $q$en-boardroom-mask$q$, 1, $q$Olhe a linha inteira$q$, 10),
  ($q$en-boardroom-mask-hint-2$q$, $q$en-boardroom-mask$q$, 2, $q$Peak$q$, 20),
  ($q$en-boardroom-mask-hint-3$q$, $q$en-boardroom-mask$q$, 3, $q$Percent x points$q$, 30),
  ($q$en-boardroom-mask-hint-4$q$, $q$en-boardroom-mask$q$, 4, $q$Quase lá$q$, 60),
  ($q$en-syntax-automaton-hint-1$q$, $q$en-syntax-automaton$q$, 1, $q$Marcadores$q$, 10),
  ($q$en-syntax-automaton-hint-2$q$, $q$en-syntax-automaton$q$, 2, $q$Tempo fechado$q$, 20),
  ($q$en-syntax-automaton-hint-3$q$, $q$en-syntax-automaton$q$, 3, $q$Passiva e condicional$q$, 30),
  ($q$en-syntax-automaton-hint-4$q$, $q$en-syntax-automaton$q$, 4, $q$Quase lá$q$, 60),
  ($q$en-behavioral-witch-hint-1$q$, $q$en-behavioral-witch$q$, 1, $q$STAR$q$, 10),
  ($q$en-behavioral-witch-hint-2$q$, $q$en-behavioral-witch$q$, 2, $q$Números$q$, 20),
  ($q$en-behavioral-witch-hint-3$q$, $q$en-behavioral-witch$q$, 3, $q$Follow-ups$q$, 30),
  ($q$en-behavioral-witch-hint-4$q$, $q$en-behavioral-witch$q$, 4, $q$Quase lá$q$, 60),
  ($q$interview-boss-hint-1$q$, $q$interview-boss$q$, 1, $q$O que o Dragão quer$q$, 10),
  ($q$interview-boss-hint-2$q$, $q$interview-boss$q$, 2, $q$Pitch$q$, 20),
  ($q$interview-boss-hint-3$q$, $q$interview-boss$q$, 3, $q$Requisito que falta$q$, 30),
  ($q$interview-boss-hint-4$q$, $q$interview-boss$q$, 4, $q$Quase lá$q$, 60),
  ($q$the-empty-profile-hint-1$q$, $q$the-empty-profile$q$, 1, $q$60 segundos$q$, 10),
  ($q$the-empty-profile-hint-2$q$, $q$the-empty-profile$q$, 2, $q$Qualidade antes de quantidade$q$, 20),
  ($q$the-empty-profile-hint-3$q$, $q$the-empty-profile$q$, 3, $q$O repositório especial$q$, 30),
  ($q$the-empty-profile-hint-4$q$, $q$the-empty-profile$q$, 4, $q$Quase lá$q$, 60),
  ($q$the-ats-sentinel-hint-1$q$, $q$the-ats-sentinel$q$, 1, $q$A Sentinela lê texto$q$, 10),
  ($q$the-ats-sentinel-hint-2$q$, $q$the-ats-sentinel$q$, 2, $q$Requisito por requisito$q$, 20),
  ($q$the-ats-sentinel-hint-3$q$, $q$the-ats-sentinel$q$, 3, $q$Verbo + o quê + resultado$q$, 30),
  ($q$the-ats-sentinel-hint-4$q$, $q$the-ats-sentinel$q$, 4, $q$A conta$q$, 60),
  ($q$the-silent-network-hint-1$q$, $q$the-silent-network$q$, 1, $q$As buscas dos recrutadores$q$, 10),
  ($q$the-silent-network-hint-2$q$, $q$the-silent-network$q$, 2, $q$Conversa, não pedido$q$, 20),
  ($q$the-silent-network-hint-3$q$, $q$the-silent-network$q$, 3, $q$A conta do plano$q$, 30),
  ($q$the-silent-network-hint-4$q$, $q$the-silent-network$q$, 4, $q$Quase lá$q$, 60),
  ($q$the-whiteboard-wraith-hint-1$q$, $q$the-whiteboard-wraith$q$, 1, $q$LEFT JOIN preserva$q$, 10),
  ($q$the-whiteboard-wraith-hint-2$q$, $q$the-whiteboard-wraith$q$, 2, $q$COUNT ignora nulos$q$, 20),
  ($q$the-whiteboard-wraith-hint-3$q$, $q$the-whiteboard-wraith$q$, 3, $q$Mediana$q$, 30),
  ($q$the-whiteboard-wraith-hint-4$q$, $q$the-whiteboard-wraith$q$, 4, $q$Lift$q$, 60),
  ($q$the-mirror-witch-hint-1$q$, $q$the-mirror-witch$q$, 1, $q$STAR$q$, 10),
  ($q$the-mirror-witch-hint-2$q$, $q$the-mirror-witch$q$, 2, $q$Perguntas sobre erros$q$, 20),
  ($q$the-mirror-witch-hint-3$q$, $q$the-mirror-witch$q$, 3, $q$Salário com dados$q$, 30),
  ($q$the-mirror-witch-hint-4$q$, $q$the-mirror-witch$q$, 4, $q$Quase lá$q$, 60),
  ($q$career-final-boss-hint-1$q$, $q$career-final-boss$q$, 1, $q$O processo inteiro$q$, 10),
  ($q$career-final-boss-hint-2$q$, $q$career-final-boss$q$, 2, $q$Teste técnico$q$, 20),
  ($q$career-final-boss-hint-3$q$, $q$career-final-boss$q$, 3, $q$CLT no ano$q$, 30),
  ($q$career-final-boss-hint-4$q$, $q$career-final-boss$q$, 4, $q$Quase lá$q$, 60)
on conflict (id) do update set boss_id = excluded.boss_id, level = excluded.level, title = excluded.title, cost = excluded.cost;
commit;
