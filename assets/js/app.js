/* ============================================================
   THE FILMIC EYE — interaction layer
   Vanilla JS, no dependencies, works fully offline.
   ============================================================ */
(function () {
  'use strict';

  var STORE_KEY = 'filmiceye.progress.v1';
  var store = {};
  try { store = JSON.parse(localStorage.getItem(STORE_KEY) || '{}'); } catch (e) { store = {}; }
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) {} }

  /* ---------- View routing ---------- */
  var views = Array.prototype.slice.call(document.querySelectorAll('.view'));
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));

  function showView(id, push) {
    views.forEach(function (v) { v.classList.toggle('active', v.id === 'view-' + id); });
    links.forEach(function (l) { l.classList.toggle('active', l.getAttribute('data-view') === id); });
    var main = document.querySelector('.main');
    if (main) main.scrollTop = 0;
    window.scrollTo({ top: 0, behavior: 'auto' });
    closeSidebar();
    if (push !== false && location.hash !== '#' + id) {
      history.pushState({ view: id }, '', '#' + id);
    }
    document.title = capitalize(id.replace(/-/g, ' ')) + ' · The Filmic Eye';
  }
  function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  links.forEach(function (l) {
    l.addEventListener('click', function (e) {
      e.preventDefault();
      showView(l.getAttribute('data-view'));
    });
  });

  // Any element with data-goto acts as an internal link
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-goto]');
    if (t) { e.preventDefault(); showView(t.getAttribute('data-goto')); }
  });

  window.addEventListener('popstate', function () {
    var id = (location.hash || '#overview').slice(1);
    showView(id, false);
  });

  /* ---------- Accordions (modules) ---------- */
  document.addEventListener('click', function (e) {
    var head = e.target.closest('.module-head');
    if (!head) return;
    var mod = head.closest('.module');
    mod.classList.toggle('open');
  });

  /* ---------- Interactive checklists with persistence ---------- */
  function checklistKey(li) {
    var list = li.closest('[data-checklist]');
    var listId = list ? list.getAttribute('data-checklist') : 'x';
    var idx = Array.prototype.indexOf.call(li.parentNode.children, li);
    return 'ck:' + listId + ':' + idx;
  }
  function refreshProgress() {
    document.querySelectorAll('[data-progress-for]').forEach(function (bar) {
      var listId = bar.getAttribute('data-progress-for');
      var list = document.querySelector('[data-checklist="' + listId + '"]');
      if (!list) return;
      var items = list.querySelectorAll('li');
      var done = list.querySelectorAll('li.done').length;
      var pct = items.length ? Math.round((done / items.length) * 100) : 0;
      var fill = bar.querySelector('.progress-fill');
      var txt = bar.querySelector('.progress-txt');
      if (fill) fill.style.width = pct + '%';
      if (txt) txt.textContent = done + ' of ' + items.length + ' complete · ' + pct + '%';
    });
  }
  function initChecklists() {
    document.querySelectorAll('[data-checklist].interactive li').forEach(function (li) {
      var key = checklistKey(li);
      if (store[key]) li.classList.add('done');
      li.addEventListener('click', function () {
        li.classList.toggle('done');
        store[key] = li.classList.contains('done');
        save();
        refreshProgress();
      });
    });
    refreshProgress();
  }

  /* ---------- Glossary search ---------- */
  var gsearch = document.getElementById('glossary-search');
  if (gsearch) {
    gsearch.addEventListener('input', function () {
      var q = gsearch.value.trim().toLowerCase();
      document.querySelectorAll('.gloss-item').forEach(function (it) {
        var txt = it.textContent.toLowerCase();
        it.style.display = !q || txt.indexOf(q) !== -1 ? '' : 'none';
      });
    });
  }

  /* ---------- Mobile sidebar ---------- */
  var sidebar = document.querySelector('.sidebar');
  var scrim = document.querySelector('.scrim');
  function openSidebar() { if (sidebar) sidebar.classList.add('open'); if (scrim) scrim.classList.add('show'); }
  function closeSidebar() { if (sidebar) sidebar.classList.remove('open'); if (scrim) scrim.classList.remove('show'); }
  var menuBtn = document.querySelector('.menu-btn');
  if (menuBtn) menuBtn.addEventListener('click', openSidebar);
  if (scrim) scrim.addEventListener('click', closeSidebar);

  /* ---------- Smooth in-page anchor links (TOC) ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-anchor]');
    if (!a) return;
    e.preventDefault();
    var el = document.querySelector(a.getAttribute('href'));
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  /* ---------- Init ---------- */
  function init() {
    initChecklists();
    var start = (location.hash || '#overview').slice(1);
    if (!document.getElementById('view-' + start)) start = 'overview';
    showView(start, false);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else { init(); }
})();
