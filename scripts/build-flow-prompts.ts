/**
 * Génère un prompt Google Flow (Nano Banana, image 16:9) par parfum du catalogue,
 * sur le modèle des visuels « promo » : flacon réel au centre sur socle en marbre noir,
 * notes olfactives en ingrédients réels autour, décor de palais flouté, lumière dorée.
 *
 * Usage : npx tsx scripts/build-flow-prompts.ts
 * Sortie : docs/flow/prompts-catalogue.json et docs/flow/prompts-catalogue.md
 */
import { mkdirSync, writeFileSync } from 'fs';
import path from 'path';
import { getProducts } from '../src/lib/data';
import type { Product } from '../src/lib/types';

function extractNotesFromHtml(html: string) {
  const m = html.match(/Pyramide Olfactive[\s\S]*?<p>([\s\S]*?)<\/p>/i);
  if (!m) return null;
  const strongs = [...m[1].matchAll(/<strong>([^<]+)<\/strong>/g)].map((x) => x[1]).slice(1, 4);
  if (strongs.length < 3) return null;
  const split = (s: string) => s.split(',').map((t) => t.trim()).filter(Boolean);
  return { top: split(strongs[0]), heart: split(strongs[1]), base: split(strongs[2]) };
}

// Notes françaises → ingrédient visuel en anglais (le modèle les dessine mieux).
const NOTE_EN: Record<string, string> = {
  bergamote: 'bergamot halves', citron: 'sliced lemons', 'citron vert': 'fresh limes', mandarine: 'mandarins',
  orange: 'oranges', pamplemousse: 'pink grapefruit halves', néroli: 'neroli orange blossoms',
  'fleur d’oranger': 'orange blossoms', "fleur d'oranger": 'orange blossoms', pomme: 'red and green apples',
  poire: 'ripe pears', pêche: 'peaches', abricot: 'apricots', ananas: 'pineapple slices', mangue: 'diced mango',
  framboise: 'raspberries', fraise: 'strawberries', cerise: 'dark cherries', 'cassis': 'blackcurrants',
  'fruits rouges': 'red berries', prune: 'plums', datte: 'medjool dates', figue: 'cut figs', noix: 'walnuts',
  'noix de coco': 'coconut halves', coco: 'coconut halves', amande: 'almonds', pistache: 'pistachios',
  noisette: 'hazelnuts', praline: 'pralines', caramel: 'golden caramel drizzle', miel: 'honey dripping from a dipper',
  vanille: 'vanilla pods and orchids', 'fève tonka': 'tonka beans', tonka: 'tonka beans', chocolat: 'dark chocolate pieces',
  cacao: 'cacao pods and beans', café: 'roasted coffee beans', guimauve: 'marshmallows', 'barbe à papa': 'cotton candy clouds',
  sucre: 'sugar cubes', lait: 'a splash of milk', rhum: 'a glass of dark rum', cognac: 'a cognac glass',
  cannelle: 'cinnamon sticks', cardamome: 'green cardamom pods', safran: 'saffron threads', poivre: 'black peppercorns',
  'poivre rose': 'pink peppercorns', 'poivre noir': 'black peppercorns', gingembre: 'fresh ginger root',
  'clou de girofle': 'cloves', 'clous de girofle': 'cloves', muscade: 'nutmeg', anis: 'star anise', 'anis étoilé': 'star anise',
  lavande: 'lavender sprigs', menthe: 'fresh mint leaves', basilic: 'basil leaves', sauge: 'sage leaves',
  romarin: 'rosemary sprigs', thym: 'thyme', rose: 'red and pink roses', 'rose de damas': 'damask roses',
  'rose de turquie': 'red roses', jasmin: 'white jasmine flowers', 'jasmin sambac': 'jasmine sambac flowers',
  tubéreuse: 'tuberose flowers', iris: 'purple iris flowers', violette: 'violets', 'feuille de violette': 'violet leaves',
  pivoine: 'pink peonies', muguet: 'lily of the valley', magnolia: 'magnolia flowers', 'ylang-ylang': 'ylang-ylang flowers',
  freesia: 'freesias', orchidée: 'orchids', gardénia: 'gardenias', héliotrope: 'heliotrope flowers', lys: 'white lilies',
  géranium: 'geranium leaves', patchouli: 'patchouli leaves', vétiver: 'vetiver roots', cèdre: 'cedar wood blocks',
  santal: 'sandalwood pieces', 'bois de santal': 'sandalwood pieces', oud: 'dark agarwood oud chips', 'bois de oud': 'dark agarwood oud chips',
  bois: 'polished wood pieces', 'bois de gaïac': 'guaiac wood', 'bois ambré': 'amber wood', ambre: 'glowing amber resin chunks',
  'ambre gris': 'ambergris', ambroxan: 'glowing amber crystals', encens: 'frankincense resin with soft smoke',
  oliban: 'frankincense resin', myrrhe: 'myrrh resin', benjoin: 'benzoin resin', labdanum: 'labdanum resin',
  musc: 'soft white musk cotton', 'musc blanc': 'soft white cotton flowers', mousse: 'green moss',
  'mousse de chêne': 'oak moss', cuir: 'folded leather', tabac: 'dried tobacco leaves', 'feuille de tabac': 'dried tobacco leaves',
  'notes marines': 'splashing ocean water', 'notes aquatiques': 'water splashes', sel: 'sea salt crystals',
  'notes vertes': 'green leaves', herbe: 'fresh grass', thé: 'green tea leaves', 'thé noir': 'black tea leaves',
  épices: 'warm spices (cinnamon sticks, star anise, cloves)', litchi: 'fresh lychees', ciste: 'cistus resin',
  aldéhydes: 'sparkling champagne-like bubbles', 'aldéhydes frais': 'sparkling bubbles', 'bois de cashmeran': 'soft cashmere wood',
  'bois de cachemire': 'soft cashmere wood', galbanum: 'green galbanum leaves', 'bois de cèdre': 'cedar wood blocks',
  agrumes: 'citrus fruits', 'agrumes doux': 'sweet citrus fruits', 'fleurs blanches': 'white flowers', 'muscs blancs': 'soft white cotton flowers',
  'pomme verte': 'green apples', 'bois ambrés': 'amber wood', 'fève de tonka': 'tonka beans', 'résines douces': 'golden resins',
  'bois chauds': 'warm polished woods', 'fruit de la passion': 'passion fruit halves', 'orange douce': 'sweet oranges',
  'fleur de tiaré': 'tiare flowers', 'vanille sucrée': 'vanilla pods', 'bois doux': 'smooth woods', 'sucre brûlé': 'caramelized sugar',
  'bois précieux': 'precious woods', 'muscade douce': 'nutmeg', ambrette: 'ambrette seeds', 'ambre doux': 'glowing amber resin',
  'fleur de coton': 'cotton flowers', 'ambre clair': 'light amber crystals', 'iris poudré': 'purple iris flowers',
  'vanille douce': 'vanilla pods', 'feuilles de violette': 'violet leaves',
  'baies roses': 'pink peppercorns', 'baie rose': 'pink peppercorns', genévrier: 'juniper berries', 'pomme d’amour': 'candy apples',
};

