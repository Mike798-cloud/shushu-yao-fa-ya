/* ========== 引擎：流程状态机 ========== */
const Engine = (() => {
  const root=document.getElementById("app");
  let state=null, settings={fontSize:"m",muted:false,volumes:{}};
  let dark=Storage.getBoolPref("dark",false);
  let isPC=false;

  /* 计算全部 require 总数（探索度分母） */
  const TOTAL_REQ = FLOW.reduce((s,id)=>{
    const n=NODES[id]; if(!n.require) return s;
    return s + Object.values(n.require).reduce((a,arr)=>a+arr.length,0);
  },0);

  function freshState(){
    return {nodeId:"A1",device:"ashu",app:null,thread:null,wxView:"chats",wxPage:null,pcRail:"chats",
      smsThread:null,phoneTab:"keypad",albumTab:"album",calling:null,dialNum:"",
      seen:{},flags:{},social:{},replies:{},payTx:{},chatExtra:{},smsExtra:{},echoDone:{},
      fragments:[],toneScore:0,explored:0,exploration:0,choice:null,
      player:null,addr:null,shopOrders:null,pwdTry:5,buySpec:null,buyQty:1,cutscene:true,browserSub:null,contactAccepted:false,miniCart:0,myMoments:[]};
  }

  // 旧存档迁移：补齐新字段，复位子页面导航，避免读档停在深层页
  function migrate(s){
    if(!s||typeof s!=="object") return s;
    const base=freshState();
    Object.keys(base).forEach(k=>{ if(!(k in s)) s[k]=base[k]; });
    ["smsExtra","payTx","chatExtra","social","seen","flags","echoDone"].forEach(k=>{
      if(!s[k]||typeof s[k]!=="object") s[k]={};
    });
    s.thread=null; s.wxPage=null; s.smsThread=null; s.calling=null; s.app=null;
    s.browserSub=null; s.contactAccepted=false;
    if(!s.wxView) s.wxView="chats";
    if(typeof s.pwdTry!=="number") s.pwdTry=5;
    s.cutscene=false; s.pickDevice=true;
    return s;
  }

  function mount(node){
    root.innerHTML=""; root.appendChild(node);
  }

  /* ---------- 布局检测 ---------- */
  function detect(){
    isPC=window.matchMedia("(min-width:1024px)").matches;
    document.body.className = isPC?"layout-pc":"layout-mobile";
  }
  let rt=null;
  window.addEventListener("resize",()=>{
    clearTimeout(rt);
    rt=setTimeout(()=>{
      if(!state){ detect(); return; }
      const oldPC=isPC;
      const nowPC=window.matchMedia("(min-width:1024px)").matches;
      if(oldPC!==nowPC) normalizeLayout(nowPC);
      detect();
      renderCurrent();
    },120);
  });
  // 断点切换：导航状态归一，保持所在模块、不丢位置、不残留无入口页
  function normalizeLayout(toPC){
    if(!state.app) return;
    if(state.app!=="wechat") return;
    if(toPC){
      if(state.wxPage) state.pcRail=Render.railOfPage(state.wxPage)||"chats";
      else { state.pcRail=state.wxView==="contacts"?"contacts":"chats"; state.thread=null; }
    } else {
      if(state.wxPage) return; // 深层页手机端 wxSubPage 可直接渲染
      const rail=state.pcRail||"chats";
      state.wxPage=null; state.thread=null;
      if(rail==="contacts") state.wxView="contacts";
      else if(rail==="chats") state.wxView="chats";
      else state.wxView=(rail==="moments"||rail==="video"||rail==="scan"||rail==="minis")?"discover":"me";
    }
  }

  /* ---------- 渲染当前层 ---------- */
  function renderCurrent(){
    document.body.classList.toggle("in-game", !!state && state.nodeId!=="A12");
    if(!state){ showSplash(); return; }
    if(state.cutscene){ showCutscene(); return; }
    if(isPC){ renderPC(); return; }
    const node=NODES[state.nodeId];
    if(state.app){ renderApp(); return; }
    // 设备选择 / 桌面
    if(state.pickDevice){
      mount(Render.devicePicker(state,d=>{ state.device=d; state.pickDevice=false; afterAction(); }));
    } else {
      mount(Render.desktop(state.device,state,openApp,()=>{state.pickDevice=true;renderCurrent();}));
      appendAdvance();
    }
  }

  // 从系统设置里切换设备：复位子页面，回到设备选择
  function switchDevice(){
    state.app=null; state.thread=null; state.wxPage=null; state.smsThread=null;
    state.calling=null; state.pickDevice=true;
    renderCurrent();
  }

  function showCutscene(){
    const node=NODES[state.nodeId];
    mount(Render.cutscene(node,state,()=>{
      state.cutscene=false; state.pickDevice=true; renderCurrent();
    }));
  }

  function appData(){
    const node=NODES[state.nodeId];
    const d=node.devices[state.device];
    return d && d.apps[state.app] ? d.apps[state.app]
      : (COMMONS[state.device][state.app] || null);
  }

  function renderApp(){
    const data=appData();
    state._back=back;
    // 进入即清未读，保证列表渲染时无残留红点
    if(data && data.threads) data.threads.forEach(t=>t.unread=0);
    let view;
    if(!data){ back(); return; }
    if(state.app==="wechat"){
      view=Render.wechat(data,state);
    } else if(state.app==="album"){
      const node=NODES[state.nodeId];
      let locked=null;
      if(!state.flags.unlocked){
        if(node.locked) locked=Object.assign({canUnlock:true},node.locked);
        else if(data.locked) locked=Object.assign({canUnlock:true},data.locked);
      }
      view=Render.album(data,state,locked,askPassword);
    } else {
      view=Render.generic(state.app,data,state);
    }
    mount(view);
    attachMini();
    markSeen();
  }
  // 手机端不再常驻迷你播放栏：fixed 底部必然遮挡 dock/tabbar，破坏真实感；
  // 音乐控制在音乐 App 内完整提供。PC 端为静态内嵌条（不遮挡），在 fillPCContent 单独处理。
  function attachMini(){
    document.querySelectorAll(".mini-player").forEach(x=>x.remove());
    document.body.classList.remove("has-mini");
  }

  function openApp(id){
    state.app=id; state.thread=null; state.wxPage=null; renderCurrent();
  }
  function back(){
    AudioX.back();
    document.querySelectorAll(".mini-player").forEach(x=>x.remove());
    document.body.classList.remove("has-mini");
    state.app=null; state.thread=null; state.wxPage=null; state.smsThread=null;
    renderCurrent();
  }
  // Home 手势条：回桌面
  function goHome(){
    AudioX.back();
    document.querySelectorAll(".mini-player").forEach(x=>x.remove());
    document.body.classList.remove("has-mini");
    state.app=null;state.thread=null;state.wxPage=null;state.smsThread=null;state.calling=null;
    renderCurrent();
  }

  /* ---------- 已读 / 探索 ---------- */
  function markSeen(){
    const node=NODES[state.nodeId];
    const req=node.require && node.require[state.device];
    if(req && req.includes(state.app)){
      const k=state.nodeId+":"+state.device+":"+state.app;
      if(!state.seen[k]){ state.seen[k]=true; state.explored++;
        state.exploration=Math.min(1,state.explored/TOTAL_REQ); AudioX.notify(); }
    }
    // 清除未读（本地优先，兜底 COMMONS）
    const ad=appData();
    if(ad && ad.threads) ad.threads.forEach(t=>t.unread=0);
    autosave();
  }
  // 微信内功能（朋友圈/支付）计入探索，seen key 沿用 节点:device:功能
  function markWxFeature(feat){
    const node=NODES[state.nodeId];
    const req=node.require && node.require[state.device];
    if(req && req.includes(feat)){
      const k=state.nodeId+":"+state.device+":"+feat;
      if(!state.seen[k]){ state.seen[k]=true; state.explored++;
        state.exploration=Math.min(1,state.explored/TOTAL_REQ); AudioX.notify(); }
    }
    autosave();
  }

  function deviceMet(id,device){
    const n=NODES[id], req=n.require&&n.require[device];
    if(!req) return true;
    return req.every(a=>state.seen[id+":"+device+":"+a]);
  }
  function allMet(){
    const n=NODES[state.nodeId]; if(!n.require) return true;
    // 主角(ashu)设备探索为强制门槛；妈妈(mom)设备为可选深度，不阻塞推进，
    // 完成越多 exploration 越高，决定结局层次（B→A→C）
    return deviceMet(state.nodeId,"ashu");
  }

  function appendAdvance(){
    setTimeout(()=>{
      root.querySelectorAll(".advance,.need-tip").forEach(x=>x.remove());
      if(allMet()){
        const b=document.createElement("button");
        b.className="advance"; b.innerHTML=`<span class="dot"></span>${advanceText()}`;
        b.onclick=advanceNode; root.querySelector(".stage").appendChild(b);
      }
    },30);
  }
  function advanceText(){
    const node=NODES[state.nodeId];
    if(node.choice) return "继续";
    if(node.event) return "继续";
    return "继续";
  }

  function afterAction(){ renderCurrent(); autosave(); }

  /* ---------- 节点推进 ---------- */
  function advanceNode(){
    const node=NODES[state.nodeId];
    if(node.choice && !state.choiceMade){
      mount(Render.choices(node.choice,state,o=>{
        state.choiceMade=true; state.choice=o.tone;
        if(o.tone==="warm") state.toneScore++;
        if(o.tone==="cold") state.toneScore--;
        goNext(node);
      }));
      return;
    }
    if(node.event && !state.eventSeen){
      state.eventSeen=true;
      Render.modal("发生了什么",node.event.text,[
        {text:"知道了",primary:true,onClick:()=>goNext(node)}
      ]);
      return;
    }
    goNext(node);
  }

  function goNext(node){
    const next=node.next;
    state.nodeId=next; state.app=null; state.thread=null; state.wxPage=null;
    state.smsThread=null; state.calling=null; state.dialNum="";
    state.choiceMade=false; state.eventSeen=false; state.browserSub=null;
    state.contactAccepted=false;
    if(next==="A12"){ AudioX.stopEnv(); AudioX.startMusic("hope"); AudioX.theme("hope"); showEnding(); return; }
    const envMap={A3:"market",A10:"rain",A11:"clinic"};
    AudioX.startEnv(envMap[next]||"indoor");
    // 进入新节点：先过场叙事，再回设备选择
    state.cutscene=true; state.pickDevice=false;
    autosave(); renderCurrent();
  }

  /* ---------- 密码 ---------- */
  function askPassword(){
    const node=NODES[state.nodeId];
    const ad=appData();
    const lk=node.locked||(ad&&ad.locked)||{};
    const hint=lk.hint||"需要密码", code=lk.code;
    Render.modal("输入密码",hint,[
      {text:"取消",cancel:true},
      {text:"确定",primary:true,onClick:()=>{
        const inp=document.querySelector(".modal input");
        if(code!=null && inp && inp.value===code){
          state.flags.unlocked=true; state.pwdTry=5;
          AudioX.pay(); AudioX.theme("hope"); AudioX.chime();
          // 标记 mom album 已看
          const k=state.nodeId+":mom:album";
          if(!state.seen[k]){state.seen[k]=true;state.explored++;state.exploration=Math.min(1,state.explored/TOTAL_REQ);}
          renderCurrent();
        } else {
          AudioX.error(); state.pwdTry=(typeof state.pwdTry==="number"?state.pwdTry:5)-1;
          if(state.pwdTry<=0){ Render.toast("密码错误次数过多，请稍后再试"); }
          else { Render.toast("密码错误，还可重试 "+state.pwdTry+" 次"); return false; }
        }
      }}
    ]);
    // 在 body 插入输入框
    setTimeout(()=>{
      const mb=document.querySelector(".modal .m-b");
      mb.innerHTML=hint+'<input inputmode="numeric" style="width:100%;margin-top:10px;height:42px;border:1px solid #ddd;border-radius:8px;text-align:center;font-size:18px">';
      const i=mb.querySelector("input"); i.focus();
      i.onkeydown=e=>{ if(e.key==="Enter"){ document.querySelector(".modal .primary").click(); } };
    },10);
  }

  /* ---------- 结局 ---------- */
  function showEnding(){
    const e=NODES.A12.endings;
    let key;
    if(state.exploration>=0.9) key="C";
    else if(state.exploration>=0.7 && state.toneScore>=0) key="A";
    else key="B";
    const ed=e[key];
    const wrap=document.createElement("div");
    wrap.className="stage";
    wrap.innerHTML=`<div class="view" style="background:#111;color:#eee">
      <div style="padding:30px 24px;display:flex;flex-direction:column;gap:18px">
        <img src="${ed.img}" style="width:100%;height:200px;object-fit:cover;border-radius:12px">
        <div style="font-size:24px;font-weight:700">${ed.name}</div>
        <div class="font-serif" style="color:#c9c9c9;font-size:14.5px;line-height:2">${ed.text}</div>
        <div style="color:#777;font-size:13px;text-align:center;margin-top:10px">${NODES.A12.credit}</div>
      </div></div>`;
    const btnBar=document.createElement("div");
    btnBar.style.cssText="position:absolute;bottom:24px;left:0;right:0;display:flex;gap:12px;justify-content:center";
    btnBar.innerHTML=`<button id="rb" style="background:#07c160;color:#fff;padding:12px 26px;border-radius:22px">重新开始</button>
      <button id="mb2" style="background:#333;color:#fff;padding:12px 26px;border-radius:22px">回到标题</button>`;
    wrap.appendChild(btnBar);
    mount(wrap);
    wrap.querySelector("#rb").onclick=restart;
    wrap.querySelector("#mb2").onclick=()=>{state=null;renderCurrent();};
    AudioX.piano([523,659,784]);
  }

  /* ---------- 标题菜单 ---------- */
  function showSplash(){
    const s=document.createElement("div");
    s.className="splash";
    const hasAuto=Storage.loadAuto();
    s.innerHTML=`<div class="big">树树要发芽</div>
      <div class="sub">职高美术生阿树的一周<br>关于偏见、坚持与没说出口的爱</div>
      <div class="menu">
        <button class="primary" id="new">翻开手机（新游戏）</button>
        ${hasAuto?'<button id="cont">继续游戏</button>':""}
        <button id="load">存档与读档</button>
        <button id="set">设置</button>
      </div><div class="credit">根据真实聊天记录改编</div>`;
    mount(s);
    s.querySelector("#new").onclick=()=>{AudioX.unlock();AudioX.stopMusic();state=freshState();state.pickDevice=true;AudioX.startEnv("indoor");renderCurrent();};
    if(hasAuto) s.querySelector("#cont").onclick=()=>{
      const d=Storage.loadAuto(); applyLoaded(d);
    };
    s.querySelector("#load").onclick=saveMenu;
    s.querySelector("#set").onclick=settingsMenu;
  }

  /* ---------- 存档菜单 ---------- */
  function saveMenu(){
    const slots=Storage.listSlots();
    const rows=slots.map(s=> s.empty
      ? `<button class="slot-row" data-i="${s.i}"><div class="sr-l">槽位 ${s.i+1}</div><div class="sr-r empty">空 · 点击保存当前进度</div></button>`
      : `<button class="slot-row" data-i="${s.i}"><div class="sr-l">槽位 ${s.i+1} · 节点 ${s.node}</div><div class="sr-r">探索 ${Math.round(s.exploration*100)}% · 点击读取或覆盖</div></button>`
    ).join("");
    Render.modal("存档与读档",
      rows+`<div style="display:flex;gap:8px;justify-content:center;margin-top:12px">
        <button id="ex" style="color:#576b95">导出存档</button>
        <button id="im" style="color:#576b95">导入存档</button></div>`,
      [{text:"返回",cancel:true}]);
    setTimeout(()=>{
      document.querySelectorAll(".slot-row").forEach(r=>{
        r.onclick=()=>{
          const i=+r.dataset.i, d=Storage.loadSlot(i);
          if(!d){
            if(!state){ Render.toast("还没有进度可保存"); return; }
            Storage.saveSlot(i,state,settings); AudioX.tap();
            Render.toast("已保存到槽位 "+(i+1)); saveMenu();
          } else { slotChoice(i,d); }
        };
      });
      document.querySelector("#ex").onclick=()=>{ if(state) Storage.exportFile(state,settings); else Render.toast("还没有进度可导出"); };
      document.querySelector("#im").onclick=()=>{
        const inp=document.createElement("input"); inp.type="file"; inp.accept=".json";
        inp.onchange=async()=>{ const r=await Storage.importFile(inp.files[0]);
          if(r.error) Render.toast(r.error); else Render.toast("导入成功，已写入自动存档"); };
        inp.click();
      };
    },50);
  }

  function slotChoice(i,d){
    Render.modal("槽位 "+(i+1),
      `节点 ${d.state.nodeId} · 探索 ${Math.round((d.state.exploration||0)*100)}%`,
      [{text:"读取",primary:true,onClick:()=>applyLoaded(d)},
       {text:"覆盖保存",onClick:()=>{
         if(!state){ Render.toast("还没有进度可保存"); return false; }
         Storage.saveSlot(i,state,settings); AudioX.tap();
         Render.toast("已覆盖保存到槽位 "+(i+1)); saveMenu(); }},
       {text:"取消",cancel:true}]);
  }

  function applyLoaded(d){
    state=migrate(d.state); settings=d.settings||settings; applySettings();
    if(state.nodeId==="A12"){ AudioX.startMusic("hope"); AudioX.theme("hope"); }
    else { const envMap={A3:"market",A10:"rain",A11:"clinic"}; AudioX.startEnv(envMap[state.nodeId]||"indoor"); }
    renderCurrent();
  }

  function settingsMenu(){
    Render.modal("设置",
      `<div style="text-align:left;display:flex;flex-direction:column;gap:12px">
      <div>字体大小：<select id="fs" style="float:right"><option value="s">小</option><option value="m">中</option><option value="l">大</option></select></div>
      <div>静音：<input type="checkbox" id="mu" style="float:right;width:20px;height:20px"></div>
      </div>`,
      [{text:"关闭",cancel:true}]);
    setTimeout(()=>{
      const fs=document.querySelector("#fs"); fs.value=settings.fontSize;
      fs.onchange=()=>{settings.fontSize=fs.value;applySettings();};
      const mu=document.querySelector("#mu"); mu.checked=settings.muted;
      mu.onchange=()=>{settings.muted=mu.checked;AudioX.setMuted(mu.checked);applySettings();};
    },50);
  }
  function applyDark(){ document.documentElement.classList.toggle("dark",dark); }
  function setDark(v){ dark=!!v; Storage.setBoolPref("dark",dark); applyDark(); }
  function applySettings(){
    document.documentElement.style.fontSize=({s:"13px",m:"15px",l:"17px"}[settings.fontSize]);
    AudioX.setMuted(settings.muted); applyDark();
  }

  function restart(){
    Render.modal("确认重新开始","将清空当前进度与选择，设置会保留。",[
      {text:"取消",cancel:true},
      {text:"重新开始",cls:"danger",onClick:()=>{AudioX.stopMusic();state=freshState();state.pickDevice=true;AudioX.startEnv("indoor");renderCurrent();}}
    ]);
  }

  function autosave(){ if(state) Storage.saveAuto(state,settings); }
  function photo(src,cap){ Render.photo(src,cap); }
  function toast(t){ Render.toast(t); }

  /* ---------- PC：左图标栏 + 右侧完整内容（复用手机组件） ---------- */
  function renderPC(){
    const pc=document.createElement("div");
    pc.className="pc-wrap";
    pc.innerHTML=`<div class="pc-nav"></div><div class="pc-content pc-embed"></div>`;
    mount(pc);
    const nav=pc.querySelector(".pc-nav");
    // 设备切换
    const ds=document.createElement("div"); ds.className="dev-switch";
    [["ashu","树"],["mom","琴"]].forEach(([d,w])=>{
      const a=document.createElement("button"); a.className="dev-av"+(state.device===d?" active":"");
      a.textContent=w; a.style.background=C[d].c;
      a.onclick=()=>{state.device=d;state.app=null;state.thread=null;state.wxPage=null;renderCurrent();};
      ds.appendChild(a);
    });
    nav.appendChild(ds);
    // App 导航
    APPS[state.device].forEach(a=>{
      const b=document.createElement("button");
      b.className="nav-ic"+(state.app===a.id?" active":"");
      b.innerHTML=ICONS[a.id];
      b.onclick=()=>{state.app=a.id;state.thread=null;state.wxPage=null;state.smsThread=null;renderCurrent();};
      nav.appendChild(b);
    });
    fillPCContent(pc.querySelector(".pc-content"));
  }

  function fillPCContent(content){
    if(!state.app) state.app="wechat";
    const node=NODES[state.nodeId];
    const data=appData();
    if(data && data.threads) data.threads.forEach(t=>t.unread=0);
    let inner;
    if(!data){
      inner=Render.el("div","view",'<div style="padding:40px;color:#999;text-align:center">暂无内容</div>');
    } else if(state.app==="wechat"){
      inner=Render.pcWechatShell(data,state);
    } else if(state.app==="album"){
      let pcLocked=null;
      if(!state.flags.unlocked){
        if(node.locked) pcLocked=Object.assign({canUnlock:true},node.locked);
        else if(data.locked) pcLocked=Object.assign({canUnlock:true},data.locked);
      }
      inner=Render.album(data,state,pcLocked,askPassword);
    } else {
      inner=Render.generic(state.app,data,state);
    }
    inner.querySelector&&inner.querySelector(".statusbar")?.remove();
    if(state.app!=="wechat") inner.querySelector&&inner.querySelector(".navbar")?.remove();
    inner.style.position="static"; inner.style.inset="auto";
    inner.style.flex="1"; inner.style.minHeight="0"; inner.style.height="auto";
    if(state.app!=="wechat") inner.style.background="#fff";
    content.innerHTML=""; content.appendChild(inner);
    // PC 迷你播放栏：放进内容区底部
    content.querySelectorAll(".mini-player").forEach(x=>x.remove());
    if(state.app!=="music"&&state.player){ const m=Render.miniPlayer(state); if(m) content.appendChild(m); }
    markSeen();
    maybePCAdvance(content);
  }
  function maybePCAdvance(content){
    if(allMet()){
      const wrap=document.createElement("div");
      wrap.className="pc-advance-wrap";
      const b=document.createElement("button");
      b.className="pc-advance";
      b.innerHTML=`<span class="dot"></span>继续`; b.onclick=advanceNode;
      wrap.appendChild(b); content.appendChild(wrap);
    }
  }

  /* ---------- 启动 ---------- */
  function boot(){
    const hi=document.getElementById("home-indicator");
    hi.addEventListener("click",goHome);
    detect(); applySettings(); showSplash();
  }
  return { boot, mount, photo, toast, renderCurrent, markWxFeature, switchDevice, setDark,
    get state(){return state;}, get dark(){return dark;} };
})();
