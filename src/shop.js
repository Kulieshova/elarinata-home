// What both pages share: the header and footer, the thread chart picker, the cart, and Shopify.
// On the shop page (/shop/) it also draws the catalogue and each piece's page.
//
// Products come from Shopify once SHOP.shopify is filled in (catalog.js), and from SAMPLE_PRODUCTS
// until then. In Shopify, a product's options (Size, Linen, Set…) are its variants; what is
// stitched to order is asked for by the product's tags:
//   personalize-initial   one letter          personalize-letters   up to three letters
//   personalize-name      a name or a word    personalize-thread    a thread from the chart
// The answers travel with the order as line item properties, so they show on the order in Shopify.
import '@fontsource/cormorant-garamond/300.css';
import '@fontsource/cormorant-garamond/300-italic.css';
import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/600-italic.css';
import '@fontsource/jost/400.css';
import '@fontsource/jost/500.css';
import '@fontsource/great-vibes/400.css';
import './style.css';
import { ETSY, SHOP, COLLECTIONS, THREADS, THREAD_PICKS, THREAD_GROUPS, SAMPLE_PRODUCTS, MONOGRAM_PRODUCT } from './catalog.js';
import { t, named, lang, fromCatalog, applyLanguage } from './i18n.js';

// Before anything is measured or built, so the Polish and Ukrainian pages lay out with their own words.
applyLanguage();

// ---------- Small helpers ----------

export const make = (tag, props = {}, ...children) => {
  const el = Object.assign(document.createElement(tag), props);
  el.append(...children.filter((c) => c !== null && c !== undefined && c !== false));
  return el;
};
export const out = (href, props, ...children) => make('a', { href, target: '_blank', rel: 'noopener', ...props }, ...children);
export const arrow = () => make('span', { ariaHidden: 'true', textContent: ' ↗' });
/** A path on this site in the page's language: /shop/ is /pl/shop/ on the Polish pages. */
export const localPath = (path) => (lang === 'en' ? path : `/${lang}${path}`);

const LOCALE = { en: 'en-GB', pl: 'pl-PL', uk: 'uk-UA' }[lang] ?? 'en-GB';
export const money = ({ amount, currency }) =>
  new Intl.NumberFormat(LOCALE, { style: 'currency', currency, maximumFractionDigits: Number(amount) % 1 ? 2 : 0 }).format(Number(amount));

// ---------- Header and footer ----------

for (const el of document.querySelectorAll('[data-shop]')) el.textContent = SHOP[el.dataset.shop];
for (const el of document.querySelectorAll('[data-etsy]')) el.href = ETSY[el.dataset.etsy];
for (const el of document.querySelectorAll('[data-etsy-text]')) el.textContent = ETSY[el.dataset.etsyText];
for (const el of document.querySelectorAll('[data-path]')) el.href = localPath(el.dataset.path);
const year = document.getElementById('year');
if (year) year.textContent = String(new Date().getFullYear());

const contact = document.getElementById('foot-contact');
const contactRows = [
  SHOP.email && [SHOP.email, `mailto:${SHOP.email}`],
  SHOP.phone && [SHOP.phone, `tel:${SHOP.phone.replace(/[^+\d]/g, '')}`],
  ...SHOP.links,
].filter(Boolean);
for (const [text, href] of contactRows) {
  contact?.append(make('li', {}, href.startsWith('http') ? out(href, {}, text, arrow()) : make('a', { href, textContent: text })));
}

// ---------- Colour swatches and the thread chart ----------

/** Colour swatches as radios; `more` marks those kept behind "All colours". */
export function dots(holder, name, list) {
  for (const { value, label, hex, more } of list) {
    const el = document.createElement('label');
    el.title = label;
    if (more) el.dataset.more = '';
    el.innerHTML = `<input type="radio" name="${name}" value="${value}" aria-label="${label}" /><span style="--dot:${hex}"></span>`;
    holder.append(el);
  }
}

export const threadOf = (number) => THREADS.find(([n]) => n === number) ?? THREADS[0];
/** A thread as customers order it: its number on the shop's chart, then its name. */
export const threadName = (number) => `${number} · ${named(threadOf(number)[1])}`;
/** The same in English, for the order Shopify keeps. */
export const threadOrderName = (number) => `${number} ${threadOf(number)[1]}`;

