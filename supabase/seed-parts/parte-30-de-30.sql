-- DATA QUEST seed, parte 30 de 30. GERADO por scripts/build-content.mts.
-- Rode TODAS as partes, em ordem (01, 02, ...). Para repetir, repita a sequência inteira a partir da 01:
-- uma parte sozinha pode depender da anterior. Repetir a sequência não duplica nada.
begin;
insert into private.boss_objective_keys (objective_id, fingerprint) values
  ($q$mirror-r$q$, $q$0ab164d353a6fbcb1ef151e6d4f5fcc746898b5ec888a34e4d2a0127a7188bb2$q$),
  ($q$mirror-why$q$, $q$9f417ff6915e6b84369ca6a55d9fe53f23237a25383cd7501a9841fda6af0a08$q$),
  ($q$mirror-salary$q$, $q$45a09778fcb15b76134bbf2539a4584ac62a2267f0900939fa32c9013a56d640$q$),
  ($q$mirror-questions$q$, $q$6667a6abfc51af9e414f9a34ae2d23361aca7eb616e0a3e35a6df038f8d98aaf$q$),
  ($q$committee-test$q$, $q$bf89ab64244822c7d91dcda89f4ff167348935dca03c6874fe66b5aa27a24019$q$),
  ($q$committee-annual$q$, $q$99fe026c53729c88e471b13067b2b4fa3d80c042ade3ff99ed035b7abf66d844$q$),
  ($q$committee-compare$q$, $q$99f08de0d996114d58b761c98af80d8c66a605524ed46af3d772b04f56c8daf8$q$),
  ($q$committee-followup$q$, $q$d14d9ad24079489f826f92d7e10f6fcf3fe5787056e33460eec64e0d0cb9d8e9$q$),
  ($q$committee-decline$q$, $q$aa97e5ee1207fce24fca979cb57c0fb8bae5e779f16f23a29400c007a4a01c40$q$),
  ($q$nm-council-annual$q$, $q$a2eced6aea4a25d25a6b038649e8cfd3951a2eed5afecc09400fa1dca827f1a1$q$),
  ($q$nm-council-fgts$q$, $q$f1017c7d73ff97e39bc6e4122899113edd3ff867968e1d665179dc64bc10286d$q$),
  ($q$nm-council-negotiate$q$, $q$1498c65329d397bb3376660b4ef3a1349ba5975404adc60f96bf1d9dcc427ac0$q$),
  ($q$nm-council-redflag$q$, $q$9a3c54f4f49c8410f8f571d2ee200674951ff2b96cc475a41485d69cf80d768c$q$),
  ($q$nm-council-bullet$q$, $q$e17635850e4dcac387c628054606d4af6d7550464b0be159db56a075c5be499d$q$),
  ($q$nm-council-headline$q$, $q$204d1ace883889e681559978120cb291c0fa6c855a2a28513473c5d821af1665$q$)
on conflict (objective_id, fingerprint) do nothing;

