// ---- Add the two panels and phone tabs to the page ----
(function () {
  const app = document.querySelector('.app');
  const layout = document.createElement('div');
  layout.className = 'layout';
  app.before(layout);
  const side = (id, title, inner) => {
    const a = document.createElement('aside');
    a.className = 'side'; a.id = id;
    a.innerHTML = `<h2>${title}</h2>` + inner;
    return a;
  };
  layout.append(
    side('side-stores', 'Stores', '<div id="store-picker"></div><div id="store-items"></div>'),
    app,
    side('side-cuisine', 'Cuisine', '<div id="cuisine-picker"></div><div id="recipe-list"></div>')
  );
  ['Stores', 'Cuisine'].forEach(label => {
    const b = document.createElement('button');
    b.className = 'tab narrow'; b.id = 'tab-' + label.toLowerCase(); b.textContent = label;
    b.onclick = () => switchTab(label.toLowerCase());
    document.querySelector('.tabs').appendChild(b);
  });
})();

// ---- Stores ----
const STORES = {
  Aldi:       'https://www.aldi.com.au/results?q=',
  Woolworths: 'https://www.woolworths.com.au/shop/search/products?searchTerm=',
  Coles:      'https://www.coles.com.au/search/products?q=',
};
let store = localStorage.getItem('ss_store');
if (!STORES[store]) store = 'Woolworths';

function picker(id, names, selected, onPick) {
  const el = document.getElementById(id);
  el.className = 'picks';
  el.innerHTML = names.map(n => `<button class="qchip ${n === selected ? 'on' : ''}">${n}</button>`).join('');
  [...el.children].forEach((b, i) => b.onclick = () => onPick(names[i]));
}

function renderStores() {
  picker('store-picker', Object.keys(STORES), store, s => { store = s; localStorage.setItem('ss_store', s); renderStores(); });
  const wanted = items.filter(i => !i.checked);
  document.getElementById('store-items').innerHTML = wanted.length
    ? `<p class="note">Tap an item to see it on the ${store} website.</p>` + wanted.map(i =>
        `<a class="irow slink" target="_blank" rel="noopener" href="${STORES[store] + encodeURIComponent(i.name)}"><span>${escHtml(i.name)}</span><span>Search ${store}</span></a>`).join('')
    : '<p class="note">Add items to your shopping list to search for them here.</p>';
}