const toVisual = (note: string) => {
  const key = note.toLowerCase().replace(/\s+/g, ' ').trim();
  return NOTE_EN[key] ?? note;
};

// Un seul décor pour tout le catalogue : les visuels doivent former une série cohérente.
const BACKDROP =
  'a softly blurred opulent palace hall with cream marble walls, gilded arches and warm golden light';

function buildPrompt(p: Product) {
  const fromHtml = !p.topNotes && !p.heartNotes && !p.baseNotes ? extractNotesFromHtml(p.longDescription || '') : null;
  const top = (p.topNotes?.length ? p.topNotes : fromHtml?.top ?? []).map(toVisual);
  const heart = (p.heartNotes?.length ? p.heartNotes : fromHtml?.heart ?? []).map(toVisual);
  const base = (p.baseNotes?.length ? p.baseNotes : fromHtml?.base ?? []).map(toVisual);
  const hasNotes = top.length + heart.length + base.length > 0;

  const notes = hasNotes
    ? [
        top.length ? `top notes floating in the upper arc: ${top.join(', ')}` : '',
        heart.length ? `heart notes around the sides: ${heart.join(', ')}` : '',
        base.length ? `base notes grounded around the pedestal: ${base.join(', ')}` : '',
      ].filter(Boolean).join('; ')
    : `ingredients evoking a ${p.family} fragrance`;

  const prompt = [
    `Ultra-realistic luxury perfume key visual, 16:9 landscape.`,
    `Use the attached product photo as the exact bottle: "${p.name}" by ${p.brand.name}. Keep its shape, cap, colours and label exactly as in the reference, label readable, no changes to the design.`,
    `Camera at eye level, straight-on. The bottle stands perfectly centered on a square polished black marble pedestal, bottle occupying about 45% of the image height.`,
    `Surround it with a circular halo of real raw ingredients representing its olfactory notes — ${notes} — arranged symmetrically in an elegant arc, with delicate golden smoke trails and floating sparkles linking them.`,
    `Background: ${BACKDROP}, shallow depth of field.`,
    `Warm golden cinematic lighting, soft reflections on the marble, rich detail, premium high-end advertising photography.`,
    `No added text, no logo other than the bottle's own label, no watermark, no people, no hands.`,
  ].join(' ');

  return { slug: p.slug, name: p.name, brand: p.brand.name, image: p.images[0] ?? null, hasNotes, prompt };
}

