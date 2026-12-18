/* 静态站前台脚本：搜索 + 分类 + 价格筛选（全部在本地完成，无需后端） */
(function () {
  'use strict';

  var grid = document.getElementById('toolGrid');
  if (!grid) return;

  var cards = Array.prototype.slice.call(grid.querySelectorAll('.tool-card'));
  var countEl = document.getElementById('resultCount');
  var emptyEl = document.getElementById('emptyState');
  var inputs = Array.prototype.slice.call(document.querySelectorAll('[data-search-input]'));
  var forms = Array.prototype.slice.call(document.querySelectorAll('[data-search-form]'));
  var chips = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));

  var tplKeyword = grid.getAttribute('data-count-keyword') || '{q} · {n}';
  var tplPlain = grid.getAttribute('data-count-plain') || '{n}';
  var emptyText = grid.getAttribute('data-empty') || '';

  var params = new URLSearchParams(window.location.search);
  var state = {
    q: (params.get('q') || '').trim(),
    category: params.get('category') || '',
    pricing: params.get('pricing') || ''
  };

  function syncUrl() {
    var next = new URLSearchParams();
    if (state.q) next.set('q', state.q);
    if (state.category) next.set('category', state.category);
    if (state.pricing) next.set('pricing', state.pricing);
    var qs = next.toString();
    try {
      window.history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : '') + window.location.hash);
    } catch (err) {
      /* file:// 等环境可能禁止改写地址栏，忽略即可 */
    }
  }

  function apply() {
    var kw = state.q.toLowerCase();
    var visible = 0;

    cards.forEach(function (card) {
      var text = (card.getAttribute('data-search') || '').toLowerCase();
      var matchKeyword = !kw || text.indexOf(kw) !== -1;
      var matchCategory = !state.category || card.getAttribute('data-category') === state.category;
      var matchPricing = !state.pricing || card.getAttribute('data-pricing') === state.pricing;
      var match = matchKeyword && matchCategory && matchPricing;
      card.hidden = !match;
      if (match) visible++;
    });

    inputs.forEach(function (input) {
      if (input.value !== state.q) input.value = state.q;
    });

    if (countEl) {
      var tpl = state.q ? tplKeyword : tplPlain;
      countEl.textContent = tpl
        .replace('{q}', state.q)
        .replace('{n}', String(visible));
    }

    if (emptyEl) {
      emptyEl.hidden = visible !== 0;
      if (emptyText && !emptyEl.textContent.trim()) emptyEl.textContent = emptyText;
    }

    chips.forEach(function (chip) {
      var field = chip.getAttribute('data-filter');
      var value = chip.getAttribute('data-value') || '';
      var active;
      if (field === 'q') {
        active = !!state.q && state.q.toLowerCase() === value.toLowerCase();
      } else {
        active = state[field] === value;
      }
      chip.classList.toggle('active', active);
      if (active) {
        chip.setAttribute('aria-current', 'true');
      } else {
        chip.removeAttribute('aria-current');
      }
    });

    syncUrl();
  }

  document.addEventListener('click', function (event) {
    var chip = event.target.closest ? event.target.closest('[data-filter]') : null;
    if (!chip) return;
    var field = chip.getAttribute('data-filter');
    if (field !== 'q' && field !== 'category' && field !== 'pricing') return;
    event.preventDefault();
    state[field] = chip.getAttribute('data-value') || '';
    apply();
  });

  forms.forEach(function (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var input = form.querySelector('[data-search-input]');
      state.q = input ? input.value.trim() : state.q;
      apply();
    });
  });

  var timer;
  inputs.forEach(function (input) {
    input.addEventListener('input', function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        state.q = input.value.trim();
        apply();
      }, 120);
    });
  });

  apply();
})();
