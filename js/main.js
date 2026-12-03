/* 入口 + 错误边界 */
function fatalBox(){
  const app=document.getElementById("app");
  if(!app) return;
  app.innerHTML='<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:#111;color:#eee;padding:30px;text-align:center">'+
    '<div style="font-size:16px">页面出了点问题</div>'+
    '<button id="recover" style="background:#07c160;color:#fff;padding:11px 26px;border-radius:21px">重新加载</button></div>';
  const b=app.querySelector("#recover"); if(b) b.onclick=()=>location.reload();
}
window.addEventListener("error",e=>{
  if(e.message){ const app=document.getElementById("app");
    if(app&&!app.children.length) fatalBox(); }
});
window.addEventListener("unhandledrejection",()=>{
  const app=document.getElementById("app");
  if(app&&!app.children.length) fatalBox();
});
document.addEventListener("DOMContentLoaded",()=>{
  try{ Engine.boot(); }catch(e){ fatalBox(); }
});
