import { COMMENT_MAX_LENGTH, type Comment } from '../types/comment/Comment'
import { formatDateTime } from './date'

/** Caracteres del comentario original que se citan. */
export const REPLY_QUOTE_LENGTH = 120

const REPLY_PREFIX = 'En respuesta a '

/**
 * Texto propio de un comentario: si ya era una respuesta, sin su cita inicial
 * (así la nueva cita no repite la anterior).
 */
function getOwnText(text: string) {
  if (text.startsWith(REPLY_PREFIX)) {
    const separator = text.indexOf('\n\n')
    const own = separator === -1 ? '' : text.slice(separator + 2).trim()

    if (own) {
      return own
    }
  }

  return text
}

/**
 * Cita para responder a un comentario:
 * `En respuesta a {autor} ({fecha}): "{primeros 120 caracteres}"`, una línea en
 * blanco y el cursor listo para escribir. La cita ocupa como máximo `maxLength`
 * caracteres (si hace falta se acorta el extracto); devuelve `''` si ni la
 * cabecera cabe.
 */
export function buildReplyQuote(comment: Comment, maxLength = COMMENT_MAX_LENGTH) {
  const header = `${REPLY_PREFIX}${comment.author.name} (${formatDateTime(comment.createdAt)}): "`
  const footer = '"\n\n'
  // Se reserva 1 carácter para los puntos suspensivos.
  const budget = Math.min(REPLY_QUOTE_LENGTH, maxLength - header.length - footer.length - 1)

  if (budget < 1) {
    return ''
  }

  const text = getOwnText(comment.text).replace(/\s+/g, ' ').trim()
  const excerpt =
    text.length > budget ? `${text.slice(0, budget).trimEnd()}…` : text

  return `${header}${excerpt}${footer}`
}