/**
 * The shop's thread chart as radios called `name`: the favourites, and every colour in its family
 * once `toggle` is pressed. `output` names the thread pointed at, or else `chosen()`.
 */
export function threadPicker(holder, toggle, output, name, chosen) {
  for (const [family, numbers] of THREAD_GROUPS) {
    const row = make('div', { className: 'options dots thread-family' });
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', named(family));
    dots(row, name, numbers.map((n) => ({ value: n, label: threadName(n), hex: threadOf(n)[2], more: !THREAD_PICKS.includes(n) })));
    holder.append(make('p', { className: 'family-name', textContent: named(family) }), row);
  }
  const showAll = (all) => {
    holder.classList.toggle('is-all', all);
    toggle.setAttribute('aria-expanded', String(all));
    toggle.textContent = all ? t('threadsFewer') : t('threadsAll', { count: THREADS.length });
  };
  showAll(false);
  toggle.addEventListener('click', () => showAll(!holder.classList.contains('is-all')));
  // With so many threads, pointing at one names it; leaving shows the chosen one again.
  holder.addEventListener('pointerover', (event) => {
    const input = event.target.closest('label')?.querySelector('input');
    if (input) output.textContent = threadName(Number(input.value));
  });
  holder.addEventListener('pointerleave', () => (output.textContent = threadName(chosen())));
}

// ---------- Shopify ----------

export const connected = Boolean(SHOP.shopify.domain && SHOP.shopify.token);
const LANGUAGE = { en: 'EN', pl: 'PL', uk: 'UK' }[lang] ?? 'EN';

