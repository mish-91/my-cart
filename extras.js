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
let cuisine = null;

function renderRecipes() {
  picker('cuisine-picker', Object.keys(RECIPES), cuisine, c => { cuisine = c; renderRecipes(); });
  const box = document.getElementById('recipe-list');
  if (!cuisine) { box.innerHTML = '<p class="note">Pick a style of food to see recipes.</p>'; return; }
  box.innerHTML = RECIPES[cuisine].map(([name, mins, ings, steps]) => `
    <details class="pcard"><summary>${name}</summary>
      <p class="note">${mins} minutes, serves 4</p>
      <ul>${ings.split(';').map(x => `<li>${x.replace('|', ' ')}</li>`).join('')}</ul>
      <ol>${steps.map(s => `<li>${s}</li>`).join('')}</ol>
      <button class="btn b-pri b-sm">Add ingredients to list</button>
    </details>`).join('');
  box.querySelectorAll('button').forEach((b, n) => b.onclick = () => {
    const have = new Set(items.filter(i => !i.checked).map(i => i.name.toLowerCase()));
    const add = RECIPES[cuisine][n][2].split(';').map(x => x.split('|')[1]).filter(x => !have.has(x));
    if (!add.length) { notify('Already on your list'); return; }
    parseAndAddItems(add.join(', '));
    // keep shelf-stable ingredients out of the cold sections
    const shelf = /coconut|stock|curry|taco|garam|spaghetti|basmati|jasmine|arborio/;
    items = items.map(i => shelf.test(i.name.toLowerCase()) ? { ...i, category: 'pantry' } : i);
    save(); render();
  });
}

// ---- Keep panels in step with the app ----
const baseRender = render;
render = function () { baseRender(); renderStores(); };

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
