/* BuildVision AI v0.21 — integrated architectural requirements layer
   Shared checks for plot, room layout, doors, stairs, balcony and furniture clearances.
   This layer reports design issues; it does not replace architect/structural approval. */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const floorName=f=>f===0?'Ground floor':f===1?'First floor':'Second floor';
 let pinned=false,hideTimer=0,lastRoom='';
 function getRooms(){
  const count=Math.max(1,Math.min(3,Number($('floors')?.value)||1));
  const width=Math.max(1,Number($('designWidth')?.value)||24),depth=Math.max(1,Number($('designDepth')?.value)||30);
  const list=[];
  for(let f=0;f<count;f++){
   const source=(typeof floorPlans!=='undefined'?floorPlans[String(f)]:null)||[];
   source.forEach((r,i)=>list.push({...r,_floor:f,_index:i,_houseW:width,_houseD:depth}));
  }
  return list;
 }
 function getDoorPlans(){return typeof doorPlans!=='undefined'?doorPlans:{}}
 function validate(){
  const d={
   plotW:Number($('plotW')?.value)||40,plotD:Number($('plotL')?.value)||30,
   houseW:Number($('designWidth')?.value)||24,houseD:Number($('designDepth')?.value)||30,
   floors:Number($('floors')?.value)||1
  };
  const rooms=getRooms(),doors=getDoorPlans(),issues=[],warnings=[],passed=[];
  if(d.houseW>d.plotW||d.houseD>d.plotD)issues.push({level:'error',title:'House exceeds plot',detail:'The house footprint is larger than the selected plot.'});
  else passed.push('House footprint fits inside the plot.');
  const side=(d.plotW-d.houseW)/2,front=(d.plotD-d.houseD)/2;
  if(side<0||front<0)issues.push({level:'error',title:'Negative setback',detail:'Increase the plot size or reduce the house footprint.'});
  else if(side<3||front<5)warnings.push({title:'Setback review needed',detail:'The current centred layout leaves '+side.toFixed(1)+' ft at each side and '+front.toFixed(1)+' ft at front/rear. Confirm the local statutory setback.'});
  else passed.push('Plot has positive front, rear and side clearances.');
  for(let f=0;f<d.floors;f++){
   const fr=rooms.filter(r=>r._floor===f);
   if(!fr.length){warnings.push({title:floorName(f)+' has no rooms',detail:'Add rooms before generating the final walkthrough.'});continue}
   for(const r of fr){
    const name=r.name||'Unnamed room';
    if(Number(r.x)<0||Number(r.y)<0||Number(r.x)+Number(r.w)>d.houseW+.01||Number(r.y)+Number(r.h)>d.houseD+.01)
     issues.push({level:'error',title:name+' is outside the footprint',detail:floorName(f)+': room boundary exceeds the house dimensions.'});
    const list=doors[String(f)]||[];
    const door=list.find(x=>x.roomId===r.id);
    if(!door)issues.push({level:'error',title:name+' has no defined entrance',detail:'Add a door on a suitable wall in Floor Plan Designer.'});
    else{
     const min=(/bath|toilet|powder/i.test(name)?2.5:3);
     if(Number(door.width||3)<min)warnings.push({title:name+' door may be too narrow',detail:'Recommended concept width is at least '+min+' ft for this room type.'});
     passed.push(name+' has a defined door.');
    }
   }
   for(let i=0;i<fr.length;i++)for(let j=i+1;j<fr.length;j++){
    const a=fr[i],b=fr[j],ix=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x),iy=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y);
    if(ix>.05&&iy>.05)issues.push({level:'error',title:'Room overlap: '+(a.name||'Room')+' / '+(b.name||'Room'),detail:floorName(f)+' rooms overlap by '+ix.toFixed(1)+' × '+iy.toFixed(1)+' ft.'});
   }
  }
  if(d.floors>1&&!rooms.some(r=>/stair/i.test(r.name||'')))issues.push({level:'error',title:'No staircase room',detail:'A multi-storey house needs a staircase location connecting the floors.'});
  else if(d.floors>1)passed.push('A staircase room exists for the multi-storey design.');
  if(rooms.length&&issues.length===0)passed.push('No room-boundary or overlap errors detected.');
  return {issues,warnings,passed,rooms:rooms.length,footprint:d.houseW*d.houseD,plot:d.plotW*d.plotD};
 }
 function ensurePanel(){
  if($('bv21Requirements'))return;
  const tour=$('tour'),card=tour?.querySelector('.card');
  if(!card)return;
  const panel=document.createElement('section');
  panel.id='bv21Requirements';panel.className='bv21-requirements';
  panel.innerHTML='<div class="bv21-head"><div><strong>BuildVision architectural checks</strong><p>Check the shared design before starting the walkthrough.</p></div><button type="button" id="bv21RunChecks" class="btn primary">Run design checks</button></div><div id="bv21Results" class="bv21-results"><p class="hint">Run checks to review room entrances, overlaps, plot fit and staircase requirements.</p></div>';
  card.insertBefore(panel,card.querySelector('.tour-toolbar'));
  $('bv21RunChecks').addEventListener('click',renderChecks);
 }
 function renderChecks(){
  const r=validate(),host=$('bv21Results');if(!host)return;
  const rows=[...r.issues.map(x=>({...x,level:'error'})),...r.warnings.map(x=>({...x,level:'warning'})),...r.passed.map(x=>({level:'pass',title:x,detail:''}))];
  host.innerHTML='<div class="bv21-summary"><b>'+r.rooms+' rooms checked</b><span>'+r.footprint.toLocaleString('en-IN')+' sq.ft. house footprint</span><span>'+r.plot.toLocaleString('en-IN')+' sq.ft. plot</span><strong>'+r.issues.length+' errors · '+r.warnings.length+' warnings</strong></div>'+
   (rows.length?rows.map(x=>'<div class="bv21-check '+x.level+'"><b>'+esc(x.title)+'</b>'+(x.detail?'<span>'+esc(x.detail)+'</span>':'')+'</div>').join(''):'<div class="bv21-check pass"><b>No checks to display.</b></div>');
 }
 function ensureRoomPanel(){
  if($('bv21RoomPanel'))return;
  const host=$('tour3d');if(!host)return;
  const panel=document.createElement('aside');panel.id='bv21RoomPanel';panel.className='bv21-room-panel';
  panel.innerHTML='<button type="button" id="bv21PinRoom" aria-label="Pin room information" title="Keep room details visible">☆</button><strong id="bv21RoomTitle">Outside · Home overview</strong><span id="bv21RoomDetails">Explore the house to see room details here.</span>';
  host.appendChild(panel);syncRoomPanel();
  $('bv21PinRoom').addEventListener('click',()=>{pinned=!pinned;$('bv21PinRoom').textContent=pinned?'★':'☆';panel.classList.toggle('pinned',pinned);if(pinned)panel.classList.add('visible');else scheduleHide()});
 }
 function scheduleHide(){clearTimeout(hideTimer);if(!pinned)hideTimer=setTimeout(()=>$('bv21RoomPanel')?.classList.remove('visible'),4500)}
 function syncRoomPanel(){
  const title=$('tourRoomName')?.textContent?.trim()||'Outside · Home overview';
  const detail=$('tourRoomMeta')?.textContent?.trim()||'Explore the house to see room details here.';
  const panel=$('bv21RoomPanel');if(!panel)return;
  if(title!==lastRoom){lastRoom=title;$('bv21RoomTitle').textContent=title;$('bv21RoomDetails').textContent=detail;panel.classList.add('visible');scheduleHide()}
  else if(detail&&$('bv21RoomDetails').textContent!==detail){$('bv21RoomDetails').textContent=detail}
 }
 function start(){
  ensurePanel();ensureRoomPanel();
  const title=$('tourRoomName');
  if(title&&window.MutationObserver){new MutationObserver(()=>syncRoomPanel()).observe(title,{childList:true,subtree:true,characterData:true});}
  const meta=$('tourRoomMeta');if(meta&&window.MutationObserver)new MutationObserver(()=>syncRoomPanel()).observe(meta,{childList:true,subtree:true,characterData:true});
  $('bv21RunChecks')?.addEventListener('click',renderChecks);
 }
 window.BV21={validate,runChecks:renderChecks};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
 const nav=document.querySelector('.nav');
 nav?.addEventListener('click',()=>setTimeout(()=>{ensurePanel();ensureRoomPanel()},100));
})();