update public.boss_hint_slots set archived_at = now() where archived_at is null and id <> all (array[$q$the-archivist-hint-1$q$, $q$the-archivist-hint-2$q$, $q$the-archivist-hint-3$q$, $q$the-archivist-hint-4$q$, $q$valdris-hint-1$q$, $q$valdris-hint-2$q$, $q$valdris-hint-3$q$, $q$valdris-hint-4$q$, $q$the-order-knight-hint-1$q$, $q$the-order-knight-hint-2$q$, $q$the-order-knight-hint-3$q$, $q$the-order-knight-hint-4$q$, $q$sql-text-boss-hint-1$q$, $q$sql-text-boss-hint-2$q$, $q$sql-text-boss-hint-3$q$, $q$sql-text-boss-hint-4$q$, $q$the-merchant-hint-1$q$, $q$the-merchant-hint-2$q$, $q$the-merchant-hint-3$q$, $q$the-merchant-hint-4$q$, $q$the-gatekeeper-hint-1$q$, $q$the-gatekeeper-hint-2$q$, $q$the-gatekeeper-hint-3$q$, $q$the-gatekeeper-hint-4$q$, $q$sql-multi-join-boss-hint-1$q$, $q$sql-multi-join-boss-hint-2$q$, $q$sql-multi-join-boss-hint-3$q$, $q$sql-multi-join-boss-hint-4$q$, $q$the-alchemist-hint-1$q$, $q$the-alchemist-hint-2$q$, $q$the-alchemist-hint-3$q$, $q$the-alchemist-hint-4$q$, $q$sql-conditional-agg-boss-hint-1$q$, $q$sql-conditional-agg-boss-hint-2$q$, $q$sql-conditional-agg-boss-hint-3$q$, $q$sql-conditional-agg-boss-hint-4$q$, $q$the-chronos-hint-1$q$, $q$the-chronos-hint-2$q$, $q$the-chronos-hint-3$q$, $q$the-chronos-hint-4$q$, $q$the-hydra-hint-1$q$, $q$the-hydra-hint-2$q$, $q$the-hydra-hint-3$q$, $q$the-hydra-hint-4$q$, $q$sql-exists-boss-hint-1$q$, $q$sql-exists-boss-hint-2$q$, $q$sql-exists-boss-hint-3$q$, $q$sql-exists-boss-hint-4$q$, $q$sql-sets-boss-hint-1$q$, $q$sql-sets-boss-hint-2$q$, $q$sql-sets-boss-hint-3$q$, $q$sql-sets-boss-hint-4$q$, $q$the-cartographer-hint-1$q$, $q$the-cartographer-hint-2$q$, $q$the-cartographer-hint-3$q$, $q$the-cartographer-hint-4$q$, $q$sql-validation-boss-hint-1$q$, $q$sql-validation-boss-hint-2$q$, $q$sql-validation-boss-hint-3$q$, $q$sql-validation-boss-hint-4$q$, $q$the-oracle-hint-1$q$, $q$the-oracle-hint-2$q$, $q$the-oracle-hint-3$q$, $q$the-oracle-hint-4$q$, $q$sql-window-frames-boss-hint-1$q$, $q$sql-window-frames-boss-hint-2$q$, $q$sql-window-frames-boss-hint-3$q$, $q$sql-window-frames-boss-hint-4$q$, $q$sql-cohorts-boss-hint-1$q$, $q$sql-cohorts-boss-hint-2$q$, $q$sql-cohorts-boss-hint-3$q$, $q$sql-cohorts-boss-hint-4$q$, $q$sql-dirty-data-boss-hint-1$q$, $q$sql-dirty-data-boss-hint-2$q$, $q$sql-dirty-data-boss-hint-3$q$, $q$sql-dirty-data-boss-hint-4$q$, $q$sql-investigation-boss-hint-1$q$, $q$sql-investigation-boss-hint-2$q$, $q$sql-investigation-boss-hint-3$q$, $q$sql-investigation-boss-hint-4$q$, $q$the-counselor-hint-1$q$, $q$the-counselor-hint-2$q$, $q$the-counselor-hint-3$q$, $q$the-counselor-hint-4$q$, $q$the-sovereign-hint-1$q$, $q$the-sovereign-hint-2$q$, $q$the-sovereign-hint-3$q$, $q$the-sovereign-hint-4$q$, $q$serpent-of-indentation-hint-1$q$, $q$serpent-of-indentation-hint-2$q$, $q$serpent-of-indentation-hint-3$q$, $q$serpent-of-indentation-hint-4$q$, $q$py-loops-boss-hint-1$q$, $q$py-loops-boss-hint-2$q$, $q$py-loops-boss-hint-3$q$, $q$py-loops-boss-hint-4$q$, $q$py-functions-boss-hint-1$q$, $q$py-functions-boss-hint-2$q$, $q$py-functions-boss-hint-3$q$, $q$py-functions-boss-hint-4$q$, $q$column-golem-hint-1$q$, $q$column-golem-hint-2$q$, $q$column-golem-hint-3$q$, $q$column-golem-hint-4$q$, $q$sieve-witch-hint-1$q$, $q$sieve-witch-hint-2$q$, $q$sieve-witch-hint-3$q$, $q$sieve-witch-hint-4$q$, $q$knight-of-order-hint-1$q$, $q$knight-of-order-hint-2$q$, $q$knight-of-order-hint-3$q$, $q$knight-of-order-hint-4$q$, $q$aggregator-automaton-hint-1$q$, $q$aggregator-automaton-hint-2$q$, $q$aggregator-automaton-hint-3$q$, $q$aggregator-automaton-hint-4$q$, $q$swamp-wraith-hint-1$q$, $q$swamp-wraith-hint-2$q$, $q$swamp-wraith-hint-3$q$, $q$swamp-wraith-hint-4$q$, $q$two-faced-mask-hint-1$q$, $q$two-faced-mask-hint-2$q$, $q$two-faced-mask-hint-3$q$, $q$two-faced-mask-hint-4$q$, $q$sap-serpent-hint-1$q$, $q$sap-serpent-hint-2$q$, $q$sap-serpent-hint-3$q$, $q$sap-serpent-hint-4$q$, $q$py-io-boss-hint-1$q$, $q$py-io-boss-hint-2$q$, $q$py-io-boss-hint-3$q$, $q$py-io-boss-hint-4$q$, $q$py-exceptions-boss-hint-1$q$, $q$py-exceptions-boss-hint-2$q$, $q$py-exceptions-boss-hint-3$q$, $q$py-exceptions-boss-hint-4$q$, $q$py-apply-boss-hint-1$q$, $q$py-apply-boss-hint-2$q$, $q$py-apply-boss-hint-3$q$, $q$py-apply-boss-hint-4$q$, $q$loom-golem-hint-1$q$, $q$loom-golem-hint-2$q$, $q$loom-golem-hint-3$q$, $q$loom-golem-hint-4$q$, $q$py-eda-boss-hint-1$q$, $q$py-eda-boss-hint-2$q$, $q$py-eda-boss-hint-3$q$, $q$py-eda-boss-hint-4$q$, $q$py-debug-boss-hint-1$q$, $q$py-debug-boss-hint-2$q$, $q$py-debug-boss-hint-3$q$, $q$py-debug-boss-hint-4$q$, $q$py-dirty-boss-hint-1$q$, $q$py-dirty-boss-hint-2$q$, $q$py-dirty-boss-hint-3$q$, $q$py-dirty-boss-hint-4$q$, $q$py-pipeline-boss-hint-1$q$, $q$py-pipeline-boss-hint-2$q$, $q$py-pipeline-boss-hint-3$q$, $q$py-pipeline-boss-hint-4$q$, $q$python-final-boss-hint-1$q$, $q$python-final-boss-hint-2$q$, $q$python-final-boss-hint-3$q$, $q$python-final-boss-hint-4$q$, $q$pbi-the-architect-hint-1$q$, $q$pbi-the-architect-hint-2$q$, $q$pbi-the-architect-hint-3$q$, $q$pbi-the-architect-hint-4$q$, $q$pbi-the-alchemist-hint-1$q$, $q$pbi-the-alchemist-hint-2$q$, $q$pbi-the-alchemist-hint-3$q$, $q$pbi-the-alchemist-hint-4$q$, $q$pbi-the-abacus-hint-1$q$, $q$pbi-the-abacus-hint-2$q$, $q$pbi-the-abacus-hint-3$q$, $q$pbi-the-abacus-hint-4$q$, $q$pbi-relationships-boss-hint-1$q$, $q$pbi-relationships-boss-hint-2$q$, $q$pbi-relationships-boss-hint-3$q$, $q$pbi-relationships-boss-hint-4$q$, $q$pbi-the-warden-hint-1$q$, $q$pbi-the-warden-hint-2$q$, $q$pbi-the-warden-hint-3$q$, $q$pbi-the-warden-hint-4$q$, $q$pbi-context-boss-hint-1$q$, $q$pbi-context-boss-hint-2$q$, $q$pbi-context-boss-hint-3$q$, $q$pbi-context-boss-hint-4$q$, $q$pbi-the-chronomancer-hint-1$q$, $q$pbi-the-chronomancer-hint-2$q$, $q$pbi-the-chronomancer-hint-3$q$, $q$pbi-the-chronomancer-hint-4$q$, $q$pbi-pq-advanced-boss-hint-1$q$, $q$pbi-pq-advanced-boss-hint-2$q$, $q$pbi-pq-advanced-boss-hint-3$q$, $q$pbi-pq-advanced-boss-hint-4$q$, $q$pbi-the-mirage-hint-1$q$, $q$pbi-the-mirage-hint-2$q$, $q$pbi-the-mirage-hint-3$q$, $q$pbi-the-mirage-hint-4$q$, $q$pbi-unexpected-boss-hint-1$q$, $q$pbi-unexpected-boss-hint-2$q$, $q$pbi-unexpected-boss-hint-3$q$, $q$pbi-unexpected-boss-hint-4$q$, $q$pbi-requirements-boss-hint-1$q$, $q$pbi-requirements-boss-hint-2$q$, $q$pbi-requirements-boss-hint-3$q$, $q$pbi-requirements-boss-hint-4$q$, $q$pbi-the-herald-hint-1$q$, $q$pbi-the-herald-hint-2$q$, $q$pbi-the-herald-hint-3$q$, $q$pbi-the-herald-hint-4$q$, $q$powerbi-final-boss-hint-1$q$, $q$powerbi-final-boss-hint-2$q$, $q$powerbi-final-boss-hint-3$q$, $q$powerbi-final-boss-hint-4$q$, $q$proj-scope-wraith-hint-1$q$, $q$proj-scope-wraith-hint-2$q$, $q$proj-scope-wraith-hint-3$q$, $q$proj-scope-wraith-hint-4$q$, $q$proj-corrupted-ledger-hint-1$q$, $q$proj-corrupted-ledger-hint-2$q$, $q$proj-corrupted-ledger-hint-3$q$, $q$proj-corrupted-ledger-hint-4$q$, $q$proj-insight-automaton-hint-1$q$, $q$proj-insight-automaton-hint-2$q$, $q$proj-insight-automaton-hint-3$q$, $q$proj-insight-automaton-hint-4$q$, $q$proj-vanity-mask-hint-1$q$, $q$proj-vanity-mask-hint-2$q$, $q$proj-vanity-mask-hint-3$q$, $q$proj-vanity-mask-hint-4$q$, $q$portfolio-boss-hint-1$q$, $q$portfolio-boss-hint-2$q$, $q$portfolio-boss-hint-3$q$, $q$portfolio-boss-hint-4$q$, $q$project-final-boss-hint-1$q$, $q$project-final-boss-hint-2$q$, $q$project-final-boss-hint-3$q$, $q$project-final-boss-hint-4$q$, $q$en-lexicon-wraith-hint-1$q$, $q$en-lexicon-wraith-hint-2$q$, $q$en-lexicon-wraith-hint-3$q$, $q$en-lexicon-wraith-hint-4$q$, $q$en-changelog-golem-hint-1$q$, $q$en-changelog-golem-hint-2$q$, $q$en-changelog-golem-hint-3$q$, $q$en-changelog-golem-hint-4$q$, $q$en-inbox-serpent-hint-1$q$, $q$en-inbox-serpent-hint-2$q$, $q$en-inbox-serpent-hint-3$q$, $q$en-inbox-serpent-hint-4$q$, $q$en-boardroom-mask-hint-1$q$, $q$en-boardroom-mask-hint-2$q$, $q$en-boardroom-mask-hint-3$q$, $q$en-boardroom-mask-hint-4$q$, $q$en-syntax-automaton-hint-1$q$, $q$en-syntax-automaton-hint-2$q$, $q$en-syntax-automaton-hint-3$q$, $q$en-syntax-automaton-hint-4$q$, $q$en-behavioral-witch-hint-1$q$, $q$en-behavioral-witch-hint-2$q$, $q$en-behavioral-witch-hint-3$q$, $q$en-behavioral-witch-hint-4$q$, $q$interview-boss-hint-1$q$, $q$interview-boss-hint-2$q$, $q$interview-boss-hint-3$q$, $q$interview-boss-hint-4$q$, $q$the-empty-profile-hint-1$q$, $q$the-empty-profile-hint-2$q$, $q$the-empty-profile-hint-3$q$, $q$the-empty-profile-hint-4$q$, $q$the-ats-sentinel-hint-1$q$, $q$the-ats-sentinel-hint-2$q$, $q$the-ats-sentinel-hint-3$q$, $q$the-ats-sentinel-hint-4$q$, $q$the-silent-network-hint-1$q$, $q$the-silent-network-hint-2$q$, $q$the-silent-network-hint-3$q$, $q$the-silent-network-hint-4$q$, $q$the-whiteboard-wraith-hint-1$q$, $q$the-whiteboard-wraith-hint-2$q$, $q$the-whiteboard-wraith-hint-3$q$, $q$the-whiteboard-wraith-hint-4$q$, $q$the-mirror-witch-hint-1$q$, $q$the-mirror-witch-hint-2$q$, $q$the-mirror-witch-hint-3$q$, $q$the-mirror-witch-hint-4$q$, $q$career-final-boss-hint-1$q$, $q$career-final-boss-hint-2$q$, $q$career-final-boss-hint-3$q$, $q$career-final-boss-hint-4$q$]::text[]);
insert into public.boss_hint_slots (id, boss_id, level, title, cost, archived_at) values
  ($q$the-archivist-hint-1$q$, $q$the-archivist$q$, 1, $q$Uma tabela por pergunta$q$, 10, null),
  ($q$the-archivist-hint-2$q$, $q$the-archivist$q$, 2, $q$A chave junto da resposta$q$, 20, null),
  ($q$the-archivist-hint-3$q$, $q$the-archivist$q$, 3, $q$Cálculo no SELECT$q$, 30, null),
  ($q$the-archivist-hint-4$q$, $q$the-archivist$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$valdris-hint-1$q$, $q$valdris$q$, 1, $q$Só a coluna pedida$q$, 10, null),
  ($q$valdris-hint-2$q$, $q$valdris$q$, 2, $q$O vazio não é igual a nada$q$, 20, null),
  ($q$valdris-hint-3$q$, $q$valdris$q$, 3, $q$Intervalos e padrões$q$, 30, null),
  ($q$valdris-hint-4$q$, $q$valdris$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$the-order-knight-hint-1$q$, $q$the-order-knight$q$, 1, $q$Primeiro ordene, depois corte$q$, 10, null),
  ($q$the-order-knight-hint-2$q$, $q$the-order-knight$q$, 2, $q$Maior ou menor?$q$, 20, null),
  ($q$the-order-knight-hint-3$q$, $q$the-order-knight$q$, 3, $q$Filtrar antes de ordenar$q$, 30, null),
  ($q$the-order-knight-hint-4$q$, $q$the-order-knight$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$sql-text-boss-hint-1$q$, $q$sql-text-boss$q$, 1, $q$De dentro para fora$q$, 10, null),
  ($q$sql-text-boss-hint-2$q$, $q$sql-text-boss$q$, 2, $q$Posição 1$q$, 20, null),
  ($q$sql-text-boss-hint-3$q$, $q$sql-text-boss$q$, 3, $q$Data não é texto$q$, 30, null),
  ($q$sql-text-boss-hint-4$q$, $q$sql-text-boss$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$the-merchant-hint-1$q$, $q$the-merchant$q$, 1, $q$Pense no formato do relatório$q$, 10, null),
  ($q$the-merchant-hint-2$q$, $q$the-merchant$q$, 2, $q$Ferramentas de resumo$q$, 20, null),
  ($q$the-merchant-hint-3$q$, $q$the-merchant$q$, 3, $q$Somar só uma parte$q$, 30, null),
  ($q$the-merchant-hint-4$q$, $q$the-merchant$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$the-gatekeeper-hint-1$q$, $q$the-gatekeeper$q$, 1, $q$Encontre a ponte$q$, 10, null),
  ($q$the-gatekeeper-hint-2$q$, $q$the-gatekeeper$q$, 2, $q$Ninguém fica de fora$q$, 20, null),
  ($q$the-gatekeeper-hint-3$q$, $q$the-gatekeeper$q$, 3, $q$Cuidado com a multiplicação$q$, 30, null),
  ($q$the-gatekeeper-hint-4$q$, $q$the-gatekeeper$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$sql-multi-join-boss-hint-1$q$, $q$sql-multi-join-boss$q$, 1, $q$Dois papéis, uma tabela$q$, 10, null),
  ($q$sql-multi-join-boss-hint-2$q$, $q$sql-multi-join-boss$q$, 2, $q$O lugar do filtro$q$, 20, null),
  ($q$sql-multi-join-boss-hint-3$q$, $q$sql-multi-join-boss$q$, 3, $q$Ausência em várias tabelas$q$, 30, null),
  ($q$sql-multi-join-boss-hint-4$q$, $q$sql-multi-join-boss$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$the-alchemist-hint-1$q$, $q$the-alchemist$q$, 1, $q$Zero também é resposta$q$, 10, null),
  ($q$the-alchemist-hint-2$q$, $q$the-alchemist$q$, 2, $q$Trocar o vazio$q$, 20, null),
  ($q$the-alchemist-hint-3$q$, $q$the-alchemist$q$, 3, $q$Contar com condição$q$, 30, null),
  ($q$the-alchemist-hint-4$q$, $q$the-alchemist$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$sql-conditional-agg-boss-hint-1$q$, $q$sql-conditional-agg-boss$q$, 1, $q$Um recorte por coluna$q$, 10, null),
  ($q$sql-conditional-agg-boss-hint-2$q$, $q$sql-conditional-agg-boss$q$, 2, $q$Denominador completo$q$, 20, null),
  ($q$sql-conditional-agg-boss-hint-3$q$, $q$sql-conditional-agg-boss$q$, 3, $q$Decimais primeiro$q$, 30, null),
  ($q$sql-conditional-agg-boss-hint-4$q$, $q$sql-conditional-agg-boss$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$the-chronos-hint-1$q$, $q$the-chronos$q$, 1, $q$Texto ou data?$q$, 10, null),
  ($q$the-chronos-hint-2$q$, $q$the-chronos$q$, 2, $q$Datas também se agregam$q$, 20, null),
  ($q$the-chronos-hint-3$q$, $q$the-chronos$q$, 3, $q$Que dia da semana é?$q$, 30, null),
  ($q$the-chronos-hint-4$q$, $q$the-chronos$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$the-hydra-hint-1$q$, $q$the-hydra$q$, 1, $q$Pergunta dentro da pergunta$q$, 10, null),
  ($q$the-hydra-hint-2$q$, $q$the-hydra$q$, 2, $q$Existir ou não existir$q$, 20, null),
  ($q$the-hydra-hint-3$q$, $q$the-hydra$q$, 3, $q$A média de cada um$q$, 30, null),
  ($q$the-hydra-hint-4$q$, $q$the-hydra$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$sql-exists-boss-hint-1$q$, $q$sql-exists-boss$q$, 1, $q$Presença, não contagem$q$, 10, null),
  ($q$sql-exists-boss-hint-2$q$, $q$sql-exists-boss$q$, 2, $q$Zero também é resposta$q$, 20, null),
  ($q$sql-exists-boss-hint-3$q$, $q$sql-exists-boss$q$, 3, $q$Todas as regiões$q$, 30, null),
  ($q$sql-exists-boss-hint-4$q$, $q$sql-exists-boss$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$sql-sets-boss-hint-1$q$, $q$sql-sets-boss$q$, 1, $q$Uma língua só$q$, 10, null),
  ($q$sql-sets-boss-hint-2$q$, $q$sql-sets-boss$q$, 2, $q$Empilhar ou deduplicar$q$, 20, null),
  ($q$sql-sets-boss-hint-3$q$, $q$sql-sets-boss$q$, 3, $q$Órfãos contam na contagem mensal$q$, 30, null),
  ($q$sql-sets-boss-hint-4$q$, $q$sql-sets-boss$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$the-cartographer-hint-1$q$, $q$the-cartographer$q$, 1, $q$Nomeie as etapas$q$, 10, null),
  ($q$the-cartographer-hint-2$q$, $q$the-cartographer$q$, 2, $q$Média de somas$q$, 20, null),
  ($q$the-cartographer-hint-3$q$, $q$the-cartographer$q$, 3, $q$Primeira vez$q$, 30, null),
  ($q$the-cartographer-hint-4$q$, $q$the-cartographer$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$sql-validation-boss-hint-1$q$, $q$sql-validation-boss$q$, 1, $q$Linhas, não só totais$q$, 10, null),
  ($q$sql-validation-boss-hint-2$q$, $q$sql-validation-boss$q$, 2, $q$Empilhe, depois agregue$q$, 20, null),
  ($q$sql-validation-boss-hint-3$q$, $q$sql-validation-boss$q$, 3, $q$Os dois sentidos$q$, 30, null),
  ($q$sql-validation-boss-hint-4$q$, $q$sql-validation-boss$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$the-oracle-hint-1$q$, $q$the-oracle$q$, 1, $q$Olhe para trás$q$, 10, null),
  ($q$the-oracle-hint-2$q$, $q$the-oracle$q$, 2, $q$Uma janela sobre os dados$q$, 20, null),
  ($q$the-oracle-hint-3$q$, $q$the-oracle$q$, 3, $q$O nome do feitiço$q$, 30, null),
  ($q$the-oracle-hint-4$q$, $q$the-oracle$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$sql-window-frames-boss-hint-1$q$, $q$sql-window-frames-boss$q$, 1, $q$Uma moldura por pergunta$q$, 10, null),
  ($q$sql-window-frames-boss-hint-2$q$, $q$sql-window-frames-boss$q$, 2, $q$O calendário manda$q$, 20, null),
  ($q$sql-window-frames-boss-hint-3$q$, $q$sql-window-frames-boss$q$, 3, $q$Distintos sem DISTINCT$q$, 30, null),
  ($q$sql-window-frames-boss-hint-4$q$, $q$sql-window-frames-boss$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$sql-cohorts-boss-hint-1$q$, $q$sql-cohorts-boss$q$, 1, $q$Tudo nasce da primeira compra$q$, 10, null),
  ($q$sql-cohorts-boss-hint-2$q$, $q$sql-cohorts-boss$q$, 2, $q$Idade em meses de calendário$q$, 20, null),
  ($q$sql-cohorts-boss-hint-3$q$, $q$sql-cohorts-boss$q$, 3, $q$Uma vez por mês$q$, 30, null),
  ($q$sql-cohorts-boss-hint-4$q$, $q$sql-cohorts-boss$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$sql-dirty-data-boss-hint-1$q$, $q$sql-dirty-data-boss$q$, 1, $q$Uma CTE por regra$q$, 10, null),
  ($q$sql-dirty-data-boss-hint-2$q$, $q$sql-dirty-data-boss$q$, 2, $q$O NULL não é uma identidade$q$, 20, null),
  ($q$sql-dirty-data-boss-hint-3$q$, $q$sql-dirty-data-boss$q$, 3, $q$Texto antes de número$q$, 30, null),
  ($q$sql-dirty-data-boss-hint-4$q$, $q$sql-dirty-data-boss$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$sql-investigation-boss-hint-1$q$, $q$sql-investigation-boss$q$, 1, $q$Cada lado, sua definição$q$, 10, null),
  ($q$sql-investigation-boss-hint-2$q$, $q$sql-investigation-boss$q$, 2, $q$Uma linha por chave$q$, 20, null),
  ($q$sql-investigation-boss-hint-3$q$, $q$sql-investigation-boss$q$, 3, $q$Ausência com NOT EXISTS$q$, 30, null),
  ($q$sql-investigation-boss-hint-4$q$, $q$sql-investigation-boss$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$the-counselor-hint-1$q$, $q$the-counselor$q$, 1, $q$Defina o indicador antes$q$, 10, null),
  ($q$the-counselor-hint-2$q$, $q$the-counselor$q$, 2, $q$Preserve todas as vendas$q$, 20, null),
  ($q$the-counselor-hint-3$q$, $q$the-counselor$q$, 3, $q$Dois períodos, uma linha$q$, 30, null),
  ($q$the-counselor-hint-4$q$, $q$the-counselor$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$the-sovereign-hint-1$q$, $q$the-sovereign$q$, 1, $q$Granularidade primeiro$q$, 10, null),
  ($q$the-sovereign-hint-2$q$, $q$the-sovereign$q$, 2, $q$Janelas sobre agregados$q$, 20, null),
  ($q$the-sovereign-hint-3$q$, $q$the-sovereign$q$, 3, $q$O acumulado anterior$q$, 30, null),
  ($q$the-sovereign-hint-4$q$, $q$the-sovereign$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$serpent-of-indentation-hint-1$q$, $q$serpent-of-indentation$q$, 1, $q$A chave sempre junto$q$, 10, null),
  ($q$serpent-of-indentation-hint-2$q$, $q$serpent-of-indentation$q$, 2, $q$Funções aplicadas$q$, 20, null),
  ($q$serpent-of-indentation-hint-3$q$, $q$serpent-of-indentation$q$, 3, $q$Strings em série$q$, 30, null),
  ($q$serpent-of-indentation-hint-4$q$, $q$serpent-of-indentation$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$py-loops-boss-hint-1$q$, $q$py-loops-boss$q$, 1, $q$Percorra junto$q$, 10, null),
  ($q$py-loops-boss-hint-2$q$, $q$py-loops-boss$q$, 2, $q$Saber parar$q$, 20, null),
  ($q$py-loops-boss-hint-3$q$, $q$py-loops-boss$q$, 3, $q$Conjuntos ajudam$q$, 30, null),
  ($q$py-loops-boss-hint-4$q$, $q$py-loops-boss$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$py-functions-boss-hint-1$q$, $q$py-functions-boss$q$, 1, $q$Uma receita, várias encomendas$q$, 10, null),
  ($q$py-functions-boss-hint-2$q$, $q$py-functions-boss$q$, 2, $q$Traduza antes de somar$q$, 20, null),
  ($q$py-functions-boss-hint-3$q$, $q$py-functions-boss$q$, 3, $q$Padrões que valem$q$, 30, null),
  ($q$py-functions-boss-hint-4$q$, $q$py-functions-boss$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$column-golem-hint-1$q$, $q$column-golem$q$, 1, $q$Dois colchetes$q$, 10, null),
  ($q$column-golem-hint-2$q$, $q$column-golem$q$, 2, $q$Contas entre colunas$q$, 20, null),
  ($q$column-golem-hint-3$q$, $q$column-golem$q$, 3, $q$Tamanho$q$, 30, null),
  ($q$column-golem-hint-4$q$, $q$column-golem$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$sieve-witch-hint-1$q$, $q$sieve-witch$q$, 1, $q$Uma coluna só$q$, 10, null),
  ($q$sieve-witch-hint-2$q$, $q$sieve-witch$q$, 2, $q$Parênteses salvam vidas$q$, 20, null),
  ($q$sieve-witch-hint-3$q$, $q$sieve-witch$q$, 3, $q$Ferramentas da peneira$q$, 30, null),
  ($q$sieve-witch-hint-4$q$, $q$sieve-witch$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$knight-of-order-hint-1$q$, $q$knight-of-order$q$, 1, $q$Ordenar e cortar$q$, 10, null),
  ($q$knight-of-order-hint-2$q$, $q$knight-of-order$q$, 2, $q$Mais antigo = menor data$q$, 20, null),
  ($q$knight-of-order-hint-3$q$, $q$knight-of-order$q$, 3, $q$Posição sem ordenar a tabela$q$, 30, null),
  ($q$knight-of-order-hint-4$q$, $q$knight-of-order$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$aggregator-automaton-hint-1$q$, $q$aggregator-automaton$q$, 1, $q$Uma linha por grupo$q$, 10, null),
  ($q$aggregator-automaton-hint-2$q$, $q$aggregator-automaton$q$, 2, $q$Várias métricas de uma vez$q$, 20, null),
  ($q$aggregator-automaton-hint-3$q$, $q$aggregator-automaton$q$, 3, $q$Índice ou coluna?$q$, 30, null),
  ($q$aggregator-automaton-hint-4$q$, $q$aggregator-automaton$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$swamp-wraith-hint-1$q$, $q$swamp-wraith$q$, 1, $q$A ordem da limpeza$q$, 10, null),
  ($q$swamp-wraith-hint-2$q$, $q$swamp-wraith$q$, 2, $q$Quilos que são texto$q$, 20, null),
  ($q$swamp-wraith-hint-3$q$, $q$swamp-wraith$q$, 3, $q$Contar inválidos$q$, 30, null),
  ($q$swamp-wraith-hint-4$q$, $q$swamp-wraith$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$two-faced-mask-hint-1$q$, $q$two-faced-mask$q$, 1, $q$Qual chave?$q$, 10, null),
  ($q$two-faced-mask-hint-2$q$, $q$two-faced-mask$q$, 2, $q$Quem ficou de fora$q$, 20, null),
  ($q$two-faced-mask-hint-3$q$, $q$two-faced-mask$q$, 3, $q$Empilhar não é juntar$q$, 30, null),
  ($q$two-faced-mask-hint-4$q$, $q$two-faced-mask$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$sap-serpent-hint-1$q$, $q$sap-serpent$q$, 1, $q$As datas já são datas$q$, 10, null),
  ($q$sap-serpent-hint-2$q$, $q$sap-serpent$q$, 2, $q$Subtrair datas$q$, 20, null),
  ($q$sap-serpent-hint-3$q$, $q$sap-serpent$q$, 3, $q$Fim de semana$q$, 30, null),
  ($q$sap-serpent-hint-4$q$, $q$sap-serpent$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$py-io-boss-hint-1$q$, $q$py-io-boss$q$, 1, $q$Leia uma vez, use cinco$q$, 10, null),
  ($q$py-io-boss-hint-2$q$, $q$py-io-boss$q$, 2, $q$Nulos e chaves$q$, 20, null),
  ($q$py-io-boss-hint-3$q$, $q$py-io-boss$q$, 3, $q$Texto de saída e JSON$q$, 30, null),
  ($q$py-io-boss-hint-4$q$, $q$py-io-boss$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$py-exceptions-boss-hint-1$q$, $q$py-exceptions-boss$q$, 1, $q$Um try por item$q$, 10, null),
  ($q$py-exceptions-boss-hint-2$q$, $q$py-exceptions-boss$q$, 2, $q$Que exceção é essa?$q$, 20, null),
  ($q$py-exceptions-boss-hint-3$q$, $q$py-exceptions-boss$q$, 3, $q$Ausente não é zero$q$, 30, null),
  ($q$py-exceptions-boss-hint-4$q$, $q$py-exceptions-boss$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$py-apply-boss-hint-1$q$, $q$py-apply-boss$q$, 1, $q$Consulta por chave$q$, 10, null),
  ($q$py-apply-boss-hint-2$q$, $q$py-apply-boss$q$, 2, $q$Faixas em ordem$q$, 20, null),
  ($q$py-apply-boss-hint-3$q$, $q$py-apply-boss$q$, 3, $q$Texto sem apply$q$, 30, null),
  ($q$py-apply-boss-hint-4$q$, $q$py-apply-boss$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$loom-golem-hint-1$q$, $q$loom-golem$q$, 1, $q$Largo ou comprido?$q$, 10, null),
  ($q$loom-golem-hint-2$q$, $q$loom-golem$q$, 2, $q$Nenhum buraco$q$, 20, null),
  ($q$loom-golem-hint-3$q$, $q$loom-golem$q$, 3, $q$Contagem cruzada$q$, 30, null),
  ($q$loom-golem-hint-4$q$, $q$loom-golem$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$py-eda-boss-hint-1$q$, $q$py-eda-boss$q$, 1, $q$Régua antes da lista$q$, 10, null),
  ($q$py-eda-boss-hint-2$q$, $q$py-eda-boss$q$, 2, $q$Nulos e correlação por grupo$q$, 20, null),
  ($q$py-eda-boss-hint-3$q$, $q$py-eda-boss$q$, 3, $q$Concentração$q$, 30, null),
  ($q$py-eda-boss-hint-4$q$, $q$py-eda-boss$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$py-debug-boss-hint-1$q$, $q$py-debug-boss$q$, 1, $q$Reproduza e confira$q$, 10, null),
  ($q$py-debug-boss-hint-2$q$, $q$py-debug-boss$q$, 2, $q$Causas conhecidas$q$, 20, null),
  ($q$py-debug-boss-hint-3$q$, $q$py-debug-boss$q$, 3, $q$Reconcilie$q$, 30, null),
  ($q$py-debug-boss-hint-4$q$, $q$py-debug-boss$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$py-dirty-boss-hint-1$q$, $q$py-dirty-boss$q$, 1, $q$Limpe uma vez, use cinco$q$, 10, null),
  ($q$py-dirty-boss-hint-2$q$, $q$py-dirty-boss$q$, 2, $q$Defeito é uma máscara$q$, 20, null),
  ($q$py-dirty-boss-hint-3$q$, $q$py-dirty-boss$q$, 3, $q$Nada pode sumir$q$, 30, null),
  ($q$py-dirty-boss-hint-4$q$, $q$py-dirty-boss$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$py-pipeline-boss-hint-1$q$, $q$py-pipeline-boss$q$, 1, $q$Limpeza primeiro$q$, 10, null),
  ($q$py-pipeline-boss-hint-2$q$, $q$py-pipeline-boss$q$, 2, $q$Padronize antes de agrupar$q$, 20, null),
  ($q$py-pipeline-boss-hint-3$q$, $q$py-pipeline-boss$q$, 3, $q$Reconciliação e variação$q$, 30, null),
  ($q$py-pipeline-boss-hint-4$q$, $q$py-pipeline-boss$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$python-final-boss-hint-1$q$, $q$python-final-boss$q$, 1, $q$Desenhe a tabela final$q$, 10, null),
  ($q$python-final-boss-hint-2$q$, $q$python-final-boss$q$, 2, $q$O maior de cada grupo$q$, 20, null),
  ($q$python-final-boss-hint-3$q$, $q$python-final-boss$q$, 3, $q$Dois trimestres lado a lado$q$, 30, null),
  ($q$python-final-boss-hint-4$q$, $q$python-final-boss$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$pbi-the-architect-hint-1$q$, $q$pbi-the-architect$q$, 1, $q$Quem descreve, quem mede$q$, 10, null),
  ($q$pbi-the-architect-hint-2$q$, $q$pbi-the-architect$q$, 2, $q$Siga as chaves$q$, 20, null),
  ($q$pbi-the-architect-hint-3$q$, $q$pbi-the-architect$q$, 3, $q$Some por grupo$q$, 30, null),
  ($q$pbi-the-architect-hint-4$q$, $q$pbi-the-architect$q$, 4, $q$Quase lá$q$, 60, null),
  ($q$pbi-the-alchemist-hint-1$q$, $q$pbi-the-alchemist$q$, 1, $q$Linhas que somem$q$, 10, null),
  ($q$pbi-the-alchemist-hint-2$q$, $q$pbi-the-alchemist$q$, 2, $q$Junções e nulls$q$, 20, null),
  ($q$pbi-the-alchemist-hint-3$q$, $q$pbi-the-alchemist$q$, 3, $q$Monte a tabela longa$q$, 30, null),
  ($q$pbi-the-alchemist-hint-4$q$, $q$pbi-the-alchemist$q$, 4, $q$Quase lá$q$, 60, null),
  ($q$pbi-the-abacus-hint-1$q$, $q$pbi-the-abacus$q$, 1, $q$Linha a linha$q$, 10, null),
  ($q$pbi-the-abacus-hint-2$q$, $q$pbi-the-abacus$q$, 2, $q$Contando gente$q$, 20, null),
  ($q$pbi-the-abacus-hint-3$q$, $q$pbi-the-abacus$q$, 3, $q$Desconto$q$, 30, null),
  ($q$pbi-the-abacus-hint-4$q$, $q$pbi-the-abacus$q$, 4, $q$Quase lá$q$, 60, null),
  ($q$pbi-relationships-boss-hint-1$q$, $q$pbi-relationships-boss$q$, 1, $q$Qual viaduto está aberto$q$, 10, null),
  ($q$pbi-relationships-boss-hint-2$q$, $q$pbi-relationships-boss$q$, 2, $q$Lojas sem cadastro$q$, 20, null),
  ($q$pbi-relationships-boss-hint-3$q$, $q$pbi-relationships-boss$q$, 3, $q$Monte os baldes$q$, 30, null),
  ($q$pbi-relationships-boss-hint-4$q$, $q$pbi-relationships-boss$q$, 4, $q$Quase lá$q$, 60, null),
  ($q$pbi-the-warden-hint-1$q$, $q$pbi-the-warden$q$, 1, $q$Dois tipos de filtro$q$, 10, null),
  ($q$pbi-the-warden-hint-2$q$, $q$pbi-the-warden$q$, 2, $q$O que cada ALL apaga$q$, 20, null),
  ($q$pbi-the-warden-hint-3$q$, $q$pbi-the-warden$q$, 3, $q$Totais de referência$q$, 30, null),
  ($q$pbi-the-warden-hint-4$q$, $q$pbi-the-warden$q$, 4, $q$Quase lá$q$, 60, null),
  ($q$pbi-context-boss-hint-1$q$, $q$pbi-context-boss$q$, 1, $q$Linha que vira filtro$q$, 10, null),
  ($q$pbi-context-boss-hint-2$q$, $q$pbi-context-boss$q$, 2, $q$Constantes$q$, 20, null),
  ($q$pbi-context-boss-hint-3$q$, $q$pbi-context-boss$q$, 3, $q$O total recalcula$q$, 30, null),
  ($q$pbi-context-boss-hint-4$q$, $q$pbi-context-boss$q$, 4, $q$Quase lá$q$, 60, null),
  ($q$pbi-the-chronomancer-hint-1$q$, $q$pbi-the-chronomancer$q$, 1, $q$Acumular é somar até aqui$q$, 10, null),
  ($q$pbi-the-chronomancer-hint-2$q$, $q$pbi-the-chronomancer$q$, 2, $q$Crescimento$q$, 20, null),
  ($q$pbi-the-chronomancer-hint-3$q$, $q$pbi-the-chronomancer$q$, 3, $q$Ano fiscal$q$, 30, null),
  ($q$pbi-the-chronomancer-hint-4$q$, $q$pbi-the-chronomancer$q$, 4, $q$Quase lá$q$, 60, null),
  ($q$pbi-pq-advanced-boss-hint-1$q$, $q$pbi-pq-advanced-boss$q$, 1, $q$Compare letra por letra$q$, 10, null),
  ($q$pbi-pq-advanced-boss-hint-2$q$, $q$pbi-pq-advanced-boss$q$, 2, $q$Chave repetida$q$, 20, null),
  ($q$pbi-pq-advanced-boss-hint-3$q$, $q$pbi-pq-advanced-boss$q$, 3, $q$Conte por pedido$q$, 30, null),
  ($q$pbi-pq-advanced-boss-hint-4$q$, $q$pbi-pq-advanced-boss$q$, 4, $q$Quase lá$q$, 60, null),
  ($q$pbi-the-mirage-hint-1$q$, $q$pbi-the-mirage$q$, 1, $q$Comparar é alinhar$q$, 10, null),
  ($q$pbi-the-mirage-hint-2$q$, $q$pbi-the-mirage$q$, 2, $q$Some antes de dividir$q$, 20, null),
  ($q$pbi-the-mirage-hint-3$q$, $q$pbi-the-mirage$q$, 3, $q$O total esconde$q$, 30, null),
  ($q$pbi-the-mirage-hint-4$q$, $q$pbi-the-mirage$q$, 4, $q$Quase lá$q$, 60, null)
