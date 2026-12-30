/** The browser's drawer for the homes a visitor has saved. */
export const SAVED = 'cs-homes'

// a browser can be told to keep nothing: then the saved homes stay as long as the page is open
let here: string[] = []

export const savedHomes = (): string[] => {
  try {
    const v = JSON.parse(localStorage.getItem(SAVED) ?? '[]')
    return Array.isArray(v) ? v : []
  } catch {
    return here
  }
}

export const keepHomes = (ids: string[]) => {
  here = ids
  try {
    localStorage.setItem(SAVED, JSON.stringify(ids))
  } catch {}
}
