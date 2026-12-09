import { CheckIcon, ClockIcon, FolderIcon, ChatBubbleLeftIcon, PlusIcon } from '@heroicons/react/24/outline'
import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import Alert from '../../components/Alert'
import InformativeCard, {
  type InformativeCardData,
} from '../../components/InformativeCard'
import ProposalsTable from '../../components/ProposalsTable'
import Spinner from '../../components/Spinner'
import Can from '../../components/auth/Can'
import { getFirstName } from '../../auth/userDisplay'
import { useAuth } from '../../auth/useAuth'
import { getDashboardSummary } from '../../services/dashboardService'
import { HttpError, isAbortError } from '../../services/http/errors'
import type { DashboardSummary } from '../../types/dashboard/DashboardSummary'

type MetricIconName = 'folder' | 'clock' | 'check' | 'message'

const metricIcons: Record<MetricIconName, ReactNode> = {
  folder: <FolderIcon className="size-[18px]" strokeWidth={1.8} aria-hidden="true" />,
  clock: <ClockIcon className="size-[18px]" strokeWidth={1.8} aria-hidden="true" />,
  check: <CheckIcon className="size-[18px]" strokeWidth={1.8} aria-hidden="true" />,
  message: <ChatBubbleLeftIcon className="size-[18px]" strokeWidth={1.8} aria-hidden="true" />,
}

function buildCards(summary: DashboardSummary): InformativeCardData[] {
  const days = summary.recentCommentsDays

  return [
    {
      id: 'active-proposals',
      value: summary.activeProposals,
      label: 'Propuestas activas',
      icon: metricIcons.folder,
      variant: 'primary',
    },
    {
      id: 'in-review',
      value: summary.inReview,
      label: 'En revisión',
      icon: metricIcons.clock,
      variant: 'amber',
    },
    {
      id: 'approved',
      value: summary.approvedThisYear,
      label: `Aprobadas en ${summary.year}`,
      icon: metricIcons.check,
      variant: 'green',
    },
    {
      id: 'recent-comments',
      value: summary.recentComments,
      label: 'Comentarios recientes',
      description: `Últimos ${days} ${days === 1 ? 'día' : 'días'}`,
      icon: metricIcons.message,
      variant: 'slate',
    },
  ]
}

function getSummaryErrorMessage(error: unknown) {
  if (error instanceof HttpError) {
    return `No fue posible cargar los indicadores (${error.status}).`
  }

  return error instanceof Error ? error.message : 'No fue posible cargar los indicadores.'
}

export default function Home() {
  const { user } = useAuth()
  const firstName = user ? getFirstName(user.nombre) : ''
  const [summary, setSummary] = useState<DashboardSummary | null>(null)
  const [isLoadingSummary, setIsLoadingSummary] = useState(true)
  const [summaryError, setSummaryError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    const loadSummary = async () => {
      setIsLoadingSummary(true)
      setSummaryError(null)

      try {
        const response = await getDashboardSummary(controller.signal)

        if (!controller.signal.aborted) {
          setSummary(response)
        }
      } catch (error) {
        if (!controller.signal.aborted && !isAbortError(error)) {
          setSummary(null)
          setSummaryError(getSummaryErrorMessage(error))
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingSummary(false)
        }
      }
    }

    void loadSummary()

    return () => controller.abort()
  }, [attempt])

  return (
    <div className="mx-auto w-full max-w-[1216px] px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mb-[22px] flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
            Resumen general
          </span>
          <h1 className="mt-1 text-[25px] font-semibold leading-[33px] tracking-[-0.025em] text-ink">
            {firstName ? `Buenos días, ${firstName}` : 'Buenos días'}
          </h1>
          <p className="mt-1 text-xs text-muted">
            Este es el estado de las propuestas institucionales hoy.
          </p>
        </div>

        <Can capability="cargar_propuesta">
          <Link
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 text-[11px] font-semibold text-white shadow-[0_2px_4px_rgba(255,78,0,0.18)] transition-colors hover:bg-primary-hover"
            to="/dashboard/proposals/new"
          >
            <PlusIcon className="size-[17px]" strokeWidth={1.8} aria-hidden="true" />
            Nueva propuesta
          </Link>
        </Can>
      </div>

      {isLoadingSummary && (
        <div
          className="mb-[14px] flex min-h-[132px] items-center justify-center gap-2 rounded-lg border border-line bg-white p-4 text-xs text-muted shadow-[0_4px_14px_rgba(38,38,38,0.05)]"
          aria-busy="true"
        >
          <Spinner label="Cargando indicadores" />
          Cargando indicadores…
        </div>
      )}

      {!isLoadingSummary && summaryError && (
        <Alert
          open
          variant="danger"
          role="alert"
          placement="inline"
          className="mb-[14px]"
          title="No fue posible cargar los indicadores"
          description={summaryError}
          action={
            <button
              className="rounded-md border-0 bg-primary-soft px-2 py-1.5 text-[8px] font-semibold text-primary-strong"
              type="button"
              onClick={() => setAttempt((current) => current + 1)}
            >
              Reintentar
            </button>
          }
        />
      )}

      {!isLoadingSummary && summary && (
        <InformativeCard cards={buildCards(summary)} className="mb-[14px]" />
      )}
      <ProposalsTable title="Propuestas recientes" />
    </div>
  )
}