// ---- Recipes: [name, minutes, ingredients as "amount|item", steps] (serves 4) ----
const RECIPES = {
  Italian: [
    ['Spaghetti bolognese', 40, '400g|spaghetti;500g|beef mince;1|brown onion;2 cloves|garlic;700g|passata;2 tbsp|tomato paste', ['Fry onion and garlic, then brown the mince.', 'Add passata and paste. Simmer 25 minutes.', 'Cook spaghetti and toss with the sauce.']],
    ['Mushroom risotto', 40, '300g|arborio rice;300g|mushrooms;1|brown onion;1.2L|vegetable stock;50g|parmesan;30g|butter', ['Fry onion and mushrooms in half the butter.', 'Stir in rice, then add hot stock a ladle at a time for about 20 minutes.', 'Stir through parmesan and remaining butter.']],
  ],
  Mexican: [
    ['Beef tacos', 25, '12|taco shells;500g|beef mince;30g|taco seasoning;1|iceberg lettuce;2|tomatoes;100g|cheddar', ['Brown the mince, add seasoning and a splash of water.', 'Warm the shells and chop the salad.', 'Fill and serve.']],
    ['Chicken quesadillas', 25, '8|tortillas;500g|chicken breast;1|capsicum;200g|mozzarella;100g|sour cream', ['Slice and fry chicken and capsicum until cooked through.', 'Fill tortillas with chicken and cheese, then fold.', 'Toast in a pan until crisp. Serve with sour cream.']],
  ],
  Thai: [
    ['Green chicken curry', 30, '600g|chicken thigh;3 tbsp|green curry paste;400ml|coconut milk;200g|green beans;1 cup|jasmine rice;1 tbsp|fish sauce', ['Start the rice.', 'Fry the paste, add chicken, then coconut milk.', 'Simmer 15 minutes, add beans for the last 5, season with fish sauce.']],
    ['Basil pork stir-fry', 20, '500g|pork mince;3 cloves|garlic;1 bunch|basil;2 tbsp|oyster sauce;1 tbsp|soy sauce;1 cup|jasmine rice', ['Start the rice.', 'Fry garlic, then cook the pork through.', 'Add sauces and basil and toss until wilted.']],
  ],
  Indian: [
    ['Butter chicken', 40, '600g|chicken thigh;150g|greek yoghurt;2 tbsp|garam masala;400g|passata;150ml|thickened cream;30g|butter;1 cup|basmati rice', ['Coat chicken in yoghurt and half the spice.', 'Brown it in butter, add passata and remaining spice, simmer 20 minutes.', 'Stir in cream and serve with rice.']],
    ['Chickpea curry', 30, '800g|chickpeas;1|brown onion;2 tbsp|curry powder;400g|canned tomatoes;400ml|coconut milk;100g|baby spinach', ['Fry onion and curry powder.', 'Add chickpeas, tomatoes and coconut milk. Simmer 20 minutes.', 'Stir in spinach.']],
  ],
  Chinese: [
    ['Egg fried rice', 20, '4 cups cooked|jasmine rice;3|eggs;150g|bacon;150g|frozen peas;3|spring onion;2 tbsp|soy sauce', ['Scramble the eggs and set aside.', 'Fry bacon, peas and cold rice over high heat.', 'Add eggs, soy sauce and spring onion.']],
    ['Honey soy chicken', 30, '600g|chicken thigh;3 tbsp|honey;3 tbsp|soy sauce;2 cloves|garlic;1|broccoli;1 cup|jasmine rice', ['Start the rice.', 'Brown chicken, then add honey, soy and garlic and cook through.', 'Steam broccoli and serve together.']],
  ],
  Mediterranean: [
    ['Greek chicken bowls', 35, '600g|chicken thigh;2|lemons;1|cucumber;250g|cherry tomatoes;100g|feta;200g|tzatziki;1 cup|rice', ['Marinate chicken in lemon juice and start the rice.', 'Grill chicken until cooked through, then slice.', 'Serve over rice with salad, feta and tzatziki.']],
    ['Halloumi veggie tray bake', 40, '250g|halloumi;2|zucchini;2|capsicum;1|red onion;400g|chickpeas;2 tbsp|olive oil', ['Heat oven to 200°C.', 'Roast chopped veg and chickpeas with oil for 20 minutes.', 'Add sliced halloumi and roast 10 more.']],
  ],
};
let cuisine = 'All';
const openRecipes = new Set();

// general words on your list that can stand in for a recipe ingredient
const ALSO = {
  chicken: ['chicken thigh', 'chicken breast'], mince: ['beef mince', 'pork mince'],
  rice: ['jasmine rice', 'basmati rice', 'arborio rice'], pasta: ['spaghetti'],
  cheese: ['cheddar', 'mozzarella', 'parmesan'], onion: ['brown onion', 'red onion', 'spring onion'],
  yoghurt: ['greek yoghurt'], yogurt: ['greek yoghurt'], cream: ['thickened cream'], tomato: ['cherry tomatoes'],
};
const plain = s => s.toLowerCase().trim().replace(/oes\b/g, 'o').replace(/s\b/g, '');

function has(ingredient) {
  const want = plain(ingredient);
  return [...items, ...pantry].some(i => {
    const got = plain(i.name);
    if (got === want || (got.endsWith(' ' + want) && got !== 'peanut butter')) return true;
    return Object.entries(ALSO).some(([k, v]) => got === plain(k) && v.some(x => plain(x) === want));
  });
}

