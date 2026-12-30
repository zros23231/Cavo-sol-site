type Watcher = EventTarget & { destroy(): void }

/** Back on an Android phone closes what lies open on the page (the menu, a letter, a large picture), as it does in any app; without
 *  this it left the page, and whoever had come from a search or a post was gone. Chrome tells it through a CloseWatcher; where there
 *  is none, nothing changes. Returned is what to call when the thing has been closed in another way: a watcher left behind would
 *  swallow the next Back. */
export function onBack(close: () => void) {
  const W = (window as unknown as { CloseWatcher?: new () => Watcher }).CloseWatcher
  if (!W) return () => {}
  const w = new W()
  w.addEventListener('close', close)
  return () => w.destroy()
}
