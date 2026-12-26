'use strict';
const $=id=>document.getElementById(id),scene=await fetch('scene.json?v=59').then(r=>{if(!r.ok)throw Error('scene.json '+r.status);return r.json()}).catch(e=>{$('loading').textContent='画卷载入失败 · '+e.message;throw e}),{layers,places}=scene,c=$('view'),g=c.getContext('2d',{alpha:false}),map=$('map'),mini=$('window');
let W=scene.width,H=scene.height,room=null,origin=null,detail=-1;
const glyph={layers:'M2 8 12 3 22 8 12 13Z M2 12 12 17 22 12 M2 16 12 21 22 16',full:'M9 4H4V9 M15 4H20V9 M4 15V20H9 M15 20H20V15',plus:'M4 12H20 M12 4V20',minus:'M4 12H20',close:'M6 6 18 18M6 18 18 6',fit:'M3 7H21V17H3Z M8 7V17M16 7V17',back:'M15 5 8 12 15 19',next:'M9 5 16 12 9 19',play:'M6 4 19 12 6 20Z',pause:'M8 5V19M16 5V19',waves:'M2 8Q4.5 5 7 8T12 8 17 8 22 8 M2 15Q4.5 12 7 15T12 15 17 15 22 15',still:'M3 4H21V20H3ZM3 16 9 10 14 15 17 12 21 16'};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+glyph[k]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(a=>a.insertAdjacentHTML('afterbegin',icon(a.dataset.icon)));
const stops=[['老街巷',930,590,1.04],['我和婆婆',2445,782,1.52],['三只耳',3390,590,1.08],['公交站',4495,573,1],['看棋',4830,863,1.98],['安顺廊桥',5840,588,1.02],['锦江',7040,623,1.14],['望江楼',7860,544,1]];
const groups={sky:['远山与天际线',4400],city:['街巷与廊桥',5840],roofs:['近处屋檐',820],family:['我和婆婆',2495],dogs:['四只小狗',1770],birds:['麻雀',1170],traffic:['公交与电动车',4440],grandpa:['看棋 · Grandpa',4760],fishing:['钓鱼人',5000],boat:['乌篷船与倒影',7110],garden:['望江楼与竹林',7870],tea:['茶座与麻将',8090]};
const hidden=new Set(),clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(x,y,s)=>x+s*(y-x),ease=t=>t*t*(3-2*t);
let w,h,dpr,unit,cam={x:1840,y:722,z:1.3},ready=false,flat=false,flight=null,tour=null,select=-2,clock=0,prevTime=0,dirty=true;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let firstTour=true,motion=!reduced,depth=.75,ax=0,ay=0,tx=0,ty=0,tilt=0,busTime=0,arrival=false;
function bound(p){
 let z=clamp(p.z,1,limit()),dx=w/2/unit/z,dy=h/2/unit/z;
 return {x:dx>=W/2?W/2:clamp(p.x,dx,W-dx),y:dy>=H/2?H/2:clamp(p.y,dy,H-dy),z}
}
function resize(){
 w=c.clientWidth;h=c.clientHeight;dpr=Math.min(2,devicePixelRatio,4096/w,2400/h);c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);unit=room?Math.min(w/W,h/H):Math.max(w/W,h/H);cam=bound(cam);dirty=true
}
function badge(){
 $('motion').innerHTML=icon(motion?'waves':'still')+'<span class="hide">'+(motion?'微动':'静观')+'</span>';
 $('motion').setAttribute('aria-label',motion?'Motion on. Switch to still':'Still view. Enable motion');$('motion').setAttribute('aria-pressed',String(motion))
 $('tour').innerHTML=icon(tour?'pause':'play')+(tour?'暂停':'漫游');$('tour').title=tour?'Pause tour':'Play tour'
}
function scale(){return flat?Math.min(w/W,h/H):unit*cam.z}
function stop(){flight=null;if(tour){tour=null;badge()}dirty=true}
function jump(x,y,z,instant=false){
 stop();let from={...cam};if(flat){flat=false;from=bound({x,y,z:1})}
 let to=bound({x,y,z});if(instant||reduced){cam=to;return}
 flight={from,to,t:0,d:clamp(.45+Math.abs(to.x-from.x)/3400,.55,1.85)}
}
function locationAt(n,instant=false){
 if(room){focusRoom(n);return}
 let [name,x,y,z]=stops[(n+stops.length)%stops.length];jump(x,y,z,instant)
}
function overview(){if(room){detail=-1;jump(W/2,H/2,1,true);return}stop();flat=!flat}
function zoom(f,X=w/2,Y=h/2){
 if(flat){jump(W/2+(X-w/2)/scale(),H/2+(Y-h/2)/scale(),1,true);return}
 let b=scale(),z=clamp(cam.z*f,1,limit()),q=1/b-1/(unit*z)
 jump(cam.x+(X-w/2)*q,cam.y+(Y-h/2)*q,z,true)
}
function toggleTour(){
 if(tour){stop();return}
 if(flat||cam.x>W-w/(2*unit)-12||firstTour){cam=bound({x:0,y:544,z:1});flat=false}
 stop();if(cam.x<3200)busTime=0;firstTour=false;tour=true;badge()
}
function hud(s){
 updatePins(s);if(room){roomHud(s);return}
 let i=flat?-1:cam.x>1475&&cam.x<2140?8:stops.reduce((j,v,k)=>Math.abs(v[1]-cam.x)<Math.abs(stops[j][1]-cam.x)?k:j,0)
 if(i!==select){
 select=i;$('number').textContent=i<0?'':i===8?'01 · 02':'0'+(i+1);$('place').textContent=i<0?'成都全卷':i===8?'院门':stops[i][0];
 Array.from($('labels').children).forEach((a,n)=>a.classList.toggle('active',n===i));$('all').textContent=flat?'返回':'全卷'}
 let range=flat?1:w/(s*W),left=flat?0:cam.x/W-range/2
 mini.style.left=left*100+'%';mini.style.width=range*100+'%';mini.style.top=(flat?0:(cam.y-h/2/s)/H)*100+'%';mini.style.height=(flat?1:h/s/H)*100+'%';
 map.setAttribute('aria-valuenow',Math.round((flat?.5:cam.x/W)*100));$('z').textContent=Math.round(100*s/unit)+'%'
}
function reveal(i){
 if(w<660)panel(false);
 let [label,x]=groups[i];if(hidden.has(i)){$('bit-'+i).click()}
 jump(x,i==='sky'?236:790,['garden','city','sky'].includes(i)?1:1.65)
}
for(let [id,[name]] of Object.entries(groups)){
 if(['garden','city','roofs'].includes(id))continue;let el=document.createElement('div');el.className='row';el.innerHTML='<label><input type="checkbox" id="bit-'+id+'" checked>'+name+'</label><button title="定位 '+name+'" aria-label="定位 '+name+'">'+icon('next')+'</button>';
 $('bits').appendChild(el);el.querySelector('input').onchange=e=>{if(e.target.checked)hidden.delete(id);else hidden.add(id);dirty=true};
 el.querySelector('button').onclick=()=>reveal(id)
}
stops.forEach(([label],i)=>{let b=document.createElement('button');b.textContent=label;b.onclick=()=>locationAt(i);$('labels').appendChild(b)});
function panel(show){dirty=true;$('panel').hidden=!show;$('layers').setAttribute('aria-expanded',show);$('layers').classList.toggle('active',show)}
$('reset').onclick=()=>{hidden.clear();document.querySelectorAll('#bits input').forEach(el=>el.checked=true);dirty=true};
$('amount').textContent='75%';$('depth').oninput=e=>{depth=e.target.value/100;$('amount').textContent=e.target.value+'%';motion=true;badge();dirty=true};
$('close').onclick=()=>panel(false);$('layers').onclick=()=>panel($('panel').hidden)
$('all').onclick=$('fit').onclick=overview;$('tour').onclick=toggleTour;$('motion').onclick=()=>{motion=!motion;badge();dirty=true};
// Place coordinates in the street painting, then independent cameras inside each place.
const stage=$('stage'), buttons=places.map(p=>{
 let el=document.createElement('button');el.id='pin-'+p.id;el.textContent=p.name+' ›';el.title=p.title;el.hidden=true
 el.onclick=()=>visit(p);$('pins').append(el);return el
})
let pinOn=true
function updatePins(s){
 for(let i=0;i<places.length;i++){
  let p=places[i],el=buttons[i],x=(p.pin[0]-cam.x)*s+w/2,y=(p.pin[1]-cam.y)*s+h/2-14
  el.hidden=!!(room||tour||flat||flight||!pinOn||!$('panel').hidden||x<60||x>w-60||y<42||y>h||y<108&&x>w-310)
  if(!el.hidden){el.style.left=x+'px';el.style.top=y+'px'}
 }
}
function limit(){return room?Math.max(4,Math.max(w/W,h/H)/unit*2.3):4.2}
function flash(){
 stage.classList.remove('changing');void stage.offsetWidth;stage.classList.add('changing')
}
function switchUI(){
 document.body.classList.toggle('inside',!!room)
 for(let key of ['motion','layers','tour','yard','labels'])$(key).hidden=!!room
 for(let key of ['return','rooms'])$(key).hidden=!room
 $('fit').title=room?'Fit this scene':'Full scroll';$('fit').setAttribute('aria-label',$('fit').title)
 $('guide').textContent=room?'点击画中细节　·　拖动浏览':'拖动或滚动浏览　·　点击标记进入'
 $('all').textContent=room?'全景':'全卷'
 $('map').querySelector('img').src=room?room.img.src:scene.mini
 $('map').style.setProperty('--ratio',W+'/'+H)
 $('map').setAttribute('aria-label',room?room.name+' · Position':'Scroll position')
 $('rooms').replaceChildren()
 if(room){
  $('place').textContent=room.name
  room.views.forEach(([label],i)=>{let b=document.createElement('button');b.textContent=label;b.onclick=()=>focusRoom(i);$('rooms').append(b)})
 }
 select=-2;resize();flash()
}
function visit(p){
 if(!ready||room)return
 cancelDrag();stop();panel(false);origin={cam:{...cam},flat};room=p;detail=-1;flat=false
 W=p.img.naturalWidth;H=p.img.naturalHeight;switchUI()
 cam=bound({x:W*.51,y:H*.63,z:Math.max(w/W,h/H)/unit*1.065})
 paint();$('return').focus({preventScroll:true})
}
function leave(){
 if(!room)return
 cancelDrag();stop();room=null;W=scene.width;H=scene.height;switchUI()
 flat=origin.flat;cam=bound(origin.cam);origin=null;paint();c.focus({preventScroll:true})
}
function focusRoom(n){
 detail=(n+room.views.length)%room.views.length
 let [,x,y]=room.views[detail]
 jump(x*W,y*H,Math.max(w/W,h/H)/unit*2.05)
}
function roomHud(s){
 let rx=Math.min(1,w/(W*s)),ry=Math.min(1,h/(H*s))
 Object.assign(mini.style,{left:(cam.x/W-rx/2)*100+'%',top:(cam.y/H-ry/2)*100+'%',width:rx*100+'%',height:ry*100+'%'})
 map.setAttribute('aria-valuenow',Math.round(100*cam.x/W))
 $('z').textContent=Math.round(100*cam.z)+'%'
 Array.from($('rooms').children).forEach((b,k)=>b.classList.toggle('active',k===detail))
}
function paintRoom(){
 let s=scale(),dx=(w/2-cam.x*s),dy=(h/2-cam.y*s)
 g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle='#eee9df';g.fillRect(0,0,w,h)
 g.imageSmoothingQuality='high';g.drawImage(room.img,dx,dy,W*s,H*s)
 updatePins(s);roomHud(s);dirty=false
}
$('yard').onclick=()=>visit(places.find(p=>p.id==='yard'))
$('return').onclick=leave
$('prev').onclick=()=>room?focusRoom(detail<=0?-1:detail-1):locationAt(select===8?0:select<0?7:select-1)
$('next').onclick=()=>room?focusRoom(detail+1):locationAt(select===8?1:select+1)
$('more').onclick=()=>{detail=-1;zoom(1.3)}
$('less').onclick=()=>{detail=-1;zoom(1/1.3)}
$('z').onclick=()=>room?overview():jump(cam.x,544,1)
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{document.body.classList.toggle('focus');document.querySelector('footer').hidden=document.body.classList.contains('focus')}}
const touches=new Map()
let drag=null,down=null,pinch=null
function pt(e){let b=c.getBoundingClientRect();return {x:e.clientX-b.left,y:e.clientY-b.top}}
function fingers(){let [a,b]=touches.values();return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}}
function hit(p){
 let x=cam.x+(p.x-w/2)/scale(),y=cam.y+(p.y-h/2)/scale()
 if(room){
  let d=Infinity,n=-1
  room.views.forEach(([,u,v],i)=>{let r=Math.hypot(x-W*u,y-H*v);if(r<d&&r<Math.min(W,H)*.19){n=i;d=r}})
  return n
 }
 return places.find(({hit:[a,b,c,d]})=>x>=a&&x<=c&&y>=b&&y<=d)
}
function cancelDrag(){
 touches.clear();down=drag=pinch=null;stage.classList.remove('dragging');dirty=true
}
function pan(dx,dy){
 stop();detail=-1;const s=scale()
 cam=bound({x:cam.x+dx/s,y:cam.y+dy/s,z:cam.z})
}
function press(e){
 if(!ready||e.button>0)return
 e.preventDefault();c.focus({preventScroll:true});stop();panel(false)
 let p=pt(e);touches.set(e.pointerId,p)
 try{c.setPointerCapture(e.pointerId)}catch{}
 if(touches.size===1){down={...p,flat};drag=p;stage.classList.add('dragging')}
 else {down=null;pinch=fingers()}
 if(flat)zoom(1,p.x,p.y)
}
function move(e){
 let p=pt(e)
 if(e.target===c||touches.has(e.pointerId)){tx=clamp(1-p.x*2/w,-1,1);ty=clamp(1-p.y*2/h,-1,1)}
 if(!touches.has(e.pointerId)){
  if(e.target===c&&ready&&e.pointerType!=='touch'){
   let point=hit(p);c.style.cursor=flat?'zoom-in':(room?point>=0:!!point)?'pointer':'grab'
  }
  return
 }
 e.preventDefault()
 if(down&&Math.hypot(p.x-down.x,p.y-down.y)>4)down=null
 touches.set(e.pointerId,p)
 if(touches.size>=2){
  let f=fingers()
  if(pinch&&pinch.d>0&&f.d>0){zoom(f.d/pinch.d,pinch.x,pinch.y);pan(pinch.x-f.x,pinch.y-f.y)}
  pinch=f
 }else if(drag&&!down){pan(drag.x-p.x,drag.y-p.y);c.style.cursor='grabbing'}
 if(!down)drag=p
}
function release(e){
 if(!touches.has(e.pointerId))return
 let pin=down?.pin,tap=down&&e.type==='pointerup'&&!down.flat&&touches.size===1&&Math.hypot(pt(e).x-down.x,pt(e).y-down.y)<=4
 touches.delete(e.pointerId);down=null;pinch=null;drag=[...touches.values()][0]
 if(!touches.size){cancelDrag();c.style.cursor='grab';if(e.pointerType==='touch')tx=ty=0}
 if(tap){
  let item=pin||hit(pt(e))
  if(room){if(item>=0)focusRoom(item)}
  else if(item)visit(item)
 }
}
c.addEventListener('pointerdown',press)
$('pins').addEventListener('pointerdown',e=>{
 const i=buttons.indexOf(e.target)
 if(i<0)return
 press(e);if(down)down.pin=places[i]
})
window.addEventListener('pointermove',move,{passive:false})
for(let type of ['pointerup','pointercancel'])window.addEventListener(type,release)
window.addEventListener('blur',cancelDrag)
c.onpointerleave=()=>{tx=ty=0}
function wheel(e){
 if(!ready||$('panel').contains(e.target))return
 e.preventDefault();let p=pt(e),m=e.deltaMode===1?18:e.deltaMode===2?w*.8:1
 let x=e.deltaX*m,y=e.deltaY*m
 if(e.ctrlKey||e.metaKey){detail=-1;zoom(Math.exp(-clamp(y,-100,100)*.012),p.x,p.y);return}
 if(flat)jump(cam.x,cam.y,1,true)
 if(room&&cam.z<=1.001)zoom(Math.max(w/W,h/H)/unit*1.24)
 // A mouse wheel travels along the scroll. Trackpad diagonals also move vertically.
 if(Math.abs(x)>Math.abs(y)*.14){pan(x,e.shiftKey?0:y);return}
 if(room&&W*scale()<=w+.5&&H*scale()>h+.5)pan(0,y)
 else if(room&&!e.shiftKey){
   let before=cam.x;pan(y||x,0);if(Math.abs(cam.x-before)<.01)pan(0,y)
 }else pan(y||x,0)
}
window.addEventListener('wheel',wheel,{passive:false})
let lastScale=1
c.addEventListener('gesturestart',e=>{e.preventDefault();lastScale=1})
c.addEventListener('gesturechange',e=>{e.preventDefault();if(touches.size<2){let p=pt(e);zoom(e.scale/lastScale,p.x,p.y)}lastScale=e.scale})
c.ondblclick=e=>{let p=pt(e),k=hit(p);if(room?k>=0:k)return;detail=-1;zoom(cam.z>=2?1/cam.z:2,p.x,p.y)}
function seek(e){
 let b=map.getBoundingClientRect();detail=-1
 let z=flat?1:cam.z
 if(room&&z<=1.02)z=Math.max(w/W,h/H)/unit*1.6
 jump((e.clientX-b.x)*W/b.width,(e.clientY-b.y)*H/b.height,z,true)
}
let scrub=null
map.onpointerdown=e=>{e.preventDefault();scrub=e.pointerId;try{map.setPointerCapture(scrub)}catch{}seek(e)}
window.addEventListener('pointermove',e=>{if(scrub===e.pointerId)seek(e)})
for(let type of ['pointerup','pointercancel','blur'])window.addEventListener(type,()=>scrub=null)
window.onkeydown=e=>{
 if(e.altKey||e.metaKey||e.ctrlKey)return
 if(e.key==='Escape'){if(room)leave();else if(!$('panel').hidden)panel(false);else if(flat)overview();else stop();return}
 if(e.target.type==='range')return
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'&&!room){toggleTour();e.preventDefault()}
 if(e.key.startsWith('Arrow')){
  e.preventDefault();if(flat)jump(cam.x,cam.y,1,true)
  if((e.key==='ArrowUp'||e.key==='ArrowDown')&&cam.z<=1.001)zoom(1.35)
  let d=e.shiftKey?.55:.13
  pan((e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0)*w*d,(e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0)*h*d)
 }
 if(e.key==='0')overview()
 if(/^[1-8]$/.test(e.key)&&(!room||+e.key<=room.views.length))locationAt(+e.key-1)
 if(e.key==='='||e.key==='+')$('more').click();if(e.key==='-')$('less').click()
 if(e.key.toLowerCase()==='c'&&!room)$('yard').click()
}

