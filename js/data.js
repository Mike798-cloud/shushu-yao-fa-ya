/* ============================================================
   《树树要发芽》剧情数据（数据驱动，渲染器只读本文件）
   节点 A1–A12 为开发锚点，玩家不可见。
   ============================================================ */

/* ---- 图片路径 ---- */
const IMG = {
  cover:"assets/img/cover2.jpg", phoneAshu:"assets/img/phone_ashu.jpg",
  phoneMom:"assets/img/phone_mom.jpg", dinner:"assets/img/dinner2.jpg",
  room:"assets/img/room_ashu.jpg", market:"assets/img/market2.jpg",
  hands:"assets/img/hands_mom.jpg", repair:"assets/img/repair2.jpg",
  artroom:"assets/img/artroom2.jpg", sprout:"assets/img/sprout2.jpg",
  linxiao:"assets/img/linxiao.jpg", classmates:"assets/img/classmates.jpg",
  aunt:"assets/img/aunt.jpg", store:"assets/img/store2.jpg",
  rain:"assets/img/rain2.jpg", clinic:"assets/img/clinic2.jpg",
  station:"assets/img/station2.jpg", exhibit:"assets/img/exhibit2.jpg",
  future:"assets/img/future.jpg", oldphoto:"assets/img/oldphoto.jpg",
  city:"assets/img/city.jpg", money:"assets/img/money.jpg",
  sketchbook:"assets/img/sketchbook.jpg", night:"assets/img/night_window.jpg",
  pAshu:"assets/img/portrait_ashu.jpg", pMom:"assets/img/portrait_mom.jpg", pLin:"assets/img/portrait_linxiao.jpg",
  pDad:"assets/img/portrait_dad.jpg", pBro:"assets/img/portrait_brother.jpg"
};

/* ---- 联系人（头像色块 + 名称） ---- */
const C = {
  ashu:{n:"阿树",c:"#5d7a4a",w:"树"},
  mom:{n:"妈妈",c:"#9c5a3c",w:"琴"},
  dad:{n:"爸爸",c:"#43584f",w:"山"},
  brother:{n:"哥",c:"#7a6a9c",w:"磊"},
  linxiao:{n:"半扇门",c:"#5a7a9c",w:"晓"},
  pang:{n:"小胖",c:"#8a6a3c",w:"胖"},
  ma:{n:"马老师",c:"#3c5a78",w:"芸"},
  aunt:{n:"姑姑",c:"#7a5a4a",w:"芳"},
  liu:{n:"刘叔",c:"#5a6a5a",w:"刘"},
  group:{n:"一家人",c:"#6b7280",w:"家"},
  vendor:{n:"摊位群",c:"#7a7a5a",w:"摊"},
  carrier:{n:"运营商",c:"#3c78d8",w:"营"},
  bank:{n:"银行",c:"#c0504d",w:"银"},
  express:{n:"快递驿站",c:"#b9772e",w:"递"},
  wteam:{n:"微信团队",c:"#576b95",w:"微"},
  sub:{n:"订阅号消息",c:"#8a8a8a",w:"阅"},
  sys:{n:"",c:"transparent",w:""}
};

/* ---- 快捷构造消息 ---- */
const M = (f,a,b,c)=> (a==="text"||a==="img"||a==="voice") ? {f,t:a,x:b,d:c||""} : {f,t:"text",x:a,d:b||""};
const IM = (f,x,d)=>M(f,"img",x,d);
const V = (f,dur,d)=>M(f,"voice",dur,d);

