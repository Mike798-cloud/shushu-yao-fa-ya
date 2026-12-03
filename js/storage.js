/* ========== 存档系统：自动/手动/导入导出/重开 ========== */
const Storage = (() => {
  const KEY = "sprout-save-v1";
  let mem = {};
  const ok = (() => { try { localStorage.setItem("__t","1"); localStorage.removeItem("__t"); return true; }
    catch(e){ return false; } })();

  function read(){
    if(ok){ try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch(e){ return {}; } }
    return mem;
  }
  function write(obj){
    if(ok){ localStorage.setItem(KEY, JSON.stringify(obj)); } else { mem = obj; }
  }
  function hash(s){ let h=0; for(let i=0;i<s.length;i++){ h=(h*31 + s.charCodeAt(i))|0; } return ("00000000"+(h>>>0).toString(16)).slice(-8); }

  function pack(state, settings){
    const body = { state, settings };
    const checksum = hash(JSON.stringify(body));
    return { schema:"sprout-save/v1", checksum, savedAt:new Date().toISOString(), ...body };
  }
  function validate(data){
    if(!data || data.schema!=="sprout-save/v1" || !data.state) return "存档格式不正确";
    const body = { state:data.state, settings:data.settings };
    if(hash(JSON.stringify(body)) !== data.checksum) return "存档已损坏，无法读取";
    if(!NODES[data.state.nodeId]) return "存档进度无效";
    return null;
  }

  return {
    available: ok,
    // 自动存档
    saveAuto(state, settings){
      const all = read(); all.auto = pack(state, settings); write(all);
    },
    loadAuto(){ const a=read().auto; return a && !validate(a) ? a : null; },
    // 手动槽
    saveSlot(i,state,settings){ const all=read(); all["slot"+i]=pack(state,settings); write(all); },
    loadSlot(i){ const d=read()["slot"+i]; return d && !validate(d)? d:null; },
    deleteSlot(i){ const all=read(); delete all["slot"+i]; write(all); },
    listSlots(){
      const all=read();
      return [0,1,2].map(i=>{ const d=all["slot"+i];
        return d? {i, node:d.state.nodeId, time:d.savedAt, exploration:d.state.exploration||0}: {i, empty:true}; });
    },
    // 导出
    exportFile(state, settings){
      const blob = new Blob([JSON.stringify(pack(state,settings),null,2)], {type:"application/json"});
      const a=document.createElement("a");
      a.href=URL.createObjectURL(blob); a.download="树树要发芽-存档.json"; a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),2000);
    },
    // 全局布尔偏好（深色等，独立于游戏存档，标题页也生效）
    getBoolPref(key,dv){ if(!ok) return dv; try{ const v=localStorage.getItem("sprout-pref-"+key);
      return v==null?dv:v==="1"; }catch(e){ return dv; } },
    setBoolPref(key,v){ if(ok){ try{ localStorage.setItem("sprout-pref-"+key,v?"1":"0"); }catch(e){} } },
    // 导入
    importFile(file){
      return new Promise((resolve)=>{
        const r=new FileReader();
        r.onload=()=>{ try{
          const data=JSON.parse(r.result); const err=validate(data);
          if(err){ resolve({error:err}); return; }
          const all=read(); all.auto=data; write(all); resolve({data});
        }catch(e){ resolve({error:"不是有效的 JSON 文件"}); } };
        r.readAsText(file);
      });
    },
    validate
  };
})();