on conflict (id) do update set boss_id = excluded.boss_id, level = excluded.level, title = excluded.title, cost = excluded.cost, archived_at = excluded.archived_at;

insert into public.boss_hint_slots (id, boss_id, level, title, cost, archived_at) values
  ($q$pbi-unexpected-boss-hint-1$q$, $q$pbi-unexpected-boss$q$, 1, $q$Conte os espelhos$q$, 10, null),
  ($q$pbi-unexpected-boss-hint-2$q$, $q$pbi-unexpected-boss$q$, 2, $q$Reescreva a fato$q$, 20, null),
  ($q$pbi-unexpected-boss-hint-3$q$, $q$pbi-unexpected-boss$q$, 3, $q$Contagem distinta não engana$q$, 30, null),
  ($q$pbi-unexpected-boss-hint-4$q$, $q$pbi-unexpected-boss$q$, 4, $q$Quase lá$q$, 60, null),
  ($q$pbi-requirements-boss-hint-1$q$, $q$pbi-requirements-boss$q$, 1, $q$Defina antes de medir$q$, 10, null),
  ($q$pbi-requirements-boss-hint-2$q$, $q$pbi-requirements-boss$q$, 2, $q$A base é uma média$q$, 20, null),
  ($q$pbi-requirements-boss-hint-3$q$, $q$pbi-requirements-boss$q$, 3, $q$Taxas e bases$q$, 30, null),
  ($q$pbi-requirements-boss-hint-4$q$, $q$pbi-requirements-boss$q$, 4, $q$Quase lá$q$, 60, null),
  ($q$pbi-the-herald-hint-1$q$, $q$pbi-the-herald$q$, 1, $q$Quem vê o quê$q$, 10, null),
  ($q$pbi-the-herald-hint-2$q$, $q$pbi-the-herald$q$, 2, $q$RLS vem antes de tudo$q$, 20, null),
  ($q$pbi-the-herald-hint-3$q$, $q$pbi-the-herald$q$, 3, $q$Visualizador x funções$q$, 30, null),
  ($q$pbi-the-herald-hint-4$q$, $q$pbi-the-herald$q$, 4, $q$Quase lá$q$, 60, null),
  ($q$powerbi-final-boss-hint-1$q$, $q$powerbi-final-boss$q$, 1, $q$Siga cada filtro$q$, 10, null),
  ($q$powerbi-final-boss-hint-2$q$, $q$powerbi-final-boss$q$, 2, $q$O fantasma no total$q$, 20, null),
  ($q$powerbi-final-boss-hint-3$q$, $q$powerbi-final-boss$q$, 3, $q$Organize os números$q$, 30, null),
  ($q$powerbi-final-boss-hint-4$q$, $q$powerbi-final-boss$q$, 4, $q$Quase lá$q$, 60, null),
  ($q$proj-scope-wraith-hint-1$q$, $q$proj-scope-wraith$q$, 1, $q$Qual decisão está em jogo?$q$, 10, null),
  ($q$proj-scope-wraith-hint-2$q$, $q$proj-scope-wraith$q$, 2, $q$Métrica alinhada à decisão$q$, 20, null),
  ($q$proj-scope-wraith-hint-3$q$, $q$proj-scope-wraith$q$, 3, $q$Faça as contas$q$, 30, null),
  ($q$proj-scope-wraith-hint-4$q$, $q$proj-scope-wraith$q$, 4, $q$Quase lá$q$, 60, null),
  ($q$proj-corrupted-ledger-hint-1$q$, $q$proj-corrupted-ledger$q$, 1, $q$Dimensões de qualidade$q$, 10, null),
  ($q$proj-corrupted-ledger-hint-2$q$, $q$proj-corrupted-ledger$q$, 2, $q$Linha por linha$q$, 20, null),
  ($q$proj-corrupted-ledger-hint-3$q$, $q$proj-corrupted-ledger$q$, 3, $q$Contas da completude$q$, 30, null),
  ($q$proj-corrupted-ledger-hint-4$q$, $q$proj-corrupted-ledger$q$, 4, $q$Quase lá$q$, 60, null),
  ($q$proj-insight-automaton-hint-1$q$, $q$proj-insight-automaton$q$, 1, $q$Uma linha por resposta$q$, 10, null),
  ($q$proj-insight-automaton-hint-2$q$, $q$proj-insight-automaton$q$, 2, $q$Não perca vendas$q$, 20, null),
  ($q$proj-insight-automaton-hint-3$q$, $q$proj-insight-automaton$q$, 3, $q$Ferramentas$q$, 30, null),
  ($q$proj-insight-automaton-hint-4$q$, $q$proj-insight-automaton$q$, 4, $q$Solução parcial$q$, 60, null),
  ($q$proj-vanity-mask-hint-1$q$, $q$proj-vanity-mask$q$, 1, $q$Comece pela pergunta$q$, 10, null),
  ($q$proj-vanity-mask-hint-2$q$, $q$proj-vanity-mask$q$, 2, $q$Totais primeiro$q$, 20, null),
  ($q$proj-vanity-mask-hint-3$q$, $q$proj-vanity-mask$q$, 3, $q$Menos é mais$q$, 30, null),
  ($q$proj-vanity-mask-hint-4$q$, $q$proj-vanity-mask$q$, 4, $q$Quase lá$q$, 60, null),
  ($q$portfolio-boss-hint-1$q$, $q$portfolio-boss$q$, 1, $q$Prioridades$q$, 10, null),
  ($q$portfolio-boss-hint-2$q$, $q$portfolio-boss$q$, 2, $q$Git lembra de tudo$q$, 20, null),
  ($q$portfolio-boss-hint-3$q$, $q$portfolio-boss$q$, 3, $q$Leitura de 30 segundos$q$, 30, null),
  ($q$portfolio-boss-hint-4$q$, $q$portfolio-boss$q$, 4, $q$Quase lá$q$, 60, null),
  ($q$project-final-boss-hint-1$q$, $q$project-final-boss$q$, 1, $q$O ciclo completo$q$, 10, null),
  ($q$project-final-boss-hint-2$q$, $q$project-final-boss$q$, 2, $q$Totais antes de taxas$q$, 20, null),
  ($q$project-final-boss-hint-3$q$, $q$project-final-boss$q$, 3, $q$Dinheiro em jogo$q$, 30, null),
  ($q$project-final-boss-hint-4$q$, $q$project-final-boss$q$, 4, $q$Quase lá$q$, 60, null),
  ($q$en-lexicon-wraith-hint-1$q$, $q$en-lexicon-wraith$q$, 1, $q$Leia duas vezes$q$, 10, null),
  ($q$en-lexicon-wraith-hint-2$q$, $q$en-lexicon-wraith$q$, 2, $q$Os traidores$q$, 20, null),
  ($q$en-lexicon-wraith-hint-3$q$, $q$en-lexicon-wraith$q$, 3, $q$Upstream$q$, 30, null),
  ($q$en-lexicon-wraith-hint-4$q$, $q$en-lexicon-wraith$q$, 4, $q$Quase lá$q$, 60, null),
  ($q$en-changelog-golem-hint-1$q$, $q$en-changelog-golem$q$, 1, $q$Seções$q$, 10, null),
  ($q$en-changelog-golem-hint-2$q$, $q$en-changelog-golem$q$, 2, $q$Compare com o caso$q$, 20, null),
  ($q$en-changelog-golem-hint-3$q$, $q$en-changelog-golem$q$, 3, $q$Deprecated não é removed$q$, 30, null),
  ($q$en-changelog-golem-hint-4$q$, $q$en-changelog-golem$q$, 4, $q$Quase lá$q$, 60, null),
  ($q$en-inbox-serpent-hint-1$q$, $q$en-inbox-serpent$q$, 1, $q$Os números$q$, 10, null),
  ($q$en-inbox-serpent-hint-2$q$, $q$en-inbox-serpent$q$, 2, $q$Prazo x evento$q$, 20, null),
  ($q$en-inbox-serpent-hint-3$q$, $q$en-inbox-serpent$q$, 3, $q$Tom$q$, 30, null),
  ($q$en-inbox-serpent-hint-4$q$, $q$en-inbox-serpent$q$, 4, $q$Quase lá$q$, 60, null),
  ($q$en-boardroom-mask-hint-1$q$, $q$en-boardroom-mask$q$, 1, $q$Olhe a linha inteira$q$, 10, null),
  ($q$en-boardroom-mask-hint-2$q$, $q$en-boardroom-mask$q$, 2, $q$Peak$q$, 20, null),
  ($q$en-boardroom-mask-hint-3$q$, $q$en-boardroom-mask$q$, 3, $q$Percent x points$q$, 30, null),
  ($q$en-boardroom-mask-hint-4$q$, $q$en-boardroom-mask$q$, 4, $q$Quase lá$q$, 60, null),
  ($q$en-syntax-automaton-hint-1$q$, $q$en-syntax-automaton$q$, 1, $q$Marcadores$q$, 10, null),
  ($q$en-syntax-automaton-hint-2$q$, $q$en-syntax-automaton$q$, 2, $q$Tempo fechado$q$, 20, null),
  ($q$en-syntax-automaton-hint-3$q$, $q$en-syntax-automaton$q$, 3, $q$Passiva e condicional$q$, 30, null),
  ($q$en-syntax-automaton-hint-4$q$, $q$en-syntax-automaton$q$, 4, $q$Quase lá$q$, 60, null),
  ($q$en-behavioral-witch-hint-1$q$, $q$en-behavioral-witch$q$, 1, $q$STAR$q$, 10, null),
  ($q$en-behavioral-witch-hint-2$q$, $q$en-behavioral-witch$q$, 2, $q$Números$q$, 20, null),
  ($q$en-behavioral-witch-hint-3$q$, $q$en-behavioral-witch$q$, 3, $q$Follow-ups$q$, 30, null),
  ($q$en-behavioral-witch-hint-4$q$, $q$en-behavioral-witch$q$, 4, $q$Quase lá$q$, 60, null),
  ($q$interview-boss-hint-1$q$, $q$interview-boss$q$, 1, $q$O que o Dragão quer$q$, 10, null),
  ($q$interview-boss-hint-2$q$, $q$interview-boss$q$, 2, $q$Pitch$q$, 20, null),
  ($q$interview-boss-hint-3$q$, $q$interview-boss$q$, 3, $q$Requisito que falta$q$, 30, null),
  ($q$interview-boss-hint-4$q$, $q$interview-boss$q$, 4, $q$Quase lá$q$, 60, null),
  ($q$the-empty-profile-hint-1$q$, $q$the-empty-profile$q$, 1, $q$60 segundos$q$, 10, null),
  ($q$the-empty-profile-hint-2$q$, $q$the-empty-profile$q$, 2, $q$Qualidade antes de quantidade$q$, 20, null),
  ($q$the-empty-profile-hint-3$q$, $q$the-empty-profile$q$, 3, $q$O repositório especial$q$, 30, null),
  ($q$the-empty-profile-hint-4$q$, $q$the-empty-profile$q$, 4, $q$Quase lá$q$, 60, null),
  ($q$the-ats-sentinel-hint-1$q$, $q$the-ats-sentinel$q$, 1, $q$A Sentinela lê texto$q$, 10, null),
  ($q$the-ats-sentinel-hint-2$q$, $q$the-ats-sentinel$q$, 2, $q$Requisito por requisito$q$, 20, null),
  ($q$the-ats-sentinel-hint-3$q$, $q$the-ats-sentinel$q$, 3, $q$Verbo + o quê + resultado$q$, 30, null),
  ($q$the-ats-sentinel-hint-4$q$, $q$the-ats-sentinel$q$, 4, $q$A conta$q$, 60, null),
  ($q$the-silent-network-hint-1$q$, $q$the-silent-network$q$, 1, $q$As buscas dos recrutadores$q$, 10, null),
  ($q$the-silent-network-hint-2$q$, $q$the-silent-network$q$, 2, $q$Conversa, não pedido$q$, 20, null),
  ($q$the-silent-network-hint-3$q$, $q$the-silent-network$q$, 3, $q$A conta do plano$q$, 30, null),
  ($q$the-silent-network-hint-4$q$, $q$the-silent-network$q$, 4, $q$Quase lá$q$, 60, null),
  ($q$the-whiteboard-wraith-hint-1$q$, $q$the-whiteboard-wraith$q$, 1, $q$LEFT JOIN preserva$q$, 10, null),
  ($q$the-whiteboard-wraith-hint-2$q$, $q$the-whiteboard-wraith$q$, 2, $q$COUNT ignora nulos$q$, 20, null),
  ($q$the-whiteboard-wraith-hint-3$q$, $q$the-whiteboard-wraith$q$, 3, $q$Mediana$q$, 30, null),
  ($q$the-whiteboard-wraith-hint-4$q$, $q$the-whiteboard-wraith$q$, 4, $q$Lift$q$, 60, null),
  ($q$the-mirror-witch-hint-1$q$, $q$the-mirror-witch$q$, 1, $q$STAR$q$, 10, null),
  ($q$the-mirror-witch-hint-2$q$, $q$the-mirror-witch$q$, 2, $q$Perguntas sobre erros$q$, 20, null),
  ($q$the-mirror-witch-hint-3$q$, $q$the-mirror-witch$q$, 3, $q$Salário com dados$q$, 30, null),
  ($q$the-mirror-witch-hint-4$q$, $q$the-mirror-witch$q$, 4, $q$Quase lá$q$, 60, null),
  ($q$career-final-boss-hint-1$q$, $q$career-final-boss$q$, 1, $q$O processo inteiro$q$, 10, null),
  ($q$career-final-boss-hint-2$q$, $q$career-final-boss$q$, 2, $q$Teste técnico$q$, 20, null),
  ($q$career-final-boss-hint-3$q$, $q$career-final-boss$q$, 3, $q$CLT no ano$q$, 30, null),
  ($q$career-final-boss-hint-4$q$, $q$career-final-boss$q$, 4, $q$Quase lá$q$, 60, null)
