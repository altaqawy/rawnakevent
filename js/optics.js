function createLens(source){
 const out=document.createElement('canvas');out.id='lens-output';out.setAttribute('aria-hidden','true');out.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
 const gl=out.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false});if(!gl)return null;
 const compile=(type,code)=>{let s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};
 const prog=gl.createProgram();gl.attachShader(prog,compile(gl.VERTEX_SHADER,`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.0-1.0,0.,1.);}`));gl.attachShader(prog,compile(gl.FRAGMENT_SHADER,"#version 300 es\nprecision highp float;\nuniform sampler2D tScene;\nuniform vec2 uResolution;\nuniform float uDpr;\nuniform vec2 uCenter;\nuniform vec2 uHalf;\nuniform float uAngle;\nuniform float uExponent;\nuniform float uInner;\nuniform float uOuter;\nuniform float uFlow;\nuniform float uCurl;\nuniform float uDispersion;\nuniform float uStrength;\nuniform float uSceneAlpha;\nuniform bool uVertical;\nout vec4 fragColor;\nvec2 physical(vec2 uv){return uVertical ? vec2(uv.y,1.0-uv.x) : uv;}\n\nvoid main() {\n  vec2 raw = gl_FragCoord.xy / uDpr;\n  vec2 frag = uVertical ? vec2(uResolution.x-raw.y,raw.x) : raw;\n  vec2 uv = frag / uResolution;\n  vec2 rel = frag - vec2(uCenter.x, uResolution.y - uCenter.y);\n  float ca = cos(uAngle);\n  float sa = sin(uAngle);\n  vec2 local = vec2(ca * rel.x + sa * rel.y, -sa * rel.x + ca * rel.y);\n  vec2 k = max(abs(local) / uHalf, vec2(1e-5));\n  float nd = pow(pow(k.x, uExponent) + pow(k.y, uExponent), 1.0 / uExponent);\n  vec2 grad = pow(k, vec2(uExponent - 1.0)) * sign(local) / uHalf * pow(nd, 1.0 - uExponent);\n  float glen = max(length(grad), 1e-6);\n  float edge = (nd - 1.0) / glen;\n  vec2 outward = grad / glen;\n  vec2 normal = vec2(ca * outward.x - sa * outward.y, sa * outward.x + ca * outward.y);\n  vec2 along = vec2(-normal.y, normal.x);\n\n  float t = clamp((edge + uInner) / (uInner + uOuter), 0.0, 1.0);\n  float ramp = t * t * t * (t * (t * 6.0 - 15.0) + 10.0);\n  float slope = 16.0 * t * t * (1.0 - t) * (1.0 - t);\n  float reachX = rel.x / (uResolution.x * 0.5);\n  float side = smoothstep(0.02, 0.3, abs(reachX)) * (uCurl == 0.0 ? sign(reachX) : uCurl);\n  float lift = ramp * side * uFlow * uStrength;\n  vec2 swirl = along * along.y * side * slope * uFlow * uStrength * 0.35;\n  vec2 drift = vec2(0.0, -lift) - swirl;\n  vec2 shifted = uv + drift / uResolution;\n  // Desktop: a viewport-locked S-shaped optical surface, flat through the centre.\n  float edgeBend = smoothstep(0.56, 1.0, abs(reachX));\n  if (!uVertical) {\n    float direction = sign(reachX);\n    float lensScale = 1.0 + 0.38 * edgeBend;\n    shifted = vec2(uv.x - direction * 0.036 * edgeBend,\n                   0.5 + (uv.y - 0.5 - direction * 0.18 * edgeBend) / lensScale);\n  }\n  float mobileEdge = smoothstep(0.54, 1.0, abs(reachX));\n  if (uVertical) {\n    float depth = mobileEdge * uStrength;\n    float scale = 1.0 + depth * (reachX < 0.0 ? -0.20 : 0.20);\n    float displacement = sign(reachX) * depth * 0.19;\n    shifted = vec2(uv.x, 0.5 + (uv.y - 0.5 + displacement) / scale);\n  }\n\n  vec2 texels = uResolution * uDpr;\n  vec4 color = texture(tScene, physical(shifted));\n  float longFade = smoothstep(0.46, 0.99, abs(reachX));\n  // A fixed spatial mask, independent of card index and frame timing.\n  vec2 spread = vec2(sign(reachX) * 0.0014, sign(reachX) * 0.026) * longFade * uStrength;\n  if (uVertical) spread = vec2(0.0, sign(reachX) * mobileEdge * uStrength * 0.20 * uDispersion);\n  float spreadPx = length(spread * texels);\n  if (color.a > 0.002 && spreadPx > 0.10) {\n    vec3 base = color.rgb / color.a;\n    vec3 sumColor = vec3(0.0);\n    vec3 sumWeight = vec3(0.0);\n    for (int i = 0; i < 8; i++) {\n      float s = (float(i) + 0.5) / float(8);\n      vec4 c = texture(tScene, physical(shifted + spread * (s - 0.5)));\n      vec3 w = max(1.0 - abs(vec3(s) - vec3(0.15, 0.5, 0.85)) * 2.6, 0.0) * c.a;\n      sumColor += c.rgb * (w / max(c.a, 0.002));\n      sumWeight += w;\n    }\n    vec3 split = mix(base, sumColor / max(sumWeight, vec3(1e-4)), clamp(sumWeight * 4.0, 0.0, 1.0));\n    split = mix(split, base, uVertical ? 0.08 : 0.28);\n    color.rgb = mix(color.rgb, clamp(split, 0.0, 1.0) * color.a, smoothstep(0.10, 3.20, spreadPx));\n  }\n\n  fragColor = color * uSceneAlpha;\n}\n"));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);
 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
 source.after(out);source.style.opacity='0';out.addEventListener('webglcontextlost',e=>{e.preventDefault();source.style.opacity='1';out.remove();lensFx=null;lastDraw=NaN;},{once:true});const locations=new Map(),loc=n=>{if(!locations.has(n))locations.set(n,gl.getUniformLocation(prog,n));return locations.get(n)}, f=(n,v)=>gl.uniform1f(loc(n),v), v2=(n,x,y)=>gl.uniform2f(loc(n),x,y);let textureWidth=0,textureHeight=0,geometryKey='';
 const api={render(vertical,w,h,dpr,gpuScene=false){if(out.width!==source.width||out.height!==source.height){out.width=source.width;out.height=source.height;}gl.viewport(0,0,out.width,out.height);gl.useProgram(prog);gl.bindTexture(gl.TEXTURE_2D,tex);if(textureWidth!==source.width||textureHeight!==source.height){textureWidth=source.width;textureHeight=source.height;gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,textureWidth,textureHeight,0,gl.RGBA,gl.UNSIGNED_BYTE,null);}if(!gpuScene)gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,source);const key=[vertical,w,h,dpr].join(':');if(key!==geometryKey){geometryKey=key;const W=vertical?h:w,H=vertical?w:h;const hw=1.11*W/2,hh=1.18*W/2,inner=.38*(hw+hh)*.5;v2('uResolution',W,H);f('uDpr',dpr);v2('uCenter',W/2,H/2);v2('uHalf',hw,hh);f('uAngle',62*Math.PI/180);f('uExponent',2);f('uInner',inner);f('uOuter',inner*1.6);f('uFlow',(vertical?.49:.34)*(hw+hh)*.45);f('uCurl',0);f('uDispersion',.57*.17*(vertical?1:2.10));f('uStrength',1);f('uSceneAlpha',1);gl.uniform1i(loc('uVertical'),vertical?1:0);}gl.drawArrays(gl.TRIANGLES,0,3);}};
 // The desktop ribbon is composed of cached image textures and small cached label textures.
 // No full-size Canvas2D upload is necessary while cards are moving.
 try{
 const cardProgram=gl.createProgram();
 gl.attachShader(cardProgram,compile(gl.VERTEX_SHADER,`#version 300 es
 precision highp float;
 uniform vec4 uRect;
 uniform vec2 uSize;
 uniform vec4 uCrop;
 out vec2 vUV;
 void main(){
   vec2 q=vec2(float(gl_VertexID&1),float((gl_VertexID>>1)&1));
   vec2 p=(uRect.xy+q*uRect.zw)/uSize;
   gl_Position=vec4(p.x*2.0-1.0,1.0-p.y*2.0,0.0,1.0);
   vUV=vec2(mix(uCrop.x,uCrop.z,q.x),mix(uCrop.w,uCrop.y,q.y));
 }`));
 gl.attachShader(cardProgram,compile(gl.FRAGMENT_SHADER,`#version 300 es
 precision mediump float;
 uniform sampler2D uImage;
 in vec2 vUV;
 out vec4 frag;
 void main(){frag=texture(uImage,vUV);}`));
 gl.linkProgram(cardProgram);if(!gl.getProgramParameter(cardProgram,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(cardProgram));
 const rectLoc=gl.getUniformLocation(cardProgram,'uRect'),sizeLoc=gl.getUniformLocation(cardProgram,'uSize'),cropLoc=gl.getUniformLocation(cardProgram,'uCrop'),imageLoc=gl.getUniformLocation(cardProgram,'uImage');
 const fbo=gl.createFramebuffer(),cardsCache=new WeakMap(),labelCache=new Map();let labelKey='';
 const placeholder=document.createElement('canvas');placeholder.width=placeholder.height=1;const pc=placeholder.getContext('2d');pc.fillStyle='#643040';pc.fillRect(0,0,1,1);
 function upload(im,version){
   let t=cardsCache.get(im);if(!t){t={id:gl.createTexture(),version:null};cardsCache.set(im,t);}
   gl.bindTexture(gl.TEXTURE_2D,t.id);
   if(t.version!==version){gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
     const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height;if(t.width===iw&&t.height===ih){gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,im);}else{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);t.width=iw;t.height=ih;}t.version=version;}
   return t.id;
 }
 function quad(im,version,x,y,ww,hh,crop){
   upload(im,version);gl.uniform4f(rectLoc,x,y,ww,hh);gl.uniform4f(cropLoc,...crop);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 }
 function cardLabel(item,language,sz,W,dpr){
   const key=[language,sz,W,dpr,document.fonts?.status,window.rawnakFontEpoch||0].join(':');
   if(labelKey!==key){for(const entry of labelCache.values()){const t=cardsCache.get(entry.canvas);if(t)gl.deleteTexture(t.id);}labelCache.clear();labelKey=key;}
   if(labelCache.has(item.i))return labelCache.get(item.i);
   const fontSize=Math.max(9,Math.min(13,W/125)),height=Math.ceil(fontSize*2+4),labelCanvas=document.createElement('canvas');
   labelCanvas.width=Math.max(1,Math.round(sz*dpr));labelCanvas.height=Math.max(1,Math.round(height*dpr));const lc=labelCanvas.getContext('2d');
   lc.scale(labelCanvas.width/sz,labelCanvas.height/height);
   lc.font='500 '+fontSize+'px '+(language==='ar'?'IBM Plex Sans Arabic, Tahoma, Arial':'Inter, Arial');lc.direction=language==='ar'?'rtl':'ltr';lc.fillStyle='#f4e3d5';lc.textAlign=language==='ar'?'right':'left';lc.fillText(item.title,language==='ar'?sz-3:3,height-4,sz*.78);
   lc.font='500 '+fontSize+'px Inter, Arial';lc.direction='ltr';lc.fillStyle='#bca49a';lc.textAlign=language==='ar'?'left':'right';lc.fillText(String(item.i+1).padStart(2,'0'),language==='ar'?3:sz-3,height-4);
   const entry={canvas:labelCanvas,height};labelCache.set(item.i,entry);return entry;
 }
 api.renderCards=function(cards,w,h,dpr,sz,language){
   if(gl.isContextLost())throw Error('WebGL context lost');
   if(out.width!==source.width||out.height!==source.height){out.width=source.width;out.height=source.height;}
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
   if(textureWidth!==source.width||textureHeight!==source.height){textureWidth=source.width;textureHeight=source.height;gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,textureWidth,textureHeight,0,gl.RGBA,gl.UNSIGNED_BYTE,null);}
   gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
   if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){gl.bindFramebuffer(gl.FRAMEBUFFER,null);throw Error('Ribbon framebuffer unavailable');}
   gl.viewport(0,0,out.width,out.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
   gl.useProgram(cardProgram);gl.uniform2f(sizeLoc,w,h);gl.uniform1i(imageLoc,0);
   try{for(const item of cards){
     const im=item.image||placeholder,iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height,side=Math.min(iw,ih);
     const crop=[(iw-side)/(2*iw),(ih-side)/(2*ih),(iw+side)/(2*iw),(ih+side)/(2*ih)];
     const reveal=item.reveal??1;const ht=Math.max(1/dpr,sz*reveal);quad(im,item.version,item.left,h/2-ht/2,sz,ht,crop);
     const l=cardLabel(item,language,sz,w,dpr);quad(l.canvas,0,item.left,h/2-sz/2-12-(l.height-2),sz,l.height,[0,0,1,1]);
   }}finally{gl.disable(gl.BLEND);gl.bindFramebuffer(gl.FRAMEBUFFER,null);}
   api.render(false,w,h,dpr,true);
 };
 }catch(e){console.warn('Direct GPU ribbon unavailable; using existing renderer',e);}
 return api;
}

