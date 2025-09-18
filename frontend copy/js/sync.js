// Mock sync: posts unsynced records to a demo endpoint.
// In SIH demo you can replace URL with your backend endpoint.
// This example simply "marks" records as synced locally after a fake request.

async function syncRecordsUI(updateStatus) {
  updateStatus('Checking local records...');
  let records = await idbGetAll('records');
  // find unsynced ones (we set synced:false)
  let unsynced = records.filter(r => !r.synced);
  if (!unsynced.length) {
    updateStatus('All records already synced.');
    return;
  }
  updateStatus(`${unsynced.length} record(s) to sync...`);
  // simulate sending each record
  for (let r of unsynced) {
    updateStatus(`Syncing "${r.title}"...`);
    try {
      // In real: await fetch('/api/sync', {method:'POST', body:JSON.stringify(r)});
      await new Promise(res => setTimeout(res, 700)); // simulate network
      r.synced = true;
      r.syncedAt = new Date().toISOString();
      await idbPut('records', r);
      updateStatus(`Synced "${r.title}".`);
    } catch (e) {
      updateStatus('Sync failed: ' + e.message);
      return;
    }
  }
  updateStatus('Sync finished.');
}
