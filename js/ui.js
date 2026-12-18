/* 徐佳 · 公共界面组件与图位加载。
 * 图标使用内联 SVG 路径，离线时不依赖外部图标库或在线字体。
 */
const ICONS = {
  compass: '<circle cx="12" cy="12" r="9.5"/><path d="m16 8-2.4 5.6L8 16l2.4-5.6Z"/>',
  heart: '<path d="M20.7 5.8A5.5 5.5 0 0 0 12 7a5.5 5.5 0 0 0-8.7-1.2C.9 8.3 1.8 12 4 14.3L12 21l8-6.7c2.2-2.3 3.1-6 .7-8.5Z"/>',
  help: '<circle cx="12" cy="12" r="9.5"/><path d="M9.3 9a2.8 2.8 0 1 1 4.5 2.2c-1.1.8-1.8 1.1-1.8 2.4M12 17h.01"/>',
  map: '<path d="M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zm6-2v16m6-14v16"/>',
  search: '<circle cx="10.4" cy="10.4" r="7.5"/><path d="m16 16 5 5"/>',
  dice: '<rect x="3" y="3" width="18" height="18" rx="4" transform="rotate(-12 12 12)"/><path stroke-width="3.1" d="M7 9h.01M15 7h.01M12 12h.01M9 17h.01M17 15h.01"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/>',
  list: '<path d="M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
  right: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  left: '<path d="M20 12H4m7 7-7-7 7-7"/>',
  down: '<path d="m5 9 7 7 7-7"/>',
  info: '<circle cx="12" cy="12" r="9.5"/><path d="M12 16v-5M12 7.5h.01"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M4.5 16H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v.5"/>',
  door: '<path d="M3 21h18M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17M14 12h.1"/>'
};

function icon(key) {
  return `<svg class="tsl-icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[key]}</svg>`;
}

// 将三种个人色相传给 CSS。类名前缀已自带连字符。
for (const member of MEMBERS) {
  document.documentElement.style.setProperty('--' + member.prefix + 'hue', member.hue);
}

// 先替换图标占位，再挂载公告链接。
for (const item of document.querySelectorAll('[data-icon]')) {
  item.outerHTML = icon(item.dataset.icon);
}
for (const link of document.querySelectorAll('[data-link]')) {
  link.href = SOURCES[link.dataset.link];
}

// 原生 dialog 负责键盘焦点和 Esc 关闭，点遮罩也能退出。
for (const box of document.querySelectorAll('dialog')) {
  box.querySelector('[data-close]').onclick = () => box.close();
  box.addEventListener('click', event => {
    const rect = box.getBoundingClientRect();
    const outside = event.clientX < rect.left || event.clientX > rect.right ||
                    event.clientY < rect.top || event.clientY > rect.bottom;
    if (outside && event.target === box) box.close();
  });
}

byId('guide').onclick = () => byId('guide-box').showModal();
// 页脚直接定位到指南中的第一条资料链接。
byId('sources').onclick = () => {
  byId('guide-box').showModal();
  byId('guide-box').querySelector('a').focus();
};

// 图位规则：六张插画原始尺寸均为 724 × 362。换用其他尺寸的同名实拍 JPG 即可。
function setPhoto(image, place, index, caption) {
  image.onload = () => {
    const illustration = image.naturalWidth === 724 && image.naturalHeight === 362;
    const label = illustration ? '插画示意' : '地点照片';
    image.alt = place.name + label + '，第 ' + (index + 1) + ' 张';
    if (caption) caption.textContent = label;
  };
  // 移除加载回调，避免回退插画触发原图的图注逻辑。
  image.onerror = () => {
    image.onerror = null;
    image.onload = null;
    image.src = 'images/campus.webp';
    image.alt = '原图未能加载，显示校园插画';
    if (caption) caption.textContent = '校园插画 · 原图缺失';
  };
  image.src = 'images/' + place.pictures[index] + '.jpg';
}
