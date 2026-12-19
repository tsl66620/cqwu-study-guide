/* 唐树林 · 首页搜索、区域筛选、视图切换和随机选室。 */
const query = byId('query');
const areaButtons = document.querySelectorAll('[data-area]');
const params = new URLSearchParams(location.search);

// 只接受项目已知的区域编号，手动输错网址时仍能回到全部地点。
let area = PLACES.some(p => p.id === params.get('area')) ? params.get('area') : 'all';
let listView = params.get('view') === 'list';
query.value = (params.get('q') || '').slice(0, query.maxLength);
let candidates = []; // 始终只放这次筛选命中的门牌
let lastRoom = '';

// 统一全角数字、大小写和空格，让“ｂ １０２”也能命中 B102。
function normalize(text) {
  return text.normalize('NFKC').toLowerCase().replace(/[\s、，,·-]/g, '');
}

function findRooms(place, text) {
  if (area !== 'all' && area !== place.id) return [];
  const key = normalize(text);
  // 先取连续的门牌部分。区域里的 B 和门牌里的 B 不能混在一起匹配。
  const suffix = key.match(/(xj|[ab])?\d+$/);
  let code = suffix ? suffix[0] : '';
  if (['a', 'b', 'x', 'xj'].includes(key)) code = key;
  const name = key.slice(0, key.length - code.length);
  const label = normalize(place.area + place.name + place.keywords);
  if (!label.includes(name)) return [];
  return place.rooms.filter(room => normalize(room).includes(code));
}

// 将筛选条件放在地址栏，刷新及从详情页返回都能恢复。
// replaceState 不会在输入每个字时增加历史记录。
function rememberFilters() {
  const state = new URLSearchParams();
  if (query.value.trim()) state.set('q', query.value.trim());
  if (area !== 'all') state.set('area', area);
  if (listView) state.set('view', 'list');
  const search = state.toString();
  const dest = location.pathname + (search ? '?' + search : '') + location.hash;
  try {
    history.replaceState(null, '', dest);
  } catch {
    // 少数浏览器限制本地文件改写地址，此时仍能在“返回”链接中带回条件。
  }
  return search;
}

// 列表和卡片保留相同的门牌链接，窄屏会自动换行。
// 模板中只放本地固定的地点文字。用户输入的搜索词不会作为 HTML 插入。
function makeCard(place, rooms, back) {
  const card = document.createElement('article');
  card.className = 'tsl-card';
  const count = rooms.length === place.rooms.length ? '间自习室' : '间匹配';
  card.innerHTML = `
    <div class="tsl-cover"><img alt=""><span class="tsl-tag">${icon('pin')}${place.area}</span></div>
    <button type="button" class="ffy-heart" data-save="${place.id}">${icon('heart')}</button>
    <div class="tsl-copy">
      <div class="tsl-card-title">
        <h3><a class="tsl-anchor"></a></h3>
        <span>${icon('door')}${rooms.length} ${count}</span>
      </div>
      <div class="tsl-room-links"></div>
      <span aria-hidden="true" class="tsl-forward">${icon('right')}</span>
    </div>`;
  // 搜索单个门牌后直接收藏，常用门牌应保留命中值。
  card.querySelector('[data-save]').dataset.room = rooms[0];
  setPhoto(card.querySelector('img'), place, 0);
  const link = card.querySelector('.tsl-anchor');
  link.textContent = place.name;
  link.href = detailLink(place, rooms[0], back);
  for (const room of rooms) {
    const a = document.createElement('a');
    a.href = detailLink(place, room, back);
    a.textContent = room;
    a.setAttribute('aria-label', '查看' + place.name + ' ' + room);
    card.querySelector('.tsl-room-links').append(a);
  }
  return card;
}

function render() {
  const back = rememberFilters();
  const grid = byId('places');
  grid.replaceChildren();
  grid.classList.toggle('tsl-list', listView);
  candidates = [];

  // 同一份筛选结果同时更新卡片、数字和随机选择，避免三者不一致。
  for (const place of PLACES) {
    const rooms = findRooms(place, query.value);
    if (rooms.length === 0) continue;
    grid.append(makeCard(place, rooms, back));
    for (const room of rooms) candidates.push({ place, room });
  }

  byId('result-count').textContent = grid.children.length + ' 处 · ' + candidates.length + ' 间';
  byId('no-results').hidden = candidates.length !== 0;
  byId('pick').disabled = candidates.length === 0;
  for (const button of areaButtons) {
    button.setAttribute('aria-pressed', button.dataset.area === area);
  }
  byId('tiles').setAttribute('aria-pressed', !listView);
  byId('rows').setAttribute('aria-pressed', listView);
  refreshHearts(); // 新生成的收藏按钮也要同步，函数在 favorites.js 中。
}

query.addEventListener('input', render);
byId('search-form').onsubmit = event => {
  event.preventDefault(); // 阻止表单提交导致刷新
  render();
  query.blur();
  byId('results').scrollIntoView({ block: 'start' });
};

for (const button of areaButtons) {
  button.onclick = () => {
    area = button.dataset.area;
    render();
  };
}
byId('tiles').onclick = () => { listView = false; render(); };
byId('rows').onclick = () => { listView = true; render(); };
byId('reset').onclick = () => {
  area = 'all';
  query.value = '';
  render();
  query.focus();
};

// 每个门牌机会相同。还有其他选择时，去掉刚刚选中的那一间。
function chooseRoom() {
  if (candidates.length === 0) return;
  const pool = candidates.length > 1 ? candidates.filter(item => item.room !== lastRoom) : candidates;
  const index = Math.floor(Math.random() * pool.length);
  const { place, room } = pool[index];
  lastRoom = room;
  byId('pick-area').textContent = place.area + ' · ' + place.name;
  byId('pick-room').textContent = room;
  byId('pick-go').href = detailLink(place, room, rememberFilters());
  byId('repick').hidden = candidates.length === 1;
}

byId('pick').onclick = () => {
  chooseRoom();
  byId('lottery').showModal();
};
byId('repick').onclick = chooseRoom;
byId('pick-go').onclick = () => byId('lottery').close();
render();
