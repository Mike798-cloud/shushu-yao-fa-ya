/* ========== 声音：Web Audio 合成，无需音频文件 ========== */
const AudioX = (() => {
  let ctx=null, master=null, musicGain=null, musicTimer=null, envTimer=null;
  const envNodes=[], musicNodes=[];
  const vol = {sys:1, env:0.8, music:0.9};
  let muted=false;

  function ensure(){
    if(ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if(!AC) return null;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = muted?0:1; master.connect(ctx.destination);
    musicGain = ctx.createGain(); musicGain.gain.value=0.9; musicGain.connect(master);
    return ctx;
  }
  function tone(freq,dur,type="sine",g=0.15,when=0,track="sys"){
    if(!ensure()) return;
    const t=ctx.currentTime+when, o=ctx.createOscillator(), gn=ctx.createGain();
    o.type=type; o.frequency.setValueAtTime(freq,t);
    const peak=g*vol[track];
    gn.gain.setValueAtTime(0,t);
    gn.gain.linearRampToValueAtTime(peak,t+0.012);
    gn.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    o.connect(gn); gn.connect(master); o.start(t); o.stop(t+dur+0.02);
  }
  // 带音高滑动的音，用于发送/弹窗等
  function sweep(f1,f2,dur,type="sine",g=0.12){
    if(!ensure()) return;
    const t=ctx.currentTime, o=ctx.createOscillator(), gn=ctx.createGain();
    o.type=type; o.frequency.setValueAtTime(f1,t); o.frequency.exponentialRampToValueAtTime(f2,t+dur);
    gn.gain.setValueAtTime(0,t); gn.gain.linearRampToValueAtTime(g*vol.sys,t+0.01);
    gn.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    o.connect(gn); gn.connect(master); o.start(t); o.stop(t+dur+0.02);
  }
  function noiseBurst(dur=0.12,g=0.2,filterFreq=1200,type="highpass"){
    if(!ensure()) return;
    const t=ctx.currentTime, len=Math.max(1,Math.floor(ctx.sampleRate*dur));
    const buf=ctx.createBuffer(1,len,ctx.sampleRate);
    const d=buf.getChannelData(0); for(let i=0;i<len;i++) d[i]=Math.random()*2-1;
    const src=ctx.createBufferSource(); src.buffer=buf;
    const f=ctx.createBiquadFilter(); f.type=type; f.frequency.value=filterFreq;
    const gn=ctx.createGain();
    gn.gain.setValueAtTime(0,t); gn.gain.linearRampToValueAtTime(g,t+0.01);
    gn.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    src.connect(f); f.connect(gn); gn.connect(master); src.start(t);
  }
  function makeNoiseBuffer(sec=2){
    const len=Math.floor(ctx.sampleRate*sec), buf=ctx.createBuffer(1,len,ctx.sampleRate);
    const d=buf.getChannelData(0);
    let last=0;
    for(let i=0;i<len;i++){ // 轻微低通，让白噪更柔和
      const w=Math.random()*2-1; last=(last+0.02*w)/1.02; d[i]=last*3.2;
    }
    return buf;
  }
  function envLayer(buf,filterType,freq,q,g){
    const src=ctx.createBufferSource(); src.buffer=buf; src.loop=true;
    const f=ctx.createBiquadFilter(); f.type=filterType; f.frequency.value=freq; f.Q.value=q;
    const gn=ctx.createGain(); gn.gain.value=g*vol.env;
    src.connect(f); f.connect(gn); gn.connect(master); src.start();
    envNodes.push({src,gn});
  }
  // 远处雷声：低通噪声 + 低频音高滑动
  function thunder(){
    const t=ctx.currentTime;
    const len=Math.floor(ctx.sampleRate*3),buf=ctx.createBuffer(1,len,ctx.sampleRate);
    const d=buf.getChannelData(0); for(let i=0;i<len;i++) d[i]=Math.random()*2-1;
    const src=ctx.createBufferSource(); src.buffer=buf;
    const f=ctx.createBiquadFilter(); f.type="lowpass";
    f.frequency.setValueAtTime(180,t); f.frequency.exponentialRampToValueAtTime(60,t+2.5);
    const gn=ctx.createGain(); gn.gain.setValueAtTime(0,t);
    gn.gain.linearRampToValueAtTime(0.15,t+0.4); gn.gain.exponentialRampToValueAtTime(0.0001,t+2.8);
    src.connect(f); f.connect(gn); gn.connect(master); src.start(t);
    const o=ctx.createOscillator(),og=ctx.createGain();
    o.type="sine"; o.frequency.setValueAtTime(70,t); o.frequency.exponentialRampToValueAtTime(40,t+2);
    og.gain.setValueAtTime(0.07,t); og.gain.exponentialRampToValueAtTime(0.0001,t+2.5);
    o.connect(og); og.connect(master); o.start(t);
  }
  function scheduleThunder(){
    envTimer=setTimeout(()=>{ thunder(); scheduleThunder(); },9000+Math.random()*9000);
  }

  return {
    unlock(){ if(ensure() && ctx.state==="suspended") ctx.resume(); },
    setMuted(m){ muted=m; if(master) master.gain.value=m?0:1; },
    setVolume(t,v){ vol[t]=v; },
    // —— 系统音（更柔和、有层次）——
    tap(){ tone(520,0.05,"triangle",0.06); },
    back(){ sweep(420,300,0.09,"triangle",0.07); },
    lock(){ tone(500,0.1,"triangle",0.1); tone(380,0.12,"triangle",0.08,0.06); },
    message(){ tone(880,0.12,"sine",0.1); tone(1320,0.16,"sine",0.09,0.07); },
    notify(){ tone(740,0.14,"sine",0.1); tone(988,0.2,"sine",0.08,0.09); },
    send(){ sweep(520,880,0.12,"sine",0.09); },
    pop(){ sweep(300,520,0.12,"triangle",0.08); },
    like(){ tone(1180,0.08,"sine",0.1); tone(1568,0.12,"sine",0.07,0.05); },
    pay(){ tone(660,0.1,"sine",0.1); tone(880,0.12,"sine",0.1,0.09); tone(1320,0.2,"sine",0.1,0.18); },
    error(){ tone(220,0.18,"square",0.06); tone(180,0.22,"square",0.06,0.1); },
    shutter(){ noiseBurst(0.1,0.22,1800); tone(1400,0.05,"triangle",0.06); },
    // 电话回铃音（两声“嘟”）与接通轻提示
    ringback(){ tone(440,0.9,"sine",0.08,0); tone(440,0.9,"sine",0.08,1.5); },
    connected(){ tone(520,0.09,"sine",0.07); },
    lowBattery(){ tone(440,0.2,"sine",0.1); tone(330,0.25,"sine",0.08,0.18); },
    // —— 分层环境音 ——
    startEnv(kind){
      if(!ensure()) return; this.stopEnv();
      const buf=makeNoiseBuffer(2);
      if(kind==="rain"){
        envLayer(buf,"bandpass",2200,0.5,0.13);   // 雨丝
        envLayer(buf,"lowpass",420,0.7,0.08);     // 低沉雨幕
        scheduleThunder();                         // 远处雷声
      } else if(kind==="wind"){
        envLayer(buf,"lowpass",480,0.6,0.1);
      } else if(kind==="market"){
        envLayer(buf,"bandpass",700,0.8,0.12);    // 人声嘈杂感
        envLayer(buf,"lowpass",300,0.5,0.06);
      } else if(kind==="clinic"){
        envLayer(buf,"lowpass",500,0.4,0.05);
      } else {
        envLayer(buf,"lowpass",320,0.5,0.05);     // 室内安静
      }
    },
    stopEnv(){ if(envTimer){clearTimeout(envTimer);envTimer=null;}
      while(envNodes.length){ const n=envNodes.pop(); try{n.src.stop();}catch(e){} } },
    // —— 情绪背景音乐：柔和 pad，缓慢起伏，循环 ——
    startMusic(moodOrRoots){
      if(!ensure()) return; this.stopMusic();
      let roots;
      if(Array.isArray(moodOrRoots)) roots=moodOrRoots;
      else { const map={hope:[261.63,329.63,392],warm:[220,277.18,329.63],
        tender:[246.94,293.66,349.23],sad:[196,233.08,293.66]};
        roots=map[moodOrRoots]||map.hope; }
      const chords = roots;
      const bar=3.6;
      chords.forEach((fr,ci)=>{
        [0,1].forEach(det=>{
          const o=ctx.createOscillator(), f=ctx.createBiquadFilter(), gn=ctx.createGain(), lfo=ctx.createOscillator(), lg=ctx.createGain();
          o.type="sine"; o.frequency.value=fr*(det?1.005:1);
          f.type="lowpass"; f.frequency.value=900;
          const base=0.05/chords.length;
          gn.gain.value=0;
          // 缓慢起伏
          lfo.frequency.value=0.08+ci*0.03; lg.gain.value=base*0.7;
          lfo.connect(lg); lg.connect(gn.gain);
          o.connect(f); f.connect(gn); gn.connect(musicGain);
          const t=ctx.currentTime+ci*bar;
          o.start(t);
          gn.gain.setValueAtTime(0,t);
          gn.gain.linearRampToValueAtTime(base,t+1.2);
          gn.gain.setValueAtTime(base,t+bar-1);
          gn.gain.linearRampToValueAtTime(0,t+bar);
          o.stop(t+bar+0.1);
          musicNodes.push({o,gn,lfo});
        });
      });
      // 循环调度
      musicTimer=setTimeout(()=>this.startMusic(roots),bar*chords.length*1000);
    },
    stopMusic(){
      if(musicTimer){ clearTimeout(musicTimer); musicTimer=null; }
      while(musicNodes.length){ const n=musicNodes.pop(); try{n.o.stop();n.lfo.stop();}catch(e){} }
    },
    // 简单钢琴式音符
    piano(notes){ notes.forEach((n,i)=>tone(n,0.6,"sine",0.13,i*0.22,"music")); },
    // 风铃般的高光音（情感点亮）
    chime(){ [1568,2093,2637].forEach((f,i)=>tone(f,0.9,"sine",0.055,i*0.07,"music")); },
    // 情感主题动机：不同情绪用不同旋律走向
    theme(mood){
      const motifs={
        hope:[523.25,587.33,659.25,783.99],
        warm:[392,440,523.25,587.33],
        tender:[523.25,493.88,440,392],
        sad:[392,349.23,329.63,293.66]
      };
      (motifs[mood]||motifs.hope).forEach((f,i)=>tone(f,0.75,"triangle",0.085,i*0.18,"music"));
    }
  };
})();
