import { kingdomSql } from './kingdom.ts'
import { gatekeeperSql } from './gatekeeper.ts'
import { forestSql } from './forest.ts'
import { ledgerSql } from './ledger.ts'

/**
 * Practice datasets. Each one is a SQL script; the build also exports it as
 * JSON tables so Python exercises load the very same data into DataFrames.
 */
export const datasets: Record<string, { name: string; description: string; sql: string }> = {
  kingdom: {
    name: 'Registros de Eldoria',
    description: 'Lojas, vendedores, produtos, clientes e vendas do reino (jan-jun/2026).',
    sql: kingdomSql(),
  },
  gatekeeper: {
    name: 'Arquivos Partidos',
    description: 'Clientes, cidades, regiões e os pedidos separados dos arquivos do Norte e do Sul.',
    sql: gatekeeperSql(),
  },
  forest: {
    name: 'Floresta Viva',
    description: 'Dados brutos da floresta: registros com falhas para limpar, transformar e analisar com pandas.',
    sql: forestSql(),
  },
  ledger: {
    name: 'Livro-razão da Guilda',
    description: 'Clientes, itens, pedidos e pagamentos de dois sistemas antigos fundidos às pressas: duplicatas, chaves órfãs, textos e datas inconsistentes.',
    sql: ledgerSql(),
  },
}