/* ---- 精致矢量图标（真实系统质感，渐变圆角底 + 白色符号） ---- */
const ICONS = {
  wechat:'<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="gW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1bd06b"/><stop offset="1" stop-color="#07a84f"/></linearGradient></defs><rect width="48" height="48" rx="11" fill="url(#gW)"/><ellipse cx="19" cy="20" rx="12.5" ry="10.5" fill="#fff"/><circle cx="14.5" cy="19" r="1.7" fill="#07a84f"/><circle cx="23.5" cy="19" r="1.7" fill="#07a84f"/><ellipse cx="30" cy="29" rx="10.5" ry="8.6" fill="#fff"/><circle cx="26.5" cy="28.5" r="1.5" fill="#07a84f"/><circle cx="33.5" cy="28.5" r="1.5" fill="#07a84f"/></svg>',
  moments:'<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="gMo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b8def"/><stop offset="1" stop-color="#7a5af5"/></linearGradient></defs><rect width="48" height="48" rx="11" fill="url(#gMo)"/><circle cx="24" cy="24" r="13" fill="none" stroke="#fff" stroke-width="3"/><path d="M24 14l2.4 5.6L32 22l-5.6 2.4L24 30l-2.4-5.6L16 22l5.6-2.4z" fill="#fff"/></svg>',
  phone:'<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="gP" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34e08a"/><stop offset="1" stop-color="#12b566"/></linearGradient></defs><rect width="48" height="48" rx="11" fill="url(#gP)"/><path d="M17 13.5c-1.4 0-2.6 1.1-2.7 2.5-.4 8.4 6.3 16.4 14.7 16.9 1.4.1 2.6-1 2.8-2.4l.4-3.2c.1-1-.5-1.9-1.5-2.2l-3.4-1.1c-1-.3-2 0-2.7.7l-1.2 1.2c-3-1.6-5.2-3.8-6.7-6.8l1.2-1.2c.7-.7 1-1.7.7-2.7l-1.1-3.3c-.3-1-1.2-1.6-2.2-1.5z" fill="#fff"/></svg>',
  sms:'<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="gS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4d90ff"/><stop offset="1" stop-color="#2563eb"/></linearGradient></defs><rect width="48" height="48" rx="11" fill="url(#gS)"/><rect x="12" y="16" width="24" height="17" rx="3" fill="#fff"/><path d="M12.5 17.5L24 26l11.5-8.5" fill="none" stroke="#2563eb" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  browser:'<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="gB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#29b6f6"/><stop offset="1" stop-color="#0288d1"/></linearGradient></defs><rect width="48" height="48" rx="11" fill="url(#gB)"/><circle cx="24" cy="24" r="11.5" fill="none" stroke="#fff" stroke-width="2.6"/><ellipse cx="24" cy="24" rx="5" ry="11.5" fill="none" stroke="#fff" stroke-width="2.2"/><line x1="12.5" y1="24" x2="35.5" y2="24" stroke="#fff" stroke-width="2.2"/></svg>',
  album:'<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="gA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbbf24"/><stop offset="1" stop-color="#f57c1f"/></linearGradient></defs><rect width="48" height="48" rx="11" fill="url(#gA)"/><rect x="12" y="15" width="24" height="19" rx="3" fill="#fff"/><circle cx="18" cy="21" r="2.2" fill="#f57c1f"/><path d="M14 32l6.5-7 4.5 4.8 3-3.3L34 32z" fill="#f57c1f"/></svg>',
  music:'<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="gMu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6b9d"/><stop offset="1" stop-color="#f43f5e"/></linearGradient></defs><rect width="48" height="48" rx="11" fill="url(#gMu)"/><path d="M31 14L20 16.5V30a4.5 4.5 0 10-2.5 4V20l11-2.4v9.4a4.5 4.5 0 10-2.5 4V14z" fill="#fff"/></svg>',
  mini:'<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><rect width="48" height="48" rx="11" fill="#f2f4f8"/><rect x="13" y="13" width="9" height="9" rx="2.5" fill="#33b86c"/><rect x="26" y="13" width="9" height="9" rx="2.5" fill="#f5a623"/><rect x="13" y="26" width="9" height="9" rx="2.5" fill="#4a90e2"/><rect x="26" y="26" width="9" height="9" rx="2.5" fill="#e85a5a"/></svg>',
  memo:'<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="gMe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fcd34d"/><stop offset="1" stop-color="#f59e0b"/></linearGradient></defs><rect width="48" height="48" rx="11" fill="url(#gMe)"/><rect x="15" y="13" width="18" height="22" rx="2.5" fill="#fff"/><line x1="19" y1="20" x2="29" y2="20" stroke="#f59e0b" stroke-width="2" stroke-linecap="round"/><line x1="19" y1="25" x2="29" y2="25" stroke="#f59e0b" stroke-width="2" stroke-linecap="round"/><line x1="19" y1="30" x2="25" y2="30" stroke="#f59e0b" stroke-width="2" stroke-linecap="round"/></svg>',
  settings:'<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="gSe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7b8794"/><stop offset="1" stop-color="#4b5563"/></linearGradient></defs><rect width="48" height="48" rx="11" fill="url(#gSe)"/><path d="M24 16a8 8 0 100 16 8 8 0 000-16zm0 5a3 3 0 110 6 3 3 0 010-6z" fill="#fff"/><path d="M22.5 12h3l.6 3.1a9.6 9.6 0 012.3 1.3l2.9-1.3 2.1 2.1-1.3 2.9a9.6 9.6 0 011.3 2.3l3.1.6v3l-3.1.6a9.6 9.6 0 01-1.3 2.3l1.3 2.9-2.1 2.1-2.9-1.3a9.6 9.6 0 01-2.3 1.3L25.5 36h-3l-.6-3.1a9.6 9.6 0 01-2.3-1.3l-2.9 1.3-2.1-2.1 1.3-2.9a9.6 9.6 0 01-1.3-2.3L12 25.1v-3l3.1-.6a9.6 9.6 0 011.3-2.3l-1.3-2.9 2.1-2.1 2.9 1.3a9.6 9.6 0 012.3-1.3z" fill="#fff" opacity="0.55"/></svg>',
  map:'<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="gMa" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#34d399"/><stop offset="1" stop-color="#0ea5e9"/></linearGradient></defs><rect width="48" height="48" rx="11" fill="url(#gMa)"/><path d="M14 16l7-2.5 7 2.5 7-2.5v18l-7 2.5-7-2.5-7 2.5z" fill="#fff"/><line x1="21" y1="13.5" x2="21" y2="32" stroke="#0ea5e9" stroke-width="2"/><line x1="28" y1="16" x2="28" y2="34.5" stroke="#0ea5e9" stroke-width="2"/></svg>',
  clock:'<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="gCl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3a3c"/><stop offset="1" stop-color="#1c1c1e"/></linearGradient></defs><rect width="48" height="48" rx="11" fill="url(#gCl)"/><circle cx="24" cy="24" r="13" fill="#fff"/><path d="M24 15v9l6.5 4" stroke="#1c1c1e" stroke-width="2.2" stroke-linecap="round" fill="none"/><circle cx="24" cy="24" r="1.4" fill="#1c1c1e"/></svg>',
  weather:'<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="gWt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4aa3ff"/><stop offset="1" stop-color="#1e6fe0"/></linearGradient></defs><rect width="48" height="48" rx="11" fill="url(#gWt)"/><circle cx="19" cy="18" r="6" fill="#ffd54a"/><path d="M20 33a6 6 0 011-11.9 8 8 0 0115.2 2.4A5.5 5.5 0 0135 33z" fill="#fff"/></svg>',
  calc:'<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="gCa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b5563"/><stop offset="1" stop-color="#1f2937"/></linearGradient></defs><rect width="48" height="48" rx="11" fill="url(#gCa)"/><rect x="13" y="11" width="22" height="8" rx="2" fill="#fff" opacity="0.85"/><g fill="#fff"><circle cx="16.5" cy="25" r="1.8"/><circle cx="24" cy="25" r="1.8"/><circle cx="31.5" cy="25" r="1.8"/><circle cx="16.5" cy="32" r="1.8"/><circle cx="24" cy="32" r="1.8"/><rect x="29.7" y="29.7" width="3.6" height="8.2" rx="1.8" fill="#ff9f0a"/></g></svg>',
  pay:'<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="gPa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbbf24"/><stop offset="1" stop-color="#ea580c"/></linearGradient></defs><rect width="48" height="48" rx="11" fill="url(#gPa)"/><rect x="12" y="15" width="24" height="18" rx="3" fill="#fff"/><circle cx="31" cy="24" r="3" fill="#ea580c"/><path d="M21 21h7M21 27h7" stroke="#ea580c" stroke-width="2" stroke-linecap="round"/></svg>',
  shop:'<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="gSh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fb923c"/><stop offset="1" stop-color="#f97316"/></linearGradient></defs><rect width="48" height="48" rx="11" fill="url(#gSh)"/><path d="M15 16h19l-2 11a2 2 0 01-2 1.7H19a2 2 0 01-2-1.7z" fill="#fff"/><path d="M19.5 31a2.5 2.5 0 100 5 2.5 2.5 0 000-5zm10 0a2.5 2.5 0 100 5 2.5 2.5 0 000-5zM16.5 13.5L15 16" stroke="#fff" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg>',
  "switch":'<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><circle cx="24" cy="24" r="20" fill="rgba(255,255,255,0.16)"/><path d="M15 20a10 10 0 0116-4l3 3M33 28a10 10 0 01-16 4l-3-3" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M34 14v5h-5M14 34v-5h5" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>'
};

/* 设置页专用：白色单色线性图标（24x24，渲染在彩色圆角方块内） */
const SET_ICONS = {
  wifi:'<svg viewBox="0 0 24 24" fill="#fff"><path d="M12 18.5a1.8 1.8 0 100 3.6 1.8 1.8 0 000-3.6zM12 12c2.4 0 4.6.9 6.3 2.4l-1.5 1.6a7 7 0 00-9.6 0L5.7 14.4A8.9 8.9 0 0112 12zm0-4.5c3.6 0 6.9 1.4 9.4 3.7l-1.5 1.6a11.5 11.5 0 00-15.8 0L2.6 11.2A13.4 13.4 0 0112 7.5z"/></svg>',
  bluetooth:'<svg viewBox="0 0 24 24" fill="#fff"><path d="M12 2l-1 1v6.6L7.4 6 6 7.4 10.6 12 6 16.6 7.4 18l3.6-3.6V21l1 1 5-5-3.6-5L17 6l-5-4zm1 3.8l1.2 1.2L13 8.2V5.8zm0 10l1.2 1.2L13 18.2v-2.4z"/></svg>',
  moon:'<svg viewBox="0 0 24 24" fill="#fff"><path d="M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z"/></svg>',
  display:'<svg viewBox="0 0 24 24" fill="#fff"><path d="M3 5h18a1 1 0 011 1v10a1 1 0 01-1 1h-7v2h2v2H8v-2h2v-2H3a1 1 0 01-1-1V6a1 1 0 011-1zm1 2v8h16V7H4z"/></svg>',
  battery:'<svg viewBox="0 0 24 24" fill="#fff"><path d="M4 8h14a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1V9a1 1 0 011-1zm16 2v4h2v-4h-2zM6 10v4h9v-4H6z"/></svg>',
  bell:'<svg viewBox="0 0 24 24" fill="#fff"><path d="M12 2a2 2 0 00-2 2v.4A7 7 0 005 11v3l-1.5 2.5h17L19 14v-3a7 7 0 00-5-6.6V4a2 2 0 00-2-2zm-2 17a2 2 0 004 0h-4z"/></svg>',
  phone:'<svg viewBox="0 0 24 24" fill="#fff"><path d="M8 2h8a2 2 0 012 2v16a2 2 0 01-2 2H8a2 2 0 01-2-2V4a2 2 0 012-2zm0 2v14h8V4H8zm4 13a1 1 0 100 2 1 1 0 000-2z"/></svg>',
  network:'<svg viewBox="0 0 24 24" fill="#fff"><path d="M4 18h2v2H4v-2zm4-3h2v5H8v-5zm4-4h2v9h-2v-9zm4-4h2v13h-2V7zm4-4h2v17h-2V3z"/></svg>',
  font:'<svg viewBox="0 0 24 24" fill="#fff"><path d="M12 4l6 16h-2.3l-1.3-3.6H9.6L8.3 20H6L12 4zm-1.4 10.4h2.8L12 9.7l-1.4 4.7z"/></svg>'
};

