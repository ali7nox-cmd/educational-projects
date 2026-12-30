function mix(a){a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function options(row){return mix([row[1],...(row[2]?mix(row.slice(2)).slice(0,level+1):mix(S.answers.filter(a=>a!==row[1])).slice(0,level+1))])}
function dir(){return S.ltr||['count','add','subtract','money','patterns','distance','path','memory'].includes(S.id)?'ltr':'rtl'}
function startGame(test=0,rows=S.pairs){
stop();game={test,rows:S.ordered?rows.slice():mix(rows),pos:0,miss:[],score:0,old:best[key()]?.top||0};
V.innerHTML='<div class="flex between">'+btn('→ خروج','go(mode,S.id)')+btn('وضع السبورة','flipBoard(this)')+'</div><div id="task" class="panel center" style="margin-top:12px"><div id="timer"></div><div id="round"></div></div>';if(minutes){const end=Date.now()+60000*minutes;function tick(){const s=Math.max(0,Math.ceil((end-Date.now())/1000));$('timer').innerHTML=s?num(Math.floor(s/60))+':'+num(String(s%60).padStart(2,'0'))+'<progress max="'+minutes*60+'" value="'+s+'"></progress>':'انتهى الوقت المقترح، أكمل على راحتك.';if(!s)clearInterval(clock)}clock=setInterval(tick,500);tick()}round();scrollTo(0,0)}
function flipBoard(b){board=!board;document.body.classList.toggle('board',board);b.textContent=board?'إنهاء وضع السبورة':'وضع السبورة'}
let calculation='';
function keypad(){
 calculation='';
 return '<details open><summary>الآلة الحاسبة</summary><div class="calc"><output id="display" aria-live="polite">٠</output>'+['7','8','9','4','5','6','1','2','3','0','+','−','C','⌫','='].map((n,i)=>btn(num(n),'keyPress('+i+')')).join('')+'</div></details>'
}
function keyPress(i){
 const key=['7','8','9','4','5','6','1','2','3','0','+','−','C','⌫','='][i];
 if(key==='C')calculation='';
 else if(key==='⌫')calculation=calculation.slice(0,-1);
 else if(key==='='){
  const m=calculation.match(/^([0-9]+)([+−])([0-9]+)$/);
  if(m)calculation=String(+m[1]+(m[2]==='+'?1:-1)*Number(m[3]))
 }else if(/^[0-9]{1,4}([+−][0-9]{0,4})?$/.test(calculation+key))calculation+=key;
 $('display').textContent=num(calculation||0)
}
function writeCheck(){
 if(game.lock||$('written').disabled||!$('written').value.trim())return;
 const input=$('written').value.trim().replace(/ +/g,' ');
 const right=game.rows[game.pos][1];
 game.choices=[right,input];
 answer(input===right?0:1)
}
function round(){
clearTimeout(hideTimer);window.speechSynthesis?.cancel();
let a=game,r=a.rows[a.pos];if(!r)return result();
a.choices=options(r);a.tried=false;a.lock=false;a.hints=0;
$('round').innerHTML='<div class="flex between"><b>'+S.name+' · '+num(a.pos+1)+' من '+num(a.rows.length)+'</b>'+(a.test?'':'<span id="stars">⭐ '+num(a.score)+'</span>')+'</div><progress aria-label="الأسئلة المكتملة" max="'+a.rows.length+'" value="'+a.pos+'"></progress><h2 tabindex="-1" id="prompt">'+S.prompt+'</h2><div id="cue" class="big '+dir()+'">'+r[0]+'</div><div class="answers flex">'+a.choices.map((c,i)=>btn(c,'answer('+i+')','','draggable="true" ondragstart="event.dataTransfer.setData(\'text/plain\',\''+i+'\')"')).join('')+'</div><div id="drop" style="border:2px dashed #98b8bf;border-radius:14px;margin:12px auto;padding:8px">اضغط على الإجابة أو اسحبها هنا</div><div id="msg" role="status"></div><div class="flex" style="justify-content:center">'+btn('🔊 استمع','listen()')+(!a.test&&level<2?btn('تلميح','hint()'):'')+'<span id="next"></span></div>';
$('drop').ondragover=e=>e.preventDefault();$('drop').ondrop=e=>{e.preventDefault();let n=e.dataTransfer.getData('text/plain');if(/^[0-3]$/.test(n)&&a.choices[n])answer(+n)};
$('prompt').focus({preventScroll:true});
if(S.audioTask){
 const parts=r[0].split('. ');
 $('cue').innerHTML=parts.at(-1)+'<details><summary>إظهار نص الاستماع</summary>'+parts[0]+'</details>'
}
if(S.calculator)$('cue').insertAdjacentHTML('afterend',keypad());
if(S.typing){
 V.querySelectorAll('.answers button').forEach(b=>b.hidden=true);
 $('drop').innerHTML='<div class="writing"><input id="written" aria-label="إجابتي" maxlength="60" autocomplete="off" spellcheck="false" onkeydown="if(event.key===&quot;Enter&quot;)writeCheck()"> '+btn('تحقّق','writeCheck()','primary')+'</div>';
 $('drop').ondrop=null;
 if(S.recall){
 $('written').disabled=true;
 hideTimer=setTimeout(()=>{$('cue').textContent='اكتب الآن';$('written').disabled=false;$('written').focus()},[6000,4500,3000][level])
 }
}
if(S.id==='memory'){for(let b of V.querySelectorAll('.answers button'))b.disabled=true;hideTimer=setTimeout(()=>{$('cue').textContent='؟';for(let b of V.querySelectorAll('.answers button'))b.disabled=false},[5500,4000,3000][level])}
if(prefs.auto)listen()}
function listen(){let r=game.rows[game.pos];if(S.recall){speak(S.prompt);return}speak(S.prompt+' '+(S.id==='memory'?'':r[0].replace(/<[^>]*>/g,' ').replaceAll('+',' زائد ').replaceAll('−',' ناقص '))+' . '+(S.typing?'':game.choices.join(' أو ')))}
function hint(){let a=game;if(a.lock)return;a.tried=true;a.hints++;let r=a.rows[a.pos];$('msg').textContent=a.hints===1?S.teach:'لاحظ الإجابة الصحيحة · '+r[1];if(a.hints>1){if(!S.typing)V.querySelectorAll('.answers button')[a.choices.indexOf(r[1])].style.outline='4px solid #008571';speak(r[1])}else speak(S.teach)}
function showProgress(a, earned) {
  const bar = $('round').querySelector('progress');
  const target = a.pos + 1;
  const stars = $('stars');
  if (stars && earned) {
    stars.textContent = '⭐ ' + num(a.score);
    stars.classList.add('earned');
  }
  bar.setAttribute('aria-valuetext', num(target) + ' من ' + num(a.rows.length));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const start = performance.now();
  function step(now) {
    if (!bar.isConnected) return;
    const t = (now - start) / 240;
    if (t >= 1 || reduced.matches || prefs.quiet || !window.skillEase) {
      bar.value = target;
      return;
    }
    bar.value = target - 1 + window.skillEase(t);
    requestAnimationFrame(step);
  }
  step(start);
}
function answer(i){let a=game;if(a.lock||(!S.typing&&V.querySelectorAll('.answers button')[i].disabled))return;
let r=a.rows[a.pos],ok=a.choices[i]===r[1];if(!ok&&!a.test&&level<2){a.tried=true;$('msg').textContent='حاول مرة أخرى. '+S.teach;return}
a.lock=true;if(S.typing)$('written').disabled=true;if(ok&&!a.tried)a.score++;else a.miss.push(r);
showProgress(a, ok && !a.tried);
let msg=a.test?'سُجّلت الإجابة':ok?(a.tried?'أحسنت المحاولة!':'أحسنت! ⭐'):'الإجابة الصحيحة هي '+r[1];$('msg').textContent=msg;if(prefs.auto)speak(msg);V.querySelectorAll('.answers button').forEach((b,j)=>{b.disabled=true;if(!a.test&&a.choices[j]===r[1])b.className='primary'});
$('next').innerHTML=btn(a.pos===a.rows.length-1?'النتيجة':'التالي ←','game.pos++;round()','primary');$('next').firstChild.focus()}
function result(){let a=game;stop();let b=best[key()]||{};if(a.rows.length===6){if(a.test)b[a.test]=a.score;else b.top=Math.max(a.old,a.score);best[key()]=b;save('best',best)}
V.innerHTML='<div class="panel center"><h1>أكملت النشاط!</h1><div class="big">'+num(a.score)+' من '+num(a.rows.length)+'</div><p>إجابات صحيحة من المحاولة الأولى دون مساعدة</p><p>'+(!a.test&&a.score>a.old&&a.rows.length===6&&a.old?'تجاوزت أفضل نتيجة سابقة لك على هذا الجهاز!':'')+'</p><p>'+('⭐'.repeat(a.score))+'</p>'+(a.miss.length?'<p>تدرّب مرة أخرى على</p><p class="'+dir()+'">'+a.miss.map(r=>r[0]).join(' • ')+'</p>'+btn('أعد هذه التمارين فقط','startGame(0,game.miss)','primary'):'🏅 أتقنت تمارين هذه الجولة')+' '+btn('العودة للمهارة','go(mode,S.id)')+'</div><div class="panel"><h2>شهادة تشجيع</h2><div class="flex"><input placeholder="اسم الطالب (اختياري)" aria-label="اسم الطالب" id="name" maxlength="45">'+btn('طباعة الشهادة','certificate()')+'</div></div>'}
function printPage(html){$('paper').innerHTML=html;window.print()}
function certificate(){printPage('<div class="cert">العبود للتعليم<h1>شهادة تقدير</h1><p>نبارك للطالب</p><h2>'+esc($('name').value||'........................')+'</h2><p>إكمال تدريب «'+S.name+'» في المستوى '+levels[level]+'</p><h2>شكرًا لمثابرتك</h2>'+new Date().toLocaleDateString('ar-SA')+'</div>')}
function worksheet(){let fields=['الطالب','المعلم','المدرسة','الهدف'].map((x,i)=>x+' • '+esc($('field'+i).value||[ '................','................','................',S.name][i])).join('　');
let rows=$('custom').value.split('\n').filter(x=>x.trim()).slice(0,6);
printPage('<h2>العبود للتعليم · '+S.name+' · '+levels[level]+'</h2>'+chapter(S)+'<br>'+fields+'<hr>'+(rows.length?rows.map((x,i)=>'<section>'+num(i+1)+' ـ '+esc(x.slice(0,70))+'　 ....................</section>').join(''):'<b>'+S.prompt+'</b>'+S.pairs.map((r,i)=>'<section>'+num(i+1)+' ـ <bdi dir="'+dir()+'">'+r[0]+'</bdi><br>'+(level===2||S.typing?'................................':options(r).map(c=>'○ '+c).join('　 '))+'</section>').join('')))}
function cutouts(){printPage('<h2>'+S.name+' · قصّ البطاقات وطابق كل سؤال بإجابته</h2><div class="flex tiles">'+[...S.pairs.map(r=>r[0]),...mix(S.pairs.map(r=>r[1]))].map(x=>'<div class="tile '+dir()+'">'+x+'</div>').join('')+'</div>')}
const tiles=['💧 ماء','🍽️ طعام','✋ توقّف','🤝 مساعدة','🛋️ راحة','🚻 الحمام','😊 سعيد','😢 حزين','😠 غاضب','😟 قلق','😴 متعب','🎲 ألعب','🛏️ أستيقظ','🪥 أنظف أسناني','👕 أرتدي ملابسي','🎒 أذهب للمدرسة','📖 أقرأ','🧼 أغسل يدي','🍎 أتناول وجبة','🧸 أرتب ألعابي','🌙 أنام'];
let routine=read('routine',[12,13,14,15]),stars=read('stars',0),reward=read('reward',0);
function tile(i){let [sym,...words]=tiles[i].split(' ');return '<span>'+sym+'</span>'+words.join(' ')}
function toolsPage(){V.innerHTML='<div class="hero panel"><b>للمدرسة والبيت</b><h1>بطاقاتي ويومي</h1><p>اضغط لسماع البطاقة أو أضفها إلى جدولك.</p></div><div class="panel"><h2>لوحة التعزيز</h2>'+sel('أختار مكافأتي','reward=+this.value;save("reward",reward);toolsPage()',['وقت للرسم','لعبة أحبها','قصة أختارها'],reward)+'<div class="big" role="status">'+('⭐'.repeat(stars)+'☆'.repeat(5-stars))+'</div>'+(stars===5?'<p>حان وقت المكافأة التي اخترتها!</p>':btn('أضف نجمة','setStars(stars+1)','primary'))+' '+btn('من جديد','setStars(0)')+'</div><section class="panel"><h2>جدولي المصوّر</h2><p>اضغط على المهمة عند إنجازها. استخدم السهم لتقديمها في الجدول.</p><div class="tiles flex" id="routine"></div><p id="note" role="status"></p>'+btn('طباعة الجدول','printTiles(routine)')+'</section><section class="panel"><div class="flex between"><h2>المشاعر والاحتياجات والروتين</h2>'+btn('طباعة البطاقات','printTiles(tiles.map((_,i)=>i))')+'</div><div class="flex tiles">'+tiles.map((x,i)=>'<div class="tile">'+btn(tile(i),'speak(tiles['+i+'].split(" ").slice(1).join(" "))')+' '+btn('＋','appendTile('+i+')','','aria-label="أضف '+x+'"')+'</div>').join('')+'</div></section>';drawRoutine()}
function setStars(n){stars=n;save('stars',n);toolsPage()}
function appendTile(i){if(routine.length>=12){alert('الجدول يتسع لـ ١٢ مهمة. احذف مهمة لإضافة أخرى.');return}routine.push(i);drawRoutine();$('note').innerText='أضيفت '+tiles[i]}
function moveTile(i){[routine[i-1],routine[i]]=[routine[i],routine[i-1]];drawRoutine()}
function drawRoutine(){save('routine',routine);$('note').textContent='';$('routine').innerHTML=routine.map((x,i)=>'<div class="tile">'+btn(num(i+1)+tile(x),"this.classList.toggle('done')")+'<br>'+(i?btn('→','moveTile('+i+')','','aria-label="تقديم المهمة"'):'')+btn('×','routine.splice('+i+',1);drawRoutine()','','aria-label="حذف المهمة"')+'</div>').join('')||'أضف بطاقة من الأسفل.'}
function printTiles(a){printPage('<h2>العبود للتعليم · '+(a===routine?'جدولي اليومي':'بطاقاتي المصوّرة')+'</h2><div class="flex tiles">'+a.map((x,i)=>'<div class="tile">'+(a===routine?num(i+1):'')+tile(x)+'</div>').join('')+'</div>')}
let guideTimer;
function endGuide(){clearInterval(guideTimer);window.speechSynthesis?.cancel();$('guideBox').innerHTML=''}
function guide(){
 endGuide();let index=0;
 const stages=[['١. شاهد','اعرض مثالًا واحدًا بهدوء. '+S.teach],['٢. جرّب',S.prompt],['٣. تحقّق','الإجابة في هذا المثال هي '+S.pairs[0][1]],['٤. ساعد','اترك وقتًا للمحاولة، ثم أشر إلى الجزء المهم إذا لزم الأمر.'],['٥. طبّق',S.home],['٦. شجّع','سمِّ الفعل الذي نجح فيه طفلك، واشكره على المحاولة.']];
 function frame(){if(!$('guideBox')||index===6){clearInterval(guideTimer);return}const [title,body]=stages[index];$('guideBox').innerHTML='<div class="hero panel center"><h2>'+title+'</h2><p>'+body+'</p>'+([1,2].includes(index)?'<div class="big '+dir()+'">'+S.pairs[0][0]+'</div>':'')+'<progress value="'+(++index)+'" max="6"></progress></div>';if(prefs.auto)speak(body)}
 frame();guideTimer=setInterval(frame,10000)
}
function progressSheet(){let b=best[key()]||{};printPage('<h1>سجل متابعة المهارة</h1><p>'+S.name+' · '+levels[level]+'</p><p>الطالب ........................　 المعلم ........................</p><p>نتائج المتصفح المشتركة · قبلي '+num(b[1]??'—')+' من ٦ · بعدي '+num(b[2]??'—')+' من ٦</p><p>سجّل ملاحظتك لكل تمرين وحدّد نوع المساعدة.</p>'+S.pairs.map(r=>'<section><bdi dir="'+dir()+'">'+r[0]+'</bdi><br>□ مستقل　 □ بمساعدة　 □ يحتاج تدريبًا<br>ملاحظة ........................................</section>').join(''))}
function teacherTools(){return '<details style="margin-top:16px"><summary>حصة انتظار · اختر المدة</summary><p>اختر مدة لبدء تحدٍّ عشوائي من المهارات المعروضة. يمكنك تغيير الصف والمادة أولًا.</p><div class="flex">'+[5,10,15].map(n=>btn(num(n)+' دقائق','quick('+n+')')).join('')+'</div></details><details><summary>تحدّي المعلمين · وسيلة من بيئتي</summary><p>اختر مهارة واحدة وصمّم وسيلة من أدوات الصف. جرّبها مع زميل ثم قيّماها وفق وضوح التعليمات وسهولة الاستخدام وفرصة العمل المستقل. تجنّب تضمين بيانات الطلاب.</p>'+btn('اطبع بطاقة التحكيم','rubric()')+'</details>'}
function quick(n){if(!shown.length){alert('اختر تصنيفًا تظهر فيه مهارات أولًا.');return}minutes=n;go(1,mix(shown)[0].id);startGame()}
function rubric(){printPage('<h1>تحدّي المعلمين · وسيلة من بيئتي</h1><p>اسم الوسيلة .......................... المهارة ..........................</p>'+['وضوح التعليمات','سهولة استخدام الوسيلة','دعم استقلالية الطالب'].map(x=>'<section>'+x+'　 □ ١　 □ ٢　 □ ٣<br>ملاحظة ................................</section>').join('')+'<p>١ تحتاج تطويرًا · ٢ مناسبة · ٣ متميزة</p><p>المجموع ....... من ٩</p>')}
let shown=[];
apply();route()
