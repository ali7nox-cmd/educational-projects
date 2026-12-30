'use strict';
let speechRun=0, activeSpeech;
const engine=window.speechSynthesis;
function arabicVoices(){
 return (engine?.getVoices()||[]).filter(v=>/^ar([-_]|$)/i.test(v.lang)).sort((a,b)=>voiceRank(b)-voiceRank(a));
}
function voiceRank(v){
 return (/^ar[-_]SA/i.test(v.lang)?10:0)+(/natural|neural|enhanced|premium/i.test(v.name)?4:0)+(v.localService?1:0);
}
function voicePanel(){
 const box=$('voiceOptions');
 if(!box)return;
 const voices=arabicVoices();
 box.innerHTML='<option value="">تلقائي · أولوية للصوت السعودي</option>'+voices.map(v=>'<option value="'+esc(v.voiceURI)+'">'+esc(v.name+' · '+v.lang)+'</option>').join('');
 box.value=voices.some(v=>v.voiceURI===prefs.voice)?prefs.voice:'';
 $('voiceSpeed').value=prefs.speed||'0.88';
}
engine?.addEventListener?.('voiceschanged',voicePanel);
function voiceSetting(k,val){stopSpeech();prefs[k]=val;save('prefs',prefs)}
function stopSpeech(){
 speechRun++;activeSpeech=null;engine?.cancel();
 if($('speechNote'))$('speechNote').textContent='';
}
function speechProblem(){
 const note=$('speechNote');
 if(note)note.textContent='تعذّر النطق بالعربية. اختر صوتًا عربيًا من سهولة الوصول أو ثبّت العربية في إعدادات النطق بالجهاز.';
}
function cleanSpeech(s){
 return String(s).replace(/<[^>]*>/g,' ').replace(/[\p{Extended_Pictographic}\uFE0F\u200d●■▲▬★◆♥〰∿﹏┃━╱【】⟦⟧·]+/gu,' ')
 .replaceAll('+',' زائد ').replaceAll('−',' ناقص ').replaceAll('×',' ضرب ').replaceAll('÷',' مقسوم على ').replaceAll('=',' يساوي ').replace(/\s+/g,' ').trim();
}
function speak(s){
 stopSpeech();
 const run=speechRun, text=cleanSpeech(s);
 if(!text)return;
 if(!engine||!window.SpeechSynthesisUtterance)return speechProblem();
 const voices=arabicVoices(),voice=voices.find(v=>v.voiceURI===prefs.voice)||voices[0];
 const parts=text.match(/.{1,155}(?:\s|$)|\S+/gu)||[text];
 function readPart(index,retry=false){
  if(run!==speechRun||index>=parts.length)return;
  const u=activeSpeech=new SpeechSynthesisUtterance(parts[index]);
  if(voice&&!retry)u.voice=voice;
  u.lang=u.voice?.lang||'ar-SA';u.rate=Number(prefs.speed)||0.88;u.volume=1;u.pitch=1;
  u.onend=()=>{if(activeSpeech===u)readPart(index+1)};
  u.onerror=e=>{
   if(run!==speechRun||activeSpeech!==u||['canceled','interrupted'].includes(e.error))return;
   if(voice&&!retry)readPart(index,true);else speechProblem();
  };
  try{if(engine.paused)engine.resume();engine.speak(u)}catch{speechProblem()}
 }
 readPart(0);
}
function questionSpeech(){
 const q=game.rows[game.pos][0];
 if(S.recall||S.id==='memory')return S.prompt;
 const cue=cleanSpeech(q).replace(/^—\s*/,'');
 let question=shapeLesson()?cue:S.prompt+' '+cue;
 if(S.audioTask)question=cue;
 if(S.name==='قريب وبعيد')question='أَيْنَ الكُرَةُ بِالنِّسْبَةِ إِلَى البَيْت؟';
 if(S.name==='الخط المستقيم والمتعرّج')question='مَا نَوْعُ الخَطّ؟';
 if(S.name==='المجسّمات')question='ما أقرب مُجَسَّم لهذا الغرض؟';
 if(S.name==='مستوٍ أم مجسّم؟'||S.name==='كبير وصغير'||S.name==='طويل وقصير')question=S.prompt;
 const options=S.typing?[]:game.choices.map(cleanSpeech);
 return question+(options.length&&options.every(x=>/[\p{L}\p{N}]/u.test(x))?' '+(question.endsWith('؟')?'':'. ')+'الخيارات، '+options.join('، أو ')+'.':'');
}
function listen(){speak(questionSpeech())}
