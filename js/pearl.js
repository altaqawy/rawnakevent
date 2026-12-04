
/* SOUL V7 — Pearl, an independent procedural companion based on the approved concept.
   All coordinates are authored in a 200 x 200 design space. No baked background or external animation. */
(function pearlSoul(){
  const canvas=document.getElementById('brand-particles'),button=canvas?.parentElement;
  const g=canvas?.getContext('2d',{alpha:true});if(!g||!button)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),mobileQuery=matchMedia('(max-width: 620px), (pointer: coarse)');
  const mobile=()=>mobileQuery.matches;
  const PI=Math.PI,TAU=PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
  const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
  const follow=(a,b,dt,k)=>mix(a,b,1-Math.exp(-dt*k));
  const P=d=>new Path2D(d);
  // Reference: broad spherical body, tall curling silk tip, inset dark face, two small oval eyes.
  const silhouette=P('M 59 47 C 63 29 88 31 111 39 C 142 50 158 75 159 105 C 162 134 141 156 113 164 C 86 172 57 155 44 137 C 25 111 35 83 51 64 C 65 47 72 47 66 40 C 62 37 56 40 53 44 C 53 41 55 36 59 34 C 57 38 57 43 59 47 Z');
  const face=P('M 57 100 C 64 79 88 65 117 65 C 138 64 151 79 153 103 C 156 123 139 140 113 147 C 90 151 65 138 59 123 C 55 116 54 107 57 100 Z');
  const hood=P('M 53 44 C 60 28 78 28 95 33 C 125 40 146 60 154 85 C 143 68 126 62 111 65 C 82 70 59 83 49 99 C 38 117 53 135 76 144 C 49 138 34 121 36 102 C 39 82 53 66 64 55 C 79 41 68 32 53 44 Z');
  const fold=P('M 53 44 C 65 20 94 32 101 44 C 109 59 83 77 62 88 C 45 98 34 111 43 127 C 30 115 33 95 48 78 C 65 60 77 48 66 38 C 61 35 56 40 53 44 Z');
  const lower=P('M 37 108 C 42 136 72 140 97 146 C 126 154 146 144 156 124 C 148 154 125 166 101 166 C 76 165 53 151 44 136 C 38 126 35 117 37 108 Z');
  const sweep=P('M 37 114 C 46 139 70 136 94 132 C 117 128 135 116 154 92 C 159 103 158 117 151 130 C 132 148 115 153 95 152 C 68 151 47 137 37 114 Z');
  const seam=P('M 53 44 C 61 33 77 29 92 36 C 120 48 90 67 66 82 C 43 96 30 116 54 137');
  const lowerSeam=P('M 38 117 C 66 148 111 156 154 111');
  const brow=P('M -7 0 Q -1 -6 7 -1');
  const grad=(x0,y0,x1,y1,stops)=>{const a=g.createLinearGradient(x0,y0,x1,y1);for(const [p,c] of stops)a.addColorStop(p,c);return a;};
  const radial=(x,y,r,stops)=>{const a=g.createRadialGradient(x,y,0,x,y,r);for(const [p,c] of stops)a.addColorStop(p,c);return a;};
  const fill=(p,style)=>{g.fillStyle=style;g.fill(p);};
  const stroke=(p,style,w)=>{g.strokeStyle=style;g.lineWidth=w;g.stroke(p);};
  const circle=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=c;g.fill();};
  let seed=7391;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const particles=Array.from({length:360},()=>({u:rnd(),v:rnd(),a:rnd()*TAU,k:rnd(),r:.36+rnd()*.65}));
  const flightCanvas=document.createElement('canvas');flightCanvas.className='soul-flight';flightCanvas.setAttribute('aria-hidden','true');document.body.appendChild(flightCanvas);
  const fg=flightCanvas.getContext('2d');
  let width=0,height=0,dpr=1,visible=false,clock=0,prev=performance.now(),lastPaint=0,lastInput=prev,boot=prev;
  let pointer=null,near=0,gazeX=0,gazeY=0,sleep=0,delight=0,surprise=0,lookCard=-1,castStart=-99,castIndex=1,lastCast=-99,cardAge=0;
  let flashStart=-99,flight=null,cooldown=0,threat=0,flightAlpha=0,flightX=0,flightY=0,clip=0,disperse=0,lastPointerAt=0,lastPointer=null,touchUntil=0,awakeUntil=0,speedUntil=0;
  let palette='255,222,197',stepFrame=16.2,cost=0,frameCount=0,dirty=true;
  let press=null,charge=0,tapTimer=0,lastTap=-1000,suppressClickUntil=0,touchActive=false,touchId=null,tiltX=0,tiltY=0,tiltEnabled=false,tiltAttached=false,tiltAllowed=false,shiftX=0,shiftY=0,velX=0,velY=0,swipe=0,island=0,portal=0;
  let trail=[],lastTrailAt=0,fxW=0,fxH=0,fxDpr=1,fxWasDrawn=false;
  const fx=document.createElement('canvas');fx.className='soul-touch-fx';fx.setAttribute('aria-hidden','true');document.body.appendChild(fx);const fxg=fx.getContext('2d');
  const tiltButton=document.getElementById('soulTilt');
  const buzz=n=>{try{if(!reduced.matches&&typeof navigator.vibrate==='function')navigator.vibrate(n);}catch(_){}};
  function updateTiltLabel(){if(!tiltButton)return;const ar=document.documentElement.lang==='ar';tiltButton.textContent=tiltEnabled?(ar?'الميل ✓':'TILT ✓'):(ar?'الميل':'TILT');tiltButton.setAttribute('aria-pressed',String(tiltEnabled));tiltButton.setAttribute('aria-label',ar?'تفعيل حركة الشخصية مع ميل الهاتف':'Enable companion motion with phone tilt');}
  function tiltEvent(e){if(!tiltEnabled||!mobile()||reduced.matches)return;tiltX=clamp((e.gamma??0)/32,-1,1);tiltY=clamp(((e.beta??45)-45)/40,-1,1);}
  if(tiltButton){if(!window.DeviceOrientationEvent)tiltButton.hidden=true;tiltButton.addEventListener('click',async()=>{if(reduced.matches)return;if(tiltEnabled){tiltEnabled=false;tiltX=tiltY=0;updateTiltLabel();return;}
    try{const D=window.DeviceOrientationEvent;if(!D)return;if(typeof D.requestPermission==='function'&&!tiltAllowed){tiltAllowed=(await D.requestPermission())==='granted';if(!tiltAllowed)return;}
      if(!tiltAttached){window.addEventListener('deviceorientation',tiltEvent,{passive:true});tiltAttached=true;}tiltEnabled=true;updateTiltLabel();
    }catch(_){tiltEnabled=false;updateTiltLabel();}});window.addEventListener('rawnak-language',updateTiltLabel);updateTiltLabel();}
  function resizeFx(){if(!fxg)return;const w=window.innerWidth||360,h=window.innerHeight||700,d=Math.min(1.5,devicePixelRatio||1);if(w===fxW&&h===fxH&&d===fxDpr)return;fxW=w;fxH=h;fxDpr=d;fx.width=Math.round(w*d);fx.height=Math.round(h*d);fxWasDrawn=false;}
  function addTrail(x,y,now){if(!mobile()||reduced.matches||now-lastTrailAt<24)return;lastTrailAt=now;trail.push({x,y,t:now});if(trail.length>22)trail.shift();}
  function drawTouchFx(now){if(!fxg)return;trail=trail.filter(p=>now-p.t<420);const show=mobile()&&!reduced.matches&&(trail.length>0||portal>.015||flightAlpha>.03&&flight);
    if(!show){if(fxWasDrawn){fxg.clearRect(0,0,fx.width,fx.height);fxWasDrawn=false;}return;}
    resizeFx();fxg.setTransform(fxDpr,0,0,fxDpr,0,0);fxg.clearRect(0,0,fxW,fxH);fxWasDrawn=true;fxg.globalCompositeOperation='lighter';
    for(let i=0;i<trail.length;i++){const p=trail[i],a=1-(now-p.t)/420;fxg.globalAlpha=a*.48;fxg.fillStyle='#fff2dd';fxg.beginPath();fxg.arc(p.x,p.y,1.1+a*1.5,0,TAU);fxg.fill();if(i){const q=trail[i-1];if(Math.hypot(p.x-q.x,p.y-q.y)<55){fxg.beginPath();fxg.moveTo(q.x,q.y);fxg.lineTo(p.x,p.y);fxg.strokeStyle='#f9d4b8';fxg.lineWidth=.65;fxg.stroke();}}}
    if(portal>.015||flightAlpha>.03&&flight){const r=flight?{x:flightX,y:flightY}:button.getBoundingClientRect(),x=flight?r.x:r.left+r.width/2,y=flight?r.y:r.top+r.height/2;const power=Math.max(portal,flightAlpha*.5);fxg.save();fxg.translate(x,y);fxg.rotate(-.35+clock*.4);fxg.scale(1,.48);fxg.globalAlpha=power*.55;fxg.strokeStyle='#fff6e6';fxg.lineWidth=1.1;for(let i=0;i<2;i++){fxg.beginPath();fxg.arc(0,0,24+i*9+portal*8,clock+i*PI,clock+i*PI+PI*1.45);fxg.stroke();}fxg.restore();}
    fxg.globalAlpha=1;fxg.globalCompositeOperation='source-over';
  }
  const accents=['211,228,255','255,220,209','238,216,179','228,218,255','255,228,198','255,205,218','228,235,250'];
  function resize(){const r=button.getBoundingClientRect();width=r.width;height=r.height;visible=width>0&&height>0;dpr=Math.min(mobile()?1.6:2,devicePixelRatio||1);if(!visible)return;canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);dirty=true;paint();}
  function ring(t,front,energy){
    g.save();g.translate(100,106);g.rotate(-.47+Math.sin(t*.45)*.08);g.scale(1,.38);
    g.beginPath();g.arc(0,0,79,front?0:PI,front?PI:TAU);
    const line=grad(-79,0,79,0,[[0,'rgba(255,229,212,.08)'],[.22,'rgba(255,248,235,.9)'],[.51,'rgba(255,240,220,.25)'],[.78,'rgba(255,255,250,.92)'],[1,'rgba(255,229,212,.10)']]);
    g.shadowColor='rgba(255,236,220,.65)';g.shadowBlur=3+energy*3;g.lineWidth=front?1.35:1;g.strokeStyle=line;g.stroke();g.restore();
  }
  function pearl(x,y,r){circle(x,y,r,radial(x-r*.3,y-r*.4,r*1.5,[[0,'#fff'],[.3,'#fff5e9'],[.68,'#b8a7a2'],[1,'rgba(255,243,230,.22)']]));circle(x-r*.27,y-r*.30,r*.19,'#fff');}
  function drawEye(x,y,tilt,open){
    g.save();g.translate(x,y);g.rotate(tilt);g.scale(1,Math.max(.055,open));
    g.beginPath();g.ellipse(0,0,10.1,13.5,0,0,TAU);g.fillStyle=grad(0,-13,0,13,[[0,'#fffef9'],[.43,'#efe4dc'],[1,'#fffef9']]);g.shadowBlur=3;g.shadowColor='#fff2da';g.fill();g.shadowBlur=0;
    g.save();g.clip();const xx=gazeX*2.1,yy=gazeY*2.1;
    g.beginPath();g.ellipse(xx,yy-1,7.5,10.6,-.08,0,TAU);g.fillStyle=grad(0,-12,0,12,[[0,'#201518'],[.58,'#4a272d'],[.85,'#bca39a'],[1,'#fff0df']]);g.fill();
    g.beginPath();g.ellipse(xx,yy-3,4.9,6.6,0,0,TAU);g.fillStyle='#211217';g.fill();
    g.beginPath();g.ellipse(xx-2.5,yy-6.3,2.5,1.9,-.5,0,TAU);g.fillStyle='#fff';g.fill();circle(xx+3,yy+1.5,1.05,'rgba(255,255,255,.85)');g.restore();g.restore();
    if(open>.4){g.save();g.translate(x,y-19-surprise*2);g.rotate(tilt);stroke(brow,'rgba(255,248,234,.88)',1.1);g.restore();}
  }
  function orbBody(t,alpha,energy){
    g.save();g.globalAlpha=alpha;g.translate(shiftX,shiftY+Math.sin(t*1.8)*2*(1-sleep));
    g.translate(100,100);g.rotate(gazeX*.035);g.scale(1+Math.sin(t*1.7)*.009+charge*.055+swipe*.06,1-Math.sin(t*1.7)*.009-charge*.025-swipe*.04);g.translate(-100,-100);
    ring(t,false,energy);
    g.save();g.shadowColor='rgba(255,230,210,.34)';g.shadowBlur=6;
    fill(silhouette,radial(89,76,102,[[0,'rgba(255,252,245,.73)'],[.48,'rgba(238,224,216,.54)'],[.85,'rgba(255,244,235,.88)'],[1,'#fffaf2']]));g.restore();
    fill(face,radial(109,90,78,[[0,'#180d13'],[.61,'#351c23'],[.87,'#69454a'],[1,'#b3a29d']]));
    stroke(face,'rgba(255,248,236,.25)',.6);
    fill(hood,grad(43,44,139,127,[[0,'#fffdf8'],[.18,'rgba(234,224,218,.80)'],[.44,'rgba(255,255,251,.99)'],[.60,'rgba(229,216,211,.55)'],[.83,'rgba(255,245,235,.86)'],[1,'rgba(177,154,149,.7)']]));
    fill(fold,grad(44,58,98,70,[[0,'rgba(255,250,241,.86)'],[.40,'rgba(172,152,153,.37)'],[.76,'#fffdf7'],[1,'rgba(255,247,240,.24)']]));
    stroke(seam,'rgba(255,255,250,.90)',.85);
    fill(lower,grad(62,116,124,166,[[0,'rgba(196,179,177,.41)'],[.43,'rgba(254,246,239,.82)'],[.76,'rgba(181,154,153,.58)'],[1,'#fffaf3']]));
    fill(sweep,grad(46,146,155,100,[[0,'rgba(255,253,246,.40)'],[.39,'#fffaf2'],[.62,'rgba(242,225,218,.70)'],[1,'rgba(255,255,250,.90)']]));
    stroke(lowerSeam,'rgba(255,253,248,.82)',.7);
    stroke(silhouette,'rgba(255,252,245,.72)',.7);
    const b=t%5.7,blink=1-.94*Math.max(smooth(1-Math.abs(b-4.7)/.145),smooth(1-Math.abs(b-5.03)/.12)*.75);
    const open=mix(blink*(1+.15*surprise-.09*delight),.035,sleep);
    drawEye(88,105,-.19,open);drawEye(125,97,-.19,open);
    ring(t,true,energy);
    for(let i=0;i<3;i++){const a=t*(.40+i*.09)+i*TAU/3;const x=100+80*Math.cos(a),y=104+36*Math.sin(a)-20*Math.cos(a);pearl(x,y,2.6+i*.7);}
    g.restore();
  }
  // Seven themed particle silhouettes: sport, celebration, books, memories, gift, craft, invitation.
  function shape(i,p){const t=p.u*TAU,v=p.v,side=v<.5?-1:1;
    if(i===0){const a=Math.cos(t),b=Math.sin(t),r=.82+.12*v;return [a*r,b*r];}
    if(i===1){const r=.35+.58*Math.pow(Math.abs(Math.sin(t*2.5)),.72);return [r*Math.cos(t),r*Math.sin(t)];}
    if(i===2){const u=p.u*2%1;return [side*(.06+.82*u),-.47+(.94*p.k)+.18*Math.sin(u*PI)];}
    if(i===3){return [Math.pow(Math.sin(t),3),(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))/16];}
    if(i===4){if(v<.72){const q=p.u*4,j=Math.floor(q),a=q-j;return [[-.7+1.4*a,.7,.7-1.4*a,-.7][j],[-.46,-.46+.93*a,.47,.47-.93*a][j]];}return [side*.35*(1-Math.cos(t)),.48+.22*Math.sin(t)+.20*(1-Math.cos(t))];}
    if(i===5){return [side*(.14+.7*Math.abs(Math.cos(t))),.78*Math.sin(t)*(t<PI?1:.75)];}
    const q=p.u*4,j=Math.floor(q),a=q-j;if(v<.72)return [[-.8+1.6*a,.8,.8-1.6*a,-.8][j],[-.48,-.48+.96*a,.48,.48-.96*a][j]];return [-.8+1.6*p.u,.43-.72*(1-Math.abs(p.u*2-1))];
  }
  function particleTrick(t,amount,kind){
    if(amount<=.001&&disperse<.005)return;
    const gather=smooth(amount/.25),release=smooth((amount-.70)/.30),hold=gather*(1-release);
    const power=Math.max(Math.sin(PI*gather)*(1-release),hold*.85),count=mobile()?(cost>5.5?72:124):width<100?100:particles.length;
    g.save();g.globalCompositeOperation='lighter';
    for(let i=0;i<count;i++){const p=particles[i],a=p.a+t*(1.2+p.k*.7),q=shape(kind,p),orbitX=100+Math.cos(a)*(58+13*p.v),orbitY=103+Math.sin(a)*(28+10*p.k);
      let x=mix(orbitX,100+q[0]*28,hold),y=mix(orbitY,23-q[1]*19,hold);
      if(disperse>.005){x=mix(x,100+Math.cos(a)*(52+p.v*48),disperse);y=mix(y,100+Math.sin(a)*(46+p.k*45),disperse);}
      g.globalAlpha=clamp((.17+.63*p.k)*(Math.max(power,disperse))*(1-sleep),0,1);
      circle(x,y,p.r*(1+near*.4),'rgba('+palette+',.94)');
    }
    g.restore();
  }
  function render(now){
    const rect=button.getBoundingClientRect(),cx=rect.left+rect.width/2,cy=rect.top+rect.height/2;
    const info=pointer?window.rawnakRibbonSense?.(pointer.x,pointer.y):null;
    const dx=pointer?pointer.x-cx:0,dy=pointer?pointer.y-cy:0;
    const n=pointer?1-smooth(Math.hypot(Math.max(0,Math.abs(dx)-rect.width/2),Math.max(0,Math.abs(dy)-rect.height/2))/100):0;
    return {cx,cy,dx,dy,n,card:info?.card??-1,drag:info?.drag??0};
  }
  function escape(now,r){
    if(flight||now<cooldown||width<(mobile()?44:105)||!pointer||reduced.matches||press)return;
    const candidates=(window.rawnakSoulShelters?.()||[]).filter(c=>c.width>(mobile()?70:100)&&c.bottom<r.cy-24&&c.bottom>50&&c.bottom<(window.innerHeight||800)-35);
    candidates.sort((a,b)=>Math.hypot(b.left+b.width/2-pointer.x,b.bottom-pointer.y)-Math.hypot(a.left+a.width/2-pointer.x,a.bottom-pointer.y));
    if(!candidates.length)return;const c=candidates[0];
    const edge=mobile()?(pointer.x<(c.left+c.width/2)?1:-1):0;flight={j:c.j,age:0,hold:0,returning:false,sx:r.cx,sy:r.cy,tx:edge?c.left+(edge>0?c.width:0):c.left+c.width/2,ty:edge?clamp(c.top+c.height*.65,65,(window.innerHeight||800)-95):c.bottom,edge};
    flightX=r.cx;flightY=r.cy;flightAlpha=0;clip=0;cooldown=now+(mobile()?3800:6500);threat=0;portal=1;
  }
  function moveFlight(dt,r,now){
    if(!flight){flightAlpha=0;return;}
    const F=flight,c=(window.rawnakSoulShelters?.()||[]).find(c=>c.j===F.j);
    if(c){const margin=mobile()?38:55;F.tx=clamp(F.edge?c.left+(F.edge>0?c.width:0):c.left+c.width*.5,margin,(window.innerWidth||1280)-margin);F.ty=F.edge?clamp(c.top+c.height*.65,65,(window.innerHeight||800)-95):c.bottom;}
    const startReturn=()=>{F.returning=true;F.age=0;F.rx=flightX;F.ry=flightY;};
    if(!c&&!F.returning)startReturn();
    F.age+=dt;
    if(!F.returning){
      const u=smooth(F.age/.65);flightX=mix(F.sx,F.tx,u)+Math.sin(PI*u)*(mobile()?14:35)*Math.sign(F.tx-F.sx||1)+(F.edge||0)*7*u;
      flightY=mix(F.sy,F.ty-(F.edge?0:16),u)-Math.sin(PI*u)*(mobile()?23:35);clip=smooth((u-.65)/.35)*.63;flightAlpha=smooth(F.age/.14);
      if(F.age>.65){F.hold+=dt;const beingChased=pointer&&Math.hypot(pointer.x-flightX,pointer.y-flightY)<115;
        if((F.hold>1.5&&!beingChased)||F.hold>3.5)startReturn();}
    }else{const u=smooth(F.age/.72);flightX=mix(F.rx,r.cx,u);flightY=mix(F.ry,r.cy,u)-Math.sin(PI*u)*38;clip=.63*(1-smooth(u/.35));flightAlpha=1-smooth((u-.84)/.16);
      if(F.age>=.72){flight=null;flightAlpha=0;awakeUntil=now+1200;}}
  }
  function drawFlight(){
    if(!fg||flightAlpha<.005){flightCanvas.style.opacity='0';canvas.style.opacity='1';return;}
    const w=mobile()?Math.min(92,Math.max(width,72)):Math.min(width,146),h=w*height/width;
    if(flightCanvas.width!==canvas.width||flightCanvas.height!==canvas.height){flightCanvas.width=canvas.width;flightCanvas.height=canvas.height;}
    fg.clearRect(0,0,flightCanvas.width,flightCanvas.height);fg.drawImage(canvas,0,0);
    flightCanvas.style.width=w+'px';flightCanvas.style.height=h+'px';flightCanvas.style.opacity=String(flightAlpha);
    flightCanvas.style.transform='translate3d('+Math.round(flightX-w/2)+'px,'+Math.round(flightY-h/2)+'px,0)';
    // Clip at the moving image bottom edge, rather than hiding a static rectangular overlay.
    const top=flightY-h/2,cut=flight&&!flight.returning&&clip>.55?clamp((flight.ty-top)/h,0,1):clip;
    const edge=flight?.edge||0;flightCanvas.style.clipPath=edge?'inset(0 '+(edge<0?Math.round(clip*85):0)+'% 0 '+(edge>0?Math.round(clip*85):0)+'%)':'inset('+Math.round(cut*100)+'% 0 0 0)';canvas.style.opacity=String(1-flightAlpha);
  }
  function paint(){
    if(!visible)return;
    g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,width,height);
    const size=Math.min(width,height),offsetX=(width-size)/2,offsetY=(height-size)/2;
    g.save();g.translate(offsetX,offsetY);g.scale(size/200,size/200);
    const age=clock-castStart,amount=age>=0&&age<2.65?age/2.65:0;
    const burstAge=clock-flashStart,flash=burstAge>=0&&burstAge<1.2?Math.sin(PI*burstAge/1.2):0;
    const energy=Math.max(near*.5,flash,charge,amount>0?Math.sin(PI*amount):0);
    g.save();g.globalAlpha=(1-sleep*.5)*(.7+energy*.3);g.fillStyle=radial(100,111,91,[[0,'rgba(255,225,200,.065)'],[.62,'rgba(255,225,200,.022)'],[1,'rgba(255,225,200,0)']]);g.fillRect(0,0,200,200);g.restore();
    if(mobile()&&island>.015){g.save();g.globalAlpha=island*.6;g.beginPath();g.ellipse(100,109,83,57,0,0,TAU);g.fillStyle='rgba(35,17,23,.72)';g.fill();g.strokeStyle='rgba(255,241,222,.25)';g.lineWidth=.9;g.stroke();g.restore();}
    g.save();g.translate(100,100);g.scale((1-disperse*.13)*(1-island*.14),(1-disperse*.13)*(1-island*.14));g.translate(-100,-100);orbBody(clock,(1-disperse*.87)*(1-sleep*.19),energy);g.restore();
    particleTrick(clock,amount,castIndex);
    if(charge>.015){g.save();g.globalAlpha=.30+.6*charge;g.strokeStyle='#fff4db';g.lineWidth=1.5;g.beginPath();g.arc(100,102,84,-PI/2,-PI/2+TAU*charge);g.stroke();g.restore();}
    if(flash>.01){g.save();g.globalAlpha=flash*.50;g.beginPath();g.arc(100,104,32+burstAge*54,0,TAU);g.strokeStyle='#fff6e7';g.lineWidth=.65;g.stroke();g.restore();}
    if(!reduced.matches){g.save();g.globalCompositeOperation='lighter';for(let i=0;i<18;i++){const p=particles[i],a=p.a+clock*.6,x=100+(76+p.v*9)*Math.cos(a),y=104+38*Math.sin(a)-25*Math.cos(a);g.globalAlpha=(.11+.4*p.k)*(1-sleep);circle(x,y,p.r*.72,'#fff3e1');}g.restore();}
    g.restore();drawFlight();button.classList.add('ready');dirty=false;
  }
  function trigger(kind){castIndex=kind;castStart=clock;lastCast=clock;dirty=true;}
  function tick(now){
    requestAnimationFrame(tick);const dt=clamp((now-prev)/1000,0,.05);prev=now;if(!visible||document.hidden)return;
    if(touchUntil&&now>touchUntil&&!touchActive){touchUntil=0;pointer=null;}
    const r=render(now),running=!reduced.matches&&(window.rawnak?.autoplay??true);
    if(!mobile()||reduced.matches){press=null;charge=0;island=0;trail=[];portal=0;}
    if(mobile()&&running){charge=follow(charge,press&&!press.cancel?clamp((now-press.t-180)/850,0,1):0,dt,press&&!press.cancel?12:8);if(press&&!press.cancel&&now-press.t>=420&&!press.long){press.long=true;buzz(12);}
      const targetX=tiltEnabled?tiltX*11:0,targetY=tiltEnabled?tiltY*9:0;velX+=(targetX-shiftX)*dt*36;velY+=(targetY-shiftY)*dt*36;velX*=Math.exp(-dt*8);velY*=Math.exp(-dt*8);shiftX=clamp(shiftX+velX*dt,-15,15);shiftY=clamp(shiftY+velY*dt,-12,12);
      swipe=follow(swipe,Math.min(1,Math.abs(r.drag)/3),dt,7);island=follow(island,r.card>=0||Math.abs(r.drag)>.35?1:0,dt,6);portal=follow(portal,0,dt,3.6);
    }else{shiftX=shiftY=velX=velY=0;charge=0;}
    if(running){
      const resting=now-lastInput>26000&&r.card<0&&r.n<.05;
      sleep=follow(sleep,resting?1:0,dt,resting?1.6:5);
      clock+=dt*(1-sleep*.94);near=follow(near,r.n,dt,6);gazeX=follow(gazeX,clamp(r.dx/170,-1,1),dt,8);gazeY=follow(gazeY,clamp(r.dy/170,-1,1),dt,8);
      surprise=follow(surprise,now<speedUntil?1:0,dt,8);delight=follow(delight,now<awakeUntil||now-boot<2000?1:0,dt,5);
      cardAge=r.card===lookCard?cardAge+dt:0;lookCard=r.card;
      if(r.card>=0&&cardAge>.25&&clock-lastCast>3.0){trigger(r.card);palette=accents[r.card%7];}
      else if(r.card<0&&clock-lastCast>8&&sleep<.1&&!flight){const active=window.rawnak?.active??0;trigger(active);palette=accents[active%7];}
      threat=r.n>.78&&!press?threat+dt:0;if((mobile()&&touchActive&&!press&&threat>.12)||(threat>.72||threat>.19&&now<speedUntil))escape(now,r);
      moveFlight(dt,r,now);
      const teleport=flight?(flight.returning?Math.sin(PI*clamp(flight.age/.72,0,1))*.66:Math.sin(PI*clamp(flight.age/.65,0,1))*.80):0;
      const flashAge=clock-flashStart,burst=flashAge>=0&&flashAge<1.2?Math.sin(PI*flashAge/1.2)*.70:0;
      disperse=follow(disperse,Math.max(teleport,burst),dt,12);dirty=true;
    }else if(reduced.matches){clock=0;near=0;gazeX=0;gazeY=0;sleep=0;disperse=0;flight=null;flightAlpha=0;if(dirty)paint();}
    else if(flight){flight=null;flightAlpha=0;disperse=0;dirty=true;}
    if(dirty&&now-lastPaint>=stepFrame){lastPaint=now;const start=performance.now();paint();drawTouchFx(now);cost=cost*.92+(performance.now()-start)*.08;if(++frameCount%60===0)stepFrame=cost>5.5||sleep>.9?32:cost<3.5?16.2:stepFrame;}else if(!running&&fxWasDrawn){trail=[];portal=0;drawTouchFx(now);}
  }
  function input(){const now=performance.now();if(now-lastInput>26000||sleep>.2)awakeUntil=now+2000;lastInput=now;dirty=true;return now;}
  window.addEventListener('pointermove',e=>{const now=input();if(e.pointerType==='touch'&&touchActive){if(press&&press.id===e.pointerId&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>13){press.cancel=true;charge=0;}const r=button.getBoundingClientRect();if(Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)<160||flight)addTrail(e.clientX,e.clientY,now);}if(lastPointer&&lastPointerAt&&now-lastPointerAt<160&&Math.hypot(e.clientX-lastPointer.x,e.clientY-lastPointer.y)/Math.max(12,now-lastPointerAt)>2.5)speedUntil=now+800;pointer={x:e.clientX,y:e.clientY};lastPointer=pointer;lastPointerAt=now;if(e.pointerType==='touch')touchUntil=now+1300;},{passive:true});
  window.addEventListener('pointerdown',e=>{input();if(e.pointerType==='touch'){touchActive=true;touchId=e.pointerId;pointer={x:e.clientX,y:e.clientY};touchUntil=performance.now()+1300;}},{passive:true});
  function endTouch(e){if(e.pointerId===touchId){touchActive=false;touchId=null;touchUntil=performance.now()+550;}}window.addEventListener('pointerup',endTouch,{passive:true});window.addEventListener('pointercancel',endTouch,{passive:true});
  window.addEventListener('keydown',input);window.addEventListener('wheel',input,{passive:true});
  document.addEventListener('pointerout',e=>{if(!e.relatedTarget)pointer=null;});window.addEventListener('blur',()=>{pointer=null;touchActive=false;touchId=null;press=null;clearTimeout(tapTimer);lastTap=-1000;dirty=true;});
  button.addEventListener('pointerdown',e=>{if(reduced.matches)return;
    if(mobile()&&e.pointerType==='touch'){if(!e.isPrimary)return;clearTimeout(tapTimer);press={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),long:false,cancel:false};flight=null;flightAlpha=0;dirty=true;try{button.setPointerCapture(e.pointerId);}catch(_){};return;}
    flashStart=clock;trigger(window.rawnak?.active??4);flight=null;flightAlpha=0;dirty=true;
  },{passive:true});
  function finishPress(e,cancelled){if(!press||press.id!==e.pointerId)return;const p=press;press=null;const now=performance.now();suppressClickUntil=now+700;
    if(cancelled||p.cancel)return;
    if(p.long||now-p.t>=420){clearTimeout(tapTimer);lastTap=-1000;flashStart=clock;trigger(window.rawnak?.active??4);portal=1;buzz(18);dirty=true;return;}
    if(now-lastTap<330){clearTimeout(tapTimer);lastTap=-1000;castIndex=(castIndex+1)%7;trigger(castIndex);flashStart=clock;portal=1;buzz(9);dirty=true;}
    else{lastTap=now;tapTimer=setTimeout(()=>{lastTap=-1000;button.click();},330);}
  }
  button.addEventListener('pointerup',e=>finishPress(e,false),{passive:true});button.addEventListener('pointercancel',e=>finishPress(e,true),{passive:true});
  button.addEventListener('contextmenu',e=>{if(mobile())e.preventDefault();});
  // Preserve the existing About button for keyboard and pointer users, with a short light burst on click.
  button.addEventListener('click',e=>{if(reduced.matches||e.detail===0)return;if(mobile()&&performance.now()<suppressClickUntil){e.preventDefault();e.stopImmediatePropagation();return;}e.preventDefault();e.stopImmediatePropagation();if(button.dataset.burstPending)return;button.dataset.burstPending='1';flashStart=clock;dirty=true;setTimeout(()=>{delete button.dataset.burstPending;button.click();},360);},true);
  reduced.addEventListener?.('change',()=>{dirty=true;resize();});mobileQuery.addEventListener?.('change',()=>{flight=null;flightAlpha=0;press=null;trail=[];dirty=true;resize();});
  new ResizeObserver(resize).observe(button);resize();requestAnimationFrame(tick);
})();
