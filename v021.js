/* BuildVision AI v0.21 — shared architectural checks and room information.
   Reads the same localStorage records used by the existing designers. */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const floorName=f=>f===0?'Ground floor':f===1?'First floor':'Floor '+(f+1);
 const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key)||'null')??fallback}catch{return fallback}};
 let pinned=false,hideTimer=0,lastRoom='',titleObserver=null,metaObserver=null;
 const getRooms=()=>read('bv04_floorplans_v1',{});
 const getDoors=()=>read('bv16_door_plans',{});
 const getFurniture=()=>read('bv15_furniture_layout',{});
 function adjacent(a,b){
  const eps=.08,overlapX=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x),overlapY=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y);
  return (overlapX>.9&&(Math.abs(a.y+a.h-b.y)<eps||Math.abs(b.y+b.h-a.y)<eps))||
         (overlapY>.9&&(Math.abs(a.x+a.w-b.x)<eps||Math.abs(b.x+b.w-a.x)<eps));
 }
 function validate(){
  const d={plotW:Number($('plotW')?.value)||0,plotD:Number($('plotL')?.value)||0,
   houseW:Number($('designWidth')?.value)||Number($('houseW')?.value)||0,
   houseD:Number($('designDepth')?.value)||Number($('houseL')?.value)||0,
   floors:Math.max(1,Math.min(3,Number($('floors')?.value)||1))};
  const stored=getRooms(),doors=getDoors(),furniture=getFurniture(),rooms=[],issues=[],warnings=[],passed=[];
  for(let floor=0;floor<d.floors;floor++){
   (Array.isArray(stored[String(floor)])?stored[String(floor)]:[]).forEach((r,i)=>rooms.push({...r,_floor:floor,_index:i}));
  }
  if(!d.plotW||!d.plotD||!d.houseW||!d.houseD)warnings.push({title:'Dimensions unavailable',detail:'Enter plot and house dimensions in the House Setup section.'});
  else if(d.houseW>d.plotW||d.houseD>d.plotD)issues.push({level:'error',title:'House exceeds plot',detail:'Reduce the house footprint or increase the plot dimensions.'});
  else{
   passed.push('House footprint fits inside the plot.');
   const side=(d.plotW-d.houseW)/2,front=(d.plotD-d.houseD)/2;
   if(side<0||front<0)issues.push({level:'error',title:'Negative setback',detail:'The house extends beyond the plot.'});
   else if(side<3||front<5)warnings.push({title:'Setback review needed',detail:'Centred layout leaves '+side.toFixed(1)+' ft at each side and '+front.toFixed(1)+' ft front/rear. Confirm local statutory requirements.'});
   else passed.push('Positive front, rear and side clearances are available.');
  }
  for(let floor=0;floor<d.floors;floor++){
   const fr=rooms.filter(r=>r._floor===floor);
   if(!fr.length){warnings.push({title:floorName(floor)+' has no rooms',detail:'Add rooms in Floor Plan Designer.'});continue}
   for(const r of fr){
    const name=r.name||'Unnamed room',x=Number(r.x),y=Number(r.y),w=Number(r.w),h=Number(r.h);
    if(![x,y,w,h].every(Number.isFinite)||w<=0||h<=0||x<-.01||y<-.01||x+w>d.houseW+.01||y+h>d.houseD+.01)
     issues.push({level:'error',title:name+' is outside the footprint',detail:floorName(floor)+': room bounds must fit within '+d.houseW+' × '+d.houseD+' ft.'});
   }
   for(let i=0;i<fr.length;i++)for(let j=i+1;j<fr.length;j++){
    const a=fr[i],b=fr[j],ix=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x),iy=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y);
    if(ix>.05&&iy>.05)issues.push({level:'error',title:'Room overlap: '+(a.name||'Room')+' / '+(b.name||'Room'),detail:floorName(floor)+' rooms overlap by '+ix.toFixed(1)+' × '+iy.toFixed(1)+' ft.'});
   }
   const floorDoors=Array.isArray(doors[String(floor)])?doors[String(floor)]:[];
   for(const r of fr){
    const hasExplicit=floorDoors.some(q=>q.roomId===r.id);
    const hasSharedOpening=fr.some(q=>q.id!==r.id&&adjacent(r,q));
    if(!hasExplicit&&!hasSharedOpening)issues.push({level:'error',title:(r.name||'Room')+' has no defined entrance',detail:'Add a door or connect this room to an adjacent room through a doorway.'});
    else if(hasExplicit){
     const widths=floorDoors.filter(q=>q.roomId===r.id).map(q=>Number(q.width)||3);
     const min=/bath|toilet|powder/i.test(r.name||'')?2.5:3;
     if(Math.max(...widths)<min)warnings.push({title:(r.name||'Room')+' door may be narrow',detail:'Concept guidance: aim for at least '+min+' ft clear width.'});
    }
   }
   const placed=Array.isArray(furniture[String(floor)])?furniture[String(floor)]:[];
   for(const p of placed){
    const r=fr.find(q=>q.id===p.roomId);
    if(!r){warnings.push({title:'Furniture has no matching room',detail:'A furniture item on '+floorName(floor)+' is linked to a room that no longer exists.'});continue}
    if(p.x<r.x-.01||p.y<r.y-.01||p.x+p.w>r.x+r.w+.01||p.y+p.d>r.y+r.h+.01)
     issues.push({level:'error',title:'Furniture outside '+(r.name||'room'),detail:'Move or resize the furniture so it stays within its room.'});
   }
   for(let i=0;i<placed.length;i++)for(let j=i+1;j<placed.length;j++){
    const a=placed[i],b=placed[j];if(a.roomId!==b.roomId)continue;
    const ix=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x),iy=Math.min(a.y+a.d,b.y+b.d)-Math.max(a.y,b.y);
    if(ix>.08&&iy>.08)warnings.push({title:'Furniture may overlap',detail:'Two furniture items overlap in '+(fr.find(r=>r.id===a.roomId)?.name||'one room')+'. Check walking clearance.'});
   }
  }
  if(d.floors>1){
   const stairFloors=new Set(rooms.filter(r=>/stair/i.test(r.name||'')).map(r=>r._floor));
   for(let f=0;f<d.floors-1;f++)if(!stairFloors.has(f))issues.push({level:'error',title:'Staircase missing on '+floorName(f),detail:'Place a staircase on each floor that needs a connection to the next level.'});
   if(!issues.some(x=>x.title.includes('Staircase missing')))passed.push('A staircase room is present on each connecting floor.');
  }
  if(rooms.length&&issues.length===0)passed.push('No room boundary or overlap errors detected.');
  return {issues,warnings,passed,rooms:rooms.length,footprint:d.houseW*d.houseD,plot:d.plotW*d.plotD};
 }
 function ensurePanel(){
  if($('bv21Requirements'))return;
  const card=$('tour')?.querySelector('.card');if(!card)return;
  const panel=document.createElement('section');panel.id='bv21Requirements';panel.className='bv21-requirements';
  panel.innerHTML='<div class="bv21-head"><div><strong>BuildVision architectural checks</strong><p>Review the same saved floor plans and furniture used by the designers.</p></div><button type="button" id="bv21RunChecks" class="btn primary">Run design checks</button></div><div id="bv21Results" class="bv21-results"><p class="hint">Run checks to review plot fit, room entrances, overlaps, furniture and stairs.</p></div>';
  const anchor=card.querySelector('.tour-toolbar');card.insertBefore(panel,anchor||card.firstChild);
  $('bv21RunChecks').addEventListener('click',renderChecks);
 }
 function renderChecks(){
  const r=validate(),host=$('bv21Results');if(!host)return;
  const rows=[...r.issues.map(x=>({...x,level:'error'})),...r.warnings.map(x=>({...x,level:'warning'})),...r.passed.map(x=>({level:'pass',title:x,detail:''}))];
  host.innerHTML='<div class="bv21-summary"><b>'+r.rooms+' rooms checked</b><span>'+r.footprint.toLocaleString('en-IN')+' sq.ft. house footprint</span><span>'+r.plot.toLocaleString('en-IN')+' sq.ft. plot</span><strong>'+r.issues.length+' errors · '+r.warnings.length+' warnings</strong></div>'+
   (rows.length?rows.map(x=>'<div class="bv21-check '+x.level+'"><b>'+esc(x.title)+'</b>'+(x.detail?'<span>'+esc(x.detail)+'</span>':'')+'</div>').join(''):'<div class="bv21-check pass"><b>No checks to display.</b></div>');
 }
 function ensureRoomPanel(){
  if($('bv21RoomPanel'))return;const host=$('tour3d');if(!host)return;
  const panel=document.createElement('aside');panel.id='bv21RoomPanel';panel.className='bv21-room-panel';
  panel.innerHTML='<button type="button" id="bv21PinRoom" aria-label="Pin room information" title="Keep room details visible">☆</button><strong id="bv21RoomTitle">Outside · Home overview</strong><span id="bv21RoomDetails">Explore the house to see room details here.</span>';
  host.appendChild(panel);
  $('bv21PinRoom').addEventListener('click',()=>{pinned=!pinned;$('bv21PinRoom').textContent=pinned?'★':'☆';panel.classList.toggle('pinned',pinned);if(pinned)panel.classList.add('visible');else scheduleHide()});
  syncRoomPanel();
 }
 function scheduleHide(){clearTimeout(hideTimer);if(!pinned)hideTimer=setTimeout(()=>$('bv21RoomPanel')?.classList.remove('visible'),4500)}
 function syncRoomPanel(){
  const title=$('tourRoomName')?.textContent?.trim()||'Outside · Home overview',detail=$('tourRoomMeta')?.textContent?.trim()||'Explore the house to see room details here.',panel=$('bv21RoomPanel');
  if(!panel)return;
  if(title!==lastRoom){lastRoom=title;$('bv21RoomTitle').textContent=title;$('bv21RoomDetails').textContent=detail;panel.classList.add('visible');scheduleHide()}
  else if(detail&&$('bv21RoomDetails').textContent!==detail)$('bv21RoomDetails').textContent=detail;
 }
 function start(){
  ensurePanel();ensureRoomPanel();
  const title=$('tourRoomName'),meta=$('tourRoomMeta');
  if(title&&window.MutationObserver){titleObserver?.disconnect();titleObserver=new MutationObserver(syncRoomPanel);titleObserver.observe(title,{childList:true,subtree:true,characterData:true})}
  if(meta&&window.MutationObserver){metaObserver?.disconnect();metaObserver=new MutationObserver(syncRoomPanel);metaObserver.observe(meta,{childList:true,subtree:true,characterData:true})}
 }
 window.BV21={validate,runChecks:renderChecks};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
 document.querySelector('.nav')?.addEventListener('click',()=>setTimeout(()=>{ensurePanel();ensureRoomPanel()},120));
})();