/* ---- 微信内线性图标（24x24，stroke 风格，颜色随 currentColor） ---- */
const WX_ICONS = {
  moments:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.2"/><circle cx="12" cy="12" r="0.6" fill="currentColor"/></svg>',
  video:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3z"/></svg>',
  scan:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 8V5a1 1 0 011-1h3M16 4h3a1 1 0 011 1v3M20 16v3a1 1 0 01-1 1h-3M8 20H5a1 1 0 01-1-1v-3"/><line x1="4" y1="12" x2="20" y2="12"/></svg>',
  mini:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="4" y="4" width="7" height="7" rx="1.6"/><rect x="13" y="4" width="7" height="7" rx="1.6"/><rect x="4" y="13" width="7" height="7" rx="1.6"/><rect x="13" y="13" width="7" height="7" rx="1.6"/></svg>',
  service:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  paycode:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="4" y="4" height="16" width="7" rx="1.4"/><rect x="13" y="4" width="7" height="7" rx="1.4"/><rect x="13" y="13" width="7" height="7" rx="1.4"/></svg>',
  wallet:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="6" width="18" height="13" rx="2.2"/><path d="M3 10h18M16 14h2"/></svg>',
  bill:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="9" y1="12" x2="15" y2="12"/></svg>',
  card:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.2"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
  fav:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 4l2.3 4.6 5.1.8-3.7 3.6.9 5.1L12 15.7 7.4 18.1l.9-5.1L4.6 9.4l5.1-.8z"/></svg>',
  settings:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 00-.1-1.2l2-1.5-2-3.4-2.4 1a7 7 0 00-2-1.2L14 3h-4l-.5 2.7a7 7 0 00-2 1.2l-2.4-1-2 3.4 2 1.5A7 7 0 005 12c0 .4 0 .8.1 1.2l-2 1.5 2 3.4 2.4-1a7 7 0 002 1.2L10 21h4l.5-2.7a7 7 0 002-1.2l2.4 1 2-3.4-2-1.5c.1-.4.1-.8.1-1.2z"/></svg>',
  shop:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 9l1-4h14l1 4M4 9v10h16V9M4 9h16"/><path d="M9 19v-5h6v5"/></svg>',
  contacts:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><circle cx="12" cy="9" r="3.4"/><path d="M5 20a7 7 0 0114 0"/></svg>',
  compass:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg>',
  camera:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 011 1v9a1 1 0 01-1 1H4a1 1 0 01-1-1V9a1 1 0 011-1z"/><circle cx="12" cy="13" r="3.2"/></svg>',
  chat:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 5h16v11H9l-4 3v-3H4z"/></svg>'
};

/* ---- 桌面独立 App（朋友圈/小程序/钱包/购物已收进微信，不在桌面） ---- */
const APPS = {
  ashu:[
    {id:"wechat",n:"微信"},{id:"phone",n:"电话"},{id:"sms",n:"短信"},
    {id:"browser",n:"浏览器"},{id:"album",n:"相册"},{id:"music",n:"音乐"},
    {id:"memo",n:"备忘录"},{id:"settings",n:"设置"},{id:"map",n:"地图"},
    {id:"clock",n:"时钟"},{id:"weather",n:"天气"},{id:"calc",n:"计算器"}
  ],
  mom:[
    {id:"wechat",n:"微信"},{id:"phone",n:"电话"},{id:"sms",n:"短信"},
    {id:"browser",n:"浏览器"},{id:"album",n:"相册"},{id:"music",n:"音乐"},
    {id:"memo",n:"备忘录"},{id:"settings",n:"设置"},{id:"map",n:"地图"},
    {id:"clock",n:"时钟"},{id:"weather",n:"天气"},{id:"calc",n:"计算器"}
  ]
};

