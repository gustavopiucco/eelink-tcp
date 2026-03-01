/**
 * Utility function to convert Unix Timestamp (seconds) to a readable date string.
 * @param {number} timestamp - Unix timestamp in seconds (4-byte BE integer)
 * @returns {string} - Formatted date string
 */
export function toDateTime(timestamp: number): string {
  if (timestamp === 0) return "N/A (Timestamp is 0)";
  // Convert seconds to milliseconds
  const date = new Date(timestamp * 1000);
  return date.toISOString();
}

export default toDateTime;
