/* BuildVision AI v0.15 — Interior Studio */
(()=>{
const $=id=>document.getElementById(id),KEY='bv15_furniture_layout';
const C=[
{id:'sofa',n:'Sofa',g:'Living room',w:7,d:3,url:'sofa.glb'},
{id:'tv',n:'TV + TV frame',g:'Living room',w:5,d:1,k:'tv'},
{id:'tvunit',n:'TV console',g:'Living room',w:6,d:1.5,k:'tvunit'},
{id:'coffee',n:'Coffee table',g:'Living room',w:3,d:2,k:'coffee'},
{id:'bed',n:'Bed',g:'Bedroom',w:6,d:7,url:'bed.glb'},
{id:'wardrobe',n:'Wardrobe',g:'Bedroom',w:5,d:2,url:'wardrobe.glb'},
{id:'dining',n:'Dining table',g:'Dining',w:5,d:4,url:'dining-table.glb'},
{id:'kitchen',n:'Kitchen cabinet',g:'Kitchen',w:5,d:2,url:'kitchen-cabinet.glb'},
{id:'fridge',n:'Refrigerator',g:'Kitchen',w:2.5,d:2.5,k:'fridge'},
{id:'vanity',n:'Bathroom vanity',g:'Bathroom',w:3,d:2,url:'bathroom-vanity.glb'},
{id:'light',n:'Ceiling light',g:'Lighting',w:1.5,d:1.5,url:'ceiling-light.glb'},
{id:'fan',n:'Ceiling fan',g:'Lighting',w:3,d:3,k:'fan'},
{id:'curtains',n:'Curtains',g:'Decor',w:4,d:.5,k:'curtains'},
{id:'door',n:'Interior door',g:'Doors & windows',w:3,d:.4,url:'interior-door.glb'},
{id:'window',n:'Window',g:'Doors & windows',w:4,d:.4,url:'window.glb'},
{id:'chair',n:'Accent chair',g:'Furniture',w:2.5,d:2.5,url:'garden-chair.glb'}
];
let data={};try{data=JSON.parse(localStorage.getItem(KEY)||'{}')}catch{}
let selected=null,drag=null;
const fk=()=>String(+$('designFloor')?.value||0);
const rooms=()=>{try{return JSON.parse(localStorage.getItem('bv04_floorplans_v1')||'{}')[fk()]||[]}catch{return []}};
const placed=()=>data[fk()]||(data[fk()]=[]);
const dims=()=>({w:Math.max(10,+$('designWidth')?.value||24),d:Math.max(10,+$('designDepth')?.value||30)});
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function syncTour(){
 const rs=rooms(),out=[];
 placed().forEach(p=>{const i=rs.findIndex(r=>r.id===p.roomId),r=rs[i],c=C.find(x=>x.id===p.type);if(!r||!c)return;
 const q={label:c.n,category:c.g,roomIndex:i,floor:Number($('designFloor')?.value)||0,anchor:'free',x:(p.x+p.w/2-r.x-r.w/2)*.3,z:(p.y+p.d/2-r.y-r.h/2)*.3,rotation:p.rotation||0,scale:1,tint:'#ffffff',fromV15:true};
 if(c.url)q.url=new URL('./'+c.url,document.baseURI).href;else q.kind=c.k;out.push(q);
 });
 let old=[];try{old=JSON.parse(localStorage.getItem('bv14_asset_placements')||'[]')}catch{}
 localStorage.setItem('bv14_asset_placements',JSON.stringify(old.filter(x=>!x.fromV15).concat(out)));
}
function save(){localStorage.setItem(KEY,JSON.stringify(data));syncTour()}
function say(t){const m=$('bv15Message');if(m)m.textContent=t}
function icon(id){return ({sofa:'▰',tv:'▣',tvunit:'▤',coffee:'▱',bed:'▰',wardrobe:'▥',dining:'▦',kitchen:'▤',fridge:'▯',vanity:'▱',light:'✧',fan:'✥',curtains:'▥',door:'▯',window:'▦',chair:'♧'})[id]||'+'}
function install(){
 const nav=document.querySelector('[data-tab="architect"]'),panel=$('architect');if(!nav||!panel)return;
 nav.textContent='Interior Studio';
 const catalog=$('bvCatalogAsset');
 if(catalog){fetch('./assets.json').then(r=>{if(!r.ok)throw new Error('Catalogue unavailable');return r.json()}).then(list=>{
  catalog.innerHTML='<option value="">Choose a built-in model…</option>'+list.map((a,i)=>'<option value="'+i+'">'+esc(a.category)+' · '+esc(a.name)+'</option>').join('');
  catalog.onchange=()=>{const a=list[Number(catalog.value)];if(!a)return;$('bvAssetName').value=a.name;$('bvAssetCategory').value=a.category;$('bvAssetUrl').value=new URL(a.file,document.baseURI).href;$('bvAssetFile').value='';const m=$('tourAssetMessage');if(m)m.textContent=a.name+' selected. Your model is ready to place in Home Tour.'};
 }).catch(e=>{catalog.innerHTML='<option value="">Built-in catalogue unavailable</option>';console.warn('BuildVision v0.15 catalogue',e)})}
 const library=document.querySelector('#tour .bv-library-panel');
 if(library){const first=panel.querySelector('.card');if(first)first.insertAdjacentElement('afterend',library);const p=library.querySelector('p');if(p)p.textContent='Choose built-in 3D assets or upload your own GLB models. Your furniture layout is managed above.'}
 const editor=document.createElement('div');editor.className='card bv15-editor';editor.innerHTML=
 '<h2>Drag-and-drop furniture planner</h2><p class="sub">Drag furniture from the library into a room. Move it around, rotate it and resize it. Changes are saved locally and synchronised with Home Tour.</p>'+
 '<div class="bv15-layout"><aside class="bv15-palette"><strong>Furniture & interiors</strong><span class="hint">Drag an item onto a room</span><div id="bv15Palette"></div></aside>'+
 '<div class="bv15-plan-wrap"><div class="bv15-toolbar"><strong id="bv15FloorLabel">Ground floor</strong><div><button class="btn small secondary" id="bv15Rotate">↻ Rotate</button> <button class="btn small secondary" id="bv15Bigger">＋ Size</button> <button class="btn small secondary" id="bv15Smaller">－ Size</button> <button class="btn small danger" id="bv15Delete">Delete</button></div></div><div id="bv15Plan" class="bv15-plan"></div><p class="hint">Items are kept inside their selected room. Select an item to edit it.</p><div id="bv15Message" class="hint"></div></div></div>'+
 '<div class="bv15-bottom"><span><b>Connected:</b> furniture placements sync to the Home Tour scene.</span><button class="btn primary" id="bv15Tour">Preview in Home Tour</button></div>';
 const first=panel.querySelector('.card');if(first)first.insertAdjacentElement('afterend',editor);else panel.prepend(editor);
 const palette=$('bv15Palette'),groups=[...new Set(C.map(x=>x.g))];
 palette.innerHTML=groups.map(g=>'<section class="bv15-group"><h4>'+g+'</h4><div>'+C.filter(x=>x.g===g).map(x=>'<button type="button" draggable="true" class="bv15-item" data-type="'+x.id+'"><b>'+icon(x.id)+'</b><span>'+x.n+'</span><small>Drag</small></button>').join('')+'</div></section>').join('');
 palette.querySelectorAll('[data-type]').forEach(el=>{
  el.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/bv15-type',el.dataset.type);e.dataTransfer.effectAllowed='copy'});
  el.addEventListener('click',()=>{const r=rooms()[0];if(!r)return say('Add rooms in Floor Plan Designer first.');add(el.dataset.type,r,r.x+r.w/2,r.y+r.h/2)});
 });
 $('bv15Rotate').onclick=()=>modify(p=>p.rotation=(p.rotation+45)%360);
 $('bv15Bigger').onclick=()=>size(1.1);$('bv15Smaller').onclick=()=>size(.9);
 $('bv15Delete').onclick=()=>{data[fk()]=placed().filter(p=>p.id!==selected);selected=null;save();render()};
 $('bv15Tour').onclick=()=>{save();document.querySelector('[data-tab="tour"]')?.click()};
 nav.addEventListener('click',()=>setTimeout(render,100));
 $('designFloor')?.addEventListener('change',render);$('designWidth')?.addEventListener('change',render);$('designDepth')?.addEventListener('change',render);
 render();
}
function add(type,r,x,y){const c=C.find(q=>q.id===type);if(!c)return;const w=Math.min(c.w,r.w),d=Math.min(c.d,r.h),p={id:'f'+Date.now()+Math.random().toString(16).slice(2),type,roomId:r.id,x:Math.max(r.x,Math.min(r.x+r.w-w,x-w/2)),y:Math.max(r.y,Math.min(r.y+r.h-d,y-d/2)),w,d,rotation:0};placed().push(p);selected=p.id;save();render();say(c.n+' added. Drag to reposition it.')}
function modify(fn){const p=placed().find(x=>x.id===selected);if(!p)return say('Select a furniture item first.');fn(p);save();render()}
function size(f){const p=placed().find(x=>x.id===selected);if(!p)return say('Select a furniture item first.');const r=rooms().find(x=>x.id===p.roomId);if(!r)return;const w=Math.max(.8,Math.min(r.w,p.w*f)),d=Math.max(.6,Math.min(r.h,p.d*f));p.x=Math.max(r.x,Math.min(r.x+r.w-w,p.x-(w-p.w)/2));p.y=Math.max(r.y,Math.min(r.y+r.h-d,p.y-(d-p.d)/2));p.w=w;p.d=d;save();render()}
function render(){
 const host=$('bv15Plan');if(!host)return;const rs=rooms(),{w,d}=dims(),W=760,H=510,pad=34,s=Math.min((W-pad*2)/w,(H-pad*2)/d),ox=(W-w*s)/2,oy=(H-d*s)/2;
 $('bv15FloorLabel').textContent=$('designFloor')?.selectedOptions[0]?.text||'Ground floor';
 if(!rs.length){host.innerHTML='<div class="empty">Add rooms in Floor Plan Designer first. They will appear here automatically.</div>';return}
 let svg='<svg id="bv15Svg" viewBox="0 0 '+W+' '+H+'" role="application" aria-label="Furniture placement plan"><rect width="'+W+'" height="'+H+'" fill="#f8fafc"/><rect x="'+ox+'" y="'+oy+'" width="'+w*s+'" height="'+d*s+'" fill="#fff" stroke="#172b42" stroke-width="5"/>';
 rs.forEach(r=>{const x=ox+r.x*s,y=oy+r.y*s,rw=r.w*s,rh=r.h*s;svg+='<rect x="'+x+'" y="'+y+'" width="'+rw+'" height="'+rh+'" fill="'+(r.color||'#edf2f7')+'" stroke="#64748b" stroke-width="2"/><text x="'+(x+rw/2)+'" y="'+(y+19)+'" text-anchor="middle" font-size="13" font-weight="700" fill="#334155">'+esc(r.name)+'</text>'});
 placed().forEach(p=>{const r=rs.find(x=>x.id===p.roomId);if(!r)return;const x=ox+p.x*s,y=oy+p.y*s,rw=p.w*s,rh=p.d*s,sel=p.id===selected,c=C.find(x=>x.id===p.type);svg+='<g data-furn="'+p.id+'"><rect x="'+x+'" y="'+y+'" width="'+rw+'" height="'+rh+'" rx="5" fill="'+(sel?'#b9d0ff':'#d9c6ad')+'" stroke="'+(sel?'#174bd6':'#64748b')+'" stroke-width="'+(sel?4:2)+'"/><text x="'+(x+rw/2)+'" y="'+(y+rh/2)+'" text-anchor="middle" dominant-baseline="middle" font-size="'+Math.max(9,Math.min(15,rw/5))+'" font-weight="700" fill="#172b42">'+esc(c?.n||p.type)+'</text><text x="'+(x+rw/2)+'" y="'+(y+rh/2+13)+'" text-anchor="middle" font-size="9" fill="#172b42">'+p.rotation+'°</text></g>'});
 svg+='</svg>';host.innerHTML=svg;const el=$('bv15Svg');
 el.addEventListener('dragover',e=>{e.preventDefault();e.dataTransfer.dropEffect='copy'});
 el.addEventListener('drop',e=>{e.preventDefault();const type=e.dataTransfer.getData('text/bv15-type');if(!type)return;const q=point(e,el),x=(q.x-ox)/s,y=(q.y-oy)/s,r=rs.find(a=>x>=a.x&&x<=a.x+a.w&&y>=a.y&&y<=a.y+a.h);if(!r)return say('Drop furniture inside a room.');add(type,r,x,y)});
 el.querySelectorAll('[data-furn]').forEach(g=>g.addEventListener('pointerdown',e=>{e.preventDefault();selected=g.dataset.furn;drag={id:selected};g.querySelector('rect').setAttribute('stroke','#174bd6');g.querySelector('rect').setAttribute('stroke-width','4');try{el.setPointerCapture(e.pointerId)}catch{}}));
 el.addEventListener('pointermove',e=>{if(!drag)return;const p=placed().find(x=>x.id===drag.id),r=rs.find(x=>x.id===p?.roomId);if(!p||!r)return;const q=point(e,el),x=(q.x-ox)/s,y=(q.y-oy)/s;p.x=Math.max(r.x,Math.min(r.x+r.w-p.w,x-p.w/2));p.y=Math.max(r.y,Math.min(r.y+r.h-p.d,y-p.d/2));drawSelected(el,p,ox,oy,s)});
 el.addEventListener('pointerup',()=>{if(drag){drag=null;save();render()}});el.addEventListener('pointercancel',()=>{if(drag){drag=null;save();render()}});
}
function drawSelected(svg,p,ox,oy,s){const g=svg.querySelector('[data-furn="'+p.id+'"]');if(!g)return;const r=g.querySelector('rect'),t=g.querySelectorAll('text');r.setAttribute('x',ox+p.x*s);r.setAttribute('y',oy+p.y*s);r.setAttribute('width',p.w*s);r.setAttribute('height',p.d*s);t[0].setAttribute('x',ox+(p.x+p.w/2)*s);t[0].setAttribute('y',oy+(p.y+p.d/2)*s);t[1].setAttribute('x',ox+(p.x+p.w/2)*s);t[1].setAttribute('y',oy+(p.y+p.d/2)*s+13)}
function point(e,svg){const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);else install();
})();