RECIPES['Aussie favourites'] = [
  ['Roast chicken and veg', 90, '1.6kg|whole chicken;800g|potatoes;3|carrots;1|lemons;2 tbsp|olive oil;1 packet|gravy mix', ['Heat oven to 200°C. Chop the vegetables and toss in oil.', 'Put the lemon inside the chicken and roast on the vegetables for about 75 minutes, until the juices run clear.', 'Rest 10 minutes, make gravy and serve.']],
  ['Baked fish and chips', 35, '600g|fish fillets;750g|frozen chips;100g|breadcrumbs;1|eggs;1|lemons;1|iceberg lettuce', ['Heat oven to 220°C and start the chips.', 'Dip fish in egg, then coat in crumbs.', 'Bake fish for about 15 minutes until it flakes. Serve with lemon and lettuce.']],
  ['Beef burgers', 25, '500g|beef mince;4|burger buns;4 slices|cheddar;2|tomatoes;1|iceberg lettuce;1|red onion', ['Mix and shape the mince into four patties.', 'Grill or fry until cooked right through, adding cheese at the end.', 'Slice the salad, toast buns and serve.']],
  ['Sausages and mash', 30, '8|sausages;1kg|potatoes;50g|butter;100ml|milk;2 cups|frozen peas;1 packet|gravy mix', ['Boil chopped potatoes until soft.', 'Fry the sausages until cooked through.', 'Mash potatoes with butter and milk. Simmer peas, make gravy and serve.']],
  ['Beef stroganoff', 30, '500g|beef steak;250g|mushrooms;1|brown onion;200g|sour cream;2 tbsp|tomato paste;300g|pasta', ['Slice the beef, onion and mushrooms.', 'Brown the beef and set aside, then fry onion and mushrooms.', 'Simmer with paste and a splash of water, stir in beef and sour cream, and serve on pasta.']],
];
RECIPES.Italian.push(['Easy flatbread pizza', 20, '4|flatbread;4 tbsp|tomato paste;250g|mozzarella;100g|salami;1|capsicum', ['Heat oven to 220°C and slice the toppings.', 'Spread paste on the bread and add toppings and cheese.', 'Bake about 10 minutes.']]);
RECIPES.Vietnamese = [['Chicken noodle salad', 25, '500g|chicken breast;200g|rice noodles;1|cucumber;2|carrots;1 bunch|mint;2 tbsp|fish sauce;1|limes', ['Simmer the chicken until cooked through, then shred.', 'Soak the noodles and slice the vegetables.', 'Mix fish sauce, lime and a little sugar, toss and serve.']]];

// weekly themes (suggestions, based on common habits)
const DAYS = [
  ['Sun', 'Sunday roast', ['Roast chicken and veg', 'Sausages and mash']],
  ['Mon', 'Easy start', ['Spaghetti bolognese', 'Chickpea curry', 'Beef stroganoff']],
  ['Tue', 'Taco Tuesday', ['Beef tacos', 'Chicken quesadillas']],
  ['Wed', 'Quick Asian', ['Egg fried rice', 'Chicken noodle salad', 'Basil pork stir-fry']],
  ['Thu', 'Curry night', ['Butter chicken', 'Green chicken curry', 'Chickpea curry']],
  ['Fri', 'Fakeaway Friday', ['Baked fish and chips', 'Easy flatbread pizza', 'Honey soy chicken']],
  ['Sat', 'Barbecue and share', ['Beef burgers', 'Greek chicken bowls', 'Halloumi veggie tray bake']],
];
let mode = 'By day', day = new Date().getDay();
const howTo = new Set();
const icon = s => [[/oven|roast|bake|grill|toast/i, '🔥'], [/slice|chop/i, '🔪'], [/mix|coat|marinate|dip|toss/i, '🥣'], [/simmer|boil|soak|rice/i, '🍲'], [/fry|brown|scramble|cook/i, '🍳']].find(x => x[0].test(s))?.[1] || '🍽️';

