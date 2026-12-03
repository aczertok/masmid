/* Sifri: optional, accessible character interactions. No learner records or IDs are changed. */
const NER_LINES = {
 home: [
  ["cheer","Yasher koach! Every little step counts."],
  ["think","Ready for a little Torah challenge?"],
  ["happy","You and I make a great learning team!"],
  ["cheer","Let's make today's learning shine!"],
  ["happy","A few minutes of learning can go a long way!"]
 ],
 feedback: [
  ["cheer","Nice effort! Keep going!"],
  ["happy","Every answer helps you grow."],
  ["think","Take your time. You've got this!"],
  ["cheer","I'm cheering you on!"]
 ],
 finish: [
  ["cheer","You did it! Yasher koach!"],
  ["happy","Look how much you've learned!"],
  ["cheer","One more step on your Torah journey!"]
 ]
};
const _nerTapCount={home:0,feedback:0,finish:0};
const SIFRI_MOVES=["wave","pageflip","dance","peek","highfive"];
function sifriPlay(host,move){
 if(!host)return;
 for(const m of SIFRI_MOVES.concat(["cheer","think"]))host.classList.remove("sifri-perform-"+m);
 if(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches)return;
 void host.offsetWidth;
 host.classList.add("sifri-perform-"+move);
}
let _sifriCorrectCount=0;

function nerButton(kind,mood){
 const safe=NER_LINES[kind]?kind:"home";
 return `<div class="ner-interactive ner-${safe}">
  <button type="button" class="ner-tap" data-ner-tap="${safe}" aria-label="Tap Sifri for encouragement" title="Tap Sifri for encouragement">${ner(mood)}<span class="ner-touch-hint" aria-hidden="true">✦</span></button>
  <span class="ner-response" data-ner-response role="status" aria-live="polite"></span>
 </div>`;
}
document.addEventListener("click",e=>{
 const btn=e.target.closest?.("[data-ner-tap]");if(!btn)return;
 const kind=btn.dataset.nerTap,lines=NER_LINES[kind];if(!lines)return;
 const entry=lines[_nerTapCount[kind]++%lines.length],box=btn.closest(".ner-interactive"),text=box?.querySelector("[data-ner-response]");
 if(!box||!text)return;
 // Home messages belong inside the card content, where they can wrap instead of being clipped.
 if(kind==="home"){const copy=box.closest(".masmid-coach")?.querySelector(".masmid-coach-copy");if(copy&&text.parentElement!==copy)copy.appendChild(text)}
 const reduce=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
 btn.innerHTML=ner(entry[0])+'<span class="ner-touch-hint" aria-hidden="true">✦</span>';
 const move=SIFRI_MOVES[(_nerTapCount[kind]-1)%SIFRI_MOVES.length];
 sifriPlay(box,move);
 box.classList.remove("ner-reacting");
 if(!reduce){void box.offsetWidth;box.classList.add("ner-reacting");}
 text.textContent=typeof T==="function"?T(entry[1]):entry[1];
 const old=box._nerClear;if(old)clearTimeout(old);
 box._nerClear=setTimeout(()=>{box.classList.remove("ner-reacting");text.textContent="";},4100);
});

/* Sifri's persistent corner companion in lessons, practice and tests. */
let _nerCompanionTimer=0;
function nerCompanionMount(){
 const overlay=document.querySelector("#ov");if(!overlay)return null;
 let dock=document.querySelector("#ner-companion");
 if(!dock){
  dock=document.createElement("aside");dock.id="ner-companion";dock.className="ner-companion";
  dock.setAttribute("aria-label","Sifri learning companion");
  dock.innerHTML=`<button type="button" class="ner-companion-button" aria-label="Give Sifri a high five" title="Give Sifri a high five"><span class="ner-companion-character">${ner("happy")}</span><span class="ner-companion-spark" aria-hidden="true">✦</span></button><span class="ner-companion-bubble" role="status" aria-live="polite"></span><span class="ner-companion-meter" aria-hidden="true"><span></span></span>`;
  overlay.appendChild(dock);
  dock.querySelector("button").addEventListener("click",()=>{
   const lines=NER_LINES.feedback,[mood,message]=lines[_nerTapCount.feedback++%lines.length];
   nerCompanionReact(mood,message,"highfive");
  });
 }
 return dock;
}
function nerCompanionReact(mood,message,action){
 const dock=document.querySelector("#ner-companion");if(!dock)return;
 const character=dock.querySelector(".ner-companion-character"),bubble=dock.querySelector(".ner-companion-bubble");
 if(!character||!bubble)return;
 character.innerHTML=ner(mood||"happy");
 dock.classList.remove("ner-perform-cheer","ner-perform-think","ner-perform-highfive","ner-perform-wave","ner-perform-dance","ner-perform-pageflip","ner-perform-peek");
 const motion=action||(mood==="cheer"?"cheer":mood==="think"?"think":"wave");
 sifriPlay(dock,motion);
 if(!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches){void dock.offsetWidth;dock.classList.add("ner-perform-"+motion)}
 bubble.textContent=message?(typeof T==="function"?T(message):message):"";
 clearTimeout(_nerCompanionTimer);
 _nerCompanionTimer=setTimeout(()=>{if(!dock.isConnected)return;dock.classList.remove("ner-perform-cheer","ner-perform-think","ner-perform-highfive","ner-perform-wave");bubble.textContent="";},3000);
}
function nerCompanionStep(step){
 const dock=nerCompanionMount();if(!dock)return;
 const done=R?R.doneCount:0,total=R?Math.max(1,R.total):1;
 dock.style.setProperty("--ner-progress",Math.round(100*done/total)+"%");
 dock.classList.toggle("ner-companion-learning",!!step&&step.t==="learn");
 if(done>0&&done%4===0&&dock.dataset.milestone!==String(done)){
  dock.dataset.milestone=String(done);
  nerCompanionReact("cheer","You're making progress!","wave");
 }
}
function nerCompanionAnswer(correct){
 const moves=["cheer","pageflip","dance","highfive"];
 const move=correct?moves[_sifriCorrectCount++%moves.length]:"think";
 nerCompanionReact(correct?"cheer":"think",correct?"Yasher koach! That was terrific!":"Almost! Let's learn from this one.",move);
}
function nerCompanionFinish(passed){
 nerCompanionReact(passed?"cheer":"think",passed?"You did it! Yasher koach!":"You can try again. I'll be cheering!",passed?"dance":"think");
}
