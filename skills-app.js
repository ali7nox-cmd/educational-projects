'use strict';
const $=id=>document.getElementById(id), esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'), num=v=>String(v).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('abboud.skills.'+k))??d}catch{return d}};
function save(k,v){try{localStorage.setItem('abboud.skills.'+k,JSON.stringify(v))}catch{}}
const grades=['الأول','الثاني','الثالث','الرابع','الخامس','السادس'],levels=['تأسيسي','متوسط','متقدم'],modes=['حقائب المهارات','مسابقات','أوراق تفاعلية','للأسرة','أدوات مصوّرة'],icons=['🔢','📖','🎒','🧩'],tones=['#087a72','#b87d14','#3769aa','#815792'];
let prefs=read('prefs',{}),fav=read('fav',[]),best=read('best',{}),mode=0,g='',sub='',unit='',term='',q='',only=false,level=0,S,clock,hideTimer,game,minutes=0,board=false;
const url=new URL(location.href),V=$('view');
function btn(t,fn,c='',attrs=''){return '<button class="'+c+'" onclick="'+esc(fn)+'" '+attrs+'>'+t+'</button>'}
function sel(label,fn,items,v,all){return '<label>'+label+'<select onchange="'+esc(fn)+'">'+(all?'<option value="">'+all+'</option>':'')+items.map((x,i)=>'<option value="'+i+'" '+(String(i)===String(v)?'selected':'')+'>'+x+'</option>').join('')+'</select></label>'}
function apply(){document.documentElement.style.fontSize=prefs.zoom?'122%':'100%';document.body.style.wordSpacing=prefs.zoom?'0.12em':'';for(let k of ['quiet','contrast'])document.body.classList.toggle(k,!!prefs[k]);$('prefs').innerHTML='<div class="flex">'+['تكبير وتباعد','تباين عالٍ','تقليل المشتتات','قراءة تلقائية'].map((t,i)=>btn(t,'togglePref('+i+')','','aria-pressed="'+!!prefs[['zoom','contrast','quiet','auto'][i]]+'"')).join('')+btn('🔊 اقرأ الصفحة',"speak(V.innerText)")+btn('إيقاف القراءة','stopSpeech()')+'</div><div id="voiceSettings" class="flex"><label>صوت القراءة<select id="voiceOptions" onchange="voiceSetting(&quot;voice&quot;,this.value)"></select></label><label>سرعة القراءة<select id="voiceSpeed" onchange="voiceSetting(&quot;speed&quot;,this.value)"><option value="0.74">بطيئة</option><option value="0.88">هادئة</option><option value="1">عادية</option></select></label>'+btn('جرّب الصوت','speak("انظر إلى الصورة، ثم اختر الإجابة الصحيحة. أحسنت!")')+'</div>';voicePanel()}
function togglePref(i){let k=['zoom','contrast','quiet','auto'][i];prefs[k]=!prefs[k];save('prefs',prefs);apply()}
function access(){$('prefs').hidden=!$('prefs').hidden}
function stop(){clearInterval(guideTimer);clearInterval(clock);clearTimeout(hideTimer);stopSpeech();document.body.classList.remove('board');board=false}
function go(m,id='',push=true){stop();if(!id&&S?.grade&&g===''&&sub===''&&!only&&url.searchParams.has('id')){g=String(S.grade-1);sub=String(S.sub);unit=''}mode=m;S=skills.find(s=>s.id===id);if(push){let x=new URL(location.href);x.search='?m='+m;if(S)x.searchParams.set('id',S.id);history.pushState({},'',x)}
$('nav').innerHTML=modes.map((t,i)=>btn(t,'go('+i+')','','aria-pressed="'+(i===mode)+'"')).join('');
if(S)detail();else if(m===4)toolsPage();else catalog();scrollTo(0,0)}
function route(){let p=new URLSearchParams(location.search),m=Number(p.get('m'));go(modes[m]?m:0,p.get('id'),false)}
if(url.searchParams.get('book')==='1')term='0';
if(/^[1-6]$/.test(url.searchParams.get('grade')))g=String(+url.searchParams.get('grade')-1);
if(['math','arabic'].includes(url.searchParams.get('subject')))sub=url.searchParams.get('subject')==='math'?'0':'1';
window.onpopstate=route;
function catalog(){clearInterval(guideTimer);
V.innerHTML='<div class="hero panel"><b>التربية الفكرية · من الأول إلى السادس الابتدائي</b><h1>'+['ماذا ندرّس اليوم؟','طوّر نفسك','تدرّب خطوة بخطوة','أنا وأسرتي'][mode]+'</h1><p>'+['اختر مهارة لتجد شرحًا وتدريبًا وورقة للطباعة وتحديًا منزليًا.','اجمع النجوم وحاول تحسين نتيجتك. الوقت اختياري.','اختر صفّك ثم المادة، أو ابحث عن مهارة من أي صف.','اختر مهارة لخطة منزلية قصيرة تمتد خمسة أيام.'][mode]+'</p></div><div class="panel"><div class="grid filters" id="filters"></div><div class="flex between" style="margin-top:14px"><input type="search" aria-label="البحث بالمهارة" placeholder="ابحث عن مهارة…" value="'+esc(q)+'" oninput="q=this.value;cards()"><div class="flex">'+btn('♥ المفضلة','only=!only;unit="";catalog()','','aria-pressed="'+only+'"')+btn('عرض الكل',"resetFilters()")+'</div></div><small>الرياضيات ولغتي مرتّبتان بحسب فهرس كتاب التربية الفكرية لكل صف. الأنشطة من إعداد المنصة. اختر «تدريب عام» للمهارات المشتركة.</small></div><div class="flex between"><h2 id="count"></h2><a href="'+(mode===1?'./#games':'interactive-worksheets.html')+'">'+(mode===1?'كل الألعاب الجماعية والفردية':'مكتبة التمارين الأصلية')+' ↗</a></div><div id="cards" class="grid"></div>';
if(mode===0)$('cards').insertAdjacentHTML('beforebegin',teacherTools());filters();cards()}
function chapter(s){return s.grade?'الصف '+grades[s.grade-1]+' · الوحدة '+(s.sub?'الثانية':s.grade<4?'الثالثة':'الرابعة')+' · الدرس '+num(s.order):'تدريب عام · '+units[s.u]}
function ref(s){return s.grade?'<a class="btn" target="_blank" rel="noopener noreferrer" href="'+sourceFor(s.grade)+'">فهرس الصف '+grades[s.grade-1]+' على سهل ↗</a>':''}
function resetFilters(){g=sub=unit=term=q='';only=false;catalog()}
function filters(){
 $('filters').innerHTML=sel('١. الصف',"g=this.value;unit='';cards()",grades,g,'كل الصفوف')+sel('٢. المادة',"sub=this.value;unit='';if(+sub>1&&term==='0')term='';filters();cards()",subjects,sub,'كل المواد')+sel('٣. المحتوى',"term=this.value;unit='';cards()",['دروس الكتاب','تدريب عام'],term,'الأنشطة المناسبة')+'<div id="pickLesson"></div>'
}
function favorite(i){let id=skills[i].id;fav=fav.includes(id)?fav.filter(x=>x!==id):[...fav,id];save('fav',fav);cards()}
function norm(s){return s.replace(/[أإآ]/g,'ا').replace(/[ً-ْـ]/g,'')}
function cards(){
 const base=skills.filter(s=>{
  if(only&&!fav.includes(s.id)||sub!==''&&s.sub!==+sub)return false;
  if(term==='0'&&!s.grade||term==='1'&&s.grade)return false;
  if(s.grade)return g===''||+g+1===s.grade;
  if(s.general)return term==='1'||(only&&g==='');
  return g===''||s.grades.includes(+g+1)
 });
 if(unit!==''&&!base[unit])unit='';
 $('pickLesson').innerHTML=sel('٤. الدرس','unit=this.value;cards()',base.map(s=>(s.grade?num(s.grade)+' · '+num(s.order)+' ـ ':'')+s.name),unit,'كل الدروس');
 const list=base.filter((s,i)=>(unit===''||i===+unit)&&norm(s.name+' '+subjects[s.sub]+' '+chapter(s)).includes(norm(num(q.trim()))));
if(!S&&window.history?.replaceState){
 const target=new URL(location.href);
 for(const k of ['grade','subject','book'])target.searchParams.delete(k);
 if(g!=='')target.searchParams.set('grade',+g+1);
 if(sub==='0'||sub==='1')target.searchParams.set('subject',sub==='0'?'math':'arabic');
 if(term==='0')target.searchParams.set('book','1');
 history.replaceState({},'',target)
}
shown=list;$('count').textContent='المهارات المتاحة · '+num(list.length);
$('cards').innerHTML=list.map(s=>{let i=skills.indexOf(s),f=fav.includes(s.id);return '<article style="--tone:'+tones[s.sub]+'"><div class="flex between"><span class="tag">'+icons[s.sub]+' '+subjects[s.sub]+'</span>'+btn(f?'♥':'♡','favorite('+i+')','heart','aria-label="تفضيل '+s.name+'" aria-pressed="'+f+'"')+'</div><div><small>'+chapter(s)+'</small><h2>'+s.name+'</h2></div><p>'+(mode===3?s.home:s.prompt)+'</p>'+btn(['افتح الحقيبة','اختر التحدي','اختر المستوى','خطة الأسرة'][mode]+' ←',"go(mode,'"+s.id+"')",'primary')+'</article>'}).join('')||'<div class="panel">لا توجد مهارات مطابقة. '+btn('عرض جميع المهارات','resetFilters()')+'</div>'}
function shareLink(m=mode){return location.origin+location.pathname+'?m='+m+'&id='+S.id}
function qr(){let a=window.makeMatrix(shareLink()),c=$('qr'),ctx=c.getContext('2d');c.width=c.height=(a.length+8)*5;ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='black';a.forEach((r,y)=>r.forEach((b,x)=>{if(b)ctx.fillRect((x+4)*5,(y+4)*5,5,5)}))}
async function copyLink(){try{await navigator.clipboard.writeText(shareLink());$('copied').textContent='تم نسخ الرابط'}catch{prompt('انسخ رابط المهارة',shareLink())}}
function detail(){
let idx=legacy.indexOf(S);
V.innerHTML=btn('→ العودة إلى '+modes[mode],'go(mode)')+'<div class="hero panel" style="margin-top:14px"><b>'+subjects[S.sub]+' · '+chapter(S)+'</b><h1>'+S.name+'</h1><p>'+S.prompt+'</p></div>'+
(mode===3?family():'')+
(mode===0?'<div class="panel"><h2>الهدف والتطبيق</h2><p>أن يجيب الطالب إجابة صحيحة في خمسة من ستة تمارين في مهارة «'+S.name+'» بصورة مستقلة.</p><p><b>طريقة الشرح</b> · '+S.teach+'</p>'+btn('🔊 استمع للشرح','speak(S.teach)')+'</div>':'')+
'<div class="panel"><h2>'+['تدرّب وقيّم التقدم','تحدَّ نتيجتك','ورقة تفاعلية','تدريب منزلي'][mode]+'</h2><div class="grid filters">'+sel('المستوى','level=+this.value;record()',levels,level)+sel('مؤقت بصري اختياري','minutes=[0,5,10,15][this.selectedIndex]',['دون وقت','٥ دقائق','١٠ دقائق','١٥ دقيقة'],[0,5,10,15].indexOf(minutes))+'</div><p id="record"></p><p class="muted">التأسيسي بخيارين وتلميح، المتوسط بثلاثة خيارات عند توفرها، والمتقدم بمحاولة مستقلة. لا ينتهي النشاط بانتهاء الوقت.</p><div class="flex">'+btn(mode===1?'ابدأ التحدي':'ابدأ التدريب','startGame()','primary')+(mode===0?btn('تقييم قبلي','startGame(1)')+btn('تقييم بعدي','startGame(2)')+btn('سجل التقدم','progressSheet()')+btn('🏆 مسابقة','go(1,S.id)'):'')+(idx>=0&&idx<=18&&idx!==6?'<a class="btn" href="interactive-worksheets.html?skill='+S.id+'">تمارين إضافية ↗</a>':'')+'</div></div>'+
'<details '+(mode===2?'open':'')+'><summary>مولّد أوراق العمل والطباعة</summary><div class="grid filters">'+['اسم الطالب','اسم المعلم','المدرسة','الهدف'].map((x,i)=>'<label>'+x+'<input id="field'+i+'" maxlength="55" placeholder="اختياري"></label>').join('')+'</div><label>تمارين مخصصة بدل الجاهزة، حتى ٦ أسطر<textarea id="custom" rows="3" placeholder="اكتب كلمة أو مسألة في كل سطر"></textarea></label><small>لا تُحفظ الأسماء. للطباعة الاقتصادية أو حفظ PDF اختر وجهة الطباعة المناسبة.</small><div class="flex">'+btn('طباعة الورقة','worksheet()','primary')+btn('بطاقات للقص','cutouts()')+'</div></details>'+
(mode!==3?family():'')+
ref(S)+'<details ontoggle="if(this.open)qr()"><summary>مشاركة المهارة ورمز QR</summary><div class="flex"><canvas id="qr" aria-label="رمز رابط المهارة"></canvas>'+btn('نسخ الرابط','copyLink()')+'<span id="copied" role="status"></span><a class="btn" href="https://wa.me/?text='+encodeURIComponent(S.name+' '+shareLink())+'" target="_blank" rel="noopener noreferrer">واتساب</a></div></details>';record()}
function key(){return S.id+'-'+level}
function record(){let b=best[key()]||{};$('record').textContent='نتائج مشتركة على هذا المتصفح · أفضل نتيجة '+(b.top==null?'—':num(b.top)+' من ٦')+' · قبلي '+(b[1]==null?'—':num(b[1])+'/٦')+' · بعدي '+(b[2]==null?'—':num(b[2])+'/٦')}
function family(){let days=['اعرض المهارة أمام الطفل. '+S.teach,'جرّبا معًا أول تمرينين وقدّم تلميحًا عند الحاجة.',S.home,'كرّروا النشاط بأغراض مختلفة واتركوا للطفل وقتًا للمحاولة.','اطلب تطبيق المهارة مرة أخرى، ثم احتفل بالمحاولة واذكر ما تحسّن.'];return '<details '+(mode===3?'open':'')+'><summary>أنا وأسرتي · خمسة أيام</summary><p>خمس دقائق يوميًا. امدح الفعل بوضوح، مثل «أحسنت، أكملت الخطوة بنفسك». عند التعب اعرض استراحة ثم عُد إلى خطوة أسهل.</p><div class="flex">'+btn('عرض إرشادي لمدة دقيقة','guide()','primary')+btn('إيقاف العرض','endGuide()')+'</div><div id="guideBox" role="status"></div><ol>'+days.map((d,i)=>'<li><label><input style="display:inline;width:22px;min-height:22px;vertical-align:middle" type="checkbox" '+(read(S.id+i,false)?'checked':'')+' onchange="save(S.id+'+i+',this.checked);badge()">'+d+'</label></li>').join('')+'</ol><strong id="badge">'+(days.every((_,i)=>read(S.id+i,false))?'🏅 وسام الأسرة المتميزة':'')+'</strong> '+btn('أسبوع جديد','resetWeek()')+'</details>'}
function badge(){$('badge').innerText=[...V.querySelectorAll('input[type=checkbox]')].every(x=>x.checked)?'🏅 وسام الأسرة المتميزة':''}
function resetWeek(){V.querySelectorAll('input[type=checkbox]').forEach((x,i)=>{x.checked=false;save(S.id+i,false)});badge()}

