const Q=window.QUESTIONS,M=Object.fromEntries(Q.map(q=>[q.id,q])),KEY='pcsbank1',$=s=>document.querySelector(s);
const blank=()=>({st:{},mis:{},hist:[],tr:{},s:null,pref:{rq:false,ra:false,mode:'practice'}});
let D=blank(),view=null,filt='all',arm=false,saveOK=true,open={};
try{D={...D,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch(e){saveOK=false}
if(!D.v2){D.pref.mode='practice';D.v2=1}
if(!D.theme)D.theme=window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
const theme=()=>{document.documentElement.dataset.theme=D.theme;$('#theme').textContent=D.theme==='dark'?'☀️ فاتح':'🌙 غامق'};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){saveOK=false}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const of=t=>Q.filter(q=>t==='mix'||q.t===t),label=q=>(q.t==='mcq'?'MCQ ':'صح/غلط ')+q.n,pct=(a,b)=>b?Math.round(a/b*100):0;
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const bar=v=>`<div class="bar"><i style="width:${v}%"></i></div>`,btn=(a,t,c='',x='')=>`<button class="${c}" data-a="${a}" ${x}>${t}</button>`;
const PAGES=[['dashboard','الرئيسية'],['mcq','بنك الاختيارات'],['tf','صح وغلط'],['mixed','تدريب مختلط'],['quick','امتحان سريع'],['mistakes','أخطائي'],['history','امتحاناتي'],['prefs','الإعدادات']];
const TN={'Communication basics':'أساسيات التواصل','Types of comm':'أنواع التواصل','Noise and':'التشويش والعوائق','Means of':'وسائل التواصل والرسائل والتقارير','Report stages':'مراحل التقرير ولغة الجسد','Presentation delivery':'أساليب الإلقاء','Presentation skills: content':'المحتوى والوسائل البصرية','Presentation skills: engaging':'التفاعل مع الجمهور والأداء الاحترافي','Types, process':'صح وغلط: أساسيات التواصل'},tn=n=>TN[Object.keys(TN).find(k=>n.startsWith(k))]||n;
function start(list,o){if(!list.length)return;if(D.s&&!D.s.end&&D.s.mode==='exam'&&!o.force&&!confirmNew(list,o))return;
 if(o.rq)list=shuf(list);
 D.s={ids:list.map(q=>q.id),ord:list.map(q=>{const i=q.c.map((_,k)=>k);return o.ra&&q.t==='mcq'?shuf(i):i}),pick:{},mark:{},i:0,t:0,mode:o.mode,title:o.title,end:false};save();go('session')}
let waiting=null;function confirmNew(l,o){waiting=[l,o];render();return false}
function record(id,ok){const s=D.st[id]||(D.st[id]={n:0});s.n++;s.ok=ok;
 if(!ok){const m=D.mis[id]||(D.mis[id]={count:0,log:[]});m.count++;m.log.push(Date.now());m.fixed=false}else if(D.mis[id])D.mis[id].fixed=true}
function submit(){const s=D.s;let c=0,w=0;s.ids.forEach(id=>{const p=s.pick[id];if(p==null)return;const ok=p===M[id].a;ok?c++:w++;if(s.mode==='exam')record(id,ok)});
 s.end=true;s.res={c,w,u:s.ids.length-c-w};{D.hist.unshift({date:Date.now(),s:JSON.parse(JSON.stringify(s))});D.hist=D.hist.slice(0,50)}s.i=0;save();render()}
const time=t=>`${t/60|0}:${String(t%60).padStart(2,'0')}`;
function session(){const s=D.s;if(!s)return '<div class="card">مفيش امتحان شغال. اختار بنك أو امتحان سريع.</div>';
 const id=s.ids[s.i],q=M[id],p=s.pick[id],show=s.end||(s.mode==='practice'&&p!=null),done=Object.keys(s.pick).length,r=s.res;
 const nums=s.ids.map((x,i)=>{const a=s.pick[x],sh=s.end||(s.mode==='practice'&&a!=null);let c=sh?(a==null?'':a===M[x].a?'good':'bad'):a!=null?'done':'';if(s.mark[x])c+=' mk';if(i===s.i)c+=' cur';return btn('go',i+1,c,`data-v="${i}" title="${label(M[x])}"`)}).join('');
 const res=s.end?`<div class="card"><h2>نتيجتك: ${pct(r.c,s.ids.length)}%</h2>${bar(pct(r.c,s.ids.length))}<div class="row"><span>الكل ${s.ids.length}</span><span style="color:var(--okd)">صح ${r.c}</span><span style="color:var(--nod)">غلط ${r.w}</span><span>من غير حل ${r.u}</span><span>الوقت ${time(s.t)}</span></div></div>`:'';
 const opts=s.ord[s.i].map((k,j)=>{let c=p===k?'sel':'';if(show)c=k===q.a?'good':p===k?'bad':'';return btn('pick',`<b>${q.t==='mcq'?'abcd'[j]:''}</b><span>${esc(q.t==='tf'?['True (صح)','False (غلط)'][k]:q.c[k])}</span><span style="margin-inline-start:auto">${show?(k===q.a?(p===k?'✓ إجابتك':'✓ الصح'):p===k?'✗ إجابتك':''):p===k?'●':''}</span>`,'opt '+c,`dir="ltr" data-v="${k}" ${show?'disabled':''}`)}).join('');
 const tr=D.tr[id],ar=open[id]?`<div class="ar" lang="ar">${typeof open[id]==='string'?open[id]:`<p>${esc(tr.q)}</p>`+(q.t==='mcq'?s.ord[s.i].map((k,j)=>`<div>${'أبجد'[j]}) ${esc(tr.c[k]||'')}</div>`).join(''):'')}</div>`:'';
 return `<h1>${esc(s.title)}</h1>${res}<div class="exam"><aside class="card"><p class="mute">حليت ${done} من ${s.ids.length}. <span id="clock">${time(s.t)}</span><br>الملوّن: محلول. المتقطع: للمراجعة. الإطار السميك: الحالي.</p><div class="nums">${nums}</div></aside>
<section class="card"><div class="row"><b>سؤال ${s.i+1} من ${s.ids.length}</b><span class="tag">${label(q)}</span><span class="mute">رقمه في الملف ${q.o}، صفحة ${q.p}</span></div><h2 dir="ltr">${esc(q.q)}</h2>${opts}
${show&&p==null?'<p class="mute">ما اتحلش.</p>':''}${btn('tr','ترجم السؤال')}${ar}
<div class="row">${btn('go','السؤال السابق','',`data-v="${s.i-1}" ${s.i?'':'disabled'}`)}${btn('go','السؤال التالي','pri',`data-v="${s.i+1}" ${s.i<s.ids.length-1?'':'disabled'}`)}${s.end?'':btn('mark',s.mark[id]?'شيل العلامة':'علّم للمراجعة')+btn('submit',arm?`أكد التسليم (${s.ids.length-done} من غير حل)`:s.mode==='exam'?'سلّم الامتحان':'خلّص التدريب')}</div></section></div>`}
const check=(k,t,v)=>`<label><input type="checkbox" id="${k}" ${v?'checked':''}> ${t}</label>`;
const options=()=>`<div class="row">${check('rq','رتّب الأسئلة عشوائي',D.pref.rq)}${check('ra','رتّب الاختيارات عشوائي',D.pref.ra)}<select id="mode"><option value="exam">وضع الامتحان (الإجابات بعد التسليم)</option><option value="practice" ${D.pref.mode==='practice'?'selected':''}>وضع التدريب (الإجابة فورًا)</option></select></div>`;
const readOpts=()=>({rq:$('#rq').checked,ra:$('#ra').checked,mode:$('#mode').value});
function ranged(){const out=[];for(const t of ['mcq','tf']){const a=$('#from_'+t);if(!a)continue;const x=+a.value,y=+$('#to_'+t).value,max=of(t).length;if(!Number.isInteger(x)||!Number.isInteger(y)||x<1||y>max||x>y)return null;out.push(...of(t).slice(x-1,y))}return out}
const count=()=>{const l=ranged();$('#cnt').textContent=l?`عدد الأسئلة المختارة: ${l.length}`:'المدى غلط: اكتب أرقام صحيحة جوه البنك، والبداية مش أكبر من النهاية.';$('#go').disabled=!l};
function bank(t){const ts=t==='mix'?['mcq','tf']:[t];return `<h1>${t==='mcq'?'بنك الاختيارات':t==='tf'?'بنك الصح والغلط':'تدريب مختلط'}</h1><div class="card">${ts.map(x=>`<div class="row"><b>${x==='mcq'?'MCQ':'صح وغلط'}</b><label>من سؤال <input type="number" id="from_${x}" value="1" min="1" max="${of(x).length}"></label><label>لحد سؤال <input type="number" id="to_${x}" value="${of(x).length}" min="1" max="${of(x).length}"></label></div>`).join('')}${options()}<p id="cnt" class="mute"></p>${btn('range','ابدأ','pri','id="go"')}</div>`}
function topics(){return [...new Set(Q.map(q=>q.s))].map(n=>{const l=Q.filter(q=>q.s===n),d=l.filter(q=>D.st[q.id]),c=d.filter(q=>D.st[q.id].ok).length;return `<div class="card"><h2>${tn(n)}</h2><div class="row">${btn('topic',`حل ${l.length} سؤال`,'pri',`data-v="${esc(n)}"`)}<span class="mute">حليت ${d.length}، والصح ${pct(c,d.length)}%</span></div>${bar(pct(d.length,l.length))}</div>`}).join('')}
const histList=n=>D.hist.length?D.hist.slice(0,n).map((h,i)=>`<div class="card row"><b>${pct(h.s.res.c,h.s.ids.length)}%</b><span>${esc(h.s.title)}: ${h.s.res.c}/${h.s.ids.length}, ${time(h.s.t)}</span><span class="mute">${new Date(h.date).toLocaleString('ar-EG')}</span>${btn('review','راجع الإجابات','',`data-v="${i}"`)}</div>`).join(''):'<div class="card mute">لسه مفيش امتحانات خلصتها.</div>';
function dash(){const box=t=>{const l=of(t),d=l.filter(q=>D.st[q.id]),c=d.filter(q=>D.st[q.id].ok).length;return `<div class="card"><h2>${t==='mix'?'كل الأسئلة':t==='mcq'?'MCQ':'صح وغلط'}</h2><b>${pct(c,d.length)}%</b><span class="mute">نسبة الصح</span>${bar(pct(d.length,l.length))}<div class="mute">الكل ${l.length}، حليت ${d.length}، فاضل ${l.length-d.length}<br>صح ${c}، غلط ${d.length-c} (آخر محاولة)</div></div>`};
 return `<h1>تقدمك</h1><div class="grid">${box('mix')}${box('mcq')}${box('tf')}<div class="card"><h2>امتحانات خلصتها</h2><b>${D.hist.length}</b>${btn('nav','امتحان سريع','pri','data-v="quick"')} ${btn('nav','أخطائي','','data-v="mistakes"')}</div></div>${D.s&&!D.s.end?btn('nav','كمّل: '+esc(D.s.title),'pri','data-v="session"')+'<p></p>':''}<h2>ذاكر بالموضوع</h2>${topics()}<h2>آخر النتايج</h2>${histList(3)}`}
