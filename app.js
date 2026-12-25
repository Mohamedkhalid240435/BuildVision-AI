const $=id=>document.getElementById(id);const STORE={design:'bv03_design',rates:'bv03_rates',quotes:'bv03_quotes'};
const defaultRates=[{name:'Cement',rate:430,unit:'bag',usage:.40},{name:'Steel',rate:68,unit:'kg',usage:4},{name:'Brick',rate:12,unit:'piece',usage:8},{name:'Sand',rate:55,unit:'cu.ft.',usage:1.5},{name:'Aggregate',rate:50,unit:'cu.ft.',usage:1}];
let rates=load(STORE.rates,defaultRates),quotes=load(STORE.quotes,[]),sceneApi=null,lastEstimate=null,sceneDesignKey='';
function load(k,fallback){try{const v=JSON.parse(localStorage.getItem(k));return v??structuredClone(fallback)}catch(e){return structuredClone(fallback)}}function save(k,v){localStorage.setItem(k,JSON.stringify(v))}function money(n){return '₹'+Math.round(n).toLocaleString('en-IN')}function safe(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}function msg(id,text,type='notice'){ $(id).innerHTML=`<div class="notice ${type}">${safe(text)}</div>` }
// BuildVision AI v0.12 — first-person Home Tour + richer architectural detail
// Navigation
 document.querySelectorAll('.nav button').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.nav button').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('.panel').forEach(x=>x.classList.toggle('active',x.id===b.dataset.tab));if(b.dataset.tab==='studio'){syncPlanToStudio();generate();if(sceneApi)sceneApi.resize();}if(b.dataset.tab==='designer'){renderEditor(true);setTimeout(()=>roomSceneApi?.resize(),80)}if(b.dataset.tab==='architect'){renderInterior3D();setTimeout(()=>interiorSceneApi?.resize(),80)}if(b.dataset.tab==='tour'){renderTour3D();setTimeout(()=>tourSceneApi?.resize(),80)}}));
function getDesign(){return {plotW:+$('plotW').value,plotL:+$('plotL').value,houseW:+$('houseW').value,houseL:+$('houseL').value,floors:+$('floors').value,bedrooms:+$('bedrooms').value,bathrooms:+$('bathrooms').value,roof:$('roof').value,wallColor:$('wallColor').value,trimColor:$('trimColor').value,boundaryType:$('boundaryType')?.value||'wall',boundaryHeight:+$('boundaryHeight')?.value||5,gateWidth:+$('gateWidth')?.value||12}}
function validDesign(d){return d.plotW>=10&&d.plotL>=10&&d.houseW>=10&&d.houseL>=10&&d.houseW<=d.plotW&&d.houseL<=d.plotL&&d.floors>=1&&d.floors<=3}
function makePlan(d){const W=600,H=430,pad=35,scale=Math.min((W-pad*2)/d.houseW,(H-pad*2)/d.houseL),w=d.houseW*scale,h=d.houseL*scale,x=(W-w)/2,y=(H-h)/2;let rooms=[];let cols=2,rows=Math.ceil((d.bedrooms+2)/cols),cellW=w/cols,cellH=h/rows;let labels=['Living','Kitchen',...Array.from({length:d.bedrooms},(_,i)=>'Bedroom '+(i+1)),'Bath','Utility'];let idx=0;for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){if(idx>=labels.length)continue;let rx=x+c*cellW,ry=y+r*cellH;rooms.push(`<rect x="${rx}" y="${ry}" width="${cellW}" height="${cellH}" fill="${idx===0?'#dbeafe':idx===1?'#fef3c7':'#f1f5f9'}" stroke="#475569" stroke-width="2"/><text x="${rx+cellW/2}" y="${ry+cellH/2}" text-anchor="middle" dominant-baseline="middle" font-size="${Math.min(14,cellW/7)}" fill="#1e293b">${safe(labels[idx++])}</text>`)}return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Conceptual floor plan"><rect x="${x-9}" y="${y-9}" width="${w+18}" height="${h+18}" fill="#fff" stroke="#1e293b" stroke-width="5"/>${rooms.join('')}<text x="${W/2}" y="22" text-anchor="middle" font-size="14" fill="#475569">Concept layout · ${d.houseW} ft × ${d.houseL} ft</text><text x="${W/2}" y="${H-10}" text-anchor="middle" font-size="11" fill="#64748b">Illustrative only — room sizes and circulation need professional design</text></svg>`}
async function build3D(d){
 const host=$('threeScene');if(!host)return;
 // Check the cache BEFORE touching the canvas. Clearing host.innerHTML first
 // detached the existing WebGL canvas and made repeated previews look blank.
 const designKey=JSON.stringify({design:d,features:floorFeatures});
 if(sceneApi && sceneDesignKey===designKey){
  if(sceneApi.renderer.domElement.parentElement!==host){host.innerHTML='';host.appendChild(sceneApi.renderer.domElement)}
  sceneApi.resize();return;
 }
 if(sceneApi){sceneApi.stop();sceneApi=null;sceneDesignKey='';}
 host.innerHTML='<div class="bv-loading"><span class="bv-spinner"></span><strong>Building your 3D home…</strong><small>Preparing the plot, house, balcony and exterior details</small></div>';
 try{
  const THREE=await import('three');
  const {OrbitControls}=await import('three/addons/controls/OrbitControls.js');
  // Initialise every plot/house dimension before creating controls or scene geometry.
  // Keeping these declarations separate avoids temporal-dead-zone errors involving plotD.
  const scale=.3;
  const w=d.houseW*scale;
  const dep=d.houseL*scale;
  const plotW=d.plotW*scale;
  const plotD=d.plotL*scale;
  const floorH=3.15;
  const wallH=2.85;
  const totalH=floorH*d.floors;
  const front=dep/2;
  const plotFront=plotD/2;
  const sideGap=(plotW-w)/2;
  const frontGap=plotD/2-front;
  const backGap=frontGap;
  const scene=new THREE.Scene();scene.background=new THREE.Color('#b9d0e5');scene.fog=new THREE.Fog('#c7d8e7',95,190);
  const width=host.clientWidth||800,height=520;
  const camera=new THREE.PerspectiveCamera(38,width/height,.1,500);
  const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setSize(width,height);
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
  host.appendChild(renderer.domElement);
  const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=false;controls.minDistance=8;controls.maxDistance=Math.max(115,d.plotL*.3*5,d.plotW*.3*5);controls.maxPolarAngle=Math.PI*.495;controls.target.set(0,Math.max(2,d.floors*1.45),0);
  scene.add(new THREE.HemisphereLight(0xeaf4ff,0x746b5d,1.15));
  const sun=new THREE.DirectionalLight(0xfff1d6,3.2);sun.position.set(-32,48,35);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-35;sun.shadow.camera.right=35;sun.shadow.camera.top=35;sun.shadow.camera.bottom=-35;sun.shadow.bias=-.00015;scene.add(sun);
  const fill=new THREE.DirectionalLight(0xc8dcff,.75);fill.position.set(30,18,-25);scene.add(fill);
  const group=new THREE.Group();scene.add(group);
  const mat=(color,rough=.82,metal=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});
  const plaster=mat(d.wallColor,.9),trim=mat(d.trimColor,.58),concrete=mat('#b9b7b0',.94),dark=mat('#293746',.62),wood=mat('#805333',.58),glass=new THREE.MeshPhysicalMaterial({color:'#9bc9df',metalness:.08,roughness:.12,transmission:.12,transparent:true,opacity:.82,thickness:.12,clearcoat:1});
  const applySharedMap=(src,target,repeat=2)=>{if(!src)return;new THREE.TextureLoader().load(src,t=>{t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repeat,repeat);t.anisotropy=renderer.capabilities.getMaxAnisotropy();target.map=t;target.needsUpdate=true},undefined,e=>console.warn('Shared material texture failed',e))};applySharedMap(bv13WallTextureSource,plaster,2);applySharedMap(bv13FloorTextureSource,concrete,3);
  function box(x,y,z,sx,sy,sz,m,cast=true){const o=new THREE.Mesh(new THREE.BoxGeometry(Math.max(.025,sx),Math.max(.025,sy),Math.max(.025,sz)),m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;group.add(o);return o}
  function cylinder(x,y,z,r1,r2,h,m,segments=10){const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,segments),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;group.add(o);return o}
  // Ground, plot apron and driveway
  const ground= new THREE.Mesh(new THREE.PlaneGeometry(180,180),mat('#8c9b79',1));ground.rotation.x=-Math.PI/2;ground.position.y=-.24;ground.receiveShadow=true;scene.add(ground);
  // Full plot slab: house is centred inside the surveyed plot rectangle.
  box(0,-.08,0,plotW,.18,plotD,mat('#c8c2b5',.95),false);
  // Perimeter boundary with a front vehicle-gate opening. Orbit controls expose all four sides.
  const boundary=d.boundaryType||'wall',bh=Math.max(.6,Math.min(3,(d.boundaryHeight||5)*.3)),gateW=Math.min(plotW*.7,Math.max(1.8,(d.gateWidth||12)*.3)),edge=.10,boundMat=mat(boundary==='fence'?'#354657':'#d2cfc7',.88,boundary==='fence'?.55:0);
  if(boundary!=='none'){
   box(-plotW/2, bh/2,0,edge,bh,plotD,boundMat);box(plotW/2,bh/2,0,edge,bh,plotD,boundMat);box(0,bh/2,-plotD/2,plotW,bh,edge,boundMat);
   const frontSeg=(plotW-gateW)/2;box(-gateW/2-frontSeg/2,bh/2,plotFront,frontSeg,bh,edge,boundMat);box(gateW/2+frontSeg/2,bh/2,plotFront,frontSeg,bh,edge,boundMat);
   // Gate leaves and entrance pillars, rendered as a distinct metal element.
   const gateMat=mat('#263746',.42,.65);box(-gateW*.25,bh*.52,plotFront-.04,gateW*.48,bh*.72,.07,gateMat);box(gateW*.25,bh*.52,plotFront-.04,gateW*.48,bh*.72,.07,gateMat);
   [-1,1].forEach(side=>box(side*gateW/2,bh*.58,plotFront,.24,bh*1.16,.24,mat('#b8b3a8')));
  }
  // Driveway from gate to house front; lawn/setback areas remain visible on all sides.
  box(0,-.015,plotFront*.58,Math.min(gateW*.82,w*.58),.07,Math.max(.5,plotFront-front),mat('#a9aaa5',.92),false);
  // Main floor slabs and structural corner piers
  for(let level=0;level<d.floors;level++){
   const base=level*floorH;
   const floorFeature=floorFeatures[String(level)]||{};if(floorFeature.void&&level>0){const holeW=Math.min(w*.88,(floorFeature.balconyWidth||12)*.3),holeD=Math.min(dep*.42,(floorFeature.voidDepth||6)*.3),lowerFeature=floorFeatures[String(level-1)]||{},voidPos=lowerFeature.balconyPosition||floorFeature.balconyPosition||'center',holeX=voidPos==='left'?-w*.25:voidPos==='right'?w*.25:0,leftW=holeX-holeW/2+w/2,rightW=w/2-(holeX+holeW/2);if(leftW>.05)box(-w/2+leftW/2,base+.04,0,leftW,.22,dep+.18,concrete);if(rightW>.05)box(w/2-rightW/2,base+.04,0,rightW,.22,dep+.18,concrete);box(holeX,base+.04,-holeD/2,Math.max(.1,holeW),.22,Math.max(.1,dep-holeD),concrete);}else{box(0,base+.04,0,w+.18,.22,dep+.18,concrete);}
   // rear and side walls; front facade built in segments to leave real openings
   box(0,base+wallH/2,-front, w,wallH,.18,plaster);
   box(-w/2,base+wallH/2,0,.18,wallH,dep,plaster);
   box(w/2,base+wallH/2,0,.18,wallH,dep,plaster);
   // Front facade: door opening at centre on ground floor; windows on both sides
   const doorW=level===0?Math.min(1.25,w*.16):0;
   const winW=Math.min(2.35,w*.24),winH=1.42,winY=base+1.72,doorX=level===0?0:null;
   const openings=[-w*.29,w*.29];
   openings.forEach((cx)=>{
    const ow=winW, sill=base+1.02, top=base+2.52;
    box(cx,base+(sill-base)/2,front,ow,.18,.2,plaster);
    box(cx,base+(wallH-(top-base))/2+((top-base)/2),front,ow,.28,.2,plaster);
    // recessed window frame and glass
    box(cx,winY,front+.035,ow+.14,winH+.14,.10,trim);
    box(cx,winY,front+.095,ow-.12,winH-.12,.035,glass,false);
    box(cx,winY,front+.13,.055,winH-.12,.045,trim);
    box(cx,winY,front+.13,ow-.12,.055,.045,trim);
    box(cx,sill,front+.16,ow+.28,.12,.28,concrete);
   });
   if(level===0){
    // Entry door and side light
    box(0,1.13,front,doorW,2.26,.22,wood);
    box(doorW*.34,1.12,front+.13,.035,2.05,.025,mat('#c5a06b',.3,.55));
    cylinder(doorW*.34,1.05,front+.25,.045,.045,.045,mat('#d5b36e',.25,.7));
   } else {
    // Upper-floor wide sliding door with balcony glazing
    const ff=floorFeatures[String(level)]||{};const doorCenter=ff.balconyPosition==='left'?-w*.25:ff.balconyPosition==='right'?w*.25:0;const bw=Math.min(5.8,w*.56);
    box(doorCenter,winY,front+.04,bw+.16,1.9,.1,trim);box(doorCenter,winY,front+.105,bw,1.72,.035,glass,false);
    box(doorCenter,winY,front+.14,.045,1.72,.035,trim);
   }
   // Side elevation windows on both sides
   [-1,1].forEach(side=>[-dep*.24,dep*.24].forEach(z=>{
    box(side*(w/2+.035),base+1.72,z,.10,1.42,2.05,trim);
    box(side*(w/2+.095),base+1.72,z,.035,1.25,1.87,glass,false);
    box(side*(w/2+.13),base+1.72,z,.04,1.25,.045,trim);
   }));
   // Horizontal facade bands and corner pilasters
   box(0,base+wallH-.06,front+.04,w,.12,.32,trim);
   [-1,1].forEach(s=>box(s*(w/2-.12),base+wallH/2,front+.08,.22,wallH,.22,trim));
  }
  // Roof terrace slab and parapet wall
  box(0,totalH+.08,0,w+.55,.22,dep+.55,concrete);
  const parapet=.85;box(0,totalH+.22+parapet/2,-front-.16,w+.55,parapet,.18,plaster);box(-w/2-.16,totalH+.22+parapet/2,0,.18,parapet,dep+.55,plaster);box(w/2+.16,totalH+.22+parapet/2,0,.18,parapet,dep+.55,plaster);
  // Floor-specific balconies: slab, side returns and glass/metal balustrade.
  Object.entries(floorFeatures).forEach(([floorKey,ff])=>{const level=+floorKey;if(!ff.balcony||level<1||level>=d.floors)return;const bw=Math.min(w*.9,(ff.balconyWidth||12)*scale),rawBd=Math.max(.3,(ff.balconyDepth||5)*scale),type=ff.balconyType||'recessed',bd=type==='recessed'?Math.min(rawBd,dep*.38):Math.min(rawBd,Math.max(0,frontGap-.35)),bx=ff.balconyPosition==='left'?-w/2+bw/2:ff.balconyPosition==='right'?w/2-bw/2:0,by=level*floorH+.18,bz=type==='recessed'?front-bd/2:front+bd/2;if(type==='projecting'&&bd<.1)return;box(bx,by,bz,bw,.22,bd,concrete);const railZ=type==='recessed'?front-bd+.04:front+bd-.04,railY=by+.95;box(bx,railY,railZ,bw,.07,.07,dark);for(let i=0;i<=Math.max(4,Math.round(bw/.28));i++){const px=bx-bw/2+bw*i/Math.max(4,Math.round(bw/.28));box(px,by+.49,railZ,.035,.95,.035,dark)}[-1,1].forEach(side=>{const sx=bx+side*bw/2;box(sx,railY,bz,.07,.07,bd,dark);for(let j=0;j<=4;j++)box(sx,by+.49,bz-bd/2+bd*j/4,.035,.95,.035,dark)});});
  // Open-to-below void: a visible guardrail around the upper-floor opening.
  Object.entries(floorFeatures).forEach(([floorKey,ff])=>{const level=+floorKey;if(!ff.void||level<1||level>=d.floors)return;const holeW=Math.min(w*.88,(ff.balconyWidth||12)*.3),holeD=Math.min(dep*.42,(ff.voidDepth||6)*.3),lowerFeature=floorFeatures[String(level-1)]||{},voidPos=lowerFeature.balconyPosition||ff.balconyPosition||'center',holeX=voidPos==='left'?-w*.25:voidPos==='right'?w*.25:0,hz=front-holeD;const railY=level*floorH+.72;box(holeX,railY,hz,holeW,.06,.06,dark);[-1,1].forEach(side=>box(holeX+side*holeW/2,railY,front-holeD/2,.06,.06,holeD,dark));for(let i=0;i<=10;i++){const px=holeX-holeW/2+holeW*i/10;box(px,level*floorH+.36,hz,.035,.72,.035,dark)}[-1,1].forEach(side=>{const px=holeX+side*holeW/2;for(let j=0;j<=4;j++)box(px,level*floorH+.36,front-holeD+j*holeD/4,.035,.72,.035,dark)})});
  // Roof styling: sloped roof is a pitched pair, flat roof gets a pergola feature
  if(d.roof==='sloped'){
   const roofMat=mat('#4b5664',.7);const a=box(0,totalH+1.02,-dep*.22,w+.9,.18,dep*.62,roofMat);a.rotation.x=-.30;const b=box(0,totalH+1.02,dep*.22,w+.9,.18,dep*.62,roofMat);b.rotation.x=.30;
  }else{
   for(let i=-2;i<=2;i++){box(i*w*.17,totalH+1.12,-front*.55,.12,.12,dep*.68,wood);box(i*w*.17,totalH+1.12,front*.55,.12,.12,dep*.68,wood)}
   for(let z=-2;z<=2;z++){box(-w*.42,totalH+1.12,z*dep*.16,.12,.12,.12,wood);box(w*.42,totalH+1.12,z*dep*.16,.12,.12,.12,wood)}
  }
  // Entry steps, paved path and garden beds
  for(let i=0;i<3;i++)box(0,.10+i*.055,front+1.0+i*.48,Math.min(3.5,w*.38),.16,1.0,concrete);
  box(0,-.005,front+4.4,Math.min(4.2,w*.5),.08,4.2,mat('#b8b4a9',.95),false);
  const soil=mat('#596b4b',1);[-1,1].forEach(s=>box(s*(w*.43),-.015,front+2.2,w*.12,.06,Math.min(3.6,Math.max(.5,frontGap)),soil,false));
  // Low-poly but layered landscaping: trunks, foliage clusters, shrubs
  const trunk=mat('#6b4b32'),leaf1=mat('#496b43',.95),leaf2=mat('#6f8b58',.95);
  function tree(x,z,size=1){cylinder(x,.72*size,z,.13*size,.18*size,1.45*size,trunk,8);const crown=new THREE.Group();for(let i=0;i<5;i++){const geo=new THREE.IcosahedronGeometry(.72*size*(i===0?1:.72),2);const m=new THREE.Mesh(geo,i%2?leaf1:leaf2);m.position.set(x+(i%2-.5)*.38*size,1.55*size+(i%3)*.34*size,z+(i%2-.5)*.28*size);m.castShadow=true;m.receiveShadow=true;crown.add(m)}group.add(crown)}
  tree(-w*.85,front+2.5,.9);tree(w*.85,front+2.7,.82);
  for(let s of [-1,1])for(let i=0;i<4;i++){const x=s*(w*.43),z=front+.8+i*.85;const shrub=new THREE.Mesh(new THREE.SphereGeometry(.34,12,10),i%2?leaf1:leaf2);shrub.position.set(x,.28,z);shrub.scale.set(1,.72,1);shrub.castShadow=true;group.add(shrub)}
  // Exterior wall lights
  const lampMat=new THREE.MeshStandardMaterial({color:'#f4d9a2',emissive:'#ffbf66',emissiveIntensity:.45,roughness:.3});[-w*.39,w*.39].forEach(x=>{box(x,2.1,front+.19,.18,.32,.12,dark);box(x,2.1,front+.27,.12,.23,.05,lampMat,false)});
  // Camera-facing callout labels make important exterior elements easy to identify in 360° orbit.
  function addExteriorTag(text,x,y,z,bg='#173b70'){
   const c=document.createElement('canvas');c.width=512;c.height=112;const ctx=c.getContext('2d');
   ctx.fillStyle=bg;ctx.globalAlpha=.94;ctx.beginPath();ctx.roundRect(8,8,496,96,22);ctx.fill();ctx.globalAlpha=1;
   ctx.font='700  thirtypx Arial';ctx.font='bold 34px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#ffffff';ctx.fillText(text,256,56);
   const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:false}));sprite.position.set(x,y,z);sprite.scale.set(2.55,.56,1);sprite.renderOrder=20;group.add(sprite);
  }
  addExteriorTag('MAIN ENTRY DOOR',0,2.65,front+.72,'#173b70');
  addExteriorTag('FRONT WINDOW',w*.29,3.05,front+.62,'#176b83');
  addExteriorTag('SIDE WINDOW',w/2+.62,2.25,0,'#176b83');
  if(Object.values(floorFeatures).some(f=>f.balcony))addExteriorTag('BALCONY',0,Math.max(4.3,floorH*1.4),front+.9,'#176b62');
  // Camera framing and premium render controls
  camera.position.set(Math.max(w,plotW)*1.75,totalH*1.65+Math.max(plotW,plotD)*.42,Math.max(dep,plotD)*1.85);controls.update();
  const renderNow=()=>renderer.render(scene,camera);
  controls.addEventListener('change',renderNow);
  renderNow();
  sceneDesignKey=designKey;
  sceneApi={renderer,camera,controls,stop(){controls.removeEventListener('change',renderNow);controls.dispose();renderer.dispose();},resize(){const ww=host.clientWidth;if(!ww)return;camera.aspect=ww/height;camera.updateProjectionMatrix();renderer.setSize(ww,height);renderNow()},reset(){camera.position.set(Math.max(w,plotW)*1.75,totalH*1.65+Math.max(plotW,plotD)*.42,Math.max(dep,plotD)*1.85);controls.target.set(0,Math.max(2,d.floors*1.45),0);controls.update();renderNow()}};
  window.addEventListener('resize',sceneApi.resize,{passive:true});
 }catch(err){console.error('BuildVision 3D exterior failed:',err);const detail=err&&err.message?String(err.message):'Unknown error';host.innerHTML='<div class="empty">The 3D model could not start. Check internet access and WebGL support, then refresh. <small style="display:block;margin-top:8px;opacity:.75">Technical detail: '+safe(detail)+'</small></div>'}
}
function generate(){const d=getDesign();if(!validDesign(d)){msg('studioMessage','Please check dimensions. House width and depth must fit inside the plot, and all dimensions must be at least 10 ft.','error');return}const plot=d.plotW*d.plotL,foot=d.houseW*d.houseL,built=foot*d.floors;$('plotArea').textContent=plot.toLocaleString('en-IN');$('builtArea').textContent=built.toLocaleString('en-IN');$('floorCount').textContent=d.floors;$('floorPlan').innerHTML=makePlan(d);$('builtSqft').value=built;if($('studio')?.classList.contains('active')){build3D(d);msg('studioMessage','Your floor-plan dimensions are synced. The 3D exterior is being prepared…','notice')}else{msg('studioMessage','2D preview updated. Open 3D House Studio to generate the exterior.','success')}}
$('generate').addEventListener('click',generate);$('resetCamera').addEventListener('click',()=>sceneApi?.reset());$('saveDesign').addEventListener('click',()=>{const d=getDesign();if(!validDesign(d)){msg('studioMessage','Correct the dimensions before saving.','error');return}save(STORE.design,d);msg('studioMessage','Design saved in this browser.','success')});$('loadDesign').addEventListener('click',()=>{const d=load(STORE.design,null);if(!d){msg('studioMessage','No saved design found on this browser.','warning');return}Object.entries(d).forEach(([k,v])=>{const el=$(''+k);if(el)el.value=v});generate()});
// VERSION 0.4 — editable room layout engine (stored separately to preserve v0.3 data)
const ROOM_STORE='bv04_floorplans_v1';const DOOR_STORE='bv16_door_plans';let doorPlans=load(DOOR_STORE,{});
let floorPlans=load(ROOM_STORE,{}), selectedRoomId=null, roomSceneApi=null, dragState=null;
const FEATURE_STORE='bv07_floor_features';let floorFeatures=load(FEATURE_STORE,{});
function currentFloorFeatures(){return floorFeatures[activeFloorKey()]||{balcony:false,balconyWidth:12,balconyDepth:5,balconyPosition:'center',balconyType:'recessed',void:false,voidDepth:6}}
function fillFloorFeatures(){const f=currentFloorFeatures();$('balconyEnabled').checked=!!f.balcony;$('balconyWidth').value=f.balconyWidth||12;$('balconyDepth').value=f.balconyDepth||5;$('balconyPosition').value=f.balconyPosition||'center';if($('balconyType'))$('balconyType').value=f.balconyType||'recessed';$('voidEnabled').checked=!!f.void;$('voidDepth').value=f.voidDepth||6}
function applyFloorFeatures(){const k=activeFloorKey(),w=+$('designWidth').value||24,bw=Math.max(3,Math.min(w,+$('balconyWidth').value||12)),bd=Math.max(3,Math.min(15,+$('balconyDepth').value||5)),vd=Math.max(3,Math.min(15,+$('voidDepth').value||6));floorFeatures[k]={balcony:$('balconyEnabled').checked,balconyWidth:bw,balconyDepth:bd,balconyPosition:$('balconyPosition').value,balconyType:$('balconyType')?.value||'recessed',void:$('voidEnabled').checked,voidDepth:vd};save(FEATURE_STORE,floorFeatures);save('bv07_shared_house_model',{width:+$('designWidth').value||24,depth:+$('designDepth').value||30,floors:+$('floors').value||1,floorPlans,floorFeatures});renderEditor(false);syncPlanToStudio({refreshExterior:true});msg('featureMessage','Balcony and open-to-below settings saved for '+$('designFloor').selectedOptions[0].text+'. The 3D exterior will use these floor-specific features.','success')}
$('applyFloorFeatures').addEventListener('click',applyFloorFeatures);
const roomPalette={'Bedroom':'#dbeafe','Living':'#fef3c7','Kitchen':'#dcfce7','Dining':'#ffedd5','Bathroom':'#e0f2fe','Utility':'#e2e8f0','Study':'#ede9fe','Pooja':'#fce7f3','Balcony':'#d1fae5','Staircase':'#e5e7eb'};
const INTERIOR_STORE='bv05_interior_settings';const defaultInterior={wallThickness:6,ceilingHeight:10,interiorWall:'#f1eadc',floorFinish:'#d9d5ce',showDoors:'yes',showWindows:'yes',showFurniture:'yes',lightingMode:'day'};let interiorSettings=load(INTERIOR_STORE,defaultInterior),interiorSceneApi=null;
function readInterior(){return {wallThickness:+$('wallThickness').value||6,ceilingHeight:Math.max(8,Math.min(14,+$('ceilingHeight').value||10)),interiorWall:$('interiorWall').value,floorFinish:$('floorFinish').value,showDoors:$('showDoors').value,showWindows:$('showWindows').value,showFurniture:$('showFurniture').value,lightingMode:$('lightingMode').value}}
function fillInterior(){Object.entries(interiorSettings).forEach(([k,v])=>{if($(k))$(k).value=v})}

