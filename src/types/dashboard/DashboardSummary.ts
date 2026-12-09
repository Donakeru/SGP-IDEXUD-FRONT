/** Respuesta de `GET /dashboard/summary`. */
export type DashboardSummary = {
  activeProposals: number
  inReview: number
  approvedThisYear: number
  /** Año al que corresponde `approvedThisYear`. */
  year: number
  recentComments: number
  /** Ventana, en días, que cubre `recentComments`. */
  recentCommentsDays: number
}