function renderRecipes() {
  picker('cuisine-picker', ['By day', 'From my list'], mode, m => { mode = m; renderRecipes(); });
  const box = document.getElementById('recipe-list');
  const all = Object.entries(RECIPES).flatMap(([c, list]) => list.map(([name, mins, ings, steps]) => {
    const parts = ings.split(';').map(x => x.split('|'));
    const missing = parts.filter(x => !has(x[1])).map(x => x[1]);
    return { c, name, mins, parts, steps, missing };
  }));
  const share = r => 1 - r.missing.length / r.parts.length;
  const found = mode === 'By day'
    ? DAYS[day][2].map(n => all.find(r => r.name === n))
    : all.filter(r => share(r) > 0).sort((x, y) => share(y) - share(x)).slice(0, 6);
  const head = mode === 'By day'
    ? `<div class="picks">${DAYS.map((d, i) => `<button class="qchip day ${i === day ? 'on' : ''}">${d[0]}</button>`).join('')}</div><p class="note">${DAYS[day][1]}</p>`
    : found.length ? '' : '<p class="note">Add food to your list or pantry to see matches.</p>';
  box.innerHTML = head + found.map(r => `
    <details class="pcard" ${openRecipes.has(r.name) ? 'open' : ''}><summary>${r.name}</summary>
      <p class="note">${r.c}, ${r.mins} minutes, serves 4. You have ${r.parts.length - r.missing.length} of ${r.parts.length} ingredients.</p>
      <div class="picks"><button class="qchip t-ing">Ingredients</button><button class="qchip t-how">How to make</button></div>
      <div class="p-ing"><ul>${r.parts.map(x => `<li>${has(x[1]) ? '✅ ' : ''}${x.join(' ')}</li>`).join('')}</ul>
        ${r.missing.length ? '<button class="btn b-pri b-sm add">Add missing ingredients</button>' : ''}</div>
      <div class="p-how">${r.steps.map((s, i) => `<div class="step"><div class="step-ico">${icon(s)}</div><div><strong>Step ${i + 1} of ${r.steps.length}</strong><br>${s}</div></div>`).join('')}
        <a class="btn b-ghost b-sm" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent('how to make ' + r.name)}">Watch video tutorials</a></div>
    </details>`).join('');
  box.querySelectorAll('.day').forEach((el, i) => el.onclick = () => { day = i; renderRecipes(); });
  box.querySelectorAll('details').forEach((d, n) => {
    const r = found[n];
    const show = how => {
      how ? howTo.add(r.name) : howTo.delete(r.name);
      d.querySelector('.p-how').hidden = !how;
      d.querySelector('.p-ing').hidden = how;
      d.querySelector('.t-how').classList.toggle('on', how);
      d.querySelector('.t-ing').classList.toggle('on', !how);
    };
    show(howTo.has(r.name));
    d.querySelector('.t-ing').onclick = () => show(false);
    d.querySelector('.t-how').onclick = () => show(true);
    d.ontoggle = () => d.open ? openRecipes.add(r.name) : openRecipes.delete(r.name);
    const btn = d.querySelector('.add');
    if (btn) btn.onclick = () => {
      parseAndAddItems(r.missing.join(', '));
      const shelf = /coconut|stock|curry|taco|garam|spaghetti|basmati|jasmine|arborio|gravy|noodles/;
      items = items.map(i => shelf.test(i.name.toLowerCase()) ? { ...i, category: 'pantry' } : i);
      save(); render();
    };
  });
}

// styles for the tutorial steps
document.head.insertAdjacentHTML('beforeend', '<style>.step{display:flex;gap:10px;margin-bottom:10px;font-size:13px;line-height:1.5}.step-ico{flex:0 0 44px;height:44px;border-radius:12px;background:var(--blue-soft);display:flex;align-items:center;justify-content:center;font-size:24px}.p-how a{text-decoration:none}</style>');

// ---- Keep panels in step with the app ----
const baseRender = render;
render = function () { baseRender(); renderStores(); renderRecipes(); };

const baseSwitchTab = switchTab;
switchTab = function (t) {
  document.body.dataset.view = t;
  baseSwitchTab(t);
  ['stores', 'cuisine'].forEach(n => document.getElementById('tab-' + n).classList.toggle('on', t === n));
};

window.matchMedia('(min-width: 1100px)').addEventListener('change', e => {
  if (e.matches && (currentTab === 'stores' || currentTab === 'cuisine')) switchTab('shopping');
});

renderStores();
renderRecipes();

// ---- My recipes: paste a link and ingredients ----
let mine = [];
try { mine = JSON.parse(localStorage.getItem('ss_recipes')) || []; } catch (e) {}
const storeMine = () => localStorage.setItem('ss_recipes', JSON.stringify(mine));