/* ---- 常驻通用内容（与剧情无关的 App，保证处处可点） ---- */
const COMMONS = {
  ashu:{
    settings:{rows:[
      {ic:"wifi",c:"#576b95",l:"无线局域网",v:"已连接"},
      {ic:"bluetooth",c:"#3c78d8",l:"蓝牙",v:"开启"},
      {ic:"moon",c:"#5d6d7e",l:"深色模式",sw:true},
      {ic:"display",c:"#8a6a3c",l:"显示与亮度"},
      {ic:"battery",c:"#5d7a4a",l:"电池",v:"低电量模式"},
      {ic:"bell",c:"#b9772e",l:"通知"},
      {ic:"phone",c:"#6b7280",l:"关于本机",v:"iPhone"}
    ]},
    music:{songs:[
      {t:"夜空中最亮的星",a:"逃跑计划",c:IMG.night,dur:252,ly:["能否听清","那仰望的人","心底的孤独和叹息"]},
      {t:"理想三旬",a:"陈鸿宇",c:IMG.sketchbook,dur:210,ly:["雨后有车驶来","驶过暮色苍白","旧铁皮往南开"]},
      {t:"阿树的demo",a:"李树",c:IMG.sprout,dur:198,ly:["小树苗","慢慢长","总有一天","能摸到光"]}
    ]},
    map:{placeholder:"临江市 · 老城区"},
    clock:{world:[["北京","09:00"],["上海","09:00"],["东京","10:00"],["伦敦","01:00"]],
      alarms:[{t:"07:00",label:"起床",on:true},{t:"22:30",label:"睡觉",on:false}]},
    weather:{now:{t:24,cond:"多云",hi:27,lo:21},
      days:[["今天","多云",27,21],["明天","小雨",25,20],["周三","晴",28,22],["周四","多云",26,21]]},
    calc:{},
    shop:{goods:[
      {id:"g1",img:IMG.artroom,title:"专业水彩颜料套装 24色 学生入门",price:86,old:128,sold:1200,spec:["12色","24色","36色"]},
      {id:"g2",img:IMG.sketchbook,title:"160g 速写本 100张 不易透色",price:18.5,old:25,sold:3400,spec:["1本","3本装","5本装"]},
      {id:"g3",img:IMG.sprout,title:"素描铅笔套装 专业绘图",price:32,old:45,sold:2600,spec:["基础6支","进阶12支"]}
    ]},
    wechat:{threads:[
      {id:"wteam",unread:0,msgs:[M("wteam","text","你的账号在新设备登录，如非本人操作请及时修改密码。","系统")]},
      {id:"sub",unread:1,msgs:[M("sub","text","【美术高考】本周色彩静物技巧更新，点击查看。","订阅号")]},
      {id:"pang",unread:0,msgs:[
        M("pang","晚上上分不"),M("ashu","作业没写完，再说"),M("pang","行吧")
      ]}
    ]},
    moments:{cover:IMG.room,list:[
      {who:"pang",text:"食堂今天的鸡腿居然没糊，难得",imgs:[IMG.classmates],time:"2小时前",likes:["linxiao"],comments:[{f:"linxiao",x:"你要求真低"}]},
      {who:"linxiao",text:"练了一下午的线条，手快废了",imgs:[IMG.sketchbook],time:"5小时前",likes:["pang","ashu"]},
      {who:"group",text:"周末记得回家吃饭",imgs:[IMG.dinner],time:"昨天",likes:["ashu"]}
    ]},
    phone:{calls:[
      {n:"妈妈",type:"语音通话",t:"今天 17:52",missed:true},
      {n:"快递驿站",type:"呼入",t:"昨天 14:20",missed:false},
      {n:"小胖",type:"语音通话",t:"周三 21:10",missed:false}
    ]},
    sms:{threads:[
      {id:"carrier",msgs:[M("carrier","text","【验证码】您的验证码为 4732，5 分钟内有效，请勿泄露。","10:12")]},
      {id:"express",msgs:[M("express","text","您的包裹已到达小区东门驿站，取件码 8-3-21。","昨天")]}
    ]},
    browser:{history:["水彩静物调色教程","近三年省赛题目","临江市到画室公交"],pages:[
      {h:"色彩静物入门：调色的基本顺序",s:"先铺大色块、再压暗部、最后提亮，注意环境色的相互影响。",u:"美术学习网"},
      {h:"本省美术类省赛报名须知",s:"报名需由学校统一组织，提交作品与报名表，具体截止时间以学校通知为准。",u:"省教育考试院"}
    ]},
    album:{folders:[
      {n:"截图",c:IMG.classmates,photos:[IMG.classmates,IMG.room]},
      {n:"存的画",c:IMG.sprout,photos:[IMG.sprout,IMG.sketchbook,IMG.artroom]}
    ]},
    mini:{list:[
      {id:"bus",n:"乘车码",c:"#3c78d8",open:"qrcode"},
      {id:"ledger",n:"记账本",c:"#b9772e",open:"ledger"},
      {id:"draw",n:"画画",c:"#8a5a9c",open:"web",kind:"draw"},
      {id:"parcel",n:"快递",c:"#5a6b7e",open:"web",kind:"parcel"},
      {id:"health",n:"健康",c:"#c95a5a",open:"web",kind:"health"},
      {id:"grocery",n:"买菜",c:"#5d7a4a",open:"web",kind:"grocery"}
    ]},
    pay:{balance:126.5,bills:[
      {n:"楼下便利店",t:"今天 21:40",a:"-8.50"},
      {n:"画材店 铅笔",t:"昨天 17:05",a:"-36.00"},
      {n:"小胖 转账",t:"周二 12:30",a:"+20.00"}
    ]},
    memo:{notes:[
      {t:"值日",p:"周五轮到我擦画板，别忘了",d:"今天"},
      {t:"买材料",p:"白色颜料快用完，下次补一支",d:"昨天"},
      {t:"公交",p:"去画室坐 12 路，倒数第二站下",d:"上周"}
    ]},
    fav:{items:[
      {id:"f1",type:"link",t:"色彩静物调色的基本顺序",src:"美术学习网"},
      {id:"f2",type:"img",t:"林晓寄来的小树苗",img:IMG.sprout},
      {id:"f3",type:"link",t:"省赛报名流程和要交的材料",src:"省教育考试院"},
      {id:"f4",type:"note",t:"画室地址：12 路倒数第二站，红铁门二楼"},
      {id:"f5",type:"img",t:"家里的晚饭",img:IMG.dinner},
      {id:"f6",type:"link",t:"160g 速写本哪个不透色",src:"画材测评"}
    ]},
    card:{items:[
      {id:"c1",type:"coupon",t:"满 100 减 15",shop:"青竹画材",sub:"全场画材可用",exp:"有效期至 12.31",c:"#3c78d8"},
      {id:"c2",type:"member",t:"便利店会员卡",shop:"楼下便利店",sub:"积分 326",c:"#5d7a4a"},
      {id:"c3",type:"voucher",t:"集训减免凭证",shop:"学校代办",sub:"贫困生减免 400 元",plot:true,c:"#c95a5a"},
      {id:"c4",type:"coupon",t:"公交次卡",shop:"临江公交",sub:"剩余 12 次",c:"#b9772e"}
    ]}
  },
  mom:{
    settings:{rows:[
      {ic:"font",c:"#b9772e",l:"字体大小",v:"超大"},
      {ic:"bell",c:"#b9772e",l:"来电铃声",v:"默认"},
      {ic:"network",c:"#576b95",l:"蜂窝网络"},
      {ic:"battery",c:"#5d7a4a",l:"电池",v:"正常"},
      {ic:"phone",c:"#6b7280",l:"关于本机",v:"iPhone"}
    ]},
    music:{songs:[
      {t:"夫妻双双把家还",a:"黄梅戏",c:IMG.oldphoto,dur:205,ly:["树上的鸟儿成双对","绿水青山带笑颜"]},
      {t:"女驸马",a:"黄梅戏",c:IMG.market,dur:220,ly:["为救李郎离家园","谁料皇榜中状元"]},
      {t:"小城故事",a:"邓丽君",c:IMG.city,dur:188,ly:["小城故事多","充满喜和乐"]}
    ]},
    map:{placeholder:"临江市"},
    clock:{world:[["北京","09:00"],["上海","09:00"],["东京","10:00"],["伦敦","01:00"]],
      alarms:[{t:"04:00",label:"出摊",on:true},{t:"06:30",label:"收摊",on:true}]},
    weather:{now:{t:24,cond:"多云",hi:27,lo:21},
      days:[["今天","多云",27,21],["明天","小雨",25,20],["周三","晴",28,22],["周四","多云",26,21]]},
    calc:{},
    shop:{goods:[
      {id:"m1",img:IMG.oldphoto,title:"防蓝光老花镜 轻便不易压鼻",price:25,old:39,sold:5600,spec:["100度","200度","300度"]},
      {id:"m2",img:IMG.market,title:"家用不锈钢蒸锅 双层",price:69,old:99,sold:2100,spec:["26cm","28cm","30cm"]},
      {id:"m3",img:IMG.store,title:"护腰保暖带 加绒",price:39,old:59,sold:1800,spec:["M","L","XL"]}
    ]},
    wechat:{threads:[
      {id:"vendor",unread:0,msgs:[
        M("vendor","text","明天豆腐还是老样子，三十板，别送晚了。","摊位群"),
        M("mom","收到，凌晨四点准到")
      ]},
      {id:"aunt",unread:0,msgs:[M("aunt","text","桂琴，天凉了腰注意保暖。","昨天")]},
      {id:"wteam",unread:0,msgs:[M("wteam","text","欢迎使用微信，点击查看支付安全提示。","系统")]}
    ]},
    moments:{cover:IMG.market,list:[
      {who:"aunt",text:"秋燥多喝银耳汤，姐妹们记得照顾自己",imgs:[IMG.market],time:"3小时前",likes:["mom"],comments:[{f:"mom",x:"回头我也煮点"}]},
      {who:"vendor",text:"今天的嫩豆腐卖得快，收摊喽",imgs:[IMG.store],time:"6小时前",likes:["aunt","mom"]},
      {who:"liu",text:"老地方修车，天冷电瓶容易亏电",imgs:[IMG.repair],time:"昨天",likes:["mom"]}
    ]},
    phone:{calls:[
      {n:"姑姑",type:"语音通话",t:"今天 20:15",missed:false},
      {n:"陌生号码",type:"呼入",t:"昨天 09:30",missed:true},
      {n:"刘叔",type:"语音通话",t:"周二 16:40",missed:false}
    ]},
    sms:{threads:[
      {id:"bank",msgs:[M("bank","text","您尾号 3271 的账户支出 60.00 元，余额 842.30 元。","今天")]},
      {id:"carrier",msgs:[M("carrier","text","您本月国内流量已使用 80%，如需加油包请回复 1。","昨天")]}
    ]},
    browser:{history:["家常豆腐怎么做好吃","腰椎间盘突出注意事项","临江市下周天气","超市招工信息"],pages:[
      {h:"腰椎不好的人日常要注意什么",s:"避免久站久坐和弯腰搬重物，注意腰部保暖，症状加重应及时就医。",u:"健康科普"},
      {h:"家常豆腐的做法",s:"豆腐切块煎至两面金黄，加青椒木耳同炒，简单下饭。",u:"家常菜大全"}
    ]},
    album:{folders:[
      {n:"家里",c:IMG.dinner,photos:[IMG.dinner,IMG.city]},
      {n:"老照片",c:IMG.oldphoto,photos:[IMG.oldphoto]}
    ]},
    mini:{list:[
      {id:"grocery",n:"买菜",c:"#5d7a4a",open:"web",kind:"grocery"},
      {id:"ledger",n:"记账本",c:"#b9772e",open:"ledger"},
      {id:"job",n:"招工",c:"#5a6b7e",open:"web",kind:"job"},
      {id:"health",n:"健康",c:"#c95a5a",open:"web",kind:"health"},
      {id:"parcel",n:"快递",c:"#b9772e",open:"web",kind:"parcel"},
      {id:"bus",n:"乘车码",c:"#3c78d8",open:"qrcode"}
    ]},
    pay:{balance:842.3,bills:[
      {n:"进货 豆腐款",t:"今天 05:20",a:"-120.00"},
      {n:"摊位收款",t:"今天 09:15",a:"+45.50"},
      {n:"超市采购 家用",t:"昨天 18:30",a:"-60.00"}
    ]},
    memo:{notes:[
      {t:"记账",p:"今天进货120，收款45.5，先记上",d:"今天"},
      {t:"亲戚电话",p:"她姑 8 字头那串，在旧本子上",d:"昨天"},
      {t:"复诊",p:"腰要是还疼，下周去诊所看看",d:"周一"}
    ]},
    fav:{items:[
      {id:"mf1",type:"link",t:"腰椎不好的人日常要注意什么",src:"健康科普"},
      {id:"mf2",type:"link",t:"怎么跟青春期的孩子好好说话",src:"家庭教育"},
      {id:"mf3",type:"link",t:"家常豆腐怎么做好吃",src:"家常菜大全"},
      {id:"mf4",type:"img",t:"树树小时候",img:IMG.oldphoto},
      {id:"mf5",type:"link",t:"超市招工，理货员几点到几点",src:"临江招聘"},
      {id:"mf6",type:"note",t:"她姑电话，8 字头那串在旧本子上"}
    ]},
    card:{items:[
      {id:"mc1",type:"member",t:"超市会员卡",shop:"华联超市",sub:"积分 1280",c:"#3c78d8"},
      {id:"mc2",type:"voucher",t:"诊所缴费凭证",shop:"社区诊所",sub:"挂号加药费",plot:true,c:"#5a6b7e"},
      {id:"mc3",type:"member",t:"药店会员卡",shop:"益民药店",sub:"积分 526",c:"#5d7a4a"},
      {id:"mc4",type:"coupon",t:"摊位费收据",shop:"市场管理处",sub:"本周摊位费",c:"#b9772e"}
    ]}
  }
};

