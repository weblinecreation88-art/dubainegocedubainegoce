// Boucle de génération du catalogue dans Google Flow (à exécuter dans l'onglet flow.google.com/project/...).
// Prérequis : mode Image · Nano Banana · 16:9 · x2 déjà sélectionnés dans Flow,
// et le serveur local scripts/flow-assets-server.py lancé sur le port 8765.
// Lance : window.__ccStart(['slug-a', 'slug-b'])  — état lisible dans window.__ccState.
(() => {
  const API = 'http://localhost:8765';
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const waitFor = async (fn, timeout = 60000, step = 500) => {
    const t0 = Date.now();
    while (Date.now() - t0 < timeout) {
      const v = fn();
      if (v) return v;
      await sleep(step);
    }
    throw new Error('timeout');
  };

  // Intercepte le sélecteur de fichier natif pour pouvoir lui fournir le flacon par script.
  if (!window.__ccHooked) {
    const orig = HTMLInputElement.prototype.click;
    window.__ccInputs = [];
    HTMLInputElement.prototype.click = function () {
      if (this.type === 'file') { window.__ccInputs.push(this); return; }
      return orig.call(this);
    };
    window.__ccHooked = true;
  }

  const btn = (label) => document.querySelector(`button[aria-label="${label}"]`);
  const dialog = () => [...document.querySelectorAll('[role=dialog]')].at(-1);
  const bigImgs = () => [...document.querySelectorAll('img')].filter((i) => i.naturalWidth >= 1000).map((i) => i.src);
  const progressShown = () => /\d+\s?%/.test(document.querySelector('main')?.innerText || '');
  const quotaHit = () => /quota|limite (quotidienne|atteinte)|réessayez plus tard|try again later|limit reached/i.test(document.body.innerText);

  async function one(item, log) {
    const file = `${item.slug}.jpg`;
    // 1. repartir d'un prompt vide
    btn('Effacer le prompt')?.click();
    await sleep(500);
    // 2. importer le flacon comme ingrédient
    btn('Ajouter des ingrédients au champ du prompt').click();
    await waitFor(() => dialog() && btn('Importer un élément multimédia'));
    window.__ccInputs.length = 0;
    btn('Importer un élément multimédia').click();
    const input = await waitFor(() => window.__ccInputs.at(-1) || document.querySelector('input[type=file]'));
    const blob = await (await fetch(`${API}/${file}`)).blob();
    const dt = new DataTransfer();
    dt.items.add(new File([blob], file, { type: 'image/jpeg' }));
    input.files = dt.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
    const pick = await waitFor(() => {
      const d = dialog();
      if (!d || /Importation en cours/.test(d.innerText)) return null;
      return [...d.querySelectorAll('button')].find((b) => b.innerText.includes(file));
    }, 90000);
    pick.click();
    await sleep(1200);
    // 3. saisir le prompt
    const box = await waitFor(() => document.querySelector('[contenteditable=true], [role=textbox][aria-label="Que voulez-vous créer ?"]'));
    box.focus();
    document.execCommand('insertText', false, item.prompt);
    await sleep(600);
    if ((box.innerText || '').length < item.prompt.length * 0.9) throw new Error('prompt non saisi');
    // 4. générer
    const before = new Set(bigImgs());
    btn('Lancer la génération').click();
    log('génération lancée');
    await sleep(8000);
    const fresh = await waitFor(() => {
      if (quotaHit()) throw new Error('QUOTA');
      const n = bigImgs().filter((s) => !before.has(s));
      return n.length >= 2 && !progressShown() ? n.slice(0, 2) : null;
    }, 240000, 2000);
    // 5. enregistrer les deux variantes
    for (const [k, src] of fresh.entries()) {
      const b = await (await fetch(src)).blob();
      await fetch(`${API}/save/${item.slug}-${k + 1}.webp`, { method: 'POST', body: b });
    }
  }

  window.__ccStart = async (slugs) => {
    const all = await (await fetch(`${API}/prompts.json`)).json();
    const items = slugs.map((s) => all.find((x) => x.slug === s)).filter(Boolean);
    const st = (window.__ccState = { total: items.length, done: [], failed: [], current: null, stopped: false, log: [] });
    for (const item of items) {
      if (st.stopped) break;
      st.current = item.slug;
      const log = (m) => st.log.push(`${new Date().toLocaleTimeString()} ${item.slug}: ${m}`);
      try {
        await one(item, log);
        st.done.push(item.slug);
        log('ok');
      } catch (e) {
        log('ERREUR ' + e.message);
        st.failed.push(item.slug);
        if (e.message === 'QUOTA') { st.stopped = true; st.reason = 'quota'; break; }
        await sleep(3000);
      }
      if (st.log.length > 60) st.log.splice(0, st.log.length - 60);
    }
    st.current = null;
    st.finished = true;
  };
})();
