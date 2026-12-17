/** Longitud máxima de un valor serializado dentro de un mensaje de log. */
const MAX_LOG_VALUE_LENGTH = 300;

/**
 * Convierte cualquier valor en un texto corto y seguro para incluir en un log.
 * Evita fallar con referencias circulares y recorta textos muy largos
 * para no inundar los archivos de log.
 *
 * @param value Valor a describir.
 * @returns Representación textual, truncada si excede el límite.
 */
export function describeValue(value: unknown): string {
  let text: string;
  try {
    text = JSON.stringify(value) ?? String(value);
  } catch {
    text = '[valor no serializable]';
  }
  return text.length > MAX_LOG_VALUE_LENGTH
    ? `${text.slice(0, MAX_LOG_VALUE_LENGTH)}… (${text.length} caracteres)`
    : text;
}
