/**
 * Card ID for use in card detail URLs (backend format).
 * Puts double dash before the last number (card number or variant) so the server accepts the request.
 * Examples:
 *   "pokemon-base-set-v1.0-chansey-55-3" -> "pokemon-base-set-v1.0-chansey-55--3" (double dash before variant)
 *   "pokemon-base-set-v1.0-chansey-55"    -> "pokemon-base-set-v1.0-chansey--55"  (double dash before card number)
 */
export function canonicalCardIdForUrl(cardId: string): string {
  if (!cardId) return cardId;
  // Already ends with -- before trailing number(s)
  if (cardId.match(/--\d+$/)) return cardId;
  // Ends with -cardNumber-variant: put double dash before variant (-55-3 -> -55--3)
  if (cardId.match(/-\d+-\d+$/)) {
    return cardId.replace(/-(\d+)-(\d+)$/, '-$1--$2');
  }
  // Ends with single -number: put double dash before it (-55 -> --55)
  return cardId.replace(/-(\d+)$/, '--$1');
}
