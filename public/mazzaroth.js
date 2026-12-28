/* Original Mazzaroth Window renderer, MIT. See mazzaroth-credits.txt for the separate data terms. */
const rad = Math.PI/180, deg = 1/rad;
const eps = 23.4392911*rad;
const wrap = a => ((a%360)+360)%360;
const signed = a => wrap(a+180)-180;
const clamp = (x,min,max) => Math.max(min,Math.min(x,max));
const unit = (lon,lat) => [Math.cos(lat)*Math.cos(lon),Math.cos(lat)*Math.sin(lon),Math.sin(lat)];
const toEcl = ([x,y,z]) => [x,y*Math.cos(eps)+z*Math.sin(eps),z*Math.cos(eps)-y*Math.sin(eps)];
const toEq = ([x,y,z]) => [x,y*Math.cos(eps)-z*Math.sin(eps),z*Math.cos(eps)+y*Math.sin(eps)];
const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const longitude = ([x,y]) => Math.atan2(y,x)*deg;
export function sidereal(date, east) {
  const d = date.getTime()/86400000 - 10957.5, t = d/36525;
  return wrap(280.46061837+360.98564736629*d+0.000387933*t*t-t*t*t/38710000+east);
}
export function sky(date, lat, lon) {
  const zenith = unit(sidereal(date,lon)*rad,lat*rad);
  const altitude = v => Math.asin(clamp(dot(v,zenith),-1,1))*deg;
  const peak = longitude(toEcl(zenith));
  return {peak, altitude, ecliptic: a => toEq(unit(a*rad,0))};
}
function locationControl(onChange) {
  const form=document.querySelector('#sky-place-form'), input=document.querySelector('#sky-place');
  const feedback=document.querySelector('#sky-place-feedback'), results=document.querySelector('#sky-place-results');
  const reset=document.querySelector('#sky-reset'), device=document.querySelector('#sky-device');
  let gazetteer, request=0;
  const clear=()=>{results.replaceChildren();results.hidden=true;feedback.textContent='';};
  const normalize=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const tell=s=>{feedback.textContent=s;};
  const select=(lat,lon,label)=>{
    clear();onChange({lat,lon,label});reset.hidden=false;
    tell(`Showing sky for ${label}.`);
  };
  const getPlaces=()=>gazetteer??=(fetch(new URL('./mazzaroth-places.json',import.meta.url))
    .then(r=>{if(!r.ok)throw Error('City list unavailable');return r.json();})
    .then(({places,regions,countries})=>places.map(([name,cc,rc,lat,lon,pop])=>{
      const region=regions[`${cc}.${rc}`]||'', country=countries[cc]||cc;
      return {name:normalize(name),codes:normalize(`${region} ${rc} ${country} ${cc}`).split(' '),lat,lon,pop,label:[name,cc==='US'?rc:region,cc==='US'?'US':country].filter(Boolean).join(', ')};
    })).catch(e=>{gazetteer=undefined;throw e;}));
  form.addEventListener('submit',async e=>{
    e.preventDefault();const id=++request,s=input.value.trim();clear();
    const coordinate=s.match(/^([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*[, ]\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))$/);
    if(coordinate){
      const [,a,b]=coordinate,lat=Number(a),lon=Number(b);
      if(Math.abs(lat)>90||Math.abs(lon)>180){tell('Latitude must be between −90 and 90, and longitude between −180 and 180.');return;}
      select(lat,lon,`${lat.toFixed(3)}°, ${lon.toFixed(3)}°`);return;
    }
    const [name,...region]=s.split(',').map(normalize);
    if(name.length<2){tell('Enter at least two letters, or enter coordinates.');return;}
    tell('Looking in the place list…');
    try{
      const places=await getPlaces();if(id!==request)return;
      const terms=region.flatMap(r=>r.split(' ')).filter(Boolean), hits=[];
      for(const p of places){
        let rank=p.name===name?3:p.name.startsWith(name+' ')?2:p.name.startsWith(name)?1:0;
        if(!rank&&name.startsWith(p.name+' ')&&name.slice(p.name.length+1).split(' ').every(t=>p.codes.includes(t)))rank=3;
        if(rank&&terms.every(t=>p.codes.includes(t)))hits.push({p,rank});
      }
      hits.sort((a,b)=>b.rank-a.rank||b.p.pop-a.p.pop||a.p.label.localeCompare(b.p.label));
      clear();
      if(!hits.length){tell('No matching place. Try a nearby city, or enter latitude, longitude.');return;}
      if(hits[0].rank===3&&hits[1]?.rank!==3){const {lat,lon,label}=hits[0].p;select(lat,lon,label);return;}
      tell(hits.length>8?'Showing the best matches. Add a region or country to narrow them down.':'Choose a place.');
      results.hidden=false;
      for(const {p:{lat,lon,label}} of hits.slice(0,8)){
        const li=document.createElement('li'), button=document.createElement('button');button.type='button';button.textContent=label;
        button.addEventListener('click',()=>{++request;select(lat,lon,label);input.focus();});li.append(button);results.append(li);
      }
    }catch{if(id===request)tell('Place search could not load. Try again or enter latitude, longitude.');}
  });
  input.addEventListener('input',()=>{++request;clear();});
  device.addEventListener('click',()=>{
    const id=++request;clear();
    if(!navigator.geolocation){tell('Location is unavailable here. Try entering a place instead.');return;}
    tell('Waiting for browser location permission…');
    navigator.geolocation.getCurrentPosition(({coords:{latitude,longitude}})=>{
      if(id===request)select(latitude,longitude,'your device location');
    },()=>{if(id===request)tell('Location was not available. Search for a place or enter coordinates instead.');},{timeout:10000,maximumAge:0});
  });
  reset.addEventListener('click',()=>{++request;clear();input.value='';onChange(null);reset.hidden=true;tell('Using the reference location for your browser time zone.');input.focus();});
}

