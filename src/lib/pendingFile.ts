/** A file added on the home page, handed to the first drop area that accepts it. Never leaves memory. */
let pending: File | null = null

export function setPendingFile(file: File | null) {
  pending = file
}

export function takePendingFile(accepts: (file: File) => boolean): File | null {
  if (!pending || !accepts(pending)) return null
  const file = pending
  pending = null
  return file
}
