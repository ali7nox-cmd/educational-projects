'use strict';
const figures={
 '◆':'<path d="M160 6 232 80 160 154 88 80Z"/>',
 '★':'<path d="M160 6 181 55 235 58 194 95 206 149 160 120 114 149 126 95 85 58 139 55Z"/>',
 '♥':'<path d="M160 150C45 70 99 -16 160 39C221 -16 275 70 160 150Z"/>',
 '●':'<circle cx="160" cy="80" r="68"/>',
 '▲':'<path d="M160 10 80 148H240Z"/>',
 '■':'<rect x="94" y="14" width="132" height="132"/>',
 '▬':'<rect x="44" y="24" width="232" height="112"/>',
 cube:'<path fill="#59c7ba" d="M90 38 148 7 230 32 174 66Z"/><path d="M90 38 174 66V153L90 124Z"/><path fill="#064c55" d="M174 66 230 32V120L174 153Z"/>',
 cylinder:'<path d="M100 30V130A60 22 0 0 0 220 130V30Z"/><ellipse fill="#64d5bf" cx="160" cy="30" rx="60" ry="22"/>',
 cone:'<path d="M160 8 83 130A77 24 0 0 0 237 130Z"/><path fill="#064c55" d="M160 8 237 130Q226 147 195 149Z"/>',
 box:'<path fill="#59c7ba" d="M34 55 108 14 286 42 216 84Z"/><path d="M34 55 216 84V150L34 121Z"/><path fill="#064c55" d="M216 84 286 42V108L216 150Z"/>'
};
const flatNames={'دائرة':'●','مربع':'■','مثلث':'▲','مستطيل':'▬'};
const shapeLesson=()=>Object.hasOwn(flatNames,S.name.slice(2));
function illustration(body){
 return '<svg aria-hidden="true" class="scene" viewBox="0 0 320 160" fill="#04776e">'+body+'</svg>';
}
function diagram(q){
 const i=S.pairs.findIndex(row=>row[0]===q);
 if(S.name==='الخط المستقيم والمتعرّج'){
  const paths=['M24 80H296','M65 144L255 16','M160 13V147','M20 80Q55 -20 90 80T160 80T230 80T300 80','M20 80 76 28 132 130 188 28 244 130 300 80','M20 70Q55 156 90 70T160 70T230 70T300 70'];
  return illustration('<path stroke="#075f65" stroke-width="12" stroke-linejoin="round" stroke-linecap="round" fill="none" d="'+paths[i]+'"/>');
 }
 if(S.name==='قريب وبعيد'){
  const left=q.indexOf('⚽')<q.indexOf('🏠'), near=/⚽🏠|🏠⚽/.test(q);
  const house=left?206:10, ball=left?(near?166:41):(near?154:279);
  return illustration(`<path fill="#d3eae2" d="M0 129H320V142H0Z"/>
  <g transform="translate(${house},0)"><rect x="10" y="59" width="84" height="70" rx="3" fill="#f6ce87"/>
  <path fill="#b34c35" d="M0 62 52 15 104 62V68H0Z"/><path fill="#70452e" d="M24 129V84H50V129Z"/>
  <rect fill="#95d8f0" stroke="#214860" stroke-width="4" x="61" y="83" width="21" height="21"/></g>
  <g transform="translate(${ball},99)" fill="#0d3049"><circle r="29" fill="white" stroke="#0d3049" stroke-width="3"/>
  <path d="M0 -12 12 -3 7 10H-7L-12 -3Z M-10 -27 0 -20 10 -27Z M-29 0 -20 -6 -23 -17Z M29 0 20 -6 23 -17Z M-22 19 -10 18 -8 28Z M22 19 10 18 8 28Z"/>
  <path stroke="#0d3049" stroke-width="2" d="M0 -12V-20 M12 -3 21 -7 M-12 -3 -21 -7 M7 10 13 21 M-7 10 -13 21"/></g>`);
 }
 if(S.name==='مستوٍ أم مجسّم؟'||S.name==='المجسّمات'){
  const key=flatNames[q]||({'كرة':'ball','مكعب':'cube','أسطوانة':'cylinder'})[q]||['football','dice','cylinder','cone','box','orange'][i];
  if(key==='ball')return illustration('<defs><radialGradient id="orb" cx=".3" cy=".25" r=".78"><stop stop-color="#b9ffef"/><stop offset=".48" stop-color="#079484"/><stop offset="1" stop-color="#063c50"/></radialGradient></defs><circle cx="160" cy="80" r="70" fill="url(#orb)"/>');
  return figures[key]?illustration(figures[key]):largeIcon({football:'⚽',orange:'🍊',dice:'🎲'}[key]);
 }
 if(shapeLesson()){
  if(i===4){
   const real={'الدائرة':'<circle cx="160" cy="80" r="69" fill="#d69826"/><circle cx="160" cy="80" r="60" fill="#ffe391" stroke="#a66c14" stroke-width="4"/><text x="160" y="108" text-anchor="middle" font-size="86" fill="#815018">١</text>','المربع':figures['■']+'<g fill="white"><circle cx="124" cy="44" r="10"/><circle cx="160" cy="80" r="10"/><circle cx="196" cy="116" r="10"/></g>','المثلث':'<path d="M160 14 84 143H236Z" stroke="#bb392a" stroke-width="12" stroke-linejoin="round" fill="white"/><path stroke="#133350" stroke-width="11" d="M160 61V104M160 113V125"/>','المستطيل':'<path fill="#aa6834" d="M115 6H205V154H115Z"/><circle fill="#ffe08a" cx="187" cy="85" r="6"/>'};
   return illustration(real[S.name]);
  }
  const symbol=q.split(' ')[0];
  return (figures[symbol]?illustration(figures[symbol]):'')+'<div dir="rtl">'+esc(q.replace(/^[▲●■▬] /,''))+'</div>';
 }
 if(figures[q])return illustration(figures[q]);
 if(S.name==='طويل وقصير')return illustration(q.split('<br>').map((row,n)=>'<text x="4" y="'+(53+n*76)+'" font-size="34">'+row.split(' ')[0]+'</text><path stroke="#076b65" stroke-width="12" d="M56 '+(42+n*76)+'h'+(row.match(/━/g).length*48)+'"/>').join(''));
 if(S.name==='كبير وصغير')return illustration(q.replace(/<[^>]*>/g,'').split(' ').map((v,n)=>{
  const color=({'🔴':'#d52b32','🟩':'#008147','🔵':'#166ad0'})[v],r=!!color===(i<3)?61:21,x=82+n*156;
  return '<g stroke="#173956" stroke-width="2" fill="'+(color||'white')+'">'+(q.includes('🟩')?'<rect x="'+(x-r)+'" y="'+(80-r)+'" width="'+2*r+'" height="'+2*r+'"/>':'<circle cx="'+x+'" cy="80" r="'+r+'"/>')+'</g>';
 }).join(''));
 return visualText(q);
}
function largeIcon(icon){return '<span class="large-icon">'+icon+'</span>'}
function visualText(q){
 const labeled=q.match(/^(\p{Extended_Pictographic}\uFE0F?) (.+)$/u);
 if(labeled&&/[ء-ي]/.test(labeled[2])&&!labeled[2].includes('<'))return largeIcon(labeled[1])+'<span>'+labeled[2]+'</span>';
 const pile=q.match(/^([⭐🍎●🔵]+)(?: — (.*))?$/u);
 if(pile)return '<div class="pile">'+Array.from(pile[1],s=>'<span>'+s+'</span>').join('')+'</div>'+(pile[2]||'');
 if(/^\p{Extended_Pictographic}\uFE0F?$/u.test(q))return largeIcon(q);
 if(!/[ء-ي]/.test(q.replace(/<[^>]+>/g,''))&&/[●★▲\p{Extended_Pictographic}]/u.test(q)){
 const length=Math.max(...q.split('<br>').map(x=>Array.from(x.replace(/[\s️]/g,'')).length));
 return '<div class="symbols" style="--size:'+Math.min(20,76/length)+'vw">'+q+'</div>';
 }
 return q;
}
function renderQuestion(q){
 if(S.audioTask||S.recall||S.typing)return;
 $('cue').innerHTML=diagram(q);
 if(shapeLesson()){
  $('prompt').textContent=q.replace(/^[▲●■▬] /,'');
  $('cue').querySelector('div')?.remove();
 }
 if(S.name==='المجسّمات')$('prompt').textContent='ما أقرب مجسّم لهذا الغرض؟';
 const answers=$('round').querySelector('.answers');
 game.choices.forEach((c,i)=>{
  const b=answers.children[i];
  if(figures[c]){b.innerHTML=illustration(figures[c]);if(c!=='▬')b.firstChild.setAttribute('viewBox','72 0 176 160');b.setAttribute('aria-label','الخيار '+num(i+1));}
  else b.innerHTML=visualText(c);
 });
 if(game.choices.every(c=>figures[c]))answers.classList.add('shape-options');
}
