import { httpClient } from './http/httpClient'
import type { DashboardSummary } from '../types/dashboard/DashboardSummary'

const SUMMARY_FIELDS = [
  'activeProposals',
  'inReview',
  'approvedThisYear',
  'year',
  'recentComments',
  'recentCommentsDays',
] as const

/** Indicadores del tablero. Lanza `Error` si la respuesta no trae todos los números. */
export async function getDashboardSummary(signal?: AbortSignal): Promise<DashboardSummary> {
  const data = await httpClient.getJson<Record<string, unknown>>('/dashboard/summary', signal)

  for (const field of SUMMARY_FIELDS) {
    if (typeof data?.[field] !== 'number' || !Number.isFinite(data[field])) {
      throw new Error('La respuesta del resumen no tiene el formato esperado.')
    }
  }

  return data as DashboardSummary
}