on conflict (id) do update set boss_id = excluded.boss_id, level = excluded.level, title = excluded.title, cost = excluded.cost, archived_at = excluded.archived_at;

insert into private.boss_hints (slot_id, body) values
  ($q$the-archivist-hint-1$q$, $q$Cada item do pedido mora em uma tabela só: products, stores ou sellers. Comece descobrindo qual.$q$),
  ($q$the-archivist-hint-2$q$, $q$O Arquivista confere a resposta pela chave. Sempre traga o id pedido (product_id, store_id, seller_id) ao lado da informação.$q$),
  ($q$the-archivist-hint-3$q$, $q$Desconto de 10% é multiplicar por 0.9. Expressões no SELECT viram colunas; dê um nome com AS.$q$),
  ($q$the-archivist-hint-4$q$, $q$SELECT product_id, name, unit_price * 0.9 AS preco_feira
FROM products;

Ainda faltam as categorias únicas, as cidades das lojas e as lojas dos vendedores.$q$),
  ($q$valdris-hint-1$q$, $q$Valdris compara a lista inteira. Se você trouxer colunas extras, a lista já é outra. Selecione apenas o id pedido.$q$),
  ($q$valdris-hint-2$q$, $q$city = NULL nunca é verdadeiro. Para testar ausência de valor existe um operador próprio.$q$),
  ($q$valdris-hint-3$q$, $q$Datas podem ser filtradas com BETWEEN (inclui as pontas). Para 'começa com', LIKE com o curinga % depois da letra.$q$),
  ($q$valdris-hint-4$q$, $q$SELECT sale_id FROM sales
WHERE store_id = 3 AND total > 500;

SELECT customer_id FROM customers
WHERE city IS NULL;

Faltam os produtos, as vendas de março e os nomes.$q$),
  ($q$the-order-knight-hint-1$q$, $q$Top N é sempre: ordenar pelo critério certo e limitar a quantidade de linhas.$q$),
  ($q$the-order-knight-hint-2$q$, $q$ORDER BY é crescente por padrão. "Mais caro" e "mais recente" pedem DESC; "mais antigo" e "menor" usam a ordem padrão.$q$),
  ($q$the-order-knight-hint-3$q$, $q$No ranking de junho, o WHERE escolhe as vendas do mês e só então ORDER BY e LIMIT entram em ação.$q$),
  ($q$the-order-knight-hint-4$q$, $q$SELECT product_id FROM products
ORDER BY unit_price DESC
LIMIT 3;

Repita a ideia para vendas, vendedores, clientes e junho.$q$),
  ($q$sql-text-boss-hint-1$q$, $q$Funções aninhadas são avaliadas de dentro para fora. Primeiro recorte ou troque o texto, depois mude a caixa das letras.$q$),
  ($q$sql-text-boss-hint-2$q$, $q$No SQL, a primeira letra de um texto está na posição 1. SUBSTRING(texto FROM 1 FOR 3) e LEFT(texto, 3) pegam as três primeiras.$q$),
  ($q$sql-text-boss-hint-3$q$, $q$Para recortar uma data, converta antes: CAST(sale_date AS text) ou sale_date::text devolvem 'AAAA-MM-DD'.$q$),
  ($q$sql-text-boss-hint-4$q$, $q$SELECT store_id, UPPER(LEFT(city, 3)) AS sigla
FROM stores;

Para o código da vitrine, cole os pedaços com ||: prefixo, '-' e product_id.$q$),
  ($q$the-merchant-hint-1$q$, $q$Cada linha de sales é uma transação, mas o comerciante quer uma linha por loja. Pense em como resumir várias linhas em uma só.$q$),
  ($q$the-merchant-hint-2$q$, $q$Funções como SUM, COUNT e AVG trabalham junto com GROUP BY. Contar clientes diferentes exige um cuidado extra dentro do COUNT.$q$),
  ($q$the-merchant-hint-3$q$, $q$Para somar apenas algumas linhas sem criar outra consulta, pesquise SUM(CASE WHEN ... THEN ... END) ou a cláusula FILTER (WHERE ...).$q$),
  ($q$the-merchant-hint-4$q$, $q$SELECT store_id,
       SUM(total) AS faturamento,
       COUNT(DISTINCT customer_id) AS clientes
FROM sales
GROUP BY store_id;

Ainda faltam o ticket médio, o faturamento desde abril e o relatório por produto.$q$),
  ($q$the-gatekeeper-hint-1$q$, $q$Os dois arquivos não falam a mesma língua: o Norte guarda o id do cliente, o Sul guarda outro identificador. Procure no cadastro de clientes a coluna que faz a ponte.$q$),
  ($q$the-gatekeeper-hint-2$q$, $q$Clientes sem pedidos em uma região também precisam aparecer. Nem todo tipo de JOIN preserva as linhas da tabela da esquerda.$q$),
  ($q$the-gatekeeper-hint-3$q$, $q$Juntar as duas tabelas de pedidos na mesma consulta multiplica linhas e infla os totais. Agregue cada região separadamente (subquery ou CTE) antes de juntar.$q$),
  ($q$the-gatekeeper-hint-4$q$, $q$Pedidos órfãos:
SELECT s.order_id, s.client_code
FROM south_orders s
LEFT JOIN customers c ON c.legacy_code = s.client_code
WHERE c.customer_id IS NULL;

Agora reconstrua a visão por cliente.$q$),
  ($q$sql-multi-join-boss-hint-1$q$, $q$Para achar o colega, use sellers duas vezes com aliases diferentes e exclua o próprio vendedor na condição.$q$),
  ($q$sql-multi-join-boss-hint-2$q$, $q$Num anti-join, o período de junho vai no ON do LEFT JOIN. No WHERE fica só o teste de NULL na chave da tabela da direita.$q$),
  ($q$sql-multi-join-boss-hint-3$q$, $q$Quando a ausência atravessa mais de uma tabela (cliente, vendas, devoluções), mantenha tudo com LEFT JOIN, agrupe por cliente e exija COUNT(r.return_id) = 0.$q$),
  ($q$sql-multi-join-boss-hint-4$q$, $q$SELECT se.seller_id
FROM sellers se
LEFT JOIN sales s ON s.seller_id = se.seller_id
                 AND s.sale_date >= '2026-06-01'
                 AND s.sale_date < '2026-07-01'
WHERE s.sale_id IS NULL;

Para os clientes da casa, a junção com customers tem duas condições: a chave e c.city = st.city.$q$),
  ($q$the-alchemist-hint-1$q$, $q$Se você filtrar com WHERE antes de agrupar, grupos sem nenhuma linha somem. A Alquimista quer ver os zeros.$q$),
  ($q$the-alchemist-hint-2$q$, $q$COALESCE(coluna, valor) devolve o primeiro valor não nulo. É o jeito idiomático de preencher lacunas na saída.$q$),
  ($q$the-alchemist-hint-3$q$, $q$SUM(CASE WHEN condição THEN 1 ELSE 0 END) ou COUNT(*) FILTER (WHERE condição) contam só parte das linhas, mantendo todos os grupos.$q$),
  ($q$the-alchemist-hint-4$q$, $q$SELECT store_id,
       SUM(CASE WHEN total >= 500 THEN 1 ELSE 0 END) AS grandes
FROM sales
GROUP BY store_id;

Para o percentual: 100.0 * (contagem condicional) / COUNT(*).$q$),
  ($q$sql-conditional-agg-boss-hint-1$q$, $q$Quase tudo aqui é uma agregação com um recorte próprio. FILTER (WHERE ...) depois da função resolve sem tocar nas outras colunas.$q$),
  ($q$sql-conditional-agg-boss-hint-2$q$, $q$Para a taxa de devolução, todas as vendas precisam entrar no denominador. Use LEFT JOIN a partir de sales e COUNT(r.return_id) no numerador.$q$),
  ($q$sql-conditional-agg-boss-hint-3$q$, $q$Percentuais começam por 100.0 *, e só depois vem a divisão. A divisão entre inteiros zera tudo. ROUND(valor, 1) dá a casa decimal pedida.$q$),
  ($q$sql-conditional-agg-boss-hint-4$q$, $q$SELECT store_id,
       COUNT(*) FILTER (WHERE total >= 500) AS v
FROM sales
GROUP BY store_id;

Faltam a taxa de devolução, as Poções por nível, a fatia dos Artefatos e o ticket das vendas grandes.$q$),
  ($q$the-chronos-hint-1$q$, $q$O mês precisa sair exatamente como 'YYYY-MM'. to_char(sale_date, 'YYYY-MM') faz isso; DATE_TRUNC devolve uma data, não um texto.$q$),
  ($q$the-chronos-hint-2$q$, $q$MIN e MAX funcionam em datas. E no Postgres, data menos data já devolve o número de dias.$q$),
  ($q$the-chronos-hint-3$q$, $q$EXTRACT(DOW FROM data) devolve 0 para domingo e 6 para sábado.$q$),
  ($q$the-chronos-hint-4$q$, $q$SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento
FROM sales
GROUP BY 1;

SELECT seller_id, MIN(sale_date) AS primeira, MAX(sale_date) - MIN(sale_date) AS dias
FROM sales GROUP BY seller_id;$q$),
  ($q$the-hydra-hint-1$q$, $q$Sempre que o enunciado diz "acima da média", existe uma consulta menor que calcula essa média primeiro.$q$),
  ($q$the-hydra-hint-2$q$, $q$EXISTS (SELECT 1 ...) testa se há pelo menos uma linha relacionada. NOT EXISTS encontra quem não tem nenhuma.$q$),
  ($q$the-hydra-hint-3$q$, $q$Na cabeça 4, a subquery precisa olhar para a loja da linha de fora (correlacionada). Na cabeça 5, primeiro some por cliente, depois tire a média dessas somas.$q$),
  ($q$the-hydra-hint-4$q$, $q$SELECT product_id FROM products
WHERE unit_price > (SELECT AVG(unit_price) FROM products);

SELECT customer_id FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id);$q$),
  ($q$sql-exists-boss-hint-1$q$, $q$Quase todos os pedidos falam de "pelo menos um" ou "nenhum". Isso é EXISTS ou NOT EXISTS correlacionado, não JOIN com COUNT.$q$),
  ($q$sql-exists-boss-hint-2$q$, $q$Para as contagens por loja e por nível, parta da tabela que tem todas as chaves (stores, customers) e conte com subconsultas ou FILTER, para que grupos sem ocorrência não sumam.$q$),
  ($q$sql-exists-boss-hint-3$q$, $q$"Vendido em todas as regiões" é "não existe região onde ele não foi vendido": um NOT EXISTS percorrendo as regiões, com outro NOT EXISTS procurando a venda do produto naquela região.$q$),
  ($q$sql-exists-boss-hint-4$q$, $q$SELECT s.sale_id
FROM sales s
WHERE NOT EXISTS (
  SELECT 1 FROM sales s2
  WHERE s2.customer_id = s.customer_id
    AND s2.sale_date > s.sale_date
);

Faltam os compradores sem devolução, os vendedores por loja, os produtos de todas as regiões e as Poções por nível.$q$),
  ($q$sql-sets-boss-hint-1$q$, $q$Antes de qualquer operação, leve os dois arquivos ao mesmo formato: no Sul, troque client_code por customer_id juntando south_orders com customers pelo legacy_code.$q$),
  ($q$sql-sets-boss-hint-2$q$, $q$Para contar e somar pedidos, empilhe com UNION ALL. Para listas de clientes, UNION, INTERSECT e EXCEPT já removem repetições.$q$),
  ($q$sql-sets-boss-hint-3$q$, $q$A contagem por mês inclui os pedidos de código sem cadastro, então ela não passa pelo JOIN: empilhe as datas direto das duas tabelas.$q$),
  ($q$sql-sets-boss-hint-4$q$, $q$SELECT customer_id, MAX(order_date) AS ultimo
FROM (
  SELECT customer_id, order_date FROM north_orders
  UNION ALL
  SELECT c.customer_id, s.order_date
  FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code
) t
GROUP BY customer_id;

Faltam os clientes só do Sul, as regiões, os pedidos por mês e os meses de atividade.$q$),
  ($q$the-cartographer-hint-1$q$, $q$Escreva primeiro uma CTE que resume (por loja, por vendedor, por cliente) e só depois a consulta final que compara ou divide.$q$),
  ($q$the-cartographer-hint-2$q$, $q$A média por loja da região não é AVG(total) das vendas. Primeiro some por loja, depois tire a média dessas somas.$q$),
  ($q$the-cartographer-hint-3$q$, $q$Para a primeira compra, MIN(sale_date) por cliente em uma CTE. Depois agrupe essas datas por mês.$q$),
  ($q$the-cartographer-hint-4$q$, $q$WITH por_loja AS (
  SELECT store_id, SUM(total) AS fat FROM sales GROUP BY store_id
)
SELECT store_id, 100.0 * fat / (SELECT SUM(fat) FROM por_loja) AS pct
FROM por_loja;$q$),
  ($q$sql-validation-boss-hint-1$q$, $q$Para a primeira e a quarta conciliações, a resposta são linhas: um anti-join encontra os órfãos e EXCEPT encontra as diferenças entre conjuntos.$q$),
  ($q$sql-validation-boss-hint-2$q$, $q$Para pedidos e total por cliente, empilhe os dois arquivos com UNION ALL (o Sul com customer_id vindo do legacy_code) e só então agrupe. Juntar tudo ao cliente multiplica as linhas.$q$),
  ($q$sql-validation-boss-hint-3$q$, $q$Quem comprou em apenas um arquivo é (Norte EXCEPT Sul) UNION (Sul EXCEPT Norte): uma diferença simétrica.$q$),
  ($q$sql-validation-boss-hint-4$q$, $q$SELECT s.order_id
FROM south_orders s
LEFT JOIN customers c ON c.legacy_code = s.client_code
WHERE c.customer_id IS NULL;

Faltam os pedidos e o total por cliente, os clientes de um arquivo só e a diferença mensal.$q$),
  ($q$the-oracle-hint-1$q$, $q$Pense em uma forma de acessar o registro anterior sem perder o detalhe de cada venda. GROUP BY resume demais.$q$),
  ($q$the-oracle-hint-2$q$, $q$Existe uma família de funções que calcula sobre um conjunto de linhas relacionadas sem agrupá-las. Uma delas acessa a linha anterior.$q$),
  ($q$the-oracle-hint-3$q$, $q$Pesquise sobre LAG(), RANK() e SUM(...) OVER (PARTITION BY ... ORDER BY ...).$q$),
  ($q$the-oracle-hint-4$q$, $q$SELECT sale_id, total,
  SUM(total) OVER (PARTITION BY seller_id) AS total_vendedor,
  LAG(total) OVER (PARTITION BY seller_id ORDER BY sale_date) AS anterior
FROM sales;

Ainda faltam o ranking, a diferença e o percentual.$q$),
  ($q$sql-window-frames-boss-hint-1$q$, $q$Antes de escrever, decida para cada medição: a moldura conta linhas (ROWS), mede tempo (RANGE com INTERVAL) ou cobre a partição inteira?$q$),
  ($q$sql-window-frames-boss-hint-2$q$, $q$Para comparar com o mês anterior do calendário, gere todos os meses com generate_series, cruze com stores e use COALESCE para 0 antes do LAG. Para 7 dias corridos, RANGE BETWEEN INTERVAL '6 days' PRECEDING sobre o total diário.$q$),
  ($q$sql-window-frames-boss-hint-3$q$, $q$COUNT(DISTINCT) não funciona em janela. Conte cada cliente no mês da primeira compra e faça uma soma acumulada, sem esquecer os meses sem cliente novo.$q$),
  ($q$sql-window-frames-boss-hint-4$q$, $q$SELECT sale_id,
       AVG(total) OVER (PARTITION BY seller_id
                        ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING
                        EXCLUDE CURRENT ROW) AS media_outras
FROM sales;$q$),
  ($q$sql-cohorts-boss-hint-1$q$, $q$Quase todas as leituras partem de uma CTE com uma linha por cliente: MIN(sale_date) e o mês dela como texto AAAA-MM.$q$),
  ($q$sql-cohorts-boss-hint-2$q$, $q$O mes_indice é (ano da venda - ano da primeira) x 12 + (mês da venda - mês da primeira). Não use dias divididos por 30.$q$),
  ($q$sql-cohorts-boss-hint-3$q$, $q$Para clientes recorrentes, reduza antes a pares (cliente, mês) com DISTINCT; senão um cliente com várias compras no mês é contado várias vezes.$q$),
  ($q$sql-cohorts-boss-hint-4$q$, $q$SELECT customer_id, MIN(sale_date)
FROM sales
GROUP BY customer_id;

Faltam o tamanho das coortes, a matriz por idade, os recorrentes por mês e os dias até a segunda compra.$q$),
  ($q$sql-dirty-data-boss-hint-1$q$, $q$Não tente limpar tudo numa consulta só. Deduplique numa CTE, filtre status e faixas na seguinte e só então agregue.$q$),
  ($q$sql-dirty-data-boss-hint-2$q$, $q$Ao agrupar ou particionar por email, todos os emails ausentes caem juntos. Trate o cliente sem email como canônico de si mesmo.$q$),
  ($q$sql-dirty-data-boss-hint-3$q$, $q$Para amount_text, tire 'R$' com REPLACE, aplique TRIM e troque ',' por '.' antes do ::numeric. Agregue os pagamentos por order_ref antes de juntar com orders, e compare com IS DISTINCT FROM.$q$),
  ($q$sql-dirty-data-boss-hint-4$q$, $q$WITH ult AS (
  SELECT DISTINCT ON (order_ref) * FROM orders
  ORDER BY order_ref, entry_id DESC
), validos AS (
  SELECT * FROM ult
  WHERE LOWER(TRIM(status)) = 'pago'
    AND quantity BETWEEN 1 AND 100 AND amount IS NOT NULL
    AND order_date >= DATE '2026-01-01' AND order_date < DATE '2027-01-01'
)
SELECT to_char(order_date, 'YYYY-MM') AS mes, SUM(amount) AS faturamento
FROM validos GROUP BY 1;

Faltam o mapa de identidades, o total recebido, a reconciliação e as pessoas por cidade.$q$),
  ($q$sql-investigation-boss-hint-1$q$, $q$Antes de comparar, monte os pedidos válidos (lançamento mais recente, status padronizado, faixas) e os pagamentos já convertidos (valor e data).$q$),
  ($q$sql-investigation-boss-hint-2$q$, $q$Para o valor pago por pedido, fique com um pagamento por order_ref (DISTINCT ON com ORDER BY order_ref, payment_id) antes de juntar com os pedidos.$q$),
  ($q$sql-investigation-boss-hint-3$q$, $q$Pagamentos sem pedido são um anti-join: NOT EXISTS sobre orders pelo order_ref. Evite NOT IN, que falha com NULL.$q$),
  ($q$sql-investigation-boss-hint-4$q$, $q$SELECT order_ref
FROM payments
GROUP BY order_ref
HAVING COUNT(*) > 1;

Faltam os pagamentos sem pedido, o faturamento por mês, o valor pago por pedido e o recebido por mês.$q$),
  ($q$the-counselor-hint-1$q$, $q$Escreva a fórmula em português antes do SQL: numerador, denominador e o nível (loja, nível, categoria).$q$),
  ($q$the-counselor-hint-2$q$, $q$Para taxas e receita líquida, comece por sales e faça LEFT JOIN com returns. Cada venda tem no máximo uma devolução, então o total não se multiplica.$q$),
  ($q$the-counselor-hint-3$q$, $q$SUM(...) FILTER (WHERE período) cria uma coluna para cada período na mesma linha. Depois é só aplicar (novo - antigo) / antigo * 100.$q$),
  ($q$the-counselor-hint-4$q$, $q$SELECT s.store_id,
       100.0 * COUNT(r.return_id) / COUNT(*) AS taxa_devolucao,
       SUM(s.total) - COALESCE(SUM(r.refund), 0) AS liquido
FROM sales s
LEFT JOIN returns r ON r.sale_id = s.sale_id
GROUP BY s.store_id;$q$),
  ($q$the-sovereign-hint-1$q$, $q$Para cada item, defina a linha do resultado (loja, mês, cliente, produto) e a tabela intermediária que você precisa antes dela.$q$),
  ($q$the-sovereign-hint-2$q$, $q$Acumulados e rankings usam window functions sobre um resultado já agregado: agregue em uma CTE e aplique OVER (...) na consulta de fora.$q$),
  ($q$the-sovereign-hint-3$q$, $q$O acumulado ANTES de um produto é o acumulado até ele menos o próprio faturamento. Divida pelo total geral, SUM(...) OVER ().$q$),
  ($q$the-sovereign-hint-4$q$, $q$WITH m AS (
  SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS fat
  FROM sales GROUP BY 1
)
SELECT mes, SUM(fat) OVER (ORDER BY mes) AS acumulado
FROM m;

Para a recompra: conte compras por (loja, cliente) em uma CTE e depois a fração com n >= 2.$q$),
  ($q$serpent-of-indentation-hint-1$q$, $q$Para cada item com "por ...", devolva um DataFrame com a coluna de id e a coluna da resposta, por exemplo species[["species_id"]] mais uma coluna nova.$q$),
  ($q$serpent-of-indentation-hint-2$q$, $q$Uma função def porte(kg) com if/else pode ser aplicada a uma coluna inteira com .apply(porte).$q$),
  ($q$serpent-of-indentation-hint-3$q$, $q$Colunas de texto têm o acessor .str: .str.upper(), .str.len(). Para listas sem repetição, set() ou .unique().$q$),
  ($q$serpent-of-indentation-hint-4$q$, $q$species['com_taxa'] = species['price_kg'] * 1.1
resultado = species[['species_id', 'com_taxa']]

Repita a ideia para porte, nomes e zonas.$q$),
  ($q$py-loops-boss-hint-1$q$, $q$zip(harvests["harvest_id"], harvests["zone"], harvests["value"]) entrega uma tupla por colheita. Desempacote no próprio for.$q$),
  ($q$py-loops-boss-hint-2$q$, $q$Para "a primeira que...", use break logo depois de guardar o valor. Para "até passar de...", um while com a condição de continuar resolve.$q$),
  ($q$py-loops-boss-hint-3$q$, $q$set elimina repetições: & dá a interseção entre dois conjuntos. Um dicionário {zona: set()} guarda os coletores distintos de cada zona; no fim, len de cada conjunto.$q$),
  ($q$py-loops-boss-hint-4$q$, $q$pares = sorted(zip(harvests['value'], harvests['harvest_id']), reverse=True)
resultado = [hid for v, hid in pares[:3]]

A mesma ideia de sorted + fatiamento serve para outros pódios.$q$),
  ($q$py-functions-boss-hint-1$q$, $q$Uma função total_por(chaves, valores) que devolve {chave: soma} resolve a guild e as duas pontas da variação. Escreva-a primeiro.$q$),
  ($q$py-functions-boss-hint-2$q$, $q$Para somar por guild, transforme cada collector_id em guild com um dicionário {collector_id: guild} e passe essa lista de guilds como chaves.$q$),
  ($q$py-functions-boss-hint-3$q$, $q$comissao(v) sem outros argumentos usa limite=1000, taxa_alta=0.07 e taxa_baixa=0.04. Some com sum(comissao(v) for v in harvests["value"]).$q$),
  ($q$py-functions-boss-hint-4$q$, $q$def variacao(antes, depois):
    if antes == 0:
        return None
    return round((depois - antes) / antes * 100, 1)

antes = total_por(harvests_2025['collector_id'], harvests_2025['value'])
depois = total_por(harvests['collector_id'], harvests['value'])$q$),
  ($q$column-golem-hint-1$q$, $q$df[["a", "b"]] devolve um DataFrame com as colunas pedidas. Sempre traga o id junto da informação.$q$),
  ($q$column-golem-hint-2$q$, $q$Operações entre colunas são feitas linha a linha: harvests["value"] / harvests["kg"].$q$),
  ($q$column-golem-hint-3$q$, $q$len(df) ou df.shape[0] dão o número de linhas.$q$),
  ($q$column-golem-hint-4$q$, $q$harvests['valor_kg'] = harvests['value'] / harvests['kg']
harvests['taxa'] = harvests['value'] * 0.05
resultado = harvests[['harvest_id', 'valor_kg', 'taxa']]$q$),
  ($q$sieve-witch-hint-1$q$, $q$A Bruxa compara a lista inteira. Selecione apenas a coluna de id no final: df[mascara]["harvest_id"].$q$),
  ($q$sieve-witch-hint-2$q$, $q$Em pandas, cada condição vai entre parênteses: (cond1) & (cond2). Sem eles, a precedência do & quebra o filtro.$q$),
  ($q$sieve-witch-hint-3$q$, $q$isin([...]) para listas de valores, between(início, fim) para intervalos (inclusive), isna() para vazios e str.contains(texto, case=False) para trechos de texto.$q$),
  ($q$sieve-witch-hint-4$q$, $q$mascara = (harvests['zone'] == 'Vale Sombrio') & (harvests['kg'] > 8)
resultado = harvests[mascara]['harvest_id']$q$),
  ($q$knight-of-order-hint-1$q$, $q$sort_values(coluna, ascending=False).head(n) ou df.nlargest(n, coluna) dão o top N.$q$),
  ($q$knight-of-order-hint-2$q$, $q$Datas também se ordenam: o mais antigo é o menor joined_on (nsmallest).$q$),
  ($q$knight-of-order-hint-3$q$, $q$Series.rank(ascending=False) devolve a posição de cada linha. Converta para int se quiser números inteiros.$q$),
  ($q$knight-of-order-hint-4$q$, $q$resultado = species.nlargest(3, 'price_kg')['species_id']

species['posicao'] = species['price_kg'].rank(ascending=False)$q$),
  ($q$aggregator-automaton-hint-1$q$, $q$groupby("zone") junta as linhas de cada zona. Depois escolha a função: sum, mean, size, nunique.$q$),
  ($q$aggregator-automaton-hint-2$q$, $q$Named aggregation: .agg(total_kg=("kg", "sum"), media_valor=("value", "mean"), especies=("species_id", "nunique")).$q$),
  ($q$aggregator-automaton-hint-3$q$, $q$Use as_index=False ou .reset_index() para que zone vire uma coluna do resultado.$q$),
  ($q$aggregator-automaton-hint-4$q$, $q$resultado = harvests.groupby('zone', as_index=False).agg(
    total_kg=('kg', 'sum'),
    especies=('species_id', 'nunique'),
)$q$),
  ($q$swamp-wraith-hint-1$q$, $q$Remova duplicatas primeiro, depois padronize textos, converta tipos e só então agrupe. Limpar depois de agrupar não funciona.$q$),
  ($q$swamp-wraith-hint-2$q$, $q$kg chega como texto ("4,1", " 9.7 ", "n/d"). strip, replace(",", ".") e pd.to_numeric(..., errors="coerce") transformam o que é número e deixam NaN no resto.$q$),
  ($q$swamp-wraith-hint-3$q$, $q$kg.isna() vira True/False; somar booleanos conta os True. Agrupe essa coluna por coletor para manter também quem tem 0.$q$),
  ($q$swamp-wraith-hint-4$q$, $q$fl = field_log.drop_duplicates().copy()
fl['collector'] = fl['collector'].str.strip().str.title()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
resultado = fl.groupby('collector', as_index=False)['kg'].sum()$q$),
  ($q$two-faced-mask-hint-1$q$, $q$harvests se liga a species por species_id e a collectors por collector_id. merge(..., on="chave").$q$),
  ($q$two-faced-mask-hint-2$q$, $q$how="left" com indicator=True cria a coluna _merge; "left_only" marca quem não encontrou par. ~serie.isin(outra) também resolve.$q$),
  ($q$two-faced-mask-hint-3$q$, $q$Tabelas com as mesmas colunas se empilham com pd.concat([a, b]). merge é para juntar colunas de tabelas diferentes.$q$),
  ($q$two-faced-mask-hint-4$q$, $q$m = harvests.merge(species, on='species_id')
resultado = m.groupby('category', as_index=False)['value'].sum()

todas = pd.concat([harvests, harvests_2025])$q$),
  ($q$sap-serpent-hint-1$q$, $q$As colunas de data chegam como datetime64. Use o acessor .dt: .dt.strftime("%Y-%m"), .dt.dayofweek, .dt.month.$q$),
  ($q$sap-serpent-hint-2$q$, $q$Data menos data é um Timedelta; .dt.days transforma em número de dias.$q$),
  ($q$sap-serpent-hint-3$q$, $q$dt.dayofweek vai de 0 (segunda) a 6 (domingo). Sábado e domingo são >= 5. Some os True por zona para manter as zonas com 0.$q$),
  ($q$sap-serpent-hint-4$q$, $q$harvests['mes'] = harvests['harvest_date'].dt.strftime('%Y-%m')
resultado = harvests.groupby('mes', as_index=False)['value'].sum()$q$),
  ($q$py-io-boss-hint-1$q$, $q$Escreva a leitura do CSV uma única vez no topo: sep=";", decimal=",", na_values=["n/d"], parse_dates e dayfirst=True. Todos os itens partem desse DataFrame.$q$),
  ($q$py-io-boss-hint-2$q$, $q$O kg nulo é filtrado com isna(). A categoria vem de um merge com species (especie_id e species_id); o groupby soma ignorando nulos.$q$),
  ($q$py-io-boss-hint-3$q$, $q$Para o CSV de volta, ordene por data e kg, formate a data com dt.strftime e use to_csv(sep=";", decimal=",", index=False). Para o JSON, pd.json_normalize(json.loads(texto)) cria a coluna "perfil.guilda".$q$),
  ($q$py-io-boss-hint-4$q$, $q$df = pd.read_csv(io.StringIO(csv), sep=';', decimal=',', na_values=['n/d'], parse_dates=['data'], dayfirst=True)
ok = df.dropna(subset=['kg']).sort_values(['data', 'kg']).copy()
ok['data'] = ok['data'].dt.strftime('%Y-%m-%d')
resultado = ok[['data', 'kg']].to_csv(sep=';', decimal=',', index=False)$q$),
  ($q$py-exceptions-boss-hint-1$q$, $q$Em todos os itens o try fica dentro do laço, em volta de cada registro. A falha de um registro nunca pode impedir os demais.$q$),
  ($q$py-exceptions-boss-hint-2$q$, $q$No caderno, "n/d" levanta ValueError e o valor ausente (None) levanta AttributeError no strip. Para contar por tipo, use except Exception as e e type(e).__name__.$q$),
  ($q$py-exceptions-boss-hint-3$q$, $q$Na média, descarte as falhas em vez de convertê-las em 0. No mapa de preços, a espécie sem preço levanta KeyError: use continue no valor de referência e guarde o harvest_id na lista das órfãs.$q$),
  ($q$py-exceptions-boss-hint-4$q$, $q$preco = dict(zip(species['species_id'], species['price_kg']))
totais = {}
for cid, sid, kg in zip(harvests['collector_id'], harvests['species_id'], harvests['kg']):
    try:
        valor = kg * preco[sid]
    except KeyError:
        continue
    totais[cid] = totais.get(cid, 0) + valor$q$),
  ($q$py-apply-boss-hint-1$q$, $q$Para trazer a categoria, use uma Series indexada pelo species_id: species.set_index("species_id")["category"]. O map devolve NaN para a espécie 13; o fillna dá o rótulo.$q$),
  ($q$py-apply-boss-hint-2$q$, $q$No np.select vence a primeira condição verdadeira: liste value >= 800 antes de value >= 300 e use default="baixo".$q$),
  ($q$py-apply-boss-hint-3$q$, $q$O acessor .str resolve crachás e pesos: .str[0], .str.split().str[-1], .str.upper(), .str.strip(), .str.replace(",", "."). Para o peso, finalize com pd.to_numeric(..., errors="coerce").$q$),
  ($q$py-apply-boss-hint-4$q$, $q$taxas = {'Fungo': 0.12, 'Resina': 0.10, 'Erva': 0.06, 'Fruto': 0.06}
cat = harvests['species_id'].map(species.set_index('species_id')['category'])
harvests['comissao'] = harvests['value'] * cat.map(taxas).fillna(0.08)
resultado = harvests.groupby('collector_id', as_index=False)['comissao'].sum()$q$),
  ($q$loom-golem-hint-1$q$, $q$pivot_table(index="zone", columns="category", values="kg", aggfunc="sum") transforma linhas em colunas. Cada coluna de categoria é uma resposta.$q$),
  ($q$loom-golem-hint-2$q$, $q$fill_value=0 troca as combinações sem colheita por 0. Depois, reset_index() traz zone de volta como coluna.$q$),
  ($q$loom-golem-hint-3$q$, $q$pd.crosstab(linhas, colunas) conta ocorrências de cada combinação. Use category nas linhas e zone nas colunas.$q$),
  ($q$loom-golem-hint-4$q$, $q$m = harvests.merge(species, on='species_id')
resultado = m.pivot_table(index='zone', columns='category', values='kg',
                           aggfunc='sum', fill_value=0).reset_index()$q$),
  ($q$py-eda-boss-hint-1$q$, $q$Calcule Q1 e Q3 com quantile([0.25, 0.75]), o IQR = Q3 - Q1 e a cerca superior. Os outliers são as linhas com value acima da cerca.$q$),
  ($q$py-eda-boss-hint-2$q$, $q$isna().mean() * 100 dá o percentual de nulos por coluna (filtre os maiores que 0). A correlação por categoria vem de groupby("category").apply com g["kg"].corr(g["value"]).$q$),
  ($q$py-eda-boss-hint-3$q$, $q$Some o value por coletor, ordene do maior para o menor, pegue os 3 primeiros e divida pela soma de todos.$q$),
  ($q$py-eda-boss-hint-4$q$, $q$q1, q3 = harvests['value'].quantile([0.25, 0.75])
superior = q3 + 1.5 * (q3 - q1)
resultado = harvests.loc[harvests['value'] > superior, 'harvest_id']$q$),
  ($q$py-debug-boss-hint-1$q$, $q$Rode cada trecho defeituoso e compare com o que deveria sair: um ranking que não começa na colheita mais cara, um total que não muda, mais linhas que antes, meses que não somam, um percentual igual a zero.$q$),
  ($q$py-debug-boss-hint-2$q$, $q$Atribuição encadeada perde a alteração (use .loc); sequências atribuídas por posição precisam da tabela ordenada; chave repetida na direita multiplica linhas; groupby descarta chaves nulas; // é divisão inteira.$q$),
  ($q$py-debug-boss-hint-3$q$, $q$Depois de corrigir, confira: o ranking começa na colheita 140? Os pedidos voltam a 60? Os meses + "sem data" somam 333,2 kg? O percentual dá 83,33?$q$),
  ($q$py-debug-boss-hint-4$q$, $q$ordenado = harvests.sort_values('value', ascending=False).copy()
ordenado['posicao'] = range(1, len(ordenado) + 1)
resultado = ordenado.head(5)[['harvest_id', 'posicao']]$q$),
  ($q$py-dirty-boss-hint-1$q$, $q$Escreva a limpeza do caderno uma única vez no topo (drop_duplicates, collector, species, zone, kg, logged_on) e reaproveite o DataFrame limpo em todos os itens.$q$),
  ($q$py-dirty-boss-hint-2$q$, $q$Cada defeito vira uma máscara booleana; o registro problemático é o OU (|) entre elas. Lembre que comparações com NaN dão False, então o kg nulo precisa de isna() explícito.$q$),
  ($q$py-dirty-boss-hint-3$q$, $q$Nos agrupamentos, um mês nulo ou uma espécie órfã desaparece sem aviso. Use fillna antes do groupby e merge com how="left" antes de agrupar por category.$q$),
  ($q$py-dirty-boss-hint-4$q$, $q$fl['logged_on'] = pd.to_datetime(fl['logged_on'], errors='coerce')
kg_ruim = fl['kg'].isna() | (fl['kg'] <= 0) | (fl['kg'] > 50)
fl['problema'] = kg_ruim | fl['logged_on'].isna() | fl['quality'].isna()
resultado = fl.groupby('zone', as_index=False)['problema'].mean()$q$),
  ($q$py-pipeline-boss-hint-1$q$, $q$Remova as duplicatas exatas com drop_duplicates e converta o kg com to_numeric (troque a vírgula por ponto e use errors="coerce") antes de contar nulos.$q$),
  ($q$py-pipeline-boss-hint-2$q$, $q$Para as zonas: strip, espaços repetidos com regex, title() e a troca de "B. Norte" por "Bosque Norte". O portão compara o percentual de nulos com 10.$q$),
  ($q$py-pipeline-boss-hint-3$q$, $q$Para o merge, compare len antes e depois e some o value das colheitas cuja species_id não está em species. Para a variação, agrupe as duas tabelas por zona e divida uma pela outra.$q$),
  ($q$py-pipeline-boss-hint-4$q$, $q$fl = field_log.drop_duplicates().copy()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
resultado = pd.DataFrame({'registros': [len(fl)], 'nulos': [int(fl['kg'].isna().sum())]})$q$),
  ($q$python-final-boss-hint-1$q$, $q$Antes de codar, escreva a granularidade de cada resposta (coletor, zona, espécie, cliente, guilda) e de quais tabelas ela depende.$q$),
  ($q$python-final-boss-hint-2$q$, $q$Agrupe por zona e mês, some o valor e use groupby("zone")["value"].idxmax() para achar a linha do maior mês de cada zona.$q$),
  ($q$python-final-boss-hint-3$q$, $q$Crie uma coluna "q1"/"q2" com np.where(mes <= 3, ...) e faça pivot_table com as duas colunas. Depois (q2 - q1) / q1 * 100.$q$),
  ($q$python-final-boss-hint-4$q$, $q$total = harvests.groupby('collector_id', as_index=False)['value'].sum()
total['pct'] = 100 * total['value'] / total['value'].sum()

dias = (orders['delivered_on'] - orders['ordered_on']).dt.days
orders['lento'] = dias > 7$q$),
  ($q$pbi-the-architect-hint-1$q$, $q$Uma tabela tem uma linha por evento (pedido) e números para somar. A outra tem uma linha por coisa (loja) e textos para filtrar. Qual lado é o "um"?$q$),
  ($q$pbi-the-architect-hint-2$q$, $q$Compare cada ID_Loja de fVendas com a lista de dLoja. Toda linha da fato que não encontra par na dimensão vai parar em um grupo sem nome.$q$),
  ($q$pbi-the-architect-hint-3$q$, $q$Separe as linhas da fato em três baldes: lojas do Sul (1 e 3), lojas de outras regiões e lojas que não existem em dLoja. Some Valor em cada balde.$q$),
  ($q$pbi-the-architect-hint-4$q$, $q$As lojas 5 e 7 não estão em dLoja: os pedidos 1003, 1006 e 1008 caem em "(Em branco)". O Sul é formado pelos pedidos das lojas 1 e 3 (1001, 1004 e 1005).$q$),
  ($q$pbi-the-alchemist-hint-1$q$, $q$Unpivot gera uma linha por par (produto, mês). Mas preste atenção ao que o Power Query faz com células null nessa operação.$q$),
  ($q$pbi-the-alchemist-hint-2$q$, $q$Na junção externa esquerda, um produto sem par em Precos continua na tabela, mas com Preco = null. Qualquer conta com null resulta em null.$q$),
  ($q$pbi-the-alchemist-hint-3$q$, $q$Escreva as linhas longas: P01 tem 2 meses preenchidos, P02 tem 2, P03 tem 3, P04 tem 1. Depois multiplique a quantidade de cada produto pelo seu preço.$q$),
  ($q$pbi-the-alchemist-hint-4$q$, $q$Some as quantidades por produto: P01 = 22, P02 = 13, P03 = 27, P04 = 4 (sem preço). Multiplique pelos preços e some só os que têm preço.$q$),
  ($q$pbi-the-abacus-hint-1$q$, $q$SUMX percorre fPedidos e calcula a expressão em cada linha (contexto de linha). Só depois soma os resultados.$q$),
  ($q$pbi-the-abacus-hint-2$q$, $q$DISTINCTCOUNT conta nomes diferentes, não pedidos. Quantos clientes diferentes aparecem na tabela?$q$),
  ($q$pbi-the-abacus-hint-3$q$, $q$Calcule Qtd × Preco × (1 − Desconto) para cada um dos 8 pedidos. P3 e P8 têm desconto; P4 também.$q$),
  ($q$pbi-the-abacus-hint-4$q$, $q$As receitas por pedido são 1500, 120, 72, 1710, 1500, 300, 75 e 120. Premium são os pedidos com preço unitário a partir de 500 (P1, P4, P5).$q$),
  ($q$pbi-relationships-boss-hint-1$q$, $q$Sem USERELATIONSHIP, o mês filtra fVendas pela DataPedido. Com ele, pela DataEnvio. Escolha a coluna antes de somar.$q$),
  ($q$pbi-relationships-boss-hint-2$q$, $q$Compare cada ID_Loja da fato com dLoja. Uma loja que não existe na dimensão leva o pedido para a linha "(Em branco)".$q$),
  ($q$pbi-relationships-boss-hint-3$q$, $q$Separe os pedidos por mês do pedido e, em outra coluna, por mês do envio. Depois separe por região: L1 e L2 são do Sul, L3 do Norte.$q$),
  ($q$pbi-relationships-boss-hint-4$q$, $q$Fevereiro pelo pedido: pedidos 4 e 5. Pelo envio: pedidos 2, 3 e 4. Sul: pedidos 1, 2 e 4. O pedido 5 é da L9.$q$),
  ($q$pbi-the-warden-hint-1$q$, $q$Um filtro booleano em CALCULATE (Coluna = valor) substitui o filtro que já existia naquela coluna, mas preserva os filtros nas outras colunas.$q$),
  ($q$pbi-the-warden-hint-2$q$, $q$ALL(dProduto[Categoria]) remove só o filtro de categoria: o canal continua filtrado. REMOVEFILTERS() sem argumentos remove tudo, inclusive segmentadores.$q$),
  ($q$pbi-the-warden-hint-3$q$, $q$Calcule antes: total geral, total de cada canal e total de cada categoria. Os percentuais são a célula dividida por um desses totais.$q$),
  ($q$pbi-the-warden-hint-4$q$, $q$Loja Física soma 800, E-commerce 1200, total 2000. Roupas soma 1000. Em Vendas Grandes, na linha E-commerce, entram só as linhas desse canal com Valor >= 300.$q$),
  ($q$pbi-context-boss-hint-1$q$, $q$Uma medida dentro de FILTER é recalculada para cada vendedor. Calcule o total de cada um antes de comparar.$q$),
  ($q$pbi-context-boss-hint-2$q$, $q$A VAR é avaliada uma vez, onde foi declarada. Dentro do FILTER ela é só um número: a média dos 5 pedidos.$q$),
  ($q$pbi-context-boss-hint-3$q$, $q$A linha TOTAL não soma as linhas: ela aplica a regra do IF ao total geral de vendas. Para somar bônus individuais, itere os vendedores.$q$),
  ($q$pbi-context-boss-hint-4$q$, $q$Iris vendeu 360, Otto 200 e Nina nada. A média por pedido é 112. O pedido 4 é de Otto.$q$),
  ($q$pbi-the-chronomancer-hint-1$q$, $q$TOTALYTD soma desde 1º de janeiro do ano do contexto até a última data visível. SAMEPERIODLASTYEAR desloca o mesmo período um ano para trás.$q$),
  ($q$pbi-the-chronomancer-hint-2$q$, $q$Crescimento % = (atual − anterior) / anterior × 100. Vale para o mês isolado e para o acumulado.$q$),
  ($q$pbi-the-chronomancer-hint-3$q$, $q$O terceiro argumento de TOTALYTD é a data de FIM do ano fiscal, no formato "mm-dd".$q$),
  ($q$pbi-the-chronomancer-hint-4$q$, $q$Some janeiro a junho de cada ano para ter os dois acumulados. Para a média móvel de junho, use abril, maio e junho de 2025.$q$),
  ($q$pbi-pq-advanced-boss-hint-1$q$, $q$A mesclagem padrão diferencia maiúsculas de minúsculas: "a10" e "A10" são chaves diferentes.$q$),
  ($q$pbi-pq-advanced-boss-hint-2$q$, $q$Se uma chave aparece duas vezes na tabela da direita, cada pedido com essa chave vira duas linhas ao expandir.$q$),
  ($q$pbi-pq-advanced-boss-hint-3$q$, $q$Para cada pedido, conte quantas linhas de Produtos ele encontra (0, 1 ou 2). Na interna, quem encontra 0 sai; na externa esquerda, fica uma vez com null.$q$),
  ($q$pbi-pq-advanced-boss-hint-4$q$, $q$Sem limpeza: pedido 1 encontra 1 linha, 2 encontra 0, 3 e 5 encontram 2 cada, 4 encontra 0. Depois da limpeza, só o pedido 4 fica sem produto.$q$),
  ($q$pbi-the-mirage-hint-1$q$, $q$Olhos comparam comprimentos em uma mesma base muito melhor que ângulos ou áreas.$q$),
  ($q$pbi-the-mirage-hint-2$q$, $q$No nível Categoria, o atingimento é soma das Vendas da categoria dividida pela soma das Metas, e não a média dos percentuais.$q$),
  ($q$pbi-the-mirage-hint-3$q$, $q$Uma categoria pode bater 100% no agregado e ainda ter uma subcategoria muito abaixo. Calcule Vendas / Meta linha a linha.$q$),
  ($q$pbi-the-mirage-hint-4$q$, $q$Eletro: 700/710. Casa: 500/500. Moda: 300/280. No nível de subcategoria, procure quem tem Vendas menor que a Meta.$q$)
on conflict (slot_id) do update set body = excluded.body;

insert into private.boss_hints (slot_id, body) values
  ($q$pbi-unexpected-boss-hint-1$q$, $q$Para cada cliente da fato, conte quantas linhas existem em tSegmentoHist. Cada linha encontrada gera uma cópia do pedido.$q$),
  ($q$pbi-unexpected-boss-hint-2$q$, $q$Monte a fVendas depois da expansão: os pedidos 101 e 103 (cliente C1) aparecem uma vez como Prata e outra como Ouro. O pedido 105 (C9) fica com segmento vazio.$q$),
  ($q$pbi-unexpected-boss-hint-3$q$, $q$DISTINCTCOUNT de Pedido continua contando 5 pedidos, mesmo com 7 linhas. Só a soma de Valor é inflada.$q$),
  ($q$pbi-unexpected-boss-hint-4$q$, $q$Vendas inflada = 200 × 2 + 150 + 100 × 2 + 250 + 50. A linha Prata recebe a cópia Prata de 101 e 103, mais o pedido de C2.$q$),
  ($q$pbi-requirements-boss-hint-1$q$, $q$Toda pergunta "deu certo?" esconde uma comparação. Contra qual período, e qual critério de sucesso?$q$),
  ($q$pbi-requirements-boss-hint-2$q$, $q$A linha de base acordada é a média de junho, julho e agosto, não o mês imediatamente anterior.$q$),
  ($q$pbi-requirements-boss-hint-3$q$, $q$Uma taxa de uso divide o que foi usado pelo que estava disponível; confira qual coluna é o denominador.$q$),
  ($q$pbi-requirements-boss-hint-4$q$, $q$Linha de base = (100 + 110 + 90) / 3 = 100. Setembro = 118. Cupons: 260 usados de 2.000 distribuídos.$q$),
  ($q$pbi-the-herald-hint-1$q$, $q$A regra devolve todas as regiões ligadas ao e-mail de quem está logado. Um e-mail pode ter mais de uma linha em dAcesso.$q$),
  ($q$pbi-the-herald-hint-2$q$, $q$ALL remove filtros do relatório, mas não remove a segurança em nível de linha: para o usuário, as linhas bloqueadas simplesmente não existem.$q$),
  ($q$pbi-the-herald-hint-3$q$, $q$RLS se aplica a quem tem permissão de leitura (Visualizador). A saída limpa é uma função própria para quem precisa ver tudo.$q$),
  ($q$pbi-the-herald-hint-4$q$, $q$dani vê Sul (L1, L2) e Norte (L3, L4). ana vê só o Sul: para ela, o "total da rede" é a soma de L1 e L2.$q$),
  ($q$powerbi-final-boss-hint-1$q$, $q$Filtros de dCalendario chegam a todas as linhas da fato. Filtros de dLoja só alcançam linhas cujo ID_Loja existe em dLoja.$q$),
  ($q$powerbi-final-boss-hint-2$q$, $q$Quando nenhum filtro está ativo em dLoja (ou quando ALL o remove), as linhas sem correspondência também entram na soma. Quando um filtro de região está ativo, elas ficam de fora.$q$),
  ($q$powerbi-final-boss-hint-3$q$, $q$Monte quatro somas: 2025 inteiro (jan + fev), Norte em fev/2024, Norte em fev/2025 e o total de fev/2025 com e sem L4.$q$),
  ($q$powerbi-final-boss-hint-4$q$, $q$Norte = L2 + L3. O Sul em fev/2025 vale 150; o denominador do % da Regiao inclui todas as linhas de fev/2025, inclusive a de L4. A RLS do Norte nunca mostra L4.$q$),
  ($q$proj-scope-wraith-hint-1$q$, $q$Um bom projeto começa pela decisão que alguém vai tomar com ele. Releia o caso: o que a diretora precisa decidir no T3?$q$),
  ($q$proj-scope-wraith-hint-2$q$, $q$Receita total mistura clientes novos e antigos. Se o medo é "os clientes não estão voltando", qual número mede exatamente isso?$q$),
  ($q$proj-scope-wraith-hint-3$q$, $q$Calcule a taxa de recompra de cada trimestre (2+ pedidos / ativos) em porcentagem e subtraia. Para o ticket, divida receita por pedidos.$q$),
  ($q$proj-scope-wraith-hint-4$q$, $q$T1: 744/2400 dá um número redondo; T2: 702/2600 também. O ticket do T2 fica pouco acima de 122. No escopo, corte o que não ajuda a decidir sobre CRM.$q$),
  ($q$proj-corrupted-ledger-hint-1$q$, $q$Avalie a amostra em quatro dimensões: unicidade (duplicatas), completude (nulos), consistência (mesma coisa escrita de jeitos diferentes) e validade (valores impossíveis).$q$),
  ($q$proj-corrupted-ledger-hint-2$q$, $q$Leia cada linha perguntando: a data existe? A quantidade faz sentido? O valor bate com a quantidade? O id se repete?$q$),
  ($q$proj-corrupted-ledger-hint-3$q$, $q$Remova a duplicata primeiro e só depois calcule: linhas com cliente_id vazio / total de linhas restantes x 100.$q$),
  ($q$proj-corrupted-ledger-hint-4$q$, $q$Restam 7 linhas e só um pedido sem cliente. Nada se apaga em silêncio: o que é ambíguo é confirmado com a área e documentado. Olhe com atenção o mês da data de 1005 e o valor de 1007.$q$),
  ($q$proj-insight-automaton-hint-1$q$, $q$Cada pedido do conselho tem um nível de detalhe: loja, categoria, mês ou tier. Escolha o GROUP BY certo para cada um e nomeie a coluna-chave exatamente como pedido.$q$),
  ($q$proj-insight-automaton-hint-2$q$, $q$Nem toda venda tem devolução. Se você usar INNER JOIN com returns, vendas sem devolução somem e o faturamento bruto fica errado.$q$),
  ($q$proj-insight-automaton-hint-3$q$, $q$LEFT JOIN returns, COALESCE(SUM(refund), 0) para lojas sem reembolso, e to_char(sale_date, 'YYYY-MM') para o mês. A taxa é 100.0 * reembolso / bruto.$q$),
  ($q$proj-insight-automaton-hint-4$q$, $q$SELECT s.store_id,
       SUM(s.total) AS bruto,
       COALESCE(SUM(r.refund), 0) AS reembolsos
FROM sales s
LEFT JOIN returns r ON r.sale_id = s.sale_id
GROUP BY s.store_id;

A partir daqui saem o líquido e a taxa. Categoria, mês e tier pedem JOINs com products e customers.$q$),
  ($q$proj-vanity-mask-hint-1$q$, $q$O diretor quer saber "estamos bem ou mal?". Isso só se responde comparando o realizado com uma referência: a meta.$q$),
  ($q$proj-vanity-mask-hint-2$q$, $q$O atingimento total não é a média dos atingimentos das regiões: some todas as receitas, some todas as metas e só então divida.$q$),
  ($q$proj-vanity-mask-hint-3$q$, $q$Gauges e pizzas gastam espaço e dificultam comparação. Barras alinhadas com marcador de meta permitem comparar 4 regiões de uma vez.$q$),
  ($q$proj-vanity-mask-hint-4$q$, $q$Receita total 1,8 milhão, meta total 1,85 milhão. A região crítica fica na casa de 84% de atingimento; divida a receita dela pelos pedidos e compare com as outras.$q$),
  ($q$portfolio-boss-hint-1$q$, $q$Um projeto feio pode ser melhorado amanhã. Um vazamento de dados pessoais ou de credenciais causa dano real hoje.$q$),
  ($q$portfolio-boss-hint-2$q$, $q$Um commit novo que apaga um arquivo não apaga o arquivo dos commits antigos. Qualquer pessoa pode navegar pelo histórico.$q$),
  ($q$portfolio-boss-hint-3$q$, $q$O README que funciona abre com o problema, o resultado com número e os links. Lista de ferramentas e instruções de instalação vêm depois.$q$),
  ($q$portfolio-boss-hint-4$q$, $q$Revogue a senha, limpe o histórico, ignore .env e os CSVs com dados pessoais. O comando que você roda antes de todo commit tem duas palavras e começa com "git". Commits bons usam verbo + o que mudou.$q$),
  ($q$project-final-boss-hint-1$q$, $q$Pergunta → dados → análise → recomendação → entrega. Cada pergunta do dragão ataca uma dessas etapas.$q$),
  ($q$project-final-boss-hint-2$q$, $q$O churn geral é o total de cancelamentos dividido pelo total de assinantes, não a média das três taxas.$q$),
  ($q$project-final-boss-hint-3$q$, $q$Multiplique os cancelamentos de cada plano pela mensalidade e some. Veja qual plano pesa mais na perda e qual tem a maior taxa.$q$),
  ($q$project-final-boss-hint-4$q$, $q$515 cancelamentos em 7.500 assinantes. A perda passa de R$ 31 mil e o Básico sozinho perde quase R$ 18 mil. Desconfie de conclusões causais tiradas de grupos que se autosselecionaram.$q$),
  ($q$en-lexicon-wraith-hint-1$q$, $q$Primeiro leia a mensagem inteira para entender o contexto; depois volte em cada frase citada na pergunta.$q$),
  ($q$en-lexicon-wraith-hint-2$q$, $q$"Eventually" e "actually" são falsos cognatos clássicos. Nenhum dos dois significa o que parece em português.$q$),
  ($q$en-lexicon-wraith-hint-3$q$, $q$"Upstream" é tudo o que vem antes do seu pipeline (fontes, APIs). "Schema" é a estrutura: nomes e tipos de colunas.$q$),
  ($q$en-lexicon-wraith-hint-4$q$, $q$"Eventually" = em algum momento, no fim das contas. "Actually" = na verdade. O valor do outlier e o cargo do stakeholder estão escritos literalmente no texto.$q$),
  ($q$en-changelog-golem-hint-1$q$, $q$Changelogs separam o que quebra (Breaking changes), o que vai sair no futuro (Deprecations), o que foi consertado (Fixes) e o que ainda está errado (Known issues).$q$),
  ($q$en-changelog-golem-hint-2$q$, $q$Para cada linha do código do time, procure a seção do changelog que fala daquela função. Não esqueça a versão do Python do servidor.$q$),
  ($q$en-changelog-golem-hint-3$q$, $q$Algo deprecated ainda existe e funciona, mas tem data para sumir. Removed (ou "no longer accepts") quebra agora.$q$),
  ($q$en-changelog-golem-hint-4$q$, $q$O servidor tem 3.9, que saiu da lista de suportados. sep foi trocado por outro nome escrito na mesma linha. 50 milhões é mais que 10 milhões. A correção vem num patch logo depois da 3.0.0.$q$),
  ($q$en-inbox-serpent-hint-1$q$, $q$O e-mail cita dois totais de deals. A divergência é a diferença entre eles.$q$),
  ($q$en-inbox-serpent-hint-2$q$, $q$A apresentação ao board é uma data; o prazo que Mark dá a Lucas é outra. "At the latest" marca o limite.$q$),
  ($q$en-inbox-serpent-hint-3$q$, $q$Uma boa resposta agradece, confirma que você está investigando, dá um prazo realista antes do limite e não culpa ninguém.$q$),
  ($q$en-inbox-serpent-hint-4$q$, $q$Subtraia 398 de 412. O limite é "Friday noon". "Loop in" = colocar alguém na conversa. O owner é a pessoa de Finance citada no último parágrafo.$q$),
  ($q$en-boardroom-mask-hint-1$q$, $q$Antes de escolher a frase, acompanhe a coluna de receita trimestre a trimestre: sobe, desce ou fica igual?$q$),
  ($q$en-boardroom-mask-hint-2$q$, $q$"Peak" é o ponto mais alto da série. Para churn, o pico é o maior percentual da coluna.$q$),
  ($q$en-boardroom-mask-hint-3$q$, $q$Variação percentual = (novo - antigo) / antigo x 100. Diferença entre duas taxas em % se diz em percentage points.$q$),
  ($q$en-boardroom-mask-hint-4$q$, $q$Receita: (1150 - 800) / 800. Churn de 4.0% para 4.5% é uma subida de meio ponto percentual. "Walk through" = explicar passo a passo.$q$),
  ($q$en-syntax-automaton-hint-1$q$, $q$Procure palavras que "travam" o tempo verbal: last month, since, for, if.$q$),
  ($q$en-syntax-automaton-hint-2$q$, $q$Com um período terminado no passado (last month, yesterday, in 2024), o inglês usa past simple, não present perfect.$q$),
  ($q$en-syntax-automaton-hint-3$q$, $q$Voz passiva = be + particípio (drive, drove, ...). Primeira condicional = if + presente, will + verbo.$q$),
  ($q$en-syntax-automaton-hint-4$q$, $q$Since vem com um ponto no tempo (since March); duração usa outra preposição. Customers é contável: less serve para incontáveis, e para contáveis usa-se a outra palavra.$q$),
  ($q$en-behavioral-witch-hint-1$q$, $q$Situation = contexto; Task = o desafio ou objetivo; Action = o que VOCÊ fez; Result = o que mudou, de preferência com números.$q$),
  ($q$en-behavioral-witch-hint-2$q$, $q$Os números do Result estão no último parágrafo da transcrição.$q$),
  ($q$en-behavioral-witch-hint-3$q$, $q$Entrevistadores querem ver autocrítica com aprendizado concreto, não perfeição nem desculpas.$q$),
  ($q$en-behavioral-witch-hint-4$q$, $q$A Task é o trecho que diz o que precisava ser entregue e qual era o problema. Para fraqueza: uma fraqueza real + o que você faz para melhorar + evidência de progresso.$q$),
  ($q$interview-boss-hint-1$q$, $q$Em cada resposta: relevância para a vaga, honestidade e evidência concreta (números, ações).$q$),
  ($q$interview-boss-hint-2$q$, $q$Um bom "tell me about yourself" segue presente, passado e futuro: quem você é hoje, uma conquista com número e por que essa vaga.$q$),
  ($q$interview-boss-hint-3$q$, $q$Nunca minta. Mostre o que você já faz de parecido e qual é seu plano para aprender. Para o cálculo: (novo - antigo) / antigo.$q$),
  ($q$interview-boss-hint-4$q$, $q$A queda é de 6.000 sobre 40.000. Na história de erro, a melhor resposta assume a culpa, corrige rápido e cria um processo. "Aviso prévio" em inglês é notice ___ (a palavra também significa "período").$q$),
  ($q$the-empty-profile-hint-1$q$, $q$Pense no que a recrutadora consegue ver em um minuto: foto, bio, README de perfil e os repositórios fixados.$q$),
  ($q$the-empty-profile-hint-2$q$, $q$Projeto de vitrine tem problema de negócio, dados, análise e conclusão explicados no README. Exercício de curso não é vitrine.$q$),
  ($q$the-empty-profile-hint-3$q$, $q$O GitHub mostra no perfil o README de um repositório público com o mesmo nome do seu usuário.$q$),
  ($q$the-empty-profile-hint-4$q$, $q$Fixe os 3 projetos completos, esconda o resto, crie o repositório com o nome do usuário e escreva uma bio com cargo-alvo e ferramentas.$q$),
  ($q$the-ats-sentinel-hint-1$q$, $q$Sistemas ATS extraem texto. Colunas, ícones, barras e imagens confundem a leitura e escondem palavras-chave.$q$),
  ($q$the-ats-sentinel-hint-2$q$, $q$Faça a lista de requisitos da vaga e marque um a um o que aparece no currículo.$q$),
  ($q$the-ats-sentinel-hint-3$q$, $q$Bons bullets começam com verbo de ação, dizem a ferramenta e terminam com um número de impacto.$q$),
  ($q$the-ats-sentinel-hint-4$q$, $q$De 6h para 1,5h: a redução é 4,5h. Divida a redução pelo valor inicial e multiplique por 100.$q$),
  ($q$the-silent-network-hint-1$q$, $q$Recrutadores buscam por cargo e ferramentas. O título é o campo que mais pesa nessa busca.$q$),
  ($q$the-silent-network-hint-2$q$, $q$Mensagem boa é pessoal, curta, mostra que você leu algo da pessoa e termina com uma pergunta fácil de responder.$q$),
  ($q$the-silent-network-hint-3$q$, $q$5 convites x 5 dias x 4 semanas = convites enviados. Aplique a taxa de aceite.$q$),
  ($q$the-silent-network-hint-4$q$, $q$Título com cargo e ferramentas, 100 convites x 40% de aceite, mensagem personalizada com pergunta e projetos nos Destaques.$q$),
  ($q$the-whiteboard-wraith-hint-1$q$, $q$LEFT JOIN mantém todos os clientes, mesmo sem pedido. O GROUP BY deixa uma linha por cliente.$q$),
  ($q$the-whiteboard-wraith-hint-2$q$, $q$COUNT(p.pedido_id) não conta as linhas em que pedido_id é NULL, que é o caso de quem não tem pedido.$q$),
  ($q$the-whiteboard-wraith-hint-3$q$, $q$Ordene os valores (80, 80, 120, 200, 520) e pegue o do meio.$q$),
  ($q$the-whiteboard-wraith-hint-4$q$, $q$A converte 5,0% e B 6,2%. Variação relativa = (6,2 - 5,0) / 5,0 x 100.$q$),
  ($q$the-mirror-witch-hint-1$q$, $q$Situação, Tarefa, Ação, Resultado. Encaixe cada trecho numerado em uma dessas etapas.$q$),
  ($q$the-mirror-witch-hint-2$q$, $q$O entrevistador avalia responsabilidade, transparência e aprendizado. O erro em si importa menos que a resposta a ele.$q$),
  ($q$the-mirror-witch-hint-3$q$, $q$Faixa pesquisada, valor coerente com o mercado e abertura para conversar sobre o pacote.$q$),
  ($q$the-mirror-witch-hint-4$q$, $q$A Ação é o trecho com o que ela fez. R é a última letra do STAR. Termine com uma pergunta sobre sucesso na vaga.$q$),
  ($q$career-final-boss-hint-1$q$, $q$O Comitê avalia comportamento em cada etapa: honestidade no teste, cuidado na comunicação e maturidade na decisão.$q$),
  ($q$career-final-boss-hint-2$q$, $q$Raciocínio explicado vale mais que uma resposta em branco. Nunca entregue trabalho de outra pessoa.$q$),
  ($q$career-final-boss-hint-3$q$, $q$12 salários + 13º = 13 salários. Some ainda 1/3 de um salário pelas férias.$q$),
  ($q$career-final-boss-hint-4$q$, $q$4.500 x 13 + 4.500 / 3. Compare ofertas pelo líquido e pelos benefícios, e encerre processos com respeito.$q$)
on conflict (slot_id) do update set body = excluded.body;

insert into public.achievements (id, name, description, icon, rarity, condition, xp_reward, coin_reward, sort_order) values
  ($q$first-select$q$, $q$First SELECT$q$, $q$Complete a primeira missão do SQL Kingdom.$q$, $q$scroll$q$, $q$common$q$, $q${"type":"mission_completed","mission_id":"sql-select-m1"}$q$::jsonb, 10, 10, 1),
  ($q$first-join$q$, $q$First JOIN$q$, $q$Complete a primeira missão de JOIN.$q$, $q$link$q$, $q$common$q$, $q${"type":"mission_completed","mission_id":"sql-join-m1"}$q$::jsonb, 20, 15, 2),
  ($q$first-boss$q$, $q$First Boss$q$, $q$Derrote seu primeiro boss.$q$, $q$skull$q$, $q$rare$q$, $q${"type":"bosses_defeated","gte":1}$q$::jsonb, 50, 30, 3),
  ($q$merchant-slayer$q$, $q$Merchant Slayer$q$, $q$Derrote The Merchant.$q$, $q$coins$q$, $q$rare$q$, $q${"type":"boss_defeated","boss_id":"the-merchant"}$q$::jsonb, 0, 0, 4),
  ($q$gate-breaker$q$, $q$Gate Breaker$q$, $q$Derrote The Gatekeeper.$q$, $q$gate$q$, $q$epic$q$, $q${"type":"boss_defeated","boss_id":"the-gatekeeper"}$q$::jsonb, 0, 0, 5),
  ($q$window-master$q$, $q$Window Functions Master$q$, $q$Derrote The Oracle.$q$, $q$eye$q$, $q$epic$q$, $q${"type":"boss_defeated","boss_id":"the-oracle"}$q$::jsonb, 0, 0, 6),
  ($q$ex-10$q$, $q$10 Exercises$q$, $q$Resolva 10 exercícios verificados.$q$, $q$target$q$, $q$common$q$, $q${"type":"exercises_solved","gte":10}$q$::jsonb, 20, 10, 7),
  ($q$ex-50$q$, $q$50 Exercises$q$, $q$Resolva 50 exercícios (verificados ou registrados).$q$, $q$target$q$, $q$rare$q$, $q${"type":"exercises_total","gte":50}$q$::jsonb, 50, 30, 8),
  ($q$ex-100$q$, $q$100 Exercises$q$, $q$Resolva 100 exercícios (verificados ou registrados).$q$, $q$target$q$, $q$epic$q$, $q${"type":"exercises_total","gte":100}$q$::jsonb, 100, 60, 9),
  ($q$perfect-exam$q$, $q$Prova Perfeita$q$, $q$Acerte todas as questões de um Modo Prova.$q$, $q$star$q$, $q$rare$q$, $q${"type":"perfect_exam"}$q$::jsonb, 30, 20, 10),
  ($q$streak-7$q$, $q$7 Day Streak$q$, $q$Mantenha uma sequência de 7 dias.$q$, $q$flame$q$, $q$rare$q$, $q${"type":"streak","gte":7}$q$::jsonb, 50, 30, 11),
  ($q$streak-30$q$, $q$30 Day Streak$q$, $q$Mantenha uma sequência de 30 dias.$q$, $q$flame$q$, $q$legendary$q$, $q${"type":"streak","gte":30}$q$::jsonb, 200, 120, 12),
  ($q$study-10h$q$, $q$Primeiras 10 horas$q$, $q$Registre 10 horas de estudo.$q$, $q$hourglass$q$, $q$common$q$, $q${"type":"study_minutes","gte":600}$q$::jsonb, 30, 20, 13),
  ($q$study-50h$q$, $q$Cinquenta Horas$q$, $q$Registre 50 horas de estudo.$q$, $q$hourglass$q$, $q$epic$q$, $q${"type":"study_minutes","gte":3000}$q$::jsonb, 120, 80, 14),
  ($q$level-5$q$, $q$Explorador$q$, $q$Alcance o nível 5.$q$, $q$crown$q$, $q$common$q$, $q${"type":"level","gte":5}$q$::jsonb, 0, 25, 15),
  ($q$sql-master$q$, $q$SQL Master$q$, $q$Conclua todas as fases disponíveis do SQL Kingdom.$q$, $q$castle$q$, $q$legendary$q$, $q${"type":"campaign_completed","campaign_id":"sql-kingdom"}$q$::jsonb, 300, 150, 16),
  ($q$python-explorer$q$, $q$Python Explorer$q$, $q$Registre 10 horas de estudo de Python.$q$, $q$leaf$q$, $q$rare$q$, $q${"type":"subject_minutes","subject_id":"python","gte":600}$q$::jsonb, 50, 30, 17),
  ($q$dashboard-builder$q$, $q$Dashboard Builder$q$, $q$Registre 10 horas de estudo de Power BI.$q$, $q$chart$q$, $q$rare$q$, $q${"type":"subject_minutes","subject_id":"powerbi","gte":600}$q$::jsonb, 50, 30, 18),
  ($q$grimoire-50$q$, $q$Guardião do Grimório$q$, $q$Acerte 50 revisões no Grimório de Revisão.$q$, $q$scroll$q$, $q$rare$q$, $q${"type":"reviews_correct","gte":50}$q$::jsonb, 60, 40, 19),
  ($q$grimoire-300$q$, $q$Memória de Arquimago$q$, $q$Acerte 300 revisões no Grimório de Revisão.$q$, $q$scroll$q$, $q$epic$q$, $q${"type":"reviews_correct","gte":300}$q$::jsonb, 150, 100, 20),
  ($q$mock-pass$q$, $q$Aprovado no Simulado$q$, $q$Passe em um Simulado de Teste Técnico.$q$, $q$star$q$, $q$rare$q$, $q${"type":"mock_tests_passed","gte":1}$q$::jsonb, 50, 30, 21),
  ($q$mock-10$q$, $q$Pronto para a Entrevista$q$, $q$Passe em 10 Simulados de Teste Técnico.$q$, $q$crown$q$, $q$epic$q$, $q${"type":"mock_tests_passed","gte":10}$q$::jsonb, 200, 120, 22),
  ($q$daily-7$q$, $q$Ritual Diário$q$, $q$Resolva o Desafio Diário 7 dias seguidos.$q$, $q$flame$q$, $q$rare$q$, $q${"type":"daily_streak","gte":7}$q$::jsonb, 80, 50, 23),
  ($q$daily-30$q$, $q$Mente Afiada$q$, $q$Resolva 30 Desafios Diários.$q$, $q$target$q$, $q$epic$q$, $q${"type":"daily_solved","gte":30}$q$::jsonb, 200, 120, 24),
  ($q$reviewer-5$q$, $q$Olho de Revisor$q$, $q$Conclua 5 treinos de Code Review de SQL.$q$, $q$eye$q$, $q$rare$q$, $q${"type":"drills_completed","mode":"review","gte":5}$q$::jsonb, 100, 60, 25),
  ($q$stakeholder-5$q$, $q$Tradutor de Negócio$q$, $q$Conclua 5 Casos do Stakeholder.$q$, $q$briefcase$q$, $q$epic$q$, $q${"type":"drills_completed","mode":"stakeholder","gte":5}$q$::jsonb, 150, 80, 26),
  ($q$nightmare-legend$q$, $q$Lenda dos Dados$q$, $q$Derrote os 7 bosses do Modo Pesadelo. Desbloqueia o título Lenda dos Dados.$q$, $q$crown$q$, $q$legendary$q$, $q${"type":"bosses_all","boss_ids":["the-sovereign-nightmare","python-final-nightmare","powerbi-final-nightmare","portfolio-boss-nightmare","project-final-nightmare","interview-boss-nightmare","career-final-nightmare"]}$q$::jsonb, 500, 300, 27),
  ($q$first-project$q$, $q$First Project$q$, $q$Conclua seu primeiro projeto.$q$, $q$hammer$q$, $q$rare$q$, $q${"type":"projects_completed","gte":1}$q$::jsonb, 50, 30, 28),
  ($q$first-github$q$, $q$First GitHub Project$q$, $q$Publique um projeto no GitHub.$q$, $q$git$q$, $q$rare$q$, $q${"type":"projects_published","gte":1}$q$::jsonb, 50, 30, 29),
  ($q$portfolio-creator$q$, $q$Portfolio Creator$q$, $q$Publique 3 projetos.$q$, $q$gem$q$, $q$epic$q$, $q${"type":"projects_published","gte":3}$q$::jsonb, 150, 80, 30),
  ($q$python-master$q$, $q$Python Master$q$, $q$Conclua todas as fases da Python Forest.$q$, $q$leaf$q$, $q$legendary$q$, $q${"type":"campaign_completed","campaign_id":"python-forest"}$q$::jsonb, 300, 150, 31),
  ($q$powerbi-master$q$, $q$Power BI Master$q$, $q$Conclua todas as fases de Power BI City.$q$, $q$chart$q$, $q$legendary$q$, $q${"type":"campaign_completed","campaign_id":"powerbi-city"}$q$::jsonb, 300, 150, 32),
  ($q$project-master$q$, $q$Master Builder$q$, $q$Conclua todas as fases do Project Realm.$q$, $q$hammer$q$, $q$legendary$q$, $q${"type":"campaign_completed","campaign_id":"project-realm"}$q$::jsonb, 300, 150, 33),
  ($q$english-master$q$, $q$Fluent Analyst$q$, $q$Conclua todas as fases do English World.$q$, $q$globe$q$, $q$legendary$q$, $q${"type":"campaign_completed","campaign_id":"english-world"}$q$::jsonb, 300, 150, 34),
  ($q$career-master$q$, $q$Ready to Hire$q$, $q$Conclua todas as fases do Career Realm.$q$, $q$briefcase$q$, $q$legendary$q$, $q${"type":"campaign_completed","campaign_id":"career-realm"}$q$::jsonb, 300, 150, 35),
  ($q$first-pandas$q$, $q$First DataFrame$q$, $q$Complete a primeira missão de DataFrames na Python Forest.$q$, $q$leaf$q$, $q$common$q$, $q${"type":"mission_completed","mission_id":"py-dataframes-m1"}$q$::jsonb, 20, 15, 36),
  ($q$first-dax$q$, $q$First Measure$q$, $q$Complete a primeira missão de DAX em Power BI City.$q$, $q$chart$q$, $q$common$q$, $q${"type":"mission_completed","mission_id":"pbi-dax-basics-m1"}$q$::jsonb, 20, 15, 37),
  ($q$first-email$q$, $q$Inbox Zero$q$, $q$Complete a primeira missão de e-mails no English World.$q$, $q$mail$q$, $q$common$q$, $q${"type":"mission_completed","mission_id":"en-emails-m1"}$q$::jsonb, 20, 15, 38),
  ($q$boss-5$q$, $q$Caçador de Guardiões$q$, $q$Derrote 5 bosses.$q$, $q$skull$q$, $q$rare$q$, $q${"type":"bosses_defeated","gte":5}$q$::jsonb, 80, 40, 39),
  ($q$boss-10$q$, $q$Conquistador$q$, $q$Derrote 10 bosses.$q$, $q$flag$q$, $q$epic$q$, $q${"type":"bosses_defeated","gte":10}$q$::jsonb, 120, 60, 40),
  ($q$boss-20$q$, $q$Lenda do Reino$q$, $q$Derrote 20 bosses.$q$, $q$skull$q$, $q$epic$q$, $q${"type":"bosses_defeated","gte":20}$q$::jsonb, 200, 100, 41),
  ($q$final-boss$q$, $q$Final Boss$q$, $q$Derrote o guardião final de cada território e conquiste o First Data Job.$q$, $q$crown$q$, $q$legendary$q$, $q${"type":"bosses_all","boss_ids":["the-sovereign","python-final-boss","powerbi-final-boss","portfolio-boss","project-final-boss","interview-boss","career-final-boss"]}$q$::jsonb, 1000, 500, 42)
on conflict (id) do update set name = excluded.name, description = excluded.description, icon = excluded.icon, rarity = excluded.rarity, condition = excluded.condition, xp_reward = excluded.xp_reward, coin_reward = excluded.coin_reward, sort_order = excluded.sort_order;

insert into public.inventory_items (id, name, description, icon, price_coins, slot, rarity, unique_item, obtain, min_level, effect) values
  ($q$streak-shield$q$, $q$Streak Shield$q$, $q$Protege sua sequência em um dia sem estudo. É usado automaticamente.$q$, $q$shield$q$, 80, null, null, false, $q$shop$q$, 1, $q${"kind":"streak_shield","starter":1}$q$::jsonb),
  ($q$hint-token$q$, $q$Hint Token$q$, $q$Libera uma dica de boss sem gastar moedas.$q$, $q$bulb$q$, 40, null, null, false, $q$shop$q$, 1, $q${"kind":"hint_token","starter":1}$q$::jsonb),
  ($q$xp-boost$q$, $q$XP Boost$q$, $q$+50% de XP por 24 horas a partir da ativação.$q$, $q$bolt$q$, 120, null, null, false, $q$shop$q$, 1, $q${"kind":"xp_boost","hours":24,"starter":0}$q$::jsonb),
  ($q$arma-lamina-estudante$q$, $q$Lâmina de Estudante$q$, $q$Simples, afiada e honesta. Toda jornada começa com uma.$q$, $q$sword$q$, 150, $q$arma$q$, $q$common$q$, true, $q$shop$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$arma-cajado-select$q$, $q$Cajado do SELECT$q$, $q$Aponta exatamente as colunas que você pediu, e nenhuma a mais.$q$, $q$wand$q$, 400, $q$arma$q$, $q$rare$q$, true, $q$shop$q$, 10, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$arma-espada-join$q$, $q$Espada do JOIN$q$, $q$Duas lâminas que só cortam onde as chaves se encontram.$q$, $q$swords$q$, 900, $q$arma$q$, $q$epic$q$, true, $q$shop$q$, 15, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$arma-martelo-soberano$q$, $q$Martelo do Soberano$q$, $q$Forjado nas Janelas do reino: nenhum dado escapa do seu golpe.$q$, $q$hammer$q$, 2000, $q$arma$q$, $q$legendary$q$, true, $q$shop$q$, 26, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$arma-adaga-where$q$, $q$Adaga do WHERE$q$, $q$Espólio de chefe. Filtra o que importa em um único corte.$q$, $q$sword$q$, null, $q$arma$q$, $q$rare$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$arma-machado-group$q$, $q$Machado do GROUP BY$q$, $q$Espólio de chefe. Divide a pilha em grupos e conta cada um.$q$, $q$axe$q$, null, $q$arma$q$, $q$rare$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$arma-lanca-janela$q$, $q$Lança da Janela$q$, $q$Espólio épico. Enxerga a linha anterior e a seguinte ao mesmo tempo.$q$, $q$swords$q$, null, $q$arma$q$, $q$epic$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$arma-lamina-primeiro-emprego$q$, $q$Lâmina do Primeiro Emprego$q$, $q$Espólio lendário. Dizem que ela abre qualquer porta de entrevista.$q$, $q$sword$q$, null, $q$arma$q$, $q$legendary$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$armadura-tunica-aprendiz$q$, $q$Túnica de Aprendiz$q$, $q$Tecido leve, bolsos fundos e manchas de café.$q$, $q$shirt$q$, 150, $q$armadura$q$, $q$common$q$, true, $q$shop$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$armadura-colete-dados$q$, $q$Colete de Dados$q$, $q$Costurado com planilhas limpas. Protege contra dados sujos.$q$, $q$shirt$q$, 400, $q$armadura$q$, $q$rare$q$, true, $q$shop$q$, 10, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$armadura-indices$q$, $q$Armadura de Índices$q$, $q$Cada placa aponta para a próxima: nenhuma busca percorre tudo.$q$, $q$shield$q$, 900, $q$armadura$q$, $q$epic$q$, true, $q$shop$q$, 15, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$armadura-couraca-normalizada$q$, $q$Couraça Normalizada$q$, $q$Sem redundância e sem fraquezas: a terceira forma normal em aço.$q$, $q$shield$q$, 2000, $q$armadura$q$, $q$legendary$q$, true, $q$shop$q$, 26, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$armadura-manto-nevoa$q$, $q$Manto da Névoa$q$, $q$Espólio de chefe. Esconde o jogador de números inesperados.$q$, $q$ghost$q$, null, $q$armadura$q$, $q$rare$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$armadura-gibao-pandas$q$, $q$Gibão de Pandas$q$, $q$Espólio de chefe. Feito de DataFrames bem arrumados.$q$, $q$shirt$q$, null, $q$armadura$q$, $q$rare$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$armadura-cristal-cte$q$, $q$Armadura de Cristal CTE$q$, $q$Espólio épico. Cada camada é uma consulta que nomeia a próxima.$q$, $q$shield$q$, null, $q$armadura$q$, $q$epic$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$armadura-veste-data-master$q$, $q$Veste do Data Master$q$, $q$Espólio lendário. Só aparece para quem domina os três reinos.$q$, $q$crown$q$, null, $q$armadura$q$, $q$legendary$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$botas-viajante$q$, $q$Botas de Viajante$q$, $q$Gastas nas pontas, prontas para a trilha de SQL.$q$, $q$footprints$q$, 150, $q$botas$q$, $q$common$q$, true, $q$shop$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$botas-pipeline$q$, $q$Botas do Pipeline$q$, $q$Cada passo leva ao seguinte, sem tropeçar no anterior.$q$, $q$footprints$q$, 400, $q$botas$q$, $q$rare$q$, true, $q$shop$q$, 10, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$botas-cache$q$, $q$Botas Velozes do Cache$q$, $q$Lembram o caminho e não pedem a mesma rota duas vezes.$q$, $q$zap$q$, 900, $q$botas$q$, $q$epic$q$, true, $q$shop$q$, 15, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$botas-vento-eterno$q$, $q$Botas do Vento Eterno$q$, $q$Passam por qualquer campo sem deixar rastro de erro.$q$, $q$bird$q$, 2000, $q$botas$q$, $q$legendary$q$, true, $q$shop$q$, 26, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$botas-sandalias-scroll$q$, $q$Sandálias do Scroll$q$, $q$Espólio de chefe. Descem a página sem pressa e sem perder a linha.$q$, $q$footprints$q$, null, $q$botas$q$, $q$rare$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$botas-pantano-antigo$q$, $q$Botas do Pântano Antigo$q$, $q$Espólio de chefe. Atravessam dados sujos sem afundar.$q$, $q$footprints$q$, null, $q$botas$q$, $q$rare$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$botas-eteras$q$, $q$Botas Etéreas$q$, $q$Espólio épico. Flutuam sobre qualquer duplicata.$q$, $q$ghost$q$, null, $q$botas$q$, $q$epic$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$botas-marcha-incansavel$q$, $q$Botas da Marcha Incansável$q$, $q$Espólio lendário. Um dia de cada vez, todos os dias.$q$, $q$flame$q$, null, $q$botas$q$, $q$legendary$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$anel-latao$q$, $q$Anel de Latão$q$, $q$Barato, mas já diz que você tem uma jornada.$q$, $q$circle-dot$q$, 150, $q$anel$q$, $q$common$q$, true, $q$shop$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$anel-chave-primaria$q$, $q$Anel da Chave Primária$q$, $q$Único no reino: nenhum outro anel carrega o mesmo número.$q$, $q$key$q$, 400, $q$anel$q$, $q$rare$q$, true, $q$shop$q$, 10, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$anel-safira$q$, $q$Anel de Safira$q$, $q$A pedra muda de tom conforme o gráfico que você está lendo.$q$, $q$gem$q$, 900, $q$anel$q$, $q$epic$q$, true, $q$shop$q$, 15, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$anel-infinito$q$, $q$Anel do Infinito$q$, $q$Um laço sem fim, como um loop que você sabe quando parar.$q$, $q$infinity$q$, 2000, $q$anel$q$, $q$legendary$q$, true, $q$shop$q$, 26, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$anel-foreign-key$q$, $q$Anel da Chave Estrangeira$q$, $q$Espólio de chefe. Aponta sempre para o anel de outro dono.$q$, $q$key$q$, null, $q$anel$q$, $q$rare$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$anel-mediana$q$, $q$Anel da Mediana$q$, $q$Espólio de chefe. Ignora os extremos e fica no meio justo.$q$, $q$circle-dot$q$, null, $q$anel$q$, $q$rare$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$anel-esmeralda-grupo$q$, $q$Anel de Esmeralda$q$, $q$Espólio épico. Agrupa tudo o que brilha com a mesma cor.$q$, $q$gem$q$, null, $q$anel$q$, $q$epic$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$anel-ouroboros$q$, $q$Anel do Ouroboros$q$, $q$Espólio lendário. Uma recursão que termina bem.$q$, $q$infinity$q$, null, $q$anel$q$, $q$legendary$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$amuleto-madeira$q$, $q$Amuleto de Madeira$q$, $q$Entalhado à mão, com a primeira consulta que você escreveu.$q$, $q$leaf$q$, 150, $q$amuleto$q$, $q$common$q$, true, $q$shop$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$amuleto-bussola$q$, $q$Amuleto da Bússola$q$, $q$Aponta para a próxima missão, mesmo em dia nublado.$q$, $q$compass$q$, 400, $q$amuleto$q$, $q$rare$q$, true, $q$shop$q$, 10, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$amuleto-lua-dados$q$, $q$Amuleto da Lua de Dados$q$, $q$Cheia de registros, vazia de ruído.$q$, $q$moon$q$, 900, $q$amuleto$q$, $q$epic$q$, true, $q$shop$q$, 15, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$amuleto-sol-dashboard$q$, $q$Amuleto do Sol do Dashboard$q$, $q$Ilumina o que importa e esconde o que só enfeita.$q$, $q$sun$q$, 2000, $q$amuleto$q$, $q$legendary$q$, true, $q$shop$q$, 26, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$amuleto-trevo$q$, $q$Trevo do Join Certo$q$, $q$Espólio de chefe. Raro: poucos acertam o join de primeira.$q$, $q$clover$q$, null, $q$amuleto$q$, $q$rare$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$amuleto-coracao-bosque$q$, $q$Coração do Bosque$q$, $q$Espólio de chefe. Bate no ritmo de um loop bem escrito.$q$, $q$heart$q$, null, $q$amuleto$q$, $q$rare$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$amuleto-olho-auditor$q$, $q$Olho do Auditor$q$, $q$Espólio épico. Vê o total que não bate antes de todo mundo.$q$, $q$eye$q$, null, $q$amuleto$q$, $q$epic$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$amuleto-estrela-guilda$q$, $q$Estrela da Guilda$q$, $q$Espólio lendário. Entregue a quem conclui o que começa.$q$, $q$star$q$, null, $q$amuleto$q$, $q$legendary$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$reliquia-pergaminho$q$, $q$Pergaminho Antigo$q$, $q$A primeira anotação de todo estudante: "volte aqui amanhã".$q$, $q$scroll$q$, 150, $q$reliquia$q$, $q$common$q$, true, $q$shop$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$reliquia-cristal-consulta$q$, $q$Cristal de Consulta$q$, $q$Mostra o plano de execução de qualquer pergunta.$q$, $q$gem$q$, 400, $q$reliquia$q$, $q$rare$q$, true, $q$shop$q$, 10, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$reliquia-ampulheta$q$, $q$Ampulheta da Ofensiva$q$, $q$A areia só cai se você continuar voltando.$q$, $q$hourglass$q$, 900, $q$reliquia$q$, $q$epic$q$, true, $q$shop$q$, 15, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$reliquia-coroa-lenda$q$, $q$Coroa da Lenda dos Dados$q$, $q$Reservada a quem já conheceu todos os reinos.$q$, $q$crown$q$, 2000, $q$reliquia$q$, $q$legendary$q$, true, $q$shop$q$, 26, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$reliquia-lente$q$, $q$Lente do Detalhe$q$, $q$Espólio de chefe. Revela a coluna que todos esqueceram de checar.$q$, $q$glasses$q$, null, $q$reliquia$q$, $q$rare$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$reliquia-grimorio-menor$q$, $q$Grimório Menor$q$, $q$Espólio de chefe. Cada página revisada vale uma caixa a mais.$q$, $q$book$q$, null, $q$reliquia$q$, $q$rare$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$reliquia-telescopio$q$, $q$Telescópio dos Padrões$q$, $q$Espólio épico. Mostra a tendência antes de ela virar manchete.$q$, $q$telescope$q$, null, $q$reliquia$q$, $q$epic$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$reliquia-pedra-filosofal$q$, $q$Pedra Filosofal dos Dados$q$, $q$Espólio lendário. Transforma ruído em decisão.$q$, $q$sparkles$q$, null, $q$reliquia$q$, $q$legendary$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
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

delete from public.default_rewards;
insert into public.default_rewards (name, description, cost, category, icon) values
  ($q$Comer algo que gosto$q$, $q$Um lanche especial sem culpa.$q$, 60, $q$comida$q$, $q$burger$q$),
  ($q$1 hora de videogame$q$, $q$Uma hora inteira de jogo.$q$, 80, $q$lazer$q$, $q$gamepad$q$),
  ($q$Café especial$q$, $q$Aquele café da cafeteria favorita.$q$, 40, $q$comida$q$, $q$coffee$q$),
  ($q$Cinema$q$, $q$Um filme no cinema.$q$, 200, $q$lazer$q$, $q$film$q$),
  ($q$Sair para comer$q$, $q$Jantar fora em um lugar que você gosta.$q$, 300, $q$comida$q$, $q$pizza$q$);

select private.reconcile_stage_progress();

do $$ begin if to_regprocedure('private.open_inserted_stages()') is not null then perform private.open_inserted_stages(); end if; end $$;
commit;
