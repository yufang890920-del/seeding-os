/* Gayalab Seeding OS — vanilla JS, localStorage, no build step */
(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (v) => Number(v || 0).toLocaleString('en-US');
  const money = (v) => 'Rp' + Number(v || 0).toLocaleString('en-US');
  const pct = (v) => (Number(v || 0)).toFixed(v < 1 ? 2 : 1) + '%';
  const uid = (p) => p + Math.random().toString(36).slice(2, 8);
  const KEY = 'gayalab.seeding.v2';
  const IS_LOCAL = ['127.0.0.1', 'localhost', '::1'].includes(location.hostname);
  function codexEndpoint() {
    const configured = String(S.settings.codexApi || '').trim();
    if (configured) return configured.replace(/\/$/, '');
    return IS_LOCAL ? 'http://127.0.0.1:8767' : '';
  }
  const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

  const ICONS = {
    grid: '<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    calendar: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    chart: '<path d="M3 3v18h18"/><path d="m7 15 4-4 4 4 5-7"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/>',
    external: '<path d="M15 3h6v6M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    check: '<path d="m20 6-11 11-5-5"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 15-6l3 3"/><path d="M21 3v6h-6"/><path d="M21 12a9 9 0 0 1-15 6l-3-3"/><path d="M3 21v-6h6"/>',
    play: '<path d="m8 5 11 7-11 7Z"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7l1-1"/>',
    filter: '<path d="M4 4h16l-6 7v6l-4 2v-8Z"/>',
    spark: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8Z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 21h14"/>',
    alert: '<path d="M12 3 2 21h20Z"/><path d="M12 9v5M12 18h.01"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>'
  };
  const icon = (name, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.grid}</svg>`;

  function seedState() {
    const s = JSON.parse(JSON.stringify(window.SEED));
    s.version = 2;
    s.ui = { page: 'overview', day: 0, postFilter: 'all', postQuery: '', postType: 'all', publishFilter: 'todo', planFilter: 'all' };
    s.plan = [];
    return s;
  }
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return seedState();
      const s = JSON.parse(raw);
      if (!s || s.version !== 2) return seedState();
      s.ui = Object.assign({ page: 'overview', day: 0, postFilter: 'all', postQuery: '', postType: 'all', publishFilter: 'todo', planFilter: 'all' }, s.ui || {});
      s.settings = Object.assign({}, window.SEED.settings, s.settings || {});
      if (!Array.isArray(s.adjacentScenes) || !s.adjacentScenes.length) s.adjacentScenes = JSON.parse(JSON.stringify(window.SEED.adjacentScenes));
      if (!Array.isArray(s.advantages)) s.advantages = [];
      if (!Array.isArray(s.posts)) s.posts = [];
      if (!Array.isArray(s.accounts)) s.accounts = [];
      if (!Array.isArray(s.metrics)) s.metrics = [];
      if (!Array.isArray(s.plan)) s.plan = [];
      s.codexStrategy = s.codexStrategy || null;
      return s;
    } catch (e) { return seedState(); }
  }
  let S = load();

  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function weekDates() {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date((S.settings.weekStart || '2026-11-30') + 'T12:00:00');
      d.setDate(d.getDate() + i);
      return d.toISOString().slice(0, 10);
    });
  }
  function dateFmt(d) { const x = new Date(d + 'T12:00:00'); return `${x.getMonth() + 1}/${x.getDate()}`; }
  function dowFmt(d) { return WEEKDAYS[new Date(d + 'T12:00:00').getDay()]; }
  function dateFull(d) { const x = new Date(d + 'T12:00:00'); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; }
  function todayIndex() { const ds = weekDates(); const i = ds.indexOf(new Date().toISOString().slice(0, 10)); return i >= 0 ? i : 0; }

  function readyAccounts() { return S.accounts.filter((a) => a.status === '可派单'); }
  function calc() {
    const st = S.settings;
    const ready = readyAccounts();
    const videos = ready.length * Number(st.videosPerAccount || 0);
    const ugcClicks = videos * Number(st.avgViews || 0) * (Number(st.videoCtr || 0) / 100);
    const profileVisits = Number(st.commentGoal || 0) * (Number(st.profileVisitRate || 0) / 100);
    const profileClicks = profileVisits * (Number(st.profileCtr || 0) / 100);
    const searchVisits = Number(st.commentGoal || 0) * (Number(st.searchRate || 0) / 100);
    const searchClicks = searchVisits * (Number(st.searchCtr || 0) / 100);
    const total = ugcClicks + profileClicks + searchClicks;
    const remaining = Math.max(0, Number(st.targetClicks || 0) - profileClicks - searchClicks);
    const requiredViews = videos && Number(st.videoCtr) ? remaining / (videos * (Number(st.videoCtr) / 100)) : 0;
    return { videos, ugcClicks, profileVisits, profileClicks, searchVisits, searchClicks, total, gap: Number(st.targetClicks || 0) - total, requiredViews, ready: ready.length };
  }

  function weekMetrics() { const ds = weekDates(); return ds.map((d) => S.metrics.find((m) => m.date === d) || { date: d, comments: 0, videos: 0, views: 0, profileVisits: 0, searchVisits: 0, clicks: 0, orders: 0, gmv: 0 }); }
  function sumMetrics(ms, key) { return ms.reduce((a, m) => a + Number(m[key] || 0), 0); }
  function metricFor(date) { return S.metrics.find((m) => m.date === date) || { date, comments: 0, videos: 0, views: 0, profileVisits: 0, searchVisits: 0, clicks: 0, orders: 0, gmv: 0 }; }
  function formatShortDate(d) { const x = new Date(d + 'T12:00:00'); return `${x.getMonth() + 1}.${x.getDate()}`; }

  function commentFor(post, layer, i) {
    if (Array.isArray(S.commentBank) && S.commentBank.length) {
      const exact = S.commentBank.filter((c) => c.layer === layer);
      const pool = exact.length ? exact : S.commentBank;
      let text = pool[(i + (post?.id?.charCodeAt(1) || 0)) % pool.length].text;
      if (layer === 'profile' && !/profil/i.test(text)) text += ' ' + S.ctaProfile[i % S.ctaProfile.length];
      if (layer === 'search' && !/gayalab|search/i.test(text)) text += ' ' + S.ctaSearch[i % S.ctaSearch.length];
      return text;
    }
    const qSeeds = (S.commentSeeds[post?.type] || S.commentSeeds.general || []);
    const sSeeds = (S.commentStatements?.[post?.type] || S.commentStatements?.general || []);
    const useStatement = i % 2 === 0 && sSeeds.length;
    const seeds = useStatement ? sSeeds : qSeeds;
    let text = seeds[(i + (post?.id?.charCodeAt(1) || 0)) % Math.max(1, seeds.length)] || 'Ini outfit yang gampang ditiru. Kaos putihnya yang jadi penentu, ya?';
    if (layer === 'profile') text += ' ' + S.ctaProfile[i % S.ctaProfile.length];
    if (layer === 'search') text += ' ' + S.ctaSearch[i % S.ctaSearch.length];
    return text;
  }
  const COPY_TAILS = {
    kemeja: ['Kemejanya dipakai terbuka atau dikancing?', 'Bagian lengan dalamnya kelihatan nggak?', 'Ini buat kerja atau jalan santai?', 'Kemejanya bahan apa, jatuhnya ringan?'],
    polo: ['Polo-nya dipakai ke acara formal juga?', 'Kerahnya masih nyaman seharian?', 'Ini fit regular atau agak slim?', 'Bagian lengan dalamnya kelihatan nggak?'],
    jeans: ['Jeans-nya potongan baggy atau straight?', 'Atasannya size berapa kalau boleh tahu?', 'Ini buat jalan lama atau cuma santai?', 'Kaosnya kelihatan jatuh, bukan nempel?'],
    outfit: ['Outer-nya juga senada sama kaosnya?', 'Ini dipakai buat kerja atau weekend?', 'Kaosnya yang bikin clean atau potongannya?', 'Kamu ganti outer atau tetap pakai kaos yang sama?'],
    complaint: ['Setelah dicuci masih sama nggak?', 'Ini kaos lama atau baru beli?', 'Bagian lehernya masih aman?', 'Kamu akhirnya ganti bahan atau tetap pakai?'],
    general: ['Ini buat kerja atau santai?', 'Outer-nya juga dari brand yang sama?', 'Kaosnya size berapa?', 'Yang bikin rapi kaosnya atau potongannya?']
  };
  const COPY_TAILS_STATEMENT = {
    kemeja: ['Bagian dalamnya yang bikin look-nya rapi.', 'Warna netralnya aman buat kerja.', 'Potongan luarnya yang bikin beda.'],
    polo: ['Kerahnya yang bikin rapi.', 'Warnanya aman buat kerja.', 'Fit-nya yang bikin nyaman.'],
    jeans: ['Proporsi atasannya yang bikin seimbang.', 'Warna jeans-nya yang bikin look bersih.', 'Bagian bawahnya yang bikin beda.'],
    outfit: ['Item yang dipakai ulangnya yang bikin bagus.', 'Proporsinya yang bikin rapi.', 'Detail kecilnya yang bikin niat.'],
    complaint: ['Setelah dicuci memang paling kelihatan.', 'Bagian lehernya yang paling ngaruh.', 'Bahan yang agak berat lebih aman.'],
    general: ['Proporsinya yang bikin beda.', 'Detail kecilnya yang bikin rapi.', 'Warnanya yang bikin enak dilihat.']
  };
  function buildPlan() {
    const dates = weekDates();
    const accounts = S.accounts.filter((a) => a.status !== '暂停');
    const commentAccounts = accounts.filter((a) => a.status === '可派单');
    const assignable = commentAccounts.length ? commentAccounts : accounts;
    const posts = S.posts.filter((p) => p.status !== '不合格');
    const pool = posts.length ? posts : S.posts;
    const goal = Math.max(1, Number(S.settings.commentGoal || 30));
    const profileN = Math.round(goal * 0.15);
    const searchN = Math.round(goal * 0.05);
    const plan = [];
    dates.forEach((date, di) => {
      const usedCopy = new Set();
      accounts.forEach((a, ai) => {
        const n = Math.max(1, Number(a.dailyVideos || S.settings.videosPerAccount || 1));
        for (let v = 0; v < n; v++) {
          plan.push({
            id: `v-${di}-${ai}-${v}`, date, time: v === 0 ? '09:30' : '19:30', type: 'video', accountId: a.id,
            concept: [S.weeklyThemes?.[di], (a.pillars && a.pillars[(v + di) % a.pillars.length])].filter(Boolean).join(' · ') || '产品场景演示',
            status: '待拍摄', url: '', publishedAt: '', dueAt: '', verification: '未到期'
          });
        }
      });
      if (assignable.length && pool.length) {
        for (let i = 0; i < goal; i++) {
          const a = assignable[i % assignable.length];
          const p = pool[(i + di * 3) % pool.length];
          const layer = i < goal - profileN - searchN ? 'none' : i < goal - searchN ? 'profile' : 'search';
          let copy = commentFor(p, layer, i);
          if (layer === 'none' && usedCopy.has(copy)) {
            const tails = copy.includes('?') ? (COPY_TAILS[p.type] || COPY_TAILS.general) : (COPY_TAILS_STATEMENT[p.type] || COPY_TAILS_STATEMENT.general);
            for (const tail of tails) {
              if (!usedCopy.has(copy + ' ' + tail)) { copy = copy + ' ' + tail; break; }
            }
          }
          usedCopy.add(copy);
          plan.push({
            id: `c-${di}-${i}`, date, time: ['10:30', '14:30', '20:00'][i % 3], type: 'comment', accountId: a.id,
            postId: p.id, layer, copy, floor: p.floor || '一级留言',
            status: '待准备', url: '', publishedAt: '', dueAt: '', verification: '未到期'
          });
        }
      }
    });
    return plan;
  }
  function planFor(date) { return S.plan.filter((t) => t.date === date); }
  function taskStats(tasks) {
    return {
      all: tasks.length,
      comments: tasks.filter((t) => t.type === 'comment').length,
      videos: tasks.filter((t) => t.type === 'video').length,
      done: tasks.filter((t) => ['已发布', '已验收'].includes(t.status)).length,
      pending: tasks.filter((t) => ['待准备', '待发布', '待拍摄'].includes(t.status)).length,
      verified: tasks.filter((t) => t.status === '已验收').length
    };
  }
  function postById(id) { return S.posts.find((p) => p.id === id); }
  function accById(id) { return S.accounts.find((a) => a.id === id); }
  function taskAccount(t) { return accById(t.accountId) || S.accounts[0]; }
  function taskPost(t) { return postById(t.postId) || S.posts[0]; }
  function layerLabel(layer) { return layer === 'profile' ? '软主页' : layer === 'search' ? '搜索' : '纯互动'; }
  function layerBadge(layer) { return layer === 'profile' ? 'blue' : layer === 'search' ? 'lime' : 'gray'; }
  function statusBadge(status) {
    const map = { '可派单': 'green', '待确认': 'amber', '不合格': 'red', '装修中': 'amber', '预热中': 'blue', '已发布': 'blue', '已验收': 'green', '未通过': 'red', '待准备': 'gray', '待发布': 'amber', '待拍摄': 'gray', '暂停': 'red' };
    return `<span class="badge ${map[status] || 'gray'}">${esc(status)}</span>`;
  }
  function scoreBadge(score) { return `<span class="num" style="font-weight:800;color:${score >= 80 ? 'var(--green)' : score >= 55 ? 'var(--amber)' : 'var(--red)'}">${score}</span>`; }
  function accountProgress(a) { const keys = Object.keys(a.checklist || {}); const done = keys.filter((k) => a.checklist[k]).length; return { done, total: keys.length || 1, pct: Math.round(done / (keys.length || 1) * 100) }; }

  function pageMeta() {
    const eligible = S.posts.filter((p) => p.status === '可派单').length;
    const m = {
      overview: ['评论截流工作台', '一周计划 · 3–5 个 UGC 号 · 目标 100 次产品点击/天', 'WEEK 01 / OVERVIEW'],
      strategy: ['策略拆解', '先定比较优势与相邻切入口，再反推每天需要多少内容。', 'STRATEGY / ADJACENT'],
      posts: ['热帖池', '只收原帖 ≤7 天、有热度、产品场景成立的帖子。', `POSTS / ${eligible} READY`],
      accounts: ['UGC 账号', '3–5 个账号，内容不用多，能定位、能挂橱窗即可。', `ACCOUNTS / ${S.accounts.length} PROFILES`],
      plan: ['一周计划', `${S.settings.commentGoal} 条评论 + 每条账号 2 条 UGC 内容，按 7 天排班。`, 'PLAN / 7 DAYS'],
      publish: ['发布台', '按派单发布，回填 URL；每条从发布时间起 T+48 验收。', 'PUBLISH / SOP'],
      data: ['数据看板', 'Demo 数据 · 关注产品点击、来源与账号效率。', 'DATA / DEMO']
    };
    return m[S.ui.page] || m.overview;
  }

  function sidebar() {
    const c = calc();
    const ms = weekMetrics();
    const weekClicks = sumMetrics(ms, 'clicks');
    const weekTarget = Number(S.settings.targetClicks || 100) * 7;
    const nav = [
      ['overview', '总览', 'grid'], ['strategy', '策略拆解', 'target'], ['posts', '热帖池', 'search'],
      ['accounts', 'UGC 账号', 'users'], ['plan', '一周计划', 'calendar'], ['publish', '发布台', 'send'], ['data', '数据看板', 'chart']
    ];
    const brand = S.settings.brand || 'YOUR BRAND';
    return `<aside class="sidebar">
      <div class="brand"><div class="brand-mark">${esc((brand || 'Y').slice(0, 1).toUpperCase())}</div><div><b>${esc(brand)}</b><span>SEEDING OS / ${esc((S.settings.market || 'BETA').toUpperCase())}</span></div></div>
      <div class="nav-label">WORKSPACE</div>
      <nav class="nav">${nav.map(([p, l, ic]) => `<button class="nav-item ${S.ui.page === p ? 'active' : ''}" data-action="nav" data-page="${p}">${icon(ic)}<span>${l}</span>${p === 'posts' ? `<span class="count">${S.posts.filter((x) => x.status === '可派单').length}</span>` : p === 'accounts' ? `<span class="count">${c.ready}/${S.accounts.length}</span>` : ''}</button>`).join('')}</nav>
      <div class="sidebar-foot">
        <div class="goal-mini"><span>WEEK CLICKS</span><b>${num(weekClicks)}<small> / ${num(weekTarget)}</small></b></div>
        <div class="meter"><i style="width:${Math.min(100, weekClicks / Math.max(1, weekTarget) * 100)}%"></i></div>
        <div class="badge-line" style="margin-top:7px">${codexEndpoint() ? '● CODEX · CONNECTED' : '● STATIC · SHARE MODE'}</div>
        <div class="side-note">目标 ${S.settings.targetClicks} clicks/day · ${c.ready} 个可派单账号<br>当前模型预估 ${c.total.toFixed(0)}/天 · 差额 ${Math.max(0, c.gap).toFixed(0)}</div>
        <button class="side-reset" data-action="open-project">项目设置 / 切换参考</button><br><button class="side-reset" data-action="reset-demo">重置示例数据</button>
      </div>
    </aside>`;
  }

  function topbar() {
    const [title, sub, eyebrow] = pageMeta();
    const actions = {
      overview: `<button class="btn" data-action="nav" data-page="plan">${icon('calendar')}本周计划</button><button class="btn primary" data-action="nav" data-page="publish">${icon('send')}今日发布台</button>`,
      strategy: `<button class="btn" data-action="nav" data-page="posts">${icon('search')}去看热帖</button><button class="btn primary" data-action="recalc">${icon('refresh')}重算目标</button>`,
      posts: `<button class="btn" data-action="open-find">${icon('spark')}找帖模板</button><button class="btn primary" data-action="open-post">${icon('plus')}新增热帖</button>`,
      accounts: `<button class="btn" data-action="nav" data-page="plan">${icon('calendar')}查看排班</button><button class="btn primary" data-action="open-account">${icon('plus')}新增 UGC 号</button>`,
      plan: `${IS_LOCAL ? `<button class="btn" data-action="codex-comments">${icon('spark')}Codex 重写评论</button>` : ''}<button class="btn" data-action="copy-day">${icon('copy')}复制今日评论</button><button class="btn" data-action="export-plan">${icon('download')}导出 CSV</button><button class="btn primary" data-action="generate-plan">${icon('refresh')}生成一周计划</button>`,
      publish: `<button class="btn" data-action="nav" data-page="plan">${icon('calendar')}查看计划</button><button class="btn primary" data-action="open-publish">${icon('send')}标记发布</button>`,
      data: `<button class="btn" data-action="nav" data-page="publish">${icon('send')}去发布台</button><button class="btn primary" data-action="open-metric">${icon('plus')}记录今日数据</button>`
    }[S.ui.page] || '';
    return `<header class="topbar"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1><p class="sub">${sub}</p></div><div class="top-actions"><span class="badge demo">DEMO</span><span class="badge-line">${dateFmt(weekDates()[0])} → ${dateFmt(weekDates()[6])}</span>${actions}</div></header>`;
  }

  /* ---------- Overview ---------- */
  function pageOverview() {
    const c = calc();
    const ms = weekMetrics();
    const wk = { clicks: sumMetrics(ms, 'clicks'), views: sumMetrics(ms, 'views'), orders: sumMetrics(ms, 'orders'), gmv: sumMetrics(ms, 'gmv') };
    const today = ms[0];
    const max = Math.max(Number(S.settings.targetClicks || 100), ...ms.map((m) => m.clicks), 1) * 1.25;
    const eligible = S.posts.filter((p) => p.status === '可派单').length;
    const topSource = Math.round(wk.clicks * 0.82);
    const profileSource = Math.round(wk.clicks * 0.12);
    const searchSource = Math.max(0, wk.clicks - topSource - profileSource);
    return `
    <section class="hero">
      <div>
        <div class="eyebrow">WEEK 01 · ${esc(S.settings.brand || 'YOUR BRAND')} · ${esc(S.settings.product || 'YOUR PRODUCT')}</div>
        <h2>本周评论计划</h2>
        <p>先确认产品/问题已经出现在原帖里，再用 UGC 号评论或回复。可从 ${esc(S.adjacentScenes.map((x) => x.name).slice(0, 4).join('、'))} 这些相邻场景进入。</p>
        <div class="hero-actions"><button class="btn primary" data-action="nav" data-page="plan">${icon('calendar')}看一周怎么排</button><button class="btn" data-action="nav" data-page="posts">${icon('search')}今日可派热帖</button><button class="btn" data-action="nav" data-page="strategy">${icon('target')}目标反推</button></div>
      </div>
      <div class="hero-target">
        <div class="ring" style="background:conic-gradient(var(--accent) 0deg ${Math.min(360, today.clicks / 100 * 360)}deg,#e2d9f1 ${Math.min(360, today.clicks / 100 * 360)}deg 360deg)"><div><b>${today.clicks}</b><span>CLICKS / DAY</span></div></div>
        <h3>${today.clicks >= 100 ? '今天达标' : '距离 100 还差 ' + (100 - today.clicks)}</h3>
        <p>Demo Day 1 · 目标 ${S.settings.targetClicks}/天 · 本周已累计 ${num(wk.clicks)} 次产品点击。</p>
      </div>
    </section>
    <div class="kpis">
      <div class="kpi"><div class="lab"><span>本周产品点击</span><span class="badge green">${Math.round(wk.clicks / 700 * 100)}% of goal</span></div><div class="val">${num(wk.clicks)}<small> / 700</small></div><div class="foot">目标 100 / 天 · ${wk.clicks >= 700 ? '已达成' : '差 ' + (700 - wk.clicks)}</div></div>
      <div class="kpi"><div class="lab"><span>今日点击</span><span class="badge blue">DEMO</span></div><div class="val">${today.clicks}<small> / 100</small></div><div class="foot">${today.clicks >= 100 ? '<span class="up">达标</span>' : '<span class="down">需要加量</span>'} · ${today.orders} 单</div></div>
      <div class="kpi"><div class="lab"><span>可派单 UGC 号</span><span class="badge lime">LIVE</span></div><div class="val">${c.ready}<small> / ${S.accounts.length}</small></div><div class="foot">${S.accounts.filter((a) => a.status !== '可派单').length} 个还在装修</div></div>
      <div class="kpi"><div class="lab"><span>可派单热帖</span><span class="badge amber">SOP</span></div><div class="val">${eligible}<small> / ${S.posts.length}</small></div><div class="foot">产品场景确认 + 7 天窗口</div></div>
    </div>
    <div class="grid grid-2 mt14">
      <div class="card">
        <div class="card-head"><div><div class="card-title">本周节奏</div><div class="card-sub">产品点击 vs 100/天目标</div></div><span class="badge-line">DEMO METRICS</span></div>
        <div class="week-bars">${ms.map((m, i) => `<div class="week-bar"><div class="track"><div class="fill ${m.clicks >= 100 ? 'hit' : ''}" style="height:${Math.max(4, m.clicks / max * 100)}%"></div></div><div class="v">${m.clicks}</div><div class="d">${dateFmt(m.date)}</div></div>`).join('')}</div>
        <div class="target-line"><span>100 / day</span></div>
        <div class="flex" style="justify-content:space-between"><span class="tiny">日目标 100</span><span class="tiny">周目标 700</span></div>
      </div>
      <div class="card">
        <div class="card-head"><div><div class="card-title">点击从哪里来</div><div class="card-sub">UGC 视频为主，评论负责把人带到主页/搜索</div></div></div>
        <div class="bar-row"><span class="l">UGC 视频</span><div class="t"><i style="width:82%"></i></div><span class="n">82%</span></div>
        <div class="bar-row"><span class="l">主页访问</span><div class="t"><i style="width:12%;background:#8ea1e8"></i></div><span class="n">12%</span></div>
        <div class="bar-row"><span class="l">搜索 ${esc(S.settings.brand || '品牌')}</span><div class="t"><i style="width:6%;background:#b4dd1f"></i></div><span class="n">6%</span></div>
        <div class="divider"></div>
        <div class="funnel">
          <div class="funnel-row"><span class="l">UGC 播放</span><div class="t"><i style="width:100%"></i></div><span class="n">${num(wk.views)}</span></div>
          <div class="funnel-row"><span class="l">主页访问</span><div class="t"><i style="width:38%"></i></div><span class="n">${num(sumMetrics(ms, 'profileVisits'))}</span></div>
          <div class="funnel-row"><span class="l">搜索访问</span><div class="t"><i style="width:14%"></i></div><span class="n">${num(sumMetrics(ms, 'searchVisits'))}</span></div>
          <div class="funnel-row"><span class="l">产品点击</span><div class="t"><i style="width:22%"></i></div><span class="n">${num(wk.clicks)}</span></div>
        </div>
      </div>
    </div>
    <div class="split mt14">
      <div class="card">
        <div class="card-head"><div><div class="card-title">今天先做</div><div class="card-sub">按 SOP 顺序：账号 → 热帖 → 评论 → 回填 URL</div></div><button class="btn sm" data-action="nav" data-page="publish">去发布</button></div>
        <div class="checklist">
          <div class="check-item"><span class="check-dot done">✓</span><span>确认 3 个 UGC 号可派单，主页/橱窗可用</span><span class="meta">${c.ready}/${S.accounts.length}</span></div>
          <div class="check-item"><span class="check-dot ${eligible >= 5 ? 'done' : ''}">✓</span><span>热帖池有 5 条以上“产品场景确认”的帖子</span><span class="meta">${eligible} 条</span></div>
          <div class="check-item"><span class="check-dot">✓</span><span>今天 ${S.settings.commentGoal} 条评论按 80/15/5 分好 CTA</span><span class="meta">见计划</span></div>
          <div class="check-item"><span class="check-dot">✓</span><span>发布后回填实发 URL，T+48 再验收</span><span class="meta">SOP</span></div>
        </div>
      </div>
      <div class="card">
        <div class="card-head"><div><div class="card-title">SOP 红线</div><div class="card-sub">这四条不过，不进队列</div></div><span class="badge red">HARD GATE</span></div>
        <div class="rule-list">
          <div class="rule"><span class="n">01</span><div><b>原帖 ≤7 天</b><span>按发布时间，不按“最近有人评论”。旧帖不补。</span></div></div>
          <div class="rule"><span class="n">02</span><div><b>产品场景成立</b><span>帖子里有你的产品/相邻问题，或明确在问搭配。</span></div></div>
          <div class="rule"><span class="n">03</span><div><b>UGC 号发布</b><span>不用品牌号；主页至少能定位、能挂商品橱窗。</span></div></div>
          <div class="rule"><span class="n">04</span><div><b>正文不挂链</b><span>不做效果承诺；只回传可定位的评论 URL。</span></div></div>
        </div>
      </div>
    </div>`;
  }

  /* ---------- Setup / onboarding ---------- */
  let setupAdvIndex = 10;
  function setupAdvRow(a = {}) {
    const idx = setupAdvIndex++;
    return `<div class="setup-adv-row" data-adv-row><input class="input" name="adv_title_${idx}" placeholder="优势，例如 230gsm 不透" value="${esc(a.title || '')}"><input class="input" name="adv_proof_${idx}" placeholder="证据 / 测试方法" value="${esc(a.proof || '')}"><button type="button" class="iconbtn" data-action="setup-remove-adv" title="删除">${icon('x')}</button></div>`;
  }
  function pageSetup() {
    const st = S.settings;
    const initial = (S.advantages && S.advantages.length >= 2 ? S.advantages : [{}, {}]).slice(0, 5);
    return `<div class="setup-shell">
      <div class="setup-top"><div class="setup-brand"><div class="brand-mark">${esc((st.brand || 'S').slice(0, 1).toUpperCase())}</div><div><b>${esc(st.brand || 'Seeding OS')}</b><span>SETUP / NEW PROJECT</span></div></div><div class="flex">${st.setupComplete ? '<button class="btn" data-action="nav" data-page="overview">返回工作台</button>' : ''}<span class="badge ${codexEndpoint() ? 'green' : 'gray'}">${codexEndpoint() ? 'CODEX CONNECTED' : 'CODEX NOT CONFIGURED'}</span></div></div>
      <div class="setup-grid">
        <div class="setup-copy"><div class="eyebrow">START HERE / 01</div><h2>先告诉我<br><em>两件事。</em></h2><p>你的产品，和 2–5 个能拿证据的比较优势。剩下的相邻场景、UGC 账号、一周内容和评论句，交给 Codex 生成。</p><div class="setup-steps">
          <div class="setup-step"><span class="n">01</span><div><b>产品是什么</b><span>品牌、品类、市场、目标语言；不需要先写完整 Brief。</span></div></div>
          <div class="setup-step"><span class="n">02</span><div><b>凭什么选你</b><span>2–5 条可公开说、能拿测试/实物证明的优势。</span></div></div>
          <div class="setup-step"><span class="n">03</span><div><b>让 Codex 接下去</b><span>生成定位、相邻场景、3–5 个 UGC 号、7 天主题、评论句和搜索词。</span></div></div>
        </div></div>
        <div class="setup-card"><h3>建立你的工作台</h3><div class="sub">Gayalab 只是参考示例；这里填的是你自己的产品。</div>
          <form id="setup-form" data-form="setup">
            <div class="form-grid mt14">
              ${field('品牌', 'brand', st.brand || '', { required: true, placeholder: '你的品牌' })}
              ${field('主推产品', 'product', st.product || '', { required: true, placeholder: '你的主推产品' })}
              ${field('品类', 'category', st.category || '', { placeholder: '例如 基础款 T 恤 / 护肤 / 小家电' })}
              ${field('市场', 'market', st.market || '', { placeholder: '例如 Indonesia' })}
              ${field('目标语言', 'language', st.language || '', { placeholder: '例如 Bahasa Indonesia' })}
              ${field('每天产品点击目标', 'targetClicks', st.targetClicks || 100, { type: 'number' })}
            </div>
            <div class="setup-section"><div class="setup-section-head"><b>比较优势</b><span>2–5 条 · 一条只讲一个</span></div><div id="setup-adv">${initial.map((a) => setupAdvRow(a)).join('')}</div><button type="button" class="setup-add" data-action="setup-add-adv">${icon('plus')} 再加一条优势</button></div>
            <div class="setup-codex"><b>你的本机 Codex（可选）</b><div class="field"><label>Codex API 地址</label><input class="input" id="setup-codex" name="codexApi" value="${esc(st.codexApi || codexEndpoint() || '')}" placeholder="http://127.0.0.1:8767"><div class="setup-status" id="setup-status">本机默认 http://127.0.0.1:8767；朋友使用自己的地址。</div></div><div class="flex mt10"><button type="button" class="btn sm" data-action="setup-test-codex">${icon('link')}测试连接</button><span class="note">只用本机/你自己的 Codex，不上传外部。</span></div></div>
            <div class="setup-actions"><button type="button" class="btn" data-action="setup-manual">先手动进入</button><button type="button" class="btn primary" data-action="setup-generate">${icon('spark')}让 Codex 生成后续</button></div>
          </form>
        </div>
      </div>
    </div>`;
  }
  function collectSetup() {
    const f = $('#setup-form'); if (!f) return null;
    const fd = new FormData(f);
    const advantages = $$('[data-adv-row]', f).map((row) => {
      const inputs = row.querySelectorAll('input');
      return { title: inputs[0].value.trim(), proof: inputs[1].value.trim(), status: '待补证据', id: uid('adv') };
    }).filter((a) => a.title);
    const brand = String(fd.get('brand') || '').trim();
    const product = String(fd.get('product') || '').trim();
    if (!brand || !product) { alert('品牌和主推产品必填'); return null; }
    if (advantages.length < 2 || advantages.length > 5) { alert('请填写 2–5 条比较优势'); return null; }
    return {
      brand, product,
      category: String(fd.get('category') || '').trim(),
      market: String(fd.get('market') || '').trim(),
      language: String(fd.get('language') || '').trim(),
      targetClicks: Number(fd.get('targetClicks') || 100),
      codexApi: String(fd.get('codexApi') || '').trim(),
      advantages
    };
  }
  function applySetupSettings(data, complete = false) {
    S.settings = Object.assign({}, S.settings, {
      brand: data.brand, product: data.product, category: data.category, market: data.market,
      language: data.language, targetClicks: data.targetClicks, codexApi: data.codexApi,
      projectName: data.brand + ' 项目', setupComplete: complete
    });
    S.advantages = data.advantages.map((a) => ({ ...a, status: a.status || '待补证据' }));
  }
  function setupManual() {
    const data = collectSetup(); if (!data) return;
    applySetupSettings(data, true);
    if (!S.adjacentScenes.length) S.adjacentScenes = JSON.parse(JSON.stringify(window.SEED.adjacentScenes));
    S.ui.page = 'strategy'; save(); render(); toast('项目已创建，可以手动继续');
  }
  async function setupGenerate() {
    const data = collectSetup(); if (!data) return;
    const endpoint = data.codexApi || codexEndpoint();
    if (!endpoint) { alert('请在 Codex API 地址里填写你自己的本机地址，例如 http://127.0.0.1:8767'); return; }
    applySetupSettings(data, false);
    save();
    openModal(`${modalHead('Codex 正在建立工作台', '生成定位、场景、UGC 账号、一周主题和评论句。通常 30–120 秒。')}<div class="modal-body"><div class="codex-loading"><div class="spinner"></div><b>正在读产品与比较优势…</b><div class="note mt10">${esc(endpoint)}</div></div><div class="modal-actions"><button class="btn" data-action="close-modal">先关掉</button></div></div>`);
    try {
      const res = await fetch(`${endpoint}/api/codex`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kind: 'bootstrap', project: { ...S.settings }, advantages: data.advantages }) });
      const json = await res.json();
      if (!res.ok || !json.ok) throw new Error(json.error || `HTTP ${res.status}`);
      applyBootstrap(data, json.result);
    } catch (err) {
      openModal(`${modalHead('Codex 没有完成', '可以继续手动填写，或检查本机 API。')}<div class="modal-body"><div class="alert"><div><b>${esc(err.message || String(err))}</b><br>确认 Codex API 已运行：<code>python3 bot/codex_api.py</code>；分享版还需要你自己的地址。</div></div><div class="modal-actions"><button class="btn" data-action="close-modal">关闭</button><button class="btn primary" data-action="setup-manual">先手动进入</button></div></div>`);
    }
  }
  function applyBootstrap(data, r) {
    applySetupSettings(data, true);
    S.adjacentScenes = (r.scenes || []).map((x) => ({ id: uid('sc'), ...x }));
    S.accounts = (r.accounts || []).map((a, i) => ({
      id: uid('a'), name: a.name, handle: (() => { const h = String(a.handle || '').replace(/^@+/, '').replace(/[^A-Za-z0-9._]/g, '').slice(0, 30); return h ? '@' + h : '@account' + (i + 1); })(),
      age: a.age || 24, city: a.city || '', persona: a.persona || '', audience: a.audience || '',
      tone: a.tone || '', bio: a.bio || '', followers: 0, posts: 0, dailyVideos: 2,
      status: '装修中', showcase: false,
      pillars: a.pillars || [], notes: a.notes || '',
      checklist: { avatar: false, nickname: false, bio: false, pinned3: false, showcase: false, profileLink: false }
    }));
    S.codexStrategy = {
      positioning: r.positioning || '',
      principles: r.weekly_themes || [],
      sample_comments: (r.comment_bank || []).slice(0, 4).map((c) => ({ text: c.text, goal: c.layer, why_zh: c.why_zh })),
      risks: r.risks || []
    };
    S.weeklyThemes = r.weekly_themes || [];
    S.commentBank = r.comment_bank || [];
    S.searchQueries = r.search_queries || [];
    S.posts = []; S.metrics = []; S.plan = buildPlan();
    S.ui.page = 'overview'; S.ui.day = 0;
    save(); closeModal(); render(); toast('工作台已建立：先完成账号装修，再找真实热帖');
  }
  async function testCodex() {
    const input = $('#setup-codex');
    const ep = (input?.value || codexEndpoint() || '').trim().replace(/\/$/, '');
    const status = $('#setup-status');
    if (!ep) { if (status) status.textContent = '先填 Codex API 地址'; return; }
    if (status) status.textContent = '正在连接 ' + ep + ' …';
    try {
      const r = await fetch(ep + '/health');
      const j = await r.json();
      if (!r.ok || !j.ok) throw new Error(j.error || 'HTTP ' + r.status);
      if (status) status.textContent = '已连接：' + ep;
      toast('Codex 连接正常');
    } catch (e) {
      if (status) status.textContent = '连接失败：' + (e.message || String(e));
    }
  }

  /* ---------- Strategy ---------- */
  function pageStrategy() {
    const c = calc();
    const st = S.settings;
    const matrix = S.adjacentScenes;
    return `
    <div class="page-head"><div><div class="eyebrow">STRATEGY / ADJACENT</div><h2>先定比较优势，再反推内容量。</h2><p>相邻策略不是“找任何泛流量帖”，而是找你的产品/问题已经出现在场景里的帖子。产品优势要能配一条可核实证据，否则不进评论。</p></div><div class="flex"><span class="badge lime">相邻优先</span>${codexEndpoint() ? `<button class="btn primary" data-action="codex-strategy">${icon('spark')}Codex 生成策略</button>` : `<span class="badge gray">未配置 Codex</span>`}</div></div>
    <div class="split">
      <div class="card">
        <div class="card-head"><div><div class="card-title">产品比较优势</div><div class="card-sub">每条优势必须配“可公开说的证据”，否则只作为内部提示</div></div><button class="btn sm" data-action="add-advantage">${icon('plus')}加一条</button></div>
        <div class="adv-table" id="adv-table">${S.advantages.map((a) => `<div class="adv-row"><input class="input" data-adv="${a.id}" data-field="title" value="${esc(a.title)}" placeholder="优势，例如 230gsm 不透"><input class="input" data-adv="${a.id}" data-field="proof" value="${esc(a.proof)}" placeholder="证据/测试方法"><span class="badge ${a.status === '已验证' ? 'green' : 'amber'}">${esc(a.status)}</span><button class="iconbtn" data-action="edit-advantage" data-id="${a.id}" title="编辑">${icon('edit')}</button></div>`).join('')}</div>
        <div class="note mt10">评论里只带一个优势；不要一次把 230gsm、双针、预缩、价格全说完。先讲场景，再讲证据。</div>
        <div class="divider"></div>
        <div class="rule-list">
          <div class="rule"><span class="n">01</span><div><b>可公开说</b><span>克重、领口结构、洗后尺寸、是否透；每条都能拿测试/实物证明。</span></div></div>
          <div class="rule"><span class="n">02</span><div><b>不要贬低竞品</b><span>可以说“这段没展示”，不要编“别人的都差”。相邻策略靠场景，不靠拉踩。</span></div></div>
          <div class="rule"><span class="n">03</span><div><b>一条只带一个优势</b><span>先解决对方的问题，再补一个事实；不要把所有卖点塞进一句评论。</span></div></div>
        </div>
      </div>
      <div class="card">
        <div class="card-head"><div><div class="card-title">相邻切入口</div><div class="card-sub">${S.adjacentScenes.length} 类，优先用“场景缺口”，不要直接打竞品</div></div><button class="btn sm" data-action="open-scene">${icon('plus')}加场景</button></div>
        <div class="matrix">${matrix.map((x) => `<div class="matrix-card"><div class="flex" style="justify-content:space-between"><b>${esc(x.name)}</b><button class="iconbtn" data-action="open-scene" data-id="${x.id}" title="编辑场景">${icon('edit')}</button></div><div class="muted">场景：${esc(x.scene)}</div><div class="do">切：${esc(x.angle)}<br>避：${esc(x.avoid)}</div></div>`).join('')}</div>
      </div>
    </div>
    <div class="grid grid-2 mt14">
      <div class="card">
        <div class="card-head"><div><div class="card-title">目标反推器</div><div class="card-sub">用可调假设反推每天需要多少 UGC 播放与评论；不是承诺</div></div><span class="badge ${c.gap <= 0 ? 'green' : 'amber'}">${c.gap <= 0 ? '模型达标' : '差 ' + c.gap.toFixed(0)}</span></div>
        <div class="setting-grid">
          ${settingField('每天评论数', 'commentGoal', st.commentGoal, 5, 80, 1)}
          ${settingField('每号 UGC/天', 'videosPerAccount', st.videosPerAccount, 1, 5, 1)}
          ${settingField('UGC 平均播放', 'avgViews', st.avgViews, 1000, 100000, 1000)}
          ${settingField('视频→产品点击 %', 'videoCtr', st.videoCtr, 0.02, 1, 0.01)}
          ${settingField('评论→主页 %', 'profileVisitRate', st.profileVisitRate, 1, 30, 0.5)}
          ${settingField('主页→点击 %', 'profileCtr', st.profileCtr, 5, 60, 1)}
          ${settingField('评论→搜索 %', 'searchRate', st.searchRate, 0.5, 20, 0.5)}
          ${settingField('搜索→点击 %', 'searchCtr', st.searchCtr, 5, 70, 1)}
        </div>
        <div class="calc-grid">
          <div class="calc-box"><div class="l">UGC 视频点击</div><div class="v">${c.ugcClicks.toFixed(1)}</div><div class="s">${c.ready} 号 × ${st.videosPerAccount} 条 × ${num(st.avgViews)} 播放</div></div>
          <div class="calc-box"><div class="l">评论→主页</div><div class="v">${c.profileClicks.toFixed(1)}</div><div class="s">${st.commentGoal} 条 × ${st.profileVisitRate}% × ${st.profileCtr}%</div></div>
          <div class="calc-box"><div class="l">评论→搜索</div><div class="v">${c.searchClicks.toFixed(1)}</div><div class="s">${st.commentGoal} 条 × ${st.searchRate}% × ${st.searchCtr}%</div></div>
          <div class="calc-box calc-total"><div class="l">模型合计 / 天</div><div class="v">${c.total.toFixed(1)}</div><div class="s">目标 ${st.targetClicks} · 差额 ${c.gap.toFixed(1)}</div></div>
        </div>
        <div class="${c.gap <= 0 ? 'okbox' : 'warn'} mt10">${c.gap <= 0 ? `模型已超过 ${st.targetClicks}/天。要留安全垫，建议把“UGC 平均播放”按 8,000 做保守估算。` : `按当前假设还差 ${c.gap.toFixed(1)} 次/天。要把 UGC 平均播放提到约 ${num(Math.ceil(c.requiredViews))}，或增加可派单账号/视频数。`}</div>
      </div>
      <div class="card">
        <div class="card-head"><div><div class="card-title">SOP 执行口径</div><div class="card-sub">从“写文案”改成“做可核验的 UGC 行为”</div></div><span class="badge dark">SOP v1</span></div>
        <div class="rule-list">
          <div class="rule"><span class="n">01</span><div><b>选帖：原帖 ≤7 天 + 产品/问题出现</b><span>不是“最近有人评论”；旧帖不补，产品/问题没出现就不硬塞。</span></div></div>
          <div class="rule"><span class="n">02</span><div><b>账号：UGC 号，不是品牌号</b><span>昵称/头像/Bio/3 条基础内容/置顶/橱窗，至少能定位。</span></div></div>
          <div class="rule"><span class="n">03</span><div><b>位置：一级留言或回复已有评论</b><span>优先回复正在问“里面搭什么/会不会透/什么面料”的楼层。</span></div></div>
          <div class="rule"><span class="n">04</span><div><b>文案：具体细节 → 场景/解决 → 一个能力</b><span>不挂链接；比较只在有选型问题时用，先承认对方好的地方。</span></div></div>
          <div class="rule"><span class="n">05</span><div><b>质检：文字/内容重合度 ≤50%</b><span>本批和历史都查；只换同义词不算改。</span></div></div>
          <div class="rule"><span class="n">06</span><div><b>交付：实发 URL + T+48</b><span>不承诺互动/点击；到期确认账号和留言还在。</span></div></div>
        </div>
        <div class="flex mt10"><button class="btn" data-action="nav" data-page="posts">${icon('search')}去选帖</button><button class="btn" data-action="nav" data-page="accounts">${icon('users')}去包装账号</button></div>
      </div>
    </div>${codexStrategyCard()}`;
  }
  function codexStrategyCard() {
    const cs = S.codexStrategy;
    if (!cs) return '';
    return `<div class="card mt14">
      <div class="card-head"><div><div class="card-title">Codex 策略结论</div><div class="card-sub">由本机 Codex 生成；应用前请按你的产品事实复核。</div></div><span class="badge dark">${icon('spark')} CODEX</span></div>
      <div class="okbox"><b>定位</b><br>${esc(cs.positioning || '')}</div>
      <div class="grid grid-2 mt14">
        <div><div class="card-title" style="font-size:11px">操作原则</div><div class="rule-list mt10">${(cs.principles || []).map((x) => `<div class="rule"><span class="n">·</span><div><b>${esc(x)}</b></div></div>`).join('')}</div></div>
        <div><div class="card-title" style="font-size:11px">风险</div><div class="rule-list mt10">${(cs.risks || []).map((x) => `<div class="rule"><span class="n">!</span><div><b>${esc(x)}</b></div></div>`).join('')}</div></div>
      </div>
      <div class="divider"></div><div class="card-title" style="font-size:11px">示例评论</div><div class="grid grid-3 mt10">${(cs.sample_comments || []).map((x) => `<div class="matrix-card"><span class="badge ${x.goal === 'search' ? 'lime' : x.goal === 'profile' ? 'blue' : 'gray'}">${x.goal === 'search' ? '搜索' : x.goal === 'profile' ? '软主页' : '纯互动'}</span><div class="small mt10">${esc(x.text)}</div><div class="note mt10">${esc(x.why_zh)}</div></div>`).join('')}</div>
      ${S.weeklyThemes?.length ? `<div class="divider"></div><div class="card-title" style="font-size:11px">本周主题</div><div class="pill-row mt10">${S.weeklyThemes.map((x) => `<span class="badge blue">${esc(x)}</span>`).join('')}</div>` : ''}
      ${S.searchQueries?.length ? `<div class="divider"></div><div class="card-title" style="font-size:11px">Codex 搜索词</div><div class="pill-row mt10">${S.searchQueries.map((q) => `<button class="chip" data-action="copy-query" data-query="${esc(q)}">${esc(q)}</button>`).join('')}</div>` : ''}
      ${S.commentBank?.length ? `<details class="mt14"><summary class="note" style="cursor:pointer">查看完整评论句库（${S.commentBank.length} 条）</summary><div class="table-wrap mt10" style="max-height:320px"><table style="min-width:0"><thead><tr><th>场景</th><th>层级</th><th>句子</th></tr></thead><tbody>${S.commentBank.map((c) => `<tr><td>${esc(c.scene || '')}</td><td><span class="badge ${c.layer === 'search' ? 'lime' : c.layer === 'profile' ? 'blue' : 'gray'}">${c.layer === 'search' ? '搜索' : c.layer === 'profile' ? '软主页' : '纯互动'}</span></td><td><div class="copy">${esc(c.text)}</div><div class="td-sub">${esc(c.why_zh || '')}</div></td></tr>`).join('')}</tbody></table></div></details>` : ''}
      <div class="flex mt10"><button class="btn" data-action="codex-strategy">${icon('refresh')}重新生成</button><button class="btn" data-action="clear-codex-strategy">清除结论</button></div>
    </div>`;
  }
  function settingField(label, key, val, min, max, step) {
    return `<div class="field"><label>${label}</label><div class="range-row"><input type="range" min="${min}" max="${max}" step="${step}" value="${val}" data-setting="${key}"><b>${val}</b></div></div>`;
  }

  /* ---------- Posts ---------- */
  function filteredPosts() {
    let ps = [...S.posts];
    if (S.ui.postFilter === 'ready') ps = ps.filter((p) => p.status === '可派单');
    if (S.ui.postFilter === 'pending') ps = ps.filter((p) => p.status === '待确认');
    if (S.ui.postFilter === 'rejected') ps = ps.filter((p) => p.status === '不合格');
    if (S.ui.postType !== 'all') ps = ps.filter((p) => p.type === S.ui.postType);
    const q = (S.ui.postQuery || '').trim().toLowerCase();
    if (q) ps = ps.filter((p) => `${p.creator} ${p.caption} ${p.type} ${p.angle}`.toLowerCase().includes(q));
    return ps.sort((a, b) => b.score - a.score);
  }
  function pagePosts() {
    const ps = filteredPosts();
    const types = ['all', ...new Set(S.posts.map((p) => p.type))];
    const counts = { all: S.posts.length, ready: S.posts.filter((p) => p.status === '可派单').length, pending: S.posts.filter((p) => p.status === '待确认').length, rejected: S.posts.filter((p) => p.status === '不合格').length };
    return `
    <div class="page-head"><div><div class="eyebrow">POSTS / SOP GATE</div><h2>热帖池：先看“产品/场景是否成立”，再看流量。</h2><p>原帖 ≤7 天、播放有热度、你的产品/相邻问题确实出现。只是泛穿搭、没有产品场景的，标“待确认”，不要直接派单。</p></div><div class="flex"><span class="badge green">可派单 ${counts.ready}</span><span class="badge amber">待确认 ${counts.pending}</span><span class="badge red">不合格 ${counts.rejected}</span></div></div>
    <div class="toolbar">
      <div class="search">${icon('search')}<input class="input" id="post-search" placeholder="搜账号 / 文案 / 切入口…" value="${esc(S.ui.postQuery)}"></div>
      <select class="input" style="width:auto" data-post-type>${types.map((t) => `<option value="${t}" ${S.ui.postType === t ? 'selected' : ''}>${t === 'all' ? '全部类型' : esc(t)}</option>`).join('')}</select>
      <div class="chips"><button class="chip ${S.ui.postFilter === 'all' ? 'active' : ''}" data-action="post-filter" data-filter="all">全部 ${counts.all}</button><button class="chip ${S.ui.postFilter === 'ready' ? 'active' : ''}" data-action="post-filter" data-filter="ready">可派单 ${counts.ready}</button><button class="chip ${S.ui.postFilter === 'pending' ? 'active' : ''}" data-action="post-filter" data-filter="pending">待确认 ${counts.pending}</button><button class="chip ${S.ui.postFilter === 'rejected' ? 'active' : ''}" data-action="post-filter" data-filter="rejected">不合格 ${counts.rejected}</button></div>
      <button class="btn" data-action="open-find">${icon('spark')}找帖模板</button><button class="btn primary" data-action="open-post">${icon('plus')}新增</button>
    </div>
    <div class="table-wrap"><table><thead><tr><th>评分</th><th>帖子 / 账号</th><th>类型</th><th>发布</th><th>热度</th><th>产品场景</th><th>状态</th><th>操作</th></tr></thead><tbody>
    ${ps.length ? ps.map((p) => `<tr>
      <td>${scoreBadge(p.score)}</td>
      <td><div class="td-main">${esc(p.creator)}</div><div class="td-sub" style="max-width:330px">${esc(p.caption || '（无文案）').slice(0, 100)}</div><div class="td-sub" style="max-width:330px">${esc(p.angle)}</div></td>
      <td><span class="badge gray">${esc(p.type)}</span></td>
      <td><div class="num">${esc(p.publishedAt)}</div><div class="td-sub">${isRecent(p.publishedAt) ? '≤7 天' : '超窗口'}</div></td>
      <td><div class="num">${num(p.play)}</div><div class="td-sub">${num(p.comments)} 评论</div></td>
      <td><span class="badge ${p.whiteTee === '是' ? 'green' : p.whiteTee === '待确认' ? 'amber' : 'red'}">${esc(p.whiteTee)}</span><div class="td-sub">${esc(p.floor)}</div></td>
      <td>${statusBadge(p.status)}<div class="td-sub">${p.active7d ? '近 7 天活跃' : '需复核'}</div></td>
      <td><div class="actions">${p.status !== '不合格' ? `<button class="btn sm" data-action="add-to-plan" data-id="${p.id}">${icon('plus')}排期</button>` : ''}<button class="iconbtn" data-action="open-post" data-id="${p.id}" title="编辑">${icon('edit')}</button><a class="iconbtn" href="${esc(p.url)}" target="_blank" rel="noopener" title="打开原帖">${icon('external')}</a><button class="iconbtn" data-action="delete-post" data-id="${p.id}" title="删除">${icon('trash')}</button></div></td>
    </tr>`).join('') : `<tr><td colspan="8"><div class="empty">没有符合筛选的帖子。用“找帖模板”去 TikTok 搜，或新增一条。</div></td></tr>`}
    </tbody></table></div>
    ${!ps.length && S.searchQueries?.length ? `<div class="card mt14"><div class="card-head"><div><div class="card-title">Codex 建议搜索词</div><div class="card-sub">先搜这些，再按原帖 ≤7 天 / 产品场景 / 热度筛选</div></div></div><div class="pill-row">${S.searchQueries.map((q) => `<button class="chip" data-action="copy-query" data-query="${esc(q)}">${esc(q)}</button>`).join('')}</div></div>` : ''}
    <div class="grid grid-3 mt14">
      <div class="card"><div class="card-head"><div><div class="card-title">选帖顺序</div></div></div><div class="rule-list"><div class="rule"><span class="n">1</span><div><b>原帖 ≤7 天</b><span>看发布时间，不看评论时间。</span></div></div><div class="rule"><span class="n">2</span><div><b>产品场景成立</b><span>产品/问题在帖里，不硬塞。</span></div></div><div class="rule"><span class="n">3</span><div><b>热度 + 可评论</b><span>播放/互动有证据，账号能评。</span></div></div></div></div>
      <div class="card"><div class="card-head"><div><div class="card-title">回复优先</div></div></div><p class="note">评论区里已经有人问“dalaman apa / nerawang nggak / size berapa”时，优先回复那条，而不是再发一条一级留言。回复更像人，也更容易被看到。</p><div class="mt10"><span class="badge blue">回复已有评论</span> <span class="badge gray">一级留言</span></div></div>
      <div class="card"><div class="card-head"><div><div class="card-title">不凑数</div></div></div><p class="note">当天没有同时满足“≤7 天 + 产品场景 + 热度”的帖子，就返回空清单。低流量、无关新闻、纯竞品 T 恤广告都不进池。</p><div class="warn mt10">当前池里“待确认/不合格”的帖子，必须先人工看视频确认，才能改成可派单。</div></div>
    </div>`;
  }
  function isRecent(dateStr) {
    const d = new Date(dateStr + 'T12:00:00'); const now = new Date('2026-11-29T12:00:00'); return (now - d) / 86400000 <= 7.5;
  }

  /* ---------- Accounts ---------- */
  function pageAccounts() {
    const ready = readyAccounts().length;
    return `
    <div class="page-head"><div><div class="eyebrow">ACCOUNTS / UGC ONLY</div><h2>3–5 个 UGC 号，够用就好。</h2><p>内容不用多：昵称、头像、Bio、3 条基础视频、1 个置顶、商品橱窗。先把“像一个人”做出来，再派评论；品牌号不进入评论队列。</p></div><div class="flex"><span class="badge green">可派单 ${ready}</span><span class="badge amber">装修中/预热 ${S.accounts.length - ready}</span></div></div>
    <div class="split">
      <div class="acc-grid">
        ${S.accounts.map((a, i) => { const p = accountProgress(a); return `<div class="acc-card">
          <div class="acc-top"><div class="acc-avatar p${i + 1}">${esc((a.name || a.handle || '?').slice(0, 1))}</div><div style="flex:1;min-width:0"><div class="acc-name">${esc(a.name)} ${statusBadge(a.status)}</div><div class="acc-handle">${esc(a.handle)} · ${esc(a.city)} · ${a.age}岁</div><div class="acc-persona">${esc(a.persona)} · ${esc(a.audience)}</div></div></div>
          <div class="acc-stats"><div><b>${num(a.followers)}</b><span>FOLLOWERS</span></div><div><b>${a.posts}</b><span>POSTS</span></div><div><b>${a.dailyVideos}/天</b><span>VIDEOS</span></div></div>
          <div class="checklist-mini">${Object.entries(a.checklist || {}).map(([k, v]) => `<div class="cm ${v ? 'done' : ''}"><i>✓</i><span>${checkLabel(k)}</span></div>`).join('')}</div>
          <div class="acc-foot"><div class="pill-row"><span class="badge ${a.showcase ? 'green' : 'gray'}">${a.showcase ? '橱窗已开' : '橱窗未开'}</span><span class="badge gray">${p.done}/${p.total} 完成</span></div><button class="btn sm" data-action="open-account" data-id="${a.id}">${icon('edit')}编辑</button></div>
        </div>`; }).join('')}
      </div>
      <div>
        <div class="card"><div class="card-head"><div><div class="card-title">账号包装原则</div><div class="card-sub">只做“能定位”的最低配置</div></div><span class="badge lime">3–5 个</span></div><div class="rule-list">
          <div class="rule"><span class="n">01</span><div><b>一个真实身份</b><span>城市/年龄/职业/穿衣场景，不要写成品牌简介。</span></div></div>
          <div class="rule"><span class="n">02</span><div><b>3 条基础内容</b><span>1 条产品穿搭、1 条材质/细节、1 条场景搭配；够了。</span></div></div>
          <div class="rule"><span class="n">03</span><div><b>1 个置顶</b><span>size chart / 230gsm 测试 / 1 件 4 穿，用来承接评论 CTA。</span></div></div>
          <div class="rule"><span class="n">04</span><div><b>商品橱窗</b><span>能挂主推产品；评论不挂链，橱窗负责承接。</span></div></div>
          <div class="rule"><span class="n">05</span><div><b>不虚构</b><span>不假装买家、不编竞品缺点；有合作就按实际关系说。</span></div></div>
        </div></div>
        <div class="card mt14"><div class="card-head"><div><div class="card-title">账号负载（本周）</div><div class="card-sub">可派单号每天 7 条评论；预热号只发内容</div></div></div>${S.accounts.map((a) => { const n = S.plan.filter((t) => t.type === 'comment' && t.accountId === a.id).length; return `<div class="bar-row"><span class="l">${esc(a.handle)}</span><div class="t"><i style="width:${Math.min(100, n / 60 * 100)}%"></i></div><span class="n">${n}</span></div>`; }).join('')}<div class="note mt10">第一周先跑 3 个可派单号；第 4 个预热号只发内容，不派评论，避免新号一上来就像投放号。</div></div>
      </div>
    </div>`;
  }
  function checkLabel(k) { return ({ avatar: '头像', nickname: '昵称', bio: 'Bio', pinned3: '置顶内容', showcase: '商品橱窗', profileLink: '主页链接' }[k] || k); }

  /* ---------- Plan ---------- */
  function pagePlan() {
    const ds = weekDates();
    const day = Math.max(0, Math.min(6, Number(S.ui.day || 0)));
    const date = ds[day];
    const tasks = planFor(date);
    const st = taskStats(tasks);
    const c = calc();
    const comments = tasks.filter((t) => t.type === 'comment');
    const videos = tasks.filter((t) => t.type === 'video');
    const mix = { none: comments.filter((t) => t.layer === 'none').length, profile: comments.filter((t) => t.layer === 'profile').length, search: comments.filter((t) => t.layer === 'search').length };
    const load = S.accounts.map((a) => ({ a, n: comments.filter((t) => t.accountId === a.id).length }));
    const uniqueCopy = new Set(comments.map((t) => t.copy)).size;
    const duplicateCopy = comments.length - uniqueCopy;
    const pendingPosts = comments.filter((t) => taskPost(t)?.status !== '可派单').length;
    const qCount = comments.filter((t) => /\?/.test(t.copy)).length;
    const qPct = comments.length ? Math.round(qCount / comments.length * 100) : 0;
    const avgWords = comments.length ? Math.round(comments.reduce((n, t) => n + t.copy.split(/\s+/).length, 0) / comments.length) : 0;
    const openings = {};
    comments.forEach((t) => { const w = t.copy.split(/\s+/)[0] || ''; openings[w] = (openings[w] || 0) + 1; });
    const topOpening = Object.entries(openings).sort((a, b) => b[1] - a[1])[0] || ['—', 0];
    return `
    <div class="page-head"><div><div class="eyebrow">PLAN / 7 DAYS</div><h2>一周评论与 UGC 排班。</h2><p>每天 ${comments.length} 条评论 + ${videos.length} 条 UGC；评论按 80/15/5 分配纯互动/软主页/搜索。先按这个跑，发布后在发布台回填 URL。</p></div></div>
    <div class="week-strip">${ds.map((d, i) => { const m = metricFor(d); const t = planFor(d); return `<button class="day-btn ${i === day ? 'active' : ''}" data-action="set-day" data-day="${i}"><div class="dow">${dowFmt(d)}</div><div class="date">${dateFmt(d)}</div><div class="clicks">${m.clicks} clicks · ${t.filter((x) => x.type === 'comment').length} 评论</div><div class="bar"><i style="width:${Math.min(100, m.clicks)}%"></i></div></button>`; }).join('')}</div>
    <div class="plan-summary"><div><b>${comments.length}</b><span>评论 / DAY</span></div><div><b>${videos.length}</b><span>UGC / DAY</span></div><div><b>${c.total.toFixed(0)}</b><span>模型点击 / DAY</span></div><div><b>${st.done}/${st.all}</b><span>已发布任务</span></div></div>${comments.length === 0 ? '<div class="warn mt10">还没有目标帖：当前只有 UGC 内容任务。先去热帖池添加真实帖子，再用 Codex 生成评论。<div class="flex mt10"><button class="btn primary" data-action="nav" data-page="posts">去热帖池</button></div></div>' : ''}
    <div class="split">
      <div>
        <div class="plan-section"><div class="plan-head"><h3>评论任务</h3><span>${date} · ${dowFmt(date)} · 80/15/5 · <span class="badge ${duplicateCopy ? 'amber' : 'green'}">重复句 ${duplicateCopy}</span>${pendingPosts ? ` <span class="badge amber">${pendingPosts} 条待确认目标帖</span>` : ''}</span></div>
          <div class="card" style="padding:0;overflow:hidden">
            <div style="padding:11px 13px"><div class="cta-mix"><i class="none" style="width:${mix.none / Math.max(1, comments.length) * 100}%"></i><i class="profile" style="width:${mix.profile / Math.max(1, comments.length) * 100}%"></i><i class="search" style="width:${mix.search / Math.max(1, comments.length) * 100}%"></i></div><div class="legend"><span><i style="background:#c9c2b3"></i>纯互动 ${mix.none}</span><span><i style="background:#8ea1e8"></i>软主页 ${mix.profile}</span><span><i style="background:#d9ff43"></i>搜索 ${mix.search}</span></div></div>
            <div class="table-wrap" style="border:0;border-top:1px solid var(--line);border-radius:0;max-height:560px;overflow:auto"><table class="fit plan-table"><thead><tr><th>时间</th><th>账号 / 状态</th><th>目标帖 / 层级</th><th>评论正文</th><th></th></tr></thead><tbody>${comments.map((t) => { const a = taskAccount(t); const p = taskPost(t); return `<tr><td><span class="slot">${t.time}</span></td><td><div class="acc-mini"><span class="avatar">${esc((a?.name || '?').slice(0, 1))}</span><span>${esc(a?.handle || '')}</span></div><div style="margin-top:4px">${statusBadge(t.status)}</div></td><td><div class="td-main">@${esc(p?.creator || '')}</div><div class="td-sub">${esc(p?.type || '')} · <span class="badge ${layerBadge(t.layer)}">${layerLabel(t.layer)}</span> ${statusBadge(p?.status || '待确认')}</div></td><td><div class="copy trunc">${esc(t.copy)}</div></td><td><div class="actions"><button class="iconbtn" data-action="copy-task" data-id="${t.id}" title="复制">${icon('copy')}</button><button class="iconbtn" data-action="edit-task" data-id="${t.id}" title="改文案">${icon('edit')}</button><button class="iconbtn" data-action="open-publish" data-id="${t.id}" title="发布">${icon('send')}</button></div></td></tr>`; }).join('')}</tbody></table></div>
          </div>
        </div>
        <div class="plan-section"><div class="plan-head"><h3>UGC 内容任务</h3><span>每条号 2 条；先拍再发，不混在评论里</span></div>
          <div class="table-wrap"><table><thead><tr><th>时间</th><th>账号</th><th>内容概念</th><th>商品橱窗</th><th>状态</th><th></th></tr></thead><tbody>${videos.map((t) => { const a = taskAccount(t); return `<tr><td><span class="slot">${t.time}</span></td><td><div class="acc-mini"><span class="avatar p2">${esc((a?.name || '?').slice(0, 1))}</span><span>${esc(a?.handle || '')}</span></div></td><td><div class="td-main">${esc(t.concept)}</div><div class="td-sub">${esc(a?.pillars?.join(' · ') || '')}</div></td><td>${a?.showcase ? '<span class="badge green">可挂</span>' : '<span class="badge gray">待开</span>'}</td><td>${statusBadge(t.status)}</td><td><div class="actions"><button class="btn sm" data-action="advance-task" data-id="${t.id}">${t.status === '待拍摄' ? '开拍' : t.status === '待发布' ? '发布' : '完成'}</button></div></td></tr>`; }).join('')}</tbody></table></div>
        </div>
      </div>
      <div>
        <div class="card"><div class="card-head"><div><div class="card-title">今日账号负载</div><div class="card-sub">可派单号每天不超过 7 条评论</div></div></div>${load.map(({ a, n }) => `<div class="bar-row"><span class="l">${esc(a.handle)}</span><div class="t"><i style="width:${Math.min(100, n / 7 * 100)}%"></i></div><span class="n">${n}</span></div>`).join('')}<div class="${load.some((x) => x.n > 7) ? 'warn' : 'okbox'} mt10">${load.some((x) => x.n > 7) ? '有账号超过 7 条/天，建议减少或拆到第二天。' : '负载正常：每人 6–7 条，不会像机器号。'}</div></div>
        <div class="card mt14"><div class="card-head"><div><div class="card-title">评论体检</div><div class="card-sub">按“像人”而不是“像广告”检查</div></div><span class="badge ${qPct > 50 ? 'amber' : 'green'}">${qPct > 50 ? '问句偏多' : '问句正常'}</span></div>
          <div class="bar-row"><span class="l">问句比例</span><div class="t"><i style="width:${qPct}%;background:${qPct > 50 ? '#d8a33a' : '#9b84cf'}"></i></div><span class="n">${qPct}%</span></div>
          <div class="bar-row"><span class="l">CTA 比例</span><div class="t"><i style="width:${comments.length ? Math.round((comments.length - comments.filter((t) => t.layer === 'none').length) / comments.length * 100) : 0}%"></i></div><span class="n">${comments.length ? Math.round((comments.length - comments.filter((t) => t.layer === 'none').length) / comments.length * 100) : 0}%</span></div>
          <div class="bar-row"><span class="l">平均词数</span><div class="t"><i style="width:${Math.min(100, avgWords / 24 * 100)}%"></i></div><span class="n">${avgWords}</span></div>
          <div class="note mt10">最多开头：<b>${esc(topOpening[0])}</b> × ${topOpening[1]}。问句建议 ≤50%，CTA 建议 ≤20%；重复开头要换。</div>
          <div class="${qPct > 50 || topOpening[1] > 4 ? 'warn' : 'okbox'} mt10">${qPct > 50 ? '问句太多会像采访。把一部分改成陈述、经验或直接回答。' : topOpening[1] > 4 ? '同一个开头重复太多，换一个动作/画面/细节开头。' : '比例正常：保持短句、具体细节，不要每条都提问。'}</div>
        </div>
        <div class="card mt14"><div class="card-head"><div><div class="card-title">本周执行提醒</div></div></div><div class="rule-list"><div class="rule"><span class="n">01</span><div><b>先拍 UGC，再发评论</b><span>主页没有承接物时，评论里的“di profil”会浪费。</span></div></div><div class="rule"><span class="n">02</span><div><b>每条评论只做一件事</b><span>纯互动/主页/搜索，不要三合一。</span></div></div><div class="rule"><span class="n">03</span><div><b>发布后回填实发 URL</b><span>没有 URL 不算完成；T+48 再验收。</span></div></div></div><button class="btn primary" style="width:100%;margin-top:12px" data-action="nav" data-page="publish">${icon('send')}打开今日发布台</button></div>
        <div class="card mt14"><div class="card-head"><div><div class="card-title">本周目标</div></div></div><div class="flex" style="justify-content:space-between"><span class="tiny">产品点击</span><b>${num(weekMetrics().reduce((a, m) => a + m.clicks, 0))} / 700</b></div><div class="meter mt10"><i style="width:${Math.min(100, weekMetrics().reduce((a, m) => a + m.clicks, 0) / 700 * 100)}%"></i></div><div class="note mt10">100/天是主目标，不是每天都必须正好 100；第一周看周累计与第 7 天是否稳定。</div></div>
      </div>
    </div>`;
  }

  /* ---------- Publish ---------- */
  function pagePublish() {
    const ds = weekDates();
    const day = Math.max(0, Math.min(6, Number(S.ui.day || 0)));
    const date = ds[day];
    let tasks = planFor(date).filter((t) => t.type === 'comment');
    const all = tasks;
    if (S.ui.publishFilter === 'todo') tasks = tasks.filter((t) => ['待准备', '待发布'].includes(t.status));
    if (S.ui.publishFilter === 'published') tasks = tasks.filter((t) => t.status === '已发布');
    if (S.ui.publishFilter === 'verified') tasks = tasks.filter((t) => t.status === '已验收');
    const counts = { all: all.length, todo: all.filter((t) => ['待准备', '待发布'].includes(t.status)).length, published: all.filter((t) => t.status === '已发布').length, verified: all.filter((t) => t.status === '已验收').length };
    return `
    <div class="page-head"><div><div class="eyebrow">PUBLISH / SOP DELIVERY</div><h2>发布台：评论发出去，才算开始。</h2><p>每条评论回填可定位的 URL；从实际发布时间起 T+48 再确认账号和留言还在。不承诺播放/点击/转化，只回传留存结果。</p></div><div class="flex"><span class="badge blue">待处理 ${counts.todo}</span><span class="badge green">已验收 ${counts.verified}</span><span class="badge amber">待验收 ${counts.published}</span></div></div>
    <div class="week-strip">${ds.map((d, i) => `<button class="day-btn ${i === day ? 'active' : ''}" data-action="set-day" data-day="${i}"><div class="dow">${dowFmt(d)}</div><div class="date">${dateFmt(d)}</div><div class="clicks">${planFor(d).filter((t) => t.type === 'comment').length} 条评论</div></button>`).join('')}</div>
    <div class="toolbar"><div class="chips"><button class="chip ${S.ui.publishFilter === 'all' ? 'active' : ''}" data-action="publish-filter" data-filter="all">全部 ${counts.all}</button><button class="chip ${S.ui.publishFilter === 'todo' ? 'active' : ''}" data-action="publish-filter" data-filter="todo">待处理 ${counts.todo}</button><button class="chip ${S.ui.publishFilter === 'published' ? 'active' : ''}" data-action="publish-filter" data-filter="published">待验收 ${counts.published}</button><button class="chip ${S.ui.publishFilter === 'verified' ? 'active' : ''}" data-action="publish-filter" data-filter="verified">已验收 ${counts.verified}</button></div><span class="spacer"></span><span class="badge-line">${date} · ${dowFmt(date)}</span></div>
    <div class="table-wrap" style="max-height:620px"><table class="fit publish-table"><thead><tr><th>账号</th><th>目标帖 / 楼层</th><th>评论正文</th><th>CTA</th><th>状态</th><th>实发 / T+48</th><th>操作</th></tr></thead><tbody>
    ${tasks.length ? tasks.map((t) => { const a = taskAccount(t); const p = taskPost(t); return `<tr>
      <td><div class="acc-mini"><span class="avatar">${esc((a?.name || '?').slice(0, 1))}</span><div><div class="td-main">${esc(a?.handle || '')}</div><div class="td-sub">${esc(a?.name || '')}</div></div></div></td>
      <td><div class="td-main">@${esc(p?.creator || '')}</div><div class="td-sub">${esc(t.floor)} · ${esc(p?.type || '')} · ${statusBadge(p?.status || '待确认')}</div><a class="iconbtn" href="${esc(p?.url || '#')}" target="_blank" rel="noopener" title="原帖">${icon('external')}</a></td>
      <td><div class="copy trunc">${esc(t.copy)}</div><div class="td-sub">${esc(t.time)} 计划</div></td>
      <td><span class="badge ${layerBadge(t.layer)}">${layerLabel(t.layer)}</span></td>
      <td>${statusBadge(t.status)}${t.verified ? `<div class="td-sub">${esc(t.verification)}</div>` : ''}</td>
      <td>${t.url ? `<a class="badge-line" href="${esc(t.url)}" target="_blank" rel="noopener">${icon('link')}打开留言</a><div class="td-sub">${esc((t.publishedAt || '').replace('T', ' '))}<br>${t.dueAt ? 'T+48: ' + esc(t.dueAt.replace('T', ' ')) : ''}</div>` : '<span class="tiny">未回填</span>'}</td>
      <td><div class="actions"><button class="iconbtn" data-action="copy-task" data-id="${t.id}" title="复制">${icon('copy')}</button>${(t.status === '待准备' || t.status === '待发布') && p?.status === '可派单' ? `<button class="btn sm primary" data-action="open-publish" data-id="${t.id}">${icon('send')}发布</button>` : p?.status !== '可派单' ? `<span class="badge amber">先确认</span>` : ''}${t.status === '已发布' ? `<button class="btn sm" data-action="open-verify" data-id="${t.id}">${icon('check')}验收</button>` : ''}</div></td>
    </tr>`; }).join('') : `<tr><td colspan="7"><div class="empty">这个筛选下没有任务。先切到“全部”或去计划页生成。</div></td></tr>`}
    </tbody></table></div>
    <div class="grid grid-3 mt14">
      <div class="card"><div class="card-head"><div><div class="card-title">实发 URL 规则</div></div></div><p class="note">优先回传能直接定位到我方留言的 URL；平台只能给原帖链接时，附账号、父评论、我方原文或定位截图。只回原帖首页 = 待核，不算完成。</p></div>
      <div class="card"><div class="card-head"><div><div class="card-title">T+48 验收</div></div></div><p class="note">按每条实际发布时间加 48 小时，不是按批次。到期确认发布账号仍可识别、留言仍在原位；被删/被移除记“未通过”。</p></div>
      <div class="card"><div class="card-head"><div><div class="card-title">正文红线</div></div></div><p class="note">不挂链接、不承诺效果、不虚构买家身份。比较竞品只在有选型问题时用，先承认对方好的地方，再落一个可核实能力。</p></div>
    </div>`;
  }

  /* ---------- Data ---------- */
  function lineChart(ms) {
    const w = 700, h = 240, pad = { l: 38, r: 18, t: 18, b: 30 };
    const max = Math.max(120, ...ms.map((m) => m.clicks)) * 1.15;
    const x = (i) => pad.l + i * ((w - pad.l - pad.r) / Math.max(1, ms.length - 1));
    const y = (v) => pad.t + (h - pad.t - pad.b) * (1 - v / max);
    const pts = ms.map((m, i) => `${x(i)},${y(m.clicks)}`).join(' ');
    const area = `${pad.l},${h - pad.b} ${pts} ${x(ms.length - 1)},${h - pad.b}`;
    const targetY = y(100);
    return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="产品点击趋势">
      <defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9ff43" stop-opacity=".45"/><stop offset="1" stop-color="#d9ff43" stop-opacity="0"/></linearGradient></defs>
      ${[0, .25, .5, .75, 1].map((f) => `<line x1="${pad.l}" x2="${w - pad.r}" y1="${pad.t + (h - pad.t - pad.b) * f}" y2="${pad.t + (h - pad.t - pad.b) * f}" stroke="#eee8dc" stroke-width="1"/><text x="${pad.l - 7}" y="${pad.t + (h - pad.t - pad.b) * f + 3}" text-anchor="end" fill="#a49d8e" font-size="8" font-family="monospace">${Math.round(max * (1 - f))}</text>`).join('')}
      <line x1="${pad.l}" x2="${w - pad.r}" y1="${targetY}" y2="${targetY}" stroke="#b8b0a0" stroke-dasharray="4 4" stroke-width="1"/><text x="${w - pad.r}" y="${targetY - 5}" text-anchor="end" fill="#777164" font-size="8" font-family="monospace">target 100</text>
      <polygon points="${area}" fill="url(#g1)"/><polyline points="${pts}" fill="none" stroke="#17160f" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      ${ms.map((m, i) => `<circle cx="${x(i)}" cy="${y(m.clicks)}" r="${m.clicks >= 100 ? 3.8 : 3}" fill="${m.clicks >= 100 ? '#d9ff43' : '#fffdf8'}" stroke="#17160f" stroke-width="1.6"/><text x="${x(i)}" y="${h - 9}" text-anchor="middle" fill="#777164" font-size="8" font-family="monospace">${formatShortDate(m.date)}</text><text x="${x(i)}" y="${y(m.clicks) - 9}" text-anchor="middle" fill="#17160f" font-size="8" font-weight="700" font-family="monospace">${m.clicks}</text>`).join('')}
    </svg>`;
  }
  function pageData() {
    const ms = weekMetrics();
    const wk = { clicks: sumMetrics(ms, 'clicks'), views: sumMetrics(ms, 'views'), profile: sumMetrics(ms, 'profileVisits'), search: sumMetrics(ms, 'searchVisits'), orders: sumMetrics(ms, 'orders'), gmv: sumMetrics(ms, 'gmv') };
    const today = ms[0];
    const ctr = wk.views ? wk.clicks / wk.views * 100 : 0;
    const baseWeights = [0.38, 0.31, 0.2, 0.11];
    const weightSum = S.accounts.reduce((a, _, i) => a + (baseWeights[i] ?? 0), 0) || 1;
    const acctWeights = S.accounts.map((_, i) => (baseWeights[i] ?? 0) / weightSum);
    return `
    <div class="page-head"><div><div class="eyebrow">DATA / DEMO</div><h2>产品点击 100/天，先看来源，不要只看总数。</h2><p>这是 demo 数据，用来演示看板结构：评论、UGC 播放、主页/搜索访问、产品点击分开记；不承诺真实效果，等第一周实跑后替换。</p></div><span class="badge demo">DEMO DATA</span></div>
    <div class="kpis"><div class="kpi"><div class="lab"><span>今日产品点击</span><span class="badge ${today.clicks >= 100 ? 'green' : 'amber'}">${today.clicks >= 100 ? '达标' : '差 ' + (100 - today.clicks)}</span></div><div class="val">${today.clicks}<small> / 100</small></div><div class="foot">${today.orders} 单 · ${money(today.gmv)} GMV</div></div><div class="kpi"><div class="lab"><span>本周点击</span><span class="badge blue">7 DAYS</span></div><div class="val">${num(wk.clicks)}<small> / 700</small></div><div class="foot">${wk.clicks >= 700 ? '周目标已达成' : '差 ' + (700 - wk.clicks) + ' 次'}</div></div><div class="kpi"><div class="lab"><span>产品点击率</span><span class="badge gray">CTR</span></div><div class="val">${ctr.toFixed(2)}<small>%</small></div><div class="foot">${num(wk.views)} UGC 播放</div></div><div class="kpi"><div class="lab"><span>每千次播放点击</span><span class="badge gray">DEMO</span></div><div class="val">${(wk.clicks / Math.max(1, wk.views) * 1000).toFixed(1)}<small> / 1k</small></div><div class="foot">当前模型只算内容/人力，不含投流</div></div></div>
    <div class="split mt14">
      <div class="card"><div class="card-head"><div><div class="card-title">点击趋势</div><div class="card-sub">黑线为实际；虚线为目标 100/天</div></div><div class="legend"><span><i style="background:#17160f"></i>clicks</span><span><i style="background:#b8b0a0"></i>target</span></div></div>${lineChart(ms)}</div>
      <div class="card"><div class="card-head"><div><div class="card-title">来源拆解</div><div class="card-sub">Demo：UGC 视频为主，评论辅助</div></div></div>
        <div class="funnel"><div class="funnel-row"><span class="l">UGC 播放</span><div class="t"><i style="width:100%"></i></div><span class="n">${num(wk.views)}</span></div><div class="funnel-row"><span class="l">主页访问</span><div class="t"><i style="width:42%"></i></div><span class="n">${num(wk.profile)}</span></div><div class="funnel-row"><span class="l">搜索访问</span><div class="t"><i style="width:15%"></i></div><span class="n">${num(wk.search)}</span></div><div class="funnel-row"><span class="l">产品点击</span><div class="t"><i style="width:26%"></i></div><span class="n">${num(wk.clicks)}</span></div></div>
        <div class="divider"></div><div class="bar-row"><span class="l">UGC→点击</span><div class="t"><i style="width:82%"></i></div><span class="n">82%</span></div><div class="bar-row"><span class="l">评论→主页</span><div class="t"><i style="width:12%;background:#8ea1e8"></i></div><span class="n">12%</span></div><div class="bar-row"><span class="l">评论→搜索</span><div class="t"><i style="width:6%;background:#b4dd1f"></i></div><span class="n">6%</span></div>
        <div class="okbox mt10">本周点击已覆盖 700 目标；下週把“评论→主页”从 12% 提到 15%，可以把 UGC 播放压力降下来。</div>
      </div>
    </div>
    <div class="grid grid-2 mt14">
      <div class="card"><div class="card-head"><div><div class="card-title">账号效率</div><div class="card-sub">Demo 分摊，不代表真实归因</div></div><span class="badge gray">4 PROFILES</span></div><div class="table-wrap" style="border:0"><table class="fit-table"><thead><tr><th>账号</th><th>播放</th><th>点击</th><th>CTR</th></tr></thead><tbody>${S.accounts.map((a, i) => { const v = Math.round(wk.views * acctWeights[i]); const cl = Math.round(wk.clicks * acctWeights[i]); return `<tr><td><div class="acc-mini"><span class="avatar p${i + 1}">${esc((a.name || '?').slice(0, 1))}</span><span>${esc(a.handle)}</span></div><div class="td-sub">${statusBadge(a.status)}</div></td><td class="num">${num(v)}</td><td class="num" style="font-weight:800">${cl}</td><td class="num">${(cl / Math.max(1, v) * 100).toFixed(2)}%</td></tr>`; }).join('')}</tbody></table></div><div class="note mt10">如果某个号 CTR 明显高，不要只加评论量；先看它的置顶视频和主页承接。</div></div>
      <div class="card"><div class="card-head"><div><div class="card-title">每日明细</div><div class="card-sub">可直接改，demo 不接后台</div></div></div><div class="table-wrap" style="border:0"><table class="fit-table"><thead><tr><th>日期</th><th>评论</th><th>播放</th><th>点击</th><th>单</th></tr></thead><tbody>${ms.map((m) => `<tr><td class="num">${m.date.slice(5)}</td><td class="num">${m.comments}</td><td class="num">${num(m.views)}</td><td class="num" style="font-weight:800">${m.clicks}</td><td class="num">${m.orders}</td></tr>`).join('')}</tbody></table></div><button class="btn" style="width:100%;margin-top:10px" data-action="open-metric">${icon('plus')}补/改某天数据</button></div>
    </div>
    <div class="grid grid-3 mt14"><div class="card"><div class="card-title">诊断 1</div><p class="note mt10">当前最大来源是 UGC 视频（约 82%）。第一周不要把所有精力压在评论量上；评论负责“把人带到主页”，视频负责“把人带到商品”。</p></div><div class="card"><div class="card-title">诊断 2</div><p class="note mt10">如果主页访问高但点击低，先换置顶视频，不是加评论。置顶必须是 size chart / 230gsm 测试 / 1 件 4 穿之一。</p></div><div class="card"><div class="card-title">诊断 3</div><p class="note mt10">相似度 >50% 的评论，即使发得多，也会像广告。保留“被回复/被点赞”的句子，其余淘汰。</p></div></div>`;
  }

  /* ---------- Render / binding ---------- */
  function pageHTML() {
    switch (S.ui.page) {
      case 'strategy': return pageStrategy();
      case 'posts': return pagePosts();
      case 'accounts': return pageAccounts();
      case 'plan': return pagePlan();
      case 'publish': return pagePublish();
      case 'data': return pageData();
      default: return pageOverview();
    }
  }
  function render() {
    const app = $('#app');
    if (S.ui.page === 'setup') { app.className = 'setup-root'; app.innerHTML = pageSetup(); return; }
    app.className = 'app';
    app.innerHTML = sidebar() + `<main class="main">${topbar()}<div id="view">${pageHTML()}</div></main>`;
    bindInputs();
  }
  function bindInputs() {
    $$('[data-setting]').forEach((el) => {
      el.addEventListener('input', () => {
        const key = el.dataset.setting;
        S.settings[key] = Number(el.value);
        const b = el.parentElement.querySelector('b'); if (b) b.textContent = el.value;
      });
      el.addEventListener('change', () => { save(); render(); });
    });
    $$('[data-adv]').forEach((el) => {
      el.addEventListener('input', () => {
        const a = S.advantages.find((x) => x.id === el.dataset.adv);
        if (a) { a[el.dataset.field] = el.value; save(); }
      });
    });
    const search = $('#post-search');
    if (search) {
      search.addEventListener('keydown', (e) => { if (e.key === 'Enter') { S.ui.postQuery = e.target.value; save(); render(); } });
      search.addEventListener('change', (e) => { S.ui.postQuery = e.target.value; save(); render(); });
    }
    const type = $('[data-post-type]');
    if (type) type.addEventListener('change', (e) => { S.ui.postType = e.target.value; save(); render(); });
  }
  function nav(page) { S.ui.page = page; save(); render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2200); }
  function copyText(text, msg = '已复制') {
    if (!text) { toast('没有可复制的内容'); return; }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(() => toast(msg)).catch(() => fallbackCopy(text, msg));
    else fallbackCopy(text, msg);
  }
  function fallbackCopy(text, msg) {
    const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); toast(msg); } catch (e) { toast('复制失败，请手动选中'); }
    document.body.removeChild(ta);
  }
  function plus48(local) {
    const d = new Date(local); if (Number.isNaN(d.getTime())) return '';
    d.setHours(d.getHours() + 48);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  /* ---------- Modal ---------- */
  function openModal(html) {
    $('#modal').innerHTML = `<div class="modal-back" data-action="close-modal"><div class="modal" data-modal-panel>${html}</div></div>`;
    document.body.style.overflow = 'hidden';
  }
  function closeModal() { $('#modal').innerHTML = ''; document.body.style.overflow = ''; }
  function modalHead(title, sub) { return `<div class="modal-head"><div><h3>${title}</h3><p>${sub}</p></div><button class="modal-close" data-action="close-modal">${icon('x')}</button></div>`; }
  function field(label, name, value = '', opts = {}) {
    const { type = 'text', required = false, placeholder = '', cls = '' } = opts;
    return `<div class="field ${cls}"><label>${label}</label><input class="input" type="${type}" name="${name}" value="${esc(value)}" ${required ? 'required' : ''} placeholder="${esc(placeholder)}"></div>`;
  }
  function select(label, name, value, options, cls = '') {
    return `<div class="field ${cls}"><label>${label}</label><select class="input" name="${name}">${options.map(([v, l]) => `<option value="${esc(v)}" ${String(v) === String(value) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></div>`;
  }

  function openPost(id) {
    const p = S.posts.find((x) => x.id === id) || { id: '', platform: 'TikTok', url: '', creator: '', caption: '', type: '通用', publishedAt: '2026-11-29', play: 100000, comments: 100, whiteTee: '待确认', status: '待确认', score: 60, angle: '产品/场景：先确认视频里是否真的出现你的产品或相邻问题', floor: '一级留言', risk: '低', active7d: true };
    openModal(`${modalHead(id ? '编辑热帖' : '新增热帖', '先确认产品场景，再录入；不确定就存“待确认”。')}
      <form data-form="post" data-id="${id || ""}"><div class="modal-body"><div class="form-grid">
        ${field('帖子 URL', 'url', p.url, { required: true, cls: 'full', placeholder: 'https://www.tiktok.com/@.../video/...' })}
        ${field('账号', 'creator', p.creator, { required: true, placeholder: '@creator' })}
        ${field('类型', 'type', p.type, { placeholder: 'kemeja / polo / jeans / outfit / complaint' })}
        ${field('发布时间', 'publishedAt', p.publishedAt, { type: 'date', required: true })}
        ${field('播放量', 'play', p.play, { type: 'number', required: true })}
        ${field('评论数', 'comments', p.comments, { type: 'number' })}
        ${select('产品场景', 'whiteTee', p.whiteTee, [['是', '是，视频/评论里明确出现'], ['待确认', '待确认，需要人工看'], ['否', '否，硬塞会像广告']])}
        ${select('状态', 'status', p.status, [['可派单', '可派单'], ['待确认', '待确认'], ['不合格', '不合格']])}
        ${select('目标位置', 'floor', p.floor, [['一级留言', '一级留言'], ['回复已有评论', '回复已有评论']])}
        ${field('SOP 评分', 'score', p.score, { type: 'number' })}
        <div class="field full"><label>帖子文案 / 画面</label><textarea name="caption" placeholder="原帖文案、字幕或画面细节">${esc(p.caption)}</textarea></div>
        <div class="field full"><label>切入口</label><textarea name="angle" placeholder="例如：具体场景 + 产品细节，讲一个可核实的能力">${esc(p.angle)}</textarea></div>
      </div><div class="modal-actions"><button type="button" class="btn" data-action="close-modal">取消</button><button type="submit" class="btn primary">保存</button></div></div></form>`);
  }

  function openAccount(id) {
    const a = S.accounts.find((x) => x.id === id) || { id: '', handle: '', name: '', age: 24, city: 'Jakarta', persona: '', audience: '', tone: '', bio: '', followers: 0, posts: 0, dailyVideos: 2, status: '装修中', showcase: false, pillars: [], checklist: { avatar: false, nickname: false, bio: false, pinned3: false, showcase: false, profileLink: false }, notes: '' };
    openModal(`${modalHead(id ? '编辑 UGC 账号' : '新增 UGC 账号', '不用做很多内容：3 条基础视频 + 1 个置顶 + 橱窗，够承接即可。')}
      <form data-form="account" data-id="${id || ""}"><div class="modal-body"><div class="form-grid">
        ${field('昵称', 'name', a.name, { required: true })}
        ${field('Handle', 'handle', a.handle, { required: true, placeholder: '@dimas.cleanfit' })}
        ${field('年龄', 'age', a.age, { type: 'number' })}
        ${field('城市', 'city', a.city)}
        ${field('人设', 'persona', a.persona, { cls: 'full' })}
        ${field('受众', 'audience', a.audience, { cls: 'full' })}
        ${field('语气', 'tone', a.tone, { cls: 'full' })}
        ${field('Bio', 'bio', a.bio, { cls: 'full' })}
        ${field('粉丝数', 'followers', a.followers, { type: 'number' })}
        ${field('已发内容数', 'posts', a.posts, { type: 'number' })}
        ${field('每天 UGC 条数', 'dailyVideos', a.dailyVideos, { type: 'number' })}
        ${select('状态', 'status', a.status, [['可派单', '可派单'], ['装修中', '装修中'], ['预热中', '预热中'], ['暂停', '暂停']])}
        ${field('内容支柱（逗号分隔）', 'pillars', (a.pillars || []).join('，'), { cls: 'full' })}
        <div class="field full"><label>备注 / 主页承接</label><textarea name="notes">${esc(a.notes || '')}</textarea></div>
        <div class="field full"><label>最低配置</label><div class="pill-row">${Object.keys(a.checklist || {}).map((k) => `<label class="chip" style="cursor:pointer"><input type="checkbox" name="check_${k}" ${a.checklist[k] ? 'checked' : ''} style="margin-right:4px">${checkLabel(k)}</label>`).join('')}<label class="chip" style="cursor:pointer"><input type="checkbox" name="showcase" ${a.showcase ? 'checked' : ''} style="margin-right:4px">商品橱窗</label></div></div>
      </div><div class="modal-actions"><button type="button" class="btn" data-action="close-modal">取消</button><button type="submit" class="btn primary">保存</button></div></div></form>`);
  }

  function openAdvantage(id) {
    const a = S.advantages.find((x) => x.id === id) || { id: '', title: '', proof: '', status: '待补证据', note: '' };
    openModal(`${modalHead(id ? '编辑比较优势' : '新增比较优势', '只写能公开说、能拿证据的优势。')}
      <form data-form="advantage" data-id="${id || ""}"><div class="modal-body"><div class="form-grid">
        ${field('优势', 'title', a.title, { required: true, cls: 'full', placeholder: '例如 230gsm 白色不透' })}
        ${field('证据 / 测试方法', 'proof', a.proof, { cls: 'full', placeholder: '手机灯测试 / 洗后尺寸对比 / 双针领口' })}
        ${select('状态', 'status', a.status, [['已验证', '已验证'], ['待补证据', '待补证据']])}
        <div class="field full"><label>备注</label><textarea name="note">${esc(a.note || '')}</textarea></div>
      </div><div class="modal-actions"><button type="button" class="btn" data-action="close-modal">取消</button><button type="submit" class="btn primary">保存</button></div></div></form>`);
  }

  function openFind() {
    const product = S.settings.product || '产品';
    const scenes = (S.adjacentScenes || []).map((x) => x.name);
    const qs = [
      [`${product} ${scenes[0] || ''}`.trim(), scenes[0] || '产品 + 第一个相邻场景'],
      [`${product} review`, '产品测评 / 反馈'],
      [`${product} ${scenes[1] || ''}`.trim(), scenes[1] || '产品 + 第二个相邻场景'],
      [`${product} problem`, '问题 / 吐槽 / 替代需求'],
      [`${product} ${scenes[2] || ''}`.trim(), scenes[2] || '产品 + 第三个相邻场景']
    ];
    openModal(`${modalHead('找帖模板', '先搜相邻场景，再看原帖是否 ≤7 天、是否有产品场景。')}
      <div class="modal-body"><div class="rule-list">${qs.map(([q, l]) => `<div class="search-preset"><div><code>${q}</code><div class="tiny">${l}</div></div><div class="flex"><button class="iconbtn" data-action="copy-query" data-query="${esc(q)}" title="复制搜索词">${icon('copy')}</button><a class="iconbtn" href="https://www.tiktok.com/search?q=${encodeURIComponent(q)}" target="_blank" rel="noopener" title="打开 TikTok">${icon('external')}</a></div></div>`).join('')}</div>
      <div class="warn mt10">搜到后先看原帖发布时间，再看视频/字幕里是否真的有你的产品或相邻问题。只是泛场景、没有你的产品或相邻问题的，先存“待确认”，不要直接派单。</div>
      <div class="modal-actions"><button class="btn" data-action="close-modal">关闭</button><button class="btn primary" data-action="open-post">${icon('plus')}手动新增</button></div></div>`);
  }

  function openAddToPlan(postId) {
    const p = postById(postId);
    const ds = weekDates();
    openModal(`${modalHead('加入一周计划', '一条帖子只排一条评论；同帖多账号会像围攻。')}
      <form data-form="add-plan"><input type="hidden" name="postId" value="${p.id}"><div class="modal-body"><div class="form-grid">
        <div class="field full"><label>目标帖</label><div class="okbox">@${esc(p.creator)} · ${esc(p.type)} · ${esc(p.whiteTee === '是' ? '产品场景已确认' : '仍需确认产品场景')}</div></div>
        ${select('日期', 'day', 0, ds.map((d, i) => [i, `${dateFmt(d)} ${dowFmt(d)}`]))}
        ${select('账号', 'accountId', S.accounts[0]?.id, S.accounts.filter((a) => a.status !== '暂停').map((a) => [a.id, `${a.handle} · ${a.status}`]))}
        ${select('CTA 层级', 'layer', 'none', [['none', '纯互动（推荐）'], ['profile', '软主页'], ['search', '搜索品牌']])}
        ${select('楼层', 'floor', p.floor || '一级留言', [['一级留言', '一级留言'], ['回复已有评论', '回复已有评论']])}
        <div class="field full"><label>评论正文（可改）</label><textarea name="copy">${esc(commentFor(p, 'none', 0))}</textarea></div>
      </div><div class="modal-actions"><button type="button" class="btn" data-action="close-modal">取消</button><button type="submit" class="btn primary">加入计划</button></div></div></form>`);
  }

  function openEditTask(id) {
    const t = S.plan.find((x) => x.id === id); if (!t) return;
    openModal(`${modalHead('编辑评论文案', '只改这一条；不要把所有卖点塞进一句。')}
      <form data-form="edit-task" data-id="${t.id}"><div class="modal-body">
        <div class="form-grid">
          ${select('CTA 层级', 'layer', t.layer, [['none', '纯互动'], ['profile', '软主页'], ['search', '搜索品牌']])}
          ${select('楼层', 'floor', t.floor, [['一级留言', '一级留言'], ['回复已有评论', '回复已有评论']])}
          <div class="field full"><label>评论正文</label><textarea name="copy" required>${esc(t.copy)}</textarea></div>
        </div>
        <div class="modal-actions"><button type="button" class="btn" data-action="close-modal">取消</button><button type="submit" class="btn primary">保存文案</button></div>
      </div></form>`);
  }
  function openPublish(id) {
    let t = S.plan.find((x) => x.id === id);
    if (!t) {
      const date = weekDates()[S.ui.day || 0];
      t = S.plan.find((x) => x.type === 'comment' && x.date === date && ['待准备', '待发布'].includes(x.status) && taskPost(x)?.status === '可派单');
      if (!t) { toast('今天没有待发布评论'); return; }
      id = t.id;
    }
    const a = taskAccount(t); const p = taskPost(t);
    if (p?.status !== '可派单') { alert('这条帖子的产品场景还没确认。先在热帖池把状态改成“可派单”，再回来发布。'); closeModal(); return; }
    const now = new Date();
    const local = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}T${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    openModal(`${modalHead('回填发布', '发布后打开留言，复制能定位到该条评论的 URL。')}
      <form data-form="publish" data-id="${id}"><div class="modal-body">
        <div class="acc-mini"><span class="avatar">${esc((a?.name || '?').slice(0, 1))}</span><div><b>${esc(a?.handle || '')}</b><div class="tiny">@${esc(p?.creator || '')} · ${esc(t.floor)} · ${layerLabel(t.layer)}</div></div></div>
        <div class="copy mt10" style="background:#f7f2e8;border:1px solid var(--line);border-radius:8px;padding:9px">${esc(t.copy)}</div>
        <div class="form-grid mt10">
          ${field('实发 URL', 'url', t.url || '', { required: true, cls: 'full', placeholder: 'https://www.tiktok.com/@.../video/...#comment' })}
          ${field('实际发布时间', 'publishedAt', local, { type: 'datetime-local', required: true })}
          ${field('备注', 'note', t.note || '', { placeholder: '位置/父评论/异常' })}
        </div>
        <div class="note mt10">提交后自动算 T+48：${esc(plus48(local).replace('T', ' '))}。到期前状态为“待验收”。</div>
        <div class="modal-actions"><button type="button" class="btn" data-action="close-modal">取消</button><button type="submit" class="btn primary">确认已发布</button></div>
      </div></form>`);
  }

  function openVerify(id) {
    const t = S.plan.find((x) => x.id === id); if (!t) return;
    const a = taskAccount(t); const p = taskPost(t);
    openModal(`${modalHead('T+48 验收', '按实际发布时间起算。确认账号仍可识别、留言仍在对应位置。')}
      <div class="modal-body">
        <div class="acc-mini"><span class="avatar">${esc((a?.name || '?').slice(0, 1))}</span><div><b>${esc(a?.handle || '')}</b><div class="tiny">@${esc(p?.creator || '')} · ${esc(t.floor)}</div></div></div>
        <div class="copy mt10" style="background:#f7f2e8;border:1px solid var(--line);border-radius:8px;padding:9px">${esc(t.copy)}</div>
        <div class="note mt10">实发：${esc(t.publishedAt || '未填')} · 到期：${esc(t.dueAt || '未算')}<br><a href="${esc(t.url || '#')}" target="_blank" rel="noopener">${esc(t.url || '无 URL')}</a></div>
        <div class="modal-actions"><button class="btn" data-action="close-modal">取消</button><button class="btn danger" data-action="verify-fail" data-id="${t.id}">未通过 / 被删</button><button class="btn primary" data-action="verify-pass" data-id="${t.id}">通过，仍在</button></div>
      </div>`);
  }
  function openMetric() {
    const ds = weekDates();
    const sel = ds[S.ui.day || 0];
    const m = metricFor(sel);
    openModal(`${modalHead('记录今日数据', 'Demo 看板不接后台；先手动记，后续可接 TikTok Shop/联盟后台。')}
      <form data-form="metric"><div class="modal-body"><div class="form-grid">
        ${select('日期', 'date', sel, ds.map((d) => [d, `${dateFmt(d)} ${dowFmt(d)}`]), 'full')}
        ${field('评论数', 'comments', m.comments, { type: 'number' })}
        ${field('UGC 条数', 'videos', m.videos, { type: 'number' })}
        ${field('UGC 播放', 'views', m.views, { type: 'number' })}
        ${field('主页访问', 'profileVisits', m.profileVisits, { type: 'number' })}
        ${field('搜索访问', 'searchVisits', m.searchVisits, { type: 'number' })}
        ${field('产品点击', 'clicks', m.clicks, { type: 'number' })}
        ${field('订单', 'orders', m.orders, { type: 'number' })}
        ${field('GMV (Rp)', 'gmv', m.gmv, { type: 'number' })}
      </div><div class="modal-actions"><button type="button" class="btn" data-action="close-modal">取消</button><button type="submit" class="btn primary">保存</button></div></div></form>`);
  }

  function exportPlan() {
    const ds = weekDates();
    const rows = [['日期', '时间', '类型', '账号', '目标账号', '帖子链接', '楼层', 'CTA层级', '评论正文', '状态', '实发URL', 'T+48']];
    S.plan.forEach((t) => {
      const a = taskAccount(t); const p = taskPost(t);
      rows.push([t.date, t.time, t.type === 'comment' ? '评论' : 'UGC', a?.handle || '', '@' + (p?.creator || ''), p?.url || '', t.floor || '', layerLabel(t.layer || 'none'), t.copy || t.concept || '', t.status, t.url || '', t.dueAt || '']);
    });
    const csv = '\ufeff' + rows.map((r) => r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'gayalab-seeding-week-plan.csv'; a.click(); URL.revokeObjectURL(a.href); toast('CSV 已导出');
  }

  /* ---------- Project / scenes / Codex ---------- */
  function openProject() {
    const st = S.settings;
    openModal(`${modalHead('项目设置', '这是一套通用工作台。Gayalab 只是参考示例；换成你的品牌、产品和市场。')}
      <form data-form="project"><div class="modal-body"><div class="form-grid">
        ${field('项目名', 'projectName', st.projectName || '', { cls: 'full', placeholder: '例如 Q1 产品评论计划' })}
        ${field('品牌', 'brand', st.brand || '', { required: true, placeholder: '你的品牌' })}
        ${field('主推产品', 'product', st.product || '', { required: true, placeholder: '你的主推产品' })}
        ${field('品类', 'category', st.category || '', { placeholder: '例如 基础款 T 恤 / 护肤 / 小家电' })}
        ${field('市场', 'market', st.market || '', { placeholder: '例如 Indonesia' })}
        ${field('目标语言', 'language', st.language || '', { placeholder: '例如 Bahasa Indonesia' })}
        ${field('Codex API 地址', 'codexApi', st.codexApi || codexEndpoint() || '', { cls: 'full', placeholder: 'http://127.0.0.1:8767' })}
        ${field('价格（展示用）', 'price', st.price || 0, { type: 'number' })}
        ${field('每天产品点击目标', 'targetClicks', st.targetClicks || 100, { type: 'number' })}
        ${field('开始日期', 'weekStart', st.weekStart || '2026-11-30', { type: 'date' })}
        ${field('每天评论数', 'commentGoal', st.commentGoal || 20, { type: 'number' })}
        ${field('每个号 UGC/天', 'videosPerAccount', st.videosPerAccount || 2, { type: 'number' })}
        ${field('UGC 平均播放假设', 'avgViews', st.avgViews || 12000, { type: 'number' })}
        ${field('视频→点击 % 假设', 'videoCtr', st.videoCtr || 0.14, { type: 'number', step: '0.01' })}
      </div>
      <div class="note mt10">目标反推和演示数据会随这些字段变化；真实数据仍在“数据看板 → 记录今日”里单独录入。${codexEndpoint() ? '' : '<br>还没有配置 Codex：可以在下方填写你自己的本机地址（如 http://127.0.0.1:8767），或先手动使用。'}</div>
      <div class="modal-actions" style="justify-content:space-between"><div class="flex"><button type="button" class="btn" data-action="reset-demo">载入 Gayalab 示例</button><button type="button" class="btn danger" data-action="new-project">新建空白项目</button></div><div class="flex"><button type="button" class="btn" data-action="close-modal">取消</button><button type="submit" class="btn primary">保存项目</button></div></div>
      </div></form>`);
  }
  function newProject() {
    if (!confirm('清空当前项目，创建一个空白工作台？Gayalab 示例仍可通过“项目设置 → 载入示例”恢复。')) return;
    const base = JSON.parse(JSON.stringify(window.SEED.settings));
    S.settings = Object.assign(base, {
      projectName: 'Untitled project', brand: '', product: '', category: '', market: '', language: 'Bahasa Indonesia',
      price: 0, targetClicks: 100, commentGoal: 20, videosPerAccount: 2, avgViews: 8000, videoCtr: 0.14
    });
    S.adjacentScenes = [{ id: uid('sc'), name: '相邻场景 1', scene: '你的产品出现在什么场景/问题里？', angle: '从一个具体细节切进去', avoid: '不要直接打竞品' }];
    S.advantages = []; S.posts = []; S.accounts = []; S.plan = []; S.metrics = []; S.codexStrategy = null;
    S.settings.setupComplete = false; S.ui.page = 'setup'; S.ui.day = 0;
    save(); closeModal(); render(); toast('空白项目已创建');
  }
  function openScene(id) {
    const x = S.adjacentScenes.find((s) => s.id === id) || { id: '', name: '', scene: '', angle: '', avoid: '' };
    openModal(`${modalHead(id ? '编辑相邻场景' : '新增相邻场景', '场景越具体，评论越不像广告。')}
      <form data-form="scene" data-id="${id || ''}"><div class="modal-body"><div class="form-grid">
        ${field('场景名', 'name', x.name, { required: true, cls: 'full', placeholder: '例如 衬衫里面透 / 牛仔裤搭配' })}
        <div class="field full"><label>具体缺口 / 用户问题</label><textarea name="scene" placeholder="例如：衬衫里面透、领口塌、办公室冷">${esc(x.scene)}</textarea></div>
        <div class="field full"><label>切入口</label><textarea name="angle" placeholder="例如：产品 + 一个可核实的能力">${esc(x.angle)}</textarea></div>
        <div class="field full"><label>要避开的说法</label><textarea name="avoid" placeholder="例如：不要点评对方版型">${esc(x.avoid)}</textarea></div>
      </div><div class="modal-actions">${id ? `<button type="button" class="btn danger" data-action="delete-scene" data-id="${id}">删除</button>` : ''}<button type="button" class="btn" data-action="close-modal">取消</button><button type="submit" class="btn primary">保存场景</button></div></div></form>`);
  }

  let codexBusy = false;
  let codexPending = null;
  async function runCodex(kind) {
    const endpoint = codexEndpoint();
    if (!endpoint) { toast('先在项目设置里填写 Codex API 地址'); openProject(); return; }
    if (!S.settings.product) { toast('先在项目设置里填主推产品'); openProject(); return; }
    if (codexBusy) { toast('Codex 正在推理，请稍等'); return; }
    const kindLabel = kind === 'strategy' ? '策略' : '评论';
    openModal(`${modalHead(`Codex 正在生成${kindLabel}`, '调用本机 Codex CLI；通常 30–120 秒。')}
      <div class="modal-body"><div class="codex-loading"><div class="spinner"></div><b>正在读项目材料并推理…</b><div class="note mt10">请求会发给本机 127.0.0.1:8767，不会上传到外部服务。</div></div><div class="modal-actions"><button class="btn" data-action="close-modal">先关掉</button></div></div>`);
    codexBusy = true;
    try {
      const payload = { kind, project: { ...S.settings }, advantages: S.advantages, scenes: S.adjacentScenes };
      if (kind === 'comments') {
        const date = weekDates()[S.ui.day || 0];
        const tasks = S.plan.filter((t) => t.type === 'comment' && t.date === date);
        const seen = new Set();
        payload.posts = [];
        tasks.forEach((t) => { const p = taskPost(t); if (p && !seen.has(p.id)) { seen.add(p.id); payload.posts.push({ id: p.id, creator: p.creator, caption: p.caption, type: p.type, angle: p.angle, whiteTee: p.whiteTee, floor: p.floor }); } });
        payload.commentGoal = tasks.length;
        if (!tasks.length) { codexBusy = false; closeModal(); toast('今天还没有评论任务'); return; }
      }
      const res = await fetch(`${endpoint}/api/codex`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || `HTTP ${res.status}`);
      codexBusy = false;
      codexPending = { kind, result: data.result };
      kind === 'strategy' ? showCodexStrategy(data.result) : showCodexComments(data.result);
    } catch (err) {
      codexBusy = false;
      openModal(`${modalHead('Codex 调用失败', '检查本机 API 是否在运行。')}
        <div class="modal-body"><div class="alert"><div><b>${esc(err.message || String(err))}</b><br>在项目目录运行：<code>python3 bot/codex_api.py</code>，再重试。</div></div><div class="modal-actions"><button class="btn" data-action="close-modal">关闭</button><button class="btn primary" data-action="codex-${kind}">重试</button></div></div>`);
    }
  }
  function showCodexStrategy(r) {
    openModal(`${modalHead('Codex 策略结论', '应用前请按产品事实复核；Codex 不会替你做真实性审核。')}
      <div class="modal-body"><div class="okbox"><b>定位</b><br>${esc(r.positioning || '')}</div>
      <div class="card-title mt14" style="font-size:11px">建议场景</div><div class="grid grid-2 mt10">${(r.scenes || []).map((x) => `<div class="matrix-card"><b>${esc(x.name)}</b><div class="muted">场景：${esc(x.scene)}</div><div class="do">切：${esc(x.angle)}<br>避：${esc(x.avoid)}</div></div>`).join('')}</div>
      <div class="card-title mt14" style="font-size:11px">操作原则</div><div class="rule-list mt10">${(r.principles || []).map((x) => `<div class="rule"><span class="n">·</span><div><b>${esc(x)}</b></div></div>`).join('')}</div>
      <div class="card-title mt14" style="font-size:11px">示例评论</div><div class="grid grid-2 mt10">${(r.sample_comments || []).map((x) => `<div class="matrix-card"><span class="badge ${x.goal === 'search' ? 'lime' : x.goal === 'profile' ? 'blue' : 'gray'}">${x.goal === 'search' ? '搜索' : x.goal === 'profile' ? '软主页' : '纯互动'}</span><div class="small mt10">${esc(x.text)}</div><div class="note mt10">${esc(x.why_zh)}</div></div>`).join('')}</div>
      <div class="card-title mt14" style="font-size:11px">风险</div><div class="warn mt10">${(r.risks || []).map((x) => `• ${esc(x)}`).join('<br>')}</div>
      <div class="modal-actions"><button class="btn" data-action="close-modal">先不应用</button><button class="btn primary" data-action="apply-codex-strategy">应用到当前场景</button></div></div>`);
  }
  function showCodexComments(r) {
    const cs = r.comments || [];
    openModal(`${modalHead('Codex 评论建议', `生成 ${cs.length} 条；应用后会覆盖今天对应帖子的评论文案。`)}
      <div class="modal-body"><div class="table-wrap" style="max-height:480px"><table style="min-width:0"><thead><tr><th>帖子</th><th>层级</th><th>评论</th></tr></thead><tbody>${cs.map((c) => `<tr><td class="num">${esc(c.post_id)}</td><td><span class="badge ${c.layer === 'search' ? 'lime' : c.layer === 'profile' ? 'blue' : 'gray'}">${c.layer === 'search' ? '搜索' : c.layer === 'profile' ? '软主页' : '纯互动'}</span></td><td><div class="copy">${esc(c.copy)}</div><div class="td-sub">${esc(c.why_zh)}</div></td></tr>`).join('')}</tbody></table></div><div class="modal-actions"><button class="btn" data-action="close-modal">先不应用</button><button class="btn primary" data-action="apply-codex-comments">应用到今日计划</button></div></div>`);
  }
  function applyCodexStrategy() {
    if (!codexPending || codexPending.kind !== 'strategy') return;
    const r = codexPending.result;
    S.adjacentScenes = (r.scenes || []).map((x) => ({ id: uid('sc'), ...x }));
    S.codexStrategy = r;
    save(); closeModal(); render(); toast('Codex 场景已应用');
  }
  function applyCodexComments() {
    if (!codexPending || codexPending.kind !== 'comments') return;
    const date = weekDates()[S.ui.day || 0];
    const byPost = new Map((codexPending.result.comments || []).map((c) => [c.post_id, c]));
    let n = 0;
    S.plan.filter((t) => t.type === 'comment' && t.date === date).forEach((t) => {
      const c = byPost.get(t.postId); if (!c) return;
      t.copy = c.copy; t.layer = c.layer || 'none'; n++;
    });
    save(); closeModal(); render(); toast(`已应用 ${n} 条 Codex 评论`);
  }

  /* ---------- Events ---------- */
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const action = el.dataset.action;
    if (action === 'close-modal') {
      if (el.classList.contains('modal-back') && e.target.closest('[data-modal-panel]')) return;
      closeModal(); return;
    }
    if (action === 'nav') { closeModal(); nav(el.dataset.page); return; }
    if (action === 'set-day') { S.ui.day = Number(el.dataset.day); save(); render(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (action === 'post-filter') { S.ui.postFilter = el.dataset.filter; save(); render(); return; }
    if (action === 'publish-filter') { S.ui.publishFilter = el.dataset.filter; save(); render(); return; }
    if (action === 'generate-plan') { if (confirm('重新生成会覆盖当前 7 天任务（已填的 URL/状态会丢失）。继续？')) { S.plan = buildPlan(); S.ui.day = 0; save(); render(); toast('一周计划已重新生成'); } return; }
    if (action === 'recalc') { save(); render(); toast('目标模型已更新'); return; }
    if (action === 'export-plan') { exportPlan(); return; }
    if (action === 'copy-day') { const date = weekDates()[S.ui.day || 0]; const cs = S.plan.filter((t) => t.date === date && t.type === 'comment'); copyText(cs.map((t) => `${taskAccount(t)?.handle || ''}｜${taskPost(t)?.creator || ''}\n${t.copy}`).join('\n\n'), `已复制 ${cs.length} 条评论`); return; }
    if (action === 'copy-task') { const t = S.plan.find((x) => x.id === el.dataset.id); if (t) copyText(t.copy, '评论已复制'); return; }
    if (action === 'copy-query') { copyText(el.dataset.query, '搜索词已复制'); return; }
    if (action === 'open-post') { openPost(el.dataset.id); return; }
    if (action === 'open-account') { openAccount(el.dataset.id); return; }
    if (action === 'open-find') { openFind(); return; }
    if (action === 'add-to-plan') { openAddToPlan(el.dataset.id); return; }
    if (action === 'edit-task') { openEditTask(el.dataset.id); return; }
    if (action === 'setup-add-adv') { const wrap = $('#setup-adv'); if (wrap && wrap.children.length >= 5) { toast('最多 5 条比较优势'); } else if (wrap) { wrap.insertAdjacentHTML('beforeend', setupAdvRow()); } return; }
    if (action === 'setup-remove-adv') { const wrap = $('#setup-adv'); if (wrap && wrap.children.length > 2) el.closest('[data-adv-row]').remove(); return; }
    if (action === 'setup-test-codex') { testCodex(); return; }
    if (action === 'setup-manual') { setupManual(); return; }
    if (action === 'setup-generate') { setupGenerate(); return; }
    if (action === 'open-project') { openProject(); return; }
    if (action === 'new-project') { newProject(); return; }
    if (action === 'open-scene') { openScene(el.dataset.id); return; }
    if (action === 'delete-scene') { if (confirm('删除这个相邻场景？')) { S.adjacentScenes = S.adjacentScenes.filter((x) => x.id !== el.dataset.id); save(); closeModal(); render(); } return; }
    if (action === 'codex-strategy') { runCodex('strategy'); return; }
    if (action === 'codex-comments') { runCodex('comments'); return; }
    if (action === 'apply-codex-strategy') { applyCodexStrategy(); return; }
    if (action === 'apply-codex-comments') { applyCodexComments(); return; }
    if (action === 'clear-codex-strategy') { S.codexStrategy = null; save(); render(); toast('已清除 Codex 结论'); return; }
    if (action === 'open-publish') { openPublish(el.dataset.id); return; }
    if (action === 'open-metric') { openMetric(); return; }
    if (action === 'add-advantage') { openAdvantage(); return; }
    if (action === 'edit-advantage') { openAdvantage(el.dataset.id); return; }
    if (action === 'delete-post') {
      if (!confirm('删除这条热帖？相关的计划任务不会自动删除。')) return;
      S.posts = S.posts.filter((p) => p.id !== el.dataset.id); save(); render(); toast('已删除'); return;
    }
    if (action === 'advance-task') {
      const t = S.plan.find((x) => x.id === el.dataset.id); if (!t) return;
      t.status = t.status === '待拍摄' ? '待发布' : t.status === '待发布' ? '已发布' : '已发布';
      save(); render(); toast('状态已更新'); return;
    }
    if (action === 'open-verify') { openVerify(el.dataset.id); return; }
    if (action === 'verify-pass' || action === 'verify-fail') {
      const t = S.plan.find((x) => x.id === el.dataset.id); if (!t) return;
      if (!t.url) { alert('还没有实发 URL，不能验收。'); return; }
      const pass = action === 'verify-pass';
      t.status = pass ? '已验收' : '未通过'; t.verification = pass ? '通过' : '未通过';
      save(); closeModal(); render(); toast(pass ? '已验收通过' : '已标记未通过'); return;
    }
    if (action === 'reset-demo') {
      if (!confirm('重置所有示例数据？会清空本地修改。')) return;
      localStorage.removeItem(KEY); location.reload(); return;
    }
  });

  document.addEventListener('submit', (e) => {
    const f = e.target.closest('form[data-form]');
    if (!f) return;
    e.preventDefault();
    const fd = new FormData(f);
    const form = f.dataset.form;
    if (form === 'setup') { setupGenerate(); return; }
    if (form === 'project') {
      const st = S.settings;
      ['projectName','brand','product','category','market','language','weekStart','codexApi'].forEach((k) => { st[k] = String(fd.get(k) || '').trim(); });
      ['price','targetClicks','commentGoal','videosPerAccount','avgViews','videoCtr'].forEach((k) => { st[k] = Number(fd.get(k) || 0); });
      if (!st.brand || !st.product) { alert('品牌和主推产品必填'); return; }
      S.plan = buildPlan(); S.ui.day = 0; save(); closeModal(); render(); toast('项目已保存，计划已按新设置重排'); return;
    }
    if (form === 'scene') {
      const id = f.dataset.id;
      const data = { name: String(fd.get('name') || '').trim(), scene: String(fd.get('scene') || '').trim(), angle: String(fd.get('angle') || '').trim(), avoid: String(fd.get('avoid') || '').trim() };
      if (!data.name) { alert('场景名必填'); return; }
      if (id) Object.assign(S.adjacentScenes.find((x) => x.id === id) || {}, data);
      else S.adjacentScenes.push({ id: uid('sc'), ...data });
      save(); closeModal(); render(); toast('相邻场景已保存'); return;
    }
    if (form === 'post') {
      const id = f.dataset.id;
      const data = {
        url: String(fd.get('url') || '').trim(), creator: String(fd.get('creator') || '').trim().replace(/^@+/, ''),
        caption: String(fd.get('caption') || '').trim(), type: String(fd.get('type') || 'kemeja').trim(),
        publishedAt: String(fd.get('publishedAt') || ''), play: Number(fd.get('play') || 0), comments: Number(fd.get('comments') || 0),
        whiteTee: String(fd.get('whiteTee') || '待确认'), status: String(fd.get('status') || '待确认'),
        floor: String(fd.get('floor') || '一级留言'), score: Number(fd.get('score') || 60),
        angle: String(fd.get('angle') || '').trim(), risk: '低', active7d: true
      };
      if (!data.url || !data.creator) { alert('URL 和账号必填'); return; }
      if (id) Object.assign(S.posts.find((p) => p.id === id) || {}, data);
      else S.posts.unshift({ id: uid('p'), ...data });
      save(); closeModal(); render(); toast('热帖已保存'); return;
    }
    if (form === 'account') {
      const id = f.dataset.id;
      const checkKeys = ['avatar', 'nickname', 'bio', 'pinned3', 'showcase', 'profileLink'];
      const checklist = {}; checkKeys.forEach((k) => checklist[k] = !!fd.get('check_' + k));
      const showcase = !!fd.get('showcase');
      checklist.showcase = showcase;
      const data = {
        name: String(fd.get('name') || '').trim(), handle: '@' + String(fd.get('handle') || '').trim().replace(/^@+/, ''), age: Number(fd.get('age') || 0),
        city: String(fd.get('city') || '').trim(), persona: String(fd.get('persona') || '').trim(), audience: String(fd.get('audience') || '').trim(),
        tone: String(fd.get('tone') || '').trim(), bio: String(fd.get('bio') || '').trim(), followers: Number(fd.get('followers') || 0),
        posts: Number(fd.get('posts') || 0), dailyVideos: Number(fd.get('dailyVideos') || 2), status: String(fd.get('status') || '装修中'),
        showcase, pillars: String(fd.get('pillars') || '').split(/[,，]/).map((x) => x.trim()).filter(Boolean),
        checklist, notes: String(fd.get('notes') || '').trim()
      };
      if (!data.name || !data.handle) { alert('昵称和 handle 必填'); return; }
      if (id) Object.assign(S.accounts.find((a) => a.id === id) || {}, data);
      else S.accounts.push({ id: uid('a'), ...data });
      save(); closeModal(); render(); toast('UGC 账号已保存'); return;
    }
    if (form === 'advantage') {
      const id = f.dataset.id;
      const data = { title: String(fd.get('title') || '').trim(), proof: String(fd.get('proof') || '').trim(), status: String(fd.get('status') || '待补证据'), note: String(fd.get('note') || '').trim() };
      if (!data.title) { alert('优势标题必填'); return; }
      if (id) Object.assign(S.advantages.find((a) => a.id === id) || {}, data);
      else S.advantages.push({ id: uid('adv'), ...data });
      save(); closeModal(); render(); toast('比较优势已保存'); return;
    }
    if (form === 'add-plan') {
      const day = Number(fd.get('day') || 0); const date = weekDates()[day];
      const postId = String(fd.get('postId') || ''); const accountId = String(fd.get('accountId') || '');
      const layer = String(fd.get('layer') || 'none'); let copy = String(fd.get('copy') || '').trim();
      if (layer === 'profile' && !/profil/i.test(copy)) copy += ' ' + S.ctaProfile[0];
      if (layer === 'search' && !/gayalab/i.test(copy)) copy += ' ' + S.ctaSearch[0];
      const t = { id: uid('c'), date, time: '10:30', type: 'comment', accountId, postId, layer, copy, floor: String(fd.get('floor') || '一级留言'), status: '待准备', url: '', publishedAt: '', dueAt: '', verification: '未到期' };
      S.plan.push(t); S.ui.day = day; S.ui.page = 'plan'; save(); closeModal(); render(); toast('已加入计划'); return;
    }
    if (form === 'edit-task') {
      const t = S.plan.find((x) => x.id === f.dataset.id); if (!t) return;
      t.copy = String(fd.get('copy') || '').trim(); t.layer = String(fd.get('layer') || 'none'); t.floor = String(fd.get('floor') || '一级留言');
      save(); closeModal(); render(); toast('文案已更新'); return;
    }
    if (form === 'publish') {
      const id = f.dataset.id; const t = S.plan.find((x) => x.id === id); if (!t) return;
      const url = String(fd.get('url') || '').trim(); const publishedAt = String(fd.get('publishedAt') || '');
      if (!url) { alert('必须回填实发 URL'); return; }
      t.url = url; t.publishedAt = publishedAt; t.dueAt = plus48(publishedAt); t.status = '已发布'; t.verification = '待验收'; t.note = String(fd.get('note') || '').trim();
      save(); closeModal(); render(); toast('已标记发布，T+48 待验收'); return;
    }
    if (form === 'metric') {
      const date = String(fd.get('date') || '');
      const data = { date, comments: Number(fd.get('comments') || 0), videos: Number(fd.get('videos') || 0), views: Number(fd.get('views') || 0), profileVisits: Number(fd.get('profileVisits') || 0), searchVisits: Number(fd.get('searchVisits') || 0), clicks: Number(fd.get('clicks') || 0), orders: Number(fd.get('orders') || 0), gmv: Number(fd.get('gmv') || 0) };
      const i = S.metrics.findIndex((m) => m.date === date);
      if (i >= 0) S.metrics[i] = data; else S.metrics.push(data);
      S.metrics.sort((a, b) => a.date.localeCompare(b.date));
      save(); closeModal(); render(); toast('数据已保存'); return;
    }
  });

  // initialize
  if (!S.settings.setupComplete) S.ui.page = 'setup';
  if (S.settings.setupComplete && (!Array.isArray(S.plan) || !S.plan.length)) { S.plan = buildPlan(); save(); }
  render();
})();
