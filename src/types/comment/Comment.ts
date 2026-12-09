export type CommentCategory =
  | 'Visto bueno'
  | 'Aprobado con observaciones'
  | 'Rechazado'

export const COMMENT_CATEGORIES: readonly CommentCategory[] = [
  'Visto bueno',
  'Aprobado con observaciones',
  'Rechazado',
]

/** Largo máximo del texto de un comentario, el del backend. */
export const COMMENT_MAX_LENGTH = 5000

export type CommentAuthor = {
  id: number
  name: string
  /** Nombre legible del rol, por ejemplo "Dirección". */
  role: string
}

export type Comment = {
  id: string
  proposalId: string
  text: string
  category: CommentCategory
  /** Documento al que se refiere el comentario, si aplica. */
  documentName?: string
  /** `uuid_archivo` del documento al que se refiere el comentario, si aplica. */
  documentUuid?: string
  /** Fecha de creación en formato ISO 8601. */
  createdAt: string
  author: CommentAuthor
}

export type NewCommentInput = {
  text: string
  category: CommentCategory
  documentName?: string
  /** `uuid_archivo` del documento relacionado, el que se envía al backend. */
  documentUuid?: string
}

/** Opción del selector "Documento relacionado". */
export type CommentDocumentOption = {
  /** `uuid_archivo` del documento. */
  uuid: string
  name: string
}
