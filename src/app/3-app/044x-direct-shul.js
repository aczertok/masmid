/* One-tap entry to the existing learning room without the globe or map.
   Uses the current subject, profile-scoped learners and the existing 3D room. */
function visitShul(){
 setCourse(S.course);
 const courseId=CRS.id, model=mapModel();
 if(!model){toast("This learning room is not available yet.");return}
 const rooms=[];
 model.lands.forEach(land=>land.items.forEach(it=>{if(it.live)rooms.push(it)}));
 if(!rooms.length){toast("This learning room is not available yet.");return}
 const current=typeof ltPos==="function"?ltPos():null;
 const ui=current&&current.u?CRS.units.findIndex(u=>u.key===current.u):-1;
 const it=rooms.find(item=>item.u&&ui>=item.u[0]&&ui<item.u[1])||rooms[0];
 const people=typeof socAll==="function"?socAll().filter(p=>{
  const c=p.card||{},same=c.courseId===courseId||c.course===CRS.chip.t;
  if(!same||!it.u)return same;
  const n=CRS.units.findIndex(u=>u.key===c.unitKey);
  return n<0||(n>=it.u[0]&&n<it.u[1]);
 }):[];
 const back=()=>{tab="home";render();scrollTo(0,0)};
 const learn=()=>{
  setCourse(courseId);tab="learn";render();scrollTo(0,0);
  const next=courseNext(CRS);
  if(next)setTimeout(()=>openNode(next.ui,next.i),260);
 };
 beisMedrash({it,ppl:people,back,learn});
}
