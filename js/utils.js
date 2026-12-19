/* 冯发勇 · 公共工具与反馈提示。 */
function byId(id) {
  return document.getElementById(id);
}

// 连续操作只保留最新的一次提示，避免旧计时器提前关掉新消息。
let toastTimer;
function notify(message) {
  const bar = byId('toast');
  bar.textContent = message;
  bar.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    bar.hidden = true;
  }, 2400);
}

// 复制权限由浏览器决定，失败时保留完整原文。
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    notify('复制成功，可以发给同学了');
  } catch {
    // 部分浏览器不允许本地文件直接写入剪贴板，保留手动复制的机会。
    window.prompt(
      '浏览器未允许自动复制，请选中下方文字手动复制',
      text
    );
  }
}

// 详情复制和整份清单使用同一地址格式。
function roomText(place, room) {
  return place.area + ' · ' + place.name + ' ' + room;
}

// 仅用项目内的地点编号、门牌生成详情链接。检索词统一交由 URLSearchParams 编码。
function detailLink(place, room, from = '') {
  const params = new URLSearchParams({ id: place.id, room });
  if (from === 'saved') {
    params.set('from', 'saved');
  } else if (from) {
    params.set('back', from);
  }
  return 'detail.html?' + params.toString();
}