function activeFloorKey(){return String(+$('designFloor').value||0)}
function roomList(){return floorPlans[activeFloorKey()]||[]}
function ensureRooms(){const w=Math.max(10,+$('designWidth').value||24),d=Math.max(10,+$('designDepth').value||30),k=activeFloorKey();if(!floorPlans[k]||!floorPlans[k].length){const seed=[['Living',0,0,12,12],['Kitchen',12,0,12,8],['Bedroom 1',0,12,12,9],['Bedroom 2',12,12,12,9],['Bathroom',0,21,6,6],['Staircase',12,21,8,9]];floorPlans[k]=seed.map((r,i)=>({id:'r'+k+'_'+i,name:r[0],x:r[1],y:r[2],w:r[3],h:r[4],color:roomPalette[r[0].split(' ')[0]]||'#e2e8f0'}));}floorPlans[k]=floorPlans[k].map(r=>({...r,x:Math.max(0,Math.min(r.x,w-r.w)),y:Math.max(0,Math.min(r.y,d-r.h)),w:Math.min(r.w,w),h:Math.min(r.h,d)}));return floorPlans[k]}
function persistRooms(){save(ROOM_STORE,floorPlans);const floorCount=Math.max(+$('floors').value||1,(+$('designFloor').value||0)+1);$('floors').value=Math.min(3,floorCount);save('bv07_shared_house_model',{width:+$('designWidth').value||24,depth:+$('designDepth').value||30,floors:+$('floors').value||1,floorPlans})}
function syncPlanToStudio({refreshExterior=false}={}){
 const w=Math.max(10,+$('designWidth').value||24),d=Math.max(10,+$('designDepth').value||30);
 $('houseW').value=w;$('houseL').value=d;
 $('builtSqft').value=Math.round(w*d*(+$('floors').value||1));
 save('bv07_shared_house_model',{width:w,depth:d,floors:+$('floors').value||1,floorPlans,floorFeatures});
 if(refreshExterior&&$('studio').classList.contains('active'))generate();
 if($('architect').classList.contains('active'))renderInterior3D();if($('tour')?.classList.contains('active'))renderTour3D();
}
function selectedRoom(){return roomList().find(r=>r.id===selectedRoomId)||null}
function renderEditor(update3d=true){fillFloorFeatures();const w=Math.max(10,+$('designWidth').value||24),d=Math.max(10,+$('designDepth').value||30),rooms=ensureRooms(),overlapIds=new Set(),W=700,H=650,pad=42,scale=Math.min((W-pad*2)/w,(H-pad*2)/d),ox=(W-w*scale)/2,oy=(H-d*scale)/2;for(let i=0;i<rooms.length;i++)for(let j=i+1;j<rooms.length;j++){const a=rooms[i],b=rooms[j];if(Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>0.1&&Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)>0.1){overlapIds.add(a.id);overlapIds.add(b.id)}}let out=`<svg id="roomSvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Editable room layout"><defs><pattern id="planGrid" width="${scale}" height="${scale}" patternUnits="userSpaceOnUse"><path d="M ${scale} 0 L 0 0 0 ${scale}" fill="none" stroke="#dbe3ef" stroke-width="1"/></pattern></defs><rect width="${W}" height="${H}" fill="#f8fafc"/><rect x="${ox}" y="${oy}" width="${w*scale}" height="${d*scale}" fill="url(#planGrid)" stroke="#0f172a" stroke-width="5"/>`;
const ff=currentFloorFeatures();if(ff.void){const vw=Math.min(ff.balconyWidth||12,w)*scale,vh=Math.min(ff.voidDepth||6,d)*scale,vx=ox+(w*scale-vw)/2,vy=oy+d*scale-vh;out+=`<rect x="${vx}" y="${vy}" width="${vw}" height="${vh}" fill="#fff7ed" stroke="#ea580c" stroke-width="3" stroke-dasharray="8 5"/><text x="${vx+vw/2}" y="${vy+vh/2}" text-anchor="middle" dominant-baseline="middle" font-size="13" fill="#c2410c">OPEN TO BELOW</text>`}if(ff.balcony){const bw=Math.min(ff.balconyWidth||12,w)*scale,bd=Math.min(ff.balconyDepth||5,(ff.balconyType||'recessed')==='recessed'?d*.38:15)*scale,bx=ff.balconyPosition==='left'?ox:ff.balconyPosition==='right'?ox+w*scale-bw:ox+(w*scale-bw)/2,by=(ff.balconyType||'recessed')==='recessed'?oy+d*scale-bd:oy+d*scale;out+=`<rect x="${bx}" y="${by}" width="${bw}" height="${bd}" fill="#bbf7d0" stroke="#15803d" stroke-width="3"/><text x="${bx+bw/2}" y="${by+bd/2}" text-anchor="middle" dominant-baseline="middle" font-size="13" fill="#166534">${(ff.balconyType||'recessed')==='recessed'?'RECESSED BALCONY':'PROJECTING BALCONY'}</text>`}rooms.forEach(r=>{const x=ox+r.x*scale,y=oy+r.y*scale,rw=r.w*scale,rh=r.h*scale,sel=r.id===selectedRoomId;out+=`<g data-room="${safe(r.id)}"><rect class="room-shape ${sel?'selected':''} ${overlapIds.has(r.id)?'overlap':''}" x="${x}" y="${y}" width="${rw}" height="${rh}" rx="2" fill="${r.color}" data-room="${safe(r.id)}"/><text class="room-label" x="${x+rw/2}" y="${y+rh/2-4}" text-anchor="middle">${safe(r.name)}</text><text class="room-dims" x="${x+rw/2}" y="${y+rh/2+12}" text-anchor="middle">${r.w} × ${r.h} ft</text>${sel?`<rect class="resize-handle" data-resize="${safe(r.id)}" x="${x+rw-7}" y="${y+rh-7}" width="14" height="14" rx="2"/>`:''}</g>`});out+=`<text x="${W/2}" y="22" text-anchor="middle" font-size="14" fill="#334155">${w} ft × ${d} ft · ${$('designFloor').selectedOptions[0].text}</text><text x="${W/2}" y="${H-12}" text-anchor="middle" font-size="11" fill="#64748b">North / entry orientation can be configured in a future release</text></svg>`;$('editorPlan').innerHTML=out;renderDoorMarkers(ox,oy,scale,rooms);$('roomCount').textContent=rooms.length;$('floorArea').textContent=(w*d).toLocaleString('en-IN');$('usedArea').textContent=rooms.reduce((a,r)=>a+r.w*r.h,0).toLocaleString('en-IN');$('layoutChecks').innerHTML=overlapIds.size?'<span style="color:#b91c1c;font-weight:700">Warning: Some rooms overlap. Move or resize the red-outlined rooms.</span>':'<span style="color:#15803d;font-weight:700">No room overlaps detected. Check circulation, doors and wall thickness with your architect.</span>';const r=selectedRoom();$('roomName').value=r?.name||'';$('roomWidth').value=r?.w||'';$('roomDepth').value=r?.h||'';$('roomColor').value=r?.color||'#dbeafe';bindPlanPointer(ox,oy,scale,w,d);if(update3d){syncPlanToStudio({refreshExterior:true});renderRoom3D(w,d,rooms)}}
function renderDoorMarkers(ox,oy,scale,rooms){
 const svg=$('roomSvg');if(!svg)return;const ns='http://www.w3.org/2000/svg',g=document.createElementNS(ns,'g');g.setAttribute('class','bv16-door-markers');
 (doorPlans[activeFloorKey()]||[]).forEach(d=>{
  const r=rooms.find(x=>x.id===d.roomId);if(!r)return;
  const x=ox+r.x*scale,y=oy+r.y*scale,w=r.w*scale,h=r.h*scale,sz=Math.max(10,Math.min(34,(Number(d.width)||3)*scale)),midX=x+w/2,midY=y+h/2;
  const line=(x1,y1,x2,y2)=>{const e=document.createElementNS(ns,'line');e.setAttribute('x1',x1);e.setAttribute('y1',y1);e.setAttribute('x2',x2);e.setAttribute('y2',y2);e.setAttribute('stroke','#fff');e.setAttribute('stroke-width','6');e.setAttribute('stroke-linecap','square');g.appendChild(e)};
  const leaf=(x1,y1,x2,y2)=>{const e=document.createElementNS(ns,'line');e.setAttribute('x1',x1);e.setAttribute('y1',y1);e.setAttribute('x2',x2);e.setAttribute('y2',y2);e.setAttribute('stroke','#8b5e3c');e.setAttribute('stroke-width','3');g.appendChild(e)};
  const arc=(d)=>{const e=document.createElementNS(ns,'path');e.setAttribute('d',d);e.setAttribute('fill','none');e.setAttribute('stroke','#b77942');e.setAttribute('stroke-width','1.6');g.appendChild(e)};
  if(d.side==='top'){line(midX-sz/2,y,midX+sz/2,y);leaf(midX-sz/2,y,midX-sz/2,y+sz);arc('M '+(midX+sz/2)+' '+y+' A '+sz+' '+sz+' 0 0 1 '+(midX-sz/2)+' '+(y+sz));}
  if(d.side==='bottom'){line(midX-sz/2,y+h,midX+sz/2,y+h);leaf(midX-sz/2,y+h,midX-sz/2,y+h-sz);arc('M '+(midX+sz/2)+' '+(y+h)+' A '+sz+' '+sz+' 0 0 0 '+(midX-sz/2)+' '+(y+h-sz));}
  if(d.side==='left'){line(x,midY-sz/2,x,midY+sz/2);leaf(x,midY-sz/2,x+sz,midY-sz/2);arc('M '+x+' '+(midY+sz/2)+' A '+sz+' '+sz+' 0 0 0 '+(x+sz)+' '+(midY-sz/2));}
  if(d.side==='right'){line(x+w,midY-sz/2,x+w,midY+sz/2);leaf(x+w,midY-sz/2,x+w-sz,midY-sz/2);arc('M '+(x+w)+' '+(midY+sz/2)+' A '+sz+' '+sz+' 0 0 1 '+(x+w-sz)+' '+(midY-sz/2));}
 });
 svg.appendChild(g);
}
function svgPoint(evt){const svg=$('roomSvg'),pt=svg.createSVGPoint();pt.x=evt.clientX;pt.y=evt.clientY;return pt.matrixTransform(svg.getScreenCTM().inverse())}
function bindPlanPointer(ox,oy,scale,boundW,boundH){const svg=$('roomSvg');if(!svg)return;svg.addEventListener('pointerdown',e=>{const hit=e.target.closest('[data-room],[data-resize]');if(!hit)return;const id=hit.getAttribute('data-room')||hit.getAttribute('data-resize'),r=roomList().find(x=>x.id===id);if(!r)return;selectedRoomId=id;const p=svgPoint(e);dragState={id,mode:hit.hasAttribute('data-resize')?'resize':'move',startX:p.x,startY:p.y,x:r.x,y:r.y,w:r.w,h:r.h,scale,boundW,boundH};$('roomName').value=r.name;$('roomWidth').value=r.w;$('roomDepth').value=r.h;$('roomColor').value=r.color;const shape=svg.querySelector(`[data-room="${CSS.escape(id)}"] .room-shape`);if(shape)shape.classList.add('selected');});}
document.addEventListener('pointermove',e=>{if(!dragState)return;const p=svgPoint(e),r=roomList().find(x=>x.id===dragState.id);if(!r)return;const dx=(p.x-dragState.startX)/dragState.scale,dy=(p.y-dragState.startY)/dragState.scale;if(dragState.mode==='move'){r.x=Math.max(0,Math.min(dragState.boundW-r.w,Math.round((dragState.x+dx)*2)/2));r.y=Math.max(0,Math.min(dragState.boundH-r.h,Math.round((dragState.y+dy)*2)/2))}else{r.w=Math.max(3,Math.min(dragState.boundW-r.x,Math.round((dragState.w+dx)*2)/2));r.h=Math.max(3,Math.min(dragState.boundH-r.y,Math.round((dragState.h+dy)*2)/2))}renderEditor(false)});
document.addEventListener('pointerup',()=>{if(dragState){dragState=null;persistRooms();renderEditor(true)}});
$('syncHouseSize').addEventListener('click',()=>{$('designWidth').value=$('houseW').value;$('designDepth').value=$('houseL').value;renderEditor();msg('designerMessage','House dimensions copied from 3D House Studio.','success')});
$('applyToStudio').addEventListener('click',()=>{syncPlanToStudio();document.querySelector('[data-tab="studio"]').click();generate();msg('studioMessage','Shared floor-plan dimensions synchronised with the 3D exterior model. Internal room edits are reflected in the connected interior model.','success')});
$('addRoom').addEventListener('click',()=>{const w=Math.max(10,+$('designWidth').value||24),d=Math.max(10,+$('designDepth').value||30),type=$('newRoomType').value,rooms=ensureRooms(),n=rooms.filter(r=>r.name.startsWith(type)).length+1;const rw=Math.min(type==='Bathroom'?6:10,w),rh=Math.min(type==='Bathroom'?6:8,d);const room={id:'r'+Date.now(),name:type+(n>1?' '+n:''),x:0,y:0,w:rw,h:rh,color:roomPalette[type]||'#e2e8f0'};rooms.push(room);selectedRoomId=room.id;persistRooms();renderEditor();msg('designerMessage','Room added. Drag it into position and adjust its dimensions.','success')});
$('applyRoom').addEventListener('click',()=>{const r=selectedRoom();if(!r){msg('designerMessage','Select a room first.','warning');return}const w=Math.max(10,+$('designWidth').value||24),d=Math.max(10,+$('designDepth').value||30),rw=+$('roomWidth').value,rh=+$('roomDepth').value;if(!Number.isFinite(rw)||!Number.isFinite(rh)||rw<3||rh<3||rw>w||rh>d){msg('designerMessage','Room width and depth must be at least 3 ft and fit inside the house.','error');return}r.name=$('roomName').value.trim()||'Room';r.w=rw;r.h=rh;r.x=Math.min(r.x,w-rw);r.y=Math.min(r.y,d-rh);r.color=$('roomColor').value;persistRooms();renderEditor();msg('designerMessage','Room properties updated and 3D layout refreshed.','success')});
$('addDoor').addEventListener('click',()=>{const r=selectedRoom();if(!r){msg('designerMessage','Select a room before adding a door.','warning');return}const list=doorPlans[activeFloorKey()]||(doorPlans[activeFloorKey()]=[]),side=$('doorSide').value;if(list.some(d=>d.roomId===r.id&&d.side===side)){msg('designerMessage','A door is already marked on that side of this room.','warning');return}list.push({id:'d'+Date.now(),roomId:r.id,side,width:Math.max(2.5,Math.min(4,+$('doorWidth').value||3))});save(DOOR_STORE,doorPlans);renderEditor(false);msg('designerMessage','Door symbol added to '+r.name+'. The 3D walkthrough includes open door leaves.','success')});$('clearDoors').addEventListener('click',()=>{const r=selectedRoom();if(!r)return;doorPlans[activeFloorKey()]=(doorPlans[activeFloorKey()]||[]).filter(d=>d.roomId!==r.id);save(DOOR_STORE,doorPlans);renderEditor(false);msg('designerMessage','Door markers cleared for the selected room.','success')});
$('deleteRoom').addEventListener('click',()=>{if(!selectedRoomId){msg('designerMessage','Select a room to delete.','warning');return}floorPlans[activeFloorKey()]=roomList().filter(r=>r.id!==selectedRoomId);selectedRoomId=null;persistRooms();renderEditor();msg('designerMessage','Selected room deleted.','success')});
$('designFloor').addEventListener('change',()=>{selectedRoomId=null;$('floors').value=Math.max(+$('floors').value||1,(+$('designFloor').value||0)+1);renderEditor();if($('tour')?.classList.contains('active'))renderTour3D()});$('designWidth').addEventListener('change',()=>{renderEditor()});$('designDepth').addEventListener('change',()=>{renderEditor()});
$('autoArrange').addEventListener('click',()=>{const w=Math.max(10,+$('designWidth').value||24),d=Math.max(10,+$('designDepth').value||30),rooms=ensureRooms(),cols=2,rows=Math.ceil(rooms.length/cols),cw=w/cols,ch=d/rows;rooms.forEach((r,i)=>{r.x=(i%cols)*cw;r.y=Math.floor(i/cols)*ch;r.w=cw;r.h=ch});persistRooms();renderEditor();msg('designerMessage','Rooms arranged in a simple two-column grid. Adjust each room for your requirements.','success')});
$('saveRooms').addEventListener('click',()=>{persistRooms();msg('designerMessage','All floor layouts saved in this browser.','success')});$('loadRooms').addEventListener('click',()=>{floorPlans=load(ROOM_STORE,{});selectedRoomId=null;renderEditor();msg('designerMessage','Saved floor layouts loaded from this browser.','success')});
$('downloadPlan').addEventListener('click',()=>{const svg=$('roomSvg');if(!svg){return}const copy=svg.cloneNode(true);copy.setAttribute('xmlns','http://www.w3.org/2000/svg');const blob=new Blob([new XMLSerializer().serializeToString(copy)],{type:'image/svg+xml'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='buildvision-floor-plan.svg';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
function makeSurfaceTexture(THREE,kind='tile',base='#d9d5ce'){
 const c=document.createElement('canvas');c.width=512;c.height=512;const x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,512,512);
 if(kind==='tile'){
  for(let y=0;y<512;y+=128)for(let xx=0;xx<512;xx+=128){x.strokeStyle='rgba(100,105,110,.24)';x.lineWidth=3;x.strokeRect(xx+2,y+2,124,124);x.fillStyle='rgba(255,255,255,.10)';x.fillRect(xx+8,y+8,108,108)}
 }else if(kind==='wood'){
  for(let y=0;y<512;y+=64){x.fillStyle=y%128?'rgba(80,48,24,.10)':'rgba(255,255,255,.10)';x.fillRect(0,y,512,3);for(let xx=(y%128?0:80);xx<512;xx+=160){x.strokeStyle='rgba(75,45,25,.13)';x.beginPath();x.moveTo(xx,y);x.lineTo(xx,y+64);x.stroke()}}
 }else if(kind==='plaster'){
  for(let i=0;i<9000;i++){const v=Math.random()*18;x.fillStyle=`rgba(80,75,65,${Math.random()*.045})`;x.fillRect(Math.random()*512,Math.random()*512,1+v*.05,1+v*.05)}
 }
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
}
function addTextTag(THREE,scene,text,pos,color='#173b70'){
 const c=document.createElement('canvas');c.width=512;c.height=112;const ctx=c.getContext('2d');ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(8,8,496,96,22);ctx.fill();ctx.font='bold 34px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.fillText(text,256,56);const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthTest:false}));s.position.set(...pos);s.scale.set(1.55,.34,1);s.renderOrder=10;scene.add(s);return s;
}
async function renderRoom3D(w,d,rooms){
 const host=$('room3d');if(!host)return;
 try{
  const THREE=await import('three');const {OrbitControls}=await import('three/addons/controls/OrbitControls.js');
  if(roomSceneApi){roomSceneApi.stop();roomSceneApi.renderer.dispose();roomSceneApi=null}host.innerHTML='';
  const scene=new THREE.Scene();scene.background=new THREE.Color('#dce7f0');
  const camera=new THREE.PerspectiveCamera(42,Math.max(1,host.clientWidth)/380,.1,250);
  const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setSize(host.clientWidth||800,380);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;host.appendChild(renderer.domElement);
  const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.08;controls.target.set(w*.15,.8,d*.15);
  scene.add(new THREE.HemisphereLight(0xffffff,0x87909a,1.45));const sun=new THREE.DirectionalLight(0xfff4df,2.3);sun.position.set(w*.8,Math.max(w,d),d*.7);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
  const scale=.3, wallH=2.7, wallT=.10;const floorTex=makeSurfaceTexture(THREE,'tile','#d8d2c8');floorTex.repeat.set(Math.max(1,w/4),Math.max(1,d/4));const floorMat=new THREE.MeshStandardMaterial({map:floorTex,roughness:.72});
  const wallTex=makeSurfaceTexture(THREE,'plaster','#f0eadf');const wallMat=new THREE.MeshStandardMaterial({map:wallTex,roughness:.92,side:THREE.DoubleSide});const trim=new THREE.MeshStandardMaterial({color:'#805c3e',roughness:.55});const glass=new THREE.MeshPhysicalMaterial({color:'#91c9df',roughness:.16,metalness:.05,transparent:true,opacity:.72});
  function box(x,y,z,sx,sy,sz,mat){const o=new THREE.Mesh(new THREE.BoxGeometry(Math.max(.03,sx),Math.max(.03,sy),Math.max(.03,sz)),mat);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);return o}
  box(w*scale/2,-.13,d*scale/2,w*scale+.45,.22,d*scale+.45,new THREE.MeshStandardMaterial({color:'#a9a59c',roughness:.95}));
  rooms.forEach((r,i)=>{
   const x=r.x*scale,z=r.y*scale,rw=r.w*scale,rd=r.h*scale;if(rw<=.1||rd<=.1)return;
   const fm=new THREE.MeshStandardMaterial({map:floorTex,roughness:.72,color:r.color||'#ffffff'});box(x+rw/2,.005,z+rd/2,rw,.06,rd,fm);
   // Raised skirting and four low-cutaway walls keep the room arrangement readable in 3D.
   box(x+rw/2,.09,z,.035,.16,rd,trim);box(x+rw/2,.09,z+rd,.035,.16,rd,trim);box(x,.09,z+rd/2,rw,.16,.035,trim);box(x+rw,.09,z+rd/2,rw,.16,.035,trim);
   const wallH2=2.35, doorW=Math.min(.82,rw*.36), gap=Math.min(.12,wallT);
   const sideW=(rw-doorW)/2;box(x+sideW/2,wallH2/2,z,sideW,wallH2,wallT,wallMat);box(x+rw-sideW/2,wallH2/2,z,sideW,wallH2,wallT,wallMat);box(x+rw/2,wallH2-.18,z,doorW,.36,wallT,wallMat);
   box(x+rw/2,1.02,z+.045,doorW*.88,2.04,.055,trim);box(x+rw/2,1.02,z+.085,doorW*.78,1.92,.025,new THREE.MeshStandardMaterial({color:'#9a704e',roughness:.58}));
   // Rear wall window with frame, sill and glazing.
   box(x+rw/2,wallH2/2,z+rd,rw,wallH2,wallT,wallMat);box(x,wallH2/2,z+rd/2,wallT,wallH2,rd,wallMat);box(x+rw,wallH2/2,z+rd/2,wallT,wallH2,rd,wallMat);
   const ww=Math.min(1.25,rw*.46),wy=1.55,wz=z+rd-.055;box(x+rw/2,wy,wz,ww,.95,.08,trim);box(x+rw/2,wy,wz+.05,ww-.12,.82,.025,glass);box(x+rw/2,wy,wz+.075,.035,.82,.035,trim);box(x+rw/2,wy,wz+.075,ww-.12,.035,.035,trim);box(x+rw/2,.99,wz+.08,ww+.16,.10,.20,new THREE.MeshStandardMaterial({color:'#c6c0b4'}));
   // Furniture with recognisable silhouettes and layered cushions / worktops.
   const name=(r.name||'').toLowerCase();
   if(name.includes('bed')){const bx=x+rw*.5,bz=z+rd*.52;box(bx,.34,bz,Math.min(1.55,rw*.66),.52,Math.min(1.95,rd*.58),new THREE.MeshStandardMaterial({color:'#80634e',roughness:.7}));box(bx,.64,bz,Math.min(1.48,rw*.63),.16,Math.min(1.86,rd*.55),new THREE.MeshStandardMaterial({color:'#f1eee8',roughness:.95}));box(bx-.34,.77,bz-.48,.48,.08,.35,new THREE.MeshStandardMaterial({color:'#c7d7e5'}));box(bx+.34,.77,bz-.48,.48,.08,.35,new THREE.MeshStandardMaterial({color:'#c7d7e5'}));}
   else if(name.includes('living')){const sx=Math.min(1.9,rw*.68);box(x+rw*.5,.35,z+rd*.62,sx,.55,.68,new THREE.MeshStandardMaterial({color:'#657b8c',roughness:.85}));box(x+rw*.5,.65,z+rd*.62,sx,.12,.68,new THREE.MeshStandardMaterial({color:'#d5c9b8'}));box(x+rw*.5,.24,z+rd*.32,Math.min(1.2,rw*.45),.22,.55,new THREE.MeshStandardMaterial({color:'#8a684d'}));}
   else if(name.includes('kitchen')){box(x+rw*.5,.48,z+rd*.17,Math.min(rw*.82,2.2),.9,.55,new THREE.MeshStandardMaterial({color:'#9a7959'}));box(x+rw*.5,.96,z+rd*.17,Math.min(rw*.84,2.25),.10,.59,new THREE.MeshStandardMaterial({color:'#d7d8d5',roughness:.25}));for(let j=0;j<3;j++)box(x+rw*.25+j*.42,.28,z+rd*.17,.025,.45,.56,trim);}
   else if(name.includes('dining')){box(x+rw*.5,.72,z+rd*.5,Math.min(1.4,rw*.55),.12,Math.min(1.1,rd*.42),trim);for(const dx of [-.45,.45])for(const dz of [-.32,.32])box(x+rw*.5+dx,.38,z+rd*.5+dz,.09,.65,.09,trim);}
   else if(name.includes('bath')){box(x+rw*.72,.18,z+rd*.7,.62,.32,.62,new THREE.MeshStandardMaterial({color:'#f7f8f8',roughness:.18}));box(x+rw*.28,.18,z+rd*.68,.32,.32,.32,new THREE.MeshStandardMaterial({color:'#f7f8f8',roughness:.18}));}
   addTextTag(THREE,scene,(r.name||'ROOM').toUpperCase(),[x+rw/2,wallH2+.22,z+rd/2],'#244b78');
  });
  camera.position.set(w*scale*1.18,Math.max(5,w*scale*.9),d*scale*1.22);controls.update();
  let raf;function animate(){raf=requestAnimationFrame(animate);controls.update();renderer.render(scene,camera)}animate();
  roomSceneApi={renderer,stop(){cancelAnimationFrame(raf);controls.dispose()},resize(){if(!host.clientWidth)return;camera.aspect=host.clientWidth/380;camera.updateProjectionMatrix();renderer.setSize(host.clientWidth,380)}};
 }catch(e){console.error('Floor-level 3D failed:',e);host.innerHTML='<div class="empty">The enhanced floor-level 3D preview could not load. Check internet access and WebGL support.</div>'}
}
async function renderInterior3D(){
 const host=$('interior3d');if(!host)return;const w=Math.max(10,+$('designWidth').value||24),d=Math.max(10,+$('designDepth').value||30),rooms=roomList();$('intRooms').textContent=rooms.length;$('intArea').textContent=rooms.reduce((a,r)=>a+r.w*r.h,0).toLocaleString('en-IN')+' sq.ft.';
 try{
  const THREE=await import('three');const {OrbitControls}=await import('three/addons/controls/OrbitControls.js');if(interiorSceneApi){interiorSceneApi.stop();interiorSceneApi.renderer.dispose();interiorSceneApi=null}host.innerHTML='';const cfg=readInterior(),scene=new THREE.Scene();scene.background=new THREE.Color(cfg.lightingMode==='night'?'#172337':cfg.lightingMode==='warm'?'#ead7bd':'#dce7f0');
  const camera=new THREE.PerspectiveCamera(43,Math.max(1,host.clientWidth)/400,.1,300);const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setSize(host.clientWidth||800,400);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.13;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;host.appendChild(renderer.domElement);
  const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.075;controls.target.set(w*.15,.8,d*.15);
  scene.add(new THREE.HemisphereLight(0xffffff,0x77716b,cfg.lightingMode==='night'?.55:1.35));const sun=new THREE.DirectionalLight(cfg.lightingMode==='warm'?0xffd09a:0xffffff,cfg.lightingMode==='night'?1:2.4);sun.position.set(w*.9,20,d*.8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
  const wallH=cfg.ceilingHeight*.3,wallT=cfg.wallThickness/12*.3,wallTexture=makeSurfaceTexture(THREE,'plaster',cfg.interiorWall),tileTexture=makeSurfaceTexture(THREE,'tile',cfg.floorFinish);tileTexture.repeat.set(w/4,d/4);
  const wallMat=new THREE.MeshStandardMaterial({map:wallTexture,roughness:.92,side:THREE.DoubleSide}),floorMat=new THREE.MeshStandardMaterial({map:tileTexture,roughness:.65}),glass=new THREE.MeshPhysicalMaterial({color:'#8ec8df',roughness:.12,metalness:.04,transparent:true,opacity:.66}),wood=new THREE.MeshStandardMaterial({color:'#8b6041',roughness:.58}),metal=new THREE.MeshStandardMaterial({color:'#596875',metalness:.65,roughness:.32});
  const applyInteriorMap=(src,target,repeatX,repeatY)=>{if(!src)return;new THREE.TextureLoader().load(src,t=>{t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repeatX,repeatY);t.anisotropy=renderer.capabilities.getMaxAnisotropy();target.map=t;target.needsUpdate=true},undefined,e=>console.warn('Interior texture failed',e))};applyInteriorMap(bv13WallTextureSource,wallMat,2,2);applyInteriorMap(bv13FloorTextureSource,floorMat,Math.max(1,w/3),Math.max(1,d/3));
  function box(x,y,z,sx,sy,sz,mat){const o=new THREE.Mesh(new THREE.BoxGeometry(Math.max(.035,sx),Math.max(.035,sy),Math.max(.035,sz)),mat);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);return o}
  box(w*.15,-.13,d*.15,w*.3+.5,.22,d*.3+.5,new THREE.MeshStandardMaterial({color:'#aaa69d',roughness:.9}));
  rooms.forEach((r,i)=>{const x=r.x*.3,z=r.y*.3,rw=r.w*.3,rd=r.h*.3;if(rw<=.1||rd<=.1)return;box(x+rw/2,.01,z+rd/2,rw,.07,rd,floorMat);
   // Room partitions, visible door frames, glazed window assemblies and skirting.
   if(cfg.showDoors==='yes'){const dw=Math.min(.85,rw*.32);box(x+rw/2-dw/2,wallH/2,z,rw/2-dw/2,wallH,wallT,wallMat);box(x+rw/2+dw/2,wallH/2,z,rw/2-dw/2,wallH,wallT,wallMat);box(x+rw/2,wallH-.16,z,dw,.32,wallT,wallMat);box(x+rw/2,wallH*.38,z+.05,dw*.88,wallH*.76,.06,wood);box(x+rw/2+dw*.28,wallH*.38,z+.1,.035,.035,.035,metal)}else box(x+rw/2,wallH/2,z,rw,wallH,wallT,wallMat);
   box(x+rw/2,wallH/2,z+rd,rw,wallH,wallT,wallMat);box(x,wallH/2,z+rd/2,wallT,wallH,rd,wallMat);box(x+rw,wallH/2,z+rd/2,wallT,wallH,rd,wallMat);
   if(cfg.showWindows==='yes'){const ww=Math.min(1.2,rw*.45),wy=wallH*.58;box(x+rw/2,wy,z+rd-.04,ww,.95,.08,metal);box(x+rw/2,wy,z+rd+.01,ww-.1,.82,.025,glass);box(x+rw/2,wy,z+rd+.035,.035,.82,.035,metal);box(x+rw/2,wy,z+rd+.035,ww-.1,.035,.035,metal);box(x+rw/2,wy-.52,z+rd+.07,ww+.16,.09,.18,new THREE.MeshStandardMaterial({color:'#d0c8bb'}))}
   if(cfg.showFurniture==='yes'){const n=(r.name||'').toLowerCase();if(n.includes('bed')){const bx=x+rw*.5,bz=z+rd*.55;box(bx,.32,bz,Math.min(1.55,rw*.65),.48,Math.min(1.95,rd*.58),wood);box(bx,.59,bz,Math.min(1.5,rw*.64),.12,Math.min(1.9,rd*.56),new THREE.MeshStandardMaterial({color:'#f1eee8'}));box(bx-.32,.7,bz-.48,.48,.07,.34,new THREE.MeshStandardMaterial({color:'#c8d7e4'}));box(bx+.32,.7,bz-.48,.48,.07,.34,new THREE.MeshStandardMaterial({color:'#c8d7e4'}))}else if(n.includes('living')){const sw=Math.min(1.9,rw*.68);box(x+rw*.5,.32,z+rd*.62,sw,.5,.68,new THREE.MeshStandardMaterial({color:'#667e8d'}));box(x+rw*.5,.6,z+rd*.62,sw,.12,.68,new THREE.MeshStandardMaterial({color:'#d7cbb9'}));box(x+rw*.5,.22,z+rd*.32,Math.min(1.3,rw*.45),.2,.55,wood)}else if(n.includes('kitchen')){box(x+rw*.5,.45,z+rd*.17,Math.min(rw*.82,2.3),.82,.55,wood);box(x+rw*.5,.89,z+rd*.17,Math.min(rw*.84,2.35),.09,.59,new THREE.MeshStandardMaterial({color:'#d9dcde',roughness:.22}));box(x+rw*.5,.97,z+rd*.17,.34,.035,.28,metal)}else if(n.includes('dining')){box(x+rw*.5,.68,z+rd*.5,Math.min(1.4,rw*.55),.12,Math.min(1.1,rd*.42),wood);for(const dx of [-.4,.4])for(const dz of [-.3,.3])box(x+rw*.5+dx,.34,z+rd*.5+dz,.08,.58,.08,wood)}else if(n.includes('bath')){box(x+rw*.7,.18,z+rd*.68,.58,.32,.58,new THREE.MeshStandardMaterial({color:'#f8f9fa',roughness:.16}));box(x+rw*.28,.16,z+rd*.68,.3,.3,.3,new THREE.MeshStandardMaterial({color:'#f8f9fa',roughness:.16}));box(x+rw*.7,.36,z+rd*.68,.52,.06,.52,glass)}}
   const skirting=new THREE.MeshStandardMaterial({color:'#b9aa98',roughness:.7});box(x+rw/2,.10,z+rd,.04,.18,rd,skirting);box(x,.10,z+rd/2,rw,.18,.04,skirting);
  });
  addTextTag(THREE,scene,'DOOR / ENTRY',[w*.15,wallH+.2,.2]);addTextTag(THREE,scene,'WINDOWS',[w*.3,wallH+.25,d*.3],'#176b83');
  camera.position.set(w*.3*1.3,Math.max(5,wallH*2.8),d*.3*1.35);controls.update();let raf;function animate(){raf=requestAnimationFrame(animate);controls.update();renderer.render(scene,camera)}animate();
  interiorSceneApi={renderer,stop(){cancelAnimationFrame(raf);controls.dispose()},resize(){if(!host.clientWidth)return;camera.aspect=host.clientWidth/400;camera.updateProjectionMatrix();renderer.setSize(host.clientWidth,400)}};
 }catch(e){console.error('Interior 360 failed:',e);host.innerHTML='<div class="empty">Interior preview could not load. Check internet access and browser WebGL support.</div>'}
}
let tourSceneApi=null,tourRoomIndex=0,tourRoomsCache=[],tourKeys={},tourPointerLocked=false;
let tourImportedRoots=[],tourImportedModels=[],tourObjectUrls=[],tourWallMap=null,tourFloorMap=null,tourWallMaterial=null,tourFloorMaterials=[],tourAssetLoadCount=0;
let bv13WallTextureSource=null,bv13FloorTextureSource=null;
const BV_ASSET_LIBRARY_KEY='bv14_asset_library',BV_PLACEMENTS_KEY='bv14_asset_placements';
let bvAssetLibrary=load(BV_ASSET_LIBRARY_KEY,[]),bvAssetPlacements=load(BV_PLACEMENTS_KEY,[]);
function updateTourRoomOptions(){const sel=$('tourRoomSelect');if(!sel)return;const count=Math.max(1,Math.min(3,+$('floors').value||1)),active=$('designFloor').value;for(let floor=0;floor<count;floor++){$('designFloor').value=String(floor);ensureRooms();} $('designFloor').value=active;save(ROOM_STORE,floorPlans);const all=[];for(let floor=0;floor<count;floor++){(floorPlans[String(floor)]||[]).forEach((r,i)=>all.push({...r,_floor:floor,_index:i}));}tourRoomsCache=all;sel.innerHTML='<option value="outside">Outside · full exterior</option>'+all.map(r=>'<option value="'+r._floor+':'+r._index+'">Floor '+(r._floor+1)+' · '+safe(r.name)+'</option>').join('');sel.value='outside';}
async function renderTour3D(){
 const host=$('tour3d');if(!host)return;updateTourRoomOptions();const rooms=tourRoomsCache;if(!rooms.length){host.innerHTML='<div class="empty">Add rooms in Floor Plan Designer to start your home tour.</div>';return}
 try{
  const THREE=await import('three');
  const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');const {OrbitControls}=await import('three/addons/controls/OrbitControls.js');
  if(tourSceneApi){tourSceneApi.stop();tourSceneApi.renderer.dispose();tourSceneApi=null}
  tourImportedRoots=[];tourFloorMaterials=[];host.innerHTML='';const scene=new THREE.Scene();scene.background=new THREE.Color('#b9cbd6');scene.fog=new THREE.Fog('#b9cbd6',18,42);
  const houseW=Math.max(10,+$('designWidth').value||24),houseD=Math.max(10,+$('designDepth').value||30),scale=.3048,walkPlotW=Math.max(10,+$('plotW').value||houseW+8)*scale,walkPlotD=Math.max(10,+$('plotL').value||houseD+8)*scale,wallH=2.85,wallT=.13,floorHeight=3.15;
  const camera=new THREE.PerspectiveCamera(76,Math.max(1,host.clientWidth)/500,.05,100);camera.position.set(0,1.62,0);
  const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setSize(host.clientWidth||900,500);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;host.appendChild(renderer.domElement);
  scene.add(new THREE.HemisphereLight(0xfff7e9,0x77716a,1.25));const sun=new THREE.DirectionalLight(0xffedda,2.35);sun.position.set(-5,9,6);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);sun.shadow.camera.near=.5;sun.shadow.camera.far=35;scene.add(sun);
  const warm=new THREE.PointLight(0xffd49a,.7,16);warm.position.set(0,2.45,0);scene.add(warm);
  const fillLight=new THREE.DirectionalLight(0xffffff,.55);fillLight.position.set(5,4,-4);scene.add(fillLight);
  const wallTex=makeSurfaceTexture(THREE,'plaster',interiorSettings.interiorWall||'#eee8dc');const wallMat=new THREE.MeshStandardMaterial({map:wallTex,roughness:.88});tourWallMaterial=wallMat;tourFloorMaterials=[];
  const loadTourMap=(src,target,rx=2,ry=2)=>{if(!src)return;new THREE.TextureLoader().load(src,t=>{t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=renderer.capabilities.getMaxAnisotropy();target.map=t;target.needsUpdate=true},undefined,e=>console.warn('Home Tour texture failed',e))};loadTourMap(bv13WallTextureSource,wallMat,2,2);const trim=new THREE.MeshStandardMaterial({color:'#f8f6f0',roughness:.72});const wood=new THREE.MeshStandardMaterial({color:'#80583b',roughness:.55});const darkWood=new THREE.MeshStandardMaterial({color:'#51392b',roughness:.58});const glass=new THREE.MeshPhysicalMaterial({color:'#9acfe4',roughness:.12,metalness:.04,transparent:true,opacity:.58});const metal=new THREE.MeshStandardMaterial({color:'#87949b',metalness:.65,roughness:.28});
  let roomYOffset=0;const boxes=[];function box(x,y,z,sx,sy,sz,mat,shadow=true){const o=new THREE.Mesh(new THREE.BoxGeometry(Math.max(.025,sx),Math.max(.025,sy),Math.max(.025,sz)),mat);o.position.set(x,y+roomYOffset,z);o.castShadow=shadow;o.receiveShadow=true;scene.add(o);boxes.push(o);return o}
  const tourDoorRuntime=[];
  const roomRects=rooms.map((r,i)=>({r,i,floor:r._floor||0,roomIndex:r._index??i,floorY:(r._floor||0)*floorHeight,x0:-houseW*scale/2+r.x*scale,x1:-houseW*scale/2+(r.x+r.w)*scale,z0:-houseD*scale/2+r.y*scale,z1:-houseD*scale/2+(r.y+r.h)*scale}));
  const floorMatBase=new THREE.MeshStandardMaterial({color:interiorSettings.floorFinish||'#d6d0c6',roughness:.58});
  roomRects.forEach(({r,x0,x1,z0,z1,floorY},i)=>{roomYOffset=floorY;const rw=Math.max(.2,x1-x0),rd=Math.max(.2,z1-z0);const tex=makeSurfaceTexture(THREE,'tile',interiorSettings.floorFinish||'#d6d0c6');tex.repeat.set(Math.max(1,rw/1.5),Math.max(1,rd/1.5));const fm=new THREE.MeshStandardMaterial({map:tex,roughness:.58});tourFloorMaterials.push(fm);loadTourMap(bv13FloorTextureSource,fm,Math.max(1,rw/1.5),Math.max(1,rd/1.5));box((x0+x1)/2,-.09,(z0+z1)/2,rw,.18,rd,fm,false);box((x0+x1)/2,wallH+.08,(z0+z1)/2,rw,.16,rd,trim,false);
   // Four wall sides with a doorway opening. Room boundaries remain walkable only where another room joins.
   const roomFloor=Number(r._floor)||0,roomIndex=Number(r._index??i)||0;
   const doorSpec=(doorPlans[String(roomFloor)]||[]).find(q=>q.roomId===r.id);
   const explicitGap=Math.min(1.22,Math.max(.76,(Number(doorSpec?.width)||3)*scale));
   function wallX(z,side){
    const neighbour=roomRects.find(q=>q.floor===roomFloor&&q.roomIndex!==roomIndex&&Math.abs((side==='top'?q.z1:q.z0)-z)<.06&&Math.min(x1,q.x1)-Math.max(x0,q.x0)>.9);
    let opening=null;
    if(doorSpec?.side===side)opening={center:(x0+x1)/2,gap:explicitGap,owner:true};
    else if(neighbour){const lo=Math.max(x0,neighbour.x0),hi=Math.min(x1,neighbour.x1);opening={center:(lo+hi)/2,gap:Math.min(.92,hi-lo-.12),owner:roomIndex<neighbour.roomIndex};}
    if(!opening||opening.gap<.65){box((x0+x1)/2,wallH/2,z,rw,wallH,wallT,wallMat);return;}
    const door=opening.center,gap=opening.gap,left=door-gap/2-x0,right=x1-(door+gap/2);
    if(left>.08)box(x0+left/2,wallH/2,z,left,wallH,wallT,wallMat);
    if(right>.08)box(door+gap/2+right/2,wallH/2,z,right,wallH,wallT,wallMat);
    box(door,wallH-.13,z,gap,.26,wallT,wallMat);
    box(door-gap/2+.045,1.04,z,.07,2.08,.16,darkWood);box(door+gap/2-.045,1.04,z,.07,2.08,.16,darkWood);
    if(opening.owner){const hinge=new THREE.Group();hinge.position.set(door-gap/2+.045,0,z);const leaf=new THREE.Mesh(new THREE.BoxGeometry(Math.max(.08,gap-.09),2.04,.055),wood);leaf.position.set((gap-.09)/2,1.02,0);leaf.castShadow=true;leaf.receiveShadow=true;hinge.add(leaf);scene.add(hinge);tourDoorRuntime.push({floor:roomFloor,roomId:r.id,axis:'z',x:door,z,gap,hinge,open:false,sign:side==='top'?-1:1});}
    box(door,2.08,z,gap,.08,.16,trim);
   }
   function wallZ(x,side){
    const neighbour=roomRects.find(q=>q.floor===roomFloor&&q.roomIndex!==roomIndex&&Math.abs((side==='left'?q.x1:q.x0)-x)<.06&&Math.min(z1,q.z1)-Math.max(z0,q.z0)>.9);
    let opening=null;
    if(doorSpec?.side===side)opening={center:(z0+z1)/2,gap:explicitGap,owner:true};
    else if(neighbour){const lo=Math.max(z0,neighbour.z0),hi=Math.min(z1,neighbour.z1);opening={center:(lo+hi)/2,gap:Math.min(.92,hi-lo-.12),owner:roomIndex<neighbour.roomIndex};}
    if(!opening||opening.gap<.65){box(x,wallH/2,(z0+z1)/2,wallT,wallH,rd,wallMat);return;}
    const door=opening.center,gap=opening.gap,front=door-gap/2-z0,back=z1-(door+gap/2);
    if(front>.08)box(x,wallH/2,z0+front/2,wallT,wallH,front,wallMat);
    if(back>.08)box(x,wallH/2,door+gap/2+back/2,wallT,wallH,back,wallMat);
    box(x,wallH-.13,door,wallT,.26,gap,wallMat);
    box(x,1.04,door-gap/2+.045,.16,2.08,.07,darkWood);box(x,1.04,door+gap/2-.045,.16,2.08,.07,darkWood);
    if(opening.owner){const hinge=new THREE.Group();hinge.position.set(x,0,door-gap/2+.045);const leaf=new THREE.Mesh(new THREE.BoxGeometry(.055,2.04,Math.max(.08,gap-.09)),wood);leaf.position.set(0,1.02,(gap-.09)/2);leaf.castShadow=true;leaf.receiveShadow=true;hinge.add(leaf);scene.add(hinge);tourDoorRuntime.push({floor:roomFloor,roomId:r.id,axis:'x',x,z:door,gap,hinge,open:false,sign:side==='left'?1:-1});}
   }
   wallX(z0,'top');wallX(z1,'bottom');wallZ(x0,'left');wallZ(x1,'right');
   // Basic room-specific furnishings, placed clear of the walking centre where possible.
   const nm=(r.name||'').toLowerCase(),cx=(x0+x1)/2,cz=(z0+z1)/2;
   if(nm.includes('bed')){box(cx,.34,cz-.25,Math.min(1.75,rw*.58),.48,Math.min(2.05,rd*.48),darkWood);box(cx,.62,cz-.25,Math.min(1.68,rw*.56),.12,Math.min(1.98,rd*.46),new THREE.MeshStandardMaterial({color:'#f0eee8',roughness:.95}));box(cx-.34,.72,cz-.85,.45,.08,.32,new THREE.MeshStandardMaterial({color:'#c7d5df'}));box(cx+.34,.72,cz-.85,.45,.08,.32,new THREE.MeshStandardMaterial({color:'#c7d5df'}));}
   else if(nm.includes('living')){box(cx,.36,cz-.45,Math.min(2.1,rw*.65),.55,.72,new THREE.MeshStandardMaterial({color:'#687d89',roughness:.9}));box(cx,.66,cz-.45,Math.min(2.05,rw*.64),.12,.7,new THREE.MeshStandardMaterial({color:'#d8c9b6'}));box(cx,.24,cz+.45,Math.min(1.35,rw*.48),.22,.55,wood);}
   else if(nm.includes('kitchen')){box(cx,.48,cz-.48,Math.min(2.3,rw*.75),.9,.58,wood);box(cx,.96,cz-.48,Math.min(2.35,rw*.76),.09,.62,new THREE.MeshStandardMaterial({color:'#e6e7e5',roughness:.22}));}
   else if(nm.includes('dining')){box(cx,.72,cz,Math.min(1.55,rw*.58),.13,Math.min(1.15,rd*.42),wood);for(const dx of [-.48,.48])for(const dz of [-.32,.32])box(cx+dx,.38,cz+dz,.09,.65,.09,wood)}
   else if(nm.includes('bath')){box(cx+.35,.2,cz-.3,.72,.36,.72,new THREE.MeshStandardMaterial({color:'#f5f7f8',roughness:.16}));box(cx-.38,.18,cz-.3,.35,.32,.35,new THREE.MeshStandardMaterial({color:'#f5f7f8',roughness:.16}));box(cx+.35,.42,cz-.3,.62,.06,.62,glass);}
   // Higher-detail room dressing: headboard, cushions, wardrobe, upper cabinets and warm practical lighting.
   if(nm.includes('bed')){box(cx,.78,cz-.25,Math.min(1.82,rw*.6),.82,.10,wood);box(cx-.7,.78,cz-.25,.08,.76,.08,metal);box(cx+.7,.78,cz-.25,.08,.76,.08,metal);box(cx,.24,cz+Math.min(1.05,rd*.3),.75,.42,.42,darkWood);}
   if(nm.includes('living')){for(const dx of [-.55,.55]){box(cx+dx,.78,cz-.45,.46,.16,.48,new THREE.MeshStandardMaterial({color:'#d9c7ae',roughness:.96}));}box(cx,.72,cz-.84,Math.min(1.65,rw*.5),.12,.12,darkWood);box(cx,.34,cz+.02,Math.min(1.2,rw*.42),.08,.5,new THREE.MeshStandardMaterial({color:'#8b6b4f',roughness:.35}));}
   if(nm.includes('kitchen')){box(cx,.48,cz+.25,Math.min(2.15,rw*.68),.82,.42,new THREE.MeshStandardMaterial({color:'#d7d0c4',roughness:.65}));box(cx,.96,cz+.25,Math.min(2.2,rw*.7),.08,.46,new THREE.MeshStandardMaterial({color:'#e9e9e6',roughness:.2}));box(cx,.98,cz-.78,Math.min(1.95,rw*.65),.78,.28,new THREE.MeshStandardMaterial({color:'#b9a58c',roughness:.55}));box(cx,.58,cz-.46,.42,.035,.25,metal);}
   // v0.17: interpret a room named Staircase as a real two-flight stair, not furniture.
   if(nm.includes('stair') && (Number(r._floor)||0) < (Number($('floors').value)||1)-1){
    const stairWood=new THREE.MeshStandardMaterial({color:'#98704f',roughness:.78});
    const stairRail=new THREE.MeshStandardMaterial({color:'#4c5962',metalness:.58,roughness:.34});
    const flightW=Math.min(.92,rw*.38),run=Math.min(rd*.82,2.55),tread=run/9,rise=floorHeight/18;
    const zStart=z0+(rd-run)/2,zEnd=zStart+run,xA=x0+rw*.27,xB=x0+rw*.73;
    for(let n=0;n<9;n++){
     const h=(n+1)*rise,z=zStart+(n+.5)*tread;
     box(xA,h/2,z,flightW,h,tread*.98,stairWood);
     const h2=(n+10)*rise,z2=zEnd-(n+.5)*tread;
     box(xB,h2/2,z2,flightW,h2,tread*.98,stairWood);
    }
    // Mid-landing turns the first flight back toward the upper floor.
    box((xA+xB)/2,floorHeight/2,zEnd-.04,rw*.88,.16,Math.min(.62,rd*.22),stairWood);
    // Guard rails and handrails along both flights.
    const postCount=7,railY1=rise*4.5+.98,railY2=rise*13.5+.98,railLen=run*.92;
    for(let n=0;n<=postCount;n++){
     const t=n/postCount,za=zStart+t*run,zb=zEnd-t*run;
     const ya=rise*(t*9)+.48,yb=rise*(9+t*9)+.48;
     box(xA-flightW*.55,ya,za,.045,.92,.045,stairRail);
     box(xB+flightW*.55,yb,zb,.045,.92,.045,stairRail);
    }
    const handA=box(xA-flightW*.55,railY1,(zStart+zEnd)/2,.055,.055,railLen,stairRail);handA.rotation.x=-Math.atan((rise*9)/run);
    const handB=box(xB+flightW*.55,railY2,(zStart+zEnd)/2,.055,.055,railLen,stairRail);handB.rotation.x=Math.atan((rise*9)/run);
    // Clear the central walking route around the stair footprint.
   }
   // Room-specific warm ceiling fixture with emissive diffuser.
   const ceilingLamp=new THREE.Mesh(new THREE.CylinderGeometry(.22,.28,.045,24),new THREE.MeshStandardMaterial({color:'#fff4d9',emissive:'#ffcf82',emissiveIntensity:.65,roughness:.3}));ceilingLamp.position.set(cx,wallH-.12+floorY,cz);scene.add(ceilingLamp);const roomLight=new THREE.PointLight(0xffdfb5,.42,Math.max(5,Math.max(rw,rd)*2.2));roomLight.position.set(cx,wallH-.35+floorY,cz);scene.add(roomLight);
   // Window assembly on the outer-facing rear wall, with a sill and glazing.
   const ww=Math.min(1.35,rd*.34),winZ=z0+rd*.25;box(x0+.025,1.72,winZ,.08,1.02,ww,darkWood);box(x0+.075,1.72,winZ,.025,.88,ww*.88,glass);box(x0+.095,1.72,winZ,.04,.9,.045,metal);box(x0+.12,1.16,winZ,.22,.11,ww+.12,wood);box(x0+.02,1.72,winZ-ww*.55,.06,1.04,.12,new THREE.MeshStandardMaterial({color:'#d9d0c3',roughness:.96}));box(x0+.02,1.72,winZ+ww*.55,.06,1.04,.12,new THREE.MeshStandardMaterial({color:'#d9d0c3',roughness:.96}));
   // v0.21: room names are shown in the walkthrough HUD, not floating above rooms.
  });
  roomYOffset=0;
  // Ground plane outside the floor plan for natural light spill at openings.
  const plotWidth=Math.max(10,+$('plotW').value||houseW+8)*scale,plotDepth=Math.max(10,+$('plotL').value||houseD+8)*scale;const ground=new THREE.Mesh(new THREE.PlaneGeometry(plotWidth*1.8,plotDepth*1.8),new THREE.MeshStandardMaterial({color:'#b8b7ad',roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.y=-.22;ground.receiveShadow=true;scene.add(ground);const boundaryType=$('boundaryType')?.value||'wall',fenceMat=new THREE.MeshStandardMaterial({color:boundaryType==='fence'?'#354657':'#d3d0c8',roughness:.9,metalness:boundaryType==='fence'?.35:0}),fenceH=Math.max(.45,Math.min(3,(+$('boundaryHeight')?.value||5)*scale)),gateW=Math.min(plotWidth*.7,Math.max(1.8,(+$('gateWidth')?.value||12)*scale));const gateMat=new THREE.MeshStandardMaterial({color:'#3c4854',metalness:.65,roughness:.35});if(boundaryType!=='none'){box(-plotWidth/2,fenceH/2,0,.12,fenceH,plotDepth,fenceMat);box(plotWidth/2,fenceH/2,0,.12,fenceH,plotDepth,fenceMat);box(0,fenceH/2,-plotDepth/2,plotWidth,fenceH,.12,fenceMat);box(-(plotWidth-gateW)/4,fenceH/2,plotDepth/2,(plotWidth-gateW)/2,fenceH,.12,fenceMat);box((plotWidth-gateW)/4,fenceH/2,plotDepth/2,(plotWidth-gateW)/2,fenceH,.12,fenceMat);box(-gateW/4,fenceH/2,plotDepth/2,gateW/2,fenceH*.72,.08,gateMat);box(gateW/4,fenceH/2,plotDepth/2,gateW/2,fenceH*.72,.08,gateMat);}
  // Full exterior shell matching the first-page house dimensions and storey count.
  const extW=houseW*scale,extD=houseD*scale,front=extD/2,back=-extD/2,extFloors=Math.max(1,Math.min(3,+$('floors').value||1));
  const extWall=new THREE.MeshStandardMaterial({color:$('wallColor')?.value||'#e7e1d7',roughness:.88}),extTrim=new THREE.MeshStandardMaterial({color:$('trimColor')?.value||'#f5f1e8',roughness:.65}),extGlass=new THREE.MeshPhysicalMaterial({color:'#9acfe4',roughness:.12,metalness:.04,transparent:true,opacity:.62}),extDark=new THREE.MeshStandardMaterial({color:'#334454',metalness:.42,roughness:.38});
  for(let level=0;level<extFloors;level++){
    const base=level*floorHeight,doorW=level===0?Math.min(1.18,extW*.18):0,sideW=(extW-doorW)/2;
    box(0,base+.035,0,extW+.16,.18,extD+.16,trim,false);box(0,base+wallH/2,back,extW,wallH,.16,extWall);box(-extW/2,base+wallH/2,0,.16,wallH,extD,extWall);box(extW/2,base+wallH/2,0,.16,wallH,extD,extWall);
    if(level===0){box(-doorW/2-sideW/2,base+wallH/2,front,sideW,wallH,.16,extWall);box(doorW/2+sideW/2,base+wallH/2,front,sideW,wallH,.16,extWall);box(0,base+wallH-.12,front,doorW,.24,.16,extWall);box(-doorW/2+.035,base+1.05,front+.38,.07,2.1,doorW,wood);}
    else{box(0,base+wallH/2,front,extW,wallH,.16,extWall);const ff=floorFeatures[String(level)]||{};if(ff.balcony){const bw=Math.min(extW*.88,(ff.balconyWidth||12)*scale),bd=Math.min((ff.balconyDepth||5)*scale,extD*.38),bx=ff.balconyPosition==='left'?-extW/2+bw/2:ff.balconyPosition==='right'?extW/2-bw/2:0,bz=front-bd/2;box(bx,base+.12,bz,bw,.2,bd,trim);box(bx,base+1.05,front-bd+.04,bw,.07,.07,extDark);for(let n=0;n<=Math.max(4,Math.round(bw/.3));n++){const xx=bx-bw/2+bw*n/Math.max(4,Math.round(bw/.3));box(xx,base+.58,front-bd+.04,.035,.95,.035,extDark)}box(bx,base+1.65,front+.08,bw*.8,1.65,.035,extGlass);}}
    for(const x of [-extW*.29,extW*.29]){box(x,base+1.7,front+.03,Math.min(1.15,extW*.22),1.25,.06,extTrim);box(x,base+1.7,front+.07,Math.min(1.02,extW*.20),1.1,.025,extGlass);}
    for(const side of [-1,1])for(const z of [-extD*.25,extD*.25]){box(side*(extW/2+.025),base+1.7,z,.06,1.25,1.25,extTrim);box(side*(extW/2+.06),base+1.7,z,.025,1.1,1.1,extGlass);}
    box(0,base+wallH-.07,front+.04,extW,.12,.24,extTrim);
  }
  box(0,extFloors*floorHeight+.12,0,extW+.45,.22,extD+.45,trim);box(0,extFloors*floorHeight+.55,back-.18,extW+.4,.86,.14,extWall);box(-extW/2-.18,extFloors*floorHeight+.55,0,.14,.86,extD+.4,extWall);box(extW/2+.18,extFloors*floorHeight+.55,0,.14,.86,extD+.4,extWall);if($('roof')?.value==='sloped'){const roofA=box(0,extFloors*floorHeight+1.02,-extD*.22,extW+.9,.18,extD*.62,new THREE.MeshStandardMaterial({color:'#4b5664',roughness:.7}));roofA.rotation.x=-.3;const roofB=box(0,extFloors*floorHeight+1.02,extD*.22,extW+.9,.18,extD*.62,new THREE.MeshStandardMaterial({color:'#4b5664',roughness:.7}));roofB.rotation.x=.3;}
  for(let n=0;n<3;n++)box(0,.08+n*.05,front+.8+n*.32,Math.min(1.8,extW*.42),.13,.65,trim);
  box(0,-.005,plotDepth*.32,Math.min(gateW*.78,extW*.7),.05,Math.max(.5,plotDepth*.36-front),new THREE.MeshStandardMaterial({color:'#a9aaa5',roughness:.92}),false);
  // User-imported GLB furniture/fixtures and image-based wall/floor finishes.
  const gltfLoader=new GLTFLoader();
  function reportAsset(message,isError=false){const el=$('tourAssetMessage');if(el){el.textContent=message;el.style.color=isError?'#b42318':'#536579'}}
  function addImportedModel(source,label='Imported model',placement={}){
   return new Promise((resolve,reject)=>gltfLoader.load(source,gltf=>{
    const root=gltf.scene;root.updateMatrixWorld(true);const bounds=new THREE.Box3().setFromObject(root);const size=bounds.getSize(new THREE.Vector3());const maxDim=Math.max(size.x,size.y,size.z)||1;const target=1.65;const factor=Math.min(2.2,Math.max(.12,target/maxDim))*(Number(placement.scale)||1);root.scale.setScalar(factor);root.updateMatrixWorld(true);const scaled=new THREE.Box3().setFromObject(root);const center=scaled.getCenter(new THREE.Vector3());root.position.x-=center.x;root.position.z-=center.z;root.position.y-=scaled.min.y;
    const requestedRoom=Number(placement.roomIndex??tourRoomIndex)||0,requestedFloor=Number(placement.floor)||0,current=roomRects.find(q=>q.floor===requestedFloor&&q.roomIndex===requestedRoom)||roomRects[Math.max(0,Math.min(roomRects.length-1,requestedRoom))];if(!current){reject(new Error('No room is available for this imported model.'));return;}root.position.y+=(current.floorY||0);const anchor=placement.anchor||'center';let x=(current.x0+current.x1)/2,z=(current.z0+current.z1)/2;const margin=.28;if(anchor==='north')z=current.z0+margin;if(anchor==='south')z=current.z1-margin;if(anchor==='west')x=current.x0+margin;if(anchor==='east')x=current.x1-margin;x+=Number(placement.x)||0;z+=Number(placement.z)||0;root.position.x+=x;root.position.z+=z;root.rotation.y=(Number(placement.rotation)||0)*Math.PI/180;
    const tint=placement.tint||'#ffffff';root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(o.material){const mats=Array.isArray(o.material)?o.material:[o.material];mats.forEach(m=>{if(m.color&&tint!=='#ffffff')m.color.multiply(new THREE.Color(tint));if('envMapIntensity'in m)m.envMapIntensity=1.15})}}});scene.add(root);tourImportedRoots.push(root);resolve(root);
   },undefined,error=>{console.error('GLB import failed',error);reportAsset('Could not load this model. Check the GLB URL, file and CORS permissions.',true);reject(error)}));
  }
  function renderLibraryList(){const host=$('bvAssetLibraryList');if(!host)return;host.innerHTML=bvAssetLibrary.length?bvAssetLibrary.map((a,i)=>`<div class="bv-library-item"><span><strong>${safe(a.name)}</strong><br><small>${safe(a.category||'Custom')}</small></span><button class="btn secondary" data-bv-pick="${i}">Choose</button></div>`).join(''):'<div class="hint">Your saved library is empty. Add a hosted GLB URL and choose “Save to my library”.</div>';host.querySelectorAll('[data-bv-pick]').forEach(b=>b.addEventListener('click',()=>{const a=bvAssetLibrary[Number(b.dataset.bvPick)];$('bvAssetName').value=a.name;$('bvAssetCategory').value=a.category;$('bvAssetUrl').value=a.url;$('bvAssetFile').value='';reportAsset(`${a.name} selected. Set its position, size and finish, then add it to your home.`)}))}
  function readPlacement(){const ri=Number($('bvPlaceRoom')?.value||tourRoomIndex);return {roomIndex:ri,floor:Number(rooms[ri]?._floor)||0,anchor:$('bvPlaceAnchor')?.value||'center',x:Number($('bvOffsetX')?.value||0),z:Number($('bvOffsetZ')?.value||0),rotation:Number($('bvAssetRotation')?.value||0),scale:Math.max(.1,Math.min(3,Number($('bvAssetScale')?.value||100)/100)),tint:$('bvAssetFinish')?.value||'#ffffff'}}
  function savePlacements(){save(BV_PLACEMENTS_KEY,bvAssetPlacements)}
  function applyImageMap(fileOrUrl,target){const loader=new THREE.TextureLoader();const url=typeof fileOrUrl==='string'?fileOrUrl:URL.createObjectURL(fileOrUrl);if(typeof fileOrUrl!=='string')tourObjectUrls.push(url);loader.load(url,texture=>{texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(target==='wall'?2:3,target==='wall'?2:3);texture.anisotropy=renderer.capabilities.getMaxAnisotropy();if(target==='wall'&&tourWallMaterial){tourWallMaterial.map=texture;tourWallMaterial.needsUpdate=true;tourWallMap=texture;bv13WallTextureSource=url}else if(target==='floor'){tourFloorMaterials.forEach(m=>{m.map=texture;m.needsUpdate=true});tourFloorMap=texture;bv13FloorTextureSource=url}reportAsset(`${target==='wall'?'Wall':'Floor'} image texture applied to the current Home Tour.`)},undefined,err=>{console.warn('Texture load failed',err);reportAsset('Texture could not be loaded. Try a JPG or PNG image with a direct image URL.',true)})}
  const modelFileInput=$('bvAssetFile'),modelUrlInput=$('bvAssetUrl'),wallFileInput=$('tourWallImage'),floorFileInput=$('tourFloorImage');
  const roomSelect=$('bvPlaceRoom');if(roomSelect)roomSelect.innerHTML=rooms.map((r,i)=>`<option value="${i}">${safe(r.name||'Room '+(i+1))}</option>`).join('');
  // Built-in, repository-hosted GLB catalogue. No third-party model URLs are required.
  const catalogSelect=$('bvCatalogAsset');
  if(catalogSelect){
   try{
    const response=await fetch('./assets.json');if(!response.ok)throw new Error('Asset catalogue unavailable');
    const catalogue=await response.json();catalogSelect.innerHTML='<option value="">Choose a built-in model…</option>'+catalogue.map((a,i)=>`<option value="${i}">${safe(a.category)} · ${safe(a.name)}</option>`).join('');
    catalogSelect.addEventListener('change',()=>{const a=catalogue[Number(catalogSelect.value)];if(!a)return;$('bvAssetName').value=a.name;$('bvAssetCategory').value=a.category;$('bvAssetUrl').value=new URL(a.file,document.baseURI).href;$('bvAssetFile').value='';reportAsset(`${a.name} selected from the built-in BuildVision library. Choose a room and placement, then add it to your home.`)});
   }catch(err){catalogSelect.innerHTML='<option value="">Built-in catalogue could not load</option>';console.warn('BuildVision asset catalogue:',err)}
  }
  renderLibraryList();
  $('bvSaveLibraryAsset').onclick=()=>{const url=modelUrlInput?.value?.trim(),name=$('bvAssetName').value.trim()||'3D model';if(!url){reportAsset('A hosted GLB URL is required to save a reusable library item. Local file imports are temporary.',true);return}if(!/^https?:\/\//i.test(url)){reportAsset('Enter a valid http/https GLB URL.',true);return}bvAssetLibrary.push({id:Date.now(),name,category:$('bvAssetCategory').value,url});save(BV_ASSET_LIBRARY_KEY,bvAssetLibrary);renderLibraryList();reportAsset(`${name} saved to your library on this device.`)};
  $('bvAddLibraryAsset').onclick=async()=>{const file=modelFileInput?.files?.[0],url=modelUrlInput?.value?.trim();let source='',label=$('bvAssetName').value.trim()||file?.name||'3D model';if(file){source=URL.createObjectURL(file);tourObjectUrls.push(source)}else if(url){source=url}else{reportAsset('Choose a local GLB file or paste a hosted GLB URL.',true);return}const placement=readPlacement();try{await addImportedModel(source,label,placement);if(url){bvAssetPlacements.push({url,label,category:$('bvAssetCategory').value,...placement});savePlacements();reportAsset(`${label} placed in ${rooms[placement.roomIndex]?.name||'your room'} and saved. You can refresh and reopen this hosted asset.`)}else{reportAsset(`${label} placed. Local-file models are temporary; add a hosted URL to save it across reloads.`)}}catch(e){}}
  $('bvRemovePlacedAssets').onclick=()=>{tourImportedRoots.forEach(o=>scene.remove(o));tourImportedRoots=[];bvAssetPlacements=[];savePlacements();reportAsset('All placed library assets have been removed.')};
  bvAssetPlacements=load(BV_PLACEMENTS_KEY,[]);
  bvAssetPlacements.forEach(a=>{
   if(a.url){addImportedModel(a.url,a.label,a).catch(()=>{});return}
   const ri=Math.max(0,Math.min(roomRects.length-1,Number(a.roomIndex)||0)),rr=roomRects[ri];if(!rr)return;
   const cx=(rr.x0+rr.x1)/2+(Number(a.x)||0),cz=(rr.z0+rr.z1)/2+(Number(a.z)||0),woodMat=new THREE.MeshStandardMaterial({color:'#80634e',roughness:.72}),screenMat=new THREE.MeshStandardMaterial({color:'#172b3a',roughness:.22,metalness:.18});
   const kind=a.kind||'furniture';
   if(kind==='tv'){box(cx,.95,cz,.95,.62,.07,screenMat);box(cx,.35,cz,.85,.32,.34,wood)}
   else if(kind==='tvunit'){box(cx,.42,cz,.95,.34,.36,wood);box(cx,.64,cz,.88,.045,.34,trim)}
   else if(kind==='fridge'){box(cx,.82,cz,.46,1.55,.48,new THREE.MeshStandardMaterial({color:'#dce2e5',metalness:.42,roughness:.3}))}
   else if(kind==='fan'){box(cx,wallH-.35,cz,.08,.45,.08,metal);for(let k=0;k<4;k++){const blade=box(cx,wallH-.18,cz,.9,.035,.12,metal);blade.rotation.y=k*Math.PI/2}}
   else if(kind==='curtains'){box(cx,1.5,cz,.95,1.8,.08,new THREE.MeshStandardMaterial({color:'#b7a6c8',roughness:.95}))}
   else if(kind==='coffee'){box(cx,.28,cz,.7,.12,.45,wood)}
   const placedRoot=scene; 
  });
  $('tourApplyTextures').onclick=()=>{let applied=0;if(wallFileInput?.files?.[0]){applyImageMap(wallFileInput.files[0],'wall');applied++}if(floorFileInput?.files?.[0]){applyImageMap(floorFileInput.files[0],'floor');applied++}if(!applied)reportAsset('Choose a wall image, floor image, or both before applying.',true)};
  // First-person camera and movement. Pointer lock on desktop; drag-look and touch controls on mobile.
  let yaw=0,pitch=0,raf=0,last=performance.now(),walkSpeed=2.25,dragging=false,lastX=0,lastY=0,currentFloorLevel=0,tourMode='exterior';const exteriorControls=new OrbitControls(camera,renderer.domElement);exteriorControls.enableDamping=true;exteriorControls.dampingFactor=.06;exteriorControls.minDistance=Math.max(5,Math.min(walkPlotW,walkPlotD)*.45);exteriorControls.maxDistance=Math.max(35,walkPlotW*4,walkPlotD*4);exteriorControls.maxPolarAngle=Math.PI*.49;exteriorControls.target.set(0,Math.max(1.8,extFloors*floorHeight*.48),0);camera.position.set(Math.max(walkPlotW,extW)*1.3,extFloors*floorHeight+Math.max(walkPlotW,walkPlotD)*.55,Math.max(walkPlotD,extD)*1.45);exteriorControls.update();
  let px=0,pz=walkPlotD/2+1.1;camera.position.set(px,1.62,pz);
  function activeRect(x,z){return roomRects.find(q=>q.floor===currentFloorLevel&&x>=q.x0&&x<=q.x1&&z>=q.z0&&z<=q.z1)}
  function canCross(a,b,x,z){const half=.39;if(Math.abs(a.x1-b.x0)<.18||Math.abs(b.x1-a.x0)<.18){const lo=Math.max(a.z0,b.z0),hi=Math.min(a.z1,b.z1);if(hi<=lo)return false;const za=(a.z0+a.z1)/2,zb=(b.z0+b.z1)/2;return Math.abs(z-za)<half&&Math.abs(z-zb)<half&&z>=lo&&z<=hi;}if(Math.abs(a.z1-b.z0)<.18||Math.abs(b.z1-a.z0)<.18){const lo=Math.max(a.x0,b.x0),hi=Math.min(a.x1,b.x1);if(hi<=lo)return false;const xa=(a.x0+a.x1)/2,xb=(b.x0+b.x1)/2;return Math.abs(x-xa)<half&&Math.abs(x-xb)<half&&x>=lo&&x<=hi;}return false}
  function showDoorPrompt(door){
   if($('bv21DoorPrompt'))return;
   const prompt=document.createElement('div');prompt.id='bv21DoorPrompt';prompt.className='bv21-door-prompt';
   prompt.innerHTML='<div><strong>Door ahead</strong><p>Would you like to open this room door?</p><div><button type="button" id="bv21DoorYes" class="btn primary">Yes, open door</button><button type="button" id="bv21DoorNo" class="btn secondary">No, keep closed</button></div></div>';
   host.appendChild(prompt);
   $('bv21DoorYes').onclick=()=>{door.open=true;const start=door.hinge.rotation.y,target=door.sign*Math.PI/2,t0=performance.now();const animateDoor=now=>{const t=Math.min(1,(now-t0)/320);door.hinge.rotation.y=start+(target-start)*(t*t*(3-2*t));if(t<1)requestAnimationFrame(animateDoor)};requestAnimationFrame(animateDoor);prompt.remove();};
   $('bv21DoorNo').onclick=()=>prompt.remove();
  }
  function crossedDoor(from,to,nx,nz){
   if(!from&&!to)return null;
   return tourDoorRuntime.find(d=>{
    if(d.floor!==currentFloorLevel)return false;
    const owner=roomRects.find(q=>q.floor===d.floor&&q.r.id===d.roomId);
    if(!owner)return false;
    const belongs=(!from&&to&&to===owner)||(from&&!to&&from===owner)||(from&&to&&from!==to&&(from===owner||to===owner));
    if(!belongs)return false;
    if(d.axis==='z'){const crossed=(pz-d.z)*(nz-d.z)<=0&&Math.abs(nz-pz)>.001;return crossed&&Math.abs((pz+nz)/2-d.z)<.55&&Math.abs(nx-d.x)<d.gap/2-.05;}
    const crossed=(px-d.x)*(nx-d.x)<=0&&Math.abs(nx-px)>.001;return crossed&&Math.abs((px+nx)/2-d.x)<.55&&Math.abs(nz-d.z)<d.gap/2-.05;
   })||null;
  }
  function move(dx,dz){if(stairAnimating)return;const nx=px+dx,nz=pz+dz,from=activeRect(px,pz),to=activeRect(nx,nz);const inPlot=Math.abs(nx)<=walkPlotW/2-.25&&nz>=-walkPlotD/2+.25&&nz<=walkPlotD/2+2.8;let allowed=false;if(inPlot){if(!from&&!to)allowed=true;else if(from&&to&&(to===from||canCross(from,to,nx,nz)))allowed=true;else if(!from&&to){const cx=(to.x0+to.x1)/2,cz=(to.z0+to.z1)/2;const nearDoor=((Math.abs(nz-to.z0)<.62||Math.abs(nz-to.z1)<.62)&&nx>=to.x0-.15&&nx<=to.x1+.15)||((Math.abs(nx-to.x0)<.62||Math.abs(nx-to.x1)<.62)&&nz>=to.z0-.15&&nz<=to.z1+.15);allowed=nearDoor;}else if(from&&!to){const cx=(from.x0+from.x1)/2,cz=(from.z0+from.z1)/2;const nearExit=((Math.abs(nz-from.z0)<.62||Math.abs(nz-from.z1)<.62)&&nx>=from.x0-.15&&nx<=from.x1+.15)||((Math.abs(nx-from.x0)<.62||Math.abs(nx-from.x1)<.62)&&nz>=from.z0-.15&&nz<=from.z1+.15);allowed=nearExit;}}if(allowed){const door=crossedDoor(from,to,nx,nz);if(door&&!door.open){showDoorPrompt(door);allowed=false;}}if(allowed){px=nx;pz=nz;}camera.position.set(px,1.62+currentFloorLevel*floorHeight,pz);const found=activeRect(px,pz);if(found){tourRoomIndex=found.roomIndex;$('tourRoomSelect').value=found.floor+':'+found.roomIndex;$('tourRoomName').textContent=found.r.name||'Room '+(found.roomIndex+1);$('tourRoomMeta').textContent=`Floor ${found.floor+1} · ${found.r.w} × ${found.r.h} ft · ${(found.r.w*found.r.h).toLocaleString('en-IN')} sq.ft. · Actual-scale preview`;}else{$('tourRoomName').textContent='Outside · Full exterior';$('tourRoomMeta').textContent='Walk from the front gate to the entrance. Press E in the staircase to change floors.';}}
  function look(dx,dy){yaw-=dx*.0022;pitch=Math.max(-1.25,Math.min(1.25,pitch-dy*.0022));camera.rotation.order='YXZ';camera.rotation.set(pitch,yaw,0)}
  let stairAnimating=false;function travelStairs(){if(stairAnimating)return;const stair=activeRect(px,pz);if(!stair||(stair.r.name||'').toLowerCase().indexOf('stair')<0){$('tourRoomMeta').textContent='Walk into the Staircase room before using the stair route.';return}const total=Math.max(1,+$('floors').value||1),direction=currentFloorLevel<total-1?1:-1;if(direction<0&&currentFloorLevel<=0){$('tourRoomMeta').textContent='You are already on the ground floor.';return}const rw=stair.x1-stair.x0,rd=stair.z1-stair.z0,run=Math.min(rd*.82,2.55),zStart=stair.z0+(rd-run)/2,zEnd=zStart+run,xA=stair.x0+rw*.27,xB=stair.x0+rw*.73,base=currentFloorLevel*floorHeight;const points=[{x:xA,z:zStart,y:base},{x:xA,z:zEnd,y:base+floorHeight/2},{x:xB,z:zEnd,y:base+floorHeight/2},{x:xB,z:zStart,y:base+floorHeight}];if(direction<0)points.reverse();const path=[{x:px,z:pz,y:camera.position.y},...points.map(p=>({...p,y:p.y+1.62}))];stairAnimating=true;const duration=2600,start=performance.now();const frame=now=>{const t=Math.min(1,(now-start)/duration),scaled=t*(path.length-1),idx=Math.min(path.length-2,Math.floor(scaled)),u=scaled-idx,a=path[idx],b=path[idx+1],ease=u*u*(3-2*u);px=a.x+(b.x-a.x)*ease;pz=a.z+(b.z-a.z)*ease;camera.position.set(px,a.y+(b.y-a.y)*ease,pz);if(t<1){requestAnimationFrame(frame);return}currentFloorLevel+=direction;camera.position.y=1.62+currentFloorLevel*floorHeight;px=direction>0?xB:xA;pz=zStart;$('tourRoomName').textContent='Staircase · '+(currentFloorLevel===0?'Ground floor':floorNameSafe(currentFloorLevel));$('tourRoomMeta').textContent='You have reached the '+(currentFloorLevel===0?'ground floor':'upper floor')+'. Continue walking into the connected rooms.';stairAnimating=false};requestAnimationFrame(frame)}function floorNameSafe(f){return f===1?'First floor':'Floor '+(f+1)}const onKeyDown=e=>{if(tourMode!=='walk')return;if(e.key.toLowerCase()==='e'){travelStairs();return}if(['w','a','s','d','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){tourKeys[e.key.toLowerCase()]=true;e.preventDefault()}};const onKeyUp=e=>{tourKeys[e.key.toLowerCase()]=false};
  const onMouseMove=e=>{if(tourMode!=='walk')return;if(document.pointerLockElement===renderer.domElement){look(e.movementX,e.movementY)}else if(dragging){look(e.clientX-lastX,e.clientY-lastY);lastX=e.clientX;lastY=e.clientY}};
  const onPointerDown=e=>{if(tourMode!=='walk')return;if(e.pointerType==='mouse'&&renderer.domElement.requestPointerLock){renderer.domElement.requestPointerLock()}else{dragging=true;lastX=e.clientX;lastY=e.clientY}};const onPointerUp=()=>{dragging=false};
  const onLock=()=>{tourPointerLocked=document.pointerLockElement===renderer.domElement;const hint=$('tourWalkHint');if(hint)hint.textContent=tourPointerLocked?'Mouse: look · WASD: walk · ESC: release mouse':'Click inside the view to capture mouse · WASD: walk'};
  window.addEventListener('keydown',onKeyDown);window.addEventListener('keyup',onKeyUp);window.addEventListener('mousemove',onMouseMove);renderer.domElement.addEventListener('pointerdown',onPointerDown);window.addEventListener('pointerup',onPointerUp);document.addEventListener('pointerlockchange',onLock);
  const moveButton=(id,dx,dz)=>{const el=$(id);if(!el)return;const down=e=>{e.preventDefault();tourKeys['touch'+id]=true};const up=()=>{tourKeys['touch'+id]=false};el.onpointerdown=down;el.onpointerup=up;el.onpointerleave=up;el.onpointercancel=up};
  moveButton('tourForward',0,-1);moveButton('tourBack',0,1);moveButton('tourLeft',-1,0);moveButton('tourRight',1,0);
  function animate(now){raf=requestAnimationFrame(animate);const dt=Math.min(.05,(now-last)/1000||0);last=now;if(tourMode==='exterior')exteriorControls.update();let f=0,s=0;if(tourMode==='walk'){if(tourKeys.w||tourKeys.arrowup||tourKeys.touchtourForward)f+=1;if(tourKeys.s||tourKeys.arrowdown||tourKeys.touchtourBack)f-=1;if(tourKeys.a||tourKeys.arrowleft||tourKeys.touchtourLeft)s-=1;if(tourKeys.d||tourKeys.arrowright||tourKeys.touchtourRight)s+=1;if(f||s){const len=Math.hypot(f,s)||1;f/=len;s/=len;const dx=(Math.sin(yaw)*f+Math.cos(yaw)*s)*walkSpeed*dt,dz=(-Math.cos(yaw)*f+Math.sin(yaw)*s)*walkSpeed*dt;move(dx,dz)}}renderer.render(scene,camera)}raf=requestAnimationFrame(animate);
  $('tourRoomName').textContent='Exterior overview · Your complete house';$('tourRoomMeta').textContent='Rotate and zoom to inspect the whole exterior, compound, gate, balconies and floors. Press Start walking when you are ready to enter.';const overviewTitle=document.querySelector('.tour-walk-hud strong');if(overviewTitle)overviewTitle.textContent='EXTERIOR OVERVIEW';const overviewHint=$('tourWalkHint');if(overviewHint)overviewHint.textContent='Drag to orbit · Scroll to zoom · Start walking inside when ready';
  const hint=$('tourWalkHint');if(hint)hint.textContent='Click inside the view · WASD / arrow keys to walk · Mouse to look · ESC to release';
  const startWalkButton=$('tourStartWalk');if(startWalkButton)startWalkButton.onclick=()=>{tourSceneApi?.startWalk?.();startWalkButton.style.display='none';};
  tourSceneApi={renderer,stop(){cancelAnimationFrame(raf);exteriorControls.dispose();window.removeEventListener('keydown',onKeyDown);window.removeEventListener('keyup',onKeyUp);window.removeEventListener('mousemove',onMouseMove);renderer.domElement.removeEventListener('pointerdown',onPointerDown);window.removeEventListener('pointerup',onPointerUp);document.removeEventListener('pointerlockchange',onLock);if(document.pointerLockElement===renderer.domElement)document.exitPointerLock();tourKeys={}},resize(){if(!host.clientWidth)return;camera.aspect=host.clientWidth/500;camera.updateProjectionMatrix();renderer.setSize(host.clientWidth,500)},goToRoom(value){const parts=String(value).split(':').map(Number),floor=parts.length>1?parts[0]:0,index=parts.length>1?parts[1]:parts[0];const r=roomRects.find(q=>q.floor===floor&&q.roomIndex===index);if(!r)return;tourMode='walk';exteriorControls.enabled=false;const startBtn=$('tourStartWalk');if(startBtn)startBtn.style.display='none';const hudTitle=document.querySelector('.tour-walk-hud strong');if(hudTitle)hudTitle.textContent='WALK MODE';currentFloorLevel=floor;px=(r.x0+r.x1)/2;pz=(r.z0+r.z1)/2;camera.position.set(px,1.62+floor*floorHeight,pz);yaw=0;pitch=0;camera.rotation.order='YXZ';camera.rotation.set(0,yaw,0);tourRoomIndex=index;$('tourRoomSelect').value=floor+':'+index;$('tourRoomName').textContent=r.r.name||'Room';$('tourRoomMeta').textContent='Floor '+(floor+1)+' · '+r.r.w+' × '+r.r.h+' ft · '+(r.r.w*r.r.h).toLocaleString('en-IN')+' sq.ft. · Actual-scale preview';},startWalk(){tourMode='walk';exteriorControls.enabled=false;currentFloorLevel=0;px=0;pz=walkPlotD/2+1.1;yaw=0;pitch=0;camera.position.set(px,1.62,pz);camera.rotation.order='YXZ';camera.rotation.set(0,0,0);$('tourRoomSelect').value='outside';$('tourRoomName').textContent='Outside · Front gate';$('tourRoomMeta').textContent='Walk along the driveway to the main entrance, then explore the rooms. Press E in the staircase to walk the stair route to the next floor.';const walkTitle=document.querySelector('.tour-walk-hud strong');if(walkTitle)walkTitle.textContent='WALK MODE';const hint=$('tourWalkHint');if(hint)hint.textContent='WASD / arrows to walk · Mouse to look · E in staircase to walk the stairs · ESC to release';},reset(){tourMode='exterior';exteriorControls.enabled=true;const startBtn=$('tourStartWalk');if(startBtn)startBtn.style.display='';const resetTitle=document.querySelector('.tour-walk-hud strong');if(resetTitle)resetTitle.textContent='EXTERIOR OVERVIEW';const resetHint=$('tourWalkHint');if(resetHint)resetHint.textContent='Drag to orbit · Scroll to zoom · Start walking inside when ready';currentFloorLevel=0;px=0;pz=walkPlotD/2+1.1;yaw=0;pitch=0;camera.position.set(Math.max(walkPlotW,extW)*1.3,extFloors*floorHeight+Math.max(walkPlotW,walkPlotD)*.55,Math.max(walkPlotD,extD)*1.45);exteriorControls.target.set(0,Math.max(1.8,extFloors*floorHeight*.48),0);exteriorControls.update();$('tourRoomSelect').value='outside';$('tourRoomName').textContent='Exterior overview · Your complete house';$('tourRoomMeta').textContent='Rotate and zoom to inspect the whole exterior, compound, gate, balconies and floors. Press Start walking when ready.';}};
 }catch(e){console.error('First-person Home Tour failed:',e);host.innerHTML='<div class="empty">The first-person Home Tour could not load. Check internet access and WebGL support.</div>'}
}
$('tourRoomSelect').addEventListener('change',e=>{if(e.target.value==='outside'){tourSceneApi?.reset();return}tourSceneApi?.goToRoom?.(e.target.value)});$('tourReset').addEventListener('click',()=>tourSceneApi?.reset());
window.addEventListener('resize',()=>{roomSceneApi?.resize();interiorSceneApi?.resize();tourSceneApi?.resize()},{passive:true});
$('designWidth').value=$('houseW').value||24;$('designDepth').value=$('houseL').value||30;ensureRooms();renderEditor();
fillInterior();$('applyInterior').addEventListener('click',()=>{interiorSettings=readInterior();save(INTERIOR_STORE,interiorSettings);renderInterior3D();msg('interiorMessage','Interior settings applied to the selected floor.','success')});$('saveInterior').addEventListener('click',()=>{interiorSettings=readInterior();save(INTERIOR_STORE,interiorSettings);msg('interiorMessage','Interior preferences saved in this browser.','success')});$('resetInterior').addEventListener('click',()=>{interiorSettings=structuredClone(defaultInterior);fillInterior();save(INTERIOR_STORE,interiorSettings);renderInterior3D();msg('interiorMessage','Interior settings restored to defaults.','success')});$('designFloor').addEventListener('change',()=>{if($('architect').classList.contains('active'))renderInterior3D()});

function renderRates(){ $('rateRows').innerHTML=rates.map((r,i)=>`<tr><td>${safe(r.name)}</td><td><input aria-label="${safe(r.name)} rate" type="number" min="0" step=".01" data-rate="${i}" value="${r.rate}"></td><td>${safe(r.unit)}</td><td><input aria-label="${safe(r.name)} usage per square foot" type="number" min="0" step=".01" data-usage="${i}" value="${r.usage}"></td></tr>`).join('');document.querySelectorAll('[data-rate]').forEach(el=>el.addEventListener('change',()=>{rates[+el.dataset.rate].rate=Math.max(0,+el.value||0);save(STORE.rates,rates);renderAdminRates()}));document.querySelectorAll('[data-usage]').forEach(el=>el.addEventListener('change',()=>{rates[+el.dataset.usage].usage=Math.max(0,+el.value||0);save(STORE.rates,rates)}))}
function calculate(){const area=+$('builtSqft').value,budget=+$('budget').value,cont=Math.max(0,Math.min(30,+$('contingency').value||0))/100;if(area<100||!Number.isFinite(area)){ $('costResult').innerHTML='<div class="notice error">Enter a valid built-up area of at least 100 sq.ft.</div>';return}let material=0,lines=[];rates.forEach(r=>{const qty=area*r.usage,cost=qty*r.rate;material+=cost;lines.push({name:r.name,qty,unit:r.unit,cost})});const otherKeys=[['General labour','labourRate'],['Electrical','electricalRate'],['Plumbing','plumbingRate'],['Flooring','flooringRate'],['Painting','paintingRate'],['Doors & windows','doorsRate'],['Other expenses','otherRate']];let other=0;otherKeys.forEach(([name,id])=>{const cost=area*Math.max(0,+$(id).value||0);other+=cost;lines.push({name,qty:area,unit:'sq.ft.',cost})});const subtotal=material+other,extra=subtotal*cont,total=subtotal+extra;lastEstimate={project:$('projectName').value,location:$('location').value,area,budget,material,other,extra,total,lines};const status=budget>0?(total<=budget?'Within entered budget':'May exceed entered budget'):'Budget not provided';$('costResult').innerHTML=`<div class="stats"><div class="stat"><strong>${money(total)}</strong><span>Indicative total</span></div><div class="stat"><strong>${money(material)}</strong><span>Materials</span></div><div class="stat"><strong>${money(other+extra)}</strong><span>Labour, services & contingency</span></div></div><div class="notice ${budget>0&&total<=budget?'success':'warning'}" style="margin-top:14px">${safe(status)}${budget>0?` · Budget: ${money(budget)} · Difference: ${money(Math.abs(budget-total))}`:''}</div><div class="table-wrap"><table><thead><tr><th>Cost item</th><th>Estimated quantity</th><th>Estimated cost</th></tr></thead><tbody>${lines.map(l=>`<tr><td>${safe(l.name)}</td><td>${l.qty.toLocaleString('en-IN',{maximumFractionDigits:1})} ${safe(l.unit)}</td><td>${money(l.cost)}</td></tr>`).join('')}<tr><td>Subtotal</td><td>—</td><td>${money(subtotal)}</td></tr><tr><td>Contingency (${(cont*100).toFixed(1)}%)</td><td>—</td><td>${money(extra)}</td></tr><tr><th>Total</th><th></th><th>${money(total)}</th></tr></tbody></table></div><p class="hint">This is a rough planning estimate, not a BOQ or contractor quote. It excludes or may not fully account for land, approvals, architect/engineer fees, taxes, transport, site conditions, foundation variation, compound wall, borewell, interiors and other project-specific items.</p>`}
$('calculate').addEventListener('click',calculate);$('printEstimate').addEventListener('click',()=>{if(!lastEstimate)calculate();window.print()});$('resetRates').addEventListener('click',()=>{rates=structuredClone(defaultRates);save(STORE.rates,rates);renderRates();msg('costResult','Demo material rates restored. Calculate again to refresh the estimate.','success')});
function renderQuotes(){if(!quotes.length){$('supplierQuotes').innerHTML='<div class="empty">No quotations submitted yet.</div>';$('adminQuotes').innerHTML='<div class="empty">No supplier quotations available.</div>';return}$('supplierQuotes').innerHTML=quoteTable(quotes,false);$('adminQuotes').innerHTML=quoteTable(quotes,true)}function quoteTable(arr,admin){return `<div class="table-wrap"><table><thead><tr><th>Supplier</th><th>Material</th><th>Rate</th><th>Location</th><th>Status</th>${admin?'<th>Review</th>':''}</tr></thead><tbody>${arr.map(q=>`<tr><td>${safe(q.name)}<br><span class="hint">${safe(q.contact)}</span></td><td>${safe(q.material)}<br><span class="hint">${safe(q.notes)}</span></td><td>${money(q.rate)} / ${safe(q.unit)}</td><td>${safe(q.city)}</td><td><span class="pill">${safe(q.status)}</span></td>${admin?`<td>${q.status==='Pending'?`<button class="btn small primary" data-approve="${q.id}">Approve</button> <button class="btn small danger" data-reject="${q.id}">Reject</button>`:'Reviewed'}</td>`:''}</tr>`).join('')}</tbody></table></div>`}
$('submitQuote').addEventListener('click',()=>{const name=$('supplierName').value.trim(),contact=$('supplierContact').value.trim(),rate=+$('supplierRate').value;if(!name||!contact||!rate||rate<=0){msg('supplierMessage','Please enter supplier name, contact details and a valid rate.','error');return}quotes.unshift({id:Date.now(),name,contact,city:$('supplierCity').value.trim(),material:$('supplierMaterial').value,rate,unit:$('supplierUnit').value,notes:$('supplierNotes').value.trim(),status:'Pending',submitted:new Date().toISOString()});save(STORE.quotes,quotes);renderQuotes();msg('supplierMessage','Quotation submitted for review on this device.','success');$('supplierRate').value='';$('supplierNotes').value=''});
function renderAdminRates(){$('adminRates').innerHTML=rates.map((r,i)=>`<tr><td>${safe(r.name)}</td><td>${money(r.rate)}</td><td>${safe(r.unit)}</td><td>${r.usage}</td><td><button class="btn small secondary" data-edit-rate="${i}">Edit</button></td></tr>`).join('');document.querySelectorAll('[data-edit-rate]').forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.editRate;const nr=prompt('Enter new rate for '+rates[i].name+' (₹ per '+rates[i].unit+')',rates[i].rate);if(nr===null)return;const n=Number(nr);if(!Number.isFinite(n)||n<0){alert('Enter a valid non-negative rate.');return}rates[i].rate=n;save(STORE.rates,rates);renderRates();renderAdminRates()}))}
$('adminUnlock').addEventListener('click',()=>{if($('adminPin').value==='1234'){$('adminLogin').classList.add('hidden');$('adminArea').classList.remove('hidden');renderAdminRates();renderQuotes()}else alert('Incorrect demo PIN.')});$('adminLock').addEventListener('click',()=>{$('adminArea').classList.add('hidden');$('adminLogin').classList.remove('hidden');$('adminPin').value=''});document.addEventListener('click',e=>{if(e.target.matches('[data-approve],[data-reject]')){const id=Number(e.target.dataset.approve||e.target.dataset.reject),q=quotes.find(x=>x.id===id);if(!q)return;q.status=e.target.hasAttribute('data-approve')?'Approved':'Rejected';save(STORE.quotes,quotes);renderQuotes()}});$('clearQuotes').addEventListener('click',()=>{if(confirm('Delete all locally saved supplier quotations?')){quotes=[];save(STORE.quotes,quotes);renderQuotes()}});$('exportData').addEventListener('click',()=>{const blob=new Blob([JSON.stringify({design:load(STORE.design,null),rates,quotes},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='buildvision-local-data.json';a.click();URL.revokeObjectURL(url)});
renderRates();renderQuotes();renderAdminRates();generate();