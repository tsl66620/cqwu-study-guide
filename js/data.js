/*
 * 公共数据  |  冯发勇整理维护，三人共同核对。
 * 直接用 <script defer> 读取，双击 index.html 就能运行，不需要服务器。
 * 这里的分工是项目里的模块责任，各模块对应的文件见设计说明。
 */

// 学号作为字符串保存。色相约定为（学号末三位 × 57）对 360 取余。
const MEMBERS = [
  { name: '唐树林', studentId: '202458244032', prefix: 'tsl-', hue: 24,
    role: '组长；首页布局、搜索筛选、随机选室与整合' },
  { name: '徐佳', studentId: '202452844053', prefix: 'xj-', hue: 141,
    role: '详情页、图集与门牌切换、公共页面框架和图位组件' },
  { name: '冯发勇', studentId: '202458244030', prefix: 'ffy-', hue: 270,
    role: '收藏页、本地存储、门牌数据、公共工具与反馈样式' }
];

// 资料只说明门牌出现在公告中，不能据此推断现在有空座。
const SOURCES = {
  rooms: 'https://jxb.cqwu.edu.cn/article_428106.html',  // 2026-05-28
  today: 'https://jxb.cqwu.edu.cn/article_417548.html'   // 2025-11-28
};

// 按公告的三个区域分组。星湖的两栋教学楼合并展示，不擅自给门牌分楼层。
const PLACES = [
  {
    id: 'zhijin', area: '红河 A 区', name: '知津楼',
    keywords: '红河校区A区 zhijin zjl',
    rooms: ['B102', 'B103', 'B104', 'B105', 'B106'],
    tip: '五个门牌从 B102 连到 B106。先找 B 段，再按照门牌末两位核对教室。',
    pictures: ['01', '02']
  },
  {
    id: 'zhixing', area: '红河 B 区', name: '知行楼',
    keywords: '红河校区B区 zhixing zxl',
    rooms: ['A001', 'A004', 'A210', 'B210', 'A602', 'A603', 'A604', 'B603'],
    tip: 'A210 和 B210、A603 和 B603 的数字相同。约同学时，记得把前面的字母也发过去。',
    pictures: ['03', '04']
  },
  {
    id: 'xinghu', area: '星湖校区', name: '星湖一、二教楼',
    keywords: '星湖一教 星湖二教 第一教学楼 第二教学楼 一教楼 二教楼 xinghu xh',
    rooms: ['XJ1109', 'XJ1209', 'XJ2104', 'XJ2105', 'XJ2106', 'XJ2107'],
    tip: '这里合并列出星湖一、二教楼的门牌。查询时带上 XJ 前缀，进楼前再核对一次完整编号。',
    pictures: ['05', '06']
  }
];