let seed=93075;function random(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
const glints=[];
for(let i=0;i<2150;i++){
 let x=4120+random()*4275,y=490+random()*598
 let edge=x<5065?1025:x<5270?947:x<6470?902-(x-5270)*.08:680-(x-6470)*.075;
 if(y<edge)continue;
 glints.push([x,y,random()*6.28,random()*17+3,.58+random()*.84])
}
function water(t,lo,hi){
 g.save();g.fillStyle='#fffced'
 for(let [x,y,a,l,v] of glints)if(x>lo-15&&x<hi+15){
 let f=Math.sin(v*t+a),k=.5+.5*f;g.globalAlpha=.4*k*k;g.fillRect(x+f*6-l/2,y+1.1*f,l*k,1.05+v*.5)}
 g.restore()
}
function rings(t,x,y,size){
 g.save();g.lineWidth=1;for(let i=0;i<3;i++){
 let k=(t*.35+i/3)%1;g.strokeStyle='rgba(255,250,230,'+(.68*(1-k))+')';g.beginPath();g.ellipse(x,y,1+k*size,1+k*size*.21,0,0,Math.PI*2);g.stroke()
 }g.restore()
}
function steam(t,x,y){
 g.save();g.lineCap='round';for(let i=0;i<9;i++){
 let k=(i/9+t*.21)%1,dx=Math.sin(5*k+t+i*.11)*7*k,dy=k*37;
 g.strokeStyle='rgba(255,253,240,'+(.27*Math.sin(k*Math.PI))+')';g.lineWidth=1+5*k;
 g.beginPath();g.moveTo(x+dx,y-dy);g.lineTo(x+dx+2*Math.sin(k*5+t),y-dy-5);g.stroke()
 }g.restore()
}
function paint(){
 if(room){paintRoom();return}
 let S=scale(),X=flat?W/2:cam.x,Y=flat?H/2:cam.y,lo=X-w/2/S,hi=X+w/2/S;
 let live=motion&&!flat,off=live?depth:0;
 let px=off*(.53*ax+.33*tilt+.12*Math.sin(clock*.34)),py=off*.062*ay;
 let boatX=live?116*Math.sin(clock*.061):0,boatY=live?-boatX*.055+Math.sin(clock*1.46)*.72:0;
 let busX=live?178*Math.pow(1-clamp(busTime/5.8),2):0;
 g.setTransform(1,0,0,1,0,0);g.fillStyle='#f5f0e9';g.fillRect(0,0,c.width,c.height)
 g.setTransform(S*dpr,0,0,S*dpr,-lo*S*dpr,(h/2-S*Y)*dpr)
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality=flat?'high':'medium'
 for(let l of layers){
 if(hidden.has(l.group)||(l.group==='tea'&&hidden.has('garden')&&l.x>6000))continue;
 let dx=l.z*px,dy=l.z*py;
 if(l.id==='sky'){dx*=.66;dy*=.7}
 if(l.group==='tea'&&l.x>7900)dy=0
 if(l.id==='wangjiang'){dy=0}
 if(l.id==='eaves')dy=0
 if(l.motion==='boat'){dx+=boatX;dy+=boatY}
 if(l.motion==='bus'){dx+=busX;dy-=busX*.086}
 let x=l.x+dx,y=l.y+dy;
 if(x>hi+5||x+l.width<lo-5)continue;
 g.drawImage(l.img,x,y,l.width,l.height)
 if(live&&l.id==='city'){if(hi>4100)water(clock,lo,hi);if(lo<2170&&hi>2080)steam(clock,2138,851)}
 if(live&&l.id==='angler47')rings(clock,5175,957,23)
 if(live&&l.id==='boat')rings(clock,7011+dx,790+dy,27)
 }
 hud(S);dirty=false
}
function step(dt){
 let lastX=cam.x
 if(motion&&!room){
  clock+=dt;
  const span=w/scale(),trigger=tour?4510-Math.min(490,span*.30):Math.min(4470,4550-span*.22);
  // The vehicle approaches once the shelter is inside the view. Shorten the approach on narrow screens.
  if(!flat&&!flight&&!hidden.has('traffic')&&cam.x>=trigger&&cam.x<4760+span*.5){
   busTime=Math.min(5.8,busTime+dt*(tour?clamp(1200/span,1,2.6):1))
  }
  if(!flat&&!tour&&cam.x<3250&&cam.x+span/2<4300)busTime=0;
 }
 if(flight){let f=flight,k=ease(clamp((f.t+=dt)/f.d));cam=bound({x:mix(f.from.x,f.to.x,k),y:mix(f.from.y,f.to.y,k),z:mix(f.from.z,f.to.z,k)});if(k>=1)flight=null;dirty=true}
 if(tour){
 const end=W-w/(2*unit);let vel=107-64*Math.exp(-Math.pow((cam.x-2460)/380,2))-45*Math.exp(-Math.pow((cam.x-4750)/320,2))
 cam=bound({x:cam.x+vel*dt,y:mix(cam.y,544,dt*1.6),z:mix(cam.z,1,dt*1.55)});if(cam.x>=end-.5)stop();dirty=true
 }
 let f=1-Math.exp(-dt*4);ax=mix(ax,tx,f);ay=mix(ay,ty,f);
 tilt=mix(tilt,clamp((lastX-cam.x)/Math.max(.001,dt*110),-1,1),f)
 if(motion&&!flat&&!room||dirty)paint()
}
function loop(t){let dt=Math.min(.08,(t-prevTime)/1000);if(dt>=.015){prevTime=t;step(dt)}requestAnimationFrame(loop)}
async function init(){
 resize();badge();new ResizeObserver(resize).observe(c);map.querySelector('img').src=scene.mini
 await Promise.all([...layers,...places].map(async l=>{l.img=new Image;l.img.src=l.src;await l.img.decode();delete l.src}))
 ready=true;paint();$('loading').hidden=true;requestAnimationFrame(loop)
}
init().catch(e=>{$('loading').textContent='画卷载入失败 · '+e.message;console.error(e)})