function quick(){return `<h1>امتحان سريع</h1><div class="card"><div class="row"><label>البنك <select id="qt"><option value="mix">مختلط</option><option value="mcq">MCQ</option><option value="tf">صح وغلط</option></select></label><label>عدد الأسئلة <input type="number" id="qn" value="10" min="1"></label></div><div class="row">${[5,10,15,20,30].map(n=>btn('num',n,'',`data-v="${n}"`)).join('')}<span class="mute">أو اكتب أي عدد</span></div>${options()}<p id="err" style="color:var(--nod)"></p>${btn('quick','ابدأ الامتحان','pri')}</div>`}
const wrongList=()=>Q.filter(q=>D.mis[q.id]&&(filt==='all'||q.t===filt));
function mistakes(){const l=wrongList();return `<h1>أخطائي</h1><div class="row">${[['all','الكل'],['mcq','MCQ'],['tf','صح وغلط']].map(f=>btn('filt',f[1],filt===f[0]?'pri':'',`data-v="${f[0]}"`)).join('')}${btn('redo','حل الأخطاء دي','pri',l.length?'':'disabled')}<label>عدد الأسئلة <input type="number" id="mn" min="1" value="${l.length}"></label></div>${options()}`+(l.map(q=>{const m=D.mis[q.id];return `<div class="card"><div class="row"><span class="tag">${label(q)}</span><span class="mute">غلطت فيه ${m.count} مرة، آخرها ${new Date(m.log.at(-1)).toLocaleDateString('ar-EG')}. ${m.fixed?'حليته صح بعدها.':'لسه محتاج مراجعة.'}</span></div><p dir="ltr"><b>${esc(q.q)}</b></p><p style="color:var(--okd)">الإجابة الصح: <bdi>${esc(q.c[q.a])}</bdi></p>${btn('del','أتقنته، شيله','',`data-v="${q.id}"`)}</div>`}).join('')||'<div class="card mute">مفيش أخطاء هنا. أي إجابة غلط بتتحفظ لوحدها.</div>')}
function prefs(){const m=of('mcq'),t=of('tf'),miss=Q.filter(q=>q.a==null||q.c.length!==(q.t==='mcq'?4:2)).length;return `<h1>الإعدادات</h1><div class="card"><h2>إعدادات الامتحان الافتراضية</h2>${options()}${btn('savep','احفظ الإعدادات','pri')}</div><div class="card"><h2>مراجعة بنك الأسئلة</h2><p>MCQ: ${m.length}<br>صح وغلط: ${t.length}<br>الكل: ${Q.length}<br>ناقص اختيارات أو إجابة: ${miss}</p><p class="mute">اتطابقت 152 إجابة اختيارات و70 علامة صح وغلط مع الأسئلة صفحة صفحة. فجوات الترقيم في الملف الأصلي سايبينها زي ما هي.</p></div><div class="card">${btn('reset',arm?'أكد: امسح كل التقدم':'امسح التقدم')}</div>`}
function render(){const r=location.hash.slice(1)||'dashboard';
 $('#nav').innerHTML=PAGES.map(p=>`<a href="#${p[0]}" class="${p[0]===r?'on':''}">${p[1]}</a>`).join('');
 const w=waiting?`<div class="card">عندك امتحان ما خلصش. لو بدأت جديد هيتمسح. ${btn('force','ابدأ امتحان جديد','pri')} ${btn('keep','كمّل القديم')}</div>`:'';
 $('#app').innerHTML=w+(saveOK?'':'<p class="mute">المتصفح مانع الحفظ، فتقدمك مش هيتسجل.</p>')+(r==='session'?session():r==='mcq'||r==='tf'?bank(r):r==='mixed'?bank('mix'):r==='quick'?quick():r==='mistakes'?mistakes():r==='history'?'<h1>امتحاناتي</h1>'+histList(50):r==='prefs'?prefs():dash());
 if($('#cnt'))count()}
