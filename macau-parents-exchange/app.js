/* 澳門爸媽二手衫免費交流 — 童話小衣櫥
   模式：
   A) 真實模式：config.js 填好 Supabase URL + anon key → 用 Supabase Auth / items / favorites / Storage。
   B) 示範模式：未填設定 → 用 localStorage，頁頂會清楚顯示示範模式，絕不扮已連線。
*/
(function () {
  'use strict';

  var cfg = (window.SUPABASE_CONFIG || {});
  var hasSupabase = !!(cfg.url && cfg.anonKey && cfg.url.indexOf('http') === 0 &&
    cfg.anonKey.length > 20 && cfg.url.indexOf('你的project') === -1 &&
    cfg.anonKey.indexOf('你的-') === -1 && window.supabase);
  var sb = null;
  if (hasSupabase) {
    try { sb = window.supabase.createClient(cfg.url, cfg.anonKey); }
    catch (e) { sb = null; hasSupabase = false; }
  }

  var CATS = ['全部', '0-12個月', '1-2歲', '2-4歲', '女童', '男童', '校服', '媽媽', '爸爸'];
  var DEMO_ITEMS = [
    { id: 'demo-1', owner_name: '陳媽媽', title: '女童粉紅碎花連身裙', category: '女童', size: '110cm（3-4歲）', district: '澳門半島', pickup_place: '三盞燈附近', description: '囡囡著咗兩次咋，洗乾淨晒，裙擺有小花邊，影相好靚。', condition: '九成新', image_url: 'https://picsum.photos/seed/macau-dress-pink/600/800', created_at: '2026-11-28T10:00:00Z' },
    { id: 'demo-2', owner_name: '何爸爸', title: '男童藍色牛仔外套', category: '男童', size: '120cm（5歲）', district: '氹仔', pickup_place: '氹仔中央公園', description: '阿仔大得快，著唔落，牛仔布好挺身，秋天啱著。', condition: '八成新', image_url: 'https://picsum.photos/seed/macau-jacket-blue/600/750', created_at: '2026-11-27T10:00:00Z' },
    { id: 'demo-3', owner_name: '林媽媽', title: '嬰兒純棉包被（黃色小鴨）', category: '0-12個月', size: '0-6個月', district: '澳門半島', pickup_place: '祐漢街市門口', description: 'BB 出世嗰陣收到，全棉好軟，洗過晒，無敏感。', condition: '九成新', image_url: 'https://picsum.photos/seed/macau-blanket-duck/600/700', created_at: '2026-11-26T10:00:00Z' },
    { id: 'demo-4', owner_name: '梁媽媽', title: '培正小學夏季校服（上衣＋短褲）', category: '校服', size: '130cm', district: '路環', pickup_place: '路環市政街市', description: '小朋友轉校，校服仲好新，校徽齊全。', condition: '九成新', image_url: 'https://picsum.photos/seed/macau-uniform/600/800', created_at: '2026-11-25T10:00:00Z' },
    { id: 'demo-5', owner_name: '吳媽媽', title: '女童白色蕾絲公主裙', category: '女童', size: '100cm（2-3歲）', district: '氹仔', pickup_place: '澳門大學附近', description: '生日派對著過一次，蕾絲唔拮肉，啱影生日相。', condition: '九成新', image_url: 'https://picsum.photos/seed/macau-princess-white/600/850', created_at: '2026-11-24T10:00:00Z' },
    { id: 'demo-6', owner_name: '張爸爸', title: '男童運動套裝（灰色）', category: '男童', size: '110cm（4歲）', district: '澳門半島', pickup_place: '塔石廣場', description: '踢波著好舒服，膝頭位無爛，洗完唔縮水。', condition: '八成新', image_url: 'https://picsum.photos/seed/macau-sport-grey/600/720', created_at: '2026-11-23T10:00:00Z' },
    { id: 'demo-7', owner_name: '劉媽媽', title: '嬰兒連身衣 3 件套', category: '0-12個月', size: '6-9個月', district: '氹仔', pickup_place: '氹仔花城公園', description: '三件都係純棉，按扣無生鏽，BB 換季清櫃。', condition: '九成新', image_url: 'https://picsum.photos/seed/macau-baby-onesie/600/780', created_at: '2026-11-22T10:00:00Z' },
    { id: 'demo-8', owner_name: '鄭媽媽', title: '媽媽碎花雪紡上衣', category: '媽媽', size: 'M 碼', district: '澳門半島', pickup_place: '新馬路附近', description: '買咗著過兩次，生完之後碼數唔啱，送俾有緣媽媽。', condition: '九成新', image_url: 'https://picsum.photos/seed/macau-mum-blouse/600/800', created_at: '2026-11-21T10:00:00Z' },
    { id: 'demo-9', owner_name: '黃爸爸', title: '爸爸間條 Polo 恤', category: '爸爸', size: 'L 碼', district: '路環', pickup_place: '黑沙海灘停車場', description: '公司制服以外嘅便服，著過幾次，間條好精神。', condition: '八成新', image_url: 'https://picsum.photos/seed/macau-dad-polo/600/750', created_at: '2026-11-20T10:00:00Z' },
    { id: 'demo-10', owner_name: '李媽媽', title: '幼兒雨褸（黃色小鴨）', category: '1-2歲', size: '90cm（1-2歲）', district: '澳門半島', pickup_place: '大三巴附近', description: '落雨天必備，帽有得收，BB 著住去街唔怕濕。', condition: '八成新', image_url: 'https://picsum.photos/seed/macau-raincoat/600/820', created_at: '2026-11-19T10:00:00Z' },
    { id: 'demo-11', owner_name: '高媽媽', title: '女童針織冷衫（粉藍）', category: '2-4歲', size: '100cm（3歲）', district: '氹仔', pickup_place: '官也街', description: '冬天著好暖，針織唔起毛粒，洗過好多次都仲好靚。', condition: '八成新', image_url: 'https://picsum.photos/seed/macau-knit-blue/600/800', created_at: '2026-11-18T10:00:00Z' },
    { id: 'demo-12', owner_name: '莫爸爸', title: '男童牛仔褲（深藍）', category: '2-4歲', size: '110cm（4歲）', district: '路環', pickup_place: '路環圖書館門口', description: '褲頭有得調較鬆緊，阿仔著咗一個冬天，大得快先送出。', condition: '八成新', image_url: 'https://picsum.photos/seed/macau-jeans-kid/600/760', created_at: '2026-11-17T10:00:00Z' }
  ];

  var LS_ITEMS = 'mpx_demo_items_v1';
  var LS_USER = 'mpx_demo_user_v1';
  var LS_FAVS = 'mpx_demo_favs_v1';

  var state = { items: [], favs: {}, user: null, cat: '全部', district: '', cond: '', sort: 'new', q: '', favOnly: false, authMode: 'login', detailId: null, pendingImageDataUrl: '' };

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function toast(msg) { var t = $('toast'); t.textContent = msg; t.classList.add('show'); setTimeout(function () { t.classList.remove('show'); }, 3200); }
  function loadLS(key, fallback) { try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; } catch (e) { return fallback; } }
  function saveLS(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch (e) { return false; } }
  function fallbackImg(seed) { return 'https://picsum.photos/seed/' + encodeURIComponent(seed) + '/600/800'; }

  function showOverlay(id) { $(id).classList.add('show'); }
  function hideOverlay(id) { $(id).classList.remove('show'); }

  /* ---------- 載入物品 ---------- */
  function loadDemoItems() {
    var stored = loadLS(LS_ITEMS, null);
    if (Array.isArray(stored) && stored.length) { state.items = stored; }
    else { state.items = DEMO_ITEMS.slice(); saveLS(LS_ITEMS, state.items); }
    state.favs = {};
    loadLS(LS_FAVS, []).forEach(function (id) { state.favs[id] = true; });
    renderAll();
  }

  function loadSupabaseItems() {
    return sb.from('items').select('*').eq('status', 'available').order('created_at', { ascending: false }).limit(200)
      .then(function (res) {
        if (res.error) throw res.error;
        state.items = res.data || [];
        return loadSupabaseFavs();
      })
      .then(renderAll)
      .catch(function (err) {
        console.error(err);
        toast('連唔到 Supabase 資料庫：' + (err.message || '請檢查 config.js 同 RLS 設定'));
        state.items = [];
        renderAll();
      });
  }

  function loadSupabaseFavs() {
    if (!state.user) { state.favs = {}; return Promise.resolve(); }
    return sb.from('favorites').select('item_id').eq('user_id', state.user.id)
      .then(function (res) {
        state.favs = {};
        (res.data || []).forEach(function (r) { state.favs[r.item_id] = true; });
      })
      .catch(function () { state.favs = {}; });
  }

  /* ---------- 渲染 ---------- */
  function renderChips() {
    $('catChips').innerHTML = CATS.map(function (c) {
      return '<button type="button" class="chip' + (state.cat === c ? ' active' : '') + '" data-cat="' + esc(c) + '">' + esc(c) + '</button>';
    }).join('');
    Array.prototype.forEach.call(document.querySelectorAll('#catChips .chip'), function (el) {
      el.addEventListener('click', function () { state.cat = el.getAttribute('data-cat'); renderChips(); renderGrid(); });
    });
  }

  function filteredItems() {
    var q = state.q.trim().toLowerCase();
    var list = state.items.filter(function (it) {
      if (state.favOnly && !state.favs[it.id]) return false;
      if (state.cat !== '全部' && it.category !== state.cat) return false;
      if (state.district && it.district !== state.district) return false;
      if (state.cond && it.condition !== state.cond) return false;
      if (q) {
        var hay = ((it.title || '') + ' ' + (it.description || '') + ' ' + (it.category || '') + ' ' + (it.district || '')).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    list.sort(function (a, b) {
      var da = new Date(a.created_at || 0), db = new Date(b.created_at || 0);
      return state.sort === 'old' ? da - db : db - da;
    });
    return list;
  }

  function renderGrid() {
    var list = filteredItems();
    var grid = $('grid');
    $('countLabel').textContent = '共 ' + list.length + ' 件免費衫仔' + (state.favOnly ? '（我的收藏）' : '');
    $('heroCount').textContent = '✨ 而家有 ' + state.items.length + ' 件免費衫仔等緊新主人 · 全部免費';
    $('emptyBox').classList.toggle('show', list.length === 0);
    grid.innerHTML = list.map(function (it) {
      var saved = !!state.favs[it.id];
      return '<article class="card" data-id="' + esc(it.id) + '">' +
        '<div class="thumb"><img src="' + esc(it.image_url || fallbackImg(it.id)) + '" alt="' + esc(it.title) + '" loading="lazy" onerror="this.onerror=null;this.src=\'' + fallbackImg(it.id) + '\'">' +
        '<span class="free">免費 FREE</span>' +
        '<button type="button" class="heart' + (saved ? ' saved' : '') + '" data-fav="' + esc(it.id) + '" aria-label="收藏">' + (saved ? '♥' : '♡') + '</button></div>' +
        '<div class="card-body"><h3>' + esc(it.title) + '</h3>' +
        '<div class="meta"><b>' + esc(it.size || '') + '</b> · ' + esc(it.condition || '') + '<br>📍 ' + esc(it.district || '') + ' · ' + esc(it.pickup_place || '') + '<br>👤 ' + esc(it.owner_name || '澳門爸媽') + '</div>' +
        '<div class="tags"><span class="tag">' + esc(it.category || '') + '</span><span class="tag">免費</span></div></div></article>';
    }).join('');
    Array.prototype.forEach.call(grid.querySelectorAll('.card'), function (card) {
      card.addEventListener('click', function (e) {
        if (e.target.closest('[data-fav]')) return;
        openDetail(card.getAttribute('data-id'));
      });
    });
    Array.prototype.forEach.call(grid.querySelectorAll('[data-fav]'), function (btn) {
      btn.addEventListener('click', function (e) { e.stopPropagation(); toggleFav(btn.getAttribute('data-fav')); });
    });
  }

  function renderAll() { renderChips(); renderGrid(); updateAuthUI(); }

  /* ---------- 詳情 ---------- */
  function openDetail(id) {
    var it = null;
    state.items.forEach(function (x) { if (String(x.id) === String(id)) it = x; });
    if (!it) return;
    state.detailId = it.id;
    $('dImg').src = it.image_url || fallbackImg(it.id);
    $('dImg').alt = it.title;
    $('dImg').onerror = function () { this.onerror = null; this.src = fallbackImg(it.id); };
    $('dTitle').textContent = it.title;
    $('dMeta').textContent = it.size + ' · ' + it.condition + ' · ' + it.category + ' · 📍 ' + it.district;
    $('dDesc').textContent = it.description || '物主未寫描述。';
    $('dOwner').textContent = it.owner_name || '澳門爸媽';
    $('dPickup').textContent = it.pickup_place || it.district || '';
    $('dStatus').textContent = '免費 · 等緊新主人';
    $('detailFavBtn').textContent = state.favs[it.id] ? '♥ 已收藏（撳一下取消）' : '♥ 收藏呢件';
    showOverlay('detailOverlay');
  }

  /* ---------- 收藏 ---------- */
  function needLogin() { if (!state.user) { toast('請先登入先可以收藏／刊登'); openAuth('login'); return true; } return false; }

  function toggleFav(id) {
    if (needLogin()) return;
    var saved = !!state.favs[id];
    if (hasSupabase) {
      var p = saved
        ? sb.from('favorites').delete().eq('user_id', state.user.id).eq('item_id', id)
        : sb.from('favorites').insert({ user_id: state.user.id, item_id: id });
      p.then(function (res) {
        if (res.error) { toast('收藏失敗：' + res.error.message); return; }
        if (saved) delete state.favs[id]; else state.favs[id] = true;
        toast(saved ? '已取消收藏' : '已收藏 ♥');
        renderGrid();
        if (state.detailId === id) openDetailRefresh(id);
      });
    } else {
      if (saved) delete state.favs[id]; else state.favs[id] = true;
      saveLS(LS_FAVS, Object.keys(state.favs));
      toast(saved ? '已取消收藏' : '已收藏 ♥（示範模式：只存喺呢部機）');
      renderGrid();
      if (state.detailId === id) openDetailRefresh(id);
    }
  }
  function openDetailRefresh(id) {
    var it = null; state.items.forEach(function (x) { if (String(x.id) === String(id)) it = x; });
    if (it) $('detailFavBtn').textContent = state.favs[it.id] ? '♥ 已收藏（撳一下取消）' : '♥ 收藏呢件';
  }

  /* ---------- 登入／註冊 ---------- */
  function updateAuthUI() {
    var logged = !!state.user;
    $('authBtn').style.display = logged ? 'none' : '';
    $('userChip').style.display = logged ? 'flex' : 'none';
    if (logged) {
      var name = state.user.displayName || state.user.name || (state.user.email ? state.user.email.split('@')[0] : '澳門爸媽');
      $('userName').textContent = name;
      $('userAvatar').textContent = name.charAt(0);
    }
    $('favBtn').textContent = state.favOnly ? '♥ 睇緊我的收藏（撳返全部）' : '♥ 我的收藏';
  }

  function openAuth(mode) {
    state.authMode = mode || 'login';
    var login = state.authMode === 'login';
    $('authTitle').textContent = login ? '登入童話小衣櫥' : '註冊新帳戶';
    $('authSubmit').textContent = login ? '登入' : '註冊（免費）';
    $('authSwitchText').textContent = login ? '未有帳戶？' : '已有帳戶？';
    $('authSwitch').textContent = login ? '去註冊' : '去登入';
    $('authName').parentElement.style.display = login ? 'none' : '';
    $('authHint').textContent = hasSupabase
      ? '真實模式：帳戶會存喺 Supabase，全澳門爸媽都可以用同一個帳戶登入。'
      : '示範模式：登入只係喺呢部機記住你，唔會同步。接通 Supabase 後，呢度就係真正嘅會員登入。';
    showOverlay('authOverlay');
  }

  function doAuth() {
    var email = $('authEmail').value.trim();
    var pass = $('authPass').value;
    var name = $('authName').value.trim() || '澳門爸媽';
    if (!email || !pass || pass.length < 6) { toast('請填電郵同最少 6 位密碼'); return; }
    if (hasSupabase) {
      var req = state.authMode === 'login'
        ? sb.auth.signInWithPassword({ email: email, password: pass })
        : sb.auth.signUp({ email: email, password: pass, options: { data: { display_name: name } } });
      req.then(function (res) {
        if (res.error) { toast('失敗：' + res.error.message); return; }
        if (state.authMode === 'login' || res.data.user) {
          state.user = { id: res.data.user.id, email: res.data.user.email, displayName: name };
          hideOverlay('authOverlay');
          toast('歡迎返嚟，' + name + '！');
          loadSupabaseFavs().then(renderAll);
        } else { toast('註冊成功，請去電郵確認（如有需要）。'); }
      });
    } else {
      // 示範模式：任何電郵＋密碼都登入到，只存本地
      state.user = { id: 'demo-user', email: email, displayName: name };
      saveLS(LS_USER, state.user);
      hideOverlay('authOverlay');
      toast('示範登入成功，歡迎 ' + name + '（只存喺呢部機）');
      renderAll();
    }
  }

  function doLogout() {
    if (hasSupabase && sb) { sb.auth.signOut(); }
    state.user = null; state.favs = {}; state.favOnly = false;
    if (!hasSupabase) { try { localStorage.removeItem(LS_USER); localStorage.removeItem(LS_FAVS); } catch (e) {} }
    toast('已登出');
    if (hasSupabase) loadSupabaseItems(); else renderAll();
  }

  /* ---------- 刊登 ---------- */
  function openPost() {
    if (needLogin()) return;
    showOverlay('postOverlay');
  }

  function uploadImage(file, ownerId) {
    if (!hasSupabase || !file) return Promise.resolve('');
    var ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
    var path = ownerId + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext;
    return sb.storage.from('item-images').upload(path, file, { upsert: false })
      .then(function (res) {
        if (res.error) throw res.error;
        return sb.storage.from('item-images').getPublicUrl(path).data.publicUrl;
      });
  }

  function submitPost(e) {
    e.preventDefault();
    if (needLogin()) return;
    var file = $('pFile').files && $('pFile').files[0];
    var base = {
      title: $('pTitle').value.trim(),
      category: $('pCat').value,
      size: $('pSize').value.trim(),
      district: $('pDistrict').value,
      pickup_place: $('pPickup').value.trim(),
      description: $('pDesc').value.trim(),
      condition: $('pCond').value,
      owner_name: (state.user.displayName || state.user.name || '澳門爸媽')
    };
    if (!base.title || !base.size || !base.pickup_place) { toast('請填齊標題、尺碼同交收地點'); return; }
    var finish = function (imageUrl) {
      var item = Object.assign({}, base, {
        image_url: imageUrl || fallbackImg('macau-' + Date.now()),
        created_at: new Date().toISOString(), status: 'available'
      });
      if (hasSupabase) {
        item.owner_id = state.user.id;
        sb.from('items').insert(item).select().single().then(function (res) {
          if (res.error) { toast('刊登失敗：' + res.error.message); return; }
          state.items.unshift(res.data);
          hideOverlay('postOverlay'); e.target.reset(); $('pPreview').style.display = 'none'; state.pendingImageDataUrl = '';
          toast('刊登成功！已經上架，全澳門都睇到。');
          renderAll();
        });
      } else {
        item.id = 'demo-' + Date.now();
        item.owner_id = 'demo-user';
        state.items.unshift(item);
        if (!saveLS(LS_ITEMS, state.items)) toast('刊登咗，但圖片太大存唔到本地，已用預設圖。');
        hideOverlay('postOverlay'); e.target.reset(); $('pPreview').style.display = 'none'; state.pendingImageDataUrl = '';
        toast('刊登成功！（示範模式：只存喺呢部機）');
        renderAll();
      }
    };
    if (hasSupabase && file) {
      uploadImage(file, state.user.id).then(finish).catch(function (err) {
        console.error(err);
        toast('圖片上傳失敗，已用預設圖刊登：' + (err.message || ''));
        finish('');
      });
    } else if (!hasSupabase && file) {
      var reader = new FileReader();
      reader.onload = function () { finish(reader.result); };
      reader.onerror = function () { finish(''); };
      reader.readAsDataURL(file);
    } else {
      finish('');
    }
  }

  /* ---------- 綁定事件 ---------- */
  function bind() {
    $('searchBtn').addEventListener('click', function () { state.q = $('searchInput').value; renderGrid(); });
    $('searchInput').addEventListener('input', function () { state.q = $('searchInput').value; renderGrid(); });
    $('searchInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') { state.q = $('searchInput').value; renderGrid(); } });
    $('districtSel').addEventListener('change', function () { state.district = $('districtSel').value; renderGrid(); });
    $('condSel').addEventListener('change', function () { state.cond = $('condSel').value; renderGrid(); });
    $('sortSel').addEventListener('change', function () { state.sort = $('sortSel').value; renderGrid(); });
    $('favBtn').addEventListener('click', function () {
      if (needLogin()) return;
      state.favOnly = !state.favOnly;
      renderGrid(); updateAuthUI();
      if (state.favOnly && Object.keys(state.favs).length === 0) toast('你暫時未收藏任何衫仔');
    });
    $('authBtn').addEventListener('click', function () { openAuth('login'); });
    $('logoutBtn').addEventListener('click', doLogout);
    $('postBtn').addEventListener('click', openPost);
    $('emptyPostBtn').addEventListener('click', openPost);
    $('authSubmit').addEventListener('click', doAuth);
    $('authSwitch').addEventListener('click', function () { openAuth(state.authMode === 'login' ? 'register' : 'login'); });
    $('authPass').addEventListener('keydown', function (e) { if (e.key === 'Enter') doAuth(); });
    $('postForm').addEventListener('submit', submitPost);
    $('pFile').addEventListener('change', function () {
      var f = $('pFile').files && $('pFile').files[0];
      if (!f) { $('pPreview').style.display = 'none'; return; }
      var r = new FileReader();
      r.onload = function () { $('pPreview').src = r.result; $('pPreview').style.display = 'block'; };
      r.readAsDataURL(f);
    });
    $('wantBtn').addEventListener('click', function () {
      if (needLogin()) return;
      var it = null; state.items.forEach(function (x) { if (String(x.id) === String(state.detailId)) it = x; });
      toast(it ? '已話俾「' + (it.owner_name || '物主') + '」知你想接收「' + it.title + '」，請喺 ' + (it.pickup_place || it.district) + ' 約時間交收。' : '已收到！');
    });
    $('detailFavBtn').addEventListener('click', function () { if (state.detailId) toggleFav(state.detailId); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-close]'), function (btn) {
      btn.addEventListener('click', function () { hideOverlay(btn.getAttribute('data-close')); });
    });
    Array.prototype.forEach.call(document.querySelectorAll('.overlay'), function (ov) {
      ov.addEventListener('click', function (e) { if (e.target === ov) ov.classList.remove('show'); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') Array.prototype.forEach.call(document.querySelectorAll('.overlay.show'), function (ov) { ov.classList.remove('show'); });
    });
  }

  /* ---------- 啟動 ---------- */
  function init() {
    bind();
    if (!hasSupabase) {
      $('demoBanner').classList.add('show');
      state.user = loadLS(LS_USER, null);
      loadDemoItems();
    } else {
      sb.auth.getSession().then(function (res) {
        var sessUser = res.data && res.data.session && res.data.session.user;
        if (sessUser) {
          state.user = { id: sessUser.id, email: sessUser.email, displayName: (sessUser.user_metadata && sessUser.user_metadata.display_name) || sessUser.email.split('@')[0] };
        }
        return loadSupabaseItems();
      }).catch(function () { loadSupabaseItems(); });
      sb.auth.onAuthStateChange(function (event, session) {
        if (event === 'SIGNED_IN' && session && session.user) {
          state.user = { id: session.user.id, email: session.user.email, displayName: (session.user.user_metadata && session.user.user_metadata.display_name) || session.user.email.split('@')[0] };
          loadSupabaseFavs().then(renderAll);
        }
        if (event === 'SIGNED_OUT') { state.user = null; state.favs = {}; renderAll(); }
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
