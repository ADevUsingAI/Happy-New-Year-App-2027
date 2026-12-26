'use strict';

(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const STORAGE_KEY = 'mokofuku:data:v2';
  const LEGACY_BEST_KEY = 'mokofuku:best:v1';
  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');

  const GAMES = [
    { id: 'jump', title: '初日の出ジャンプ', subtitle: '障害物をひょいっと飛びこえよう。', category: 'action', categoryName: 'アクション', icon: '🐑', tag: 'ジャンプ', time: '約30秒', instruction: '「ジャンプ」を押して障害物をよけよう。ぶつかる前にタイミングよく跳んでね。', accent: '#bf9164', soft: '#f4eadc', seconds: 30 },
    { id: 'trim', title: 'モコモコ毛刈り', subtitle: 'ふわふわの毛をすっきり。', category: 'relax', categoryName: 'のんびり', icon: '✂️', tag: 'タップ', time: '約25秒', instruction: '羊の毛玉をタップして刈ろう。隠れた金色の鈴を見つけるとボーナス。', accent: '#82987b', soft: '#eaf0e6', seconds: 25 },
    { id: 'beat', title: 'お餅つきリズム', subtitle: 'ぽん、ぽん。拍子に合わせて。', category: 'rhythm', categoryName: 'リズム', icon: '🥁', tag: 'リズム', time: '約18秒', instruction: '輪がふくらむ拍子に合わせて「ぽん！」を押そう。タイミングが合うほど高得点。', accent: '#b78b57', soft: '#f4ecdf', seconds: 18 },
    { id: 'match', title: '羊のかぞえ歌', subtitle: 'おなじ絵柄をペアにしよう。', category: 'brain', categoryName: 'ひらめき', icon: '🃏', tag: '神経衰弱', time: '約1分', instruction: 'カードを2枚ずつめくって、同じ絵柄を6組そろえよう。少ない手数でクリアすると高得点。', accent: '#8a8fac', soft: '#ececf4', seconds: 65 },
    { id: 'find', title: '黄金の羊さがし', subtitle: 'みんなの中から金色の羊を。', category: 'brain', categoryName: 'ひらめき', icon: '🔎', tag: '観察', time: '約30秒', instruction: '12匹の中に1匹だけいる金色の羊を探してタップ。全8ラウンド。', accent: '#b99454', soft: '#f4eddd', seconds: 35 },
    { id: 'tap', title: 'もこもこ連打', subtitle: '羊をぽんぽんタップしよう。', category: 'action', categoryName: 'アクション', icon: '🐏', tag: '連打', time: '15秒', instruction: '大きな羊ボタンを15秒間タップ。リズムよく、気持ちよく。', accent: '#c18478', soft: '#f6e9e5', seconds: 15 },
    { id: 'reaction', title: 'ぴかっと反応', subtitle: '合図が出たら、すばやくタップ。', category: 'action', categoryName: 'アクション', icon: '⚡', tag: '反射神経', time: '5回勝負', instruction: '画面が緑に変わるまで待ってね。緑になる前に押すとフライング。全5回。', accent: '#8aa28a', soft: '#eaf0e9', seconds: 35 },
    { id: 'sequence', title: 'ひつじの音あて', subtitle: '光った順番をおぼえて再現。', category: 'brain', categoryName: 'ひらめき', icon: '🎨', tag: '記憶', time: '全7レベル', instruction: '光る色の順番を覚えて、同じ順にタップしよう。1つずつ長くなっていくよ。', accent: '#9c8cb0', soft: '#f0ebf5', seconds: 75 },
    { id: 'count', title: 'ひつじ何匹？', subtitle: 'もこもこの数をかぞえよう。', category: 'brain', categoryName: 'ひらめき', icon: '🔢', tag: '数あそび', time: '全8問', instruction: '画面にいる羊の数をかぞえて、正しい数字を選ぼう。全8問。', accent: '#7d9b9c', soft: '#e8f0ef', seconds: 50 },
    { id: 'order', title: 'ならべて すっきり', subtitle: '数字を小さい順にタップ。', category: 'brain', categoryName: 'ひらめき', icon: '🔢', tag: '順番', time: '全3ラウンド', instruction: 'ばらばらの数字を1から順番にタップ。3ラウンドで記録に挑戦。', accent: '#8999aa', soft: '#e9eef3', seconds: 55 },
    { id: 'dodge', title: 'ゆき玉よけ', subtitle: '左右に移動して雪玉をよけよう。', category: 'action', categoryName: 'アクション', icon: '❄️', tag: '回避', time: '約30秒', instruction: '左右ボタンで羊を移動。上から降ってくる雪玉に当たらないように。ハートが3つなくなると終了。', accent: '#86aabd', soft: '#e7f0f5', seconds: 30 },
    { id: 'balance', title: 'おもちを積もう', subtitle: '真ん中をねらって、そっと。', category: 'action', categoryName: 'アクション', icon: '🍡', tag: 'タイミング', time: '7回勝負', instruction: '動く目印が中央に来たら「積む」。ずれが小さいほど高く積めるよ。', accent: '#b98c66', soft: '#f5ebe1', seconds: 45 },
    { id: 'catch', title: '星くずキャッチ', subtitle: '光る星を見つけてタップ。', category: 'action', categoryName: 'アクション', icon: '🌟', tag: 'キャッチ', time: '約25秒', instruction: '9つの場所を移動する星を追いかけてタップ。星を16個集めよう。', accent: '#c39b59', soft: '#f6efdd', seconds: 25 },
    { id: 'color', title: 'いろいろ色あわせ', subtitle: 'お題と同じ色を選ぼう。', category: 'brain', categoryName: 'ひらめき', icon: '🎨', tag: '色あわせ', time: '全10問', instruction: '表示された色の名前と同じ色のカードを選択。全部で10問。', accent: '#b77f90', soft: '#f5e9ee', seconds: 45 },
    { id: 'pattern', title: '星座のかたち', subtitle: '光った場所を覚えよう。', category: 'brain', categoryName: 'ひらめき', icon: '✨', tag: '記憶', time: '全6問', instruction: '光ったマスの場所を覚えて、同じ場所をすべてタップ。問題が進むと数が増えるよ。', accent: '#9288b3', soft: '#efedf7', seconds: 60 },
    { id: 'maze', title: 'ひつじの小さな迷路', subtitle: '出口までの道を見つけよう。', category: 'brain', categoryName: 'ひらめき', icon: '🧭', tag: '迷路', time: '約1分', instruction: '矢印ボタンかキーボードで羊を動かして、緑の出口まで進もう。', accent: '#829b80', soft: '#eaf0e7', seconds: 60 },
    { id: 'gauge', title: 'ぴたり！ストップ', subtitle: '目印を真ん中で止められる？', category: 'action', categoryName: 'アクション', icon: '🎯', tag: 'タイミング', time: '5回勝負', instruction: '左右に動く目印がゴールドのゾーンに入ったら止めよう。全5回。', accent: '#b68c59', soft: '#f5edde', seconds: 45 },
    { id: 'kana', title: 'ことばの毛糸玉', subtitle: '文字を並べて言葉をつくろう。', category: 'brain', categoryName: 'ひらめき', icon: '🧶', tag: 'ことば', time: '全6問', instruction: 'ヒントに合う言葉になるよう、ばらばらの文字を順番に選ぼう。', accent: '#bd8f82', soft: '#f5e9e4', seconds: 60 },
    { id: 'shadow', title: 'かげの羊はどれ？', subtitle: 'シルエットと同じ形を探そう。', category: 'brain', categoryName: 'ひらめき', icon: '🌙', tag: '観察', time: '全10問', instruction: '上のシルエットと同じ形の絵を4つから選ぼう。', accent: '#8b93a8', soft: '#eceef3', seconds: 45 },
    { id: 'trace', title: '星をつなぐ一筆', subtitle: '光る順番に星をたどろう。', category: 'relax', categoryName: 'のんびり', icon: '⭐', tag: '集中', time: '全5問', instruction: '星に書かれた数字の順番どおりにタップ。5問クリアを目指そう。', accent: '#b89c65', soft: '#f3efdf', seconds: 65 }
  ];

  const FORTUNES = [
    { grade: '大吉', weight: 14, message: '小さな挑戦が、うれしい発見につながる日。気になっていたことをひとつ始めてみよう。', color: 'あたたかな朱色', item: '金の鈴', game: 'catch' },
    { grade: '中吉', weight: 31, message: 'いつもの景色に、いつもと違う楽しさが見つかりそう。ゆっくり周りを見てみて。', color: '若草色', item: 'ふわふわの手袋', game: 'trim' },
    { grade: '小吉', weight: 34, message: '急がず、ひと呼吸。自分のペースで進めると、いいリズムが生まれるよ。', color: '淡い山吹色', item: '小さな絵馬', game: 'beat' },
    { grade: '末吉', weight: 21, message: '今日は準備の日。ひとつずつ整えていけば、明日の自分が少し助かりそう。', color: 'やさしい生成り', item: '木のこま', game: 'maze' }
  ];

  const CATEGORY_LABELS = { all: 'すべて', action: 'アクション', brain: 'ひらめき', rhythm: 'リズム', relax: 'のんびり' };
  const ICON_COLORS = {
    jump: '#bf9164', trim: '#82987b', beat: '#b78b57', match: '#8a8fac', find: '#b99454', tap: '#c18478', reaction: '#8aa28a', sequence: '#9c8cb0', count: '#7d9b9c', order: '#8999aa', dodge: '#86aabd', balance: '#b98c66', catch: '#c39b59', color: '#b77f90', pattern: '#9288b3', maze: '#829b80', gauge: '#b68c59', kana: '#bd8f82', shadow: '#8b93a8', trace: '#b89c65'
  };
  const DEFAULT_DATA = {
    version: 2, sound: true, vibration: false, reducedMotion: false, theme: 'system',
    fortune: null, best: {}, plays: {}, favorites: [], points: 0, totalSeconds: 0
  };

  function parseJSON(raw) { try { return JSON.parse(raw); } catch (_) { return null; } }
  function sanitizeNumber(value, min = 0, max = 100000000) {
    const number = Number(value);
    return Number.isFinite(number) && number >= min && number <= max ? Math.floor(number) : 0;
  }
  function loadData() {
    let saved = null;
    try { saved = parseJSON(localStorage.getItem(STORAGE_KEY) || 'null'); } catch (_) { saved = null; }
    const data = { ...DEFAULT_DATA, ...(saved && typeof saved === 'object' ? saved : {}) };
    data.version = 2;
    data.sound = data.sound !== false;
    data.vibration = data.vibration === true;
    data.reducedMotion = data.reducedMotion === true;
    data.theme = ['system', 'light', 'dark'].includes(data.theme) ? data.theme : 'system';
    data.best = data.best && typeof data.best === 'object' ? data.best : {};
    data.plays = data.plays && typeof data.plays === 'object' ? data.plays : {};
    data.favorites = Array.isArray(data.favorites) ? data.favorites.filter(id => GAMES.some(game => game.id === id)) : [];
    data.points = sanitizeNumber(data.points);
    data.totalSeconds = sanitizeNumber(data.totalSeconds);
    for (const game of GAMES) {
      data.best[game.id] = sanitizeNumber(data.best[game.id]);
      data.plays[game.id] = sanitizeNumber(data.plays[game.id], 0, 1000000);
    }
    if (!saved) {
      try {
        const legacy = parseJSON(localStorage.getItem(LEGACY_BEST_KEY) || 'null');
        if (legacy && typeof legacy === 'object') {
          for (const id of ['jump', 'trim', 'beat', 'match', 'find']) data.best[id] = sanitizeNumber(legacy[id]);
        }
      } catch (_) { /* local storage may be blocked */ }
    }
    if (!validFortune(data.fortune)) data.fortune = null;
    return data;
  }
  function validFortune(value) {
    return !!value && typeof value === 'object' && /^\d{4}-\d{2}-\d{2}$/.test(value.date || '') &&
      FORTUNES.some(item => item.grade === value.grade) && typeof value.message === 'string' &&
      value.message.length < 200 && GAMES.some(game => game.id === value.game);
  }
  let data = loadData();
  let memoryFallback = null;
  function saveData() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (error) {
      memoryFallback = data;
      console.warn('Local save unavailable:', error);
      return false;
    }
  }
  function todayKey(date = new Date()) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }
  function randomInt(max) { return Math.floor(Math.random() * max); }
  function shuffle(list) {
    const result = list.slice();
    for (let i = result.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  }
  function formatNumber(number) { return sanitizeNumber(number).toLocaleString('ja-JP'); }

  let audioContext = null;
  let masterGain = null;
  let soundBusy = 0;
  function ensureAudio() {
    if (!data.sound) return null;
    if (!audioContext) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return null;
      try {
        audioContext = new AudioCtor();
        masterGain = audioContext.createGain();
        masterGain.gain.value = .17;
        const compressor = audioContext.createDynamicsCompressor();
        compressor.threshold.value = -24;
        compressor.knee.value = 16;
        compressor.ratio.value = 4;
        masterGain.connect(compressor);
        compressor.connect(audioContext.destination);
      } catch (error) {
        console.warn('Audio unavailable:', error);
        audioContext = null;
        masterGain = null;
      }
    }
    if (audioContext && audioContext.state === 'suspended') audioContext.resume().catch(() => {});
    return audioContext;
  }
  function note(frequency, duration = .13, type = 'sine', volume = .12, slide = null, delay = 0) {
    if (!data.sound) return;
    const context = ensureAudio();
    if (!context || !masterGain) return;
    try {
      const start = context.currentTime + delay;
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(Math.max(35, frequency), start);
      if (slide) oscillator.frequency.exponentialRampToValueAtTime(Math.max(35, slide), start + duration);
      envelope.gain.setValueAtTime(.0001, start);
      envelope.gain.exponentialRampToValueAtTime(Math.max(.001, volume), start + .012);
      envelope.gain.exponentialRampToValueAtTime(.0001, start + duration);
      oscillator.connect(envelope);
      envelope.connect(masterGain);
      oscillator.start(start);
      oscillator.stop(start + duration + .025);
      soundBusy = Math.min(32, soundBusy + 1);
      oscillator.onended = () => { soundBusy = Math.max(0, soundBusy - 1); };
    } catch (_) { /* Audio is an optional enhancement. */ }
  }
  function playSound(name = 'tap') {
    if (!data.sound) return;
    switch (name) {
      case 'tap': note(680, .075, 'sine', .07); break;
      case 'soft': note(510, .1, 'triangle', .055); break;
      case 'success': note(659.25, .17, 'sine', .095); note(783.99, .19, 'sine', .085, null, .075); break;
      case 'perfect': [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => note(f, .25, 'sine', .085, null, i * .055)); break;
      case 'error': note(210, .17, 'triangle', .08, 145); break;
      case 'bell': [587.33, 739.99, 880, 1174.66].forEach((f, i) => note(f, .42, 'sine', .075, null, i * .085)); break;
      case 'wood': note(790, .07, 'triangle', .065, 430); break;
      case 'drum': note(125, .12, 'sine', .12, 48); break;
      case 'snip': note(1350, .055, 'square', .035, 600); break;
      case 'sparkle': [987.77, 1174.66, 1396.91].forEach((f, i) => note(f, .2, 'sine', .07, null, i * .06)); break;
      case 'step': note(440, .055, 'sine', .045); break;
      default: note(580, .08, 'sine', .06);
    }
  }
  function vibrate(pattern = 12) {
    if (!data.vibration) return;
    try { navigator.vibrate?.(pattern); } catch (_) { /* Device feedback is optional. */ }
  }

  let toastTimer = 0;
  function toast(message) {
    const node = $('#toast');
    node.textContent = message;
    node.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => node.classList.remove('show'), 2200);
  }
  function applyTheme() {
    if (data.theme === 'system') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.dataset.theme = data.theme;
    document.documentElement.dataset.reduceMotion = data.reducedMotion ? 'true' : 'false';
    const dark = data.theme === 'dark' || (data.theme === 'system' && window.matchMedia?.('(prefers-color-scheme: dark)').matches);
    const themeMeta = $('meta[name="theme-color"]');
    if (themeMeta) themeMeta.content = dark ? '#151514' : '#f6f5f1';
  }

  let activeGame = null;
  let rafId = 0;
  let lastFrame = 0;
  let lastDynamicRender = 0;
  let activeView = 'home';
  let activeCategory = 'all';
  let durationFilter = 'all';
  let sortMode = 'recommended';
  let searchQuery = '';
  let lastGameId = 'jump';
  let lastFocusedElement = null;
  let midnightTimer = 0;
  let pauseOnRestore = false;

  function gameById(id) { return GAMES.find(game => game.id === id) || GAMES[0]; }
  function setView(name) {
    if (!['home', 'favorites', 'records', 'game'].includes(name)) name = 'home';
    if (name !== 'game' && activeGame) stopActiveGame(false);
    activeView = name;
    for (const view of ['home', 'favorites', 'records', 'game']) $(`#view-${view}`).hidden = view !== name;
    $$('.tab-button').forEach(button => {
      const active = button.dataset.nav === name;
      button.classList.toggle('active', active);
      if (active) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });
    $('.tabbar').hidden = name === 'game';
    if (name === 'home') renderHome();
    if (name === 'favorites') renderFavorites();
    if (name === 'records') renderRecords();
    window.scrollTo({ top: 0, behavior: data.reducedMotion ? 'auto' : 'smooth' });
  }
  function showModal(id) {
    const modal = $(`#modal-${id}`);
    if (!modal) return;
    lastFocusedElement = document.activeElement;
    modal.hidden = false;
    const focusTarget = $('button:not([disabled])', modal);
    focusTarget?.focus({ preventScroll: true });
  }
  function closeModal(id) {
    const modal = $(`#modal-${id}`);
    if (!modal) return;
    modal.hidden = true;
    if (lastFocusedElement && document.contains(lastFocusedElement)) lastFocusedElement.focus({ preventScroll: true });
  }

  function gameCardMarkup(game) {
    const favorite = data.favorites.includes(game.id);
    const best = data.best[game.id] || 0;
    const count = data.plays[game.id] || 0;
    return `<article class="game-card" style="--game-accent:${game.accent};--game-soft:${game.soft}">
      <div class="game-card-top"><span class="game-visual" aria-hidden="true">${game.icon}</span><button class="favorite-button${favorite ? ' active' : ''}" type="button" data-favorite="${game.id}" aria-label="${favorite ? 'お気に入りから削除' : 'お気に入りに追加'}: ${escapeHTML(game.title)}" aria-pressed="${favorite}">${favorite ? '♥' : '♡'}</button></div>
      <button class="game-card-copy" type="button" data-open-game="${game.id}" aria-label="${escapeHTML(game.title)}を遊ぶ"><strong class="game-card-title">${escapeHTML(game.title)}</strong><span class="game-card-description">${escapeHTML(game.subtitle)}</span></button>
      <div class="game-card-foot"><span class="game-tag">${escapeHTML(game.tag)} · ${escapeHTML(game.time)}</span><span class="game-best">${count ? `BEST <b>${formatNumber(best)}</b>` : 'はじめてみる'}</span></div><span class="card-chevron" aria-hidden="true">↗</span>
    </article>`;
  }
  function filterGames(source) {
    let list = source.slice();
    if (activeCategory !== 'all') list = list.filter(game => game.category === activeCategory);
    if (searchQuery) {
      const q = searchQuery.toLocaleLowerCase('ja-JP');
      list = list.filter(game => `${game.title} ${game.subtitle} ${game.tag} ${game.categoryName}`.toLocaleLowerCase('ja-JP').includes(q));
    }
    if (durationFilter === 'short') list = list.filter(game => game.seconds && game.seconds <= 60);
    if (durationFilter === 'long') list = list.filter(game => !game.seconds || game.seconds > 60);
    if (sortMode === 'played') list.sort((a, b) => (data.plays[b.id] || 0) - (data.plays[a.id] || 0));
    if (sortMode === 'best') list.sort((a, b) => (data.best[b.id] || 0) - (data.best[a.id] || 0));
    return list;
  }
  function renderHome() {
    $('#hero-game-count').textContent = String(GAMES.length);
    const list = filterGames(GAMES);
    $('#game-grid').innerHTML = list.map(gameCardMarkup).join('');
    $('#visible-game-count').textContent = String(list.length);
    $('#empty-state').hidden = list.length !== 0;
    $$('.category-chip').forEach(button => {
      const active = button.dataset.category === activeCategory;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    $$('.filter-option[data-duration]').forEach(button => button.classList.toggle('selected', button.dataset.duration === durationFilter));
    $$('.filter-option[data-sort]').forEach(button => button.classList.toggle('selected', button.dataset.sort === sortMode));
    renderFortune();
    renderTabBadges();
  }
  function renderFavorites() {
    const favorites = GAMES.filter(game => data.favorites.includes(game.id));
    $('#favorite-grid').innerHTML = favorites.map(gameCardMarkup).join('');
    $('#favorites-empty').hidden = favorites.length > 0;
    $('#favorite-grid').hidden = favorites.length === 0;
    renderTabBadges();
  }
  function renderTabBadges() {
    const count = data.favorites.length;
    $('#favorite-count').textContent = String(count);
    $('#favorite-count').hidden = count === 0;
  }
  function renderRecords() {
    const totalPlays = Object.values(data.plays).reduce((sum, value) => sum + sanitizeNumber(value), 0);
    const gamesPlayed = GAMES.filter(game => (data.plays[game.id] || 0) > 0).length;
    const topScore = Math.max(0, ...Object.values(data.best).map(value => sanitizeNumber(value)));
    $('#record-overview').innerHTML = `
      <div class="record-stat"><small>プレイ回数</small><strong>${formatNumber(totalPlays)}</strong><span>回</span></div>
      <div class="record-stat"><small>遊んだゲーム</small><strong>${gamesPlayed}</strong><span>/ 20 ゲーム</span></div>
      <div class="record-stat"><small>ベストスコア</small><strong>${formatNumber(topScore)}</strong><span>ポイント</span></div>`;
    const played = GAMES.filter(game => (data.plays[game.id] || 0) > 0).sort((a, b) => (data.best[b.id] || 0) - (data.best[a.id] || 0));
    $('#record-list').innerHTML = played.length ? played.map(game => `<div class="record-row" style="--game-soft:${game.soft}"><span class="record-row-icon">${game.icon}</span><span class="record-row-copy"><strong>${escapeHTML(game.title)}</strong><small>${data.plays[game.id]} 回プレイ</small></span><span class="record-row-score">${formatNumber(data.best[game.id])}<small>BEST</small></span></div>`).join('') : '<div class="empty-state"><span>✦</span><strong>これから記録が増えていくよ</strong><p>好きなゲームで、最初のベストをつくろう。</p></div>';
  }

  function weightedFortune() {
    const total = FORTUNES.reduce((sum, item) => sum + item.weight, 0);
    let roll = Math.random() * total;
    for (const item of FORTUNES) { roll -= item.weight; if (roll < 0) return item; }
    return FORTUNES[0];
  }
  function renderFortune() {
    const today = todayKey();
    $('#fortune-date').textContent = new Date().toLocaleDateString('ja-JP', { month: 'long', day: 'numeric', weekday: 'short' });
    if (!data.fortune || data.fortune.date !== today) {
      $('#fortune-content').classList.remove('is-result');
      $('#fortune-content').innerHTML = `<div class="fortune-seal" aria-hidden="true"><span>福</span></div><div class="fortune-copy"><h2 id="fortune-heading">今日の羊おみくじ</h2><p id="fortune-description">今日のあなたに、やさしい追い風を。</p><button class="text-action" id="draw-fortune" type="button">おみくじを引く <span aria-hidden="true">↗</span></button></div>`;
      $('#fortune-status').textContent = 'おみくじは1日1回。明日また引けます。';
      return;
    }
    const fortune = data.fortune;
    $('#fortune-content').classList.add('is-result');
    $('#fortune-content').innerHTML = `<div class="fortune-seal" aria-hidden="true"><span>福</span></div><div class="fortune-copy"><h2 id="fortune-heading">今日の運勢 <span class="fortune-grade">${escapeHTML(fortune.grade)}</span></h2><p class="fortune-message">${escapeHTML(fortune.message)}</p><div class="fortune-meta"><span class="fortune-pill">色：${escapeHTML(fortune.color)}</span><span class="fortune-pill">おまもり：${escapeHTML(fortune.item)}</span></div><button class="text-action" id="lucky-game" type="button">ラッキーゲーム：${escapeHTML(gameById(fortune.game).title)} <span aria-hidden="true">↗</span></button></div>`;
    $('#fortune-status').textContent = '今日の福は、もうあなたのもの。明日また引いてね。';
  }
  function drawFortune() {
    if (data.fortune && data.fortune.date === todayKey()) return;
    const selected = weightedFortune();
    data.fortune = { date: todayKey(), grade: selected.grade, message: selected.message, color: selected.color, item: selected.item, game: selected.game };
    const saved = saveData();
    playSound('bell');
    vibrate([12, 30, 12]);
    const card = $('#fortune-content');
    if (card && !data.reducedMotion) card.animate([{ opacity: 1, transform: 'translateY(0) scale(1)' }, { opacity: .5, transform: 'translateY(5px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
    renderFortune();
    toast(saved ? `${selected.grade}。今日の小さな福をどうぞ。` : `${selected.grade}。記録はこの画面に表示しています。`);
  }

  function updateSettingsUI() {
    $('#setting-sound').setAttribute('aria-checked', String(data.sound));
    $('#setting-vibration').setAttribute('aria-checked', String(data.vibration));
    $('#setting-motion').setAttribute('aria-checked', String(data.reducedMotion));
    $('#setting-theme').value = data.theme;
    $('#sound-icon').textContent = data.sound ? '♪' : '×';
    $('#sound-toggle').setAttribute('aria-label', data.sound ? 'サウンドをオフにする' : 'サウンドをオンにする');
    $('#sound-toggle').setAttribute('aria-pressed', String(data.sound));
    applyTheme();
  }

  function gameBaseState(id) {
    const game = gameById(id);
    const state = { id, game, score: 0, elapsed: 0, remaining: game.seconds || 60, paused: false, finished: false, startedAt: performance.now(), feedback: '', feedbackKind: '' };
    switch (id) {
      case 'jump': Object.assign(state, { obstacleX: 1.1, obstacleWait: 1.4, jumpTime: 0, lives: 3, distance: 0 }); break;
      case 'trim': Object.assign(state, { tufts: Array.from({ length: 64 }, () => false), hiddenBell: randomInt(64), trimmed: 0, bonus: false }); break;
      case 'beat': Object.assign(state, { beatInterval: .82, beatCount: 0, hitBeats: {}, combo: 0, maxCombo: 0, lastHit: -1, currentBeat: 0 }); break;
      case 'match': {
        const faces = shuffle(['🌸', '🎐', '🍊', '🧧', '🎍', '⭐'].flatMap(value => [value, value]));
        Object.assign(state, { cards: faces, revealed: [], matched: [], mismatchAt: 0, moves: 0 }); break;
      }
      case 'find': Object.assign(state, { round: 1, totalRounds: 8, target: randomInt(12), tiles: Array.from({ length: 12 }, () => '🐑') }); state.tiles[state.target] = '🐑'; break;
      case 'tap': Object.assign(state, { taps: 0 }); break;
      case 'reaction': Object.assign(state, { round: 1, totalRounds: 5, phase: 'waiting', signalAt: 1.2 + Math.random() * 2, roundStart: 0, reactionTimes: [], falseStarts: 0 }); break;
      case 'sequence': Object.assign(state, { level: 1, sequence: [randomInt(4), randomInt(4), randomInt(4)], phase: 'show', showIndex: 0, showUntil: .45, inputIndex: 0, activeCell: -1, nextShowAt: .95 }); break;
      case 'count': Object.assign(state, { round: 1, totalRounds: 8, sheepCount: 3 + randomInt(9), options: [] }); state.options = makeNumberOptions(state.sheepCount); break;
      case 'order': Object.assign(state, { round: 1, totalRounds: 3, expected: 1, numbers: shuffle([1, 2, 3, 4, 5, 6, 7, 8]), roundsScore: 0 }); break;
      case 'dodge': Object.assign(state, { lane: 1, obstacles: [], spawnAt: .7, lives: 3, avoided: 0 }); break;
      case 'balance': Object.assign(state, { stack: 0, drops: 0, marker: .5, blockWidth: 80, lastDrop: false }); break;
      case 'catch': Object.assign(state, { target: randomInt(9), caught: 0, switchAt: .9, grid: 9 }); break;
      case 'color': Object.assign(state, { round: 1, totalRounds: 10, colorIndex: randomInt(4), options: [] }); state.options = colorOptions(state.colorIndex); break;
      case 'pattern': Object.assign(state, { round: 1, totalRounds: 6, pattern: [], found: [], phase: 'show', patternIndex: 0, showAt: .6, activeCell: -1 }); state.pattern = shuffle([0,1,2,3,4,5,6,7,8]).slice(0, 3); break;
      case 'maze': Object.assign(state, { maze: [[1,1,1,1,1],[1,0,0,0,1],[1,0,1,0,1],[1,0,0,0,1],[1,1,1,1,1]], player: [1,1], exit: [3,3], moves: 0 }); break;
      case 'gauge': Object.assign(state, { round: 1, totalRounds: 5, marker: .1, lastResult: null, targetLow: .44, targetHigh: .56 }); break;
      case 'kana': Object.assign(state, { round: 1, totalRounds: 6, wordIndex: 0, chosen: [], tokens: [] }); prepareKana(state); break;
      case 'shadow': Object.assign(state, { round: 1, totalRounds: 10, target: 0, options: [] }); prepareShadow(state); break;
      case 'trace': Object.assign(state, { round: 1, totalRounds: 5, route: [], nextPoint: 1, selected: [] }); prepareTrace(state); break;
      default: break;
    }
    return state;
  }
  function makeNumberOptions(correct) { return shuffle([...new Set([correct, Math.max(1, correct - 2), correct + 1, correct + 3, Math.max(1, correct - 1)])]).slice(0, 4).sort(() => Math.random() - .5); }
  const COLORS = [
    { name: '朱色', hex: '#c86f60' }, { name: '若草色', hex: '#78946d' }, { name: '空色', hex: '#7daabd' }, { name: '山吹色', hex: '#d1a348' },
    { name: '藤色', hex: '#9685b5' }, { name: '桃色', hex: '#d78fa0' }, { name: '深緑', hex: '#527b68' }, { name: '紺色', hex: '#526a92' }
  ];
  function colorOptions(index) {
    const correct = COLORS[index];
    return shuffle([correct, ...shuffle(COLORS.filter(color => color.hex !== correct.hex)).slice(0, 3)]);
  }
  const KANA_WORDS = [
    { clue: '🐑', meaning: 'この動物の名前', word: 'ひつじ' }, { clue: '🍡', meaning: 'お正月にも食べる、もちもちのおやつ', word: 'おもち' },
    { clue: '🗻', meaning: '日本でいちばん高い山', word: 'ふじさん' }, { clue: '🎍', meaning: 'お正月に飾るもの', word: 'かどまつ' },
    { clue: '🌅', meaning: '元日の朝にのぼる太陽', word: 'はつひので' }, { clue: '🔔', meaning: '鳴らすと音がするもの', word: 'すず' }
  ];
  const SHADOWS = ['🐑', '🌸', '🍊', '🎐', '⭐', '🍡', '🎍', '🧧', '🪁', '☃️'];
  function prepareKana(state) {
    const item = KANA_WORDS[(state.round - 1) % KANA_WORDS.length];
    state.kanaItem = item;
    state.tokens = shuffle(Array.from(item.word));
    state.chosen = [];
  }
  function prepareShadow(state) {
    state.target = randomInt(SHADOWS.length);
    state.options = shuffle([SHADOWS[state.target], ...shuffle(SHADOWS.filter((_, i) => i !== state.target)).slice(0, 3)]);
  }
  function prepareTrace(state) {
    const routes = [[0,1,4,7,8], [2,1,4,3,6], [6,3,4,1,2], [0,3,4,5,8], [8,7,4,1,0]];
    state.route = routes[(state.round - 1) % routes.length];
    state.nextPoint = 1;
    state.selected = [];
  }

  function startGame(id) {
    const game = GAMES.find(item => item.id === id);
    if (!game) return;
    if (activeGame) stopActiveGame(false);
    data.sound && ensureAudio();
    lastGameId = id;
    activeGame = gameBaseState(id);
    activeView = 'game';
    for (const view of ['home', 'favorites', 'records', 'game']) $(`#view-${view}`).hidden = view !== 'game';
    $('.tabbar').hidden = true;
    $('#game-title').textContent = game.title;
    $('#game-instruction').querySelector('p').textContent = game.instruction;
    $('#hud-best').textContent = data.best[id] ? formatNumber(data.best[id]) : '—';
    $('#hud-score').textContent = '0';
    $('#hud-time').textContent = String(game.seconds || '∞');
    $('#hud-progress-label').textContent = game.seconds ? 'のこり時間' : 'チャレンジ';
    $('#hud-progress-bar').style.width = '100%';
    $('#game-footnote').textContent = game.time + ' · 自分のペースで楽しもう。';
    $('#game-board').style.setProperty('--board-accent', game.accent);
    $('#game-board').style.setProperty('--board-soft', game.soft);
    renderGameBoard();
    playSound('soft');
    if (id === 'reaction') toast('合図を待ってね。');
    lastFrame = performance.now();
    lastDynamicRender = lastFrame;
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(gameFrame);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
  function stopActiveGame(showHome = true) {
    cancelAnimationFrame(rafId);
    rafId = 0;
    if (activeGame) activeGame.finished = true;
    activeGame = null;
    if (showHome) setView('home');
  }
  function updateHud() {
    if (!activeGame) return;
    $('#hud-score').textContent = formatNumber(activeGame.score);
    const total = activeGame.game.seconds || 1;
    const left = activeGame.remaining;
    $('#hud-time').textContent = Number.isFinite(left) ? String(Math.max(0, Math.ceil(left))) : '—';
    $('#hud-progress-bar').style.width = `${Math.max(0, Math.min(100, (left / total) * 100))}%`;
  }
  function gameFrame(now) {
    if (!activeGame || activeGame.finished || activeGame.paused || activeView !== 'game') return;
    const dt = Math.min(.05, Math.max(0, (now - lastFrame) / 1000));
    lastFrame = now;
    try {
      tickGame(dt);
      if (!activeGame || activeGame.finished) return;
      if (now - lastDynamicRender > 70) {
        renderDynamicGame();
        lastDynamicRender = now;
      }
      updateHud();
      if (activeGame && !activeGame.finished && !activeGame.paused) rafId = requestAnimationFrame(gameFrame);
    } catch (error) {
      console.error('Game update failed:', error);
      finishGame(0, 'ゲームを安全に終了しました。もう一度試してね。');
    }
  }
  function tickGame(dt) {
    const s = activeGame;
    if (!s) return;
    s.elapsed += dt;
    if (s.game.seconds) s.remaining = Math.max(0, s.game.seconds - s.elapsed);
    switch (s.id) {
      case 'jump':
        s.distance += dt * 1.6;
        s.jumpTime = Math.max(0, s.jumpTime - dt);
        s.obstacleX -= dt * .57;
        s.obstacleWait -= dt;
        if (s.obstacleX < -.1) {
          s.obstacleX = 1.15;
          s.obstacleWait = .9 + Math.random() * .7;
        }
        if (s.obstacleX < .22 && s.obstacleX > .1 && s.jumpTime <= 0) {
          s.lives--;
          s.obstacleX = -.11;
          playSound('error'); vibrate(45);
          s.feedback = s.lives ? `あと${s.lives}回ぶつかると終了。` : '今日はここまで。';
          s.feedbackKind = 'bad';
          if (s.lives <= 0) finishGame(s.score, '雪玉にぶつかっちゃった。次はもっと高く跳ぼう。');
        }
        if (s.elapsed >= s.game.seconds) finishGame(s.score + Math.floor(s.distance * 4), '最後まで走りきったね！');
        break;
      case 'beat': {
        const beat = Math.floor(s.elapsed / s.beatInterval);
        s.beatCount = Math.max(s.beatCount, beat);
        if (s.elapsed >= s.game.seconds) finishGame(s.score + s.maxCombo * 8, `最大コンボ ${s.maxCombo}。いいリズムだったよ。`);
        break;
      }
      case 'match':
        if (s.mismatchAt && s.elapsed >= s.mismatchAt) { s.revealed = []; s.mismatchAt = 0; renderGameBoard(); }
        if (s.remaining <= 0) finishGame(s.score, `${s.matched.length / 2}組そろえたよ。手数は${s.moves}回。`);
        break;
      case 'reaction':
        if (s.remaining <= 0) finishGame(s.score, '合図を待ちながら、集中力をためたね。');
        if (!activeGame) break;
        if (s.phase === 'waiting' && s.elapsed - s.roundStart >= s.signalAt) {
          s.phase = 'ready'; s.signalAt = s.elapsed; renderGameBoard(); playSound('bell');
        }
        if (s.round > s.totalRounds) finishGame(s.score, `平均反応時間 ${Math.round(s.reactionTimes.reduce((a,b)=>a+b,0) / Math.max(1,s.reactionTimes.length))}ms。集中できたね。`);
        break;
      case 'sequence':
        if (s.phase === 'show' && s.elapsed >= s.nextShowAt) {
          if (s.activeCell >= 0) {
            s.activeCell = -1;
            s.showIndex++;
            if (s.showIndex >= s.sequence.length) { s.phase = 'input'; s.inputIndex = 0; s.feedback = '同じ順番でタップしてね。'; s.feedbackKind = ''; }
            else s.nextShowAt = s.elapsed + .25;
          } else {
            s.activeCell = s.sequence[s.showIndex];
            s.nextShowAt = s.elapsed + .42;
          }
          renderGameBoard();
        }
        if (s.elapsed >= 75) finishGame(s.score, '覚えた色の順番、よくがんばったね。');
        break;
      case 'pattern':
        if (s.phase === 'show' && s.elapsed >= s.showAt) {
          if (s.activeCell >= 0) {
            s.activeCell = -1;
            s.patternIndex++;
            if (s.patternIndex >= s.pattern.length) {
              s.phase = 'input';
              s.feedback = '光った場所を全部タップしてね。';
              s.feedbackKind = '';
            } else s.showAt = s.elapsed + .2;
          } else {
            s.activeCell = s.pattern[s.patternIndex];
            s.showAt = s.elapsed + .38;
          }
          renderGameBoard();
        }
        if (s.remaining <= 0) finishGame(s.score, '星座の記憶に挑戦したね。');
        break;
      case 'dodge':
        if (s.elapsed >= s.spawnAt) {
          s.obstacles.push({ lane: randomInt(3), y: -.08, id: Math.random().toString(36).slice(2) });
          s.spawnAt = s.elapsed + Math.max(.48, .92 - s.elapsed * .008);
        }
        for (const obstacle of s.obstacles) obstacle.y += dt * (.47 + s.elapsed * .006);
        s.obstacles = s.obstacles.filter(obstacle => {
          if (obstacle.y > .86) {
            if (obstacle.lane === s.lane) {
              s.lives--;
              playSound('error'); vibrate(40);
              if (s.lives <= 0) finishGame(s.score, '雪玉に当たっちゃった。次はもっとよけられるよ。');
            } else { s.avoided++; s.score += 20; }
            return false;
          }
          return obstacle.y < 1.02;
        });
        if (s.elapsed >= s.game.seconds) finishGame(s.score + s.lives * 60, `${s.avoided}個の雪玉をよけたよ。`);
        break;
      case 'balance':
        s.marker = .5 + Math.sin(s.elapsed * 2.8) * .39;
        if (s.remaining <= 0) finishGame(s.score, `${s.stack}段まで積めたよ。`);
        break;
      case 'catch':
        if (s.elapsed >= s.switchAt) {
          s.target = randomInt(9);
          s.switchAt = s.elapsed + .92;
          renderGameBoard();
        }
        if (s.caught >= 16) finishGame(s.score, '星くずを16個キャッチ！夜空がきれいになったよ。');
        break;
      case 'gauge':
        s.marker = .5 + Math.sin(s.elapsed * 3.25) * .44;
        if (s.remaining <= 0) finishGame(s.score, '動く目印に集中できたね。');
        break;
      case 'trim':
      case 'tap':
      case 'find':
      case 'count':
      case 'order':
      case 'color':
      case 'pattern':
      case 'maze':
      case 'kana':
      case 'shadow':
      case 'trace':
        if (s.game.seconds && s.remaining <= 0) finishGame(s.score, '時間いっぱいまで、よく遊んだね。');
        break;
      default: break;
    }
  }
  function feedback(message, kind = '') {
    if (!activeGame) return;
    activeGame.feedback = message;
    activeGame.feedbackKind = kind;
    const node = $('#game-feedback');
    if (node) { node.textContent = message; node.className = `game-feedback ${kind}`; }
  }
  function feedbackHTML(s = activeGame) {
    return `<div class="game-feedback${s.feedbackKind ? ` ${s.feedbackKind}` : ''}" id="game-feedback">${escapeHTML(s.feedback || '')}</div>`;
  }
  function renderGameBoard() {
    const s = activeGame;
    if (!s) return;
    const board = $('#game-board');
    board.dataset.game = s.id;
    board.innerHTML = gameMarkup(s);
    renderDynamicGame();
    updateHud();
  }
  function gameMarkup(s) {
    switch (s.id) {
      case 'jump': return `<p class="game-prompt">のこりのハート <b>${'♥'.repeat(s.lives)}${'♡'.repeat(3-s.lives)}</b></p><div class="runner-scene" id="runner-scene"><span class="runner-sun"></span><span class="runner-score-label">ひつじ、走って！</span><div class="runner-ground"></div><span class="runner-player" id="runner-player">🐑</span><span class="runner-obstacle" id="runner-obstacle">❄️</span></div><p class="game-large-prompt">タイミングよくジャンプ！</p><button class="game-primary-action" data-action="jump" type="button">ジャンプ　↑</button>${feedbackHTML(s)}`;
      case 'trim': return `<div class="game-counter"><strong>${s.trimmed}</strong><span>/ 64 もこもこ</span></div><div class="tuft-grid">${s.tufts.map((cut, i) => `<button class="tuft${cut ? ' cut' : ''}" data-action="cut" data-index="${i}" type="button" aria-label="毛玉 ${i+1}${cut ? ' 刈り取り済み' : ' を刈る'}">${cut ? '' : '☁'}</button>`).join('')}</div><p class="tuft-hint">毛玉をタップして、ふわふわを整えよう。</p>${feedbackHTML(s)}`;
      case 'beat': return `<p class="game-prompt">リズムに合わせて、ぽん！</p><div class="rhythm-orbit"><span class="rhythm-ring" id="rhythm-ring"></span><span class="rhythm-core">🥁</span></div><p class="game-large-prompt">${s.feedback || 'いい拍子を待ってね'}</p><button class="game-primary-action" data-action="beat" type="button">ぽん！</button>${feedbackHTML(s)}`;
      case 'match': return `<div class="game-counter"><strong>${s.matched.length / 2}</strong><span>/ 6 ペア　·　${s.moves} 手</span></div><div class="game-grid-sixteen match-grid">${s.cards.map((face, i) => { const shown = s.revealed.includes(i) || s.matched.includes(i); return `<button class="memory-tile${shown ? ' revealed' : ''}${s.matched.includes(i) ? ' matched' : ''}" data-action="flip" data-index="${i}" type="button" aria-label="カード ${i+1}" ${s.matched.includes(i) ? 'disabled' : ''}>${shown ? face : '福'}</button>`; }).join('')}</div>${feedbackHTML(s)}`;
      case 'find': return `<div class="game-counter"><strong>${s.round}</strong><span>/ ${s.totalRounds} ラウンド</span></div><p class="game-large-prompt">金色の羊はどこ？</p><div class="game-sheep-field">${s.tiles.map((_, i) => `<button class="sheep-tile${i === s.target ? ' target' : ''}" data-action="find" data-index="${i}" type="button" aria-label="羊 ${i+1}"><span class="sheep-face${i === s.target ? ' golden-sheep' : ''}">🐑</span></button>`).join('')}</div>${feedbackHTML(s)}`;
      case 'tap': return `<p class="game-prompt">15秒で何回タップできるかな？</p><div class="game-counter"><strong>${s.taps}</strong><span> TAP</span></div><button class="game-primary-action tap-sheep-button" data-action="tap" type="button" aria-label="羊をタップ">🐑<span> ぽん！</span></button>${feedbackHTML(s)}`;
      case 'reaction': return `<div class="game-counter"><strong>${s.round}</strong><span>/ ${s.totalRounds} 回目</span></div><div class="reaction-light ${s.phase === 'ready' ? 'ready' : ''}" id="reaction-light"><span>${s.phase === 'ready' ? 'いまだ！' : 'まだだよ…'}</span></div><p class="game-large-prompt">${s.phase === 'ready' ? '今すぐタップ！' : '合図が変わるまで待ってね。'}</p><button class="game-primary-action" data-action="react" type="button">${s.phase === 'ready' ? 'タップ！' : '待つ…'}</button>${feedbackHTML(s)}`;
      case 'sequence': return `<div class="game-counter"><strong>LEVEL ${s.level}</strong><span>色の順番を覚えよう</span></div><div class="game-choice-grid sequence-grid">${['#d98978','#85a28b','#8b9fbd','#d2ad64'].map((color,i) => `<button class="sequence-pad${s.activeCell === i ? ' active' : ''}" style="--pad:${color}" data-action="sequence" data-index="${i}" type="button" aria-label="色 ${i+1}" ${s.phase !== 'input' ? 'disabled' : ''}></button>`).join('')}</div><p class="game-large-prompt">${s.phase === 'show' ? '光った順番を見てね' : '同じ順番でタップ！'}</p>${feedbackHTML(s)}`;
      case 'count': return `<div class="game-counter"><strong>${s.round}</strong><span>/ ${s.totalRounds} 問</span></div><p class="game-large-prompt">羊は何匹いるかな？</p><div class="count-sheep">${'🐑'.repeat(s.sheepCount)}</div><div class="game-choice-grid">${s.options.map(number => `<button class="game-choice" data-action="count" data-value="${number}" type="button">${number} 匹</button>`).join('')}</div>${feedbackHTML(s)}`;
      case 'order': return `<div class="game-counter"><strong>${s.round}</strong><span>/ ${s.totalRounds} ラウンド　·　次は ${s.expected}</span></div><p class="game-large-prompt">1から順番にタップ</p><div class="game-choice-grid">${s.numbers.map(number => `<button class="game-choice number-choice" data-action="order" data-value="${number}" type="button" ${number < s.expected ? 'disabled' : ''}>${number < s.expected ? '✓' : number}</button>`).join('')}</div>${feedbackHTML(s)}`;
      case 'dodge': return `<div class="game-counter"><strong>${'♥'.repeat(s.lives)}${'♡'.repeat(3-s.lives)}</strong><span>のこり ${Math.ceil(s.remaining)} 秒</span></div><div class="lane-board" id="lane-board">${[0,1,2].map(lane => `<div class="lane" data-lane="${lane}">${s.lane === lane ? '<span class="lane-player">🐑</span>' : ''}</div>`).join('')}<div id="lane-obstacles"></div></div><div class="lane-control"><button class="small-action" data-action="lane-left" type="button">← 左へ</button><button class="small-action" data-action="lane-right" type="button">右へ →</button></div>${feedbackHTML(s)}`;
      case 'balance': return `<div class="game-counter"><strong>${s.stack}</strong><span>/ 7段　·　${s.drops}/7</span></div><p class="game-large-prompt">真ん中で、そっと積もう。</p><div class="stack-tower" id="stack-tower">${Array.from({length:s.stack}, () => '<span class="stack-layer" style="--layer-width:76%"></span>').join('')}</div><div class="moving-meter"><span class="moving-marker" id="balance-marker"></span></div><button class="game-primary-action" data-action="stack" type="button">おもちを積む</button>${feedbackHTML(s)}`;
      case 'catch': return `<div class="game-counter"><strong>${s.caught}</strong><span>/ 16 個の星</span></div><p class="game-large-prompt">光る星をキャッチ！</p><div class="game-grid-nine">${Array.from({length:9},(_,i)=>`<button class="memory-tile${s.target === i ? ' active catch-target' : ''}" data-action="catch" data-index="${i}" type="button" aria-label="場所 ${i+1}">${s.target === i ? '🌟' : '·'}</button>`).join('')}</div>${feedbackHTML(s)}`;
      case 'color': {
        const target = COLORS[s.colorIndex];
        return `<div class="game-counter"><strong>${s.round}</strong><span>/ ${s.totalRounds} 問</span></div><div class="color-prompt">この色の名前と同じカードを選んでね。<strong>${target.name}</strong></div><div class="color-swatch"><span style="background:${target.hex}"></span></div><div class="quiz-options">${s.options.map(color=>`<button class="quiz-option" data-action="color" data-value="${color.hex}" type="button"><span class="color-option-dot" style="display:inline-block;width:14px;height:14px;vertical-align:-2px;border-radius:5px;background:${color.hex};margin-right:7px"></span>${color.name}</button>`).join('')}</div>${feedbackHTML(s)}`;
      }
      case 'pattern': return `<div class="game-counter"><strong>${s.round}</strong><span>/ ${s.totalRounds} 問　·　場所を覚えてね</span></div><div class="game-grid-nine">${Array.from({length:9},(_,i)=>`<button class="memory-tile${s.activeCell === i ? ' active' : ''}${s.found.includes(i) ? ' matched' : ''}" data-action="pattern" data-index="${i}" type="button" ${s.phase !== 'input' || s.found.includes(i) ? 'disabled' : ''}>${s.found.includes(i) ? '✦' : ''}</button>`).join('')}</div><p class="game-large-prompt">${s.phase === 'show' ? '光る場所を覚えよう' : '光った場所を全部タップ'}</p>${feedbackHTML(s)}`;
      case 'maze': return `<div class="game-counter"><strong>${s.moves}</strong><span>歩　·　出口は緑色</span></div><p class="game-large-prompt">ひつじを出口まで案内しよう。</p><div class="maze-grid">${s.maze.flatMap((row,y)=>row.map((cell,x)=>`<span class="maze-cell${cell ? ' wall' : ''}${s.player[0] === y && s.player[1] === x ? ' player' : ''}${s.exit[0] === y && s.exit[1] === x ? ' exit' : ''}">${s.player[0] === y && s.player[1] === x ? '🐑' : s.exit[0] === y && s.exit[1] === x ? '🚪' : ''}</span>`)).join('')}</div><div class="maze-controls"><button data-action="maze-up" type="button" aria-label="上">↑</button><button data-action="maze-left" type="button" aria-label="左">←</button><button data-action="maze-down" type="button" aria-label="下">↓</button><button data-action="maze-right" type="button" aria-label="右">→</button></div>${feedbackHTML(s)}`;
      case 'gauge': return `<div class="game-counter"><strong>${s.round}</strong><span>/ ${s.totalRounds} 回目</span></div><p class="game-large-prompt">ゴールドの中で止めてね。</p><div class="moving-meter gauge-meter"><span class="moving-marker" id="gauge-marker"></span></div><div class="game-small">真ん中に近いほど高得点</div><button class="game-primary-action" data-action="gauge" type="button">ここでストップ</button>${feedbackHTML(s)}`;
      case 'kana': return `<div class="game-counter"><strong>${s.round}</strong><span>/ ${s.totalRounds} 問</span></div><p class="game-prompt">${s.kanaItem.clue}　${escapeHTML(s.kanaItem.meaning)}</p><p class="game-large-prompt">文字を正しい順番に並べよう</p><div class="kana-answer" id="kana-answer">${s.chosen.length ? s.chosen.map(index=>`<span>${escapeHTML(s.tokens[index])}</span>`).join('') : '<span>？</span><span>？</span><span>？</span>'}</div><div class="kana-tiles">${s.tokens.map((token,i)=>`<button class="kana-tile${s.chosen.includes(i) ? ' used' : ''}" data-action="kana" data-index="${i}" type="button" ${s.chosen.includes(i) ? 'disabled' : ''}>${escapeHTML(token)}</button>`).join('')}</div><div class="game-action-row"><button class="small-action" data-action="kana-reset" type="button">やりなおす</button></div>${feedbackHTML(s)}`;
      case 'shadow': return `<div class="game-counter"><strong>${s.round}</strong><span>/ ${s.totalRounds} 問</span></div><p class="game-prompt">このシルエットと同じ絵はどれ？</p><div class="shadow-target" style="font-size:65px;filter:grayscale(1) brightness(.12);margin:10px 0 17px">${SHADOWS[s.target]}</div><div class="quiz-options">${s.options.map((item,i)=>`<button class="quiz-option" data-action="shadow" data-value="${item}" type="button" style="font-size:30px">${item}</button>`).join('')}</div>${feedbackHTML(s)}`;
      case 'trace': return `<div class="game-counter"><strong>${s.round}</strong><span>/ ${s.totalRounds} 問　·　次は ${s.nextPoint}</span></div><p class="game-large-prompt">数字の順に星をつなごう。</p><div class="trace-grid">${Array.from({length:9},(_,i)=>{const routeIndex=s.route.indexOf(i);const n=routeIndex>=0?routeIndex+1:'';const done=routeIndex>=0&&routeIndex<s.nextPoint-1;return `<button class="trace-cell${done?' done':''}${n===s.nextPoint?' next':''}" data-action="trace" data-index="${i}" type="button" ${done?'disabled':''}>${done?'✓':n||'✦'}</button>`;}).join('')}</div>${feedbackHTML(s)}`;
      default: return '<p>このゲームを読み込めませんでした。</p>';
    }
  }
  function renderDynamicGame() {
    const s = activeGame;
    if (!s) return;
    const board = $('#game-board');
    if (s.id === 'jump') {
      const player = $('#runner-player'); const obstacle = $('#runner-obstacle');
      if (player) player.style.bottom = `${28 + (s.jumpTime > 0 ? Math.sin((s.jumpTime / .72) * Math.PI) * 88 : 0)}px`;
      if (obstacle) obstacle.style.right = `${Math.max(-8, Math.min(112, (1 - s.obstacleX) * 100))}%`;
    } else if (s.id === 'dodge') {
      const layer = $('#lane-obstacles');
      if (layer) layer.innerHTML = s.obstacles.map(obstacle => `<span class="lane-obstacle" style="left:${obstacle.lane * 33.333 + 16.666}%;top:${obstacle.y * 100}%">❄️</span>`).join('');
      $$('.lane', board).forEach((lane, index) => { lane.innerHTML = `${s.lane === index ? '<span class="lane-player">🐑</span>' : ''}`; });
    } else if (s.id === 'balance') {
      const marker = $('#balance-marker');
      if (marker) marker.style.left = `${s.marker * 100}%`;
    } else if (s.id === 'gauge') {
      const marker = $('#gauge-marker');
      if (marker) marker.style.left = `${s.marker * 100}%`;
    } else if (s.id === 'beat') {
      const ring = $('#rhythm-ring');
      if (ring) {
        const phase = (s.elapsed % s.beatInterval) / s.beatInterval;
        const scale = .56 + phase * .52;
        ring.style.transform = `scale(${scale})`;
        ring.style.opacity = String(1 - phase * .78);
      }
    }
  }

  function gameFrameSafeRender() {
    try { renderGameBoard(); } catch (error) { console.error('Board render failed:', error); finishGame(0, '画面を更新できませんでした。'); }
  }
  function finishGame(score, caption = 'よくがんばったね。') {
    if (!activeGame || activeGame.finished) return;
    cancelAnimationFrame(rafId);
    rafId = 0;
    const finished = activeGame;
    finished.finished = true;
    const finalScore = sanitizeNumber(score);
    const oldBest = data.best[finished.id] || 0;
    const newBest = finalScore > oldBest;
    data.best[finished.id] = Math.max(oldBest, finalScore);
    data.plays[finished.id] = (data.plays[finished.id] || 0) + 1;
    data.points = Math.min(100000000, data.points + finalScore);
    data.totalSeconds = Math.min(100000000, data.totalSeconds + Math.floor(finished.elapsed));
    saveData();
    activeGame = null;
    playSound(newBest ? 'perfect' : 'success');
    vibrate(newBest ? [15, 30, 15, 30, 25] : 18);
    $('#result-title').textContent = newBest ? '新しいベスト！' : 'いい感じ！';
    $('#result-caption').textContent = caption;
    $('#result-score').textContent = formatNumber(finalScore);
    $('#result-best').textContent = formatNumber(data.best[finished.id]);
    $('#result-duration').textContent = `${Math.max(1, Math.round(finished.elapsed))} 秒`;
    $('#result-best-label').textContent = newBest ? '✦ NEW PERSONAL BEST' : '';
    $('#result-title').dataset.game = finished.id;
    $('#modal-result').hidden = false;
    renderHome();
    renderRecords();
    lastFocusedElement = $('#play-again');
    $('#play-again').focus({ preventScroll: true });
  }

  function nextRound(s, message = 'いいね！') {
    s.round++;
    s.feedback = message;
    s.feedbackKind = 'good';
    playSound('success');
    if (s.round > s.totalRounds) finishGame(s.score, `全${s.totalRounds}問クリア！集中できたね。`);
    else prepareRound(s);
    gameFrameSafeRender();
  }
  function prepareRound(s) {
    switch (s.id) {
      case 'find': s.target = randomInt(12); s.tiles = Array.from({ length: 12 }, () => '🐑'); break;
      case 'count': s.sheepCount = 3 + randomInt(9); s.options = makeNumberOptions(s.sheepCount); break;
      case 'color': s.colorIndex = randomInt(COLORS.length); s.options = colorOptions(s.colorIndex); break;
      case 'shadow': prepareShadow(s); break;
      case 'kana': prepareKana(s); break;
      case 'pattern':
        s.pattern = shuffle([0,1,2,3,4,5,6,7,8]).slice(0, Math.min(3 + s.round, 8));
        s.found = []; s.phase = 'show'; s.patternIndex = 0; s.activeCell = -1; s.showAt = s.elapsed + .55; break;
      case 'trace': prepareTrace(s); break;
      default: break;
    }
  }

  function handleGameAction(action, target) {
    const s = activeGame;
    if (!s || s.finished || s.paused) return;
    const index = Number(target.dataset.index);
    const value = target.dataset.value;
    switch (action) {
      case 'jump':
        if (s.jumpTime <= 0) { s.jumpTime = .72; s.score += 5; playSound('soft'); }
        break;
      case 'cut':
        if (s.tufts[index] || index < 0 || index >= s.tufts.length) return;
        s.tufts[index] = true; s.trimmed++; s.score += 8;
        playSound('snip');
        if (index === s.hiddenBell && !s.bonus) { s.bonus = true; s.score += 300; feedback('金の鈴を見つけた！ +300', 'good'); playSound('bell'); }
        else feedback('ふわふわ、すっきり。', 'good');
        if (s.trimmed >= 54) finishGame(s.score + Math.round((s.remaining / s.game.seconds) * 100), '羊の毛がきれいに整ったよ。');
        else gameFrameSafeRender();
        break;
      case 'beat': {
        const nearestIndex = Math.round(s.elapsed / s.beatInterval);
        const nearestTime = nearestIndex * s.beatInterval;
        const delta = Math.abs(s.elapsed - nearestTime);
        if (delta <= .22 && !s.hitBeats[nearestIndex]) {
          s.hitBeats[nearestIndex] = true;
          s.combo++; s.maxCombo = Math.max(s.maxCombo, s.combo);
          const points = delta < .085 ? 100 : delta < .15 ? 70 : 45;
          s.score += points + Math.min(35, s.combo * 3);
          feedback(delta < .085 ? 'PERFECT！' : delta < .15 ? 'GOOD！' : 'NICE！', 'good');
          playSound(delta < .085 ? 'perfect' : 'drum'); vibrate(10);
        } else {
          s.combo = 0; feedback('次の拍子を待ってね。', 'bad'); playSound('soft');
        }
        renderGameBoard();
        break;
      }
      case 'flip':
        if (s.revealed.length >= 2 || s.revealed.includes(index) || s.matched.includes(index) || !Number.isInteger(index)) return;
        s.revealed.push(index); playSound('tap');
        if (s.revealed.length === 2) {
          s.moves++;
          const [a,b] = s.revealed;
          if (s.cards[a] === s.cards[b]) {
            s.matched.push(a,b); s.revealed = []; s.score += 120; feedback('ペアを発見！', 'good'); playSound('success');
            if (s.matched.length === 12) finishGame(s.score + Math.max(0, 400 - s.moves * 10) + Math.ceil(s.remaining * 3), `全6ペア！ ${s.moves}手でそろえたよ。`);
          } else { s.mismatchAt = s.elapsed + .68; feedback('もう一度覚えておこう。'); }
        }
        renderGameBoard();
        break;
      case 'find':
        if (index === s.target) {
          s.score += Math.max(70, 180 - s.round * 10); feedback('見つけた！', 'good'); playSound('perfect');
          if (s.round >= s.totalRounds) finishGame(s.score, '黄金の羊をぜんぶ見つけたよ！');
          else { s.round++; s.target = randomInt(12); gameFrameSafeRender(); }
        } else { s.score = Math.max(0, s.score - 20); feedback('ちがうみたい。もう一度！', 'bad'); playSound('error'); }
        break;
      case 'tap': s.taps++; s.score += 10; feedback(s.taps % 10 === 0 ? `${s.taps}回！いいペース。` : 'ぽん！', 'good'); playSound(s.taps % 4 === 0 ? 'wood' : 'tap'); if (s.taps % 10 === 0) vibrate(9); $('#hud-score').textContent = formatNumber(s.score); $('#game-board .game-counter strong').textContent = String(s.taps); break;
      case 'react':
        if (s.phase === 'waiting') {
          s.falseStarts++; s.score = Math.max(0, s.score - 80); s.roundStart = s.elapsed; s.signalAt = 1.1 + Math.random() * 1.8;
          feedback('フライング！ 合図をよく見てね。', 'bad'); playSound('error'); renderGameBoard();
        } else if (s.phase === 'ready') {
          const ms = Math.round((s.elapsed - s.signalAt) * 1000);
          s.reactionTimes.push(ms);
          const points = Math.max(100, 1100 - ms * 2);
          s.score += points;
          feedback(`${ms} ms！`, 'good'); playSound(ms < 260 ? 'perfect' : 'success');
          s.round++;
          if (s.round > s.totalRounds) finishGame(s.score, `平均 ${Math.round(s.reactionTimes.reduce((a,b)=>a+b,0)/s.reactionTimes.length)} ms。落ち着いて反応できたね。`);
          else { s.phase = 'waiting'; s.roundStart = s.elapsed; s.signalAt = 1.2 + Math.random() * 2; renderGameBoard(); }
        }
        break;
      case 'sequence':
        if (s.phase !== 'input') return;
        if (index === s.sequence[s.inputIndex]) {
          s.inputIndex++; playSound(['tap','wood','soft','bell'][index]);
          if (s.inputIndex >= s.sequence.length) {
            s.score += s.level * 150; s.level++;
            if (s.level > 7) finishGame(s.score, '7レベルすべてクリア！ 色と音をしっかり覚えたね。');
            else { s.sequence.push(randomInt(4)); s.phase = 'show'; s.showIndex = 0; s.activeCell = -1; s.nextShowAt = s.elapsed + .7; feedback('正解！ 次はもうひとつ長くなるよ。', 'good'); gameFrameSafeRender(); }
          }
        } else { s.score = Math.max(0,s.score - 30); s.phase = 'show'; s.showIndex = 0; s.activeCell = -1; s.nextShowAt = s.elapsed + .85; feedback('おしい！ 順番をもう一度見てね。', 'bad'); playSound('error'); gameFrameSafeRender(); }
        break;
      case 'count':
        if (Number(value) === s.sheepCount) { s.score += 100; feedback('ぴったり！', 'good'); playSound('success'); if (s.round >= s.totalRounds) finishGame(s.score, '羊をぜんぶ正しく数えられたね！'); else { s.round++; prepareRound(s); gameFrameSafeRender(); } }
        else { s.score = Math.max(0,s.score - 20); feedback('もう一度、ゆっくり数えてみて。', 'bad'); playSound('error'); }
        break;
      case 'order':
        if (Number(value) === s.expected) {
          s.expected++; s.score += 35; playSound('tap');
          if (s.expected > 8) {
            s.score += Math.max(0, 180 - Math.floor(s.elapsed * 2));
            if (s.round >= s.totalRounds) finishGame(s.score, '3ラウンドとも順番どおり！すっきり。');
            else { s.round++; s.expected = 1; s.numbers = shuffle([1,2,3,4,5,6,7,8]); feedback('ラウンドクリア！', 'good'); renderGameBoard(); }
          } else renderGameBoard();
        } else { s.score = Math.max(0, s.score - 15); feedback(`${s.expected}から探してみてね。`, 'bad'); playSound('error'); }
        break;
      case 'lane-left': s.lane = Math.max(0,s.lane - 1); playSound('step'); break;
      case 'lane-right': s.lane = Math.min(2,s.lane + 1); playSound('step'); break;
      case 'stack': {
        const accuracy = Math.max(0, 1 - Math.abs(s.marker - .5) * 2);
        const width = Math.round(accuracy * 100);
        if (width < 18) { finishGame(s.score, `${s.stack}段積めたよ。よく集中したね。`); break; }
        s.stack++; s.drops++; s.score += Math.round(width * 3);
        $('#stack-tower')?.insertAdjacentHTML('beforeend', `<span class="stack-layer" style="--layer-width:${Math.max(24,width)}%"></span>`);
        feedback(width > 85 ? 'ぴったり！' : 'いい感じ。', 'good'); playSound(width > 85 ? 'perfect' : 'wood');
        if (s.stack >= 7) finishGame(s.score + 200, 'おもちを7段、きれいに積めたね！');
        break;
      }
      case 'catch':
        if (index === s.target) { s.caught++; s.score += 55; feedback('キャッチ！', 'good'); playSound('sparkle'); s.target = randomInt(9); s.switchAt = s.elapsed + .95; renderGameBoard(); }
        else { s.score = Math.max(0,s.score - 10); feedback('星は別の場所だよ。', 'bad'); playSound('soft'); }
        break;
      case 'color': {
        const targetColor = COLORS[s.colorIndex];
        if (value === targetColor.hex) { s.score += 100; feedback('色あわせ成功！', 'good'); playSound('success'); if (s.round >= s.totalRounds) finishGame(s.score, '10色ぜんぶ正解！'); else { s.round++; prepareRound(s); gameFrameSafeRender(); } }
        else { s.score = Math.max(0,s.score - 15); feedback('色をよく見てみよう。', 'bad'); playSound('error'); }
        break;
      }
      case 'pattern':
        if (s.phase !== 'input' || s.found.includes(index)) return;
        if (s.pattern.includes(index)) {
          s.found.push(index); playSound('tap');
          if (s.found.length === s.pattern.length) { s.score += s.round * 125; if (s.round >= s.totalRounds) finishGame(s.score, '6つの星座を覚えたね！'); else { s.round++; prepareRound(s); feedback('全部見つけた！', 'good'); } }
          else feedback('見つけた！', 'good');
          gameFrameSafeRender();
        } else { s.score = Math.max(0, s.score - 25); feedback('そこは光っていなかったよ。', 'bad'); playSound('error'); }
        break;
      case 'maze-up': moveMaze(-1,0); break;
      case 'maze-down': moveMaze(1,0); break;
      case 'maze-left': moveMaze(0,-1); break;
      case 'maze-right': moveMaze(0,1); break;
      case 'gauge': {
        const inZone = s.marker >= s.targetLow && s.marker <= s.targetHigh;
        const delta = Math.abs(s.marker - .5);
        const points = Math.max(0, Math.round(280 - delta * 600));
        s.score += points;
        feedback(inZone ? 'ぴたり！' : delta < .2 ? 'おしい！' : '次は中央をねらおう。', inZone ? 'good' : 'bad');
        playSound(inZone ? 'perfect' : 'wood');
        if (s.round >= s.totalRounds) finishGame(s.score, '5回のストップに挑戦。集中できたね。');
        else { s.round++; s.elapsed += .4; gameFrameSafeRender(); }
        break;
      }
      case 'kana':
        if (s.chosen.includes(index)) return;
        s.chosen.push(index); playSound('tap');
        if (s.chosen.length === s.kanaItem.word.length) {
          const answer = s.chosen.map(i=>s.tokens[i]).join('');
          if (answer === s.kanaItem.word) {
            s.score += 130; playSound('success');
            if (s.round >= s.totalRounds) finishGame(s.score, '6つの言葉ができたよ！');
            else { s.round++; prepareRound(s); feedback('ことばができた！', 'good'); gameFrameSafeRender(); }
          } else { feedback('文字の順番を入れ替えてみよう。', 'bad'); playSound('error'); }
        }
        renderGameBoard();
        break;
      case 'kana-reset': s.chosen = []; feedback('最初から並べてみよう。'); playSound('soft'); renderGameBoard(); break;
      case 'shadow':
        if (value === SHADOWS[s.target]) { s.score += 100; playSound('success'); if (s.round >= s.totalRounds) finishGame(s.score, 'かげの形をぜんぶ見分けたね！'); else { s.round++; prepareRound(s); feedback('同じ形を見つけた！', 'good'); gameFrameSafeRender(); } }
        else { s.score = Math.max(0,s.score - 15); feedback('輪郭をよく見てみよう。', 'bad'); playSound('error'); }
        break;
      case 'trace':
        if (index === s.route[s.nextPoint - 1]) {
          s.selected.push(index); s.score += 70; s.nextPoint++; playSound('tap');
          if (s.nextPoint > s.route.length) {
            s.score += 100;
            if (s.round >= s.totalRounds) finishGame(s.score, '5つの星をつないだよ。最後まで集中できたね！');
            else { s.round++; prepareRound(s); feedback('きれいにつながった！', 'good'); }
          }
          gameFrameSafeRender();
        } else { s.score = Math.max(0,s.score - 20); feedback('次の番号を探してね。', 'bad'); playSound('error'); }
        break;
      default: break;
    }
    updateHud();
  }
  function moveMaze(dy, dx) {
    const s = activeGame;
    if (!s || s.id !== 'maze') return;
    const y = s.player[0] + dy; const x = s.player[1] + dx;
    if (y < 0 || y >= 5 || x < 0 || x >= 5 || s.maze[y][x] === 1) { playSound('soft'); return; }
    s.player = [y,x]; s.moves++; s.score += 5; playSound('step');
    if (y === s.exit[0] && x === s.exit[1]) finishGame(s.score + Math.max(0,250-s.moves*8), `${s.moves}歩で出口に到着！`);
    else renderGameBoard();
  }

  function pauseGame(auto = false) {
    if (!activeGame || activeGame.finished || activeGame.paused) return;
    activeGame.paused = true;
    cancelAnimationFrame(rafId); rafId = 0;
    showModal('pause');
    if (auto) $('#pause-title').textContent = 'ひとやすみ';
    else $('#pause-title').textContent = 'ひとやすみ';
  }
  function resumeGame() {
    if (!activeGame || activeGame.finished) return;
    activeGame.paused = false;
    closeModal('pause');
    lastFrame = performance.now();
    rafId = requestAnimationFrame(gameFrame);
  }
  function quitGame() {
    closeModal('pause');
    stopActiveGame(false);
    setView('home');
    toast('ゲームを終了しました。');
  }

  function toggleFavorite(id) {
    if (data.favorites.includes(id)) {
      data.favorites = data.favorites.filter(item => item !== id);
      toast('お気に入りから削除しました。');
    } else {
      data.favorites.push(id);
      toast('お気に入りに追加しました。');
      playSound('soft');
    }
    saveData();
    if (activeView === 'favorites') renderFavorites(); else renderHome();
    renderTabBadges();
  }
  function resetRecords() {
    if (!window.confirm('すべてのプレイ記録とベストスコアを消去します。この操作は元に戻せません。')) return;
    data.best = {}; data.plays = {}; data.points = 0; data.totalSeconds = 0;
    for (const game of GAMES) { data.best[game.id] = 0; data.plays[game.id] = 0; }
    saveData(); renderRecords(); renderHome(); toast('プレイ記録をリセットしました。');
  }

  function bindEvents() {
    document.addEventListener('click', event => {
      const favorite = event.target.closest('[data-favorite]');
      if (favorite) { event.preventDefault(); event.stopPropagation(); toggleFavorite(favorite.dataset.favorite); return; }
      const openGame = event.target.closest('[data-open-game]');
      if (openGame) { startGame(openGame.dataset.openGame); return; }
      const nav = event.target.closest('[data-nav]');
      if (nav) { setView(nav.dataset.nav); return; }
      const category = event.target.closest('[data-category]');
      if (category) { activeCategory = category.dataset.category; renderHome(); return; }
      const duration = event.target.closest('[data-duration]');
      if (duration) { durationFilter = duration.dataset.duration; renderHome(); return; }
      const sort = event.target.closest('[data-sort]');
      if (sort) { sortMode = sort.dataset.sort; renderHome(); return; }
      const close = event.target.closest('[data-close]');
      if (close) { closeModal(close.dataset.close); return; }
      const action = event.target.closest('[data-action]');
      if (action && action.closest('#game-board')) { handleGameAction(action.dataset.action, action); return; }
      if (event.target.closest('#draw-fortune')) { drawFortune(); return; }
      if (event.target.closest('#lucky-game')) { startGame(data.fortune?.game || 'tap'); return; }
      if (event.target.closest('#filter-open')) { const button = $('#filter-open'); const panel = $('#filter-panel'); panel.hidden = !panel.hidden; button.setAttribute('aria-expanded', String(!panel.hidden)); return; }
      if (event.target.id === 'clear-search') { searchQuery = ''; $('#game-search').value = ''; renderHome(); return; }
      if (event.target.id === 'sound-toggle' || event.target.closest('#sound-toggle')) { data.sound = !data.sound; saveData(); updateSettingsUI(); if (data.sound) { ensureAudio(); playSound('tap'); } else if (audioContext?.state === 'running') audioContext.suspend().catch(() => {}); return; }
      if (event.target.closest('#settings-open')) { updateSettingsUI(); showModal('settings'); return; }
      if (event.target.closest('#game-pause')) { pauseGame(); return; }
      if (event.target.closest('#game-back')) { pauseGame(); return; }
      if (event.target.id === 'resume-game') { resumeGame(); return; }
      if (event.target.id === 'quit-game') { quitGame(); return; }
      if (event.target.closest('#play-again')) { closeModal('result'); startGame(lastGameId); return; }
      if (event.target.id === 'result-home') { closeModal('result'); setView('home'); return; }
      if (event.target.closest('#reset-records')) { resetRecords(); return; }
      if (event.target.closest('#game-help')) { if (activeGame) toast(activeGame.game.instruction); return; }
      const settingToggle = event.target.closest('#setting-sound, #setting-vibration, #setting-motion');
      if (settingToggle?.id === 'setting-sound') { data.sound = !data.sound; saveData(); updateSettingsUI(); if(data.sound){ensureAudio();playSound('tap');} else if(audioContext?.state==='running') audioContext.suspend().catch(()=>{}); return; }
      if (settingToggle?.id === 'setting-vibration') { data.vibration = !data.vibration; saveData(); updateSettingsUI(); if(data.vibration) vibrate(12); return; }
      if (settingToggle?.id === 'setting-motion') { data.reducedMotion = !data.reducedMotion; saveData(); updateSettingsUI(); return; }
      if (event.target.id === 'modal-settings' || event.target.id === 'modal-result' || event.target.id === 'modal-pause') {
        if (event.target.id === 'modal-settings') closeModal('settings');
      }
    });

    $('#game-search').addEventListener('input', event => { searchQuery = event.target.value.trim(); renderHome(); });
    $('#setting-theme').addEventListener('change', event => { data.theme = event.target.value; saveData(); updateSettingsUI(); });
    document.addEventListener('keydown', event => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault(); setView('home'); $('#game-search').focus();
      }
      if (event.key === 'Escape') {
        if (!$('#modal-settings').hidden) closeModal('settings');
        else if (!$('#modal-pause').hidden) closeModal('pause');
        else if (!$('#modal-result').hidden) closeModal('result');
        else if (activeGame && !activeGame.paused) pauseGame();
      }
      if (activeGame && !activeGame.paused) {
        if (activeGame.id === 'maze') {
          const map = { ArrowUp: 'maze-up', ArrowDown: 'maze-down', ArrowLeft: 'maze-left', ArrowRight: 'maze-right' };
          if (map[event.key]) { event.preventDefault(); handleGameAction(map[event.key], { dataset: {} }); }
        } else if (activeGame.id === 'dodge') {
          if (event.key === 'ArrowLeft') { event.preventDefault(); handleGameAction('lane-left', { dataset: {} }); }
          if (event.key === 'ArrowRight') { event.preventDefault(); handleGameAction('lane-right', { dataset: {} }); }
        } else if (activeGame.id === 'jump' && (event.code === 'Space' || event.key === 'ArrowUp')) {
          event.preventDefault(); handleGameAction('jump', { dataset: {} });
        }
      }
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && activeGame && !activeGame.paused) pauseGame(true);
      checkNewDay();
      if (audioContext?.state === 'running' && document.hidden) audioContext.suspend().catch(() => {});
    });
    window.addEventListener('pagehide', () => {
      cancelAnimationFrame(rafId); rafId = 0;
      if (activeGame && !activeGame.finished) { activeGame.paused = true; pauseOnRestore = true; }
    });
    window.addEventListener('pageshow', () => {
      checkNewDay();
      if (pauseOnRestore && activeGame && !activeGame.finished) { pauseOnRestore = false; showModal('pause'); }
      else if (activeGame && !activeGame.finished && !activeGame.paused) { lastFrame = performance.now(); rafId = requestAnimationFrame(gameFrame); }
    });
    window.addEventListener('error', event => { console.error('Application error:', event.error || event.message); toast('予期しないエラーが発生しました。ページを再読み込みしてください。'); });
    window.addEventListener('unhandledrejection', event => { console.error('Unhandled promise:', event.reason); toast('処理を完了できませんでした。もう一度お試しください。'); });
  }

  function checkNewDay() {
    if (data.fortune && data.fortune.date !== todayKey()) { data.fortune = null; saveData(); if (activeView === 'home') renderFortune(); }
    window.clearTimeout(midnightTimer);
    const now = new Date();
    const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 2, 0);
    midnightTimer = window.setTimeout(checkNewDay, Math.max(1000, Math.min(next.getTime() - now.getTime(), 60000)));
  }

  function init() {
    applyTheme();
    updateSettingsUI();
    renderHome();
    renderTabBadges();
    bindEvents();
    checkNewDay();
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(error => console.warn('Service worker registration failed:', error)), { once: true });
    }
  }

  init();
})();
