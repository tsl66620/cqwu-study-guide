/* 徐佳 · 使用一个详情页展示多处地点。 */
const params = new URLSearchParams(location.search);
// 直接双击详情文件时默认展示第一处，带错误编号时再提示地点无效。
const id = params.get('id') || PLACES[0].id;
const current = PLACES.find(place => place.id === id);
const fromSaved = params.get('from') === 'saved';
const back = new URLSearchParams(params.get('back') || '');

if (fromSaved) {
  byId('return').href = 'favorites.html';
  byId('return').lastChild.textContent = '返回我的收藏';
} else {
  // 只拼接查询参数，不把外来网址直接用作链接。
  byId('return').href = 'index.html' + (back.size ? '?' + back.toString() : '') + '#results';
}

if (!current) {
  byId('invalid').hidden = false;
  byId('here').textContent = '未找到';
  document.querySelector('.xj-notes').hidden = true;
  byId('more').hidden = true;
} else {
  showDetail(current);
}

function showDetail(place) {
  byId('details').hidden = false;
  document.title = place.name + ' · 重庆文理学院校园自习点指南';
  byId('title').textContent = place.name;
  byId('here').textContent = place.name;
  byId('area').textContent = place.area;
  byId('tip').textContent = place.tip;
  byId('total').textContent = '共 ' + place.rooms.length + ' 间';
  byId('save-place').dataset.save = place.id;

  // 地址栏的门牌要在本区域内，防止把别处的门牌显示在这里。
  const requested = params.get('room');
  let room = place.rooms.includes(requested) ? requested : place.rooms[0];
  if (requested && requested !== room) notify('门牌与地点不符，已选中本处首个门牌');

  function selectRoom(value) {
    room = value;
    for (const button of byId('doors').children) {
      button.setAttribute('aria-pressed', button.textContent === room);
    }
    byId('save-place').dataset.room = room;
    params.set('room', room);
    try {
      history.replaceState(null, '', location.pathname + '?' + params.toString());
    } catch {
      // 禁用历史记录写入时仍可选门牌、复制和收藏。
    }
  }

  for (const code of place.rooms) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = code;
    button.onclick = () => selectRoom(code);
    byId('doors').append(button);
  }
  selectRoom(room);
  refreshHearts();
  byId('copy').onclick = () => copyText(roomText(place, room));

  // 步长为 1 是下一张，-1 是上一张。先加总数可避免 JS 负余数。
  let index = 0;
  function turn(step) {
    const length = place.pictures.length;
    index = (index + step + length) % length;
    setPhoto(byId('photo'), place, index, byId('caption'));
    byId('picture-index').textContent = (index + 1) + ' / ' + length;
  }
  document.querySelector('.xj-prev').onclick = () => turn(-1);
  document.querySelector('.xj-next').onclick = () => turn(1);
  const gallery = document.querySelector('.xj-gallery');
  gallery.onkeydown = event => {
    if (event.key === 'ArrowRight') turn(1);
    if (event.key === 'ArrowLeft') turn(-1);
  };
  // CSS 把纵向滚动与双指缩放留给浏览器，图库只处理明显的单指横滑。
  let start;
  gallery.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  });
  gallery.addEventListener('touchcancel', () => { start = null; });
  gallery.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) turn(dx > 0 ? -1 : 1);
  });
  turn(0);

  // 使用原生 details/summary，键盘按 Enter 也能操作。展开一条时收起其余条目。
  const notes = document.querySelectorAll('.xj-notes details');
  for (const item of notes) {
    item.ontoggle = () => {
      if (!item.open) return;
      for (const other of notes) {
        if (other !== item) other.open = false;
      }
    };
  }

  for (const other of PLACES) {
    if (other.id === place.id) continue;
    const link = document.createElement('a');
    link.href = detailLink(other, other.rooms[0], fromSaved ? 'saved' : back.toString());
    link.innerHTML = `<img alt=""><span>${other.name}<small>${other.area} · ${other.rooms.length} 间</small></span>${icon('right')}`;
    setPhoto(link.querySelector('img'), other, 0);
    byId('others').append(link);
  }
}