async function storefront(query, variables = {}) {
  const { domain, token, version } = SHOP.shopify;
  const response = await fetch(`https://${domain}/api/${version}/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': token },
    body: JSON.stringify({ query, variables: { language: LANGUAGE, ...variables } }),
  });
  const json = await response.json();
  if (!response.ok || json.errors) throw new Error(json.errors?.[0]?.message ?? String(response.status));
  return json.data;
}

const PRODUCTS_QUERY = /* GraphQL */ `
  query Products($language: LanguageCode, $after: String) @inContext(language: $language) {
    products(first: 100, after: $after, sortKey: CREATED_AT, reverse: true) {
      pageInfo { hasNextPage endCursor }
      nodes {
        id handle title description tags
        collections(first: 3) { nodes { handle title } }
        images(first: 8) { nodes { url altText width height } }
        options { name optionValues { name } }
        variants(first: 100) {
          nodes { id title availableForSale price { amount currencyCode } selectedOptions { name value } image { url altText width height } }
        }
      }
    }
  }
`;
const image = (img) => img && { url: img.url, alt: img.altText ?? '', w: img.width, h: img.height };
function fromShopify(p) {
  return {
    handle: p.handle,
    title: p.title,
    description: p.description,
    collections: p.collections.nodes.map((c) => ({ handle: c.handle, title: c.title })),
    images: p.images.nodes.map(image),
    options: p.options.map((o) => ({ name: o.name, values: o.optionValues.map((v) => v.name) })),
    variants: p.variants.nodes.map((v) => ({
      id: v.id,
      title: v.title,
      available: v.availableForSale,
      price: { amount: v.price.amount, currency: v.price.currencyCode },
      options: Object.fromEntries(v.selectedOptions.map((o) => [o.name, o.value])),
      image: image(v.image),
    })),
    personalize: p.tags.filter((tag) => tag.startsWith('personalize-')).map((tag) => tag.slice('personalize-'.length)),
  };
}

/** A sample piece (catalog.js) as Shopify would give it: every combination of its options is a variant. */
function fromSample(spec) {
  const english = spec.title ?? COLLECTIONS.flatMap((c) => c.items).find(([id]) => id === spec.etsy)?.[1] ?? spec.handle;
  const collection = COLLECTIONS.find((c) => c.key === spec.collection);
  const photo = spec.etsy;
  const title = fromCatalog(spec.etsy ?? spec.handle, english);
  const options = spec.options.map(([name, ...values]) => ({ name, entries: values.map((v) => (Array.isArray(v) ? v : [v])) }));
  let combos = [[]];
  for (const o of options) combos = combos.flatMap((combo) => o.entries.map((entry) => [...combo, [o.name, entry]]));
  return {
    handle: spec.handle,
    title,
    description: fromCatalog(`${spec.handle}-about`, spec.description),
    etsy: spec.etsy,
    collections: collection ? [{ handle: collection.key, title: collection.label }] : [],
    images: (spec.images ?? ['', '_p2', '_p3', '_p4'].map((suffix) => photo + suffix)).map((file) => ({ url: `/photos/${file}.webp`, alt: title, w: 1140, h: 1140 })),
    options: options.map((o) => ({ name: o.name, values: o.entries.map(([value]) => value) })),
    variants: combos.map((combo, i) => {
      // A value can carry the price of one piece, the price of a whole set, or how many pieces it is.
      let each = spec.price ?? 0;
      let set = null;
      let times = 1;
      for (const [, [, rule]] of combo) {
        if (typeof rule === 'number') each = rule;
        else if (rule?.price) set = rule.price;
        else if (rule?.times) times = rule.times;
      }
      return {
        id: `sample:${spec.handle}:${i}`,
        title: combo.map(([, [value]]) => value).join(' / ') || 'Default Title',
        available: true,
        price: { amount: String(set ?? each * times), currency: 'USD' },
        options: Object.fromEntries(combo.map(([name, [value]]) => [name, value])),
        image: null,
      };
    }),
    personalize: spec.personalize,
  };
}

let loading = null;
/** Every piece in the shop, from Shopify when it is connected. */
export function loadProducts() {
  loading ??= (async () => {
    if (!connected) return SAMPLE_PRODUCTS.map(fromSample);
    const all = [];
    let after = null;
    do {
      const { products } = await storefront(PRODUCTS_QUERY, { after });
      all.push(...products.nodes.map(fromShopify));
      after = products.pageInfo.hasNextPage ? products.pageInfo.endCursor : null;
    } while (after);
    return all;
  })();
  return loading;
}
/** The piece the monogram designer adds to the cart (its handle is MONOGRAM_PRODUCT in catalog.js). */
export const loadMonogramProduct = () => loadProducts().then((all) => all.find((p) => p.handle === MONOGRAM_PRODUCT) ?? null);

/** The variant matching the chosen options, the cheapest, and the price shown on a card. */
export const variantFor = (product, chosen) => product.variants.find((v) => product.options.every((o) => v.options[o.name] === chosen[o.name])) ?? null;
export function fromPrice(product) {
  const prices = product.variants.filter((v) => v.available).map((v) => v.price);
  const low = prices.reduce((a, b) => (Number(b.amount) < Number(a.amount) ? b : a), prices[0] ?? product.variants[0]?.price);
  const varies = prices.some((p) => p.amount !== low?.amount);
  return low ? (varies ? t('fromPrice', { price: money(low) }) : money(low)) : '';
}

/** A row of choices for each option with more than one value (Size, Linen, Set…), written into `chosen`. */
export function optionFields(product, chosen, changed) {
  return product.options
    .filter((o) => o.values.length > 1)
    .map((o) => {
      const output = make('output', { textContent: named(chosen[o.name] ?? '') });
      const chips = make(
        'div',
        { className: 'options chips' },
        ...o.values.map((value) => {
          const input = make('input', { type: 'radio', name: `opt-${o.name}`, value, checked: chosen[o.name] === value });
          input.addEventListener('change', () => {
            chosen[o.name] = value;
            output.textContent = named(value);
            changed();
          });
          return make('label', {}, input, make('span', { textContent: named(value) }));
        }),
      );
      return make('fieldset', { className: 'field' }, make('legend', {}, make('span', { textContent: named(o.name) }), ' ', output), chips);
    });
}
/** − 1 + for how many to add; `changed` hears the new number. */
export function quantityStepper(changed) {
  let n = 1;
  const amount = make('output', { textContent: '1' });
  const step = (by) => {
    n = Math.min(99, Math.max(1, n + by));
    amount.textContent = String(n);
    changed(n);
  };
  return make('span', { className: 'stepper' }, make('button', { type: 'button', textContent: '−', ariaLabel: t('cartLess'), onclick: () => step(-1) }), amount, make('button', { type: 'button', textContent: '+', ariaLabel: t('cartMore'), onclick: () => step(1) }));
}

// ---------- The cart ----------
// Lines are kept in the browser until checkout, when Shopify makes a cart of them and opens its
// checkout. A line: { variantId, quantity, attributes: [[key, value]], title, variantTitle, price, image, handle }.

const CART_KEY = 'elarinata-cart';
const cartLines = (() => {
  try {
    const lines = JSON.parse(localStorage.getItem(CART_KEY)) ?? [];
    // Sample pieces cannot be bought once the real shop is connected.
    return lines.filter((l) => l.variantId && l.quantity > 0 && connected !== l.variantId.startsWith('sample:'));
  } catch {
    return [];
  }
})();
const cartWatchers = new Set();
function cartChanged() {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cartLines));
  } catch {}
  for (const watch of cartWatchers) watch(cartLines);
}
export const onCart = (watch) => (cartWatchers.add(watch), watch(cartLines));
const sameLine = (a, b) => a.variantId === b.variantId && JSON.stringify(a.attributes) === JSON.stringify(b.attributes);

export function addToCart({ product, variant, quantity = 1, attributes = [] }) {
  const line = {
    variantId: variant.id,
    quantity,
    attributes,
    title: product.title,
    variantTitle: product.options.length && variant.title !== 'Default Title' ? variant.title : '',
    price: variant.price,
    image: variant.image ?? product.images[0] ?? null,
    handle: product.handle,
  };
  const existing = cartLines.find((l) => sameLine(l, line));
  if (existing) existing.quantity += quantity;
  else cartLines.push(line);
  cartChanged();
}
function setQuantity(index, quantity) {
  if (quantity < 1) cartLines.splice(index, 1);
  else cartLines[index].quantity = Math.min(99, quantity);
  cartChanged();
}

async function checkout() {
  const data = await storefront(
    /* GraphQL */ `
      mutation Checkout($language: LanguageCode, $input: CartInput!) @inContext(language: $language) {
        cartCreate(input: $input) { cart { checkoutUrl } userErrors { message } }
      }
    `,
    { input: { lines: cartLines.map((l) => ({ merchandiseId: l.variantId, quantity: l.quantity, attributes: l.attributes.map(([key, value]) => ({ key, value })) })) } },
  );
  const { cart, userErrors } = data.cartCreate;
  if (!cart) throw new Error(userErrors[0]?.message ?? 'cart');
  window.location.href = cart.checkoutUrl;
}

// The cart button in the header opens a panel from the right.
const cartButton = document.getElementById('cart-button');
const panel = make('dialog', { className: 'cart-panel', id: 'cart' });
panel.setAttribute('aria-labelledby', 'cart-title');
const linesList = make('ul', { className: 'cart-lines' });
const subtotal = make('dd');
const cartStatus = make('p', { className: 'status', role: 'status' });
const checkoutButton = make('button', { type: 'button', className: 'button', textContent: t('cartCheckout') });
const emptyNote = make('div', { className: 'cart-empty' }, make('p', { textContent: t('cartEmpty') }), make('a', { className: 'text-link', href: localPath('/shop/'), textContent: t('cartBrowse') }));
const cartFoot = make(
  'div',
  { className: 'cart-foot' },
  make('dl', {}, make('dt', { textContent: t('cartSubtotal') }), subtotal),
  make('p', { className: 'hint' }, `${t('cartNote')} `, make('a', { className: 'text-link', href: localPath('/privacy/'), textContent: t('cartPrivacy') })),
  checkoutButton,
  cartStatus,
);
panel.append(
  make(
    'div',
    { className: 'cart-inner' },
    make('header', { className: 'cart-head' }, make('h2', { id: 'cart-title' }, make('em', { textContent: t('cartTitle') })), make('button', { type: 'button', className: 'cart-close', ariaLabel: t('cartClose'), textContent: '×', onclick: () => panel.close() })),
    linesList,
    emptyNote,
    cartFoot,
  ),
);
document.body.append(panel);
panel.addEventListener('click', (event) => event.target === panel && panel.close());
export const openCart = () => {
  cartStatus.textContent = '';
  if (!panel.open) panel.showModal();
};
cartButton?.addEventListener('click', openCart);

function drawLine(line, index) {
  const pic = line.image ? make('img', { src: line.image.url, alt: '', width: 120, height: 120, loading: 'lazy' }) : null;
  const details = line.attributes.map(([key, value]) => make('li', {}, make('span', { textContent: `${named(key)}: ` }), value));
  const minus = make('button', { type: 'button', textContent: '−', ariaLabel: t('cartLess'), onclick: () => setQuantity(index, line.quantity - 1) });
  const plus = make('button', { type: 'button', textContent: '+', ariaLabel: t('cartMore'), onclick: () => setQuantity(index, line.quantity + 1) });
  return make(
    'li',
    { className: 'cart-line' },
    make('a', { className: 'mat', href: `${localPath('/shop/')}?item=${encodeURIComponent(line.handle)}` }, make('span', { className: 'photo' }, pic)),
    make(
      'div',
      { className: 'cart-line-body' },
      make('p', { className: 'cart-line-title', textContent: line.title }),
      line.variantTitle ? make('p', { className: 'cart-line-variant', textContent: line.variantTitle }) : null,
      details.length ? make('ul', { className: 'cart-line-details' }, ...details) : null,
      make(
        'div',
        { className: 'cart-line-foot' },
        make('span', { className: 'stepper' }, minus, make('output', { textContent: String(line.quantity) }), plus),
        make('button', { type: 'button', className: 'cart-remove', textContent: t('cartRemove'), onclick: () => setQuantity(index, 0) }),
      ),
    ),
    make('p', { className: 'cart-line-price', textContent: money({ ...line.price, amount: String(Number(line.price.amount) * line.quantity) }) }),
  );
}
onCart((lines) => {
  const count = lines.reduce((n, l) => n + l.quantity, 0);
  if (cartButton) {
    cartButton.querySelector('output').textContent = String(count);
    cartButton.classList.toggle('has-items', count > 0);
  }
  linesList.replaceChildren(...lines.map(drawLine));
  emptyNote.hidden = lines.length > 0;
  cartFoot.hidden = lines.length === 0;
  if (lines.length) {
    const currency = lines[0].price.currency;
    subtotal.textContent = money({ currency, amount: String(lines.reduce((sum, l) => sum + Number(l.price.amount) * l.quantity, 0)) });
  }
});
checkoutButton.addEventListener('click', async () => {
  if (!connected) {
    cartStatus.textContent = t('cartUnconnected');
    return;
  }
  checkoutButton.disabled = true;
  cartStatus.textContent = t('cartOpening');
  try {
    await checkout();
  } catch (error) {
    console.warn(error);
    cartStatus.textContent = t('cartFailed');
    checkoutButton.disabled = false;
  }
});

// ---------- The shop page ----------

// The catalogue (?c=<collection>) and each piece's page (?item=<handle>) live at /shop/, drawn here.

const catalogue = document.getElementById('catalogue');
if (catalogue) drawShop();

/** What a customer is asked for, by the product's personalize-… tags, and how it goes on the order. */
const ASKS = {
  initial: { label: 'fInitial', key: 'Initial', max: 1, caps: true },
  letters: { label: 'fLetters', key: 'Letters', max: 3, caps: true, hint: 'fLettersHint' },
  name: { label: 'fName', key: 'Name', max: 24, caps: false },
};

async function drawShop() {
  const tabs = document.getElementById('shop-tabs');
  const grid = document.getElementById('shop-grid');
  const status = document.getElementById('shop-status');
  const page = document.getElementById('product');
  const header = document.querySelector('.site');
  window.addEventListener('scroll', () => header.classList.toggle('is-scrolled', window.scrollY > 40), { passive: true });

  let products = [];
  try {
    status.textContent = t('shopLoading');
    products = await loadProducts();
    status.textContent = products.length ? '' : t('shopEmpty');
  } catch (error) {
    console.warn(error);
    status.textContent = t('shopFailed');
  }
  // Collections in the order their first piece appears; sample ones are named in the page's language.
  const collections = [];
  for (const p of products) for (const c of p.collections) if (!collections.some((x) => x.handle === c.handle)) collections.push(c);
  const titleOf = (c) => (connected ? c.title : fromCatalog(c.handle, [c.title])[0]);

  const go = (params) => {
    const query = new URLSearchParams(params).toString();
    history.pushState(null, '', query ? `?${query}` : location.pathname);
    route();
    window.scrollTo({ top: 0 });
  };
  const linkTo = (params, props, ...children) => {
    const a = make('a', { href: `?${new URLSearchParams(params)}`, ...props }, ...children);
    a.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.button) return;
      event.preventDefault();
      go(params);
    });
    return a;
  };

  function drawTabs(current) {
    const all = [{ handle: '', title: t('shopAll') }, ...collections];
    tabs.replaceChildren(
      ...all.map((c, i) => {
        const tab = make('button', { type: 'button', textContent: c.handle ? titleOf(c) : c.title });
        tab.setAttribute('role', 'tab');
        tab.setAttribute('aria-selected', String(c.handle === current));
        tab.tabIndex = c.handle === current ? 0 : -1;
        tab.addEventListener('click', () => go(c.handle ? { c: c.handle } : {}));
        tab.addEventListener('keydown', (event) => {
          const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
          if (!step) return;
          event.preventDefault();
          const next = all[(i + step + all.length) % all.length];
          go(next.handle ? { c: next.handle } : {});
          tabs.querySelector('[aria-selected="true"]')?.focus();
        });
        return tab;
      }),
    );
  }

  function drawCatalogue(current) {
    drawTabs(current);
    const shown = products.filter((p) => !current || p.collections.some((c) => c.handle === current));
    grid.replaceChildren(
      ...shown.map((p, i) => {
        const img = p.images[0];
        const pic = img ? make('img', { src: img.url, alt: img.alt || p.title, loading: i < 8 ? 'eager' : 'lazy', width: 794, height: 794 }) : null;
        const available = p.variants.some((v) => v.available);
        // The monogram napkins are made in the designer on the home page, so their card goes there.
        const designer = p.handle === MONOGRAM_PRODUCT;
        const link = (...children) => (designer ? make('a', { href: localPath('/#monogram') }, ...children) : linkTo({ item: p.handle }, {}, ...children));
        const li = make(
          'li',
          {},
          link(
            make('span', { className: 'mat' }, make('span', { className: 'photo' }, pic)),
            make('span', { className: 'design-name', textContent: p.title }),
            make('span', { className: `design-price${available ? '' : ' sold-out'}`, textContent: available ? fromPrice(p) : t('soldOut') }),
            designer ? make('span', { className: 'design-go', textContent: t('designYours') }) : null,
          ),
        );
        li.style.setProperty('--i', String(i % 12));
        return li;
      }),
    );
  }

  function drawProduct(product) {
    // The first available variant is chosen to start with.
    const first = product.variants.find((v) => v.available) ?? product.variants[0];
    const chosen = { ...(first?.options ?? {}) };
    const asks = Object.fromEntries(product.personalize.filter((k) => ASKS[k]).map((k) => [k, '']));
    let thread = 16;
    let quantity = 1;

    const collection = product.collections[0];
    const mainPhoto = make('img', { alt: '', width: 1140, height: 1140 });
    const photoFrame = make('span', { className: 'photo' }, mainPhoto);
    const thumbs = make('div', { className: 'product-thumbs' });
    const showPhoto = (img) => {
      if (!img) return;
      mainPhoto.src = img.url;
      mainPhoto.alt = img.alt || product.title;
      for (const b of thumbs.children) b.setAttribute('aria-pressed', String(b.dataset.url === img.url));
    };
    if (product.images.length > 1) {
      for (const img of product.images) {
        const b = make('button', { type: 'button', ariaLabel: img.alt || product.title }, make('img', { src: img.url, alt: '', loading: 'lazy', width: 160, height: 160 }));
        b.dataset.url = img.url;
        b.addEventListener('click', () => showPhoto(img));
        thumbs.append(b);
      }
    }

    const price = make('p', { className: 'product-price' });
    const addButton = make('button', { type: 'submit', className: 'button' });
    const added = make('p', { className: 'product-added status', role: 'status' });
    const form = make('form', { className: 'product-info', noValidate: true });

    const refresh = () => {
      const variant = variantFor(product, chosen);
      price.textContent = variant ? money(variant.price) : '';
      addButton.disabled = !variant?.available;
      addButton.textContent = variant?.available ? t('addToCart') : t('soldOut');
      if (variant?.image) showPhoto(variant.image);
    };

    const optionRows = optionFields(product, chosen, refresh);

    // Letters or a name to stitch, when the piece asks for them.
    const askFields = Object.keys(asks).map((k) => {
      const ask = ASKS[k];
      const id = `ask-${k}`;
      const input = make('input', { id, type: 'text', className: ask.caps ? 'letters-input' : '', maxLength: ask.max, autocomplete: 'off', spellcheck: false, required: true });
      const error = make('p', { className: 'error', id: `${id}-error` });
      input.setAttribute('aria-describedby', `${id}-error`);
      input.addEventListener('input', () => {
        const at = input.selectionStart;
        const value = ask.caps ? [...input.value.replace(/\s+/g, '')].slice(0, ask.max).join('').toUpperCase() : input.value.slice(0, ask.max);
        if (value !== input.value) {
          input.value = value;
          input.setSelectionRange(at, at);
        }
        asks[k] = value.trim();
        error.textContent = '';
        input.removeAttribute('aria-invalid');
      });
      return make('div', { className: 'field' }, make('label', { htmlFor: id, textContent: t(ask.label) }), input, ask.hint ? make('p', { className: 'hint', textContent: t(ask.hint) }) : null, error);
    });

    // The thread, from the shop's chart, when the piece is stitched in a colour of the customer's choosing.
    let threadField = null;
    if (product.personalize.includes('thread')) {
      const output = make('output');
      const holder = make('div', { className: 'threads' });
      const toggle = make('button', { type: 'button', className: 'text-link more' });
      threadPicker(holder, toggle, output, 'ask-thread', () => thread);
      holder.addEventListener('change', (event) => {
        thread = Number(event.target.value);
        output.textContent = threadName(thread);
      });
      holder.querySelector(`input[value="${thread}"]`).checked = true;
      output.textContent = threadName(thread);
      threadField = make('fieldset', { className: 'field' }, make('legend', {}, make('span', { textContent: t('fThreadLabel') }), ' ', output), holder, toggle);
    }

    const stepper = quantityStepper((n) => (quantity = n));

    form.append(
      make(
        'header',
        { className: 'section-head', style: 'margin:0' },
        collection ? linkTo({ c: collection.handle }, { className: 'eyebrow', textContent: titleOf(collection), style: 'text-decoration:none' }) : null,
        make('h1', { textContent: product.title }),
      ),
      price,
      ...optionRows,
      ...askFields,
      threadField,
      make('div', { className: 'product-buy' }, stepper, addButton),
      added,
      product.description ? make('p', { className: 'product-description', textContent: product.description }) : null,
      product.etsy ? out(ETSY.listing(product.etsy), { className: 'text-link', style: 'justify-self:start' }, t('viewOnEtsy'), arrow()) : null,
    );
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const variant = variantFor(product, chosen);
      if (!variant?.available) return;
      // Every requested text must be filled in before the piece goes in the cart.
      for (const [k, value] of Object.entries(asks)) {
        if (value) continue;
        const input = form.querySelector(`#ask-${k}`);
        form.querySelector(`#ask-${k}-error`).textContent = t('needAsk');
        input.setAttribute('aria-invalid', 'true');
        input.focus();
        return;
      }
      const attributes = [...Object.entries(asks).map(([k, value]) => [ASKS[k].key, value]), ...(threadField ? [['Thread', threadOrderName(thread)]] : [])];
      addToCart({ product, variant, quantity, attributes });
      added.replaceChildren(make('span', { textContent: t('addedToCart') }), make('button', { type: 'button', className: 'text-link', textContent: t('viewCart'), onclick: openCart }));
    });

    page.replaceChildren(
      linkTo(collection ? { c: collection.handle } : {}, { className: 'text-link product-back', textContent: `← ${t('shopBack')}` }),
      make('div', { className: 'product-grid' }, make('div', { className: 'product-photos' }, make('div', { className: 'mat' }, photoFrame), thumbs), form),
    );
    showPhoto(product.images[0]);
    refresh();
    document.title = `${product.title} · ${SHOP.name}`;
  }

  const baseTitle = document.title;
  function route() {
    const params = new URLSearchParams(location.search);
    const product = products.find((p) => p.handle === params.get('item') && p.handle !== MONOGRAM_PRODUCT);
    catalogue.hidden = Boolean(product);
    page.hidden = !product;
    if (product) drawProduct(product);
    else {
      document.title = baseTitle;
      drawCatalogue(collections.some((c) => c.handle === params.get('c')) ? params.get('c') : '');
    }
  }
  window.addEventListener('popstate', route);
  route();
}
