(() => {
  'use strict';
  const root = document.getElementById('catalogue');
  if (!root) return;
  const zh = root.dataset.lang === 'zh';
  const form = root.querySelector('.catalog-controls');
  const counter = root.querySelector('[data-results]');
  const clear = root.querySelector('.catalog-status [data-clear]');
  const clearLabel = clear.textContent;
  const empty = root.querySelector('.catalog-empty');
  const pageList = root.querySelector('[data-page-list]');
  const pager = root.querySelector('.catalog-pager');
  const pageSize = 10;
  const heading = root.querySelector('#directory-heading');
  const filters = ['q','domain','workflow','access'];
  const aliases = JSON.parse(root.dataset.typeAliases);

  const fieldLabels = new Map([...form.elements.domain.options].map(option => [option.value, option.text]));
  const typeLabels = new Map([...form.elements.workflow.options].map(option => [option.value, option.text]));
  const normalize = value => value.normalize('NFKC').toLocaleLowerCase();
  const rows = [...root.querySelectorAll('.catalog-row')].map(element => {
    const {domain,workflow,access} = element.dataset;
    const text = normalize([
      element.querySelector('h3').textContent, element.querySelector('.catalog-copy p').textContent,
      element.dataset.translation, domain, workflow, fieldLabels.get(domain), typeLabels.get(workflow),
      access,
    ].join(' '));
    return {element, text, domain, workflow, access};
  }).sort((a,b)=>Number(a.element.dataset.order)-Number(b.element.dataset.order));

  // Keep native intersection links readable without scripts. Enhanced pagination
  // reuses those same rows in one alphabetical list and retains every anchor.
  pageList.append(...rows.map(row => row.element));
  const anchors = document.createDocumentFragment();
  for (const group of root.querySelectorAll('.catalog-group')) {
    group.replaceChildren();
    anchors.append(group);
  }
  heading.closest('.directory-heading').before(anchors);
  pageList.hidden = false;
  let currentPage = 1;

  function taskCount(n) {
    return zh ? n + ' 道任务' : n + (n === 1 ? ' task' : ' tasks');
  }

  function params() {
    const fileQuery = location.protocol === 'file:' && location.hash.startsWith('#?');
    return new URLSearchParams(window.afePreviewAddress?.search ?? (fileQuery ? location.hash.slice(2).split('#')[0] : location.search));
  }

  function currentAnchor() {
    if (window.afePreviewAddress) return window.afePreviewAddress.hash;
    if (location.protocol !== 'file:' || !location.hash.startsWith('#?')) return location.hash;
    const start = location.hash.indexOf('#',2);
    return start < 0 ? '' : location.hash.slice(start);
  }

  function readQuery() {
    const query = params();
    for (const key of filters) {
      const control = form.elements.namedItem(key);
      let value = query.get(key) || '';
      if (key === 'workflow' && !typeLabels.has(value) && Object.hasOwn(aliases,value)) value = aliases[value];
      control.value = control.options && ![...control.options].some(option => option.value === value) ? '' : value;
    }
    const number = query.get('page');
    currentPage = /^\d+$/.test(number) ? Math.max(1,Number(number)) : 1;
  }

  function setPage(query,page) {
    if (page > 1) query.set('page',String(page));
    else query.delete('page');
  }

  function queryFromForm() {
    const query = params();
    for (const key of filters) {
      const value = form.elements.namedItem(key).value.trim();
      if (value) query.set(key,value);
      else query.delete(key);
    }
    setPage(query,currentPage);
    return query;
  }

  function storeQuery(query,push,anchor) {
    const search = query.size ? '?' + query : '';
    if (window.afePreviewAddress) {
      window.afePreviewAddress.setSearch(search,push,anchor);
    } else {
      const url = new URL(location.href);
      if (url.protocol === 'file:') {
        const fragment = anchor ?? currentAnchor();
        url.hash = search + (fragment ? '#' + fragment.replace(/^#/,'') : '');
      }
      else {
        url.search = search;
        if (anchor !== undefined) url.hash = anchor;
      }
      if (url.href !== location.href) history[push ? 'pushState' : 'replaceState'](null,'',url);
    }
    window.dispatchEvent(new Event('afe:addresschange'));
  }

  function displayPager(last,query) {
    pager.hidden = last <= 1;
    if (pager.hidden) return;
    const address = new URLSearchParams(query);
    function target(link,page) {
      setPage(address,page);
      link.href = '?' + address + '#task-directory';
      link.dataset.page = page;
    }
    for (const [link,page] of [[pager.querySelector('[data-previous]'),currentPage-1],[pager.querySelector('[data-next]'),currentPage+1]]) {
      if (page >= 1 && page <= last) {
        target(link,page);
        link.removeAttribute('aria-disabled');
      } else {
        link.removeAttribute('href');
        delete link.dataset.page;
        link.setAttribute('aria-disabled','true');
      }
    }
    const numbers = last <= 6 ? Array.from({length:last},(_,i)=>i+1)
      : [...new Set([1,currentPage-1,currentPage,currentPage+1,last].filter(n => n >= 1 && n <= last))].sort((a,b)=>a-b);
    const list = pager.querySelector('ol');
    list.replaceChildren();
    let previous = 0;
    for (const page of numbers) {
      if (page - previous > 1) {
        const gap = document.createElement('li');
        gap.textContent = '…';
        gap.setAttribute('aria-hidden','true');
        list.append(gap);
      }
      const item = document.createElement('li'), link = document.createElement('a');
      target(link,page);
      link.textContent = page;
      link.setAttribute('aria-label',zh ? '第 ' + page + ' 页' : 'Page ' + page);
      if (page === currentPage) link.setAttribute('aria-current','page');
      item.append(link);
      list.append(item);
      previous = page;
    }
  }

  function apply() {
    const words = normalize(form.elements.q.value).trim().split(/\s+/).filter(Boolean);
    const {domain,workflow,access} = form.elements;
    const matches = [];
    for (const row of rows) {
      row.element.hidden = true;
      const inAccess = !access.value || row.access === access.value;
      if (!inAccess || !words.every(word => row.text.includes(word))) continue;
      if ((!domain.value || row.domain === domain.value) && (!workflow.value || row.workflow === workflow.value)) matches.push(row.element);
    }
    const n = matches.length, last = Math.max(1,Math.ceil(n/pageSize));
    currentPage = Math.min(currentPage,last);
    const start = (currentPage-1)*pageSize, end = Math.min(n,start+pageSize);
    for (const element of matches.slice(start,end)) element.hidden = false;
    const query = queryFromForm();
    if (query.toString() !== params().toString()) storeQuery(query,false);
    displayPager(last,query);
    form.hidden = false;
    counter.textContent = last <= 1 ? taskCount(n)
      : zh ? '第 ' + (start+1) + '–' + end + ' 条，共 ' + taskCount(n) : (start+1) + '–' + end + ' of ' + taskCount(n);
    clear.hidden = !(words.length || domain.value || workflow.value || access.value);
    clear.textContent = clearLabel;
    empty.hidden = n > 0;
    if (!empty.hidden) {
      empty.querySelector('h2').textContent = zh ? '未找到匹配的任务' : 'No matching tasks';
      empty.querySelector('p').textContent = zh ? '可以更换搜索词或清除筛选条件。' : 'Try another search term or clear the filters to explore the collection.';
    }
  }

  function writeQuery(push, anchor = '#task-directory', page = 1) {
    currentPage = page;
    storeQuery(queryFromForm(),push,anchor);
    apply();
  }

  function focusDirectory() {
    heading.focus({preventScroll:true});
    form.scrollIntoView({block:'start'});
  }

  function modified(event) {
    return event.ctrlKey || event.metaKey || event.shiftKey || event.altKey;
  }

  form.addEventListener('input',event => {
    if (event.target.name === 'q') writeQuery(false);
  });
  form.addEventListener('change',event => {
    if (event.target.tagName === 'SELECT') writeQuery(true);
  });
  form.addEventListener('submit',event => {
    event.preventDefault();
    writeQuery(false);
  });
  pager.addEventListener('click',event => {
    const link = event.target.closest('a[data-page]');
    if (!link || modified(event)) return;
    event.preventDefault();
    writeQuery(true,'task-directory',Number(link.dataset.page));
    focusDirectory();
  });
  for (const link of root.querySelectorAll('[data-clear]')) link.addEventListener('click',event => {
    if (modified(event)) return;
    event.preventDefault();
    form.reset();
    writeQuery(true);
    form.elements.q.focus();
  });
  const gallery = root.querySelector('.gallery-filter');
  const cards = [...root.querySelectorAll('.gallery-card')];
  const tabs = [...root.querySelectorAll('[data-panel]')];
  const panels = [...root.querySelectorAll('[data-catalog-panel]')];
  const fieldButtons = [...gallery.querySelectorAll('button')];
  function chooseField(field) {
    for (const button of fieldButtons) button.setAttribute('aria-pressed',String(button.dataset.field === field));
    for (const card of cards) card.hidden = Boolean(field && card.dataset.field !== field);
    gallery.querySelector('[role=status]').textContent = taskCount(cards.filter(card => !card.hidden).length);
  }
  gallery.hidden = false;
  chooseField('');
  for (const button of fieldButtons) button.addEventListener('click',()=>chooseField(button.dataset.field));

  function syncPanels() {
    const anchor = currentAnchor(), query = params();
    const directory = filters.some(key=>query.has(key)) || query.has('page') || /^#(task-directory|tasks-|brief-)/.test(anchor);
    const chart = /^#(characteristics|task-distribution|field-|coverage-|activity-matrix)/.test(anchor);
    const active = anchor === '#open-tasks' ? 'open-tasks' : chart ? 'characteristics' :
      directory ? 'task-directory' : query.has('view') ? 'characteristics' : 'open-tasks';
    for (const tab of tabs) {
      if (tab.dataset.panel === active) tab.setAttribute('aria-current','location');
      else tab.removeAttribute('aria-current');
    }
    for (const panel of panels) panel.hidden = panel.id !== active;
  }
  for (const tab of tabs) tab.addEventListener('click',event => {
    if (modified(event)) return;
    event.preventDefault();
    storeQuery(params(),true,'#' + tab.dataset.panel);
  });
  function restore() {
    readQuery();
    const anchor = currentAnchor();
    const index = rows.findIndex(row => '#brief-' + row.element.dataset.taskId === anchor);
    if (index >= 0) {
      form.reset();
      currentPage = Math.floor(index/pageSize) + 1;
    }
    apply();
    syncPanels();
    if (index >= 0) rows[index].element.scrollIntoView({block:'center'});
  }
  window.addEventListener('afe:addresschange',syncPanels);
  window.addEventListener('hashchange',restore);
  window.addEventListener('popstate',restore);
  const initial = params();
  const anchor = currentAnchor();
  root.dataset.filtering = '';
  form.hidden = false;
  restore();
  const directoryQuery = filters.some(key => initial.has(key)) || initial.has('page');
  if (directoryQuery && (!anchor || anchor === '#task-directory' || anchor.startsWith('#tasks-') || anchor.startsWith('#?'))) {
    form.scrollIntoView({block:'start'});
  }
})();