const products = getProducts();
const items = products.map((p) => buildPrompt(p));
const outDir = path.join(process.cwd(), 'docs', 'flow');
mkdirSync(outDir, { recursive: true });
writeFileSync(path.join(outDir, 'prompts-catalogue.json'), JSON.stringify(items, null, 2));

const md = [
  '# Prompts Google Flow — catalogue Dubaï Négoce',
  '',
  'Réglages Flow : **Image** · modèle **Nano Banana** · format **16:9** · x2.',
  'Pour chaque parfum : ajouter la photo du flacon comme ingrédient (bouton +), coller le prompt, générer, garder le meilleur.',
  'Nom du fichier à télécharger : `<slug>.png`.',
  '',
  `${items.length} parfums · ${items.filter((x) => x.hasNotes).length} avec notes olfactives renseignées.`,
  '',
  ...items.map((x, i) => [`## ${i + 1}. ${x.name} — ${x.brand}`, '', `- Fiche : /parfum/${x.slug}`, `- Photo du flacon : ${x.image ?? 'aucune'}`, x.hasNotes ? '' : '- ⚠ Pas de notes renseignées : prompt générique par famille', '', '```text', x.prompt, '```', ''].filter((l, k) => !(k === 4 && l === '')).join('\n')),
].join('\n');
writeFileSync(path.join(outDir, 'prompts-catalogue.md'), md);

console.log(`${items.length} prompts, ${items.filter((x) => x.hasNotes).length} avec notes.`);
const untranslated = new Map<string, number>();
for (const p of products) {
  const fromHtml = !p.topNotes && !p.heartNotes && !p.baseNotes ? extractNotesFromHtml(p.longDescription || '') : null;
  for (const n of [...(p.topNotes ?? fromHtml?.top ?? []), ...(p.heartNotes ?? fromHtml?.heart ?? []), ...(p.baseNotes ?? fromHtml?.base ?? [])]) {
    const k = n.toLowerCase().trim();
    if (!NOTE_EN[k]) untranslated.set(k, (untranslated.get(k) ?? 0) + 1);
  }
}
console.log('Notes non traduites (top 40):', [...untranslated].sort((a, b) => b[1] - a[1]).slice(0, 40).map(([k, v]) => `${k}×${v}`).join(', '));
