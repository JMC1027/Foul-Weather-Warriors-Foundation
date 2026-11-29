(() => {
  'use strict';
  const store = 'https://ghaahx-t0.myshopify.com';
  const localPhoto = /^(?:images\/community\/)?[a-z0-9][a-z0-9-]*\.(?:webp|jpe?g|png)$/i;
  const shopPhoto = value => {
    try {
      const url = new URL(value);
      return url.origin === store && url.pathname.startsWith('/cdn/shop/files/') && !url.username && !url.password;
    } catch { return false; }
  };
  const productUrl = value => {
    try {
      const url = new URL(value);
      return url.origin === store && /^\/products\/[^/]+\/?$/.test(url.pathname) && !url.username && !url.password;
    } catch { return false; }
  };
  const validImage = item => item && typeof item.alt === 'string' && item.alt.trim() && item.alt.length <= 200 &&
    [item.width,item.height].every(n => Number.isInteger(n) && n > 0 && n <= 6000);
  const validPhoto = item => validImage(item) && typeof item.src === 'string' && localPhoto.test(item.src);
  const validProduct = item => validImage(item) && shopPhoto(item.src) && productUrl(item.href) &&
    typeof item.label === 'string' && item.label.trim() && item.label.length <= 100;
  const validate = data => !!data && Array.isArray(data.photos) && data.photos.length <= 18 && data.photos.every(validPhoto) &&
    Array.isArray(data.products) && data.products.length <= 12 && data.products.every(validProduct) &&
    new Set(data.photos.map(i=>i.src)).size === data.photos.length && new Set(data.products.map(i=>new URL(i.href).pathname.replace(/\/$/,''))).size === data.products.length;
  const makeImage = item => {
    const img = document.createElement('img');
    img.src = item.src;
    img.alt = item.alt;
    img.width = item.width; img.height = item.height;
    img.loading = 'lazy'; img.decoding = 'async';
    if (shopPhoto(item.src)) {
      const large = new URL(item.src); large.searchParams.set('width', '832');
      const small = new URL(item.src); small.searchParams.set('width', '352');
      img.srcset = small.href + ' 352w, ' + large.href + ' 832w';
      img.sizes = '(max-width: 480px) 90vw, (max-width: 760px) 42vw, 30vw';
    }
    return img;
  };
  const render = (data, photos, products) => {
    if (!validate(data)) return false;
    if (photos) photos.replaceChildren(...data.photos.map((item,n) => {
      const img = makeImage(item);
      if (n === 0) img.className = 'community-lead';
      else if (n === 1) img.className = 'community-outdoors';
      else if (n === 2) img.className = 'community-meal';
      if (n >= 3) { img.style.height = 'auto'; img.style.aspectRatio = '4 / 3'; }
      return img;
    }));
    if (products) products.replaceChildren(...data.products.map(item => {
      const a = document.createElement('a');
      a.className = 'product-card'; a.href = item.href; a.target = '_blank'; a.rel = 'noopener';
      const label = document.createElement('span'); label.textContent = item.label;
      const arrow = document.createElement('b'); arrow.textContent = '→'; arrow.setAttribute('aria-hidden','true');
      label.append(arrow); a.append(makeImage(item),label); return a;
    }));
    return true;
  };
  async function read() {
    const response = await fetch('./homepage-content.json');
    if (!response.ok) throw new Error('Could not load homepage content.');
    const data = await response.json();
    if (!validate(data)) throw new Error('Homepage content is not valid.');
    return data;
  }
  window.FWWFHomepage = Object.freeze({read, validate, render, validPhoto, validProduct});
  const photos = document.querySelector('[data-community-content]'), products = document.querySelector('[data-product-content]');
  if (photos || products) read().then(data => render(data,photos,products)).catch(() => {});
})();
