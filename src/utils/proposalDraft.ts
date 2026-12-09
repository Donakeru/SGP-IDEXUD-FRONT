import type { FormValues } from '../types/proposal/FormValues'

/** Clave en `sessionStorage` del borrador de "Nueva propuesta". */
export const PROPOSAL_DRAFT_KEY = 'sgp:proposal-draft'

const FORM_FIELDS: readonly (keyof FormValues)[] = [
  'applicantType',
  'organizationName',
  'nit',
  'contactName',
  'role',
  'email',
  'phone',
  'title',
  'proposalType',
  'description',
  'justification',
  'startDate',
]

type StoredDraft = {
  /** Usuario que guardó el borrador; otro usuario no lo recibe. */
  userId: number
  values: FormValues
}

/**
 * Guarda los valores del formulario (sin archivos) en `sessionStorage`.
 * Devuelve `false` si el navegador no permite guardar.
 */
export function saveProposalDraft(userId: number, values: FormValues) {
  try {
    const draft: StoredDraft = { userId, values }

    window.sessionStorage.setItem(PROPOSAL_DRAFT_KEY, JSON.stringify(draft))
    return true
  } catch {
    return false
  }
}

/** Borrador del usuario, o `null` si no hay uno válido. */
export function loadProposalDraft(userId: number): FormValues | null {
  try {
    const raw = window.sessionStorage.getItem(PROPOSAL_DRAFT_KEY)

    if (!raw) {
      return null
    }

    const draft: unknown = JSON.parse(raw)

    if (typeof draft !== 'object' || draft === null) {
      return null
    }

    const { userId: draftUserId, values } = draft as Partial<StoredDraft>

    if (draftUserId !== userId || typeof values !== 'object' || values === null) {
      return null
    }

    const stored = values as Record<string, unknown>

    if (!FORM_FIELDS.every((field) => typeof stored[field] === 'string')) {
      return null
    }

    return Object.fromEntries(FORM_FIELDS.map((field) => [field, stored[field]])) as FormValues
  } catch {
    return null
  }
}

/** Borra el borrador. Se usa al enviar la propuesta y al cerrar sesión. */
export function clearProposalDraft() {
  try {
    window.sessionStorage.removeItem(PROPOSAL_DRAFT_KEY)
  } catch {
    // Sin acceso a sessionStorage no hay nada que borrar.
  }
}
