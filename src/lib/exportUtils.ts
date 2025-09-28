// This function is used to copy text to the clipboard.
// Other export functions have been removed as they are no longer required.
export function copyToClipboard(text: string): Promise<void> {
  return navigator.clipboard.writeText(text)
}
