/* 冯发勇 · 收藏功能在三个页面都可用。
 * 每条收藏记录形如 { id: 'zhixing', room: 'A210' }。
 * 以地点编号去重，保存时再核对门牌是否属于这个地点。
 */
const FAVORITES_KEY = 'cqwu.study.favorites.v1';
let saved = readSaved();

function readSaved() {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    const list = JSON.parse(raw || '[]');
    if (!Array.isArray(list)) return [];
    const valid = [];
    for (const item of list) {
      const place = PLACES.find(p => p.id === item?.id);
      if (!place || valid.some(entry => entry.id === place.id)) continue;
      const room = place.rooms.includes(item.room) ? item.room : place.rooms[0];
      valid.push({ id: place.id, room });
    }
    return valid;
  } catch {
    notify('暂时无法读取收藏，请检查浏览器设置');
    return [];
  }
}

// 先保存，再更新内存。若浏览器阻止写入，不能给出“已收藏”的错误提示。
function storeSaved(next) {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
    saved = next;
    return true;
  } catch {
    notify('未能保存，请允许本地存储或检查剩余空间');
    return false;
  }
}

function refreshHearts() {
  byId('fav-count').textContent = saved.length;
  byId('fav-count').hidden = saved.length === 0;
  for (const button of document.querySelectorAll('[data-save]')) {
    const place = PLACES.find(p => p.id === button.dataset.save);
    const active = saved.some(entry => entry.id === place.id);
    const label = (active ? '取消收藏' : '收藏') + place.name;
    button.setAttribute('aria-pressed', active);
    button.setAttribute('aria-label', label);
    button.title = label;
  }
}

// 事件委托：点到按钮里的心形路径时，也可以向上找到对应的按钮。
document.addEventListener('click', event => {
  const button = event.target.closest('button[data-save]');
  if (!button) return;
  const place = PLACES.find(p => p.id === button.dataset.save);
  const active = saved.some(item => item.id === place.id);
  const room = button.dataset.room || place.rooms[0];
  const next = active ? saved.filter(item => item.id !== place.id)
                      : [...saved, { id: place.id, room }];
  if (!storeSaved(next)) return;
  notify((active ? '已移除 ' : '已收藏 ') + place.name);
  renderSaved();
  if (byId('saved')) {
    const focusTarget = document.querySelector('#saved [data-save]') || document.querySelector('#no-saved a');
    focusTarget.focus({ preventScroll: true });
  }
});

// 仅收藏页有 #saved。首页和详情页只需刷新爱心与导航里的数量。
function renderSaved() {
  const container = byId('saved');
  if (container) {
    container.replaceChildren();
    byId('no-saved').hidden = saved.length > 0;
    byId('copy-all').hidden = saved.length === 0;
    byId('saved-count').textContent = saved.length + ' 处';
    for (const entry of saved) {
      const place = PLACES.find(p => p.id === entry.id);
      const row = document.createElement('article');
      row.className = 'ffy-item';
      row.innerHTML = `
        <img alt="">
        <div class="ffy-description">
          <p class="tsl-location">${icon('pin')}${place.area}</p>
          <h2><a>${place.name}</a></h2>
        </div>
        <label>常用门牌 <select aria-label="${place.name}常用门牌"></select></label>
        <a class="ffy-detail">查看详情${icon('right')}</a>
        <button class="ffy-heart" type="button" data-save="${place.id}">${icon('heart')}</button>`;
      setPhoto(row.querySelector('img'), place, 0);
      const select = row.querySelector('select');
      for (const room of place.rooms) select.add(new Option(room, room));
      select.value = entry.room;

      function updateLinks() {
        for (const link of row.querySelectorAll('a')) {
          link.href = detailLink(place, select.value, 'saved');
        }
      }
      updateLinks();
      select.onchange = () => {
        const next = saved.map(item => item.id === entry.id ? { ...item, room: select.value } : item);
        if (storeSaved(next)) {
          updateLinks();
          notify('已更新常用门牌');
        } else {
          select.value = saved.find(item => item.id === entry.id).room;
        }
      };
      container.append(row);
    }
  }
  refreshHearts();
}

if (byId('copy-all')) {
  byId('copy-all').onclick = () => {
    const lines = saved.map(item => {
      const place = PLACES.find(p => p.id === item.id);
      return roomText(place, item.room);
    });
    copyText('自习备选清单\n' + lines.join('\n') + '\n出发前请核实当天教室安排。');
  };
}

// 另一个标签页更改收藏，或者用户用浏览器的“后退”回到此页，重新读取状态。
function syncSaved() {
  saved = readSaved();
  renderSaved();
}
window.addEventListener('storage', event => {
  if (event.key === FAVORITES_KEY || event.key === null) syncSaved();
});
window.addEventListener('pageshow', event => {
  if (event.persisted) syncSaved();
});
renderSaved();
