/* ========== 引擎：流程状态机 ========== */
const Engine = (() => {
  const root=document.getElementById("app");
  let state=null, settings={fontSize:"m",muted:false,volumes:{}};
  let isPC=false;

  /* 计算全部 require 总数（探索度分母） */
  const TOTAL_REQ = FLOW.reduce((s,id)=>{
    const n=NODES[id]; if(!n.require) return s;
    return s + Object.values(n.require).reduce((a,arr)=>a+arr.length,0);
  },0);

  function freshState(){
    return {nodeId:"A1",device:"ashu",app:null,thread:null,
      seen:{},flags:{},social:{},replies:{},payTx:{},chatExtra:{},echoDone:{},fragments:[],toneScore:0,explored:0,choice:null};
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
      const now=window.matchMedia("(min-width:1024px)").matches;
      detect();
      if(state && now!==isPC){ /* 断点切换，重渲染 */ }
      if(state) renderCurrent();
    },120);
  });

  /* ---------- 渲染当前层 ---------- */
  function renderCurrent(){
    if(!state){ showSplash(); return; }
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
    if(state.app==="wechat" && state.thread){
      const t=data.threads.find(x=>x.id===state.thread);
      view=Render.chatThread(t,state,photo);
    } else if(state.app==="wechat"){
      view=Render.wechat(data,state,id=>{ state.thread=id; renderCurrent(); });
    } else if(state.app==="moments"){
      view=Render.moments(data,state,photo);
    } else if(state.app==="album"){
      const node=NODES[state.nodeId];
      let locked=null;
      if(!state.flags.unlocked){
        if(node.locked) locked=Object.assign({canUnlock:true},node.locked);
        else if(data.locked) locked=Object.assign({canUnlock:false},data.locked);
      }
      view=Render.album(data,state,locked,askPassword);
    } else {
      view=Render.generic(state.app,data,state);
    }
    mount(view);
    markSeen();
  }

  function openApp(id){
    state.app=id; state.thread=null; renderCurrent();
  }
  function back(){
    AudioX.back();
    if(state.thread){ state.thread=null; renderCurrent(); return; }
    state.app=null; renderCurrent();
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

  function deviceMet(id,device){
    const n=NODES[id], req=n.require&&n.require[device];
    if(!req) return true;
    return req.every(a=>state.seen[id+":"+device+":"+a]);
  }
  function allMet(){
    const n=NODES[state.nodeId]; if(!n.require) return true;
    return Object.keys(n.require).every(d=>deviceMet(state.nodeId,d));
  }

  function appendAdvance(){
    setTimeout(()=>{
      const existing=root.querySelector(".advance,.need-tip");
      if(existing) existing.remove();
      if(allMet()){
        const b=document.createElement("button");
        b.className="advance"; b.innerHTML=`<span class="dot"></span>${advanceText()}`;
        b.onclick=advanceNode; root.querySelector(".stage").appendChild(b);
      } else {
        const t=document.createElement("div"); t.className="need-tip";
        t.textContent="还有内容没看完，留意带提示的 App";
        root.querySelector(".stage").appendChild(t);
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
    state.nodeId=next; state.app=null; state.thread=null;
    state.choiceMade=false; state.eventSeen=false;
    if(next==="A12"){ AudioX.stopEnv(); AudioX.startMusic("hope"); AudioX.theme("hope"); showEnding(); return; }
    const envMap={A3:"market",A10:"rain",A11:"clinic"};
    AudioX.startEnv(envMap[next]||"indoor");
    // 进入新节点：先回到设备选择，保持沉浸
    state.pickDevice=true;
    autosave(); renderCurrent();
  }

  /* ---------- 密码 ---------- */
  function askPassword(){
    const node=NODES[state.nodeId];
    Render.modal("输入密码",node.locked.hint,[
      {text:"取消",cancel:true},
      {text:"确定",primary:true,onClick:()=>{
        const inp=document.querySelector(".modal input");
        if(inp && inp.value===node.locked.code){
          state.flags.unlocked=true;
          AudioX.pay(); AudioX.theme("hope"); AudioX.chime();
          Render.toast("密码正确，相册解锁");
          // 标记 mom album 已看
          const k=state.nodeId+":mom:album";
          if(!state.seen[k]){state.seen[k]=true;state.explored++;state.exploration=Math.min(1,state.explored/TOTAL_REQ);}
          renderCurrent();
        } else { AudioX.error(); Render.toast("密码不对，再想想提示"); return false; }
      }}
    ]);
    // 在 body 插入输入框
    setTimeout(()=>{
      const mb=document.querySelector(".modal .m-b");
      mb.innerHTML=node.locked.hint+'<input inputmode="numeric" style="width:100%;margin-top:10px;height:42px;border:1px solid #ddd;border-radius:8px;text-align:center;font-size:18px">';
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
        <div style="color:#bbb;font-size:14px;line-height:1.9">${ed.text}</div>
        <div style="color:#888;font-size:12px;margin-top:6px">探索度 ${Math.round(state.exploration*100)}% · 语气分 ${state.toneScore}</div>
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
      const d=Storage.loadAuto(); state=d.state; settings=d.settings||settings; applySettings();
      if(state.nodeId==="A12"){ AudioX.startMusic("hope"); AudioX.theme("hope"); }
      else { const envMap={A3:"market",A10:"rain",A11:"clinic"}; AudioX.startEnv(envMap[state.nodeId]||"indoor"); }
      renderCurrent();
    };
    s.querySelector("#load").onclick=saveMenu;
    s.querySelector("#set").onclick=settingsMenu;
  }

  /* ---------- 存档菜单 ---------- */
  function saveMenu(){
    const slots=Storage.listSlots();
    Render.modal("存档与读档",
      slots.map(s=>s.empty?`槽位 ${s.i+1}：空`:
        `槽位 ${s.i+1}：节点 ${s.node} · 探索 ${Math.round(s.exploration*100)}%<br><span style="font-size:11px;color:#aaa">${new Date(s.time).toLocaleString()}</span>`).join("<hr style='border:none;border-top:1px solid #eee;margin:8px'>")
      +`<div style="display:flex;gap:8px;justify-content:center;margin-top:12px">
        <button id="ex" style="color:#576b95">导出存档</button>
        <button id="im" style="color:#576b95">导入存档</button></div>`,
      [{text:"返回",cancel:true}]);
    setTimeout(()=>{
      document.querySelector("#ex").onclick=()=>{ if(state) Storage.exportFile(state,settings); else Render.toast("还没有进度可导出"); };
      document.querySelector("#im").onclick=()=>{
        const inp=document.createElement("input"); inp.type="file"; inp.accept=".json";
        inp.onchange=async()=>{ const r=await Storage.importFile(inp.files[0]);
          if(r.error) Render.toast(r.error); else Render.toast("导入成功，已写入自动存档"); };
        inp.click();
      };
    },50);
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
  function applySettings(){
    document.documentElement.style.fontSize=({s:"13px",m:"15px",l:"17px"}[settings.fontSize]);
    AudioX.setMuted(settings.muted);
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

  /* ---------- PC 三栏 ---------- */
  function renderPC(){
    const pc=document.createElement("div");
    pc.className="pc-wrap";
    pc.innerHTML=`<div class="pc-nav"></div><div class="pc-list"></div><div class="pc-detail"></div>`;
    mount(pc);
    const nav=pc.querySelector(".pc-nav"), list=pc.querySelector(".pc-list"), detail=pc.querySelector(".pc-detail");
    // 设备切换
    const ds=document.createElement("div"); ds.className="dev-switch";
    [["ashu","树"],["mom","琴"]].forEach(([d,w])=>{
      const a=document.createElement("button"); a.className="dev-av"+(state.device===d?" active":"");
      a.textContent=w; a.style.background=C[d].c;
      a.onclick=()=>{state.device=d;state.app=null;state.thread=null;renderCurrent();};
      ds.appendChild(a);
    });
    nav.appendChild(ds);
    // 进入即清当前设备全部未读，保证导航角标与中栏一致
    const pcNode=NODES[state.nodeId];
    const pcAll=Object.assign({},COMMONS[state.device].apps,pcNode.devices[state.device].apps);
    Object.values(pcAll).forEach(ad=>{ if(ad && ad.threads) ad.threads.forEach(t=>t.unread=0); });
    // App 导航
    APPS[state.device].forEach(a=>{
      const b=document.createElement("button");
      b.className="nav-ic"+(state.app===a.id?" active":"");
      const node=NODES[state.nodeId]; let un=0;
      const dd=node.devices[state.device];
      if(dd&&dd.apps[a.id]&&dd.apps[a.id].threads) un=dd.apps[a.id].threads.reduce((s,t)=>s+(t.unread||0),0);
      b.innerHTML=`${ICONS[a.id]}${un?`<span class="nb">${un}</span>`:""}`;
      b.onclick=()=>{state.app=a.id;state.thread=null;renderCurrent();};
      nav.appendChild(b);
    });
    // 中栏 + 右栏
    fillPCList(list,detail);
  }

  function fillPCList(list,detail){
    const node=NODES[state.nodeId];
    if(!state.app){ // 默认微信
      state.app="wechat";
    }
    const data=appData();
    // 进入即清未读，保证中栏无残留红点
    if(data && data.threads) data.threads.forEach(t=>t.unread=0);
    const search=document.createElement("div"); search.className="list-search";
    search.innerHTML=`<div class="s">🔍 搜索</div>`; list.appendChild(search);
    if(data && state.app==="wechat" && data.threads){
      data.threads.forEach(t=>{
        const c=document.createElement("button");
        c.className="pc-cell"+(state.thread===t.id?" active":"");
        const av=document.createElement("div"); av.className="av";
        av.style.background=(C[t.id]||{c:"#888"}).c; av.textContent=(C[t.id]||{w:"?"}).w;
        const bd=document.createElement("div"); bd.className="bd";
        const last=t.msgs[t.msgs.length-1];
        bd.innerHTML=`<div class="nm">${(C[t.id]||{n:t.id}).n}</div><div class="ms">${last.t==="img"?"[图片]":last.x}</div>`;
        c.appendChild(av);c.appendChild(bd);
        if(t.unread){const u=document.createElement("div");u.className="unread";u.textContent=t.unread;c.appendChild(u);}
        c.onclick=()=>{state.thread=t.id;renderCurrent();};
        list.appendChild(c);
      });
    } else {
      const c=document.createElement("div"); c.className="pc-cell active";
      c.innerHTML=`<div class="bd"><div class="nm">${(APPS[state.device].find(a=>a.id===state.app)||{}).n}</div>
        <div class="ms">点击右侧查看内容</div></div>`; list.appendChild(c);
    }
    // 右栏：复用手机组件
    const title=document.createElement("div"); title.className="pc-title";
    title.textContent=(APPS[state.device].find(a=>a.id===state.app)||{n:""}).n;
    const body=document.createElement("div"); body.className="pc-body";
    detail.appendChild(title); detail.appendChild(body);
    state._back=back;
    let inner;
    if(!data){
      inner=Render.el("div","view",'<div style="padding:30px;color:#999;text-align:center">这个 App 暂时没有内容</div>');
    } else if(state.app==="wechat" && state.thread){
      const t=data.threads.find(x=>x.id===state.thread); inner=Render.chatThread(t,state,photo);
    } else if(state.app==="wechat"){
      inner=Render.el("div","view pc-welcome");
      inner.innerHTML=`<div class="pcw">选择一个会话，开始聊天</div>`;
    }
    else if(state.app==="moments"){ inner=Render.moments(data,state,photo); }
    else if(state.app==="album"){
      let pcLocked=null;
      if(!state.flags.unlocked){
        if(node.locked) pcLocked=Object.assign({canUnlock:true},node.locked);
        else if(data.locked) pcLocked=Object.assign({canUnlock:false},data.locked);
      }
      inner=Render.album(data,state,pcLocked,askPassword);
    } else inner=Render.generic(state.app,data,state);
    inner.querySelector&&inner.querySelector(".statusbar")?.remove();
    inner.querySelector&&inner.querySelector(".navbar")?.remove();
    inner.style.position="static";
    inner.style.inset="auto";
    inner.style.minHeight="100%";
    inner.style.background="#fff";
    body.appendChild(inner);
    markSeen();
    maybePCAdvance(body);
  }
  function maybePCAdvance(body){
    if(allMet()){
      const wrap=document.createElement("div");
      wrap.style.cssText="padding:18px;display:flex;justify-content:center";
      const b=document.createElement("button");
      b.className="pc-advance";
      b.innerHTML=`<span class="dot"></span>继续`; b.onclick=advanceNode;
      wrap.appendChild(b); body.appendChild(wrap);
    }
  }

  /* ---------- 启动 ---------- */
  function boot(){
    detect(); applySettings(); showSplash();
  }
  return { boot, mount, photo, toast, renderCurrent, get state(){return state;} };
})();
