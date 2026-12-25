// Backups are small JSON files holding every picture's progress.
const APP = 'razzle-dazzle';

export function makeBackup(versions) {
  const records = versions.filter(v => v.order.length || v.finishedAt)
    .map(({ key, mark, order, selected, finishedAt, updated }) => ({ id: key, mark, order, selected, finishedAt, updated }));
  return JSON.stringify({ app: APP, format: 1, savedAt: new Date().toISOString(), records });
}

// Hands the file over: the share sheet on phones (choose "Save to Files"), a download elsewhere.
// Returns false when the person changes their mind.
export async function deliver(text) {
  const now = new Date(), two = n => String(n).padStart(2, '0');
  const day = `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`; // the local date
  const file = new File([text], `${APP}-${day}.json`, { type: 'application/json' });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return true;
    } catch (err) {
      if (err.name === 'AbortError') return false;
      // Sharing isn't allowed here, so download instead.
    }
  }
  const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: file.name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  return true;
}

// Merges a backup into the current progress. Whichever copy is further along wins, so an old
// backup can't undo anything. Returns the versions that changed; throws if the file isn't ours.
export function mergeBackup(text, versions) {
  const data = JSON.parse(text);
  if (data?.app !== APP || !Array.isArray(data.records)) throw new Error('Not a backup');
  if (data.format !== 1) throw new Error('Unknown backup format');
  const changed = [];
  for (const r of data.records) {
    const v = versions.find(q => q.key === r?.id);
    if (!v) continue;
    let touched = false;
    if (!v.finishedAt && Number.isFinite(r.finishedAt)) { v.finishedAt = r.finishedAt; touched = true; }
    const total = v.pieces.length, order = Array.isArray(r.order) ? r.order : [];
    const sound = r.mark === v.mark && new Set(order).size === order.length && order.every(i => Number.isInteger(i) && i >= 0 && i < total);
    if (sound && order.length > v.order.length) {
      v.order = [...order];
      v.placed.fill(0);
      for (const i of order) v.placed[i] = 1;
      v.selected = Number.isInteger(r.selected) && v.types[r.selected] ? r.selected : 0;
      touched = true;
    }
    if (touched) changed.push(v);
  }
  return changed;
}