const UNITS = '(?:kg|g|grams?|ml|l|litres?|cups?|tbsp|tablespoons?|tsp|teaspoons?|cloves?|cans?|tins?|packets?|bunch(?:es)?|pinch(?:es)?|slices?|handfuls?|sprigs?|oz|lb)';
const tidy = line => line
  .replace(/^[^\p{L}\p{N}½¼¾⅓⅔(]+/u, '')
  .replace(/\([^)]*\)/g, '')
  .replace(/^(?:[\d½¼¾⅓⅔.\/\s–-]|x\s)+/i, '')
  .replace(new RegExp('^' + UNITS + '\\b\\.?\\s*(?:of\\s+)?', 'i'), '')
  .split(',')[0].replace(/\bto (taste|serve)\b.*/i, '').replace(/\band\b/gi, '&').trim();

document.getElementById('side-cuisine').insertAdjacentHTML('beforeend', `
  <div class="pcard">
    <h2>My recipes</h2>
    <div class="ff"><input type="text" id="r-name" placeholder="Recipe name"></div>
    <div class="ff"><input type="text" id="r-link" placeholder="Paste the recipe link (optional)"></div>
    <div class="ff"><textarea id="r-ings" placeholder="Paste the ingredients, one per line"></textarea></div>
    <button class="btn b-pri b-sm" id="r-check">Check ingredients</button>
    <div id="r-ticks"></div>
  </div>
  <div id="r-saved"></div>`);
const el = id => document.getElementById(id);

function showTicks() {
  const names = el('r-ings').value.split('\n').filter(l => !l.trim().endsWith(':')).map(tidy).filter(n => n && n.toLowerCase() !== 'water');
  if (!names.length) { notify('Paste some ingredients first', 'err'); return; }
  el('r-ticks').innerHTML = `<p class="note" style="margin-top:12px">Untick what you don't need. You can edit any name.</p>` +
    names.map(n => `<div style="display:flex;gap:8px;align-items:center;margin-bottom:6px"><input type="checkbox" style="width:auto" ${has(n) ? '' : 'checked'}><input type="text" value="${escHtml(n)}"></div>`).join('') +
    '<div class="picks"><button class="btn b-pri b-sm" id="r-add">Add ticked to list</button><button class="btn b-ghost b-sm" id="r-save">Save recipe</button></div>';
  el('r-add').onclick = () => {
    const add = [...el('r-ticks').querySelectorAll('[type=checkbox]:checked')].map(c => c.nextElementSibling.value.replace(/[,;]/g, ' ').trim()).filter(Boolean);
    if (!add.length) { notify('Nothing ticked', 'err'); return; }
    parseAndAddItems(add.join('\n'));
    items = items.map(i => /coconut|stock|curry|gravy|noodles/i.test(i.name) ? { ...i, category: 'pantry' } : i);
    save(); render();
  };
  el('r-save').onclick = () => {
    const name = el('r-name').value.trim();
    if (!name) { notify('Give the recipe a name', 'err'); return; }
    const recipe = { name, link: el('r-link').value.trim(), ings: el('r-ings').value };
    mine = [recipe, ...mine.filter(r => r.name !== name)];
    storeMine(); showSaved(); notify('✓ Recipe saved');
  };
}

function showSaved() {
  el('r-saved').innerHTML = mine.map(r => `<div class="pcard"><div class="pname">${escHtml(r.name)}</div>
    <div class="picks" style="margin:8px 0 0"><button class="qchip use">Ingredients</button>
    ${/^https?:\/\//i.test(r.link) ? `<a class="qchip" style="text-decoration:none" target="_blank" rel="noopener" href="${escHtml(r.link)}">Open recipe</a>` : ''}
    <button class="qchip del">Delete</button></div></div>`).join('');
  el('r-saved').querySelectorAll('.pcard').forEach((card, n) => {
    card.querySelector('.use').onclick = () => {
      el('r-name').value = mine[n].name; el('r-link').value = mine[n].link; el('r-ings').value = mine[n].ings;
      showTicks(); el('r-name').scrollIntoView({ block: 'center' });
    };
    card.querySelector('.del').onclick = () => {
      if (confirm('Delete this recipe?')) { mine.splice(n, 1); storeMine(); showSaved(); }
    };
  });
}

el('r-check').onclick = showTicks;
showSaved();