/* ---- 节点流程 ---- */
const FLOW = ["A1","A2","A3","A4","A5","A6","A7","A8","A9","A10","A11","A12"];

const NODES = {

/* ============ A1 周日 18:00 晚饭 ============ */
A1:{
  time:"周日 18:00", battery:{ashu:86,mom:70},
  enter:"两部手机静静放在桌上。这个周日晚上，和很多个晚上一样。",
  require:{ashu:["wechat"],mom:["wechat"]},
  switchText:"放下手机，看看另一部",
  devices:{
    ashu:{apps:{
      wechat:{threads:[
        {id:"linxiao",unread:2,
          quick:["先吃饭，等会儿聊","我懂你，别往心里去"],
          after:["嗯，你先吃，饭该凉了","没事，吃完饭我陪你吐槽，我等你"],
          msgs:[
          M("linxiao","在？"),
          M("linxiao","我妈又翻我画了，说我不务正业！"),
          M("ashu","我家也一样，姑姑刚在饭桌说职高没用！"),
          M("linxiao","大人是不是都一个样啊"),
          M("ashu","懒得理她，我先吃饭啦")
        ]},
        {id:"pang",unread:1,
          quick:["知道了，不会迟到","比赛我想试试"],
          after:["那就好，明天见，别迟到","加油，我看好你，你画得真的好"],
          msgs:[
          M("pang","明天早自习别迟到啊！"),
          M("pang","听说马老师要选人去比赛")
        ]},
        {id:"group",unread:0,msgs:[
          M("mom","吃饭了！"),
          IM("mom",IMG.dinner),
          M("dad","回")
        ]}
      ]},
      memo:{notes:[
        {t:"比赛",p:"省赛名额，一定要拿到",d:"今天"},
        {t:"集训",p:"2000，还没想好怎么开口",d:"上周"},
        {t:"",p:"其实她做的饭挺好吃，就是一开口就吵",d:"今天"}
      ]}
    }},
    mom:{apps:{
      wechat:{threads:[
        {id:"aunt",unread:2,msgs:[
          M("aunt","桂琴，超市那边我给你问了，下月能面试！"),
          M("aunt","女孩子稳当点好，画画能当饭吃？"),
          M("mom","我再想想啊"),
          M("aunt","你别由着娃性子来！")
        ]},
        {id:"group",unread:0,msgs:[
          M("mom","吃饭了"),
          IM("mom",IMG.dinner)
        ]}
      ]},
      memo:{notes:[
        {t:"",p:"娃今天没怎么说话，是不是我又说重了",d:"今天"},
        {t:"",p:"超市那个面试我先替她问问，先别让她知道",d:"今天"}
      ]}
    }}
  },
  next:"A2"
},

/* ============ A2 周日 21:00 路过（R1） ============ */
A2:{
  time:"周日 21:00", battery:{ashu:81,mom:67},
  enter:"夜深了，客厅的灯还亮着。",
  require:{ashu:["wechat"],mom:["browser"]},
  switchText:"放下手机，看看另一部",
  devices:{
    ashu:{apps:{
      wechat:{threads:[
        {id:"linxiao",unread:1,
          quick:["嗯，你先睡，晚安","我也快睡了"],
          after:["晚安，做个好梦，明天又是新的一天","嗯，灯别开太亮，对眼睛不好"],
          msgs:[
          M("linxiao","我睡啦，你也别熬太晚～"),
          M("ashu","嗯，晚安")
        ]},
        {id:"pang",unread:0,msgs:[
          M("pang","晚安！"),
          M("pang","对了，明天马老师要看速写，你带了没？"),
          M("ashu","带了，睡了啊")
        ]}
      ]},
      memo:{notes:[
        {t:"比赛",p:"构图再改一版",d:"今天"},
        {t:"",p:"客厅灯亮着，她好像也没睡",d:"今天"}
      ]}
    }},
    mom:{apps:{
      browser:{history:[
        "孩子熬夜玩手机怎么办",
        "流量用超了怎么回事",
        "职高美术生以后能做什么",
        "腰不好平时要注意什么"
      ],pages:[
        {h:"孩子沉迷手机，家长该怎么做",s:"专家建议：多沟通，了解孩子在用手机做什么，而不是简单没收。",u:"育儿问答"},
        {h:"流量使用提醒",s:"您本月流量已使用 80%，请注意套餐额度。",u:"运营商"},
        {h:"腰肌劳损日常注意事项",s:"避免久站和突然弯腰，注意保暖，疼痛加重应及时就医。",u:"健康科普"}
      ]},
      wechat:{threads:[
        {id:"aunt",unread:0,msgs:[M("aunt","你别由着娃性子来！")]}
      ]}
    }}
  },
  reveal:"R1",
  next:"A3"
},

/* ============ A3 周一 05:30 摊位 ============ */
A3:{
  time:"周一 05:30", battery:{ashu:78,mom:64},
  enter:"天还没亮，菜市场已经热闹起来。",
  require:{ashu:["pay","wechat"],mom:["wechat"]},
  switchText:"放下手机，看看另一部",
  devices:{
    ashu:{apps:{
      pay:{balance:128.5,
        context:{
          btn:"给妈妈转一笔",
          label:"转账-给妈妈",
          confirm:"转账给妈妈",
          target:"mom",
          echo:"你这娃，咋又给妈转钱，你自己留着花啊……妈这心里头暖着呢",
          monologue:"她每天五点半就出摊，一站就是一上午。我能做的不多，这点钱，让她少操一点心。"
        },
        bills:[
        {n:"转账-给妈妈",a:"-50.00",t:"昨天"},
        {n:"早餐-豆浆油条",a:"-6.00",t:"今天"},
        {n:"红包收入",a:"+12.00",t:"上周"},
        {n:"画材支出",a:"-36.00",t:"上周"}
      ]},
      wechat:{threads:[
        {id:"mom",unread:0,msgs:[
          M("mom","起这么早干啥？回笼觉再睡会儿"),
          M("ashu","帮你看摊啊，你一个人忙不过来的")
        ]},
        {id:"linxiao",unread:1,msgs:[
          M("linxiao","这么早？"),
          M("ashu","帮我妈摆摊，你继续睡～")
        ]}
      ]},
      album:{folders:[
        {n:"我的画",c:IMG.sprout,ct:23,photos:[IMG.sprout,IMG.sketchbook,IMG.artroom]},
        {n:"日常",c:IMG.market,ct:10,photos:[IMG.pAshu,IMG.market,IMG.room]}
      ]},
      memo:{notes:[
        {t:"",p:"五点半的菜场，她每天都这样，我以前不知道",d:"今天"},
        {t:"",p:"她跟人提起我学画画，语气是骄傲的",d:"今天"}
      ]}
    }},
    mom:{apps:{
      pay:{balance:2460.3,
        context:{
          btn:"给刘老板付货款",
          label:"付款-豆腐货款",
          confirm:"支付货款给刘老板",
          target:"vendor",
          echo:"桂琴啊，钱收到了，明天还给你留最新鲜的",
          monologue:"进货不能欠人家的。娃的钱、家里的钱，一笔一笔都得算清楚。"
        },
        bills:[
        {n:"豆腐批发收入",a:"+180.00",t:"今天"},
        {n:"进货支出",a:"-220.00",t:"昨天"},
        {n:"李磊生活费",a:"-800.00",t:"上周"}
      ]},
      wechat:{threads:[
        {id:"vendor",unread:3,msgs:[
          M("liu","桂琴，今天豆腐新鲜！"),
          M("mom","嗯，老样子"),
          M("liu","你家闺女是不是学画画的？"),
          M("mom","是啊，老师说有天赋呢"),
          M("liu","那是好事，你得供她！"),
          M("mom","嗯，我再紧巴紧巴")
        ]}
      ]}
    }}
  },
  next:"A4"
},

/* ============ A4 周二 晚 报名表 ============ */
A4:{
  time:"周二 20:30", battery:{ashu:72,mom:60},
  enter:"一张报名表，让屋里安静下来。",
  require:{ashu:["wechat"],mom:["browser"]},
  switchText:"放下手机，看看另一部",
  devices:{
    ashu:{apps:{
      wechat:{threads:[
        {id:"linxiao",unread:2,
          quick:["她没说话，我有点慌","有你在，我好受点"],
          after:["别慌，阿姨沉默不一定是反对，可能是在想钱的事","嗯，我一直都在，你想说的时候我都听着"],
          msgs:[
          M("linxiao","报名表给阿姨看了吗？"),
          M("ashu","她收走了，没说话"),
          M("linxiao","……"),
          M("ashu","算了，不想说")
        ]},
        {id:"pang",unread:0,msgs:[
          M("pang","咋了？看你不开心"),
          M("pang","报名表的事？"),
          M("ashu","嗯，她收走没说话"),
          M("pang","别急，阿姨可能就是想算算钱呢")
        ]}
      ]},
      memo:{notes:[
        {t:"报名表",p:"她还是觉得这钱不该花",d:"今天"},
        {t:"报名表",p:"填到出生日期那栏，6月17，一晃我都17了",d:"今天"},
        {t:"",p:"嗯。哦。随便。我们今晚就说了这几个字",d:"今天"}
      ]}
    }},
    mom:{apps:{
      browser:{history:[
        "美术生集训一般多少钱",
        "职高美术生大学费用",
        "学画画出来好找工作吗",
        "贫困生助学金怎么申请"
      ],pages:[
        {h:"美术集训费用参考",s:"集训班费用从几千到上万不等，材料、报考另计，需结合家庭情况。",u:"教育资讯"},
        {h:"美术相关就业方向",s:"设计、教育、文创等方向，收入差异较大。",u:"职业参考"},
        {h:"助学金申请条件",s:"家庭经济困难学生可凭证明申请助学金与减免，具体咨询学校。",u:"政策问答"}
      ]},
      wechat:{threads:[
        {id:"aunt",unread:1,msgs:[
          M("aunt","我说的没错吧？这是个无底洞！"),
          M("mom","我再算算啊")
        ]}
      ]}
    }}
  },
  next:"A5"
},

/* ============ A5 周三 晚 林晓（R2 + 选择） ============ */
A5:{
  time:"周三 21:10", battery:{ashu:66,mom:55},
  enter:"屏幕亮着，门外有脚步声。",
  require:{ashu:["wechat","moments"],mom:["wechat"]},
  switchText:"放下手机，看看另一部",
  devices:{
    ashu:{apps:{
      wechat:{threads:[
        {id:"linxiao",unread:1,
          quick:["好啊，一起去","画我收到了，很喜欢"],
          after:["那就说定啦，周末我在车站等你","喜欢就好，那是我照着你画的小树苗画的"],
          msgs:[
          M("linxiao","周末一起去看展？"),
          M("linxiao","新画我寄你啦，注意查收～")
        ]}
      ]},
      moments:{cover:IMG.artroom,list:[
        {who:"linxiao",text:"画室的傍晚，今天也有在好好画",imgs:[IMG.linxiao,IMG.artroom],time:"2小时前",likes:["pang"],comments:[{f:"pang",x:"厉害！"}],
          echo:{like:"谢谢你点的赞，看到那个小红心，我又有力气画下去了",reply:"你评论的我都看到啦，周末见面慢慢说"}},
        {who:"pang",text:"晚自习摸鱼",imgs:[IMG.classmates],time:"5小时前",
          echo:{like:"嘿嘿被你发现了，其实我也在偷偷画两笔",reply:"还是你懂我，下次咱俩一起摸鱼"}},
        {who:"ashu",text:"报名表交出去了，接下来看天意吧",imgs:[IMG.sketchbook],time:"昨天",likes:["linxiao"],comments:[{f:"linxiao",x:"加油，我陪你"}]}
      ]},
      album:{folders:[
        {n:"林晓寄的画",c:IMG.sprout,ct:7,photos:[IMG.pLin,IMG.sprout,IMG.linxiao]}
      ]}
    }},
    mom:{apps:{
      wechat:{threads:[
        {id:"aunt",unread:1,msgs:[M("aunt","你留意着点，别让人带坏了！")]}
      ]},
      browser:{history:[
        "孩子总跟网友聊天怎么办",
        "高中生网恋怎么处理",
        "怎么跟青春期的孩子好好说话"
      ],pages:[
        {h:"如何分辨孩子是否网恋",s:"建议先了解对方身份，避免先入为主，沟通比偷看更有效。",u:"育儿问答"},
        {h:"和青春期孩子沟通的三个建议",s:"先听她说完、不急于否定、把她当成独立的大人尊重。",u:"家庭教育"}
      ]}
    }}
  },
  reveal:"R2",
  choice:{
    question:"妈妈站在门口：“周末跟谁去看展？”",
    options:[
      {tone:"warm",text:"她是女生，叫林晓，聊天记录你可以自己看"},
      {tone:"cold",text:"不用你管"},
      {tone:"silent",text:"（沉默，把手机扣在桌上）"}
    ]
  },
  next:"A6"
},

/* ============ A6 周四 哥哥和爸爸（R3 R4） ============ */
A6:{
  time:"周四 19:00", battery:{ashu:58,mom:50},
  enter:"哥哥的视频电话打了进来。",
  require:{ashu:["phone","album"],mom:["wechat"]},
  switchText:"放下手机，看看另一部",
  devices:{
    ashu:{apps:{
      phone:{calls:[
        {n:"哥",type:"视频通话",t:"刚刚",missed:false},
        {n:"小胖",type:"语音",t:"昨天"},
        {n:"马老师",type:"未接",t:"前天",missed:true}
      ]},
      wechat:{threads:[
        {id:"brother",unread:1,
          quick:["哥，钱我收下了","我会好好画，你放心"],
          after:["嗯，哥信你，你比哥有主见","家里有哥顶着呢，你专心画你的，别分心"],
          msgs:[
          M("brother","哥就是反面教材，专业是妈他们选的，我一点都不喜欢，你别学哥！"),
          M("brother","这钱你拿着，别让妈知道啊"),
          M("ashu","哥……"),
          M("brother","收着，好好画！")
        ]},
        {id:"group",unread:0,msgs:[
          M("group","[家族群]"),
          M("brother","以前调侃职高是我不对，跟你道歉！")
        ]}
      ]},
      album:{folders:[
        {n:"爸爸的抽屉",c:IMG.pDad,ct:4,photos:[IMG.pDad,IMG.money,IMG.repair,IMG.hands]},
        {n:"哥",c:IMG.pBro,ct:1,photos:[IMG.pBro]}
      ]},
      memo:{notes:[
        {t:"",p:"原来爸爸一直在偷偷接活，纸条上写：给树树买颜料",d:"今天"},
        {t:"",p:"我以为他不支持，是我错了",d:"今天"}
      ]}
    }},
    mom:{apps:{
      wechat:{threads:[
        {id:"dad",unread:1,msgs:[
          M("dad","钱我多接两单就有了，你别拦娃"),
          M("dad","她像你，倔"),
          M("mom","我没拦，我就是怕啊"),
          M("dad","怕啥？娃有出息是好事"),
          M("mom","我是怕她跟我一样，吃苦")
        ]}
      ]},
      memo:{notes:[
        {t:"",p:"我是不是错了，娃昨晚没吃饭",d:"今天"}
      ]}
    }}
  },
  reveal:"R3R4",
  next:"A7"
},

/* ============ A7 周四 22:00 集训班真相（R5） ============ */
A7:{
  time:"周四 22:00", battery:{ashu:52,mom:46},
  enter:"网上的说法，让阿树心里打鼓。",
  require:{ashu:["browser","wechat"],mom:["wechat"]},
  switchText:"放下手机，看看另一部",
  devices:{
    ashu:{apps:{
      browser:{history:[
        "美术集训班 提成 骗局",
        "老师推荐集训班有回扣吗",
        "集训班减免名额怎么申请"
      ],pages:[
        {h:"如何辨别正规集训机构",s:"查看资质、收费公示与减免政策，正规机构会开具票据并提供助学金申请。",u:"教育部门提示"},
        {h:"警惕培训骗局",s:"如遇只收现金、不签合同、承诺包过的机构需警惕。",u:"消费提醒"},
        {h:"马老师的教师公示信息",s:"马某，美术专业教师，指导学生多次获奖，无违规收费记录。",u:"学校官网"}
      ]},
      wechat:{threads:[
        {id:"ma",unread:2,
          quick:["谢谢马老师，我一定努力","给您添麻烦了"],
          after:["不用谢，你是我带过最肯下功夫的孩子之一","老师相信你，把画交给你，把心放宽"],
          msgs:[
          M("ma","阿树，你的贫困生减免我帮你报上去了！"),
          M("ma","材料我先帮你垫一部分，别告诉别人啊"),
          IM("ma",IMG.artroom),
          M("ashu","谢谢马老师……我之前还误会您"),
          M("ma","把画画好就行，钱的事大人想办法")
        ]}
      ]}
    }},
    mom:{apps:{
      wechat:{threads:[
        {id:"ma",unread:1,msgs:[
          M("ma","家长您好，阿树很有天赋，减免名额我在申请"),
          M("mom","谢谢老师，给您添麻烦了！")
        ]}
      ]}
    }}
  },
  reveal:"R5",
  next:"A8"
},

/* ============ A8 周五 01:00 失眠（R6 R7） ============ */
A8:{
  time:"周五 01:00", battery:{ashu:44,mom:40},
  enter:"凌晨一点，两个人都没睡。",
  require:{ashu:["wechat","moments"],mom:["wechat"]},
  switchText:"放下手机，看看另一部",
  devices:{
    ashu:{apps:{
      browser:{history:[
        "职高生真的能考美院吗",
        "坚持梦想有用吗",
        "人为什么总觉得累"
      ],pages:[
        {h:"职高生对口高考路径",s:"中职生可通过对口高考、技能大赛获奖等路径升入本科院校。",u:"升学政策"}
      ]},
      wechat:{threads:[
        {id:"linxiao",unread:3,
          quick:["能被人留汤，其实挺幸福的","我也没睡，陪你聊会儿"],
          after:["嗯……被你这么一说，我好像没那么难受了","有你在，这个凌晨一点也没那么难熬，晚安啦"],
          msgs:[
          M("linxiao","睡不着……"),
          M("linxiao","我跟你说，我妈根本不管我！"),
          M("linxiao","大人都这样，你别理他们就好"),
          M("ashu","真的吗？"),
          M("linxiao","……其实她昨晚给我留了汤，是我说气话"),
          M("linxiao","别全照我说的做，我也没想明白呢")
        ]}
      ]},
      moments:{cover:IMG.night,list:[
        {who:"linxiao",text:"桌上的汤还热着。谢谢，没说出口",imgs:[IMG.night],time:"1小时前",likes:["ashu"],
          echo:{like:"你也没睡呀，看到你的赞，心里暖暖的",reply:"谢谢你，有些话当面说不出口，这里先说一声"}},
        {who:"ashu",text:"凌晨一点，原来大家都没睡",imgs:[IMG.night],time:"刚刚",likes:["pang"],comments:[{f:"pang",x:"快睡，明天早起"}]}
      ]}
    }},
    mom:{apps:{
      wechat:{threads:[
        {id:"group",unread:1,msgs:[
          M("aunt","我们那会儿，我想当护士，家里不让！"),
          M("aunt","现在想想，安稳也没什么不好"),
          M("mom","姐，你那时候是真想去啊"),
          M("aunt","都过去了……")
        ]}
      ]},
      album:{folders:[
        {n:"老照片",c:IMG.oldphoto,ct:12,photos:[IMG.oldphoto,IMG.city]}
      ]}
    }}
  },
  reveal:"R6R7",
  next:"A9"
},

/* ============ A9 周五 01:15 隐藏相册露角（R8） ============ */
A9:{
  time:"周五 01:15", battery:{ashu:40,mom:37},
  enter:"母亲的相册里，有一个带锁的角落。",
  require:{ashu:["wechat"],mom:["album","wechat"]},
  switchText:"放下手机，看看另一部",
  devices:{
    ashu:{apps:{
      wechat:{threads:[
        {id:"linxiao",unread:0,
          quick:["嗯，晚安","你也早点睡"],
          after:["晚安，记得盖好被子，夜里凉","嗯，明天见，一切都会好起来的"],
          msgs:[
          M("linxiao","睡吧，明天还要早起呢～"),
          M("ashu","嗯，晚安")
        ]}
      ]}
    }},
    mom:{apps:{
      album:{locked:{name:"树树",hint:"需要密码"},folders:[
        {n:"老照片",c:IMG.oldphoto,ct:12,photos:[IMG.oldphoto]},
        {n:"摊位",c:IMG.market,ct:21,photos:[IMG.pMom,IMG.market,IMG.hands]}
      ]},
      wechat:{threads:[
        {id:"linxiao",unread:0,note:"已关注公众号/视频号：半扇门",msgs:[
          M("sys","[悄悄关注，没有点赞]")
        ]}
      ]},
      memo:{notes:[
        {t:"",p:"树树的画，我都收着，一张没丢",d:"今天"},
        {t:"",p:"密码是她生日，她要是哪天想看，就看吧",d:"今天"}
      ]}
    }}
  },
  reveal:"R8",
  next:"A10"
},

/* ============ A10 周六 14:00 暴雨（R9） ============ */
A10:{
  time:"周六 14:00", battery:{ashu:28,mom:24},
  enter:"雨下得很大。面试两个字，谁也没再提。",
  require:{ashu:["phone","sms"],mom:["phone"]},
  switchText:"放下手机，看看另一部",
  devices:{
    ashu:{apps:{
      phone:{calls:[
        {n:"妈妈",type:"未接 ×27",t:"这一小时",missed:true},
        {n:"爸爸",type:"未接 ×6",t:"这一小时",missed:true},
        {n:"哥",type:"未接 ×3",t:"这一小时",missed:true},
        {n:"马老师",type:"未接 ×2",t:"这一小时",missed:true},
        {n:"小胖",type:"未接 ×4",t:"这一小时",missed:true}
      ]},
      sms:{threads:[
        {id:"mom",msgs:[
          M("mom","你在哪？？"),
          M("mom","雨大，你先躲一躲！"),
          M("mom","妈不逼你去面试了"),
          M("mom","你回个话行不行啊！")
        ]},
        {id:"pang",msgs:[
          M("pang","我满街找你，你在哪？"),
          M("pang","便利店门开着，你先去那儿！"),
          M("pang","我带伞过来了，别乱跑！")
        ]}
      ]},
      map:{loc:IMG.rain},
      album:{folders:[{n:"便利店",c:IMG.store,ct:4,photos:[IMG.store,IMG.rain]}]}
    }},
    mom:{apps:{
      phone:{calls:[
        {n:"阿树",type:"拨打 ×27",t:"这一小时",missed:true},
        {n:"她爸",type:"通话中",t:"刚刚"}
      ]},
      sms:{threads:[
        {id:"ashu",msgs:[
          M("mom","你在哪？？"),M("mom","妈不逼你了")
        ]}
      ]},
      memo:{notes:[
        {t:"",p:"娃不接电话，我这心里头慌，雨这么大她能去哪",d:"刚刚"},
        {t:"",p:"面试的事不提了，啥都没娃平平安安重要",d:"刚刚"}
      ]}
    }}
  },
  reveal:"R9",
  event:{img:IMG.clinic,text:"妈妈在单元门找她时腰伤发作，被邻居送去了诊所。"},
  next:"A11"
},

/* ============ A11 周六 22:30 真相（R10） ============ */
A11:{
  time:"周六 22:30", battery:{ashu:18,mom:15},
  enter:"诊所很安静。母亲的手机，需要密码。",
  locked:{hint:"密码提示：树树的生日",code:"0617"},
  require:{ashu:["wechat"],mom:["album","pay","memo"]},
  switchText:"放下手机，看看另一部",
  devices:{
    ashu:{apps:{
      wechat:{threads:[
        {id:"linxiao",unread:1,
          quick:["有你这句话，我好多了","钱我先自己想办法"],
          after:["嗯，会好的，我一直都在，随时找我","好，那你先忙，需要我，一个电话我就到"],
          msgs:[
          M("linxiao","人没事就好，别急啊～"),
          M("linxiao","阿姨会好起来的，钱我这儿也有一点"),
          M("ashu","谢谢，先不用，我再想想")
        ]},
        {id:"pang",unread:0,msgs:[
          M("pang","需要帮忙随时说，我随时在！")
        ]}
      ]},
      memo:{notes:[
        {t:"",p:"躺在病床上的她，好像突然老了，我以前怎么没发现她也会累",d:"今天"},
        {t:"",p:"原来她一直都在偷偷支持我，是我把她的沉默当成了反对",d:"今天"},
        {t:"",p:"等她好了，我想好好跟她说声谢谢，还有，对不起",d:"今天"}
      ]}
    }},
    mom:{apps:{
      album:{unlocked:true,folders:[
        {n:"树树",c:IMG.sprout,ct:46,photos:[IMG.sprout,IMG.sketchbook,IMG.artroom,IMG.exhibit,IMG.rain]},
        {n:"妈妈临摹的",c:IMG.sprout,ct:8,photos:[IMG.sprout]}
      ]},
      pay:{balance:312.8,
        context:{
          btn:"把集训费给树树",
          label:"转账-集训费",
          confirm:"转账给阿树",
          target:"ashu",
          echo:"妈……谢谢你，我一定好好画，不辜负你",
          monologue:"凑了这么久，终于齐了。她想画，就让她画吧，妈吃点苦不算啥。"
        },
        bills:[
        {n:"信封-集训费（凑齐）",a:"2000.00",t:"今天",kind:"neutral"},
        {n:"姑姑给的",a:"+300.00",t:"今天"},
        {n:"她爸工单",a:"+600.00",t:"本周"},
        {n:"李磊",a:"+500.00",t:"本周"},
        {n:"马老师减免",a:"-400.00",t:"本周",kind:"neutral"}
      ]},
      memo:{notes:[
        {t:"",p:"妈不懂，但妈想懂",d:"今天"},
        {t:"",p:"这钱每一笔都给树树，我自己够花",d:"今天"},
        {t:"",p:"腰没事，别让她担心，钱凑齐就好",d:"今天"}
      ]},
      wechat:{threads:[
        {id:"ashu",draft:true,msgs:[
          M("mom","（编辑了很久，始终没发出去）")
        ]}
      ]}
    }}
  },
  reveal:"R10",
  oldphoto:IMG.oldphoto,
  next:"A12"
},

/* ============ A12 此后 / 三结局 ============ */
A12:{
  time:"此后 / 数年后",
  endings:{
    A:{name:"发芽",cond:"探索度 ≥ 70%，温和居多",
      text:"阿树去了集训，比赛拿了奖。回家那天，母亲手机里关注了绘画教程，桌上放着新颜料，纸条写着：这次问过马老师了。她们还是会吵，但开始先听完再说话。",
      img:IMG.sprout},
    B:{name:"两棵树",cond:"中等探索度",
      text:"阿树和林晓约定考同一座城市。她们各自和家里慢慢修复，反复、缓慢，没有谁被彻底治愈，只是都愿意再试一次。",
      img:IMG.station},
    C:{name:"大树 · 真结局",cond:"探索度 ≥ 90%",
      text:"数年后，阿树有了自己的工作室。个展最显眼的位置挂着两幅画：一棵破土的小树苗，和一个唱戏的年轻女人。母亲穿着新衣服站在人群里，没说话，只是一直笑。",
      img:IMG.future}
  },
  credit:"根据真实聊天记录改编。"
}

};
