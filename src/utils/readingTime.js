/**
 * Reading Time Calculator
 * Strips HTML tags from content and estimates reading time
 * at 200 words per minute (average for Indian English readers).
 * Returns a minimum of 1 minute.
 */
export function calculateReadingTime(htmlContent) {
  if (!htmlContent) return 1;

  // Strip HTML tags
  const text = htmlContent.replace(/<[^>]+>/g, " ");

  // Normalize whitespace and count words
  const words = text
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter((word) => word.length > 0);

  const wordsPerMinute = 200;
  const minutes = Math.ceil(words.length / wordsPerMinute);

  return Math.max(1, minutes);
}

/**
 * Formats reading time as a display string.
 * e.g. "1 min read" or "8 min read"
 */
export function formatReadingTime(minutes) {
  return `${minutes} min read`;
}
