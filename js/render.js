/* ========== 渲染器：把数据渲染成真实 App 界面 ========== */
const Render = (() => {
  function el(tag, cls, html){
    const e=document.createElement(tag);
    if(cls) e.className=cls;
    if(html!=null) e.innerHTML=html;
    return e;
  }
  function avatar(who, size){
    const c=C[who]||{c:"#888",w:"?"};
    const a=el("div","mav",c.w); a.style.background=c.c;
    if(size) a.style.width=size, a.style.height=size;
    return a;
  }

  /* 小程序专用图标：按 id 区分，避免全部四宫格 */
  const MINI_ICON={
    bus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3M21 14v7M14 21h3"/></svg>',
    ledger:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><line x1="9" y1="9" x2="15" y2="9"/><line x1="9" y1="13" x2="13" y2="13"/></svg>',
    draw:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4l6 6-9 9-5 1 1-5z"/><line x1="12" y1="6" x2="18" y2="12"/></svg>',
    parcel:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/></svg>',
    health:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/></svg>',
    grocery:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h16l-1.5 10h-13z"/><path d="M8 9a4 4 0 018 0"/></svg>',
    job:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="8" width="18" height="12" rx="2"/><path d="M9 8V6a2 2 0 012-2h2a2 2 0 012 2v2"/></svg>'
  };
  function miniIcon(m){ return MINI_ICON[m.id]||WX_ICONS.mini; }

  /* 节点过场场景图映射（暗化背景） */
  const SCENE_MAP={A1:IMG.dinner,A2:IMG.night,A3:IMG.market,A4:IMG.room,
    A5:IMG.linxiao,A6:IMG.repair,A7:IMG.artroom,A8:IMG.night,
    A9:IMG.sketchbook,A10:IMG.rain,A11:IMG.clinic};
  function cutscene(node,state,onDone){
    const wrap=el("div","cutscene");
    const bg=SCENE_MAP[state.nodeId];
    wrap.innerHTML=`<div class="cut-bg"${bg?` style="background-image:url('${bg}')"`:""}></div>
      <div class="cut-veil"></div>
      <div class="cut-inner">
        <div class="cut-time tnum">${node.time}</div>
        <div class="cut-line font-serif">${node.enter}</div>
      </div>
      <div class="cut-go"><i></i></div>`;
    wrap.onclick=()=>{ AudioX.tap(); onDone(); };
    return wrap;
  }

  /* ---- 手机桌面 ---- */
  const DOCK_IDS=["wechat","phone","sms","browser"];
  function makeIcon(device,a,state,onOpen){
    const ic=el("button","appicon");
    ic.innerHTML=`<div class="ic">${ICONS[a.id]}</div><div class="nm">${a.n}</div>`;
    decorate(ic,a,device,state);
    ic.onclick=()=>{ AudioX.tap(); onOpen(a.id); };
    return ic;
  }
  function desktop(device, state, onOpen){
    const wrap=el("div","stage os-wrap");
    const sb=statusBar(state,true);
    const desk=el("div","desktop "+(device==="mom"?"mom":""));
    const grid=el("div","appgrid");
    APPS[device].filter(a=>!DOCK_IDS.includes(a.id)).forEach(a=>{
      grid.appendChild(makeIcon(device,a,state,onOpen));
    });
    desk.appendChild(grid);
    const dock=el("div","dock");
    DOCK_IDS.forEach(id=>{
      const a=APPS[device].find(x=>x.id===id);
      const ic=el("button","appicon");
      ic.innerHTML=`<div class="ic">${ICONS[a.id]}</div><div class="nm">${a.n}</div>`;
      decorate(ic,a,device,state);
      ic.onclick=()=>{ AudioX.tap(); onOpen(a.id); };
      dock.appendChild(ic);
    });
    desk.appendChild(dock);
    wrap.appendChild(sb); wrap.appendChild(desk);
    return wrap;
  }

  function statusBar(state,dark){
    const node=NODES[state.nodeId];
    const b=node.battery[state.device];
    const sb=el("div","statusbar"+(dark?" dark":""));
    const bars=`<svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor"><rect x="0" y="7" width="3" height="4" rx="1" ${b>20?'':'fill="#c9cdd4"'}/><rect x="4.5" y="5" width="3" height="6" rx="1" ${b>20?'':'fill="#c9cdd4"'}/><rect x="9" y="2.5" width="3" height="8.5" rx="1" ${b>20?'':'fill="#c9cdd4"'}/><rect x="13.5" y="0" width="3" height="11" rx="1"/></svg>`;
    sb.innerHTML=`<span>${node.time.split(" ")[1]||"09:00"}</span>
      <div class="sb-r">
        <span class="sig">${bars}</span><span style="font-size:11px">5G</span>
        <span class="batt"><i style="right:${100-b*0.9}%"></i></span>
        <span style="font-size:11px">${b}%</span>
      </div>`;
    return sb;
  }

  function unreadCount(device,appId,node){
    const d=node.devices[device]; if(!d||!d.apps[appId]) return 0;
    const a=d.apps[appId];
    if(a.threads) return a.threads.reduce((s,t)=>s+(t.unread||0),0);
    return 0;
  }
  function isTodo(device,appId,state){
    const node=NODES[state.nodeId];
    const req=node.require&&node.require[device];
    if(!req||!req.includes(appId)) return false;
    return !state.seen[state.nodeId+":"+device+":"+appId];
  }
  function decorate(ic,a,device,state){
    const node=NODES[state.nodeId];
    const unread=unreadCount(device,a.id,node);
    if(unread) ic.appendChild(el("div","badge",unread));
    else if(isTodo(device,a.id,state)) ic.appendChild(el("div","todo"));
  }

  /* ---- 设备选择 ---- */
  function devicePicker(state,onPick){
    const wrap=el("div","stage");
    const box=el("div","devices");
    [["ashu","阿树的手机",IMG.phoneAshu],["mom","妈妈的手机",IMG.phoneMom]].forEach(([d,lb,img],i)=>{
      const card=el("div","devcard"+(state.device===d?" active":""));
      card.innerHTML=`<div class="phone"><img src="${img}"><div class="glow"></div></div><div class="lb">${lb}</div>`;
      card.onclick=()=>{ AudioX.tap(); onPick(d); };
      box.appendChild(card);
    });
    box.appendChild(el("div","hint","点击一部手机，翻开它"));
    wrap.appendChild(box);
    return wrap;
  }

  /* ---- 地图：可拖动 / 缩放的拟真城市街区 ---- */
  const MAP_SVG = `<svg viewBox="0 0 1000 1000" xmlns="http://www.w3.org/2000/svg" font-family="inherit">
    <rect class="map-bg" width="1000" height="1000" fill="#e9eaec"/>
    <path class="map-water" d="M-20 250 C 200 290 320 170 520 250 S 860 350 1020 290 L1020 372 C 820 432 700 332 520 392 S 200 372 -20 332 Z" fill="#b7d8f0"/>
    <rect class="map-green" x="120" y="560" width="220" height="180" rx="18" fill="#c8e6c2"/>
    <rect class="map-green" x="660" y="620" width="240" height="200" rx="18" fill="#c8e6c2"/>
    <circle class="map-green" cx="820" cy="170" r="92" fill="#c8e6c2"/>
    <g class="map-buildings" fill="#d9dadf">
      <rect x="80" y="60" width="120" height="40" rx="6"/><rect x="240" y="50" width="150" height="48" rx="6"/>
      <rect x="620" y="60" width="120" height="44" rx="6"/><rect x="780" y="60" width="140" height="44" rx="6"/>
      <rect x="70" y="420" width="120" height="50" rx="6"/><rect x="230" y="420" width="120" height="50" rx="6"/>
      <rect x="600" y="420" width="120" height="50" rx="6"/><rect x="760" y="420" width="160" height="50" rx="6"/>
      <rect x="420" y="600" width="120" height="48" rx="6"/><rect x="420" y="680" width="120" height="48" rx="6"/>
      <rect x="80" y="820" width="160" height="50" rx="6"/><rect x="290" y="820" width="130" height="50" rx="6"/>
      <rect x="600" y="860" width="150" height="48" rx="6"/><rect x="790" y="860" width="130" height="48" rx="6"/>
    </g>
    <g class="map-roads-minor" stroke="#f6f6f7" stroke-width="10">
      <line x1="0" y1="120" x2="1000" y2="120"/><line x1="0" y1="700" x2="1000" y2="700"/>
      <line x1="180" y1="0" x2="180" y2="1000"/><line x1="820" y1="0" x2="820" y2="1000"/>
    </g>
    <g class="map-roads" stroke="#ffffff" stroke-width="26" stroke-linecap="round" fill="none">
      <line x1="0" y1="500" x2="1000" y2="500"/><line x1="500" y1="0" x2="500" y2="1000"/>
      <path d="M110 0 C 210 300 300 620 410 1000"/>
    </g>
    <g class="map-roads-dash" stroke="#f2d98c" stroke-width="3" stroke-dasharray="16 16">
      <line x1="0" y1="500" x2="1000" y2="500"/><line x1="500" y1="0" x2="500" y2="1000"/>
    </g>
    <g class="map-poi">
      <circle cx="230" cy="650" r="14" fill="#4a90e2"/><text class="map-label" x="252" y="658" font-size="26" fill="#555">职高</text>
      <circle cx="700" cy="300" r="14" fill="#e8853a"/><text class="map-label" x="722" y="308" font-size="26" fill="#555">菜市场</text>
      <circle cx="720" cy="720" r="14" fill="#5aa86a"/><text class="map-label" x="742" y="728" font-size="26" fill="#555">诊所</text>
      <circle cx="300" cy="200" r="14" fill="#9c6fc0"/><text class="map-label" x="322" y="208" font-size="26" fill="#555">画室</text>
    </g>
    <g class="map-pin-me" transform="translate(500 500)">
      <path d="M0 -60 C -34 -60 -52 -34 -52 -10 C -52 26 0 60 0 60 C 0 60 52 26 52 -10 C 52 -34 34 -60 0 -60 Z" fill="#e8453c"/>
      <circle cx="0" cy="-14" r="18" fill="#fff"/>
    </g>
  </svg>`;

  function buildMap(state,data){
    const place=(data&&data.placeholder)||"临江市 · 老城区";
    const body=el("div","map-page");
    const search=el("div","map-search");
    search.innerHTML='<span class="ms-ic ms-svg"></span><span class="ms-ph">搜索地点、公交、地铁</span>';
    search.querySelector(".ms-svg").innerHTML=UI_ICONS.search;
    search.onclick=()=>{ AudioX.tap(); Engine.toast("这一带你已经很熟啦"); };
    body.appendChild(search);
    const wrap=el("div","map-wrap");
    const canvas=el("div","map-canvas");
    canvas.innerHTML=MAP_SVG;
    wrap.appendChild(canvas);
    const ctl=el("div","map-ctl");
    const zoomIn=el("button","map-btn"); zoomIn.textContent="+";
    const zoomOut=el("button","map-btn"); zoomOut.textContent="−";
    const locate=el("button","map-btn map-loc"); locate.textContent="◎";
    ctl.appendChild(zoomIn); ctl.appendChild(zoomOut); ctl.appendChild(locate);
    wrap.appendChild(ctl);
    body.appendChild(wrap);
    const card=el("div","map-card");
    card.innerHTML=`<div class="mc-pin mc-pin-svg"></div><div class="mc-bd"><div class="mc-n">${place}</div>
      <div class="mc-s">已为你定位到当前位置</div></div><button class="mc-go">去这里</button>`;
    card.querySelector(".mc-pin").innerHTML=UI_ICONS.pin;
    card.querySelector(".mc-go").onclick=()=>{ AudioX.tap(); Engine.toast("路线已规划，步行约 8 分钟"); };
    body.appendChild(card);

    let s=1,tx=0,ty=0,dragging=false,px=0,py=0,bx=0,by=0;
    const apply=()=>{ canvas.style.transform=`translate(${tx}px,${ty}px) scale(${s})`; };
    wrap.addEventListener("pointerdown",e=>{
      if(e.target.closest && e.target.closest(".map-ctl")) return;  // 控件按钮不触发拖动
      dragging=true; px=e.clientX; py=e.clientY; bx=tx; by=ty;
      try{ wrap.setPointerCapture(e.pointerId); }catch(_){} canvas.style.transition="none"; });
    wrap.addEventListener("pointermove",e=>{
      if(!dragging) return; tx=bx+(e.clientX-px); ty=by+(e.clientY-py); apply(); });
    const end=()=>{ dragging=false; };
    wrap.addEventListener("pointerup",end); wrap.addEventListener("pointercancel",end);
    const zoom=dir=>{
      const ns=Math.min(3,Math.max(0.8,+(s+(dir>0?0.35:-0.35)).toFixed(2)));
      if(ns===s) return;
      const r=wrap.getBoundingClientRect(), cx=r.width/2, cy=r.height/2;
      tx=cx-(cx-tx)*(ns/s); ty=cy-(cy-ty)*(ns/s); s=ns;
      canvas.style.transition="transform .18s"; apply();
    };
    zoomIn.onclick=e=>{ e.stopPropagation(); AudioX.tap(); zoom(1); };
    zoomOut.onclick=e=>{ e.stopPropagation(); AudioX.tap(); zoom(-1); };
    locate.onclick=e=>{ e.stopPropagation(); AudioX.tap();
      s=1; tx=0; ty=0; canvas.style.transition="transform .25s"; apply(); Engine.toast("已回到当前位置"); };
    return body;
  }

  /* ---- 时钟：世界时钟 + 可开关闹钟 ---- */
  function clockApp(data,state){
    const body=el("div","tool-scroll");
    const w=el("div","clock-world");
    w.appendChild(el("div","tool-h","世界时钟"));
    (data.world||[]).forEach(([c,t])=>{
      const r=el("div","cw-row");
      r.innerHTML=`<span class="cw-c">${c}</span><span class="cw-t tnum">${t}</span>`;
      w.appendChild(r); });
    body.appendChild(w);
    const a=el("div","clock-alarm");
    a.appendChild(el("div","tool-h","闹钟"));
    (data.alarms||[]).forEach(al=>{
      const r=el("div","al-row");
      r.innerHTML=`<div class="al-bd"><span class="al-t tnum">${al.t}</span><span class="al-l">${al.label}</span></div>`;
      const sw=el("div","switch"+(al.on?" on":""));
      sw.onclick=()=>{ AudioX.tap(); al.on=!al.on; sw.classList.toggle("on"); };
      r.appendChild(sw); a.appendChild(r); });
    body.appendChild(a);
    return body;
  }

  /* ---- 天气：当前 + 多日 ---- */
  function weatherApp(data,state){
    const body=el("div","weather-page");
    const n=data.now;
    const top=el("div","weather-top");
    top.innerHTML=`<div class="wt-city">临江市</div><div class="wt-temp tnum">${n.t}°</div>
      <div class="wt-cond">${n.cond}　最高${n.hi}° 最低${n.lo}°</div>`;
    body.appendChild(top);
    const card=el("div","weather-card");
    (data.days||[]).forEach(([d,c,hi,lo])=>{
      const r=el("div","wd-row");
      r.innerHTML=`<span class="wd-d">${d}</span><span class="wd-c">${c}</span>
        <span class="wd-t tnum">${hi}° / ${lo}°</span>`;
      card.appendChild(r); });
    body.appendChild(card);
    return body;
  }

  /* ---- 计算器：真实可算 ---- */
  function calcApp(state){
    const body=el("div","calc-page");
    const disp=el("div","calc-display tnum","0");
    body.appendChild(disp);
    let expr="";
    const grid=el("div","calc-grid");
    const keys=[["C","fn"],["±","fn"],["%","fn"],["÷","op"],
      ["7","n"],["8","n"],["9","n"],["×","op"],
      ["4","n"],["5","n"],["6","n"],["−","op"],
      ["1","n"],["2","n"],["3","n"],["+","op"],
      ["0","n zero"],[".","n"],["=","eq"]];
    const show=()=>{ disp.textContent=expr||"0"; };
    const evalExpr=()=>{
      try{
        const s=expr.replace(/×/g,"*").replace(/÷/g,"/").replace(/−/g,"-");
        const v=Function('"use strict";return('+s+')')();
        if(v===undefined||!isFinite(v)) expr="";
        else expr=String(Math.round(v*1e10)/1e10);
      }catch(e){ expr=""; }
      show();
    };
    keys.forEach(([k,type])=>{
      const b=el("button","calc-key "+type,k);
      b.onclick=()=>{ AudioX.tap();
        if(k==="C") expr="";
        else if(k==="=") evalExpr();
        else if(k==="±"){ if(expr) expr=String(-(parseFloat(expr)||0)); }
        else if(k==="%"){ if(expr) expr=String((parseFloat(expr)||0)/100); }
        else expr+=k;
        show(); };
      grid.appendChild(b); });
    body.appendChild(grid);
    return body;
  }

  /* ---- App 外壳（手机端带导航条） ---- */
  function appFrame(title, state, body, dark){
    const wrap=el("div","stage os-wrap");
    wrap.appendChild(statusBar(state,dark));
    const nav=el("div","navbar"+(dark?" dark":""));
    nav.innerHTML=`<button class="back">‹ 返回</button><div class="ttl">${title}</div><span class="act"></span>`;
    nav.querySelector(".back").onclick=state._back;
    wrap.appendChild(nav);
    body.classList.add("app-body");
    wrap.appendChild(body);
    return wrap;
  }
  // 全屏 App（浏览器/地图）：只保留状态栏，不套系统导航，避免双层标题栏
  function fullScreenFrame(state,body){
    const wrap=el("div","stage os-wrap");
    wrap.appendChild(statusBar(state));
    body.classList.add("app-body");
    wrap.appendChild(body);
    return wrap;
  }

  /* ============ 微信：4 Tab 框架 + 内部页面 ============ */
  const UI_ICONS={
    mic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/></svg>',
    face:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="0.9" fill="currentColor"/><circle cx="15" cy="10" r="0.9" fill="currentColor"/><path d="M8.5 14a4.5 4.5 0 007 0"/></svg>',
    plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    phone:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M5 4h4l1.5 5-2.5 2a12 12 0 005 5l2-2.5 5 1.5V20a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/></svg>',
    hang:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 9c1.7 0 3.3.3 4.8.8v3.4c0 .5.5.9 1 .7l2.7-1.2c.5-.2.8-.7.8-1.2v-4c0-.6-.5-1-1-1C15.7 6.5 9 6.5 3.7 7.7c-.5 0-1 .4-1 1v4c0 .5.3 1 .8 1.2l2.7 1.2c.5.2 1-.2 1-.7V9.8C8.7 9.3 10.3 9 12 9z"/></svg>',
    mute:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/><line x1="3" y1="3" x2="21" y2="21"/></svg>',
    speaker:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 010 6"/></svg>',
    play:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
    pause:'<svg viewBox="0 0 24 24" fill="currentColor"><rect x="7" y="5" width="3.5" height="14" rx="1"/><rect x="13.5" y="5" width="3.5" height="14" rx="1"/></svg>',
    prev:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 6h2v12H7zM20 6v12l-9-6z"/></svg>',
    next:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M15 6h2v12h-2zM4 6v12l9-6z"/></svg>',
    search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    clock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    pin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 21s7-6.5 7-11a7 7 0 10-14 0c0 4.5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    heart:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 20s-7-4.6-9-9c-1.2-2.7.8-5.5 3.6-5.5 1.9 0 3.3 1 3.9 2.4h3c.6-1.4 2-2.4 3.9-2.4 2.8 0 4.8 2.8 3.6 5.5-2 4.4-9 9-9 9z"/></svg>',
    check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5 5L20 6.5"/></svg>',
    backspace:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M8 5h13v14H8l-5-7z"/></svg>',
    lock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V8a4 4 0 018 0v2"/></svg>'
  };
  const GO=(p)=>{ Object.assign(Engine.state,p); Engine.renderCurrent(); };
  // 微信内功能数据（节点 local 优先，兜底 COMMONS），与 wechat 会话数据区分
  function featureData(state,key){
    const node=NODES[state.nodeId];
    const d=node.devices[state.device];
    const local=d&&d.apps[key];
    return local||(COMMONS[state.device]&&COMMONS[state.device][key])||{};
  }

  function wechat(data, state){
    if(state.thread) return chatThread(data.threads.find(x=>x.id===state.thread),state,photo);
    if(state.wxPage) return wxSubPage(state);
    const wrap=el("div","stage os-wrap");
    wrap.appendChild(statusBar(state));
    const v=state.wxView||"chats";
    const body=el("div","wx-main app-body");
    if(v==="chats") body.appendChild(chatsList(data,state));
    else if(v==="contacts") body.appendChild(contactsView(data,state));
    else if(v==="discover") body.appendChild(discoverView(state));
    else body.appendChild(meView(data,state));
    wrap.appendChild(body);
    wrap.appendChild(wxTabBar(state,v));
    return wrap;
  }

  // PC 微信：功能 rail + (会话列表+聊天) 或全宽功能面板，内容与手机完全对等
  const PC_RAIL=[
    ["chats","聊天",WX_ICONS.chat],
    ["contacts","通讯录",WX_ICONS.contacts],
    ["moments","朋友圈",WX_ICONS.moments],
    ["video","视频号",WX_ICONS.video],
    ["scan","扫一扫",WX_ICONS.scan],
    ["minis","小程序",WX_ICONS.mini],
    ["service","服务",WX_ICONS.service],
    ["fav","收藏",WX_ICONS.fav],
    ["card","卡包",WX_ICONS.card],
    ["settings","设置",WX_ICONS.settings],
    ["profile","个人信息",WX_ICONS.contacts]
  ];
  const RAIL_NAME=Object.fromEntries(PC_RAIL.map(x=>[x[0],x[1]]));
  // wxPage 反推所属 rail，用于深层页高亮
  function railOfPage(p){
    if(!p) return null;
    if(p==="moments")return "moments";
    if(p==="video")return "video";
    if(p==="scan")return "scan";
    if(p==="minis"||p.indexOf("mini:")===0)return "minis";
    if(["service","paycode","wallet","bills","shop","checkout","orderok"].includes(p)||p.indexOf("goods:")===0)return "service";
    if(p==="fav"||p.indexOf("favview:")===0)return "fav";
    if(p==="card"||p.indexOf("cardview:")===0)return "card";
    if(p==="settings")return "settings";
    if(p==="profile")return "profile";
    if(p.indexOf("contact-")===0)return "contacts";
    return "chats";
  }
  function pcClock(state){
    const nt=(NODES[state.nodeId]&&NODES[state.nodeId].time)||"";
    return (nt.match(/\d{1,2}:\d{2}/)||[""])[0];
  }
  function pcWechatShell(data,state){
    const box=el("div","pc-wx");
    const rail=state.pcRail||"chats";
    box.appendChild(pcRailBar(state,rail));
    if(rail==="chats"&&!state.wxPage){
      box.appendChild(pcChatList(data,state));
      box.appendChild(pcChatDetail(data,state));
    } else {
      box.appendChild(pcPanel(data,state,rail));
    }
    return box;
  }
  function pcRailBar(state,rail){
    const cur=state.wxPage?railOfPage(state.wxPage):rail;
    const bar=el("div","pc-rail");
    PC_RAIL.forEach(([id,n,ic])=>{
      const b=el("button","pc-rail-ic"+(cur===id?" active":""));
      b.innerHTML=`<span class="pr-svg">${ic}</span><span class="pr-n">${n}</span>`;
      b.onclick=()=>{AudioX.tap();GO({pcRail:id,wxPage:null,thread:null});};
      bar.appendChild(b);
    });
    return bar;
  }
  // 第二栏：会话列表
  function pcChatList(data,state){
    const list=el("div","pc-list");
    const search=el("div","list-search");
    search.innerHTML=`<div class="s"><span class="s-ic"></span>搜索</div>`;
    search.querySelector(".s-ic").innerHTML=UI_ICONS.search;
    list.appendChild(search);
    const clock=pcClock(state);
    data.threads.forEach(t=>{
      const last=t.msgs[t.msgs.length-1];
      let preview=last.t==="img"?"[图片]":last.t==="voice"?"[语音]":last.x;
      if(t.id==="group"&&last.f) preview=(C[last.f]||{n:last.f}).n+"："+preview;
      const cell=el("button","pc-cell"+(state.thread===t.id?" active":""));
      cell.innerHTML=`<div class="av" style="background:${(C[t.id]||{c:"#888"}).c}">${(C[t.id]||{w:"?"}).w}</div>
        <div class="bd"><div class="row1"><span class="nm">${(C[t.id]||{n:t.id}).n}</span><span class="tm">${t.time||last.d||clock}</span></div>
        <div class="ms">${preview}</div></div>`;
      if(t.unread) cell.appendChild(el("div","unread",t.unread));
      cell.onclick=()=>{AudioX.tap();GO({thread:t.id,wxPage:null});};
      list.appendChild(cell);
    });
    return list;
  }
  // 第三栏：聊天区
  function pcChatDetail(data,state){
    const detail=el("div","pc-detail");
    const thread=state.thread?data.threads.find(t=>t.id===state.thread):null;
    if(thread){
      const head=el("div","pc-detail-head");
      head.innerHTML=`<span>${(C[thread.id]||{n:thread.id}).n}</span>`;
      detail.appendChild(head);
      const full=chatThread(thread,state,(x)=>photo(x));
      detail.appendChild(full.querySelector(".wechat"));
    } else {
      const empty=el("div","pc-chat-empty");
      empty.innerHTML=`<div class="pe-logo">${WX_ICONS.chat}</div><div class="pe-txt">选择一个会话开始聊天</div>`;
      detail.appendChild(empty);
    }
    return detail;
  }
  // 全宽功能面板：深层 wxPage 优先，否则渲染 rail 主面板
  function pcPanel(data,state,rail){
    const wrap=el("div","pc-panel");
    if(state.wxPage){
      const stage=wxSubPage(state);
      stage.querySelector(".statusbar")?.remove();
      stage.classList.add("pc-sub-stage");
      wrap.appendChild(stage);
    } else {
      wrap.appendChild(pcRailHome(data,state,rail));
    }
    return wrap;
  }
  // rail 主面板（手机端一级/二级内容，PC 剥状态栏后承载）
  function pcRailHome(data,state,rail){
    if(rail==="moments"){
      Engine.markWxFeature("moments");
      const stage=momentsPage(featureData(state,"moments"),state);
      stage.querySelector(".statusbar")?.remove();
      stage.classList.add("pc-sub-stage");
      return stage;
    }
    const scroll=el("div","pc-panel-scroll");
    const head=el("div","pc-panel-head");
    head.innerHTML=`<span>${RAIL_NAME[rail]}</span>`;
    scroll.appendChild(head);
    let body;
    if(rail==="contacts") body=contactsView(data,state);
    else if(rail==="video") body=placeholderPage("video",state);
    else if(rail==="scan") body=scanView();
    else if(rail==="minis") body=minisPage(state);
    else if(rail==="service") body=servicePage(state);
    else if(rail==="fav") body=favPage(state);
    else if(rail==="card") body=cardPage(state);
    else if(rail==="settings") body=wxSettingsView();
    else body=profilePage(state);
    const b=el("div","pc-panel-body");b.appendChild(body);scroll.appendChild(b);
    return scroll;
  }

  // 一级：会话列表
  function chatsList(data,state){
    const box=el("div","wx-list");
    const search=el("div","wx-search");
    search.innerHTML=`<div class="wxs-pill"><span class="wxs-svg"></span>搜索</div>`;
    search.querySelector(".wxs-svg").innerHTML=UI_ICONS.search;
    box.appendChild(search);
    data.threads.forEach(t=>{
      const last=t.msgs[t.msgs.length-1];
      const nodeTime=(NODES[state.nodeId]&&NODES[state.nodeId].time)||"";
      const clock=(nodeTime.match(/\d{1,2}:\d{2}/)||[""])[0];
      const cell=el("button","cell");
      const av=el("div","av"); av.style.background=(C[t.id]||{c:"#888"}).c;
      av.textContent=(C[t.id]||{w:"?"}).w; cell.appendChild(av);
      const bd=el("div","bd");
      let preview=last.t==="img"?"[图片]":last.t==="voice"?"[语音]":last.x;
      if(t.id==="group"&&last.f) preview=(C[last.f]||{n:last.f}).n+"："+preview;
      bd.innerHTML=`<div class="row1"><span class="nm">${(C[t.id]||{n:t.id}).n}</span>
        <span class="tm">${t.time||last.d||clock}</span></div><div class="ms">${preview}</div>`;
      cell.appendChild(bd);
      if(t.unread) cell.appendChild(el("div","unread",t.unread));
      cell.onclick=()=>{ AudioX.tap(); GO({thread:t.id,wxPage:null}); };
      box.appendChild(cell);
    });
    return box;
  }

  // 一级：通讯录
  function contactsView(data,state){
    const box=el("div","contacts");
    const topBox=el("div","contact-top");
    [["新的朋友",WX_ICONS.chat,"#fa9d3b","contact-new"],["群聊",WX_ICONS.mini,"#576b95","contact-groups"],["标签",WX_ICONS.card,"#3c9","contact-tags"],["公众号",WX_ICONS.chat,"#5a7a9c","contact-official"]].forEach(([n,ic,c,pg])=>{
      const r=el("button","contact-row");
      r.innerHTML=`<span class="cr-ic" style="background:${c}">${ic}</span><span class="cr-n">${n}</span><span class="cr-a">›</span>`;
      r.onclick=()=>{ AudioX.tap(); GO({wxPage:pg}); }; topBox.appendChild(r);
    });
    box.appendChild(topBox);
    box.appendChild(el("div","contact-sep"));
    const ids=data.threads.map(t=>t.id).filter((id,i,a)=>a.indexOf(id)===i);
    let lastL="";
    ids.forEach(id=>{
      const nm=(C[id]||{n:id}).n, L=nm.charAt(0);
      if(L!==lastL){ box.appendChild(el("div","contact-idx",L)); lastL=L; }
      const r=el("button","contact-row");
      r.innerHTML=`<span class="cr-av" style="background:${(C[id]||{c:"#888"}).c}">${(C[id]||{w:"?"}).w}</span><span class="cr-n">${nm}</span>`;
      r.onclick=()=>{ AudioX.tap(); GO({thread:id,wxPage:null}); }; box.appendChild(r);
    });
    return box;
  }

  // 一级：发现
  function discoverView(state){
    const box=el("div","discover");
    const groups=[
      [[...["moments","朋友圈",WX_ICONS.moments,"#fa5151"]]],
      [["video","视频号",WX_ICONS.video,"#fa9d3b"],["scan","扫一扫",WX_ICONS.scan,"#3c78d8"]],
      [["minis","小程序",WX_ICONS.mini,"#5a7a9c"]]
    ];
    groups.forEach(g=>{
      const card=el("div","wx-card");
      g.forEach(([p,n,ic,c])=>{
        const r=el("button","discover-row");
        r.innerHTML=`<span class="dr-ic" style="background:${c}">${ic}</span><span class="dr-n">${n}</span><span class="dr-a">›</span>`;
        r.onclick=()=>{ AudioX.tap(); GO({wxPage:p,thread:null}); };
        card.appendChild(r);
      });
      box.appendChild(card);
    });
    return box;
  }

  // 一级：我
  function meView(data,state){
    const box=el("div","wx-me");
    const prof=el("button","me-prof");
    prof.innerHTML=`<span class="mp-av" style="background:${C[state.device].c}">${C[state.device].w}</span>
      <span class="mp-bd"><span class="mp-n">${C[state.device].n}</span><span class="mp-id">微信号：${state.device==="ashu"?"ashu2026":"guiqin"}</span></span><span>›</span>`;
    prof.onclick=()=>{ AudioX.tap(); GO({wxPage:"profile"}); }; box.appendChild(prof);
    const groups=[
      [["service","服务",WX_ICONS.service,"#3c78d8"]],
      [["fav","收藏",WX_ICONS.fav,"#5a7a9c"],["moments","朋友圈",WX_ICONS.moments,"#fa5151"],
       ["card","卡包",WX_ICONS.card,"#fa9d3b"]],
      [["settings","设置",WX_ICONS.settings,"#7b8794"]]
    ];
    groups.forEach(g=>{
      const card=el("div","wx-card");
      g.forEach(([p,n,ic,c])=>{
        const r=el("button","discover-row");
        r.innerHTML=`<span class="dr-ic" style="background:${c}">${ic}</span><span class="dr-n">${n}</span><span class="dr-a">›</span>`;
        r.onclick=()=>{ AudioX.tap(); GO({wxPage:p,thread:null}); };
        card.appendChild(r);
      });
      box.appendChild(card);
    });
    return box;
  }

  // 底部 Tab Bar
  function wxTabBar(state,v){
    const bar=el("div","wx-tabbar");
    [["chats","微信",WX_ICONS.chat],["contacts","通讯录",WX_ICONS.contacts],["discover","发现",WX_ICONS.compass],["me","我",WX_ICONS.contacts]].forEach(([id,n,ic],i)=>{
      const b=el("button","wxt"+(v===id?" active":""));
      b.innerHTML=`<span class="wxt-ic">${ic}</span><span class="wxt-n">${n}</span>`;
      b.onclick=()=>{ AudioX.tap(); GO({wxView:id,wxPage:null,thread:null}); };
      bar.appendChild(b);
    });
    return bar;
  }

  /* ---- 二级页面 ---- */
  const BACK_OF={moments:null,service:null,paycode:"service",wallet:"service",bills:"wallet",
    minis:null,shop:"service",video:null,scan:null,fav:null,card:null,settings:null};
  function wxSubPage(state){
    const p=state.wxPage;
    if(p==="moments") Engine.markWxFeature("moments");
    if(p==="paycode"||p==="wallet"||p==="bills") Engine.markWxFeature("pay");
    let title="",content;
    if(p==="moments"){ return momentsPage(featureData(state,"moments"),state); }
    if(p==="service"){ title="服务"; content=servicePage(state); }
    else if(p==="paycode"){ title="收付款"; content=paycodePage(state); }
    else if(p==="wallet"){ title="钱包"; content=walletPage(state); }
    else if(p==="bills"){ title="账单"; content=billsPage(state); }
    else if(p==="minis"){ title="小程序"; content=minisPage(state); }
    else if(p==="shop"){ title="购物"; content=shopPage(state); }
    else if(p.indexOf("mini:")===0){ return miniRunPage(state,p.slice(5)); }
    else if(p.indexOf("goods:")===0){ return goodsPage(state,p.slice(6)); }
    else if(p==="checkout"){ return checkoutPage(state); }
    else if(p==="orderok"){ return orderOkPage(state); }
    else if(p==="contact-new"){ title="新的朋友"; content=contactNewPage(state); }
    else if(p==="contact-groups"){ title="群聊"; content=contactGroupsPage(state); }
    else if(p==="contact-tags"){ title="标签"; content=contactTagsPage(state); }
    else if(p==="contact-official"){ title="公众号"; content=contactOfficialPage(state); }
    else if(p==="profile"){ title="个人信息"; content=profilePage(state); }
    else if(p.indexOf("favview:")===0){ const it=favItemById(state,p.slice(8));
      return wxShell("收藏内容",state,favViewContent(it,state),"fav"); }
    else if(p.indexOf("cardview:")===0){ const it=cardItemById(state,p.slice(9));
      return wxShell("卡券详情",state,cardViewContent(it,state),"card"); }
    else { title={video:"视频号",scan:"扫一扫",fav:"收藏",card:"卡包",settings:"设置"}[p]||""; content=placeholderPage(p,state); }
    return wxShell(title,state,content,BACK_OF[p]===undefined?null:BACK_OF[p]);
  }

  function wxShell(title,state,content,backTo){
    const wrap=el("div","stage os-wrap");
    wrap.appendChild(statusBar(state));
    const nav=el("div","navbar");
    nav.innerHTML=`<button class="back">‹</button><div class="ttl">${title}</div><span class="act"></span>`;
    nav.querySelector(".back").onclick=()=>{ AudioX.tap();
      GO(backTo===null?{wxPage:null}:{wxPage:backTo}); };
    wrap.appendChild(nav);
    content.classList.add("app-body");
    wrap.appendChild(content);
    return wrap;
  }

  // 服务页
  function servicePage(state){
    const box=el("div","service");
    const top=el("div","svc-grid");
    [["paycode","收付款",WX_ICONS.paycode,"#3c78d8"],["wallet","钱包",WX_ICONS.wallet,"#5d7a4a"],
     ["bills","账单",WX_ICONS.bill,"#b9772e"],["shop","购物",WX_ICONS.shop,"#e8823c"]].forEach(([p,n,ic,c])=>{
      const b=el("button","svc-item");
      b.innerHTML=`<span class="svc-ic" style="background:${c}">${ic}</span><span class="svc-n">${n}</span>`;
      b.onclick=()=>{ AudioX.tap(); GO({wxPage:p}); }; top.appendChild(b);
    });
    box.appendChild(top);
    const mini=el("div","svc-mini");
    mini.appendChild(el("div","svc-title","最近使用"));
    const md=featureData(state,"mini");
    (md.list||[]).slice(0,4).forEach(m=>{
      const b=el("button","svc-item");
      b.innerHTML=`<span class="svc-ic" style="background:${m.c}">${miniIcon(m)}</span><span class="svc-n">${m.n}</span>`;
      b.onclick=()=>{ AudioX.tap(); GO({wxPage:"mini:"+m.id}); }; mini.appendChild(b);
    });
    box.appendChild(mini);
    return box;
  }

  // 收付款：条形码 + 二维码
  function paycodePage(state){
    const box=el("div","paycode");
    box.innerHTML=`<div class="pc-amt">¥ <span>0.00</span></div>
      <div class="pc-barcode"><div class="bars-lines"></div><div class="pc-num">${barcodeNum()}</div></div>
      <div class="pc-qr"><div class="qr-grid">${qrCells()}</div></div>
      <div class="pc-tip">请向商家出示付款码</div>`;
    return box;
  }
  function barcodeNum(){ let s=""; for(let i=0;i<18;i++) s+=Math.floor(Math.random()*10); return s; }
  function qrCells(){ let h=""; for(let i=0;i<196;i++) h+=`<i class="${Math.random()>0.52?"on":""}"></i>`; return h; }

  // 钱包
  const CARD_PACK_ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="6" width="14" height="13" rx="2"/><path d="M7 6V5a2 2 0 012-2h10a2 2 0 012 2v12a2 2 0 01-2 2h-1"/></svg>';
  function bankCardsModal(){
    const list=[
      {bank:"中国工商银行",no:"6222 **** **** 0817",c:"#b03a2e"},
      {bank:"中国建设银行",no:"6217 **** **** 3356",c:"#21618c"}];
    Render.modal("银行卡",`<div class="bank-cards">${list.map(k=>
      `<div class="bank-card-item" style="background:${k.c}"><div class="bc-bank">${k.bank}</div><div class="bc-no tnum">${k.no}</div></div>`).join("")}</div>`,
      [{text:"完成",primary:true}]);
  }
  function walletPage(state){
    const box=el("div","wallet");
    const pay=payDataOf(state);
    const card=el("button","wallet-card");
    card.innerHTML=`<div class="wc-l">零钱</div><div class="wc-r">¥${(pay.balance||0).toFixed(2)} ›</div>`;
    card.onclick=()=>{ AudioX.tap(); GO({wxPage:"bills"}); }; box.appendChild(card);
    [["bills","账单",WX_ICONS.bill,null],
     ["bank","银行卡",WX_ICONS.card,"bank"],
     ["card","卡包",CARD_PACK_ICON,"card"]].forEach(([p,n,ic,kind])=>{
      const r=el("button","wallet-row");
      r.innerHTML=`<span class="wr-ic">${ic}</span><span class="wr-n">${n}</span><span class="wr-a">›</span>`;
      r.onclick=()=>{ AudioX.tap();
        if(kind==="bank") bankCardsModal(); else GO({wxPage:p}); };
      box.appendChild(r);
    });
    return box;
  }

  // 账单（三色）
  function billsPage(state){
    const box=el("div","bills");
    const pay=payDataOf(state);
    (pay.bills||[]).forEach(b=>{
      const neg=String(b.a).indexOf("-")===0, pos=String(b.a).indexOf("+")===0;
      const r=el("div","bill-row");
      r.innerHTML=`<div class="bl-l"><div class="bl-n">${b.n}</div><div class="bl-t">${b.t}</div></div>
        <div class="bl-a ${neg?"out":pos?"in":"neutral"}">${b.a}</div>`;
      box.appendChild(r);
    });
    return box;
  }

  // 小程序列表
  function minisPage(state){
    const box=el("div","minis");
    box.appendChild(el("div","svc-title","最近使用"));
    const grid=el("div","mini-grid");
    const md=featureData(state,"mini");
    (md.list||[]).forEach(m=>{
      const b=el("button","mini-app");
      b.innerHTML=`<span class="ma-ic" style="background:${m.c}">${miniIcon(m)}</span><span class="ma-n">${m.n}</span>`;
      b.onclick=()=>{ AudioX.tap(); GO({wxPage:"mini:"+m.id}); }; grid.appendChild(b);
    });
    box.appendChild(grid);
    return box;
  }

  // 小程序运行页（带微信胶囊）
  function miniRunPage(state,id){
    const md=featureData(state,"mini");
    const m=(md.list||[]).find(x=>x.id===id);
    if(!m) return wxShell("小程序",state,minisPage(state),null);
    const wrap=el("div","stage os-wrap"); wrap.appendChild(statusBar(state));
    const cap=el("div","mini-cap");
    cap.innerHTML=`<div class="mc-pill"><button class="mc-dot">•••</button><button class="mc-circle">○</button></div>`;
    cap.querySelector(".mc-circle").onclick=()=>{ AudioX.tap(); GO({wxPage:"minis"}); };
    wrap.appendChild(cap);
    const root=el("div","mini-run app-body");
    const head=el("div","mr-head");
    head.innerHTML=`<span class="mr-ic" style="background:${m.c}">${miniIcon(m)}</span><span>${m.n}</span>`;
    root.appendChild(head);
    root.appendChild(miniContent(m,state));
    wrap.appendChild(root);
    return wrap;
  }
  function miniContent(m,state){
    const box=el("div","mr-body");
    if(m.open==="qrcode"){
      box.innerHTML=`<div class="mr-qr"><div class="qr-grid">${qrCells()}</div><div class="mr-tip">乘车码 · 扫码乘车</div></div>`;
    } else if(m.open==="ledger"){
      const pay=payDataOf(state);
      (pay.bills||[]).forEach(b=>{
        const r=el("div","bill-row");
        r.innerHTML=`<div class="bl-l"><div class="bl-n">${b.n}</div><div class="bl-t">${b.t}</div></div><div class="bl-a">${b.a}</div>`;
        box.appendChild(r);
      });
    } else {
      box.appendChild(miniWebContent(m,state));
    }
    return box;
  }
  // 买菜底部结算栏
  function groceryCartBar(state){
    const bar=el("div","grocery-cart");
    const n=state.miniCart||0;
    bar.innerHTML=`<span class="gc-ic">菜篮 <b class="tnum">${n}</b> 件</span><button class="gc-go">去结算</button>`;
    bar.querySelector(".gc-go").onclick=()=>{ AudioX.tap();
      if(!state.miniCart){ Engine.toast("菜篮还是空的"); return; }
      state.miniCart=0;
      const bb=bar.querySelector("b"); if(bb) bb.textContent=0;
      Engine.toast("订单已提交，骑手正在取货"); };
    return bar;
  }
  function updateCartBar(state,box){
    const b=box.querySelector(".grocery-cart b"); if(b) b.textContent=state.miniCart||0;
  }
  // web 类小程序：按 kind 渲染真实拟真界面
  function miniWebContent(m,state){
    const box=el("div","mw-wrap");
    const kind=m.kind;
    if(kind==="grocery"){
      const goods=[
        {img:IMG.market,t:"嫩豆腐 一块",p:3.5},{img:IMG.store,t:"青菜 一把",p:2.8},
        {img:IMG.money,t:"鸡蛋 10 个",p:9.9},{img:IMG.market,t:"豆制品 拼盘",p:6}];
      goods.forEach(g=>{ const r=el("div","mw-goods");
        r.innerHTML=`<img src="${g.img}"><div class="mwg-bd"><div class="mwg-t">${g.t}</div><div class="mwg-p tnum">¥${g.p}</div></div><button class="mwg-add">＋</button>`;
        r.querySelector(".mwg-add").onclick=()=>{ AudioX.tap();
          state.miniCart=(state.miniCart||0)+1; Engine.toast("已加入菜篮");
          updateCartBar(state,box); };
        box.appendChild(r); });
      box.appendChild(groceryCartBar(state));
    } else if(kind==="parcel"){
      box.innerHTML=`<div class="mw-search"><input placeholder="输入单号查询" readonly><button class="mws-btn">查询</button></div>`;
      box.querySelector(".mws-btn").onclick=()=>{ AudioX.tap(); Engine.toast("请输入单号后再查询"); };
      const list=[{n:"SF2617",s:"已签收",t:"驿站代取",on:true},{n:"YT8842",s:"运输中",t:"预计明天送达"},{n:"ZT0531",s:"已揽收",t:"画材店发出"}];
      list.forEach(x=>{ const r=el("div","mw-parcel");
        r.innerHTML=`<div class="mwp-dot ${x.on?"on":""}"></div><div class="mwp-bd"><div class="mwp-n tnum">${x.n}</div><div class="mwp-s">${x.s} · ${x.t}</div></div>`;
        box.appendChild(r); });
    } else if(kind==="health"){
      box.innerHTML=`<div class="mw-hero"><div class="mwh-ring"><span class="tnum">6823</span><small>步</small></div><div class="mwh-tip">今日步数</div></div>`;
      const cards=[{t:"心率",v:"72",u:"次/分"},{t:"睡眠",v:"6.5",u:"小时"},{t:"久坐提醒",v:"3",u:"次"}];
      cards.forEach(c=>{ const r=el("div","mw-hcard");
        r.innerHTML=`<span>${c.t}</span><b class="tnum">${c.v}</b><small>${c.u}</small>`; box.appendChild(r); });
    } else if(kind==="job"){
      const jobs=[{t:"超市理货员",p:"3500-4000",tm:"早班 6:00-14:00"},{t:"食堂帮工",p:"3000-3500",tm:"包午饭"},{t:"仓库分拣",p:"计件",tm:"时间灵活"}];
      jobs.forEach(j=>{ const r=el("button","mw-job");
        r.innerHTML=`<div class="mwj-t">${j.t}</div><div class="mwj-p tnum">¥${j.p}</div><div class="mwj-tm">${j.tm}</div>`;
        r.onclick=()=>{ AudioX.tap(); Engine.toast("已查看联系方式"); }; box.appendChild(r); });
    } else if(kind==="draw"){
      box.appendChild(el("div","mw-draw-t","作品流"));
      const grid=el("div","mw-draw-grid");
      [IMG.sprout,IMG.sketchbook,IMG.artroom,IMG.linxiao,IMG.exhibit,IMG.sprout].forEach(im=>{
        const b=el("button","mwd-cell"); b.innerHTML=`<img src="${im}">`;
        b.onclick=()=>{ AudioX.tap(); Engine.toast("打开作品"); }; grid.appendChild(b); });
      box.appendChild(grid);
    } else {
      box.innerHTML=`<div class="mr-empty">${m.n}</div>`;
    }
    return box;
  }

  /* ---- 购物电商链路 ---- */
  function shopDataOf(state){
    const node=NODES[state.nodeId];
    const local=node.devices[state.device]&&node.devices[state.device].apps.shop;
    return local||(COMMONS[state.device]&&COMMONS[state.device].shop)||{goods:[]};
  }
  function addrOf(state){
    return state.addr||(state.addr={n:state.device==="ashu"?"李树":"周桂琴",
      ph:"138****"+(state.device==="ashu"?"6172":"3271"),
      a:"临江市 建设小区 3 栋 2 单元 501"});
  }
  function shopPage(state){
    const box=el("div","shop-list");
    const sd=shopDataOf(state);
    (sd.goods||[]).forEach(g=>{
      const r=el("button","goods-cell");
      r.innerHTML=`<img class="gc-img" src="${g.img}"><div class="gc-bd">
        <div class="gc-t">${g.title}</div>
        <div class="gc-sold">已售 ${g.sold}</div>
        <div class="gc-price"><span class="gp">¥${g.price}</span><span class="go">¥${g.old}</span></div></div>`;
      r.onclick=()=>{ AudioX.tap(); GO({wxPage:"goods:"+g.id,buySpec:null,buyQty:1}); };
      box.appendChild(r);
    });
    return box;
  }
  function goodsPage(state,id){
    const g=(shopDataOf(state).goods||[]).find(x=>x.id===id);
    if(!g) return wxShell("购物",state,shopPage(state),"service");
    const wrap=el("div","stage os-wrap"); wrap.appendChild(statusBar(state));
    const nav=el("div","navbar");
    nav.innerHTML=`<button class="back">‹</button><div class="ttl">商品详情</div><span class="act">⋯</span>`;
    nav.querySelector(".back").onclick=()=>{ AudioX.tap(); GO({wxPage:"shop"}); };
    wrap.appendChild(nav);
    const root=el("div","goods-detail app-body");
    const big=el("img","gd-img"); big.src=g.img; root.appendChild(big);
    const info=el("div","gd-info");
    info.innerHTML=`<div class="gd-price"><span class="gp-big">¥${g.price}</span><span class="go">¥${g.old}</span>
      <span class="gd-sold">已售 ${g.sold}</span></div><div class="gd-title">${g.title}</div>`;
    root.appendChild(info);
    const spec=el("div","gd-spec");
    spec.appendChild(el("div","gd-label","选择规格"));
    const sw=el("div","spec-wrap");
    g.spec.forEach(s=>{
      const b=el("button","spec-opt"+((state.buySpec||g.spec[0])===s?" on":""));
      b.textContent=s; b.onclick=()=>{ AudioX.tap(); GO({buySpec:s}); }; sw.appendChild(b);
    });
    spec.appendChild(sw); root.appendChild(spec);
    const qty=el("div","gd-qty");
    qty.innerHTML=`<span class="gd-label">数量</span><span class="qty-ctl">
      <button class="q-btn">−</button><span class="q-num">${state.buyQty||1}</span><button class="q-btn">＋</button></span>`;
    const qn=qty.querySelector(".q-num");
    qty.querySelectorAll(".q-btn")[0].onclick=()=>{ if((state.buyQty||1)>1) GO({buyQty:(state.buyQty||1)-1}); };
    qty.querySelectorAll(".q-btn")[1].onclick=()=>GO({buyQty:(state.buyQty||1)+1});
    root.appendChild(qty);
    const foot=el("div","gd-foot");
    foot.innerHTML=`<button class="gf-cart">加入购物车</button><button class="gf-buy">立即购买</button>`;
    const chosen=state.buySpec||g.spec[0];
    foot.querySelector(".gf-cart").onclick=()=>{ AudioX.tap(); Engine.toast("已加入购物车"); };
    foot.querySelector(".gf-buy").onclick=()=>{ AudioX.tap(); GO({wxPage:"checkout",buyGoods:g.id,buySpec:chosen}); };
    root.appendChild(foot);
    wrap.appendChild(root);
    return wrap;
  }
  function checkoutPage(state){
    const g=(shopDataOf(state).goods||[]).find(x=>x.id===state.buyGoods);
    if(!g) return wxShell("购物",state,shopPage(state),"service");
    const spec=state.buySpec||g.spec[0], qty=state.buyQty||1, total=(g.price*qty);
    const wrap=el("div","stage os-wrap"); wrap.appendChild(statusBar(state));
    const nav=el("div","navbar");
    nav.innerHTML=`<button class="back">‹</button><div class="ttl">确认订单</div>`;
    nav.querySelector(".back").onclick=()=>{ AudioX.tap(); GO({wxPage:"goods:"+g.id}); };
    wrap.appendChild(nav);
    const root=el("div","checkout app-body");
    const ad=addrOf(state);
    const addr=el("div","co-addr");
    addr.innerHTML=`<div class="ca-n">${ad.n} ${ad.ph}</div><div class="ca-a">${ad.a}</div><span class="ca-a2">›</span>`;
    root.appendChild(addr);
    const item=el("div","co-item");
    item.innerHTML=`<img src="${g.img}"><div class="ci-bd"><div class="ci-t">${g.title}</div>
      <div class="ci-spec">${spec} × ${qty}</div><div class="ci-p">¥${g.price}</div></div>`;
    root.appendChild(item);
    const sum=el("div","co-sum");
    sum.innerHTML=`<span>合计</span><span class="cs-total">¥${total.toFixed(2)}</span>`;
    root.appendChild(sum);
    const pay=el("button","co-pay");
    pay.innerHTML=`<span>微信支付</span><span class="cp-a">›</span>`;
    pay.onclick=()=>wechatPayModal(state,total,()=>{
      if(!state.shopOrders) state.shopOrders=[];
      state.shopOrders.unshift({t:g.title,spec,qty,total:total.toFixed(2),st:"待收货"});
      GO({wxPage:"orderok"});
    });
    root.appendChild(pay);
    const submit=el("button","co-submit"); submit.textContent="提交订单";
    submit.onclick=()=>pay.click();
    root.appendChild(submit);
    wrap.appendChild(root);
    return wrap;
  }
  function wechatPayModal(state,amt,onOk){
    Render.modal("请输入支付密码",`<div class="pay-amt">¥${amt.toFixed(2)}</div>
      <div class="pwd-box">${[0,1,2,3,4,5].map(()=>'<i></i>').join("")}</div>
      <div class="pay-tip">请核对金额，再验证支付密码</div>`,[
      {text:"取消",cancel:true},
      {text:"确认支付",primary:true,onClick:()=>{
        const dots=document.querySelectorAll(".modal .pwd-box i");
        const btn=document.querySelector(".modal .primary"); if(btn) btn.disabled=true;
        dots.forEach((d,i)=>setTimeout(()=>{ d.classList.add("on"); AudioX.tap(); },110*(i+1)));
        AudioX.pay();
        setTimeout(()=>{ const mask=document.querySelector(".modal-mask"); if(mask) mask.remove(); onOk(); },
          110*dots.length+220);
        return false;  // 阻止弹窗自动关闭，让密码动画在弹窗内可见播放
      }}
    ]);
  }
  function orderOkPage(state){
    const wrap=el("div","stage os-wrap"); wrap.appendChild(statusBar(state));
    const nav=el("div","navbar");
    nav.innerHTML=`<div class="ttl">支付结果</div>`; wrap.appendChild(nav);
    const root=el("div","order-ok app-body");
    root.innerHTML=`<div class="ok-ic ok-ic-svg"></div><div class="ok-t">支付成功</div>`;
    root.querySelector(".ok-ic").innerHTML=UI_ICONS.check;
    const od=el("div","ok-orders");
    (state.shopOrders||[]).forEach(o=>{
      const r=el("div","ok-order");
      r.innerHTML=`<div class="oo-t">${o.t}</div><div class="oo-s">${o.spec} × ${o.qty}</div>
        <div class="oo-r">¥${o.total} <span>${o.st}</span></div>`; od.appendChild(r);
    });
    root.appendChild(od);
    const b=el("button","co-submit"); b.textContent="完成";
    b.onclick=()=>{ AudioX.tap(); GO({wxPage:"shop"}); }; root.appendChild(b);
    wrap.appendChild(root);
    return wrap;
  }
  function placeholderPage(p,state){
    if(p==="scan") return scanView();
    if(p==="settings") return wxSettingsView();
    if(p==="fav") return favPage(state);
    if(p==="card") return cardPage(state);
    const box=el("div","empty-state");
    box.innerHTML=`<div class="es-ic">${WX_ICONS.video}</div><div class="es-tx">暂时没有推荐</div>`;
    return box;
  }
  // 收藏：真实收藏列表（链接 / 图片 / 笔记）
  function favPage(state){
    const box=el("div","fav-page");
    const d=featureData(state,"fav");
    (d.items||[]).forEach(it=>{
      const r=el("button","fav-cell fav-"+it.type);
      if(it.type==="img"){
        r.innerHTML=`<img class="fc-img" src="${it.img}"><div class="fc-bd"><div class="fc-t">${it.t}</div><div class="fc-sub">图片</div></div>`;
      } else if(it.type==="note"){
        r.innerHTML=`<span class="fc-ic" style="background:#5d7a4a">${WX_ICONS.fav}</span><div class="fc-bd"><div class="fc-t">${it.t}</div><div class="fc-sub">笔记</div></div>`;
      } else {
        r.innerHTML=`<span class="fc-ic" style="background:#576b95">${WX_ICONS.chat}</span><div class="fc-bd"><div class="fc-t">${it.t}</div><div class="fc-sub">${it.src||"链接"}</div></div>`;
      }
      r.onclick=()=>{ AudioX.tap(); GO({wxPage:"favview:"+it.id}); };
      box.appendChild(r);
    });
    return box;
  }
  function favViewContent(it,state){
    const root=el("div","fav-detail");
    if(it.type==="img"){ root.innerHTML=`<img class="fd-img" src="${it.img}"><div class="fd-cap">${it.t}</div>`; }
    else if(it.type==="note"){ root.innerHTML=`<div class="fd-note font-kai">${it.t}</div>`; }
    else { root.innerHTML=`<div class="fd-link"><div class="fl-t font-serif">${it.t}</div><div class="fl-src">${it.src||""}</div><div class="fl-body">内容已缓存，可离线查看。这是你收藏时保存的版本。</div></div>`; }
    return root;
  }
  function favItemById(state,id){
    const d=featureData(state,"fav"); return (d.items||[]).find(x=>x.id===id);
  }
  // 卡包：会员卡 / 优惠券 / 票券
  function cardPage(state){
    const box=el("div","card-page");
    const d=featureData(state,"card");
    (d.items||[]).forEach(it=>{
      const r=el("button","card-cell");
      const tag={coupon:"优惠券",member:"会员卡",voucher:"票券"}[it.type]||"卡券";
      r.innerHTML=`<div class="cc-left" style="background:${it.c}"><div class="cc-tag">${tag}</div><div class="cc-t">${it.t}</div></div>
        <div class="cc-bd"><div class="cc-shop">${it.shop}</div><div class="cc-sub">${it.sub||""}</div></div>`;
      r.onclick=()=>{ AudioX.tap(); GO({wxPage:"cardview:"+it.id}); };
      box.appendChild(r);
    });
    return box;
  }
  function cardViewContent(it,state){
    const root=el("div","card-detail");
    root.innerHTML=`<div class="cd-card" style="background:${it.c}"><div class="cd-t">${it.t}</div><div class="cd-shop">${it.shop}</div></div>
      <div class="cd-rows"><div class="cdr"><span>说明</span><span>${it.sub||""}</span></div>
      <div class="cdr"><span>名称</span><span>${it.shop}</span></div></div>
      <button class="cd-use primary-btn">出示卡券</button>`;
    root.querySelector(".cd-use").onclick=()=>{ AudioX.tap(); Engine.toast("已出示，等待商家确认"); };
    return root;
  }
  function cardItemById(state,id){
    const d=featureData(state,"card"); return (d.items||[]).find(x=>x.id===id);
  }
  // 扫一扫：模拟相机取景框
  function contactNewPage(state){
    const box=el("div","ct-list");
    const w=state.device==="ashu"?{n:"马老师",w:"马",c:"#3c5a78",tip:"我是马老师"}:{n:"老周",w:"周",c:"#5a6b5a",tip:"摊位老周"};
    const r=el("div","ct-new");
    const btn=state.contactAccepted
      ?`<button class="ct-accept done" disabled>已添加</button>`
      :`<button class="ct-accept">接受</button>`;
    r.innerHTML=`<span class="ct-av" style="background:${w.c}">${w.w}</span><div class="ct-bd"><div class="ct-n">${w.n}</div><div class="ct-tip">${w.tip}</div></div>${btn}`;
    const ab=r.querySelector(".ct-accept");
    if(ab) ab.onclick=()=>{ AudioX.tap(); state.contactAccepted=true; Engine.renderCurrent(); Engine.toast("已添加"); };
    box.appendChild(r); return box;
  }
  function contactGroupsPage(state){
    const box=el("div","ct-list");
    (state.device==="ashu"?["一家人","班级群","画室集训群"]:["一家人","摊位群","老姐妹群"]).forEach(g=>{
      const r=el("button","ct-row");
      r.innerHTML=`<span class="ct-av" style="background:#576b95">${g.charAt(0)}</span><span class="ct-n">${g}</span>`;
      r.onclick=()=>AudioX.tap(); box.appendChild(r); });
    return box;
  }
  function contactTagsPage(state){
    const box=el("div","ct-list");
    (state.device==="ashu"?["画画","同学","家人"]:["亲戚","摊位","家里"]).forEach((t,i)=>{
      const r=el("button","ct-row");
      r.innerHTML=`<span class="ct-tag">#</span><span class="ct-n">${t}</span><span class="ct-cnt tnum">${2+i}</span>`;
      r.onclick=()=>AudioX.tap(); box.appendChild(r); });
    return box;
  }
  function contactOfficialPage(state){
    const box=el("div","ct-list");
    (state.device==="ashu"?[{n:"美术高考",c:"#3c78d8",w:"美"},{n:"色彩教程",c:"#5d7a4a",w:"色"},{n:"画材测评",c:"#8a6a3c",w:"画"}]:[{n:"健康科普",c:"#c95a5a",w:"健"},{n:"家常菜",c:"#5d7a4a",w:"家"},{n:"临江招聘",c:"#576b95",w:"招"}]).forEach(s=>{
      const r=el("button","ct-row");
      r.innerHTML=`<span class="ct-av" style="background:${s.c}">${s.w}</span><div class="ct-bd"><div class="ct-n">${s.n}</div><div class="ct-tip">订阅号</div></div>`;
      r.onclick=()=>AudioX.tap(); box.appendChild(r); });
    return box;
  }
  function profilePage(state){
    const isA=state.device==="ashu", info=C[state.device];
    const box=el("div","profile");
    box.innerHTML=`<div class="pf-top"><span class="pf-av" style="background:${info.c}">${info.w}</span><div class="pf-bd"><div class="pf-n">${info.n}</div><div class="pf-id">微信号：${isA?"ashu2026":"guiqin"}</div></div></div>`;
    [["头像",""],["名字",info.n],["我的地址","建设小区 3 栋"],["二维码名片",""],["更多信息",""]].forEach(([t,v])=>{
      const r=el("button","pf-row");
      r.innerHTML=`<span>${t}</span><span class="pf-v">${v?v+" ›":"›"}</span>`;
      r.onclick=()=>{ AudioX.tap();
        if(t==="二维码名片") showQrCard(state);
        else Engine.toast(v?("当前："+v):("已进入「"+t+"」")); };
      box.appendChild(r); });
    return box;
  }
  function showQrCard(state){
    Render.modal("我的二维码",`<div class="qr-card"><div class="qr-grid">${qrCells()}</div>
      <div class="qr-name">${C[state.device].n} · 扫一扫加我</div></div>`,[
      {text:"完成",primary:true}]);
  }
  function scanView(){
    const box=el("div","scan-view");
    box.innerHTML=`<div class="scan-frame"><i class="tl"></i><i class="tr"></i><i class="bl"></i><i class="br"></i>
      <div class="scan-line"></div></div><div class="scan-tip">将二维码 / 条码放入框内，即可自动扫描</div>`;
    return box;
  }
  // 微信设置：真实设置列表
  function wxSettingsView(){
    const box=el("div","wx-settings");
    const list=el("div","wxset-list");
    ["账号与安全","新消息通知","隐私","通用","帮助与反馈","关于微信"].forEach(r=>{
      const b=el("button","wxset-row");
      b.innerHTML=`<span>${r}</span><span class="wxset-a">›</span>`;
      b.onclick=()=>AudioX.tap(); list.appendChild(b);
    });
    box.appendChild(list);
    return box;
  }

  function chatThread(thread, state, onPhoto){
    const rk=state.nodeId+"_"+thread.id;
    if(!state.chatExtra[rk]) state.chatExtra[rk]=[];
    const body=el("div","wechat");
    const scroll=el("div","chat-scroll");
    // 连续消息：同一发送者相邻时只在首条显示头像，中间条隐藏并收紧间距
    let lastSender=null;
    const appendHead=(mine,who,node)=>{
      const cont=!mine && who===lastSender;
      if(!mine){ if(cont) node.classList.add("cont"); else node.appendChild(avatar(who)); }
      lastSender=who;
    };
    thread.msgs.forEach(m=>{
      if(m.t==="sys"){ const w=el("div","msg sys"); w.appendChild(el("div","bubble",m.x));
        scroll.appendChild(w); lastSender=null; return; }
      const mine=m.f===state.device;
      const w=el("div","msg"+(mine?" me":""));
      appendHead(mine,m.f,w);
      const b=el("div","bubble");
      if(m.t==="img"){ const im=el("img"); im.src=m.x; im.onclick=()=>onPhoto(m.x,m.d); b.appendChild(im); }
      else if(m.t==="voice"){ b.appendChild(voiceUI(m.x)); }
      else b.textContent=m.x;
      w.appendChild(b); scroll.appendChild(w);
    });
    // 后续统一流：玩家与对方按时间交错，保留温度
    state.chatExtra[rk].forEach(c=>{
      const w=el("div","msg"+(c.me?" me":""));
      appendHead(c.me,c.f,w);
      const b=el("div","bubble"); b.textContent=c.x; w.appendChild(b); scroll.appendChild(w);
    });
    if(thread.typing){ const t=el("div","typing"); t.innerHTML=`<div class="tb"><i></i><i></i><i></i></div>`; scroll.appendChild(t); }
    body.appendChild(scroll);
    const input=el("div","chat-input");
    input.innerHTML=`<span class="ib ib-svg">${UI_ICONS.mic}</span><div class="field"></div><span class="ib ib-svg">${UI_ICONS.face}</span><span class="ib ib-svg">${UI_ICONS.plus}</span>`;
    input.querySelector(".field").onclick=()=>replyMenu(thread,state,rk);
    body.appendChild(input);
    const wrap=el("div","stage os-wrap");
    wrap.appendChild(statusBar(state));
    const nav=el("div","navbar");
    const name=(C[thread.id]||{n:thread.id}).n;
    nav.innerHTML=`<button class="back">‹</button><div class="ttl">${name}</div><span class="act">…</span>`;
    nav.querySelector(".back").onclick=()=>{ AudioX.tap(); GO({thread:null,wxPage:null}); };
    body.classList.add("app-body");
    wrap.appendChild(nav); wrap.appendChild(body);
    return wrap;
  }
  // 通用：对方来消息，写入对应会话流
  function pushIncoming(state,rk,who,text,when){
    if(!state.chatExtra[rk]) state.chatExtra[rk]=[];
    const run=()=>{ state.chatExtra[rk].push({me:false,f:who,x:text});
      AudioX.notify(); if(state.app==="wechat") Engine.renderCurrent(); };
    if(when) setTimeout(run,when); else run();
  }
  // 顶部微信通知横幅
  function notifyBanner(who,text){
    const b=el("div","wx-banner");
    b.innerHTML=`<div class="wxb-av" style="background:${(C[who]||{c:"#888"}).c}">${(C[who]||{w:"?"}).w}</div>
      <div class="wxb-bd"><div class="wxb-n">${(C[who]||{n:who}).n}</div><div class="wxb-x">${text}</div></div>`;
    document.body.appendChild(b);
    requestAnimationFrame(()=>b.classList.add("show"));
    setTimeout(()=>{ b.classList.remove("show"); setTimeout(()=>b.remove(),400); },3200);
  }
  // 玩家在微信发消息后，对方按序回应
  function afterReply(thread,state,rk){
    if(!thread.after||!thread.after.length) return;
    const mineCount=state.chatExtra[rk].filter(c=>c.me).length;
    const resp=thread.after[mineCount-1];
    if(resp) pushIncoming(state,rk,thread.id,resp,950);
  }
  function playerSend(thread,state,rk,x){
    state.chatExtra[rk].push({me:true,x});
    AudioX.send(); afterReply(thread,state,rk);
  }
  function replyMenu(thread,state,rk){
    document.querySelectorAll(".reply-sheet").forEach(x=>x.remove());
    const mask=el("div","reply-mask"), sheet=el("div","reply-sheet");
    const send=x=>{ playerSend(thread,state,rk,x); mask.remove(); Engine.renderCurrent(); };
    const opts=(thread.quick&&thread.quick.length)?thread.quick:["嗯，知道了","好的","晚点再说"];
    opts.forEach(o=>{ const b=el("button","reply-opt"); b.textContent=o; b.onclick=()=>send(o); sheet.appendChild(b); });
    const kb=el("button","reply-opt"); kb.textContent="自己输入";
    kb.onclick=()=>{ mask.remove(); customReply(thread,state,rk); }; sheet.appendChild(kb);
    mask.appendChild(sheet); document.body.appendChild(mask);
    mask.onclick=e=>{ if(e.target===mask) mask.remove(); };
  }
  function customReply(thread,state,rk){
    Render.modal("输入消息","",[
      {text:"取消",cancel:true},
      {text:"发送",primary:true,onClick:()=>{
        const i=document.querySelector(".modal input");
        if(i&&i.value.trim()){ playerSend(thread,state,rk,i.value.trim()); Engine.renderCurrent(); }
      }}
    ]);
    setTimeout(()=>{ const mb=document.querySelector(".modal .m-b");
      mb.innerHTML='<input style="width:100%;height:44px;border:1px solid #ddd;border-radius:8px;padding:0 12px;font-size:15px">';
      mb.querySelector("input").focus(); },10);
  }
  function payDataOf(state){
    const node=NODES[state.nodeId];
    const local=node.devices[state.device]&&node.devices[state.device].apps.pay;
    return local||(COMMONS[state.device]&&COMMONS[state.device].pay)||{};
  }
  function getPayContext(state){
    const c=payDataOf(state).context;
    return c||{btn:"向商家付款",label:"扫码付款",confirm:"向商家付款",monologue:"钱花出去了，接下来得省着点。"};
  }
  function payFlow(state,pk){
    const ctx=getPayContext(state);
    const mask=el("div","reply-mask"),sheet=el("div","reply-sheet");
    const confirm=amt=>{ mask.remove(); confirmPay(state,pk,amt); };
    [5,10,20,50,100].forEach(a=>{ const b=el("button","reply-opt");
      b.textContent="¥"+a; b.onclick=()=>confirm(a); sheet.appendChild(b); });
    const custom=el("button","reply-opt"); custom.textContent="其他金额";
    custom.onclick=()=>{ mask.remove(); customAmount(state,pk); }; sheet.appendChild(custom);
    mask.appendChild(sheet); document.body.appendChild(mask);
    mask.onclick=e=>{ if(e.target===mask) mask.remove(); };
  }
  function customAmount(state,pk){
    Render.modal("输入金额","",[
      {text:"取消",cancel:true},
      {text:"下一步",primary:true,onClick:()=>{
        const i=document.querySelector(".modal input");
        const v=parseFloat(i&&i.value);
        if(v>0){ confirmPay(state,pk,v); } else { Render.toast("请输入正确金额"); return false; }
      }}
    ]);
    setTimeout(()=>{ const mb=document.querySelector(".modal .m-b");
      mb.innerHTML='<input inputmode="decimal" style="width:100%;height:44px;border:1px solid #ddd;border-radius:8px;padding:0 12px;font-size:16px">';
      mb.querySelector("input").focus(); },10);
  }
  function confirmPay(state,pk,amt){
    const pc=getPayContext(state);
    Render.modal("确认支付",`${pc.confirm} <b>¥${amt.toFixed(2)}</b>`,[
      {text:"取消",cancel:true},
      {text:"确认支付",primary:true,onClick:()=>{
        state.payTx[pk].push({n:pc.label,t:"刚刚",a:"-"+amt.toFixed(2)});
        AudioX.pay(); Engine.renderCurrent();
        // 付款的情感回响
        if(pc.echo && pc.target){
          const rk2=state.nodeId+"_"+pc.target, flag="pay_"+pk+"_"+state.payTx[pk].length;
          if(!state.echoDone[flag]){ state.echoDone[flag]=true;
            AudioX.chime(); AudioX.theme("warm");
            pushIncoming(state,rk2,pc.target,pc.echo,1000);
            notifyBanner(pc.target,pc.echo); }
        }
        if(pc.monologue) setTimeout(()=>monologue(pc.monologue,state),500);
      }}
    ]);
  }
  // 内心独白弹窗（温柔、非打断式）
  function monologue(text,state){
    Render.modal("阿树心里",`<div style="line-height:1.7;color:#333">${text}</div>`,[
      {text:"继续",primary:true}
    ]);
  }
  function voiceUI(dur){
    const v=el("div","voice");
    v.innerHTML=`<span class="bars">${[6,10,14,9,5].map(h=>`<i style="height:${h}px"></i>`).join("")}</span><span class="dur">${dur||3}″</span>`;
    return v;
  }

  /* ---- 朋友圈（微信内页） ---- */
  function momentsPage(data,state){
    const wrap=el("div","stage os-wrap");
    const sb=statusBar(state); sb.classList.add("sb-overlay"); wrap.appendChild(sb);
    const nav=el("div","navbar moments-nav");
    nav.innerHTML=`<button class="back">‹</button><div class="ttl">朋友圈</div><span class="act act-svg"></span>`;
    nav.querySelector(".act").innerHTML=WX_ICONS.camera;
    nav.querySelector(".act svg").style.width="22px";
    nav.querySelector(".act svg").style.height="22px";
    nav.querySelector(".act").onclick=()=>{ AudioX.tap(); composeMoment(state); };
    nav.querySelector(".back").onclick=()=>{ AudioX.tap(); GO({wxPage:null,wxView:"discover"}); };
    wrap.appendChild(nav);
    const root=el("div","moments");
    const cover=el("div","moment-cover");
    cover.innerHTML=`<img src="${data.cover}"><div class="me-tag"><span>${C[state.device].n}</span><img src="${IMG.pAshu}"></div>`;
    root.appendChild(cover);
    const list=el("div","moment-list");
    const refresh=()=>Engine.renderCurrent();
    (state.myMoments||[]).forEach(mo=>{
      const item=el("div","moment");
      item.appendChild(avatar(mo.who));
      const bd=el("div","mbd");
      bd.innerHTML=`<div class="mname">${C[mo.who].n}</div><div class="mtext">${mo.text||""}</div>`;
      if(mo.imgs){ const g=el("div","mimgs n"+mo.imgs.length);
        mo.imgs.forEach(s=>{ const im=el("img"); im.src=s; im.onclick=()=>photo(s); g.appendChild(im); });
        bd.appendChild(g); }
      bd.appendChild(el("div","mfoot",`<span class="mtime">${mo.time}</span>`));
      item.appendChild(bd); list.appendChild(item);
    });
    data.list.forEach((mo,i)=>{
      const key=state.nodeId+"_"+i;
      if(!state.social[key]) state.social[key]={liked:false,my:[]};
      const st=state.social[key];
      const item=el("div","moment");
      item.appendChild(avatar(mo.who));
      const bd=el("div","mbd");
      bd.innerHTML=`<div class="mname">${C[mo.who].n}</div><div class="mtext">${mo.text||""}</div>`;
      if(mo.imgs){
        const g=el("div","mimgs n"+mo.imgs.length);
        mo.imgs.forEach(s=>{ const im=el("img"); im.src=s; im.onclick=()=>photo(s); g.appendChild(im); });
        bd.appendChild(g);
      }
      const ft=el("div","mfoot");
      ft.innerHTML=`<span class="mtime">${mo.time}</span>`;
      const op=el("button","mop"); op.textContent="··"; ft.appendChild(op);
      bd.appendChild(ft);
      const likes=[...(mo.likes||[])];
      if(st.liked && !likes.includes(state.device)) likes.push(state.device);
      const comments=[...(mo.comments||[]), ...st.my.map(x=>({f:state.device,x}))];
      if(likes.length||comments.length){
        const lk=el("div","likebox");
        if(likes.length) lk.innerHTML=`<span class="lk lk-svg"></span>${likes.map(x=>C[x].n).join("，")}`;
        if(likes.length) lk.querySelector(".lk").innerHTML=UI_ICONS.heart;
        comments.forEach(c=>{ const cc=el("div"); cc.style.marginTop="4px";
          cc.innerHTML=`<b style="color:#576b95">${C[c.f].n}：</b>${c.x}`; lk.appendChild(cc); });
        bd.appendChild(lk);
      }
      op.onclick=()=>momentMenu(state,op,st,refresh,mo,i);
      item.appendChild(bd);
      list.appendChild(item);
    });
    root.classList.add("app-body");
    root.appendChild(list); wrap.appendChild(root);
    return wrap;
  }
  function momentMenu(state,anchor,st,refresh,mo,i){
    document.querySelectorAll(".mop-menu").forEach(x=>x.remove());
    const menu=el("div","mop-menu");
    const lb=el("button"); lb.textContent=st.liked?"取消":"赞";
    const cb=el("button"); cb.textContent="评论";
    lb.onclick=()=>{
      const nowLike=!st.liked;
      st.liked=nowLike; menu.remove(); AudioX.like(); refresh();
      if(nowLike && mo.echo && mo.echo.like){
        const flag="like_"+keyOf(state.nodeId,i), rk2=state.nodeId+"_"+mo.who;
        if(!state.echoDone[flag]){ state.echoDone[flag]=true;
          pushIncoming(state,rk2,mo.who,mo.echo.like,1100);
          notifyBanner(mo.who,mo.echo.like); }
      }
    };
    cb.onclick=()=>{ menu.remove(); commentBox(state,st,refresh,mo,i); };
    menu.appendChild(lb); menu.appendChild(cb);
    anchor.parentElement.style.position="relative";
    anchor.parentElement.appendChild(menu);
  }
  function keyOf(nid,i){ return nid+"_"+i; }
  function commentBox(state,st,refresh,mo,i){
    Render.modal("发表评论","",[
      {text:"取消",cancel:true},
      {text:"发送",primary:true,onClick:()=>{
        const inp=document.querySelector(".modal input");
        if(inp&&inp.value.trim()){
          const x=inp.value.trim(); st.my.push(x); AudioX.send(); refresh();
          if(mo.echo && mo.echo.reply){
            const flag="cmt_"+keyOf(state.nodeId,i)+"_"+st.my.length, rk2=state.nodeId+"_"+mo.who;
            if(!state.echoDone[flag]){ state.echoDone[flag]=true;
              pushIncoming(state,rk2,mo.who,mo.echo.reply,1100);
              notifyBanner(mo.who,mo.echo.reply); }
          }
        }
      }}
    ]);
    setTimeout(()=>{ const mb=document.querySelector(".modal .m-b");
      mb.innerHTML='<input style="width:100%;height:44px;border:1px solid #ddd;border-radius:8px;padding:0 12px;font-size:15px">';
      mb.querySelector("input").focus(); },10);
  }

  /* 朋友圈：发布（纯文字 / 带图） */
  const MOMENT_PICK=[IMG.sprout,IMG.room,IMG.sketchbook,IMG.night,IMG.market,IMG.artroom];
  function composeMoment(state){
    Render.modal("","",[
      {text:"从相册选择",onClick:()=>pickMomentImage(state)},
      {text:"发表纯文字",onClick:()=>editMoment(state,null)},
      {text:"取消",cancel:true}
    ]);
  }
  function pickMomentImage(state){
    let chosen=null;
    Render.modal("选择图片",`<div class="moment-pick-grid"></div>`,[
      {text:"取消",cancel:true},
      {text:"下一步",primary:true,onClick:()=>{
        if(!chosen){ Engine.toast("先选一张图"); return false; }
        editMoment(state,chosen);
      }}
    ]);
    setTimeout(()=>{
      const g=document.querySelector(".moment-pick-grid");
      MOMENT_PICK.forEach(p=>{ const im=el("img"); im.src=p;
        im.onclick=()=>{ chosen=p; g.querySelectorAll("img").forEach(x=>x.classList.remove("sel")); im.classList.add("sel"); };
        g.appendChild(im); });
    },10);
  }
  function editMoment(state,img){
    Render.modal("发表",`<div class="moment-edit"></div>`,[
      {text:"取消",cancel:true},
      {text:"发表",primary:true,onClick:()=>{
        const ta=document.querySelector(".moment-edit textarea");
        const text=ta?ta.value.trim():"";
        if(!text && !img){ Engine.toast("写点什么再发吧"); return false; }
        state.myMoments.unshift({who:state.device,text,imgs:img?[img]:null,time:"刚刚"});
        AudioX.send(); Engine.renderCurrent();
      }}
    ]);
    setTimeout(()=>{
      const box=document.querySelector(".moment-edit");
      if(img){ const im=el("img","me-preview"); im.src=img; box.appendChild(im); }
      const ta=document.createElement("textarea");
      ta.placeholder="这一刻的想法…"; ta.className="moment-ta";
      box.appendChild(ta); ta.focus();
    },10);
  }

  /* ---- 相册 ---- */
  function album(data,state,locked,onUnlock){
    const wrap=el("div","stage os-wrap"); wrap.appendChild(statusBar(state));
    const nav=el("div","navbar");
    nav.innerHTML=`<button class="back">‹</button><div class="ttl">相册</div><span class="act"></span>`;
    nav.querySelector(".back").onclick=state._back; wrap.appendChild(nav);
    const root=el("div","album");
    const tab=state.albumTab||"album";
    const tabs=el("div","album-tabs");
    tabs.innerHTML=`<span data-t="album"${tab==="album"?' class="on"':""}>相册</span><span data-t="photo"${tab==="photo"?' class="on"':""}>照片</span>`;
    root.appendChild(tabs);
    tabs.querySelectorAll("span").forEach(s=>{
      s.onclick=()=>{ if(s.dataset.t!==tab){ AudioX.tap(); GO({albumTab:s.dataset.t}); } };
    });
    if(tab==="photo"){
      const grid=el("div","album-grid all-photos");
      const all=[];
      data.folders.forEach(f=>(f.photos||[]).forEach(p=>{ if(!all.includes(p)) all.push(p); }));
      all.forEach(p=>{ const im=el("img"); im.src=p; im.onclick=()=>Engine.photo(p); grid.appendChild(im); });
      root.appendChild(grid);
    } else {
      const list=el("div","album-folder-grid");
      if(locked){
        const r=el("button","af-cell");
        r.innerHTML=`<div class="af-thumb af-lock">${UI_ICONS.lock}</div><div class="af-n">${locked.name}</div><div class="af-c">${locked.hint}</div>`;
        r.onclick=onUnlock;
        list.appendChild(r);
      }
      data.folders.forEach(f=>{
        const row=el("button","af-cell");
        row.innerHTML=`<img class="af-thumb" src="${f.c}"><div class="af-n">${f.n}</div><div class="af-c">${(f.ct||f.photos.length)} 项</div>`;
        row.onclick=()=>openFolder(f,state);
        list.appendChild(row);
      });
      root.appendChild(list);
    }
    root.classList.add("app-body");
    wrap.appendChild(root);
    return wrap;
  }
  function openFolder(f,state){
    const wrap=el("div","stage os-wrap"); wrap.appendChild(statusBar(state));
    const nav=el("div","navbar");
    nav.innerHTML=`<button class="back">‹</button><div class="ttl">${f.n}</div>`;
    nav.querySelector(".back").onclick=()=>{ AudioX.back(); GO({albumTab:"album"}); }; wrap.appendChild(nav);
    const root=el("div","album"); const grid=el("div","album-grid");
    f.photos.forEach(p=>{ const im=el("img"); im.src=p;
      im.onclick=()=>Engine.photo(p); grid.appendChild(im); });
    root.appendChild(grid);
    root.classList.add("app-body");
    wrap.appendChild(root);
    Engine.mount(wrap);
  }

  /* ============ 电话：拨号 / 通话记录 / 联系人 + 系统通话页 ============ */
  function vibrate(state){ try{ if(navigator.vibrate) navigator.vibrate(12); }catch(e){} }
  function phoneApp(data,state){
    if(state.calling) return callScreen(state);
    const tab=state.phoneTab||"keypad";
    const wrap=el("div","stage os-wrap"); wrap.appendChild(statusBar(state));
    const body=el("div","phone-body app-body");
    if(tab==="keypad") body.appendChild(keypadView(data,state));
    else if(tab==="recents") body.appendChild(recentsView(data,state));
    else body.appendChild(phoneContacts(data,state));
    wrap.appendChild(body);
    wrap.appendChild(phoneTabBar(state,tab));
    return wrap;
  }
  const KEYS=[["1",""],["2","ABC"],["3","DEF"],["4","GHI"],["5","JKL"],["6","MNO"],
    ["7","PQRS"],["8","TUV"],["9","WXYZ"],["*",""],["0","+"],["#",""]];
  function keypadView(data,state){
    const box=el("div","keypad");
    const disp=el("div","dial-display");
    disp.innerHTML=`<span class="dn">${state.dialNum||""}</span>`;
    box.appendChild(disp);
    const grid=el("div","key-grid");
    KEYS.forEach(([k,sub])=>{
      const b=el("button","key");
      b.innerHTML=`<span class="k-n">${k}</span><span class="k-s">${sub}</span>`;
      b.onclick=()=>{ AudioX.tap(); vibrate(state); GO({dialNum:(state.dialNum||"")+k}); };
      grid.appendChild(b);
    });
    box.appendChild(grid);
    const ctl=el("div","dial-ctl");
    const call=el("button","dial-call"); call.innerHTML=UI_ICONS.phone;
    call.onclick=()=>startCall(state,(state.dialNum||"").trim()||"未知号码");
    const del=el("button","dial-del"); del.innerHTML=UI_ICONS.backspace;
    del.onclick=()=>GO({dialNum:(state.dialNum||"").slice(0,-1)});
    ctl.appendChild(el("span")); ctl.appendChild(call); ctl.appendChild(del);
    box.appendChild(ctl);
    return box;
  }
  function recentsView(data,state){
    const box=el("div","recents");
    (data.calls||[]).forEach(c=>{
      const r=el("button","recent-row"+(c.missed?" missed":""));
      const dir=c.type.indexOf("呼入")>=0?"来电":c.type.indexOf("去电")>=0?"去电":c.type;
      r.innerHTML=`<span class="rr-ic">${UI_ICONS.phone}</span>
        <span class="rr-bd"><span class="rr-n">${c.n}</span>
        <span class="rr-t">${dir} · ${c.t}</span></span><span class="rr-a">ⓘ</span>`;
      r.onclick=()=>{ AudioX.tap(); startCall(state,c.n); };
      box.appendChild(r);
    });
    return box;
  }
  function phoneContacts(data,state){
    const box=el("div","recents");
    const names=(data.calls||[]).map(c=>c.n).filter((n,i,a)=>a.indexOf(n)===i);
    names.forEach(n=>{
      const r=el("button","recent-row");
      r.innerHTML=`<span class="rr-av" style="background:${(C[n]||{c:"#888"}).c}">${C[n]?C[n].w:n.charAt(0)}</span>
        <span class="rr-bd"><span class="rr-n">${n}</span></span><span class="rr-a">ⓘ</span>`;
      r.onclick=()=>{ AudioX.tap(); startCall(state,n); }; box.appendChild(r);
    });
    return box;
  }
  function phoneTabBar(state,tab){
    const bar=el("div","phone-tabbar");
    [["contacts","联系人"],["keypad","拨号"],["recents","通话记录"]].forEach(([id,n])=>{
      const b=el("button","ptb"+(tab===id?" active":"")); b.textContent=n;
      b.onclick=()=>{ AudioX.tap(); GO({phoneTab:id}); }; bar.appendChild(b);
    });
    return bar;
  }
  function startCall(state,who){
    AudioX.tap(); vibrate(state); clearCallTimer();
    GO({calling:{n:who,sec:0,started:false},dialNum:""});
  }
  let callTimer=null;
  function clearCallTimer(){ if(callTimer){ clearInterval(callTimer); callTimer=null; } }
  // 通话计时：回铃约 2 秒后接通，随后每秒计时；state.calling 消失即自动停止
  function runCallTimer(){
    if(callTimer) return; // 重渲染（静音/免提）不重置进行中的通话
    let ticks=0;
    AudioX.ringback();
    callTimer=setInterval(()=>{
      const st=Engine.state;
      if(!st||!st.calling){ clearCallTimer(); return; }
      const cc=st.calling;
      if(!cc.started){
        if(ticks>=2){ cc.started=true; cc.sec=0; AudioX.connected(); }
      } else { cc.sec++; }
      ticks++;
      const node=document.querySelector(".cs-status");
      if(node) node.textContent=cc.started?fmtSec(cc.sec):"正在呼叫…";
    },1000);
  }
  function callScreen(state){
    const c=state.calling;
    const wrap=el("div","call-screen");
    const info=(C[c.n]||{c:"#3c78d8",w:c.n.charAt(0)});
    wrap.innerHTML=`<div class="cs-av" style="background:${info.c}">${info.w||c.n.charAt(0)}</div>
      <div class="cs-n">${c.n}</div><div class="cs-status">${c.started?fmtSec(c.sec):"正在呼叫…"}</div>`;
    const ctl=el("div","cs-ctl");
    [["mute","静音",UI_ICONS.mute],["speaker","免提",UI_ICONS.speaker]].forEach(([k,n,ic])=>{
      const b=el("button","cs-btn"+(state["call_"+k]?" on":""));
      b.innerHTML=`${ic}<span>${n}</span>`;
      b.onclick=()=>{ AudioX.tap(); GO({["call_"+k]:!state["call_"+k]}); }; ctl.appendChild(b);
    });
    const hang=el("button","cs-hang"); hang.innerHTML=UI_ICONS.hang;
    hang.onclick=()=>{ AudioX.tap(); clearCallTimer(); GO({calling:null}); };
    wrap.appendChild(ctl); wrap.appendChild(hang);
    runCallTimer();
    return wrap;
  }
  function fmtSec(s){ const m=Math.floor(s/60), r=s%60; return (m<10?"0":"")+m+":"+(r<10?"0":"")+r; }

  /* ============ 短信：列表 + 真实气泡对话 ============ */
  const NOTICE_SMS={carrier:1,bank:1,express:1,wteam:1,sub:1,vendor:1,system:1};
  function smsApp(data,state){
    if(state.smsThread) return smsThreadView(data,state,state.smsThread);
    const wrap=el("div","stage os-wrap"); wrap.appendChild(statusBar(state));
    const nav=el("div","navbar");
    nav.innerHTML=`<button class="back">‹</button><div class="ttl">信息</div><span class="act">＋</span>`;
    nav.querySelector(".back").onclick=state._back;
    nav.querySelector(".act").onclick=()=>{AudioX.tap();Engine.toast("请选择联系人新建短信");};
    wrap.appendChild(nav);
    const body=el("div","sms-list app-body");
    (data.threads||[]).forEach(t=>{
      const last=t.msgs[t.msgs.length-1];
      const r=el("button","sms-cell");
      const av=el("div","sa"); av.style.background=(C[t.id]||{c:"#888"}).c; av.textContent=(C[t.id]||{w:"?"}).w;
      r.appendChild(av);
      const bd=el("div","sbd");
      bd.innerHTML=`<div class="sn">${(C[t.id]||{n:t.id}).n}</div><div class="sp">${last.x}</div>`;
      r.appendChild(bd); r.appendChild(el("div","st",last.d||""));
      r.onclick=()=>{ AudioX.tap(); GO({smsThread:t.id}); };
      body.appendChild(r);
    });
    wrap.appendChild(body);
    return wrap;
  }
  function smsThreadView(data,state,id){
    const t=(data.threads||[]).find(x=>x.id===id);
    if(!t) return smsApp(data,state);
    const key=state.nodeId+"_sms_"+id;
    if(!state.smsExtra[key]) state.smsExtra[key]=[];
    const wrap=el("div","stage os-wrap"); wrap.appendChild(statusBar(state));
    const nav=el("div","navbar");
    const nm=(C[id]||{n:id}).n;
    nav.innerHTML=`<button class="back">‹</button><div class="ttl">${nm}</div><span class="act">ⓘ</span>`;
    nav.querySelector(".back").onclick=()=>{ AudioX.tap(); GO({smsThread:null}); };
    nav.querySelector(".act").onclick=()=>{AudioX.tap();Engine.toast("联系人详情");};
    wrap.appendChild(nav);
    const body=el("div","sms-thread app-body");
    const scroll=el("div","sms-scroll");
    const renderBubble=(mine,x,d)=>{
      const w=el("div","sms-msg"+(mine?" me":""));
      if(!mine) w.appendChild(smsAvatar(id));
      const b=el("div","sms-bubble"); b.textContent=x; w.appendChild(b); scroll.appendChild(w);
      const code=(!mine)&&/验证码/.test(x)&&(x.match(/(\d{4,6})/)||[])[1];
      if(code){ const cp=el("button","copy-code"); cp.textContent="复制验证码 "+code;
        cp.onclick=()=>{ copyText(code); Engine.toast("已复制"); }; scroll.appendChild(cp); }
    };
    t.msgs.forEach(m=>renderBubble(false,m.x,m.d));
    state.smsExtra[key].forEach(c=>renderBubble(c.me,c.x));
    body.appendChild(scroll);
    const input=el("div","sms-input");
    input.innerHTML=`<div class="sms-field" contenteditable="true"></div><button class="sms-send">发送</button>`;
    const field=input.querySelector(".sms-field");
    input.querySelector(".sms-send").onclick=()=>{
      const v=field.textContent.trim(); if(!v) return;
      state.smsExtra[key].push({me:true,x:v}); AudioX.send(); field.textContent="";
      Engine.renderCurrent();
      if(!NOTICE_SMS[id]){
        setTimeout(()=>{ state.smsExtra[key].push({me:false,x:"好，知道了"});
          AudioX.notify(); if(state.app==="sms"&&state.smsThread===id) Engine.renderCurrent(); },1400);
      }
    };
    body.appendChild(input);
    wrap.appendChild(body);
    return wrap;
  }
  function smsAvatar(id){
    const a=el("div","sms-av"); a.style.background=(C[id]||{c:"#888"}).c;
    a.textContent=(C[id]||{w:"?"}).w; return a;
  }
  function copyText(v){ try{ if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(v); }catch(e){} }

  /* ============ 音乐播放器 ============ */
  let playerTimer=null;
  function musicSongsOf(state){
    const node=NODES[state.nodeId];
    const local=node.devices[state.device]&&node.devices[state.device].apps.music;
    const m=(local&&local.songs)?local:(COMMONS[state.device]&&COMMONS[state.device].music)||{songs:[]};
    return m.songs||[];
  }
  function ensurePlayer(state){
    if(!state.player) state.player={idx:0,pos:0,playing:false};
    if(playerTimer) return;
    playerTimer=setInterval(()=>{
      const st=Engine.state, p=st.player; if(!p||!p.playing) return;
      const songs=musicSongsOf(st); p.pos++;
      if(p.pos>=songs[p.idx].dur){ p.pos=0; p.idx=(p.idx+1)%songs.length; if(st.app==="music"){Engine.renderCurrent();return;} }
      if(st.app==="music") Engine.renderCurrent(); else syncMini(st);
    },1000);
  }
  function musicApp(data,state){
    ensurePlayer(state);
    const songs=musicSongsOf(state), p=state.player;
    const s=songs[p.idx]||{t:"",a:"",c:"",dur:0,ly:[]};
    const wrap=el("div","stage os-wrap"); wrap.appendChild(statusBar(state));
    const nav=el("div","navbar");
    nav.innerHTML=`<button class="back">‹</button><div class="ttl">正在播放</div><span class="act">≡</span>`;
    nav.querySelector(".back").onclick=state._back;
    nav.querySelector(".act").onclick=()=>{AudioX.tap();Engine.toast("播放列表");};
    wrap.appendChild(nav);
    const root=el("div","music-page app-body");
    const cover=el("div","player-cover"+(p.playing?" spin":""));
    cover.innerHTML=`<img src="${s.c}">`; root.appendChild(cover);
    const info=el("div","player-info");
    info.innerHTML=`<div class="pi-t">${s.t}</div><div class="pi-a">${s.a}</div>`; root.appendChild(info);
    const prog=el("div","player-prog");
    prog.innerHTML=`<span class="pp-t">${fmtSec(p.pos)}</span>
      <input type="range" class="pp-range" min="0" max="${s.dur}" value="${p.pos}">
      <span class="pp-t">${fmtSec(s.dur)}</span>`;
    const range=prog.querySelector(".pp-range");
    range.oninput=()=>{ p.pos=parseInt(range.value); const ts=prog.querySelectorAll(".pp-t")[0]; ts.textContent=fmtSec(p.pos); };
    root.appendChild(prog);
    const ctl=el("div","player-ctl");
    ctl.innerHTML=`<button class="pc-btn">${UI_ICONS.prev}</button>
      <button class="pc-play">${p.playing?UI_ICONS.pause:UI_ICONS.play}</button>
      <button class="pc-btn">${UI_ICONS.next}</button>`;
    const btns=ctl.querySelectorAll("button");
    btns[0].onclick=()=>{ AudioX.tap(); p.idx=(p.idx-1+songs.length)%songs.length; p.pos=0; GO({player:p}); };
    btns[2].onclick=()=>{ AudioX.tap(); p.idx=(p.idx+1)%songs.length; p.pos=0; GO({player:p}); };
    btns[1].onclick=()=>togglePlay(state);
    root.appendChild(ctl);
    const ly=el("div","player-lyrics");
    (s.ly||[]).forEach((line,i)=>{
      const active=Math.floor((p.pos/s.dur)*(s.ly.length))===i;
      ly.appendChild(el("div","ly-line"+(active?" on":""),line));
    });
    root.appendChild(ly);
    wrap.appendChild(root);
    return wrap;
  }
  function togglePlay(state){
    const p=state.player; ensurePlayer(state);
    p.playing=!p.playing; AudioX.tap();
    if(p.playing) AudioX.startMusic("hope"); else AudioX.stopMusic();
    GO({player:p});
  }
  // 迷你播放栏
  function miniPlayer(state){
    const songs=musicSongsOf(state), p=state.player; if(!p) return null;
    const s=songs[p.idx];
    const bar=el("button","mini-player");
    bar.innerHTML=`<img class="mp-cover${p.playing?" spin":""}" src="${s.c}">
      <span class="mp-bd"><span class="mp-t">${s.t}</span><span class="mp-time">${fmtSec(p.pos)}</span></span>
      <span class="mp-play">${p.playing?UI_ICONS.pause:UI_ICONS.play}</span>`;
    bar.onclick=()=>{ AudioX.tap(); GO({app:"music"}); };
    bar.querySelector(".mp-play").onclick=(e)=>{ e.stopPropagation(); togglePlay(state); };
    return bar;
  }
  function syncMini(state){
    const bar=document.querySelector(".mini-player"); if(!bar) return;
    const t=bar.querySelector(".mp-time"); if(t) t.textContent=fmtSec(state.player.pos);
  }

  /* ---- 独立 App：浏览器 / 备忘 / 设置 / 地图（电话短信音乐走专用组件） ---- */
  function generic(appId,data,state,extra){
    if(appId==="phone") return phoneApp(data,state);
    if(appId==="sms") return smsApp(data,state);
    if(appId==="music") return musicApp(data,state);
    let body;
    if(appId==="browser"){
      body=el("div","browser");
      if(state.browserSub){
        if(state.browserSub.type==="article") body.appendChild(webArticleContent(state.browserSub.p,state));
        else body.appendChild(browserResultContent(state.browserSub.q,data,state));
      } else {
        const bar=el("div","urlbar");
        bar.innerHTML=`<span class="ub-nav">‹</span><span class="ub-nav ub-fwd">›</span><span class="ub-nav">⟳</span>
          <div class="u"><span class="url-ic">${UI_ICONS.search}</span>搜索或输入网址</div>`;
        const navTips=["没有可回退的页面","没有可前进的页面","页面已刷新"];
        bar.querySelectorAll(".ub-nav").forEach((n,i)=>n.onclick=()=>{AudioX.tap();Engine.toast(navTips[i]);});
        bar.querySelector(".u").onclick=()=>{AudioX.tap();browserSearchModal(state);};
        body.appendChild(bar);
        const b=el("div","web-body");
        if(data.history){ const h=el("div","search-history"); h.appendChild(el("h5","搜索历史"));
          data.history.forEach(q=>{ const r=el("button","search-item");
            r.innerHTML=`<span class="clock-i">${UI_ICONS.clock}</span>${q}`;
            r.onclick=()=>{ AudioX.tap(); GO({browserSub:{type:"search",q:q}}); }; h.appendChild(r); }); b.appendChild(h); }
        (data.pages||[]).forEach(p=>{ const c=el("button","web-card");
          c.innerHTML=`<div class="wh">${p.h}</div><div class="ws">${p.s}</div><div class="wurl">${p.u}</div>`;
          c.onclick=()=>{ AudioX.tap(); GO({browserSub:{type:"article",p:p}}); }; b.appendChild(c); });
        body.appendChild(b);
      }
    } else if(appId==="memo"){
      body=el("div","memo");
      const list=el("div","memo-list");
      data.notes.forEach(n=>{ const r=el("button","memo-item");
        r.innerHTML=`<div class="mt">${n.t||"无标题"}</div><div class="mp">${n.p}</div><div class="mdate">${n.d}</div>`;
        r.onclick=()=>openNote(n,state); list.appendChild(r); });
      body.appendChild(list);
    } else if(appId==="settings"){
      body=el("div","settings"); const grp=el("div","set-group");
      data.rows.forEach(r=>{ const row=el("div","set-row");
        row.innerHTML=`<div class="si" style="background:${r.c}">${SET_ICONS[r.ic]||""}</div><div class="sl">${r.l}</div>
          <span class="sv">${r.v||""}</span>`;
        if(r.sw){
          const isDarkRow=r.ic==="moon";
          const onNow=isDarkRow?Engine.dark:r.on;
          const s=el("div","switch"+(onNow?" on":""));
          s.onclick=(e)=>{ e.stopPropagation(); AudioX.tap();
            if(isDarkRow){ Engine.setDark(!Engine.dark); Engine.renderCurrent(); }
            else { s.classList.toggle("on");
              Engine.toast(s.classList.contains("on")?(r.l+"已开启"):(r.l+"已关闭")); } };
          row.appendChild(s);
        } else {
          row.onclick=()=>{ AudioX.tap(); Engine.toast(r.v?("当前设置："+r.v):("已进入「"+r.l+"」")); };
        }
        grp.appendChild(row); });
      body.appendChild(grp);
      const swDev=el("button","switch-device"); swDev.textContent="切换设备";
      swDev.onclick=()=>{ AudioX.tap(); Engine.switchDevice(); };
      body.appendChild(swDev);
    } else if(appId==="map"){
      body=buildMap(state,data);
    } else if(appId==="clock"){
      body=clockApp(data,state);
    } else if(appId==="weather"){
      body=weatherApp(data,state);
    } else if(appId==="calc"){
      body=calcApp(state);
    }
    if(appId==="browser"||appId==="map") return fullScreenFrame(state,body);
    return appFrame(titleOf(appId),state,body);
  }
  function subBack(state){
    const b=el("button","sub-back"); b.innerHTML="‹ 返回上一页";
    b.onclick=()=>{ AudioX.tap(); GO({browserSub:null}); }; return b;
  }
  function browserSearchModal(state){
    Render.modal("搜索","",[
      {text:"取消",cancel:true},
      {text:"搜索",primary:true,onClick:()=>{
        const i=document.querySelector(".modal input");
        if(i&&i.value.trim()) GO({browserSub:{type:"search",q:i.value.trim()}});
      }}
    ]);
    setTimeout(()=>{const mb=document.querySelector(".modal .m-b");
      mb.innerHTML='<input style="width:100%;height:44px;border:1px solid #ddd;border-radius:8px;padding:0 12px;font-size:15px" placeholder="输入关键词或网址">';
      mb.querySelector("input").focus();},10);
  }
  function browserResultContent(q,data,state){
    const root=el("div","browser-result");
    root.appendChild(subBack());
    const bar=el("div","urlbar"); bar.innerHTML=`<span class="url-ic">${UI_ICONS.search}</span>${q}`; root.appendChild(bar);
    const results=(data.pages||[]);
    if(!results.length) root.appendChild(el("div","br-empty","未找到相关结果"));
    results.forEach(p=>{ const c=el("button","web-card");
      c.innerHTML=`<div class="wh">${p.h}</div><div class="ws">${p.s}</div><div class="wurl">${p.u}</div>`;
      c.onclick=()=>{ AudioX.tap(); GO({browserSub:{type:"article",p:p}}); }; root.appendChild(c); });
    return root;
  }
  function webArticleContent(p,state){
    const root=el("div","web-article");
    root.appendChild(subBack());
    root.innerHTML+=`<h2 class="wa-h font-serif">${p.h}</h2><div class="wa-meta">${p.u||""}</div>
      <div class="wa-p font-serif">${p.s}</div><div class="wa-end">— 已显示全部内容 —</div>`;
    return root;
  }
  function openNote(n,state){
    const wrap=el("div","stage os-wrap"); wrap.appendChild(statusBar(state));
    const nav=el("div","navbar");
    nav.innerHTML=`<button class="back">‹</button><div class="ttl">备忘录</div>`;
    nav.querySelector(".back").onclick=state._back; wrap.appendChild(nav);
    const root=el("div","memo"); const note=el("div","note");
    note.innerHTML=`<div class="nhead">${n.d}</div><div class="ntext">${n.p}</div>`;
    root.appendChild(note); wrap.appendChild(root); Engine.mount(wrap);
  }
  function titleOf(id){ return (APPS.ashu.find(a=>a.id===id)||{n:id}).n; }

  /* ---- 选择支 ---- */
  function choices(choice,state,onPick){
    const wrap=el("div","stage os-wrap"); wrap.appendChild(statusBar(state));
    const box=el("div","view");
    box.appendChild(el("div","chatbox",`<div style="color:#aab;margin-bottom:8px">${choice.question}</div>`));
    const cs=el("div","choices");
    choice.options.forEach((o,i)=>{ const b=el("button","choice-btn");
      b.innerHTML=`<span class="tone">${{warm:"温和解释",cold:"对抗",silent:"沉默"}[o.tone]}</span>${o.text}`;
      b.onclick=()=>{ AudioX.message(); onPick(o); }; cs.appendChild(b); });
    box.appendChild(cs); wrap.appendChild(box);
    return wrap;
  }

  /* ---- 全屏照片 / 弹窗 / 提示 ---- */
  function photo(src,cap){
    const ov=el("div","overlay");
    ov.innerHTML=`<button class="close">关闭</button>`;
    const im=el("img"); im.src=src; ov.appendChild(im);
    if(cap) ov.appendChild(el("div","cap",cap));
    ov.querySelector(".close").onclick=()=>ov.remove();
    ov.onclick=e=>{ if(e.target===ov) ov.remove(); };
    document.body.appendChild(ov);
  }
  function modal(title,body,buttons){
    const mask=el("div","modal-mask"); const m=el("div","modal");
    m.innerHTML=`<div class="m-h">${title}</div><div class="m-b">${body}</div>`;
    const f=el("div","m-f");
    buttons.forEach(b=>{ const btn=el("button",b.cls||(b.primary?"primary":""),b.text);
      btn.onclick=()=>{ const r=b.onClick?b.onClick():undefined; if(r!==false) mask.remove(); };
      f.appendChild(btn); });
    m.appendChild(f); mask.appendChild(m);
    mask.onclick=e=>{ if(e.target===mask && buttons.some(b=>b.cancel)) mask.remove(); };
    document.body.appendChild(mask);
    AudioX.pop();
  }
  function toast(text){
    const t=el("div","toast",text); document.body.appendChild(t);
    setTimeout(()=>{ t.style.transition="opacity .4s"; t.style.opacity=0; setTimeout(()=>t.remove(),400); },1600);
  }

  return { el, desktop, devicePicker, appFrame, wechat, pcWechatShell, chatThread, momentsPage, album, cutscene,
    generic, choices, photo, modal, toast, statusBar, openFolder, miniPlayer, railOfPage };
})();