const go=r=>{if(location.hash==='#'+r)render();else location.hash=r};
async function free(q){const one=async t=>{const j=await(await fetch('https://api.mymemory.translated.net/get?langpair=en|ar&q='+encodeURIComponent(t))).json();if(j.responseStatus!=200)throw 0;return j.responseData.translatedText};
 return {q:await one(q.q),c:q.t==='mcq'?await Promise.all(q.c.map(one)):q.c}}
async function translate(id){const q=M[id];if(open[id]){delete open[id];return render()}
 if(D.tr[id]){open[id]=true;return render()}
 open[id]='جارٍ الترجمة…';render();
 try{const ai=window.claude&&await window.claude.use('sample');
  const r=!ai?await free(q):await ai.json('Translate into Arabic. Reply with JSON only: {"q":"question","c":["choices in the same order"]}\n'+JSON.stringify({q:q.q,c:q.c}));
  if(!r.q||!Array.isArray(r.c))throw 0;D.tr[id]=r;open[id]=true;save()}
 catch(e){open[id]='الترجمة غير متاحة الآن. خدمة الترجمة مش متاحة أو وصلت للحد اليومي. دوس على الزرار مرتين للمحاولة تاني.'}render()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,v=b.dataset.v,s=D.s;if(a!=='submit'&&a!=='reset')arm=false;
 if(a==='go'){s.i=+v;save();render()}
 else if(a==='pick'){const id=s.ids[s.i];s.pick[id]=+v;if(s.mode==='practice')record(id,+v===M[id].a);save();render()}
 else if(a==='mark'){const id=s.ids[s.i];s.mark[id]=!s.mark[id];save();render()}
 else if(a==='submit'){if(arm){arm=false;submit()}else{arm=true;render()}}
 else if(a==='tr')translate(s.ids[s.i]);
 else if(a==='range'){const o=readOpts(),l=ranged();if(l)start(l,{...o,title:document.querySelector('h1').textContent})}
 else if(a==='topic')start(Q.filter(q=>q.s===v),{...D.pref,title:tn(v)});
 else if(a==='num')$('#qn').value=v;
 else if(a==='quick'){const p=of($('#qt').value),n=+$('#qn').value;if(!Number.isInteger(n)||n<1||n>p.length)$('#err').textContent=`اكتب رقم من 1 لحد ${p.length}.`;else{const o=readOpts();let l=shuf(p).slice(0,n);if(!o.rq)l.sort((a,b)=>Q.indexOf(a)-Q.indexOf(b));start(l,{...o,rq:false,title:'امتحان سريع'})}}
 else if(a==='redo'){const o=readOpts(),n=Math.max(1,Math.floor(+$('#mn').value)||1),l=wrongList();start(l.slice(0,n),{...o,title:'أخطائي'})}
 else if(a==='filt'){filt=v;render()}
 else if(a==='del'){delete D.mis[v];save();render()}
 else if(a==='review'){if(s&&!s.end&&s.mode==='exam'){waiting=null;alertResume()}else{D.s=JSON.parse(JSON.stringify(D.hist[v].s));D.s.i=0;save();go('session')}}
 else if(a==='nav')go(v);
 else if(a==='force'){const[l,o]=waiting;waiting=null;start(l,{...o,force:true})}
 else if(a==='keep'){waiting=null;go('session')}
 else if(a==='savep'){D.pref=readOpts();save();b.textContent='اتحفظ'}
 else if(a==='reset'){if(arm){D=blank();arm=false;save()}else arm=true;render()}});
function alertResume(){go('session')}
document.addEventListener('input',e=>{if(/^(from|to)_/.test(e.target.id))count()});
addEventListener('hashchange',()=>{arm=false;waiting=null;open={};render();scrollTo(0,0)});
setInterval(()=>{const s=D.s;if(s&&!s.end&&!document.hidden&&location.hash==='#session'){s.t++;$('#clock').textContent=time(s.t);save()}},1000);
$('#theme').onclick=()=>{D.theme=D.theme==='dark'?'light':'dark';save();theme()};
theme();render();