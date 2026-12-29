// Copy buttons for the Ads Manager text.
document.querySelectorAll('[data-copy]').forEach(b => b.onclick = async () => {
  let ok = true;
  try { await navigator.clipboard.writeText(b.dataset.copy); } catch { const t = document.createElement('textarea'); t.value = b.dataset.copy; document.body.append(t); t.select(); ok = document.execCommand('copy'); t.remove(); b.focus(); }
  b.textContent = ok ? 'Copied' : 'Select and copy'; setTimeout(() => b.textContent = 'Copy', 1600);
});
