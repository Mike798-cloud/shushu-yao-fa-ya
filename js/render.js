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

  /* ---- 手机桌面 ---- */
  function desktop(device, state, onOpen, onSwitch){
    const wrap=el("div","stage os-wrap");
    const node=NODES[state.nodeId];
    const sb=statusBar(state,true);
    const desk=el("div","desktop "+(device==="mom"?"mom":""));
    const grid=el("div","appgrid");
    APPS[device].slice(0,8).forEach(a=>{
      const ic=el("button","appicon");
      ic.innerHTML=`<div class="ic">${ICONS[a.id]}</div><div class="nm">${a.n}</div>`;
      decorate(ic,a,device,state);
      ic.onclick=()=>{ AudioX.tap(); onOpen(a.id); };
      grid.appendChild(ic);
    });
    desk.appendChild(grid);
    const dock=el("div","dock");
    APPS[device].slice(8).forEach(a=>{
      const ic=el("button","appicon");
      ic.innerHTML=`<div class="ic">${ICONS[a.id]}</div><div class="nm">${a.n}</div>`;
      decorate(ic,a,device,state);
      ic.onclick=()=>{ AudioX.tap(); onOpen(a.id); };
      dock.appendChild(ic);
    });
    const sw=el("button","appicon");
    sw.innerHTML=`<div class="ic">${ICONS["switch"]}</div><div class="nm">换设备</div>`;
    sw.onclick=onSwitch; dock.appendChild(sw);
    desk.appendChild(dock);
    wrap.appendChild(sb); wrap.appendChild(desk);
    return wrap;
  }

  function statusBar(state,dark){
    const node=NODES[state.nodeId];
    const b=node.battery[state.device];
    const sb=el("div","statusbar"+(dark?" dark":""));
    sb.innerHTML=`<span>${node.time.split(" ")[1]||"09:00"}</span>
      <div class="sb-r">
        <span style="font-size:11px">${b>20?"5G":"⚠"}</span>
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
    <rect width="1000" height="1000" fill="#e9eaec"/>
    <path d="M-20 250 C 200 290 320 170 520 250 S 860 350 1020 290 L1020 372 C 820 432 700 332 520 392 S 200 372 -20 332 Z" fill="#b7d8f0"/>
    <rect x="120" y="560" width="220" height="180" rx="18" fill="#c8e6c2"/>
    <rect x="660" y="620" width="240" height="200" rx="18" fill="#c8e6c2"/>
    <circle cx="820" cy="170" r="92" fill="#c8e6c2"/>
    <g fill="#d9dadf">
      <rect x="80" y="60" width="120" height="40" rx="6"/><rect x="240" y="50" width="150" height="48" rx="6"/>
      <rect x="620" y="60" width="120" height="44" rx="6"/><rect x="780" y="60" width="140" height="44" rx="6"/>
      <rect x="70" y="420" width="120" height="50" rx="6"/><rect x="230" y="420" width="120" height="50" rx="6"/>
      <rect x="600" y="420" width="120" height="50" rx="6"/><rect x="760" y="420" width="160" height="50" rx="6"/>
      <rect x="420" y="600" width="120" height="48" rx="6"/><rect x="420" y="680" width="120" height="48" rx="6"/>
      <rect x="80" y="820" width="160" height="50" rx="6"/><rect x="290" y="820" width="130" height="50" rx="6"/>
      <rect x="600" y="860" width="150" height="48" rx="6"/><rect x="790" y="860" width="130" height="48" rx="6"/>
    </g>
    <g stroke="#f6f6f7" stroke-width="10">
      <line x1="0" y1="120" x2="1000" y2="120"/><line x1="0" y1="700" x2="1000" y2="700"/>
      <line x1="180" y1="0" x2="180" y2="1000"/><line x1="820" y1="0" x2="820" y2="1000"/>
    </g>
    <g stroke="#ffffff" stroke-width="26" stroke-linecap="round" fill="none">
      <line x1="0" y1="500" x2="1000" y2="500"/><line x1="500" y1="0" x2="500" y2="1000"/>
      <path d="M110 0 C 210 300 300 620 410 1000"/>
    </g>
    <g stroke="#f2d98c" stroke-width="3" stroke-dasharray="16 16">
      <line x1="0" y1="500" x2="1000" y2="500"/><line x1="500" y1="0" x2="500" y2="1000"/>
    </g>
    <g>
      <circle cx="230" cy="650" r="14" fill="#4a90e2"/><text x="252" y="658" font-size="26" fill="#555">职高</text>
      <circle cx="700" cy="300" r="14" fill="#e8853a"/><text x="722" y="308" font-size="26" fill="#555">菜市场</text>
      <circle cx="720" cy="720" r="14" fill="#5aa86a"/><text x="742" y="728" font-size="26" fill="#555">诊所</text>
      <circle cx="300" cy="200" r="14" fill="#9c6fc0"/><text x="322" y="208" font-size="26" fill="#555">画室</text>
    </g>
    <g transform="translate(500 500)">
      <path d="M0 -60 C -34 -60 -52 -34 -52 -10 C -52 26 0 60 0 60 C 0 60 52 26 52 -10 C 52 -34 34 -60 0 -60 Z" fill="#e8453c"/>
      <circle cx="0" cy="-14" r="18" fill="#fff"/>
    </g>
  </svg>`;

  function buildMap(state,data){
    const place=(data&&data.placeholder)||"临江市 · 老城区";
    const body=el("div","map-page");
    const search=el("div","map-search");
    search.innerHTML='<span class="ms-ic">🔍</span><span class="ms-ph">搜索地点、公交、地铁</span>';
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
    card.innerHTML=`<div class="mc-pin">📍</div><div class="mc-bd"><div class="mc-n">${place}</div>
      <div class="mc-s">已为你定位到当前位置</div></div><button class="mc-go">去这里</button>`;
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

  /* ---- 微信 ---- */
  function wechat(data, state, onThread){
    const body=el("div","view pad-b wx-list");
    data.threads.forEach(t=>{
      const last=t.msgs[t.msgs.length-1];
      const cell=el("button","cell");
      const av=el("div","av"); av.style.background=(C[t.id]||{c:"#888"}).c;
      av.textContent=(C[t.id]||{w:"?"}).w;
      cell.appendChild(av);
      const bd=el("div","bd");
      const preview=last.t==="img"?"[图片]":last.t==="voice"?"[语音]":last.x;
      bd.innerHTML=`<div class="row1"><span class="nm">${(C[t.id]||{n:t.id}).n}</span>
        <span class="tm">${last.d||state.clock||""}</span></div><div class="ms">${preview}</div>`;
      cell.appendChild(bd);
      if(t.unread) cell.appendChild(el("div","unread",t.unread));
      cell.onclick=()=>{ AudioX.tap(); onThread(t.id); };
      body.appendChild(cell);
    });
    return appFrame("微信",state,body);
  }

  function chatThread(thread, state, onPhoto){
    const rk=state.nodeId+"_"+thread.id;
    if(!state.chatExtra[rk]) state.chatExtra[rk]=[];
    const body=el("div","wechat");
    const scroll=el("div","chat-scroll");
    thread.msgs.forEach(m=>{
      if(m.t==="sys"){ const w=el("div","msg sys"); w.appendChild(el("div","bubble",m.x)); scroll.appendChild(w); return; }
      const mine=m.f===state.device;
      const w=el("div","msg"+(mine?" me":""));
      w.appendChild(avatar(m.f));
      const b=el("div","bubble");
      if(m.t==="img"){ const im=el("img"); im.src=m.x; im.onclick=()=>onPhoto(m.x,m.d); b.appendChild(im); }
      else if(m.t==="voice"){ b.appendChild(voiceUI(m.x)); }
      else b.textContent=m.x;
      w.appendChild(b); scroll.appendChild(w);
    });
    // 后续统一流：玩家与对方按时间交错，保留温度
    state.chatExtra[rk].forEach(c=>{
      const w=el("div","msg"+(c.me?" me":""));
      w.appendChild(avatar(c.me?state.device:c.f));
      const b=el("div","bubble"); b.textContent=c.x; w.appendChild(b); scroll.appendChild(w);
    });
    if(thread.typing){ const t=el("div","typing"); t.innerHTML=`<div class="tb"><i></i><i></i><i></i></div>`; scroll.appendChild(t); }
    body.appendChild(scroll);
    const input=el("div","chat-input");
    input.innerHTML=`<span class="ib">🎤</span><div class="field">点这里回复…</div><span class="ib">😊</span><span class="ib">＋</span>`;
    input.querySelector(".field").onclick=()=>replyMenu(thread,state,rk);
    body.appendChild(input);
    const wrap=el("div","stage os-wrap");
    wrap.appendChild(statusBar(state));
    const nav=el("div","navbar");
    const name=(C[thread.id]||{n:thread.id}).n;
    nav.innerHTML=`<button class="back">‹</button><div class="ttl">${name}</div><span class="act">…</span>`;
    nav.querySelector(".back").onclick=state._back;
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
    const kb=el("button","reply-opt"); kb.textContent="⌨️ 自己输入";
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

  /* ---- 朋友圈 ---- */
  function moments(data,state,onPhoto){
    const wrap=el("div","stage os-wrap"); wrap.appendChild(statusBar(state));
    const nav=el("div","navbar");
    nav.innerHTML=`<button class="back">‹</button><div class="ttl">朋友圈</div><span class="act">📷</span>`;
    nav.querySelector(".back").onclick=state._back; wrap.appendChild(nav);
    const root=el("div","moments");
    const cover=el("div","moment-cover");
    cover.innerHTML=`<img src="${data.cover}"><div class="me-tag"><span>${C[state.device].n}</span><img src="${IMG.phoneAshu}"></div>`;
    root.appendChild(cover);
    const list=el("div","moment-list");
    const refresh=()=>Engine.renderCurrent();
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
        mo.imgs.forEach(s=>{ const im=el("img"); im.src=s; im.onclick=()=>onPhoto(s); g.appendChild(im); });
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
        if(likes.length) lk.innerHTML=`<span class="lk">♥</span>${likes.map(x=>C[x].n).join("，")}`;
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

  /* ---- 相册 ---- */
  function album(data,state,locked,onUnlock){
    const wrap=el("div","stage os-wrap"); wrap.appendChild(statusBar(state));
    const nav=el("div","navbar");
    nav.innerHTML=`<button class="back">‹</button><div class="ttl">相册</div><span class="act"></span>`;
    nav.querySelector(".back").onclick=state._back; wrap.appendChild(nav);
    const root=el("div","album");
    const tabs=el("div","album-tabs"); tabs.innerHTML=`<span class="on">相册</span><span>照片</span>`;
    root.appendChild(tabs);
    const list=el("div","album-folders");
    if(locked){
      const r=el("button","lock-row");
      r.innerHTML=`<div class="li">🔒</div><div class="fb"><div class="fn">${locked.name}</div><div class="fc">${locked.hint}</div></div>`;
      r.onclick=locked.canUnlock?onUnlock:()=>{ AudioX.tap(); Engine.toast("现在还打不开，也许以后会有线索"); };
      list.appendChild(r);
    }
    data.folders.forEach(f=>{
      const row=el("button","album-folder");
      row.innerHTML=`<img class="fi" src="${f.c}"><div class="fb"><div class="fn">${f.n}</div><div class="fc">${(f.ct||f.photos.length)} 项</div></div>`;
      row.onclick=()=>openFolder(f,state);
      list.appendChild(row);
    });
    root.appendChild(list);
    root.classList.add("app-body");
    wrap.appendChild(root);
    return wrap;
  }
  function openFolder(f,state){
    const wrap=el("div","stage os-wrap"); wrap.appendChild(statusBar(state));
    const nav=el("div","navbar");
    nav.innerHTML=`<button class="back">‹</button><div class="ttl">${f.n}</div>`;
    nav.querySelector(".back").onclick=state._back; wrap.appendChild(nav);
    const root=el("div","album"); const grid=el("div","album-grid");
    f.photos.forEach(p=>{ const im=el("img"); im.src=p;
      im.onclick=()=>Engine.photo(p); grid.appendChild(im); });
    root.appendChild(grid);
    root.classList.add("app-body");
    wrap.appendChild(root);
    Engine.mount(wrap);
  }

  /* ---- 通用：支付/浏览器/备忘/电话/短信/小程序/设置/音乐/地图/购物 ---- */
  function generic(appId,data,state,extra){
    let body;
    if(appId==="pay"){
      body=el("div","pay");
      const pk=state.nodeId+"_"+state.device;
      if(!state.payTx[pk]) state.payTx[pk]=[];
      const myTx=state.payTx[pk];
      const spent=myTx.reduce((s,t)=>s+parseFloat(t.a),0);
      const balance=data.balance+spent;
      body.innerHTML=`<div class="pay-head"><div style="font-size:13px;color:#888">零钱（元）</div>
        <div class="pay-balance">${balance.toFixed(2)}</div></div>`;
      const actions=el("div","pay-actions");
      const payBtn=el("button","pay-btn"); payBtn.textContent=getPayContext(state).btn;
      payBtn.onclick=()=>payFlow(state,pk);
      actions.appendChild(payBtn); body.appendChild(actions);
      const list=el("div","bill-list");
      list.appendChild(el("div","bill-month","账单明细"));
      myTx.forEach(b=>{ const r=el("div","bill");
        r.innerHTML=`<div class="bi"><div class="bn">${b.n}</div><div class="bt2">${b.t||""}</div></div>
          <div class="amt out">${b.a}</div>`; list.appendChild(r); });
      data.bills.forEach(b=>{ const r=el("div","bill");
        const cls=b.kind||(b.a.startsWith("-")?"out":"in");
        r.innerHTML=`<div class="bi"><div class="bn">${b.n}</div><div class="bt2">${b.t||""}</div></div>
          <div class="amt ${cls}">${b.a}</div>`; list.appendChild(r); });
      body.appendChild(list);
    } else if(appId==="browser"){
      body=el("div","browser");
      body.appendChild(el("div","urlbar",`<div class="u">🔍 搜索或输入网址</div>`));
      const b=el("div","web-body");
      if(data.history){ const h=el("div","search-history"); h.appendChild(el("h5","搜索历史"));
        data.history.forEach(q=>{ const r=el("div","search-item",`<span class="clock-i">🕘</span>${q}`);
          r.onclick=()=>AudioX.tap(); h.appendChild(r); }); b.appendChild(h); }
      (data.pages||[]).forEach(p=>{ const c=el("div","web-card");
        c.innerHTML=`<div class="wh">${p.h}</div><div class="ws">${p.s}</div><div class="wurl">${p.u}</div>`; b.appendChild(c); });
      body.appendChild(b);
    } else if(appId==="memo"){
      body=el("div","memo");
      const list=el("div","memo-list");
      data.notes.forEach(n=>{ const r=el("button","memo-item");
        r.innerHTML=`<div class="mt">${n.t||"无标题"}</div><div class="mp">${n.p}</div><div class="mdate">${n.d}</div>`;
        r.onclick=()=>openNote(n,state); list.appendChild(r); });
      body.appendChild(list);
    } else if(appId==="phone"){
      body=el("div","phone-app");
      data.calls.forEach(c=>{ const r=el("div","call"+(c.missed?" missed":""));
        r.innerHTML=`<div class="ci">${c.missed?"📵":"📞"}</div><div class="cb"><div class="cn">${c.n}</div>
          <div class="ct">${c.type} · ${c.t}</div></div><span class="ctype">ⓘ</span>`; body.appendChild(r); });
    } else if(appId==="sms"){
      body=el("div","sms-app");
      data.threads.forEach(t=>{ const r=el("button","sms-thread");
        const av=el("div","sa"); av.style.background=(C[t.id]||{c:"#888"}).c; av.textContent=(C[t.id]||{w:"?"}).w;
        r.appendChild(av); const bd=el("div","sbd");
        const last=t.msgs[t.msgs.length-1];
        bd.innerHTML=`<div class="sn">${(C[t.id]||{n:t.id}).n}</div><div class="sp">${last.x}</div>`;
        r.appendChild(bd); r.appendChild(el("div","st",last.d||""));
        r.onclick=()=>Engine.toast("短信对话已在微信中同步"); body.appendChild(r); });
    } else if(appId==="mini"){
      body=el("div","mini-app");
      body.appendChild(el("div","mini-head",`<div class="m">🔍 搜索小程序</div>`));
      const rc=el("div","mini-recent"); rc.appendChild(el("h5","最近使用"));
      const g=el("div","mini-grid");
      [["🧾","记账","#b9772e"],["🚌","乘车","#3c78d8"],["🥬","买菜","#5d7a4a"],["🎨","画画","#8a5a9c"],["🏥","健康","#c95a5a"],["🛠️","招工","#5a6b7e"],["📦","快递","#b9772e"],["💳","钱包","#5d7a4a"]]
        .forEach(([ic,nm,c])=>{ const m=el("div","mg"); m.innerHTML=`<div class="mi" style="background:${c}">${ic}</div>${nm}`;
          m.onclick=()=>Engine.toast("「"+nm+"」小程序：演示页面"); g.appendChild(m); });
      rc.appendChild(g); body.appendChild(rc);
    } else if(appId==="settings"){
      body=el("div","settings"); const grp=el("div","set-group");
      data.rows.forEach(r=>{ const row=el("div","set-row");
        row.innerHTML=`<div class="si" style="background:${r.c}">${SET_ICONS[r.ic]||""}</div><div class="sl">${r.l}</div>
          <span class="sv">${r.v||""}</span>`;
        if(r.sw){ const s=el("div","switch"+(r.on?" on":"")); s.onclick=()=>s.classList.toggle("on"); row.appendChild(s); }
        grp.appendChild(row); });
      body.appendChild(grp);
    } else if(appId==="music"){
      body=el("div","music");
      body.innerHTML=`<div class="disc">${data.disc}</div><div class="song">${data.song}</div>
        <div class="artist">${data.artist}</div><div class="ctrl"><span>⏮</span><span>⏸</span><span>⏭</span></div>`;
    } else if(appId==="map"){
      body=buildMap(state,data);
    } else if(appId==="shop"){
      body=el("div","pay"); const list=el("div","bill-list");
      data.orders.forEach(o=>{ const r=el("div","bill");
        r.innerHTML=`<div class="bi"><div class="bn">${o.n}</div><div class="bt2">${o.st}</div></div><div class="amt">${o.p}</div>`;
        list.appendChild(r); }); body.appendChild(list);
    }
    return appFrame(titleOf(appId),state,body);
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

  return { el, desktop, devicePicker, appFrame, wechat, chatThread, moments, album,
    generic, choices, photo, modal, toast, statusBar, openFolder };
})();
