// Procedural effects only. The audio graph starts on a player gesture.
window.ValleySound=function(){
  let ctx,master,noise,active=true,quiet=false;
  function start(){
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio||!active||quiet)return;
    if(!ctx){
      try{ctx=new Audio()}catch{return}
      master=ctx.createGain();master.gain.value=.55;master.connect(ctx.destination);
      noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
      const a=noise.getChannelData(0);
      for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
      const breeze=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),wind=ctx.createGain();
      breeze.buffer=noise;breeze.loop=true;
      filter.type='lowpass';filter.frequency.value=530;
      wind.gain.value=.052;
      breeze.connect(filter).connect(wind).connect(master);breeze.start();
    }
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  }
  function fx(delay,len,gain,from,to,kind){
    if(!ctx||quiet||!active)return;
    const at=ctx.currentTime+delay,amp=ctx.createGain();
    let source,pitch;
    if(kind==='sine'){
      source=ctx.createOscillator();source.connect(amp);pitch=source.frequency;
    }else{
      source=ctx.createBufferSource();source.buffer=noise;
      const f=ctx.createBiquadFilter();f.type=kind||'lowpass';pitch=f.frequency;
      source.connect(f).connect(amp);
    }
    pitch.setValueAtTime(from,at);pitch.exponentialRampToValueAtTime(to,at+len);
    amp.gain.setValueAtTime(0,at);amp.gain.linearRampToValueAtTime(gain,at+.003);
    amp.gain.exponentialRampToValueAtTime(.0001,at+len);
    amp.connect(master);source.start(at);source.stop(at+len+.015);
  }
  function shot(){
    fx(0,.125,.68,10000,1900);fx(.006,.58,1.18,740,74);
    fx(0,.26,.48,142,37,'sine');
    for(const d of [.145,.29,.49])fx(d,.6,.13/d*.27,1200,135);
  }
  function bolt(){
    fx(0,.102,.38,4400,760,'bandpass');fx(.09,.19,.23,2200,300,'bandpass');
    fx(.215,.088,.53,3600,2300,'bandpass');fx(.22,.08,.09,318,121,'sine');
  }
  function hit(bull){
    fx(0,.135,.26,5000,460);
    for(const n of [823,1340,2451])fx(.01,bull?.62:.39,.1,n,n*.96,'sine');
    if(bull)fx(.135,.58,.12,1792,1788,'sine');
  }
  function bird(){
    for(let i=0;i<3;i++)fx(i*.128,.1,.019,2170+i*180,3600-i*250,'sine');
  }
  function enable(on,paused){
    active=on;quiet=paused;
    if(ctx)master.gain.setTargetAtTime(active&&!quiet?.55:0,ctx.currentTime,.015);
    if(active&&!quiet)start();
  }
  return {start,shot,hit,bolt,bird,enable};
};
