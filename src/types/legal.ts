/**
 * Блок контента юридического документа.
 *
 * - `p` — параграф (с опциональным жирным начертанием целиком);
 * - `ol` — нумерованный список (с опциональным начальным номером);
 * - `ul` — маркированный список.
 */
export type LegalBlock =
  | { type: 'p'; text: string; strong?: boolean }
  | { type: 'ol'; items: string[]; start?: number }
  | { type: 'ul'; items: string[] }

/**
 * Раздел документа: заголовок и блоки контента.
 */
export type LegalSection = {
  title: string
  blocks: LegalBlock[]
}

/**
 * Юридический документ: заголовок, вводный текст и разделы для аккордеона.
 */
export type LegalDocument = {
  title: string
  intro: LegalBlock[]
  sections: LegalSection[]
}