async function start(chart) {
  const ctx=chart.getContext('2d');
  const trace=document.querySelector('#mazzaroth-trace');
  const glow=trace?.getContext('2d');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const scheme=matchMedia('(prefers-color-scheme: dark)');
  let traces=[], frame=0, last=0, pixels=1, dims=[0,0], dark=false;
  if (!ctx) throw Error('Canvas unavailable');
  const response=await fetch(new URL('./mazzaroth-data.json',import.meta.url));
  if(!response.ok) throw Error('Star catalog unavailable');
  const data=await response.json();
  const eq = (a,b) => unit(a*rad,b*rad);
  const point = (a,b) => {const v=eq(a,b); return {v,l:longitude(toEcl(v))};};
  const stars=data.stars.map(([a,b,m])=>({...point(a,b),m}));
  const figures=data.constellations.map(([name,lines])=>({name,paths:lines.map(l=>l.map(([a,b])=>point(a,b)))}));
  const state=document.querySelector('#mazzaroth-state'), view=document.querySelector('#mazzaroth-view');
  const zone=Intl.DateTimeFormat().resolvedOptions().timeZone;
  const location=Object.hasOwn(data.zones,zone)? data.zones[zone] : null;
  let override=null;
  const fmt=new Intl.DateTimeFormat(undefined,{hour:'numeric',minute:'2-digit',timeZoneName:'short'});
  function draw(){
    const now=new Date(), [lat,lon]=override?[override.lat,override.lon]:(location||[0,0]);
    const telescope=sky(now,lat,lon);
    const width=chart.clientWidth,height=chart.clientHeight,dpr=Math.min(devicePixelRatio||1,2);
    if(!width||!height) return;
    chart.width=Math.round(width*dpr); chart.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    dark=(document.documentElement.dataset.theme||(scheme.matches?'dark':'light'))==='dark';
    dims=[width,height];pixels=dpr;traces=[];
    if(glow&&(trace.width!==chart.width||trace.height!==chart.height)){
      trace.width=chart.width;trace.height=chart.height;
    }
    const color=(opacity)=>dark?`rgba(227,225,237,${opacity})`:`rgba(48,50,78,${opacity})`;
    const amber=dark?'#ef9564':'#a44924';
    const span=width<520?96:113;
    const pad=width<520?12:28;
    const center=telescope.peak+(lat<0?-7:7);
    const peakAlt=telescope.altitude(telescope.ecliptic(telescope.peak));
    const low=Math.max(-10,peakAlt-60);
    const y=alt=>48+(peakAlt+17-alt)*(height-70)/(peakAlt+17-low);
    const x=delta=>width/2-delta/span*(width-2*pad);
    const pos=p=>{const delta=signed(p.l-center);const alt=telescope.altitude(p.v);return {x:x(delta),y:y(alt),delta,alt};};
    const inside=(p,b=0)=>p.x>pad+b&&p.x<width-pad-b&&p.y>28+b&&p.y<height-13-b;
    function path(pts,c,w){ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();}
    ctx.save();ctx.beginPath();ctx.rect(pad,29,width-2*pad,height-43);ctx.clip();
    for(let a=0;a<=90;a+=15){
      if(y(a)<31||y(a)>height-16) continue;
      ctx.setLineDash(a===0?[]:[2,5]);path([{x:pad,y:y(a)},{x:width-pad,y:y(a)}],color(a===0?.23:.10),1);
    }
    ctx.setLineDash([]);
    for(const s of stars){
      const p=pos(s);if(!inside(p)||p.alt<0) continue;
      const f=clamp((4.7-s.m)/5,0,1);
      ctx.fillStyle=color(.18+f*.62);ctx.beginPath();ctx.arc(p.x,p.y,.62+1.4*f,0,Math.PI*2);ctx.fill();
    }
    const arc=[];
    for(let a=-span/2;a<=span/2;a+=1) arc.push({x:x(a),y:y(telescope.altitude(telescope.ecliptic(center+a)))});
    path(arc,amber,1.45);
    const labels=[];
    for(const {name,paths} of figures){
      const nodes=new Map(); let nseg=0;const chainOptions=[];
      for(const line of paths){
        const pts=line.map(pos);const chain=[];
        for(let i=1;i<pts.length;i++){
          let a=pts[i-1],b=pts[i];
          if(Math.abs(a.delta-b.delta)>90||(a.alt<0&&b.alt<0)) continue;
          if ((a.alt<0)!==(b.alt<0)) {
            const at=(0-a.alt)/(b.alt-a.alt), edge={x:a.x+(b.x-a.x)*at,y:y(0),alt:0};
            if(a.alt<0) a=edge; else b=edge;
          }
          path([a,b],dark?'rgba(157,183,255,.09)':'rgba(67,92,160,.10)',3.7);
          path([a,b],color(dark?.58:.52),.95);
          const length=Math.hypot(b.x-a.x,b.y-a.y);
          if (length>1&&(inside(a)||inside(b))) chain.push({a,b,length});
          if(inside(a,2)||inside(b,2)) nseg++;
        }
        if(chain.length) chainOptions.push({chain,length:chain.reduce((sum,s)=>sum+s.length,0)});
        for(const p of pts) if(p.alt>=0&&inside(p,1)) nodes.set(`${p.x},${p.y}`,p);
      }
      if(nseg&&chainOptions.length) traces.push(chainOptions.sort((a,b)=>b.length-a.length)[0]);
      const list=[...nodes.values()];
      for(const p of list){ctx.fillStyle=color(dark?.95:.88);ctx.beginPath();ctx.arc(p.x,p.y,1.65,0,Math.PI*2);ctx.fill();}
      if(list.length>=2&&nseg>0){
        labels.push({name, x:list.reduce((t,p)=>t+p.x,0)/list.length, top:Math.min(...list.map(p=>p.y)), bottom:Math.max(...list.map(p=>p.y)), score:list.length});
      }
    }
    ctx.restore();
    ctx.font=`${width<520?10:11}px 'JetBrains Mono',monospace`;ctx.textAlign='center';ctx.textBaseline='middle';
    const labelBoxes=[],shown=[];
    for(const l of labels.sort((a,b)=>b.score-a.score)){
      const half=ctx.measureText(l.name.toUpperCase()).width/2+4;
      const lx=clamp(l.x,pad+half+2,width-pad-half-2);
      const ly=[l.top-11,l.bottom+11,l.top-25,l.bottom+25].find(ly=>ly>36&&ly<height-14&&!labelBoxes.some(b=>Math.abs(b.y-ly)<14&&Math.abs(b.x-lx)<b.h+half+5));
      if(ly===undefined||shown.length>=3) continue;
      labelBoxes.push({x:lx,y:ly,h:half});shown.push(l.name);
      ctx.lineWidth=3;ctx.strokeStyle=getComputedStyle(document.body).backgroundColor;ctx.strokeText(l.name.toUpperCase(),lx,ly);
      ctx.fillStyle=color(dark?.94:.91);ctx.fillText(l.name.toUpperCase(),lx,ly);
    }
    state.textContent='ECLIPTIC  /  '+fmt.format(now);
    let place=location?zone.split('/').at(-1).replaceAll('_',' '):'Greenwich meridian, equator';
    place=override?override.label:`${place} (time zone estimate)`;
    view.textContent=`Sky near ${place}${shown.length?' · '+shown.join(', '):''}`;
  }
  locationControl(value=>{override=value;draw();});
  function paint(now){
    frame=0;
    if(!visible||document.hidden||motion.matches||!glow)return;
    frame=requestAnimationFrame(paint);
    if(now-last<32)return;
    last=now;
    const [w,h]=dims,pad=w<520?12:28;
    glow.setTransform(pixels,0,0,pixels,0,0);glow.clearRect(0,0,w,h);
    glow.save();glow.beginPath();glow.rect(pad,29,w-2*pad,h-43);glow.clip();
    for(let i=0;i<traces.length;i++){
      const {chain,length}=traces[i];
      const travel=(now*.018+i*87)%(length+26);
      for(let j=0;j<5;j++){
        let n=travel-j*3.1;if(n<0||n>length)continue;
        for(const {a,b,length:l} of chain){
          if(n>l){n-=l;continue;}
          const x=a.x+(b.x-a.x)*n/l,y=a.y+(b.y-a.y)*n/l;
          const f=1-j*.17;
          glow.fillStyle=dark?`rgba(176,202,255,${f*.16})`:`rgba(56,83,158,${f*.16})`;
          glow.fillRect(x-2.5,y-2.5,5,5);
          glow.fillStyle=dark?`rgba(211,226,255,${f*.68})`:`rgba(45,75,155,${f*.62})`;
          glow.fillRect(Math.round(x)-1,Math.round(y)-1,2,2);break;
        }
      }
    }
    glow.restore();
  }
  let timer;
  function show(){draw();if(!timer) timer=setInterval(draw,15000);if(glow&&!frame&&!motion.matches)frame=requestAnimationFrame(paint);}
  function hide(){clearInterval(timer);timer=undefined;cancelAnimationFrame(frame);frame=0;if(glow)glow.clearRect(0,0,...dims);}
  new ResizeObserver(draw).observe(chart);
  let visible=false;
  function update(){if(visible&&!document.hidden) show();else hide();}
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update();}).observe(chart);
  document.addEventListener('visibilitychange',update);
  motion.addEventListener('change',()=>{hide();update();});
  new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  scheme.addEventListener('change',draw);
  if(document.fonts) document.fonts.ready.then(draw);
  draw();
}
const chart=typeof document==='undefined'?null:document.querySelector('#mazzaroth-chart');
if(chart) start(chart).catch(()=>{document.querySelector('#mazzaroth-state').textContent='Star chart unavailable. Try refreshing.';});
