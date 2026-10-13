# Documentação do DataQuest

- `LOG.md`: histórico das etapas e decisões. Comece por aqui.
- `SPECS.md`: especificação técnica.
- `publicacao/`: passo a passo de publicação (`publicar-tudo.md` cobre as Etapas 1 a 8; um guia por etapa).
- `referencia/`: a Especificação Mestra (.docx e texto) e a planilha de exercícios.

Para continuar o projeto em outro chat: leia `LOG.md`, depois a Especificação Mestra. O conteúdo vive em `content/` e é transformado em `supabase/seed.sql` por `npm run content:build`. Testes: `scripts/test-db.sh`, `scripts/test-upgrade.sh` e `scripts/ui-check/run.sh`.
