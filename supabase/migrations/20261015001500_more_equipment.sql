-- =============================================================================
-- DATA QUEST · 0015 · Mais equipamentos (segunda leva, 15/10)
-- =============================================================================
-- 48 peças novas (8 por espaço), geradas de content/equipment.ts com o mesmo
-- formato do seed. Por espaço: 2 na loja (comum 150, rara 400) e 6 só de
-- espólio (2 raras, 2 épicas, 2 lendárias).
--
-- Nada mais muda: as chances de espólio, os preços por raridade, as regras de
-- repetidas e as peças que os jogadores já têm continuam iguais. O sorteio de
-- espólio já escolhe entre todas as peças de espólio da raridade sorteada, então
-- as novas entram nele sem outra alteração. Pode rodar mais de uma vez.
-- =============================================================================

insert into public.inventory_items (id, name, description, icon, price_coins, slot, rarity, unique_item, obtain, min_level, effect) values
  ($q$arma-varinha-pandas$q$, $q$Varinha do Pandas$q$, $q$Um .groupby() bem feito e o caos vira tabela.$q$, $q$wand$q$, 150, $q$arma$q$, $q$common$q$, true, $q$shop$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$arma-besta-api$q$, $q$Besta da API$q$, $q$Dispara requisições e volta com JSON fresco.$q$, $q$target$q$, 400, $q$arma$q$, $q$rare$q$, true, $q$shop$q$, 10, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$arma-faca-regex$q$, $q$Faca da Regex$q$, $q$Espólio de chefe. Corta exatamente o padrão que você escreveu.$q$, $q$sword$q$, null, $q$arma$q$, $q$rare$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$arma-cajado-numpy$q$, $q$Cajado do NumPy$q$, $q$Espólio de chefe. Vetoriza qualquer loop que cruzar o caminho.$q$, $q$wand$q$, null, $q$arma$q$, $q$rare$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$arma-machado-etl$q$, $q$Machado do ETL$q$, $q$Espólio épico. Extrai, transforma e carrega num golpe só.$q$, $q$axe$q$, null, $q$arma$q$, $q$epic$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$arma-besta-power-query$q$, $q$Besta do Power Query$q$, $q$Espólio épico. Cada passo aplicado é uma flecha no alvo.$q$, $q$target$q$, null, $q$arma$q$, $q$epic$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$arma-montante-dax$q$, $q$Montante do DAX$q$, $q$Espólio lendário. CALCULATE na lâmina, contexto de filtro no fio.$q$, $q$swords$q$, null, $q$arma$q$, $q$legendary$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$arma-martelo-modelo-estrela$q$, $q$Martelo do Modelo Estrela$q$, $q$Espólio lendário. Um fato no centro, dimensões em volta e nenhum relacionamento ambíguo.$q$, $q$hammer$q$, null, $q$arma$q$, $q$legendary$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$armadura-capa-analista$q$, $q$Capa do Analista$q$, $q$Leve, discreta e com bolso para o caderno de consultas.$q$, $q$shirt$q$, 150, $q$armadura$q$, $q$common$q$, true, $q$shop$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$armadura-elmo-dashboard$q$, $q$Traje do Dashboard$q$, $q$Visão de cima: o KPI no centro e o ruído do lado de fora.$q$, $q$shield$q$, 400, $q$armadura$q$, $q$rare$q$, true, $q$shop$q$, 10, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$armadura-colete-rest$q$, $q$Colete REST$q$, $q$Espólio de chefe. Resiste a timeouts e a erros 500.$q$, $q$shirt$q$, null, $q$armadura$q$, $q$rare$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$armadura-capuz-ingles$q$, $q$Traje do Inglês Técnico$q$, $q$Espólio de chefe. Entende documentação em qualquer reino.$q$, $q$ghost$q$, null, $q$armadura$q$, $q$rare$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$armadura-manto-estatistico$q$, $q$Manto Estatístico$q$, $q$Espólio épico. Bordado com intervalos de confiança.$q$, $q$ghost$q$, null, $q$armadura$q$, $q$epic$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$armadura-placas-indices-compostos$q$, $q$Placas dos Índices Compostos$q$, $q$Espólio épico. Duas colunas, uma busca, nenhum full scan.$q$, $q$shield$q$, null, $q$armadura$q$, $q$epic$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$armadura-armadura-senior$q$, $q$Armadura do Sênior$q$, $q$Espólio lendário. Forjada em revisões de código e prazos apertados.$q$, $q$crown$q$, null, $q$armadura$q$, $q$legendary$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$armadura-manto-cientista$q$, $q$Manto do Cientista de Dados$q$, $q$Espólio lendário. Reservado a quem vai do SELECT ao modelo.$q$, $q$crown$q$, null, $q$armadura$q$, $q$legendary$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$botas-couro-cru$q$, $q$Botas de Couro Cru$q$, $q$Para quem ainda está limpando os primeiros dados.$q$, $q$footprints$q$, 150, $q$botas$q$, $q$common$q$, true, $q$shop$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$botas-sprint$q$, $q$Botas do Sprint$q$, $q$Duas semanas de passos firmes.$q$, $q$zap$q$, 400, $q$botas$q$, $q$rare$q$, true, $q$shop$q$, 10, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$botas-desvio-padrao$q$, $q$Botas do Desvio Padrão$q$, $q$Espólio de chefe. Nunca se afastam demais da média.$q$, $q$footprints$q$, null, $q$botas$q$, $q$rare$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$botas-avaliacao-preguicosa$q$, $q$Botas da Avaliação Preguiçosa$q$, $q$Espólio de chefe. Só andam quando alguém precisa do resultado.$q$, $q$ghost$q$, null, $q$botas$q$, $q$rare$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$botas-git$q$, $q$Botas do Git$q$, $q$Espólio épico. Cada passo vira commit; nenhum se perde.$q$, $q$git$q$, null, $q$botas$q$, $q$epic$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$botas-streaming$q$, $q$Botas do Streaming$q$, $q$Espólio épico. Nunca param: processam o caminho em tempo real.$q$, $q$bolt$q$, null, $q$botas$q$, $q$epic$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$botas-sete-leguas$q$, $q$Botas de Sete Léguas$q$, $q$Espólio lendário. Atravessam um reino inteiro numa sessão de estudo.$q$, $q$bird$q$, null, $q$botas$q$, $q$legendary$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$botas-ofensiva-eterna$q$, $q$Botas da Ofensiva Eterna$q$, $q$Espólio lendário. Cem dias sem apagar a chama.$q$, $q$flame$q$, null, $q$botas$q$, $q$legendary$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$anel-cobre$q$, $q$Anel de Cobre$q$, $q$Simples, mas brilha quando você acerta de primeira.$q$, $q$circle-dot$q$, 150, $q$anel$q$, $q$common$q$, true, $q$shop$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$anel-indice$q$, $q$Anel do Índice$q$, $q$Encontra qualquer registro sem varrer a tabela.$q$, $q$key$q$, 400, $q$anel$q$, $q$rare$q$, true, $q$shop$q$, 10, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$anel-null$q$, $q$Anel do NULL$q$, $q$Espólio de chefe. Ninguém sabe o que tem dentro, nem ele.$q$, $q$circle-dot$q$, null, $q$anel$q$, $q$rare$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$anel-chave-composta$q$, $q$Anel da Chave Composta$q$, $q$Espólio de chefe. Duas pedras que só valem juntas.$q$, $q$key$q$, null, $q$anel$q$, $q$rare$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$anel-ametista$q$, $q$Anel de Ametista$q$, $q$Espólio épico. A pedra muda de cor junto com o contexto de filtro.$q$, $q$gem$q$, null, $q$anel$q$, $q$epic$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$anel-rubi-outlier$q$, $q$Anel do Rubi Outlier$q$, $q$Espólio épico. Brilha longe de todos os outros.$q$, $q$gem$q$, null, $q$anel$q$, $q$epic$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$anel-recursao$q$, $q$Anel da Recursão$q$, $q$Espólio lendário. Um anel dentro de um anel dentro de um anel.$q$, $q$infinity$q$, null, $q$anel$q$, $q$legendary$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$anel-percentil-99$q$, $q$Anel do Percentil 99$q$, $q$Espólio lendário. Melhor que quase tudo que já foi medido.$q$, $q$star$q$, null, $q$anel$q$, $q$legendary$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$amuleto-semente$q$, $q$Amuleto da Semente$q$, $q$Plantado no primeiro dia; cresce a cada revisão.$q$, $q$leaf$q$, 150, $q$amuleto$q$, $q$common$q$, true, $q$shop$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$amuleto-grafico$q$, $q$Amuleto do Gráfico$q$, $q$Mostra a tendência antes de você perguntar.$q$, $q$chart-line$q$, 400, $q$amuleto$q$, $q$rare$q$, true, $q$shop$q$, 10, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$amuleto-serpente$q$, $q$Amuleto da Serpente$q$, $q$Espólio de chefe. Sussurra a indentação certa.$q$, $q$python$q$, null, $q$amuleto$q$, $q$rare$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$amuleto-banco$q$, $q$Amuleto do Banco de Dados$q$, $q$Espólio de chefe. Guarda tudo, mas só entrega o que você consulta.$q$, $q$database$q$, null, $q$amuleto$q$, $q$rare$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$amuleto-globo$q$, $q$Amuleto do Globo$q$, $q$Espólio épico. Abre portas em vagas de qualquer país.$q$, $q$globe$q$, null, $q$amuleto$q$, $q$epic$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$amuleto-insight$q$, $q$Amuleto do Insight$q$, $q$Espólio épico. Acende quando o número finalmente faz sentido.$q$, $q$bulb$q$, null, $q$amuleto$q$, $q$epic$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$amuleto-medalha-vaga$q$, $q$Medalha da Primeira Vaga$q$, $q$Espólio lendário. Quem a carrega já passou da entrevista técnica.$q$, $q$award$q$, null, $q$amuleto$q$, $q$legendary$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$amuleto-coroa-miniatura$q$, $q$Coroa em Miniatura$q$, $q$Espólio lendário. Prova de que você reina sobre os três reinos.$q$, $q$crown$q$, null, $q$amuleto$q$, $q$legendary$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$reliquia-caderno$q$, $q$Caderno de Consultas$q$, $q$Cada página, uma pergunta de negócio respondida.$q$, $q$book$q$, 150, $q$reliquia$q$, $q$common$q$, true, $q$shop$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$reliquia-bandeira$q$, $q$Bandeira do Portfólio$q$, $q$Fincada no GitHub, visível de longe.$q$, $q$flag$q$, 400, $q$reliquia$q$, $q$rare$q$, true, $q$shop$q$, 10, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$reliquia-pergaminho-sql$q$, $q$Pergaminho do SQL Antigo$q$, $q$Espólio de chefe. Escrito antes das funções de janela.$q$, $q$scroll$q$, null, $q$reliquia$q$, $q$rare$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$reliquia-oculos-eda$q$, $q$Óculos da Análise Exploratória$q$, $q$Espólio de chefe. Mostram a distribuição antes do primeiro gráfico.$q$, $q$glasses$q$, null, $q$reliquia$q$, $q$rare$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$reliquia-castelo$q$, $q$Castelo de BI$q$, $q$Espólio épico. Um dashboard tão bem feito que se sustenta sozinho.$q$, $q$castle$q$, null, $q$reliquia$q$, $q$epic$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$reliquia-portal$q$, $q$Portal dos Dados$q$, $q$Espólio épico. Liga qualquer fonte a qualquer destino.$q$, $q$gate$q$, null, $q$reliquia$q$, $q$epic$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$reliquia-trofeu$q$, $q$Troféu do Hackathon$q$, $q$Espólio lendário. Feito em 48 horas, lembrado por anos.$q$, $q$award$q$, null, $q$reliquia$q$, $q$legendary$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$reliquia-coracao$q$, $q$Coração do Data Realm$q$, $q$Espólio lendário. Bate no ritmo de cada estudo concluído.$q$, $q$heart$q$, null, $q$reliquia$q$, $q$legendary$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb)
on conflict (id) do update set name = excluded.name, description = excluded.description, icon = excluded.icon, price_coins = excluded.price_coins, slot = excluded.slot, rarity = excluded.rarity, unique_item = excluded.unique_item, obtain = excluded.obtain, min_level = excluded.min_level, effect = excluded.effect;
