/* =========================================================
   Pathways — one app, several learning programs (WebDev Path, Gradient, Big O, Hardened, Agentic)
   Routes (hash based so it works from file://):
     #/                            choose a program
     #/:program                    program home
     #/:program/roadmap            full curriculum
     #/:program/module/:m          module overview
     #/:program/learn/:m/:lesson   lesson or project
     #/:program/projects           all projects
     #/:program/playground         free code sandbox
     #/:program/progress           stats, export / import
   ========================================================= */
(() => {
  'use strict';

  const ALL = window.CURRICULUM;
  const app = document.getElementById('app');
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---------- interface language ----------
  // A program can come in more than one language (its translations are built into ALL[id].l10n).
  // loc is the language of the program being shown; t() translates the app's own words into it,
  // with {name} placeholders filled from vars. Strings without a translation stay in English.
  const STRINGS = {
    ar: {
      'Curriculum': 'المنهج', 'Projects': 'المشاريع', 'Playground': 'ساحة التجربة', 'My Progress': 'تقدّمي',
      'Search {name}…': 'ابحث في {name}…', '{name} home': 'الصفحة الرئيسية لـ {name}',
      'Pathways is self-paced. Progress, notes and code are saved in this browser, separately for each program.': 'تتعلّم في Pathways بالسرعة التي تناسبك. يُحفظ تقدّمك وملاحظاتك وكودك في هذا المتصفح، بشكل منفصل لكل برنامج.',
      'Switch program': 'تغيير البرنامج',
      'Continue where you left off': 'تابع من حيث توقفت', 'Continue learning': 'تابع التعلّم', 'Start lesson 1': 'ابدأ الدرس الأول',
      'See the curriculum': 'اطّلع على المنهج', 'Modules': 'الوحدات', 'Lessons': 'الدروس', 'Your progress': 'تقدّمك',
      'How each module works': 'كيف تعمل كل وحدة', 'The roadmap': 'خريطة الطريق',
      'Go in order. Each stop builds on the one before it, and the line fills in as you finish.': 'سِر بالترتيب. كل محطة تُبنى على ما قبلها، ويمتلئ الخط كلما أنهيت جزءًا.',
      'Phase {n} · {done}/{total}': 'المرحلة {n} · {done}/{total}', '{n} lessons': 'الدروس: {n}', ' · 1 project': ' · مشروع واحد',
      'Project': 'مشروع', '{n} min': '{n} دقيقة',
      'The full curriculum': 'المنهج الكامل',
      '{lessons} lessons and {projects} projects · about {hours} hours of reading and practice, plus project time.': '{lessons} درسًا و{projects} مشروعًا · نحو {hours} ساعةً من القراءة والتطبيق، إضافةً إلى وقت المشاريع.',
      'Phase {n}: {title}': 'المرحلة {n}: {title}',
      '{done} of {total} complete · ~{mins} min of lessons': 'أُنجز {done} من {total} · نحو {mins} دقيقة من الدروس',
      ' + project ({time})': ' + مشروع ({time})', 'a few hours': 'بضع ساعات',
      'Start module': 'ابدأ الوحدة', 'Review module': 'راجع الوحدة', 'Continue': 'تابع',
      'Beginner': 'مبتدئ', 'Intermediate': 'متوسط', 'Advanced': 'متقدّم',
      '{module} · Lesson {i} of {n}': '{module} · الدرس {i} من {n}', '{done}/{total} done': 'أُنجز {done}/{total}',
      '{done} of {total} complete': 'أُنجز {done} من {total}', '✓ Completed': '✓ مكتمل',
      '📝 My notes for this lesson': '📝 ملاحظاتي حول هذا الدرس', '📝 My notes for this project': '📝 ملاحظاتي حول هذا المشروع',
      'Write what you learned in your own words, questions to look up later, things that confused you… (saved automatically in this browser)': 'اكتب ما تعلّمته بكلماتك، وأسئلة تبحث عنها لاحقًا، وما أربكك… (يُحفظ تلقائيًا في هذا المتصفح)',
      'Saved locally.': 'محفوظة محليًا.', 'Saved ✓': 'حُفظت ✓',
      '↺ Mark as not complete': '↺ إلغاء الإكمال', '✓ Mark lesson complete': '✓ أكملت الدرس', '✓ Mark project complete': '✓ أكملت المشروع', ' & continue': '، تابع',
      '← Previous': '→ السابق', 'Next →': 'التالي ←', 'On this page': 'في هذه الصفحة',
      '🎉 Module complete: {title}!': '🎉 أكملت الوحدة: {title}!', '🛠️ Project complete — nice work!': '🛠️ أكملت المشروع، عمل رائع!', '✓ Lesson complete': '✓ أكملت الدرس',
      'Copy': 'نسخ', 'Copied!': 'نُسخ!', 'Press ⌘/Ctrl+C': 'اضغط ⌘/Ctrl+C',
      '🎯 Perfect — {a}/{n} on the first try!': '🎯 ممتاز: {a}/{n} من المحاولة الأولى!',
      'Done! {a}/{n} on the first try. Re-read anything you missed.': 'انتهيت! {a}/{n} من المحاولة الأولى. أعد قراءة ما فاتك.',
      '{n}/{total} checklist items': 'بنود القائمة: {n}/{total}',
      'your edits': 'تعديلاتك', 'Run ▸': 'شغّل ▸', 'Stop ■': 'إيقاف ■', 'Reset': 'إعادة', 'Expand ↗': 'توسيع ↗',
      'Run (Ctrl/⌘ + Enter)': 'تشغيل (Ctrl/⌘ + Enter)', 'Stop this run': 'أوقف هذا التشغيل', 'Restore the original code': 'استعادة الكود الأصلي',
      'Copy to the full-screen playground': 'انسخه إلى ساحة التجربة بملء الشاشة', 'Python editor': 'محرر Python', 'Output': 'المخرجات', 'Clear': 'مسح',
      'Press Run (or Ctrl/⌘ + Enter) to execute this code with real Python.': 'اضغط «شغّل» (أو Ctrl/⌘ + Enter) لتنفيذ هذا الكود بلغة Python حقيقية.',
      'Queued…': 'في الانتظار…', 'Running…': 'قيد التشغيل…', 'Starting Python… (the first run takes a few seconds)': 'جارٍ تشغيل Python… (يستغرق التشغيل الأول بضع ثوانٍ)',
      'Stopped. (Python restarts on the next run.)': 'توقّف. (يُعاد تشغيل Python في المرة القادمة.)', 'Finished in {s}s': 'انتهى خلال {s} ث',
      'Ran with no output. Use print() to see values.': 'انتهى التشغيل دون مخرجات. استخدم print() لرؤية القيم.', 'Plot output': 'رسم بياني ناتج',
      'A Python scratchpad that runs in your browser. NumPy, pandas, matplotlib and scikit-learn load automatically when you import them. Your code is saved in this browser.': 'مسودة Python تعمل في متصفحك. تُحمَّل مكتبات NumPy وpandas وmatplotlib وscikit-learn تلقائيًا عند استيرادها. يُحفظ كودك في هذا المتصفح.',
      'Start blank': 'ابدأ من الصفر', 'Sandbox': 'المسودة',
      'Projects are where the learning sticks. Build each one on your own machine, push it to GitHub, and by the end you\'ll have a portfolio of models, analyses and AI apps. Try to finish the requirements before you look at the hints.': 'في المشاريع يترسّخ التعلّم. ابنِ كل مشروع على جهازك وارفعه إلى GitHub، وفي النهاية سيكون لديك معرض أعمال (portfolio) من الوكلاء والأدوات. حاول إنجاز المتطلبات قبل النظر في التلميحات.',
      '{t}/{n} steps': 'الخطوات: {t}/{n}', 'Not started': 'لم يبدأ',
      'My progress': 'تقدّمي', 'of the path': 'من المسار', 'lessons completed': 'دروس مكتملة', 'projects built': 'مشاريع منجزة',
      'quiz answers right on the first try': 'إجابات صحيحة من المحاولة الأولى', '{h}h': '{h} س', 'of lessons finished': 'من الدروس المنجزة',
      'By module': 'حسب الوحدة', 'Your data': 'بياناتك',
      '⬇ Export backup': '⬇ تصدير نسخة احتياطية', '⬆ Import backup': '⬆ استيراد نسخة احتياطية', 'Reset all progress': 'مسح كل التقدّم',
      'Page not found': 'الصفحة غير موجودة', 'That lesson doesn\'t exist (maybe it moved).': 'هذا الدرس غير موجود (ربما نُقل).',
      'Back to the curriculum': 'العودة إلى المنهج', ' · Project': ' · مشروع', 'No lessons match “{q}”': 'لا توجد دروس تطابق «{q}»',
    },
  };
  let loc = 'en';
  const t = (str, vars = {}) => (STRINGS[loc]?.[str] ?? str).replace(/\{(\w+)\}/g, (all, k) => (k in vars ? vars[k] : all));

  if (!ALL || !ALL.programs) {
    app.innerHTML = `<div class="container empty-state"><h1>Content not built</h1>
      <p>Run <code>node build.js</code> in the project folder, then reload.</p></div>`;
    return;
  }

  // ---------- state ----------
  // Progress is kept separately for each program: state.p[programId] = { done, tasks, notes, quiz, code, last }
  // owner is the account this browser's progress belongs to (null when signed out), and updatedAt the time
  // of the last change, used to decide which copy wins when syncing with the account.
  const STORE_KEY = 'learning-hub:v1';
  const LEGACY_KEYS = { web: 'webdev-path:v1', ai: 'gradient-ai:v1' };   // the standalone sites' storage
  const PROGRAMS = ALL.programs;
  const progDefaults = () => ({ done: {}, tasks: {}, notes: {}, quiz: {}, code: {}, last: null });
  const defaults = () => ({ theme: null, lang: null, locale: null, owner: null, updatedAt: 0, p: Object.fromEntries(PROGRAMS.map((id) => [id, progDefaults()])) });
  let user = null;     // the signed-in account, if any (see "accounts" below)
  let state = defaults();
  let imported = false;
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY));
    if (saved) state = { ...defaults(), ...saved, p: { ...defaults().p, ...saved.p } };
    else {
      // First visit: bring over progress from the standalone sites, if this browser has it
      for (const [id, key] of Object.entries(LEGACY_KEYS)) {
        const old = JSON.parse(localStorage.getItem(key));
        if (!old || !state.p[id]) continue;
        const { theme, ...rest } = old;
        state.p[id] = { ...progDefaults(), ...rest };
        if (theme && !state.theme) state.theme = theme;
        imported = true;
      }
    }
  } catch { /* private mode */ }
  for (const id of PROGRAMS) state.p[id] = { ...progDefaults(), ...state.p[id] };
  let saveTimer;
  // touch = false stores the state without counting it as a new change (used when adopting the account's copy).
  function save(now, touch = true) {
    if (touch) state.updatedAt = Date.now();
    clearTimeout(saveTimer);
    const write = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { /* ignore */ } };
    if (now) write(); else saveTimer = setTimeout(write, 250);
    if (touch) schedulePush();
  }
  if (imported) save(true);
  if (state.theme) document.documentElement.dataset.theme = state.theme;   // the pre-paint script can't see imported settings

  // The current program. Everything below reads these, and useProgram() switches them.
  let prog = null, C = null, S = null, items = {}, lessonIds = [], projectIds = [], totalMinutes = 0;
  function useProgram(id) {
    prog = id;
    C = id ? (ALL[id]?.l10n?.[state.locale] || ALL[id]) : null;   // the learner's language, if this program has it
    loc = C?.locale || 'en';
    document.documentElement.lang = loc;
    document.documentElement.dir = C?.dir || 'ltr';
    if (id) document.documentElement.dataset.program = id;
    else delete document.documentElement.dataset.program;
    if (!C) return;
    S = state.p[id];
    items = C.items;
    lessonIds = C.order.filter((x) => items[x].type === 'lesson');
    projectIds = C.order.filter((x) => items[x].type === 'project');
    totalMinutes = lessonIds.reduce((sum, x) => sum + (items[x].minutes || 0), 0);
  }
  const u = (path = '') => `#/${prog}${path}`;          // a link inside the current program
  const progressOf = (id) => {                            // overall progress for any program
    const done = ALL[id].order.filter((x) => state.p[id].done[x]).length;
    return { done, total: ALL[id].order.length, pct: Math.round((done / ALL[id].order.length) * 100) };
  };
  const isDone = (id) => !!S.done[id];
  const moduleItems = (slug) => {
    const m = C.modules[slug];
    return m.project ? [...m.lessons, m.project] : [...m.lessons];
  };
  const moduleProgress = (slug) => {
    const all = moduleItems(slug);
    const done = all.filter(isDone).length;
    return { done, total: all.length, pct: all.length ? Math.round((done / all.length) * 100) : 0 };
  };
  const overall = () => {
    const done = C.order.filter(isDone).length;
    return { done, total: C.order.length, pct: Math.round((done / C.order.length) * 100) };
  };
  const phaseProgress = (ph) => {
    const all = ph.modules.flatMap(moduleItems);
    const done = all.filter(isDone).length;
    return { done, total: all.length, pct: all.length ? Math.round((done / all.length) * 100) : 0 };
  };
  // A phase heading drawn as a stop on the route line; --fill drives the line's progress.
  const phaseHead = (ph, i) => {
    const p = phaseProgress(ph);
    return `<div class="phase-head"><span class="stop" aria-hidden="true">${p.pct === 100 ? '✓' : i + 1}</span><span class="tag">${t('Phase {n} · {done}/{total}', { n: i + 1, done: p.done, total: p.total })}</span><h2>${esc(ph.title)}</h2><p>${esc(ph.description)}</p></div>`;
  };
  const phaseOpen = (ph) => {
    const { pct } = phaseProgress(ph);
    return `<section class="phase${pct === 100 ? ' done' : pct > 0 ? ' started' : ''}" style="--fill:${pct}%">`;
  };
  const nextUnfinished = () => C.order.find((id) => !isDone(id)) || null;
  const itemUrl = (id) => u(`/learn/${id}`);

  function toast(msg) {
    let t = $('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._h);
    t._h = setTimeout(() => t.classList.remove('show'), 1800);
  }

  const bar = (pct, cls = '') => `<div class="progress ${cls}"><span style="width:${pct}%"></span></div>`;

  // ---------- theme ----------
  function currentTheme() {
    return document.documentElement.dataset.theme ||
      (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  }
  $('#theme-toggle').addEventListener('click', () => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    state.theme = next;
    save(true);
  });

  // ---------- accounts: optional sign-in that keeps progress in sync across devices ----------
  // Signed out, everything stays in localStorage as before. Signed in, each change is also pushed to the
  // user's row in Supabase (table "progress"; row level security limits everyone to their own row).
  // On sign-in, this browser's anonymous progress is merged into the account; after that, the newer copy wins.
  const CFG = window.PATHWAYS_CONFIG || {};
  const sb = CFG.supabaseUrl && CFG.supabaseKey && window.supabase
    ? window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey, { auth: { flowType: 'pkce' } })
    : null;
  const RETURN_KEY = 'learning-hub:return';       // the page to come back to after signing in with Google
  let pulled = false;       // the account's copy has been loaded; pushes wait for this so they can't clobber it
  let pendingPush = false;  // a change arrived before that, so push once it's loaded
  let pushTimer, retryTimer, signingOut = false;
  let authReady = !sb;      // whether we know yet if someone is signed in; until then nothing is shown
  let syncStatus = 'synced';
  const SYNC_TEXT = { saving: 'Saving…', synced: 'All changes saved', error: 'Couldn\'t sync. Retrying soon.' };

  function setSync(s) {
    syncStatus = s;
    const el = $('#account-sync');
    if (el) { el.textContent = SYNC_TEXT[s]; el.dataset.state = s; }
    $('#account')?.setAttribute('data-sync', s);
  }

  function schedulePush() {
    if (!user) return;
    if (!pulled) { pendingPush = true; return; }
    clearTimeout(pushTimer);
    setSync('saving');
    pushTimer = setTimeout(pushProgress, 1200);
  }

  async function pushProgress() {
    clearTimeout(pushTimer);
    clearTimeout(retryTimer);
    pushTimer = null;
    if (!user) return;
    setSync('saving');
    const { error } = await sb.from('progress').upsert({
      user_id: user.id,
      data: { p: state.p },                     // the theme stays per device
      updated_at: new Date(state.updatedAt || Date.now()).toISOString(),
    });
    if (error) { setSync('error'); retryTimer = setTimeout(pushProgress, 20000); }
    else setSync('synced');
  }

  // Union of two copies of progress; where both have a value, the local one wins.
  function mergeProgress(local, remote) {
    const nested = (a, b) => { const o = { ...a }; for (const k in b) o[k] = { ...a[k], ...b[k] }; return o; };
    return Object.fromEntries(PROGRAMS.map((id) => {
      const r = { ...progDefaults(), ...remote[id] }, l = { ...progDefaults(), ...local[id] };
      return [id, {
        done: { ...r.done, ...l.done },
        tasks: nested(r.tasks, l.tasks),
        quiz: nested(r.quiz, l.quiz),
        notes: { ...r.notes, ...l.notes },
        code: { ...r.code, ...l.code },
        last: l.last || r.last,
      }];
    }));
  }

  // Bring this browser and the account into agreement. Returns true if the local progress changed.
  async function pullProgress() {
    const { data, error } = await sb.from('progress').select('data, updated_at').eq('user_id', user.id).maybeSingle();
    if (error) { setSync('error'); return false; }
    const remoteAt = data ? Date.parse(data.updated_at) || 0 : 0;
    const remoteP = data?.data?.p || {};
    let changed = false;
    if (!data) {                                          // a new account: it starts with what this browser has
      if (state.owner && state.owner !== user.id) { state.p = defaults().p; changed = true; }
      state.owner = user.id;
      save(true);
    } else if (!state.owner) {                            // anonymous progress in this browser joins the account
      state.p = mergeProgress(state.p, remoteP);
      state.owner = user.id;
      changed = true;
      save(true);
    } else if (state.owner !== user.id || remoteAt > (state.updatedAt || 0)) {   // the account's copy is newer
      state.p = remoteP;
      state.owner = user.id;
      state.updatedAt = remoteAt;
      changed = true;
      save(true, false);
    } else if (remoteAt < state.updatedAt) {              // this browser has changes the account hasn't seen
      schedulePush();
    }
    for (const id of PROGRAMS) state.p[id] = { ...progDefaults(), ...state.p[id] };
    if (changed) useProgram(prog);
    return changed;
  }

  async function onAuth(event, session) {
    const before = user;
    const first = !authReady;
    user = session?.user || null;
    authReady = true;
    if (location.search && /[?&](code|error)=/.test(location.search)) {
      const err = new URLSearchParams(location.search).get('error_description');
      if (err) toast(err);
      history.replaceState(null, '', location.pathname + location.hash);
    }
    if (event === 'PASSWORD_RECOVERY') openAuth('newpass');

    if (user && before?.id !== user.id) {
      if (first) route();                                 // show the page now; the account's copy may update it below
      pulled = false;
      pendingPush = false;
      const changed = await pullProgress();
      pulled = true;
      if (pendingPush) { pendingPush = false; schedulePush(); }
      const back = sessionStorage.getItem(RETURN_KEY);
      sessionStorage.removeItem(RETURN_KEY);
      if (back && back !== location.hash) location.hash = back;     // the router re-renders
      else if (changed || (!before && !first)) route();   // leave the sign-in page
      if (event === 'SIGNED_IN') toast(`Signed in as ${user.email}`);
    } else if (!user) {
      sessionStorage.removeItem(RETURN_KEY);              // a Google sign-in that was cancelled
    }
    if (!user && before) {
      pulled = false;
      clearTimeout(pushTimer);
      clearTimeout(retryTimer);
      if (signingOut) {
        // Clear this browser's copy so the next person on a shared computer starts fresh.
        signingOut = false;
        state = { ...defaults(), theme: state.theme };
        save(true, false);
        useProgram(prog);
        toast('Signed out. Your progress is saved in your account.');
      }
      route();                                             // back to the sign-in page
    } else if (!user && first) route();
    renderAccount();
    if (user && before?.id !== user.id && prog && /\/progress$/.test(location.hash)) renderProgress();   // its "Your data" card changes
  }

  if (sb) {
    // Supabase recommends not calling its client inside this callback, so the work runs just after it.
    sb.auth.onAuthStateChange((event, session) => setTimeout(() => onAuth(event, session), 0));
    document.addEventListener('visibilitychange', async () => {
      if (!user || !pulled) return;
      if (document.visibilityState === 'hidden') { if (pushTimer) pushProgress(); }
      else if (!pushTimer && await pullProgress()) route();   // another device may have moved on
    });
    window.addEventListener('online', () => { if (user && syncStatus === 'error') pushProgress(); });
  }

  // The account button in the top bar, and its menu
  const accountEl = $('#account');
  function renderAccount() {
    if (!sb) return;
    accountEl.hidden = false;
    if (!user) {
      accountEl.innerHTML = `<button type="button" class="btn btn-sm signin-btn" id="signin-btn">Sign in</button>`;
      $('#signin-btn').addEventListener('click', () => openAuth('signin'));
      return;
    }
    const name = user.user_metadata?.full_name || user.email;
    const pic = user.user_metadata?.avatar_url;
    accountEl.innerHTML = `
      <button type="button" class="avatar-btn" id="avatar-btn" aria-haspopup="true" aria-expanded="false" title="${esc(name)}">
        ${pic ? `<img src="${esc(pic)}" alt="" referrerpolicy="no-referrer">` : `<span>${esc((name[0] || '?').toUpperCase())}</span>`}
        <i class="sync-dot" aria-hidden="true"></i>
      </button>
      <div class="account-menu" id="account-menu" hidden>
        <p class="account-name">${esc(name)}</p>
        ${name !== user.email ? `<p class="account-email">${esc(user.email)}</p>` : ''}
        <p class="account-sync" id="account-sync" data-state="${syncStatus}">${SYNC_TEXT[syncStatus]}</p>
        <button type="button" class="btn btn-sm" id="signout-btn">Sign out</button>
      </div>`;
    accountEl.dataset.sync = syncStatus;
    const btn = $('#avatar-btn'), menu = $('#account-menu');
    btn.addEventListener('click', () => {
      menu.hidden = !menu.hidden;
      btn.setAttribute('aria-expanded', String(!menu.hidden));
    });
    $('#signout-btn').addEventListener('click', async () => {
      const b = $('#signout-btn');
      b.disabled = true;
      if (pushTimer || syncStatus === 'error') await pushProgress();
      if (syncStatus === 'error' && !confirm('Your latest changes haven\'t reached your account yet. Sign out anyway and lose them?')) { b.disabled = false; return; }
      signingOut = true;
      const { error } = await sb.auth.signOut();
      if (error) { signingOut = false; b.disabled = false; toast(error.message); }
    });
  }

  function closeAccountMenu() {
    const menu = $('#account-menu');
    if (menu && !menu.hidden) { menu.hidden = true; $('#avatar-btn').setAttribute('aria-expanded', 'false'); }
  }
  document.addEventListener('click', (e) => { if (!e.target.closest('#account')) closeAccountMenu(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAccountMenu(); });

  // The sign-in dialog: one form that switches between signing in, signing up, and resetting a password.
  const AUTH_MODES = {
    signin: { title: 'Sign in', sub: 'Keep your progress, notes and code on every device.', submit: 'Sign in', password: 'current-password', google: true },
    signup: { title: 'Create your account', sub: 'Free. Your progress in this browser comes with you.', submit: 'Create account', password: 'new-password', google: true },
    reset: { title: 'Reset your password', sub: 'We\'ll email you a link to choose a new one.', submit: 'Send reset link', password: null, google: false },
    newpass: { title: 'Choose a new password', sub: 'At least 8 characters.', submit: 'Save password', password: 'new-password', google: false, noEmail: true },
  };
  // Signed out, the form fills the sign-in page (see renderGate); signed in, it opens in a dialog
  // (only to choose a new password after following a reset link).
  let authBox, authDialog, authMode;
  function openAuth(mode) {
    if (!sb) return;
    if (!authBox) {
      authBox = document.createElement('div');
      authBox.className = 'auth-box';
      authBox.innerHTML = `
        <button type="button" class="icon-btn auth-close" aria-label="Close">✕</button>
        <h2 id="auth-title"></h2>
        <p class="auth-sub"></p>
        <div class="auth-google-wrap">
          <button type="button" class="btn btn-lg auth-google">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-8z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1.1-3.7 1.1-2.8 0-5.2-1.9-6.1-4.5H2.2v2.8A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.9 14.2a6.6 6.6 0 0 1 0-4.3V7.1H2.2a11 11 0 0 0 0 9.9l3.7-2.8z"/><path fill="#EA4335" d="M12 5.4c1.6 0 3 .6 4.1 1.6l3.1-3.1A11 11 0 0 0 2.2 7.1l3.7 2.8C6.8 7.3 9.2 5.4 12 5.4z"/></svg>
            Continue with Google
          </button>
          <div class="auth-or"><span>or</span></div>
        </div>
        <form class="auth-form" novalidate>
          <label class="auth-field auth-email">Email<input type="email" name="email" autocomplete="email" required></label>
          <label class="auth-field auth-password">Password<input type="password" name="password" minlength="8" required></label>
          <p class="auth-msg" role="status" aria-live="polite"></p>
          <button type="submit" class="btn btn-primary btn-lg auth-submit"></button>
        </form>
        <p class="auth-links"></p>`;
      $('.auth-close', authBox).addEventListener('click', closeAuth);
      $('.auth-google', authBox).addEventListener('click', async () => {
        sessionStorage.setItem(RETURN_KEY, location.hash);
        const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } });
        if (error) authMessage(error.message, true);
      });
      $('.auth-links', authBox).addEventListener('click', (e) => {
        const a = e.target.closest('[data-mode]');
        if (a) { e.preventDefault(); openAuth(a.dataset.mode); }
      });
      $('.auth-form', authBox).addEventListener('submit', submitAuth);
    }
    if (user) {
      if (!authDialog) {
        authDialog = document.createElement('dialog');
        authDialog.className = 'auth-dialog';
        authDialog.setAttribute('aria-labelledby', 'auth-title');
        authDialog.addEventListener('click', (e) => { if (e.target === authDialog) authDialog.close(); });   // backdrop
        document.body.appendChild(authDialog);
      }
      authDialog.appendChild(authBox);
    } else {
      const card = $('#auth-card');
      if (!card) return;
      card.appendChild(authBox);
    }
    authMode = mode;
    const m = AUTH_MODES[mode];
    $('#auth-title').textContent = m.title;
    $('.auth-sub', authBox).textContent = m.sub;
    $('.auth-google-wrap', authBox).hidden = !(m.google && CFG.google);
    $('.auth-email', authBox).hidden = !!m.noEmail;
    $('.auth-password', authBox).hidden = !m.password;
    if (m.password) $('[name=password]', authBox).autocomplete = m.password;
    $('.auth-submit', authBox).textContent = m.submit;
    $('.auth-links', authBox).innerHTML = {
      signin: `${CFG.passwordReset ? '<a href="#" data-mode="reset">Forgot your password?</a>' : ''}<span>New here? <a href="#" data-mode="signup">Create an account</a></span>`,
      signup: `<span>Already have an account? <a href="#" data-mode="signin">Sign in</a></span>`,
      reset: `<span><a href="#" data-mode="signin">Back to sign in</a></span>`,
      newpass: '',
    }[mode];
    authMessage('');
    $('[name=password]', authBox).value = '';
    if (user && !authDialog.open) authDialog.showModal();
    $(m.noEmail ? '[name=password]' : '[name=email]', authBox).focus();
  }

  function closeAuth() {
    if (authDialog?.open) authDialog.close();
  }

  function authMessage(text, isError = false) {
    const el = $('.auth-msg', authBox);
    el.textContent = text;
    el.classList.toggle('error', isError);
  }

  async function submitAuth(e) {
    e.preventDefault();
    const m = AUTH_MODES[authMode];
    const email = $('[name=email]', authBox).value.trim();
    const password = $('[name=password]', authBox).value;
    if (!m.noEmail && !/^\S+@\S+\.\S+$/.test(email)) return authMessage('Enter a valid email address.', true);
    if (m.password && authMode !== 'signin' && password.length < 8) return authMessage('Use at least 8 characters for your password.', true);
    if (m.password && !password) return authMessage('Enter your password.', true);
    const submit = $('.auth-submit', authBox);
    submit.disabled = true;
    authMessage('');
    const redirectTo = location.origin + location.pathname;
    try {
      if (authMode === 'signin') {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) return authMessage(error.message, true);
        closeAuth();
      } else if (authMode === 'signup') {
        const { data, error } = await sb.auth.signUp({ email, password, options: { emailRedirectTo: redirectTo } });
        if (error) return authMessage(error.message, true);
        if (data.session) closeAuth();
        else authMessage('Almost there: check your inbox and click the link to confirm your email.');
      } else if (authMode === 'reset') {
        const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo });
        if (error) return authMessage(error.message, true);
        authMessage('If an account exists for that email, a reset link is on its way.');
      } else if (authMode === 'newpass') {
        const { error } = await sb.auth.updateUser({ password });
        if (error) return authMessage(error.message, true);
        closeAuth();
        toast('Password updated ✓');
      }
    } finally {
      submit.disabled = false;
    }
  }

  // ---------- mobile menu ----------
  const nav = $('#nav');
  const menuBtn = $('#menu-toggle');
  menuBtn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });

  // ---------- page chrome: nav, program switcher, footer ----------
  const programLink = $('#program-link');
  const NAV_TEXT = { roadmap: 'Curriculum', projects: 'Projects', playground: 'Playground', progress: 'My Progress' };
  const langBtn = $('#lang-toggle');
  function updateChrome() {
    document.body.classList.toggle('no-program', !prog);
    $$('#nav a').forEach((a) => { a.href = prog ? u(`/${a.dataset.nav}`) : '#/'; a.textContent = t(NAV_TEXT[a.dataset.nav]); });
    if (prog) {
      programLink.href = u();
      programLink.innerHTML = `<span aria-hidden="true">${C.icon}</span><span class="program-name">${esc(C.name)}</span>`;
      programLink.setAttribute('aria-label', t('{name} home', { name: C.name }));
    }
    // The language switch shows only in a program that has a translation.
    const other = prog && ALL[prog].l10n ? (loc === 'en' ? Object.keys(ALL[prog].l10n)[0] : 'en') : null;
    langBtn.hidden = !other;
    if (other) {
      const LABEL = { en: ['EN', 'Read this program in English'], ar: ['عربي', 'اقرأ هذا البرنامج بالعربية'] };
      langBtn.textContent = LABEL[other][0];
      langBtn.title = LABEL[other][1];
      langBtn.setAttribute('aria-label', LABEL[other][1]);
      langBtn.lang = other;
      langBtn.dataset.to = other;
    }
    $('#footer-note').innerHTML = `${esc(t('Pathways is self-paced. Progress, notes and code are saved in this browser, separately for each program.'))} <a href="#/">${esc(t('Switch program'))}</a>`;
    $('#footer-loop').textContent = prog ? C.home.footer : 'five programs · one place to learn';
    document.title = prog ? `${C.name} · ${C.track} | Pathways` : 'Pathways · Learn web development, AI engineering, algorithms, web security or agentic AI';
    searchInput.placeholder = prog ? t('Search {name}…', { name: C.name }) : 'Search all lessons…';
  }
  langBtn.addEventListener('click', () => {
    state.locale = langBtn.dataset.to === 'en' ? null : langBtn.dataset.to;
    save(true, false);                                  // a per-device preference, like the theme
    route();
  });

  // ---------- router ----------
  // With accounts set up, everything is behind sign-in: signed out, every link shows the sign-in page,
  // and after signing in the same link opens what it points to.
  function route() {
    if (!authReady) return;                              // onAuth routes once the session is known
    const gated = !!sb && !user;
    document.body.classList.toggle('gated', gated);
    let parts = (location.hash.slice(1) || '/').split('/').filter(Boolean).map(decodeURIComponent);
    nav.classList.remove('open');
    closeSearch();
    if (gated) {
      useProgram(null);
      updateChrome();
      renderGate();
      window.scrollTo(0, 0);
      return;
    }
    if (!parts.length || !PROGRAMS.includes(parts[0])) {
      useProgram(null);
      updateChrome();
      if (parts.length) renderNotFound(); else renderPicker();
      window.scrollTo(0, 0);
      return;
    }
    useProgram(parts[0]);
    parts = parts.slice(1);
    updateChrome();
    const section = parts[0] || 'home';
    $$('#nav a').forEach((a) => a.classList.toggle('active',
      a.dataset.nav === section || (a.dataset.nav === 'roadmap' && (section === 'module' || (section === 'learn' && parts[2] !== 'project'))) ||
      (a.dataset.nav === 'projects' && section === 'learn' && parts[2] === 'project')));

    switch (section) {
      case 'home': renderHome(); break;
      case 'roadmap': renderRoadmap(); break;
      case 'module': renderModule(parts[1]); break;
      case 'learn': renderItem(`${parts[1]}/${parts[2]}`); break;
      case 'projects': renderProjects(); break;
      case 'playground': renderSandbox(); break;
      case 'progress': renderProgress(); break;
      default: renderNotFound();
    }
    if (!location.hash.includes('#', 1)) window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);

  // ---------- HOME ----------
  function moduleCard(slug) {
    const m = C.modules[slug];
    const p = moduleProgress(slug);
    return `<a class="module-card${p.pct === 100 ? ' complete' : ''}" href="#/${prog}/module/${slug}">
      <div class="top"><div class="icon">${p.pct === 100 ? '✅' : m.icon}</div><h3>${esc(m.title)}</h3></div>
      <p>${esc(m.description)}</p>
      <div class="meta"><span>${t('{n} lessons', { n: m.lessons.length })}${m.project ? t(' · 1 project') : ''}</span><span>${p.done}/${p.total}</span></div>
      ${bar(p.pct)}
    </a>`;
  }

  function phasesHtml() {
    return C.phases.map((ph, i) => `
      ${phaseOpen(ph)}
        ${phaseHead(ph, i)}
        <div class="module-grid">${ph.modules.map(moduleCard).join('')}</div>
      </section>`).join('');
  }

  // ---------- PICKER: choose a program ----------
  // Each card is rendered in its own program's colours and type (data-program on the card),
  // with a miniature of that program's signature: the route line, or the loss curve.
  function miniRoute(id) {
    const phases = ALL[id].phases.map((ph) => {
      const ids = ph.modules.flatMap((m) => { const mod = ALL[id].modules[m]; return mod.project ? [...mod.lessons, mod.project] : mod.lessons; });
      const done = ids.filter((x) => state.p[id].done[x]).length;
      return { title: ph.title, pct: ids.length ? done / ids.length : 0 };
    });
    return `<ol class="mini-route">${phases.map((ph) =>
      `<li class="${ph.pct === 1 ? 'done' : ph.pct > 0 ? 'started' : ''}" style="--fill:${Math.round(ph.pct * 100)}%"><span>${esc(ph.title)}</span></li>`).join('')}</ol>`;
  }

  function renderPicker() {
    const cards = PROGRAMS.map((id) => {
      const P = ALL[id];
      const o = progressOf(id);
      const last = state.p[id].last;
      const resume = last && P.items[last] && !state.p[id].done[last] ? last : P.order.find((x) => !state.p[id].done[x]);
      const started = o.done > 0 || last;
      const lessons = P.order.filter((x) => P.items[x].type === 'lesson').length;
      const projects = P.order.length - lessons;
      return `<article class="program-card" data-program="${id}">
        <p class="prompt">${esc(P.picker_prompt)}</p>
        <p class="track">${P.icon} ${esc(P.track)}</p>
        <h2><a href="#/${id}">${esc(P.name)}</a></h2>
        <p class="tagline">${esc(P.tagline)}</p>
        ${P.home.signature === 'loss' ? lossCurve(o, true) : miniRoute(id)}
        <dl class="stats-strip">
          <div><dt>Modules</dt><dd>${Object.keys(P.modules).length}</dd></div>
          <div><dt>Lessons</dt><dd>${lessons}</dd></div>
          <div><dt>Projects</dt><dd>${projects}</dd></div>
          <div><dt>Done</dt><dd>${o.pct}<small>%</small></dd></div>
        </dl>
        <div class="card-actions">
          <a class="btn btn-primary btn-lg" href="${started && resume ? `#/${id}/learn/${resume}` : `#/${id}`}">${started ? `Continue ${esc(P.name)}` : `Start ${esc(P.name)}`} <span aria-hidden="true">→</span></a>
          <a class="btn btn-lg" href="#/${id}/roadmap">Curriculum</a>
        </div>
        ${started && resume ? `<p class="resume-note">Next up: <a href="#/${id}/learn/${resume}">${esc(P.items[resume].title)}</a></p>` : ''}
      </article>`;
    }).join('');
    app.innerHTML = `
      <div class="container picker">
        <header class="picker-head">
          <h1>What do you want to build?</h1>
          <p class="lead">Five complete programs, from zero to job-ready. Pick one to start. You can switch at any time, and your progress in each is saved separately.</p>
        </header>
        <div class="program-grid">${cards}</div>
      </div>`;
  }

  // The home page signature: the curriculum drawn as a training-loss curve.
  // x is progress through the course, and the marker sits at your current "epoch".
  function lossCurve(o, mini = false) {
    const W = 460, H = 300, P = 28;
    const f = (t) => 0.06 + 0.9 * Math.exp(-t * 4.2) + 0.035 * Math.sin(t * 47) * Math.exp(-t * 2) + 0.012 * Math.sin(t * 131);
    const pt = (t) => [P + t * (W - 2 * P), H - P - f(t) * (H - 2 * P)];
    const path = (from, to) => {
      const out = [];
      for (let k = 0; k <= 160; k++) {
        const t = from + (to - from) * (k / 160);
        const [x, y] = pt(t);
        out.push(`${k ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`);
      }
      return out.join('');
    };
    const t = o.pct / 100;
    const [mx, my] = pt(t);
    return `<figure class="loss${mini ? ' mini' : ''}" aria-label="Your progress drawn as a training-loss curve: ${o.pct}% through the course">
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-hidden="true">
        ${[0.25, 0.5, 0.75].map((g) => `<line class="grid" x1="${P}" x2="${W - P}" y1="${P + g * (H - 2 * P)}" y2="${P + g * (H - 2 * P)}"/>`).join('')}
        <line class="axis" x1="${P}" y1="${H - P}" x2="${W - P}" y2="${H - P}"/>
        <line class="axis" x1="${P}" y1="${P}" x2="${P}" y2="${H - P}"/>
        <path class="ahead" d="${path(0, 1)}"/>
        ${t > 0 ? `<path class="done" d="${path(0, t)}"/>` : ''}
        <circle class="marker-halo" cx="${mx}" cy="${my}" r="14"/>
        <circle class="marker" cx="${mx}" cy="${my}" r="6"/>
        <text class="lbl" x="${P}" y="${P - 10}">loss</text>
        <text class="lbl" x="${W - P}" y="${H - P + 20}" text-anchor="end">lessons →</text>
      </svg>
      <figcaption><span>epoch ${o.done}/${o.total}</span><span>loss ${f(t).toFixed(3)}</span></figcaption>
    </figure>`;
  }

  function renderHome() {
    const o = overall();
    const resumeId = (S.last && items[S.last] && !isDone(S.last)) ? S.last : nextUnfinished();
    const started = o.done > 0 || S.last;
    const resume = resumeId && started ? `
      <a class="continue-card" href="${itemUrl(resumeId)}">
        <span class="ico">${C.modules[items[resumeId].module].icon}</span>
        <span><small>${t('Continue where you left off')}</small><strong>${esc(items[resumeId].title)}</strong></span>
        <span class="arrow">→</span>
      </a>` : '';
    const first = C.order[0];
    app.innerHTML = `
      <div class="container">
        <section class="hero${C.home.signature === 'loss' ? '' : ' solo'}">
          <div class="hero-copy">
            <p class="prompt">${C.home.prompt}</p>
            <h1>${C.home.title}</h1>
            <p class="lead">${esc(C.home.lead)}</p>
            <div class="hero-actions">
              <a class="btn btn-primary btn-lg" href="${itemUrl(started && resumeId ? resumeId : first)}">${t(started ? 'Continue learning' : 'Start lesson 1')} <span aria-hidden="true">${loc === 'ar' ? '←' : '→'}</span></a>
              <a class="btn btn-lg" href="${u('/roadmap')}">${t('See the curriculum')}</a>
            </div>
            <dl class="stats-strip">
              <div><dt>${t('Modules')}</dt><dd>${Object.keys(C.modules).length}</dd></div>
              <div><dt>${t('Lessons')}</dt><dd>${lessonIds.length}</dd></div>
              <div><dt>${t('Projects')}</dt><dd>${projectIds.length}</dd></div>
              <div><dt>${t('Your progress')}</dt><dd>${o.pct}<small>%</small></dd></div>
            </dl>
            ${resume}
          </div>
          ${C.home.signature === 'loss' ? lossCurve(o) : ''}
        </section>

        <h2 class="section-title">${t('How each module works')}</h2>
        <p class="section-sub">${esc(C.home.loop_sub)}</p>
        <ol class="how">
          ${C.home.loop.map(([icon, title, text]) => `<li class="how-card"><span class="num">${icon}</span><h3>${esc(title)}</h3><p>${esc(text)}</p></li>`).join('')}
        </ol>

        <h2 class="section-title">${t('The roadmap')}</h2>
        <p class="section-sub">${t('Go in order. Each stop builds on the one before it, and the line fills in as you finish.')}</p>
        ${phasesHtml()}
        <div style="height:40px"></div>
      </div>`;
  }

  // ---------- ROADMAP ----------
  function itemRow(id, currentId) {
    const it = items[id];
    const isProj = it.type === 'project';
    const cls = [isDone(id) ? 'done' : '', id === currentId ? 'current' : '', isProj ? 'project-row' : ''].join(' ');
    const right = isProj ? `<span class="badge ${esc((it.difficulty || '').toLowerCase())}">${t('Project')}</span>` :
      (it.minutes ? `<span class="mins">${t('{n} min', { n: it.minutes })}</span>` : '');
    return `<li><a class="${cls}" href="${itemUrl(id)}"><span class="check">✓</span><span class="label">${isProj ? '🛠️ ' : ''}${esc(it.title)}</span>${right}</a></li>`;
  }

  function renderRoadmap() {
    app.innerHTML = `
      <div class="container">
        <div class="page-head">
          <h1 class="page-title">${t('The full curriculum')}</h1>
          <p class="page-sub">${t('{lessons} lessons and {projects} projects · about {hours} hours of reading and practice, plus project time.', { lessons: lessonIds.length, projects: projectIds.length, hours: Math.round(totalMinutes / 60) })}</p>
        </div>
        ${C.phases.map((ph, i) => `
          ${phaseOpen(ph)}
            ${phaseHead(ph, i)}
            ${ph.modules.map((slug) => {
              const m = C.modules[slug];
              const p = moduleProgress(slug);
              return `<details class="roadmap-module"${p.done > 0 && p.pct < 100 ? ' open' : ''}>
                <summary>
                  <span class="icon">${p.pct === 100 ? '✅' : m.icon}</span>
                  <span><span class="title">${esc(m.title)}</span><br><span class="sub">${esc(m.description)}</span></span>
                  <span class="right">${bar(p.pct)}<span>${p.done}/${p.total}</span><span class="chev">›</span></span>
                </summary>
                <ul class="item-list">${moduleItems(slug).map((id) => itemRow(id)).join('')}</ul>
              </details>`;
            }).join('')}
          </section>`).join('')}
        <div style="height:40px"></div>
      </div>`;
  }

  // ---------- MODULE ----------
  function renderModule(slug) {
    const m = C.modules[slug];
    if (!m) return renderNotFound();
    const p = moduleProgress(slug);
    const ids = moduleItems(slug);
    const next = ids.find((id) => !isDone(id)) || ids[0];
    const mins = m.lessons.reduce((s, id) => s + (items[id].minutes || 0), 0);
    const phase = C.phases[m.phase];
    app.innerHTML = `
      <div class="container">
        <div class="page-head">
          <div class="crumbs"><a href="${u('/roadmap')}">${t('Curriculum')}</a> / ${t('Phase {n}: {title}', { n: m.phase + 1, title: esc(phase.title) })}</div>
          <div class="module-hero">
            <div class="icon">${m.icon}</div>
            <div><h1>${esc(m.title)}</h1><p>${esc(m.description)}</p></div>
          </div>
        </div>
        <div class="module-body">
          <div class="card"><h3>${t('Lessons')}</h3><ul class="item-list">${ids.map((id) => itemRow(id)).join('')}</ul></div>
          <aside class="card side-card">
            <div class="big">${p.pct}%</div>
            ${bar(p.pct, 'lg')}
            <p>${t('{done} of {total} complete · ~{mins} min of lessons', { done: p.done, total: p.total, mins })}${m.project ? t(' + project ({time})', { time: esc(items[m.project].time || t('a few hours')) }) : ''}</p>
            <a class="btn btn-primary" href="${itemUrl(next)}">${t(p.done === 0 ? 'Start module' : p.pct === 100 ? 'Review module' : 'Continue')} ${loc === 'ar' ? '←' : '→'}</a>
          </aside>
        </div>
      </div>`;
  }

  // ---------- LESSON / PROJECT ----------
  function renderItem(id) {
    const it = items[id];
    if (!it) return renderNotFound();
    const m = C.modules[it.module];
    const ids = moduleItems(it.module);
    const idx = C.order.indexOf(id);
    const prev = C.order[idx - 1];
    const next = C.order[idx + 1];
    const isProj = it.type === 'project';
    const p = moduleProgress(it.module);
    S.last = id;
    save();

    const eyebrow = isProj
      ? `<span>🛠️ ${t('Project')}</span><span class="badge ${esc((it.difficulty || '').toLowerCase())}">${esc(t(it.difficulty || ''))}</span>${it.time ? `<span>⏱ ${esc(it.time)}</span>` : ''}`
      : `<span>${t('{module} · Lesson {i} of {n}', { module: esc(m.title), i: m.lessons.indexOf(id) + 1, n: m.lessons.length })}</span>${it.minutes ? `<span>· ${t('{n} min', { n: it.minutes })}</span>` : ''}`;

    app.innerHTML = `
      <div class="lesson-layout">
        <aside class="lesson-side">
          <details open>
            <summary>${m.icon} ${esc(m.title)} — ${t('{done}/{total} done', { done: p.done, total: p.total })}</summary>
            <div class="side-inner">
              <a class="mod-title" href="#/${prog}/module/${m.slug}">${m.icon} ${esc(m.title)}</a>
              <div class="mod-progress">${bar(p.pct)}<div style="margin-top:6px">${t('{done} of {total} complete', { done: p.done, total: p.total })}</div></div>
              <ul class="item-list">${ids.map((x) => itemRow(x, id)).join('')}</ul>
            </div>
          </details>
        </aside>

        <article class="lesson">
          <div class="crumbs"><a href="${u('/roadmap')}">${t('Curriculum')}</a> / <a href="#/${prog}/module/${m.slug}">${esc(m.title)}</a></div>
          <header class="lesson-header">
            <div class="eyebrow">${eyebrow}${isDone(id) ? `<span class="done-pill">${t('✓ Completed')}</span>` : ''}</div>
            <h1>${esc(it.title)}</h1>
          </header>
          ${isProj && it.tasks ? `<div class="task-progress"><span id="lesson-task-count"></span>${bar(0)}</div>` : ''}
          <div class="prose" id="lesson-prose">${it.html}</div>

          <details class="notes-box"${S.notes[id] ? ' open' : ''}>
            <summary>${t(isProj ? '📝 My notes for this project' : '📝 My notes for this lesson')}</summary>
            <textarea id="lesson-notes-input" placeholder="${esc(t('Write what you learned in your own words, questions to look up later, things that confused you… (saved automatically in this browser)'))}">${esc(S.notes[id] || '')}</textarea>
            <small id="lesson-notes-status">${t('Saved locally.')}</small>
          </details>

          <div class="lesson-footer">
            <div class="complete-row">
              <button class="btn ${isDone(id) ? '' : 'btn-success'}" id="lesson-complete-btn" type="button">
                ${isDone(id) ? t('↺ Mark as not complete') : `${t(isProj ? '✓ Mark project complete' : '✓ Mark lesson complete')}${next ? t(' & continue') : ''}`}
              </button>
            </div>
            <nav class="pager">
              ${prev ? `<a class="prev" href="${itemUrl(prev)}"><small>${t('← Previous')}</small>${esc(items[prev].title)}</a>` : '<span></span>'}
              ${next ? `<a class="next" href="${itemUrl(next)}"><small>${t('Next →')}</small>${esc(items[next].title)}</a>` : ''}
            </nav>
          </div>
        </article>

        <aside class="lesson-toc">
          ${it.outline.length ? `<h4>${t('On this page')}</h4>${it.outline.map((o) => `<a href="#${o.id}" data-toc="${o.id}">${esc(o.title)}</a>`).join('')}` : ''}
        </aside>
      </div>`;

    if (matchMedia('(max-width: 960px)').matches) $('.lesson-side details').open = false;

    hydrate($('#lesson-prose'), id);

    // table of contents: keep in-page anchors from changing the route
    $$('.lesson-toc a').forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault();
      document.getElementById(a.dataset.toc)?.scrollIntoView({ behavior: 'smooth' });
    }));
    setupScrollSpy();

    const notes = $('#lesson-notes-input');
    notes.addEventListener('input', () => {
      S.notes[id] = notes.value;
      if (!notes.value) delete S.notes[id];
      save();
      $('#lesson-notes-status').textContent = t('Saved ✓');
    });

    $('#lesson-complete-btn').addEventListener('click', () => {
      if (isDone(id)) {
        delete S.done[id];
        save(true);
        renderItem(id);
        return;
      }
      S.done[id] = Date.now();
      save(true);
      const mp = moduleProgress(it.module);
      toast(mp.pct === 100 ? t('🎉 Module complete: {title}!', { title: m.title }) : t(isProj ? '🛠️ Project complete — nice work!' : '✓ Lesson complete'));
      if (next) location.hash = itemUrl(next);
      else renderItem(id);
    });
  }

  let spyObserver;
  function setupScrollSpy() {
    spyObserver?.disconnect();
    const links = $$('.lesson-toc a');
    if (!links.length || !('IntersectionObserver' in window)) return;
    spyObserver = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) links.forEach((l) => l.classList.toggle('active', l.dataset.toc === e.target.id));
      });
    }, { rootMargin: '-80px 0px -70% 0px' });
    links.forEach((l) => { const h = document.getElementById(l.dataset.toc); if (h) spyObserver.observe(h); });
  }

  // ---------- hydrate interactive content ----------
  function hydrate(root, id) {
    // math (KaTeX)
    if (window.katex) $$('.math', root).forEach((el) => {
      try { window.katex.render(el.textContent, el, { displayMode: el.classList.contains('math-block'), throwOnError: false }); } catch { /* leave the TeX visible */ }
    });

    // syntax highlighting
    if (window.hljs) $$('pre code', root).forEach((el) => { if (!el.classList.contains('nohighlight')) window.hljs.highlightElement(el); });

    // copy buttons
    $$('.copy-btn', root).forEach((btn) => btn.addEventListener('click', async () => {
      const code = btn.closest('.code-block').querySelector('code').innerText;
      try { await navigator.clipboard.writeText(code); btn.textContent = t('Copied!'); } catch { btn.textContent = t('Press ⌘/Ctrl+C'); }
      setTimeout(() => (btn.textContent = t('Copy')), 1500);
    }));

    // the same code in several languages: show the learner's language everywhere, and remember their pick
    const showLang = (group, lang) => {
      const tabs = $$('[role=tab]', group);
      const pick = tabs.find((t) => t.dataset.lang === lang) || tabs[0];
      tabs.forEach((t) => t.setAttribute('aria-selected', String(t === pick)));
      $$('.code-tab', group).forEach((p) => (p.hidden = p.dataset.lang !== pick.dataset.lang));
    };
    $$('.code-tabs', root).forEach((group) => {
      showLang(group, state.lang);
      $$('[role=tab]', group).forEach((tab) => tab.addEventListener('click', () => {
        const top = tab.getBoundingClientRect().top;
        state.lang = tab.dataset.lang;
        save(true, false);                                  // a per-device preference, like the theme
        $$('.code-tabs').forEach((g) => showLang(g, state.lang));
        window.scrollBy(0, tab.getBoundingClientRect().top - top);   // keep the clicked tab where it was
      }));
    });

    // quizzes
    $$('.quiz', root).forEach((quiz, quizIdx) => {
      const qs = $$('.quiz-q', quiz);
      const score = document.createElement('div');
      score.className = 'quiz-score';
      quiz.appendChild(score);
      const updateScore = () => {
        const answered = qs.filter((q) => q.classList.contains('answered')).length;
        if (answered === qs.length) {
          const firstTry = qs.filter((q) => !q.querySelector('.wrong')).length;
          score.textContent = t(firstTry === qs.length ? '🎯 Perfect — {a}/{n} on the first try!' : 'Done! {a}/{n} on the first try. Re-read anything you missed.', { a: firstTry, n: qs.length });
        }
      };
      qs.forEach((q, qi) => {
        const ans = +q.dataset.answer;
        const key = `${quizIdx}.${qi}`;
        $$('.quiz-opt', q).forEach((btn) => btn.addEventListener('click', () => {
          if (q.classList.contains('answered')) return;
          const correct = +btn.dataset.i === ans;
          S.quiz[id] = S.quiz[id] || {};
          if (!(key in S.quiz[id])) { S.quiz[id][key] = correct; save(); }
          if (correct) {
            btn.classList.add('correct');
            q.classList.add('answered');
            const ex = q.querySelector('.quiz-explain');
            if (ex) ex.hidden = false;
            updateScore();
          } else {
            btn.classList.add('wrong');
            btn.disabled = true;
          }
        }));
      });
    });

    // checklists (projects)
    const boxes = $$('input[data-task]', root);
    if (boxes.length) {
      const saved = S.tasks[id] || {};
      const update = () => {
        const n = boxes.filter((b) => b.checked).length;
        const tc = $('#lesson-task-count');
        if (tc) {
          tc.textContent = t('{n}/{total} checklist items', { n, total: boxes.length });
          tc.nextElementSibling.firstElementChild.style.width = `${Math.round((n / boxes.length) * 100)}%`;
        }
      };
      boxes.forEach((b) => {
        const k = b.dataset.task;
        if (k in saved) b.checked = saved[k];
        b.addEventListener('change', () => {
          S.tasks[id] = S.tasks[id] || {};
          S.tasks[id][k] = b.checked;
          save();
          update();
        });
      });
      update();
    }

    // playgrounds
    $$('.playground', root).forEach((el, i) => {
      const files = {};
      $$('textarea', el).forEach((t) => (files[t.dataset.lang] = t.value));
      const opts = { title: el.dataset.title, storeKey: `${id}#${i}`, note: C.playground_note };
      const judgeEl = el.nextElementSibling?.matches('script.judge') ? el.nextElementSibling : null;
      const judge = judgeEl && window.Judge ? JSON.parse(judgeEl.textContent) : null;
      el.replaceWith('python' in files ? createPyPlayground({ ...opts, code: files.python, judge }) : createWebPlayground({ ...opts, files }));
    });
  }

  // ---------- playground: real Python via Pyodide in a Web Worker ----------
  // One shared worker runs every playground on the page, one run at a time.
  // Each run gets a fresh namespace. Stopping a run terminates the worker; the next run starts a new one.
  const PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
  const WORKER_SRC = `
importScripts('${PYODIDE_URL}pyodide.js');
let py, cur = null;
const ready = (async () => {
  py = await loadPyodide({ indexURL: '${PYODIDE_URL}' });
  py.setStdout({ batched: (text) => postMessage({ type: 'out', id: cur, text }) });
  py.setStderr({ batched: (text) => postMessage({ type: 'err', id: cur, text }) });
  py.runPython(\`
import os, warnings
os.environ['MPLBACKEND'] = 'AGG'
warnings.filterwarnings('ignore', message='.*(non-interactive|cannot show the figure).*')
warnings.filterwarnings('ignore', category=DeprecationWarning)
def __grab_figures():
    import sys
    if 'matplotlib.pyplot' not in sys.modules:
        return []
    import matplotlib.pyplot as plt, io, base64
    out = []
    for n in plt.get_fignums():
        buf = io.BytesIO()
        plt.figure(n).savefig(buf, format='png', dpi=110, bbox_inches='tight')
        out.append(base64.b64encode(buf.getvalue()).decode())
    plt.close('all')
    return out
\`);
})();
function cleanTraceback(msg) {
  const i = msg.indexOf('  File "<exec>"');
  return i < 0 ? msg : 'Traceback (most recent call last):\\n' + msg.slice(i);
}
onmessage = async (e) => {
  const { id, code } = e.data;
  try { await ready; } catch (err) { postMessage({ type: 'fatal', id, text: String(err) }); return; }
  cur = id;
  postMessage({ type: 'start', id });
  try {
    await py.loadPackagesFromImports(code, { messageCallback: (m) => { if (/^Loading /.test(m)) postMessage({ type: 'status', id, text: m }); } });
    const ns = py.globals.get('dict')();
    const result = await py.runPythonAsync(code, { globals: ns });
    if (result !== undefined && result !== null) {
      const rep = py.globals.get('repr');
      postMessage({ type: 'result', id, text: String(rep(result)) });
      rep.destroy();
      if (result.destroy) result.destroy();
    }
    ns.destroy();
  } catch (err) {
    postMessage({ type: 'err', id, text: cleanTraceback(String(err.message || err)) });
  }
  try {
    const grab = py.globals.get('__grab_figures');
    const figs = grab().toJs();
    grab.destroy();
    figs.forEach((b64) => postMessage({ type: 'figure', id, b64 }));
  } catch (err) { /* no figures */ }
  postMessage({ type: 'done', id });
};`;

  const py = {
    worker: null, ready: false, queue: [], running: null, handlers: new Map(), seq: 0,
    boot() {
      const url = URL.createObjectURL(new Blob([WORKER_SRC], { type: 'text/javascript' }));
      this.worker = new Worker(url);
      this.ready = false;
      this.worker.onmessage = (e) => {
        const msg = e.data;
        if (msg.type === 'start') this.ready = true;
        const h = this.handlers.get(msg.id);
        if (h) h(msg);
        if (msg.type === 'done' || msg.type === 'fatal') {
          this.handlers.delete(msg.id);
          this.running = null;
          this.next();
        }
      };
      this.worker.onerror = (e) => {
        const h = this.running && this.handlers.get(this.running);
        if (h) h({ type: 'fatal', text: `Python could not start (${e.message || 'are you offline?'}).` });
        this.stop();
      };
    },
    run(code, handler) {
      const id = ++this.seq;
      this.handlers.set(id, handler);
      this.queue.push({ id, code });
      this.next();
      return id;
    },
    next() {
      if (this.running || !this.queue.length) return;
      if (!this.worker) this.boot();
      const job = this.queue.shift();
      this.running = job.id;
      if (!this.ready) this.handlers.get(job.id)?.({ type: 'status', text: t('Starting Python… (the first run takes a few seconds)') });
      this.worker.postMessage(job);
    },
    stop(id) {
      if (id && this.running !== id) {
        this.queue = this.queue.filter((j) => j.id !== id);
        this.handlers.get(id)?.({ type: 'done' });
        this.handlers.delete(id);
        return;
      }
      this.worker?.terminate();
      this.worker = null;
      this.ready = false;
      const h = this.running && this.handlers.get(this.running);
      if (h) h({ type: 'stopped' });
      if (this.running) this.handlers.delete(this.running);
      this.running = null;
      this.next();
    },
  };

  /**
   * Creates a Python editor with an output panel (stdout, errors, last value, matplotlib figures).
   * @param {{title:string, code:string, storeKey:string}} opts
   */
  // Problem playgrounds can also be solved in JavaScript (run in the browser) or C, C++ and Java
  // (compiled and run on the server by /api/run, for signed-in users). judge.js builds the starter
  // code and the test harness from the problem's spec, so every language runs the same tests.
  const PG_LANGS = { python: 'Python', javascript: 'JavaScript', c: 'C', cpp: 'C++', java: 'Java' };
  const SERVER_LANGS = new Set(['c', 'cpp', 'java']);

  function createPyPlayground({ title, code, storeKey, judge = null, note = '' }) {
    const langs = judge ? Object.keys(PG_LANGS) : ['python'];
    let lang = judge && langs.includes(state.lang) ? state.lang : 'python';
    const keyFor = (l) => (l === 'python' ? storeKey : `${storeKey}:${l}`);
    const originalFor = (l) => (l === 'python' ? code : window.Judge.starter(judge, l));
    let original = originalFor(lang);
    const edited = typeof S.code[keyFor(lang)] === 'string';
    const root = document.createElement('div');
    root.className = 'pg py-pg';
    root.innerHTML = `
      <div class="pg-bar">
        <span class="pg-title"><span class="pg-dot" aria-hidden="true"></span>${esc(title)}</span>
        <span class="pg-saved">${edited ? t('your edits') : ''}</span>
        <div class="pg-tabs" role="tablist">${langs.map((l) => `<button type="button" role="tab" class="pg-tab${l === lang ? ' active' : ''}" data-lang="${l}" aria-selected="${l === lang}">${PG_LANGS[l]}</button>`).join('')}</div>
        <div class="pg-actions">
          <button type="button" class="btn btn-sm btn-primary run-btn" title="${t('Run (Ctrl/⌘ + Enter)')}">${t('Run ▸')}</button>
          <button type="button" class="btn btn-sm reset-btn" title="${t('Restore the original code')}">${t('Reset')}</button>
          ${storeKey !== 'sandbox' ? `<button type="button" class="btn btn-sm open-btn" title="${t('Copy to the full-screen playground')}">${t('Expand ↗')}</button>` : ''}
        </div>
      </div>
      ${note && storeKey !== 'sandbox' ? `<p class="pg-note">${esc(note)}</p>` : ''}
      <div class="pg-body" dir="ltr">
        <div class="pg-editor"><textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="${t('Python editor')}"></textarea></div>
        <div class="pg-output">
          <div class="pg-console">
            <div class="pg-console-head"><span>${t('Output')}</span><button type="button" class="clear-btn">${t('Clear')}</button></div>
            <div class="pg-logs" aria-live="polite"></div>
          </div>
        </div>
      </div>`;

    const ed = $('textarea', root);
    ed.value = edited ? S.code[keyFor(lang)] : original;
    // Size the editor to the code (13.5px × 1.6 line height + padding), within sensible bounds
    const lines = ed.value.split('\n').length + 1;
    root.style.setProperty('--ed-h', `${Math.min(Math.max(lines, 8), 30) * 21.6 + 28}px`);
    const logs = $('.pg-logs', root);
    const runBtn = $('.run-btn', root);
    const savedLabel = $('.pg-saved', root);
    let runId = null;

    const EMPTY = {
      python: t('Press Run (or Ctrl/⌘ + Enter) to execute this code with real Python.'),
      javascript: 'Press Run to test your JavaScript solution. It runs right here in your browser.',
      server: 'Press Run to compile your solution and run the tests on our server (sign-in required).',
    };
    const emptyMsg = () => {
      logs.innerHTML = `<div class="pg-log empty">${EMPTY[SERVER_LANGS.has(lang) ? 'server' : lang]}</div>`;
    };
    emptyMsg();
    const add = (cls, text) => {
      $('.empty', logs)?.remove();
      const line = document.createElement('div');
      line.className = `pg-log ${cls}`;
      line.textContent = text;
      logs.appendChild(line);
      logs.scrollTop = logs.scrollHeight;
      return line;
    };
    const setRunning = (on) => {
      root.classList.toggle('running', on);
      runBtn.textContent = t(on ? 'Stop ■' : 'Run ▸');
      runBtn.title = t(on ? 'Stop this run' : 'Run (Ctrl/⌘ + Enter)');
    };

    function run() {
      if (lang === 'javascript') return runJs();
      if (SERVER_LANGS.has(lang)) return runOnServer();
      if (runId) { py.stop(runId); return; }
      logs.innerHTML = '';
      const status = add('status', t('Queued…'));
      setRunning(true);
      const started = performance.now();
      runId = py.run(ed.value, (msg) => {
        if (msg.type === 'status') status.textContent = msg.text;
        else if (msg.type === 'start') status.textContent = t('Running…');
        else if (msg.type === 'out') add('', msg.text);
        else if (msg.type === 'err') add('error', msg.text);
        else if (msg.type === 'result') add('result', msg.text);
        else if (msg.type === 'figure') {
          $('.empty', logs)?.remove();
          const img = document.createElement('img');
          img.className = 'pg-figure';
          img.alt = t('Plot output');
          img.src = `data:image/png;base64,${msg.b64}`;
          logs.appendChild(img);
          img.addEventListener('load', () => (logs.scrollTop = logs.scrollHeight), { once: true });
        } else if (msg.type === 'fatal') { add('error', msg.text); finish(); }
        else if (msg.type === 'stopped') { add('warn', t('Stopped. (Python restarts on the next run.)')); finish(); }
        else if (msg.type === 'done') {
          status.textContent = t('Finished in {s}s', { s: ((performance.now() - started) / 1000).toFixed(2) });
          finish();
        }
      });
    }
    function finish() {
      runId = null;
      setRunning(false);
      if (logs.children.length === 1) add('empty', t('Ran with no output. Use print() to see values.'));
    }

    // JavaScript: the learner's code plus the test harness, in a throwaway Web Worker with a time limit.
    let jsWorker = null;
    function runJs() {
      if (jsWorker) { jsWorker.terminate(); jsWorker = null; add('warn', 'Stopped.'); setRunning(false); return; }
      logs.innerHTML = '';
      const status = add('status', 'Running…');
      setRunning(true);
      const started = performance.now();
      const source = window.Judge.program(judge, 'javascript', ed.value);
      const shim = `const __fmt = (x) => typeof x === 'string' ? x : (() => { try { return JSON.stringify(x); } catch { return String(x); } })();
        console.log = console.info = (...a) => postMessage({ t: 'out', s: a.map(__fmt).join(' ') });
        console.error = console.warn = (...a) => postMessage({ t: 'err', s: a.map(__fmt).join(' ') });`;
      const url = URL.createObjectURL(new Blob([`${shim}\ntry {\n${source}\n} catch (e) { postMessage({ t: 'err', s: String(e && e.stack || e) }); }\npostMessage({ t: 'done' });`], { type: 'text/javascript' }));
      const worker = (jsWorker = new Worker(url));
      const stop = (msg) => {
        clearTimeout(timer);
        worker.terminate();
        URL.revokeObjectURL(url);
        if (jsWorker === worker) jsWorker = null;
        if (msg) add('error', msg);
        status.textContent = `Finished in ${((performance.now() - started) / 1000).toFixed(2)}s`;
        setRunning(false);
      };
      const timer = setTimeout(() => stop('Stopped after 10 seconds: is there an infinite loop?'), 10_000);
      worker.onmessage = (e) => {
        if (e.data.t === 'out') add(/^❌/.test(e.data.s) ? 'error' : /^🎉/.test(e.data.s) ? 'result' : '', e.data.s);
        else if (e.data.t === 'err') add('error', e.data.s);
        else if (e.data.t === 'done') stop();
      };
      worker.onerror = (e) => { e.preventDefault(); stop(`${e.message}${e.lineno ? ` (line ${e.lineno})` : ''}`); };
    }

    // C, C++ and Java: compiled and run on the server in an isolated sandbox.
    let serverRun = null;
    async function runOnServer() {
      if (serverRun) return;
      logs.innerHTML = '';
      if (!sb) { add('warn', 'Running C, C++ and Java needs the account features, which aren\'t set up on this copy of the site.'); return; }
      if (!user) {
        add('warn', `Sign in to run ${PG_LANGS[lang]} on our server. Python and JavaScript run right here, no sign-in needed.`);
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'btn btn-sm pg-signin'; b.textContent = 'Sign in';
        b.addEventListener('click', () => openAuth('signin'));
        logs.appendChild(b);
        return;
      }
      const status = add('status', `Compiling and running your ${PG_LANGS[lang]} code…`);
      setRunning(true);
      runBtn.disabled = true;
      serverRun = true;
      try {
        const { data } = await sb.auth.getSession();
        const resp = await fetch('/api/run', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session?.access_token || ''}` },
          body: JSON.stringify({ lang, code: window.Judge.program(judge, lang, ed.value) }),
        });
        const r = await resp.json().catch(() => ({ error: 'The code runner sent an unexpected response.' }));
        if (!resp.ok || r.error) { status.remove(); add('error', r.error || `The code runner returned ${resp.status}.`); return; }
        status.textContent = `${r.phase === 'compile' ? 'Compilation failed' : 'Finished'} in ${(r.ms / 1000).toFixed(1)}s${r.runsLeft != null ? ` · ${r.runsLeft} server runs left this hour` : ''}`;
        if (r.phase === 'compile') { add('error', r.output); return; }
        if (r.warnings) add('warn', r.warnings);
        for (const line of (r.stdout || '').split('\n')) {
          if (line) add(/^❌/.test(line) ? 'error' : /^🎉/.test(line) ? 'result' : '', line);
        }
        if (r.stderr) add('error', r.stderr);
        if (r.timedOut) add('error', 'Stopped after 10 seconds: is there an infinite loop, or is the solution too slow?');
        else if (r.exitCode && !r.stderr) add('error', `The program crashed (exit code ${r.exitCode}). Look for an out-of-bounds index or a null pointer.`);
      } catch {
        status.remove();
        add('error', 'Couldn\'t reach the code runner. Check your connection and try again.');
      } finally {
        serverRun = null;
        runBtn.disabled = false;
        setRunning(false);
      }
    }

    function switchLang(next) {
      if (next === lang) return;
      if (jsWorker) { jsWorker.terminate(); jsWorker = null; setRunning(false); }
      lang = next;
      original = originalFor(lang);
      const saved = S.code[keyFor(lang)];
      ed.value = typeof saved === 'string' ? saved : original;
      savedLabel.textContent = typeof saved === 'string' ? 'your edits' : '';
      ed.setAttribute('aria-label', `${PG_LANGS[lang]} editor`);
      $$('.pg-tab', root).forEach((t) => { t.classList.toggle('active', t.dataset.lang === lang); t.setAttribute('aria-selected', String(t.dataset.lang === lang)); });
      const openBtn = $('.open-btn', root);
      if (openBtn) openBtn.hidden = lang !== 'python';
      emptyMsg();
    }
    if (judge) {
      root._switchLang = switchLang;
      $$('.pg-tab', root).forEach((t) => t.addEventListener('click', () => {
        const top = t.getBoundingClientRect().top;
        state.lang = t.dataset.lang;            // the same preference as the lessons' code tabs
        save(true, false);
        $$('.py-pg').forEach((pg) => pg._switchLang?.(state.lang));   // every problem on the page follows
        $$('.code-tabs').forEach((g) => g.querySelector(`[data-lang="${state.lang}"]`)?.click());
        window.scrollBy(0, t.getBoundingClientRect().top - top);       // keep the clicked tab in place
      }));
      if (lang !== 'python') { const openBtn = $('.open-btn', root); if (openBtn) openBtn.hidden = true; }
    }

    const persist = () => {
      const changed = ed.value !== original;
      if (changed) S.code[keyFor(lang)] = ed.value; else delete S.code[keyFor(lang)];
      savedLabel.textContent = changed ? 'your edits · saved' : '';
      save();
    };

    ed.addEventListener('input', persist);
    ed.addEventListener('keydown', (e) => {
      if (e.key === 'Tab' && !e.shiftKey) {
        e.preventDefault();
        ed.setRangeText('    ', ed.selectionStart, ed.selectionEnd, 'end');
        persist();
      } else if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        if (!runId) run();
      } else if (e.key === 'Enter') {
        // keep the current line's indentation, and indent one level after a colon
        const { selectionStart: s, value } = ed;
        const lineStart = value.lastIndexOf('\n', s - 1) + 1;
        const before = value.slice(lineStart, s);
        const indent = before.match(/^[ \t]*/)[0];
        const opens = lang === 'python' ? /:\s*(#.*)?$/ : /[{(\[]\s*$/;
        const extra = opens.test(before) ? '    ' : '';
        if (indent || extra) {
          e.preventDefault();
          ed.setRangeText('\n' + indent + extra, s, ed.selectionEnd, 'end');
          persist();
        }
      }
    });

    runBtn.addEventListener('click', run);
    $('.clear-btn', root).addEventListener('click', emptyMsg);
    $('.reset-btn', root).addEventListener('click', () => { ed.value = original; persist(); });
    $('.open-btn', root)?.addEventListener('click', () => {
      S.code.sandbox = ed.value;
      save(true);
      location.hash = u('/playground');
    });
    return root;
  }

  // ---------- SANDBOX ----------
  const PY_SANDBOX = `import numpy as np
import matplotlib.pyplot as plt

# A scratchpad with real Python, NumPy, pandas, matplotlib and scikit-learn.
x = np.linspace(-3, 3, 200)
plt.plot(x, 1 / (1 + np.exp(-x)), label="sigmoid")
plt.plot(x, np.maximum(0, x), label="ReLU")
plt.plot(x, np.tanh(x), label="tanh")
plt.legend()
plt.title("Activation functions")
plt.grid(alpha=0.3)
plt.show()

print("Python is ready. Edit me and press Ctrl/⌘ + Enter.")`;
  // ---------- web playground: HTML/CSS/JS, SQLite (sql.js) and React, in a sandboxed iframe ----------
  const playgrounds = new Map(); // iframe window -> log fn
  window.addEventListener('message', (e) => {
    if (!e.data || !e.data.__pg) return;
    const log = playgrounds.get(e.source);
    if (log) log(e.data.type, e.data.args);
  });

  const CONSOLE_SHIM = `<script>(function(){
  function fmt(v){
    if (typeof v === 'string') return v;
    if (v === undefined) return 'undefined';
    if (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'bigint' || typeof v === 'symbol') return String(v);
    if (typeof v === 'function') return 'ƒ ' + (v.name || 'anonymous') + '()';
    if (v instanceof Error) return v.name + ': ' + v.message;
    if (v && v.nodeType === 1) return '<' + v.tagName.toLowerCase() + (v.id ? '#' + v.id : '') + '>';
    if (v instanceof Map) return 'Map(' + v.size + ') ' + fmt(Object.fromEntries(v));
    if (v instanceof Set) return 'Set(' + v.size + ') ' + fmt([...v]);
    try { return JSON.stringify(v, function(k, x){ return x === undefined ? 'undefined' : x; }, 2); } catch (e) { return String(v); }
  }
  function send(type, args){ try { parent.postMessage({ __pg: 1, type: type, args: Array.prototype.map.call(args, fmt) }, '*'); } catch (e) {} }
  ['log','info','warn','error','table','debug'].forEach(function(t){
    var orig = console[t];
    console[t] = function(){ send(t === 'warn' || t === 'error' ? t : 'log', arguments); if (orig) orig.apply(console, arguments); };
  });
  window.addEventListener('error', function(e){ send('error', [e.message + (e.lineno ? ' (line ' + e.lineno + ')' : '')]); });
  window.addEventListener('unhandledrejection', function(e){ send('error', ['Uncaught (in promise) ' + fmt(e.reason)]); });
})();<\/script>`;

  function buildDoc({ html = '', css = '', js = '' }) {
    const safeJs = js.replace(/<\/script/gi, '<\\/script');
    return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">` +
      `<style>body{font-family:system-ui,-apple-system,sans-serif;margin:12px;line-height:1.5}</style>${CONSOLE_SHIM}` +
      `<style>${css}</style></head><body>${html}<script>${safeJs}<\/script></body></html>`;
  }

  // SQL playgrounds run real SQLite in the browser via sql.js (WebAssembly).
  const SQLJS = 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/';
  function buildSqlDoc(sql) {
    const src = JSON.stringify(sql).replace(/</g, '\\u003c');
    return `<!doctype html><html><head><meta charset="utf-8"><style>
      body{font-family:system-ui,-apple-system,sans-serif;margin:12px;font-size:14px;color:#1f2937}
      table{border-collapse:collapse;margin:4px 0 16px;font-size:13px}
      th,td{border:1px solid #e5e7eb;padding:5px 10px;text-align:left;vertical-align:top}
      th{background:#f3f4f6;font-weight:600}
      .q{font-family:ui-monospace,Menlo,monospace;color:#6b7280;font-size:12px;white-space:pre-wrap;margin:10px 0 2px}
      .err{color:#b91c1c;background:#fee2e2;padding:8px 10px;border-radius:6px;font-family:ui-monospace,Menlo,monospace;font-size:13px;white-space:pre-wrap}
      .ok{color:#15803d;font-size:12px;margin:0 0 8px}
      .null{color:#9ca3af;font-style:italic}
      .muted{color:#6b7280}
    </style></head><body><div id="out" class="muted">Loading the SQL engine…</div>
    <script src="${SQLJS}sql-wasm.js" integrity="sha384-KsfptB549CXfbfsdxZmPo2PlmgCyJ+RNqHTQE1Gj45t3p4DaA1QbZYVyqlni4pOO" crossorigin="anonymous"><\/script>
    <script>
    (function(){
      var out = document.getElementById('out');
      var SRC = ${src};
      function el(tag, cls, text){ var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
      if (!window.initSqlJs) { out.textContent = 'Could not load the SQL engine (are you offline?).'; return; }
      initSqlJs({ locateFile: function(f){ return '${SQLJS}' + f; } }).then(function(SQL){
        var db = new SQL.Database();
        out.textContent = '';
        out.className = '';
        var shown = 0;
        try {
          for (var stmt of db.iterateStatements(SRC)) {
            var text = stmt.getSQL().trim();
            var cols = stmt.getColumnNames();
            var rows = [];
            while (stmt.step()) rows.push(stmt.get());
            if (cols.length) {
              shown++;
              out.appendChild(el('div', 'q', text));
              var t = el('table'), tr = el('tr');
              cols.forEach(function(c){ tr.appendChild(el('th', '', c)); });
              t.appendChild(tr);
              rows.forEach(function(r){
                var row = el('tr');
                r.forEach(function(v){ row.appendChild(v === null ? el('td', 'null', 'NULL') : el('td', '', String(v))); });
                t.appendChild(row);
              });
              out.appendChild(t);
              out.appendChild(el('div', 'ok', rows.length + ' row' + (rows.length === 1 ? '' : 's')));
            } else if (/^(insert|update|delete)/i.test(text)) {
              out.appendChild(el('div', 'ok', '✓ ' + text.split(/\\s+/).slice(0, 3).join(' ') + '… (' + db.getRowsModified() + ' row' + (db.getRowsModified() === 1 ? '' : 's') + ' changed)'));
            }
            stmt.free();
          }
          if (!shown) out.appendChild(el('div', 'muted', 'Statements ran successfully. Add a SELECT to see results.'));
        } catch (e) {
          out.appendChild(el('div', 'err', 'Error: ' + e.message));
        }
      });
    })();
    <\/script></body></html>`;
  }

  // React playgrounds: React 18 UMD + Babel standalone compile JSX in the iframe.
  const REACT_LIBS = [
    ['https://cdnjs.cloudflare.com/ajax/libs/react/18.3.1/umd/react.development.js', 'sha384-hD6/rw4ppMLGNu3tX5cjIb+uRZ7UkRJ6BPkLpg4hAu/6onKUg4lLsHAs9EBPT82L'],
    ['https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.3.1/umd/react-dom.development.js', 'sha384-u6aeetuaXnQ38mYT8rp6sbXaQe3NL9t+IBXmnYxwkUI2Hw4bsp2Wvmx4yRQF1uAm'],
    ['https://cdnjs.cloudflare.com/ajax/libs/babel-standalone/7.26.4/babel.min.js', 'sha384-x/ilTFv/u/eu6YSmkFDZl5V5Mm/pkxxcVv2cVJOrr1J0rvILhMvRBCy6yA75wYBj'],
  ];
  function buildReactDoc({ jsx = '', css = '' }) {
    const src = JSON.stringify(jsx).replace(/</g, '\\u003c');
    return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">` +
      `<style>body{font-family:system-ui,-apple-system,sans-serif;margin:12px;line-height:1.5}</style>${CONSOLE_SHIM}` +
      `<style>${css.replace(/<\/style/gi, '<\\/style')}</style></head><body><div id="root"></div>` +
      REACT_LIBS.map(([u, h]) => `<script src="${u}" integrity="${h}" crossorigin="anonymous"><\/script>`).join('') +
      `<script>(function(){
        var root = document.getElementById('root');
        if (!window.React || !window.Babel) { root.textContent = 'Could not load React (are you offline?).'; return; }
        var code;
        try { code = Babel.transform(${src}, { presets: ['react'], filename: 'App.jsx' }).code; }
        catch (e) {
          var pre = document.createElement('pre');
          pre.style.cssText = 'color:#b91c1c;background:#fee2e2;padding:10px;border-radius:6px;white-space:pre-wrap;font-size:12px';
          pre.textContent = e.message;
          root.replaceWith(pre);
          console.error('Syntax error: ' + e.message.split('\\n')[0]);
          return;
        }
        var s = document.createElement('script');
        s.textContent = code;
        document.body.appendChild(s);
      })();<\/script></body></html>`;
  }

  /**
   * Creates an interactive editor + live preview.
   * @param {{title:string, files:{html?:string,css?:string,js?:string}, storeKey:string, full?:boolean, alwaysAll?:boolean}} opts
   */
  function createWebPlayground({ title, files, storeKey, alwaysAll = false }) {
    const original = { ...files };
    const langs = alwaysAll ? ['html', 'css', 'js'] : ['jsx', 'html', 'css', 'js', 'sql'].filter((l) => l in files);
    const current = Object.assign({ html: '', css: '', js: '', sql: '', jsx: '' }, files, S.code[storeKey] || {});
    const jsOnly = !alwaysAll && langs.length === 1 && langs[0] === 'js';
    const sqlMode = langs.includes('sql');
    const reactMode = langs.includes('jsx');
    const edited = !!S.code[storeKey];

    const root = document.createElement('div');
    root.className = 'pg web-pg' + (jsOnly ? ' js-only' : '') + (sqlMode ? ' sql-mode' : '');
    root.innerHTML = `
      <div class="pg-bar">
        <span class="pg-title">▶ ${esc(title)}</span>
        <span class="pg-saved">${edited ? t('your edits') : ''}</span>
        ${langs.length > 1 ? `<div class="pg-tabs">${langs.map((l, i) => `<button type="button" class="pg-tab${i === 0 ? ' active' : ''}" data-lang="${l}">${l.toUpperCase()}</button>`).join('')}</div>` : `<div class="pg-tabs"><span class="pg-tab active">${langs[0].toUpperCase()}</span></div>`}
        <div class="pg-actions">
          <button type="button" class="btn btn-sm btn-primary run-btn" title="Run (Ctrl/⌘ + Enter)">Run</button>
          <button type="button" class="btn btn-sm reset-btn" title="Restore the original code">Reset</button>
          ${storeKey !== 'sandbox' && !sqlMode && !reactMode ? '<button type="button" class="btn btn-sm open-btn" title="Copy to the full-screen playground">Expand ↗</button>' : ''}
        </div>
      </div>
      <div class="pg-body">
        <div class="pg-editor">${langs.map((l, i) => `<textarea spellcheck="false" autocapitalize="off" autocomplete="off" data-lang="${l}" aria-label="${l.toUpperCase()} editor"${i === 0 ? '' : ' hidden'}></textarea>`).join('')}</div>
        <div class="pg-output">
          <iframe title="Preview" sandbox="allow-scripts allow-modals allow-forms"></iframe>
          <div class="pg-console">
            <div class="pg-console-head"><span>Console</span><button type="button" class="clear-btn">Clear</button></div>
            <div class="pg-logs"></div>
          </div>
        </div>
      </div>`;

    const editors = {};
    $$('.pg-editor textarea', root).forEach((t) => { editors[t.dataset.lang] = t; t.value = current[t.dataset.lang] || ''; });
    const iframe = $('iframe', root);
    const logs = $('.pg-logs', root);
    const savedLabel = $('.pg-saved', root);

    const emptyMsg = () => { logs.innerHTML = `<div class="pg-log empty">${jsOnly ? 'console.log() output appears here' : 'Console output appears here'}</div>`; };
    emptyMsg();
    const log = (type, args) => {
      $('.empty', logs)?.remove();
      const line = document.createElement('div');
      line.className = `pg-log ${type}`;
      line.textContent = args.join(' ');
      logs.appendChild(line);
      logs.scrollTop = logs.scrollHeight;
    };

    function run() {
      emptyMsg();
      const code = {};
      for (const l of ['html', 'css', 'js', 'sql', 'jsx']) code[l] = editors[l] ? editors[l].value : (current[l] || '');
      // Replace the iframe so old timers/listeners from the last run are discarded
      const fresh = iframe.cloneNode();
      playgrounds.delete(iframeRef.el.contentWindow);
      iframeRef.el.replaceWith(fresh);
      iframeRef.el = fresh;
      playgrounds.set(fresh.contentWindow, log);
      fresh.srcdoc = sqlMode ? buildSqlDoc(code.sql) : reactMode ? buildReactDoc(code) : buildDoc(code);
    }
    const iframeRef = { el: iframe };

    let debounce;
    const persist = () => {
      const code = {};
      langs.forEach((l) => (code[l] = editors[l].value));
      const changed = langs.some((l) => code[l] !== (original[l] || ''));
      if (changed) S.code[storeKey] = code; else delete S.code[storeKey];
      savedLabel.textContent = changed ? 'your edits · saved' : '';
      save();
    };

    Object.values(editors).forEach((ed) => {
      ed.addEventListener('input', () => { persist(); clearTimeout(debounce); debounce = setTimeout(run, 700); });
      ed.addEventListener('keydown', (e) => {
        if (e.key === 'Tab' && !e.shiftKey) {
          e.preventDefault();
          const { selectionStart: s, selectionEnd: en, value } = ed;
          ed.value = value.slice(0, s) + '  ' + value.slice(en);
          ed.selectionStart = ed.selectionEnd = s + 2;
          ed.dispatchEvent(new Event('input'));
        } else if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
          e.preventDefault();
          clearTimeout(debounce);
          run();
        } else if (e.key === 'Enter') {
          // keep indentation of the current line
          const { selectionStart: s, value } = ed;
          const lineStart = value.lastIndexOf('\n', s - 1) + 1;
          const indent = value.slice(lineStart).match(/^\s*/)[0].replace(/\n.*/s, '');
          const extra = /[{([>]\s*$/.test(value.slice(lineStart, s)) && !/<\/\w+>\s*$/.test(value.slice(lineStart, s)) ? '  ' : '';
          if (indent || extra) {
            e.preventDefault();
            ed.setRangeText('\n' + indent + extra, s, ed.selectionEnd, 'end');
            ed.dispatchEvent(new Event('input'));
          }
        }
      });
    });

    $$('.pg-tab[data-lang]', root).forEach((tab) => tab.addEventListener('click', () => {
      $$('.pg-tab', root).forEach((x) => x.classList.toggle('active', x === tab));
      Object.entries(editors).forEach(([l, ed]) => (ed.hidden = l !== tab.dataset.lang));
      editors[tab.dataset.lang].focus();
    }));
    $('.run-btn', root).addEventListener('click', run);
    $('.clear-btn', root).addEventListener('click', emptyMsg);
    $('.reset-btn', root).addEventListener('click', () => {
      langs.forEach((l) => (editors[l].value = original[l] || ''));
      persist();
      run();
    });
    $('.open-btn', root)?.addEventListener('click', () => {
      const code = { html: '', css: '', js: '' };
      langs.forEach((l) => (code[l] = editors[l].value));
      S.code.sandbox = code;
      save(true);
      location.hash = u('/playground');
    });

    // run once it's in the DOM
    requestAnimationFrame(run);
    return root;
  }

  const WEB_SANDBOX = {
    html: '<h1>Hello, world! 👋</h1>\n<p>Edit the HTML, CSS and JS tabs. The preview updates as you type.</p>\n<button id="btn">Click me</button>',
    css: 'body {\n  font-family: system-ui, sans-serif;\n  padding: 24px;\n}\n\nh1 {\n  color: rebeccapurple;\n}',
    js: "const btn = document.querySelector('#btn');\nlet clicks = 0;\n\nbtn.addEventListener('click', () => {\n  clicks++;\n  console.log('Clicked', clicks, 'times');\n});",
  };
  // The sandbox matches the program: Python for AI, HTML/CSS/JS for web.
  function renderSandbox() {
    const python = C.sandbox === 'python';
    app.innerHTML = `
      <div class="sandbox-page">
        <div class="sandbox-head">
          <div><h1>${t('Playground')}</h1><p>${python
            ? t('A Python scratchpad that runs in your browser. NumPy, pandas, matplotlib and scikit-learn load automatically when you import them. Your code is saved in this browser.')
            : 'A scratchpad for experiments. Your code is saved in this browser. Press Ctrl/⌘ + Enter to run.'}</p></div>
          <button class="btn btn-sm btn-danger" id="sandbox-clear" type="button">${t('Start blank')}</button>
        </div>
        <div id="sandbox"></div>
      </div>`;
    const pg = python
      ? createPyPlayground({ title: t('Sandbox'), code: PY_SANDBOX, storeKey: 'sandbox' })
      : createWebPlayground({ title: 'Sandbox', files: WEB_SANDBOX, storeKey: 'sandbox', alwaysAll: true });
    $('#sandbox').appendChild(pg);
    $('#sandbox-clear').addEventListener('click', () => {
      S.code.sandbox = python ? '' : { html: '', css: '', js: '' };
      save(true);
      renderSandbox();
    });
  }

  // ---------- PROJECTS ----------
  function renderProjects() {
    app.innerHTML = `
      <div class="container">
        <div class="page-head">
          <h1 class="page-title">${t('Projects')}</h1>
          <p class="page-sub">${t('Projects are where the learning sticks. Build each one on your own machine, push it to GitHub, and by the end you\'ll have a portfolio of models, analyses and AI apps. Try to finish the requirements before you look at the hints.')}</p>
        </div>
        <div class="project-grid">
          ${projectIds.map((id, i) => {
            const it = items[id];
            const m = C.modules[it.module];
            const steps = S.tasks[id] ? Object.values(S.tasks[id]).filter(Boolean).length : 0;
            return `<a class="project-card" href="${itemUrl(id)}">
              <div class="row"><span>${m.icon} ${esc(m.title)}</span><span style="margin-left:auto" class="badge ${esc((it.difficulty || '').toLowerCase())}">${esc(t(it.difficulty || ''))}</span></div>
              <h3>${i + 1}. ${esc(it.title)}</h3>
              <p>${esc(it.summary)}</p>
              <div class="row"><span>⏱ ${esc(it.time || '')}</span>
                <span class="status ${isDone(id) ? 'done' : ''}" style="margin-left:auto">${isDone(id) ? t('✓ Completed') : steps ? t('{t}/{n} steps', { t: steps, n: it.tasks }) : t('Not started')}</span></div>
            </a>`;
          }).join('')}
        </div>
      </div>`;
  }

  // ---------- PROGRESS ----------
  function renderProgress() {
    const o = overall();
    const lessonsDone = lessonIds.filter(isDone).length;
    const projDone = projectIds.filter(isDone).length;
    const answers = Object.values(S.quiz).flatMap((q) => Object.values(q));
    const acc = answers.length ? Math.round((answers.filter(Boolean).length / answers.length) * 100) : null;
    const minsDone = lessonIds.filter(isDone).reduce((s, id) => s + (items[id].minutes || 0), 0);
    const r = 70, circ = 2 * Math.PI * r;

    app.innerHTML = `
      <div class="container" style="padding-bottom:60px">
        <div class="page-head"><h1 class="page-title">${t('My progress')}</h1></div>
        <div class="progress-top">
          <div class="card">
            <div class="ring">
              <svg width="170" height="170" viewBox="0 0 170 170">
                <circle cx="85" cy="85" r="${r}" fill="none" stroke="var(--bg-soft)" stroke-width="14"/>
                <circle cx="85" cy="85" r="${r}" fill="none" stroke="var(--primary)" stroke-width="14" stroke-linecap="round"
                  stroke-dasharray="${circ}" stroke-dashoffset="${circ * (1 - o.pct / 100)}"/>
              </svg>
              <div class="val"><div><strong>${o.pct}%</strong><span>${t('of the path')}</span></div></div>
            </div>
          </div>
          <div class="stat-grid">
            <div class="stat"><strong>${lessonsDone}/${lessonIds.length}</strong><span>${t('lessons completed')}</span></div>
            <div class="stat"><strong>${projDone}/${projectIds.length}</strong><span>${t('projects built')}</span></div>
            <div class="stat"><strong>${acc === null ? '—' : acc + '%'}</strong><span>${t('quiz answers right on the first try')}</span></div>
            <div class="stat"><strong>${t('{h}h', { h: (minsDone / 60).toFixed(1) })}</strong><span>${t('of lessons finished')}</span></div>
          </div>
        </div>

        <div class="card progress-modules" style="margin-bottom:20px">
          <h3>${t('By module')}</h3>
          ${Object.values(C.modules).map((m) => {
            const p = moduleProgress(m.slug);
            return `<div class="row"><span style="text-align:start;font-size:20px">${m.icon}</span><a href="#/${prog}/module/${m.slug}">${esc(m.title)}</a>${bar(p.pct)}<span>${p.done}/${p.total}</span></div>`;
          }).join('')}
        </div>

        <div class="card">
          <h3>${t('Your data')}</h3>
          <p style="color:var(--text-soft);margin-top:0;font-size:15px">${user
            ? `Signed in as <strong>${esc(user.email)}</strong>. Progress, notes and playground code sync to your account automatically, so they follow you to any device.`
            : sb
              ? 'Progress, notes and playground code live in this browser only. <a href="#" id="data-signin">Sign in</a> to keep them in your account and use them on any device, or export a backup.'
              : 'Progress, notes and playground code live in this browser only. Export a backup to move to another computer.'}</p>
          <div class="data-actions">
            <button class="btn btn-sm" id="export-btn" type="button">${t('⬇ Export backup')}</button>
            <label class="btn btn-sm" style="cursor:pointer">${t('⬆ Import backup')}<input type="file" id="import-file" accept="application/json" hidden></label>
            <button class="btn btn-sm btn-danger" id="reset-btn" type="button">${t('Reset all progress')}</button>
          </div>
        </div>
      </div>`;

    $('#data-signin')?.addEventListener('click', (e) => { e.preventDefault(); openAuth('signin'); });
    $('#export-btn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `pathways-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
    $('#import-file').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const data = JSON.parse(await file.text());
        if (!data || typeof data !== 'object') throw new Error('bad file');
        if (data.p) state = { ...defaults(), ...data, p: { ...defaults().p, ...data.p } };   // a Pathways backup
        else if (data.done) { const { theme, ...rest } = data; state.p[prog] = { ...progDefaults(), ...rest }; }   // a standalone-site backup
        else throw new Error('bad file');
        for (const id of PROGRAMS) state.p[id] = { ...progDefaults(), ...state.p[id] };
        state.owner = user ? user.id : null;     // the backup now belongs to whoever imported it
        S = state.p[prog];
        save(true);
        toast('Backup imported ✓');
        renderProgress();
      } catch { toast('That file doesn\'t look like a progress backup'); }
    });
    $('#reset-btn').addEventListener('click', () => {
      if (!confirm(`Reset all ${C.name} progress, notes and saved code? Your other programs are kept. This cannot be undone.`)) return;
      state.p[prog] = progDefaults();
      S = state.p[prog];
      save(true);
      toast('Progress reset');
      renderProgress();
    });
  }

  function renderGate() {
    app.innerHTML = `<section class="auth-gate">
      <div class="auth-gate-intro">
        <h1>Learn web development, AI engineering, algorithms, web security or agentic AI</h1>
        <p>Five free, self-paced programs: WebDev Path, Gradient, Big O, Hardened and Agentic. Sign in or create a free account to start, and your progress, notes and code follow you to any device.</p>
      </div>
      <div class="auth-card" id="auth-card"></div>
    </section>`;
    openAuth(authMode === 'signup' || authMode === 'reset' ? authMode : 'signin');
  }

  function renderNotFound() {
    app.innerHTML = `<div class="container empty-state"><h1>${t('Page not found')}</h1><p>${t('That lesson doesn\'t exist (maybe it moved).')}</p><a class="btn btn-primary" href="${prog ? u('/roadmap') : '#/'}">${prog ? t('Back to the curriculum') : 'Choose a program'}</a></div>`;
  }

  // ---------- SEARCH ----------
  const searchInput = $('#search');
  const results = $('#search-results');
  let sel = -1;
  function closeSearch() { results.hidden = true; sel = -1; }
  function snippet(text, q) {
    const i = text.indexOf(q);
    if (i < 0) return '';
    const s = Math.max(0, i - 40);
    return (s > 0 ? '…' : '') + text.slice(s, i + q.length + 60) + '…';
  }
  searchInput.addEventListener('input', () => {
    const q = searchInput.value.trim().toLowerCase();
    if (q.length < 2) return closeSearch();
    const terms = q.split(/\s+/);
    const dataOf = (pid) => (pid === prog ? C : ALL[pid]);      // the current program in the language it's shown in
    const scored = (prog ? [prog] : PROGRAMS).flatMap((pid) => dataOf(pid).order.map((id) => {
      const it = dataOf(pid).items[id];
      const title = it.title.toLowerCase();
      let score = 0;
      for (const term of terms) {
        if (title.includes(term)) score += 10;
        else if (it.text.includes(term)) score += 1 + Math.min(4, it.text.split(term).length - 1) * 0.5;
        else return { pid, id, score: 0 };
      }
      return { pid, id, score };
    })).filter((x) => x.score > 0).sort((a, b) => b.score - a.score).slice(0, 8);

    results.innerHTML = scored.length ? scored.map(({ pid, id }, i) => {
      const P = dataOf(pid);
      const it = P.items[id];
      const where = `${prog ? '' : `${esc(P.name)} · `}${P.modules[it.module].icon} ${esc(P.modules[it.module].title)}${it.type === 'project' ? t(' · Project') : ''}`;
      return `<a href="#/${pid}/learn/${id}" data-i="${i}"><small>${where}</small>${esc(it.title)}<span class="snip">${esc(snippet(it.text, terms[0]))}</span></a>`;
    }).join('') : `<div class="empty">${t('No lessons match “{q}”', { q: esc(q) })}</div>`;
    results.hidden = false;
    sel = -1;
  });
  searchInput.addEventListener('keydown', (e) => {
    const links = $$('a', results);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!links.length) return;
      sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length;
      links.forEach((l, i) => l.classList.toggle('sel', i === sel));
    } else if (e.key === 'Enter') {
      const target = links[sel] || links[0];
      if (target) { location.hash = target.getAttribute('href'); searchInput.value = ''; searchInput.blur(); closeSearch(); }
    } else if (e.key === 'Escape') { closeSearch(); searchInput.blur(); }
  });
  results.addEventListener('click', (e) => { if (e.target.closest('a')) { searchInput.value = ''; closeSearch(); } });
  document.addEventListener('click', (e) => { if (!e.target.closest('.search')) closeSearch(); });
  document.addEventListener('keydown', (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName);
    if (e.key === '/' && !typing && !document.body.classList.contains('gated')) { e.preventDefault(); searchInput.focus(); }
  });

  route();
})();
