'use strict';
(() => {
const query = document.querySelector('#query');
const presets = [...document.querySelectorAll('.preset')];
const note = document.querySelector('#scope');
const form = document.querySelector('form');
const load = document.querySelector('#load');
const live = document.querySelector('#engine-status');
let search;
function update() {
  let selected = null;
  for (const b of presets) {
    const active = b.textContent === query.value.trim();
    b.setAttribute('aria-pressed', String(active));
    if (active) selected = b;
  }
  note.textContent = selected ? selected.dataset.hint : '';
  query.setCustomValidity('');
  document.querySelector('#engine').hidden = true;
  if (search) live.textContent = '站内检索已就绪，提交后在下方显示新结果。';
}
for (const b of presets) b.addEventListener('click', () => {
  query.value = b.textContent;
  update();
});
query.addEventListener('input', update);
form.addEventListener('submit', event => {
  const term = query.value.trim();
  if (!term) {
    event.preventDefault();
    query.setCustomValidity('请输入检索词。');
    query.reportValidity();
  } else if (search) {
    event.preventDefault();
    try {
      document.querySelector('#engine').hidden = false;
      search.execute(term);
      live.textContent = '已提交站内检索。';
    } catch {
      search = undefined;
      document.querySelector('#engine').hidden = true;
      live.textContent = '站内结果暂不可用。请再次提交，在 Google 查看。';
    }
  }
});
load.addEventListener('click', () => {
  load.disabled = true;
  live.textContent = '正在连接 Google 检索组件。仍可直接提交检索。';
  let done = false;
  function fallback() {
    if (done) return;
    done = true;
    search = undefined;
    live.textContent = '站内检索暂不可用。仍可直接提交，或打开来源目录。';
  }
  const timeout = setTimeout(fallback, 12000);
  window.__gcse = {
    parsetags:'explicit',
    callback() {
      if (done) return;
      try {
        const engine = window.google.search.cse.element;
        engine.render({div:'engine',tag:'searchresults-only',gname:'onco',attributes:{autoSearchOnLoad:false}});
        const element = engine.getElement('onco');
        if (!element || typeof element.execute !== 'function') return fallback();
        search = element;
        clearTimeout(timeout); done = true;
        live.textContent = '站内检索已就绪，提交后在下方显示新结果。';
      } catch {fallback();}
    }
  };
  const external = document.createElement('script');
  external.src = 'https://cse.google.com/cse.js?cx=be7bb88cf088cea88';
  external.async = true;
  external.onerror = fallback;
  document.head.appendChild(external);
});
update();
document.querySelector('#presets').hidden = false;
document.querySelector('#fallback').hidden = true;
load.hidden = false;

})();
