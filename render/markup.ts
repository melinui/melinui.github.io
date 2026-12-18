// Turning content text into safe HTML.

/** Escapes text for use in HTML text or a double-quoted attribute. */
export function escape(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Text with a little inline formatting, for paragraphs and captions.
 * Everything is escaped first (so raw HTML in the JSON shows as text), then:
 *   **bold**          -> <strong>bold</strong>
 *   *italic*          -> <em>italic</em>
 *   [text](address)   -> <a href="address">text</a>
 */
export function inline(text: string): string {
  return escape(text)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>");
}

/** Two-digit number: 1 -> "01". */
export const pad2 = (n: number): string => String(n).padStart(2, "0");

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** "2024-08" -> "August 2024". The format is checked when content loads. */
export function monthYear(date: string): string {
  const [year, month] = date.split("-");
  return `${MONTHS[Number(month) - 1]} ${year}`;
}
