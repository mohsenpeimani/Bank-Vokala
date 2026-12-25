Object.assign(F,{license:'شماره پروانه',grade:'درجه وکالت',status:'وضعیت فعالیت',city:'شهر',area:'محدوده فعالیت',firm:'مؤسسه حقوقی',firmAddress:'نشانی مؤسسه',website:'وب‌سایت'});
H.unshift(['license',/پروانه/],['grade',/پایه|درجه/],['status',/وضعیت/],['firmAddress',/(نشانی|آدرس).*(مؤسسه|موسسه)/],['firm',/مؤسسه|موسسه/],['website',/وب/],['city',/^شهر$/],['area',/محدوده|منطقه/]);
const META=['source','url','method','extracted','verified','review','conflicts'];
const $$=(k,d)=>{try{return JSON.parse(localStorage[k])}catch(e){return d}},put=(k,v)=>{try{localStorage[k]=JSON.stringify(v)}catch(e){}};
const phone=s=>norm(s).replace(/[^\d+]/g,'').replace(/^(\+98|0098)/,'0');
let ctx={};
save=function(rows,quiet){return new Promise(done=>{const m=new Map(all.map(x=>[x.id,x])),tx=db.transaction('l','readwrite');let add=0,dup=0;
for(const raw of rows){const x={type:norm(raw.type)||ctx.type||$('fk').value};for(const k in F)x[k]=norm(raw[k]);
x.mobile=phone(x.mobile);x.office=phone(x.office);x.province=x.province||ctx.province||$('fp').value;if(!x.last&&!(x.first&&x.license))continue;
const now=new Date().toISOString().slice(0,10);for(const k of META)x[k]=raw[k]||ctx[k]||'';x.extracted=x.extracted||now;
const name=(x.first+x.last).replace(/\s/g,'');
const old=[...m.values()].find(o=>o.type===x.type&&(x.license&&o.license?o.license===x.license:(o.first+o.last).replace(/\s/g,'')===name&&((x.mobile&&o.mobile===x.mobile)||(x.office&&o.office===x.office)||(x.address&&o.address===x.address))));
if(old){dup++;const c=[];for(const k in F)if(x[k]&&old[k]&&x[k]!==old[k])c.push(`${F[k]}: ${x[k]} (${x.url||x.method})`);
for(const k of [...Object.keys(F),...META])old[k]=old[k]||x[k];if(c.length){old.conflicts=[old.conflicts,...c].filter(Boolean).join(' | ');old.review='بله'}tx.objectStore('l').put(old)}
else{x.id=[x.type,x.first,x.last,x.license||x.mobile||x.office||x.address].join('|');m.set(x.id,x);tx.objectStore('l').put(x);add++}}
tx.oncomplete=()=>{all=[...m.values()];show();if(!quiet)alert(`جدید: ${add}، تکراری: ${dup}`);done({add,dup})}})};
document.querySelector('main').insertAdjacentHTML('afterbegin',`
<details><summary>داشبورد</summary><div id="dash"></div></details>
<select id="fg"><option value="">همه درجه‌ها و وضعیت‌ها</option><option>پایه یک</option><option>پایه دو</option><option>کارآموز</option><option>غیرفعال</option><option>تعلیق</option></select>
<select id="fr"><option value="">همه رکوردها</option><option value="r">نیازمند بررسی</option><option value="i">ناقص</option><option value="v">تأییدشده</option></select>
<details><summary>منابع و جمع‌آوری خودکار</summary><select id="src"></select><input id="sn" placeholder="نام منبع"><input id="su" dir="ltr" placeholder="آدرس صفحه فهرست وکلا">
<input id="sm" dir="ltr" placeholder='نگاشت اختیاری: {"last":"عنوان ستون"}'><input id="max" type="number" value="30" placeholder="سقف صفحات">
<button id="ss">ذخیره منبع (با نوع و استان انتخاب‌شده)</button><button id="go">شروع / ادامه</button><button id="stop">توقف</button><button id="reset">شروع از اول</button><div id="st"></div></details>
<details><summary>خروجی Excel و CSV</summary><button id="csv">CSV</button><button id="xl">Excel (به تفکیک استان)</button></details>`);
const base=filtered;
filtered=()=>base().filter(x=>(!$('fg').value||(x.grade+' '+x.status).includes($('fg').value))&&(!$('fr').value||{r:x.review,i:incomplete(x),v:x.verified}[$('fr').value]))
.sort((a,b)=>(a.province+a.county+a.type+a.last).localeCompare(b.province+b.county+b.type+b.last,'fa'));
const incomplete=x=>!x.license||!x.address||!(x.mobile||x.office);
const show0=show;
show=function(){show0();const r=filtered().slice(0,100);document.querySelectorAll('#list article').forEach((el,i)=>{const x=r[i];
el.insertAdjacentHTML('beforeend',`<br>پروانه: ${esc(x.license)} ${esc(x.grade)} ${esc(x.status)}<br>${esc(x.firm)} <small>${esc(x.source)} ${esc(x.extracted)} ${x.verified?'✓ '+esc(x.verified):''}<br>${esc(x.conflicts)}</small><button>تأیید اطلاعات</button>`);
el.querySelector('button').onclick=()=>{x.verified=new Date().toISOString().slice(0,10);x.review='';db.transaction('l','readwrite').objectStore('l').put(x).onsuccess=show}});
const n=f=>all.filter(f).length,by=k=>Object.entries(all.reduce((a,x)=>(a[x[k]||'نامشخص']=(a[x[k]||'نامشخص']||0)+1,a),{})).map(([a,b])=>esc(a)+': '+b).join('، ');
$('dash').innerHTML=`کل: ${all.length}<br>کانون: ${n(x=>x.type==='کانون وکلا')}، مرکز: ${n(x=>x.type==='مرکز وکلا')}<br>پایه یک: ${n(x=>/یک|۱|1/.test(x.grade))}، کارآموز: ${n(x=>/کارآموز/.test(x.grade))}<br>ناقص: ${n(incomplete)}، تأییدشده: ${n(x=>x.verified)}، بررسی: ${n(x=>x.review)}<br>استان‌ها: ${by('province')}<br>شهرستان‌ها: ${by('county')}<br>آخرین جمع‌آوری: ${esc($$('last','—'))}`};
['fk','fp','q','fg','fr'].forEach(i=>$(i).oninput=()=>show());
let S=$$('sources',[['کانون مرکز','https://icbar.ir','کانون وکلا','تهران'],['کانون اصفهان','https://isfahanbar.org','کانون وکلا','اصفهان'],['کانون فارس','https://farsbar.ir','کانون وکلا','فارس'],['کانون خراسان','https://khorasanbar.com','کانون وکلا','خراسان رضوی'],['مرکز وکلا','https://23055.ir','مرکز وکلا','']].map(([name,url,type,province])=>({name,url,type,province,map:'',status:'بررسی‌نشده',count:0})));
const list=()=>$('src').innerHTML=S.map((s,i)=>`<option value="${i}">${esc(s.name)} — ${esc(s.status)} — ${s.count} رکورد ${esc(s.last||'')}</option>`).join('');
const pick=()=>{const s=S[$('src').value];if(s){$('sn').value=s.name;$('su').value=s.url;$('sm').value=s.map}};list();pick();$('src').onchange=pick;
$('ss').onclick=()=>{const u=$('su').value.trim();if(!u)return;let s=S.find(s=>s.url===u);if(!s)S.push(s={url:u,count:0,status:'بررسی‌نشده'});Object.assign(s,{name:$('sn').value||u,map:$('sm').value,type:$('fk').value||s.type||'',province:$('fp').value||s.province||''});put('sources',S);list();$('src').value=S.indexOf(s)};
let run=false;
$('stop').onclick=()=>run=false;
$('reset').onclick=()=>{const s=S[$('src').value];put('job:'+s.url,null);$('st').textContent='صف پاک شد'};
$('go').onclick=async()=>{if(run)return;const s=S[$('src').value];if(!s||!$('w').value)return alert('منبع و آدرس Worker لازم است');put('w',$('w').value);try{localStorage.w=$('w').value}catch(e){}
let map={};try{map=JSON.parse(s.map||'{}')}catch(e){return alert('نگاشت JSON نادرست است')}
const j=$$('job:'+s.url,null)||{q:[s.url],seen:[],pages:0,found:0,add:0,dup:0,err:0},max=j.pages+(+$('max').value||30);run=true;
while(run&&j.q.length&&j.pages<max){const u=j.q[0];try{const r=await fetch($('w').value+'?url='+encodeURIComponent(u));if(!r.ok)throw Error(await r.text());
const body=await r.text();let rows=[];
try{const d=JSON.parse(body);rows=Array.isArray(d)?d:d.data||[]}catch(e){const d=new DOMParser().parseFromString(body,'text/html');
const grid=g=>{g.forEach(row=>row.forEach((c,i)=>{for(const k in map)if(norm(c)===norm(map[k]))row[i]=F[k]}));return fromGrid(g)};
rows=[...d.querySelectorAll('table')].flatMap(t=>grid([...t.rows].map(r=>[...r.cells].map(c=>c.textContent))));
if(!rows.length){d.querySelectorAll('br,p,div,li,tr').forEach(e=>e.append('\n'));rows=fromText(d.body.textContent).filter(x=>x.last)}
for(const a of d.querySelectorAll('a[href]')){const t=norm(a.textContent),h=new URL(a.getAttribute('href'),u);h.hash='';
if(h.origin===new URL(s.url).origin&&(/^(\d+|بعدی|صفحه بعد|›|»)$/.test(t)||/profile|lawyer|vakil|page=/i.test(h.pathname+h.search))&&!j.seen.includes(h.href)&&!j.q.includes(h.href))j.q.push(h.href)}}
ctx={type:s.type,province:s.province,source:s.name,url:u,method:'خودکار'};const c=await save(rows,true);ctx={};
j.found+=c.add+c.dup;j.add+=c.add;j.dup+=c.dup;s.count+=c.add;s.status='در دسترس'}catch(e){j.err++;s.status='خطا';j.log=u+' : '+e.message}
j.q.shift();j.seen.push(u);j.pages++;put('job:'+s.url,j);
$('st').textContent=`صفحات: ${j.pages}، در صف: ${j.q.length}، وکلا: ${j.found}، جدید: ${j.add}، تکراری: ${j.dup}، خطا: ${j.err} ${j.log||''}`;
await new Promise(r=>setTimeout(r,3000))}
run=false;s.last=new Date().toISOString().slice(0,10);put('sources',S);put('last',s.name+' '+s.last);list();show()};
const table=r=>[[...Object.values(F),'مرجع','منبع','آدرس منبع','تاریخ استخراج','آخرین تأیید'],...r.map(x=>[...Object.keys(F),'type','source','url','extracted','verified'].map(k=>x[k]||''))];
const down=(b,n)=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;a.click()};
$('csv').onclick=()=>down(new Blob(['\ufeff'+table(filtered()).map(r=>r.map(c=>'"'+String(c).replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"').join(',')).join('\r\n')],{type:'text/csv'}),'vokala.csv');
$('xl').onclick=()=>{if(!window.XLSX)return alert('برای Excel یک بار با اینترنت برنامه را باز کنید');const w=XLSX.utils.book_new(),r=filtered();
for(const p of new Set(r.map(x=>x.province||'نامشخص')))XLSX.utils.book_append_sheet(w,XLSX.utils.aoa_to_sheet(table(r.filter(x=>(x.province||'نامشخص')===p))),p.slice(0,31));
r.length?XLSX.writeFile(w,'vokala.xlsx'):alert('رکوردی نیست')};
$('im').accept='.json,.csv';
$('im').onchange=async e=>{const f=e.target.files[0],t=await f.text();try{if(!/csv$/i.test(f.name))return take(JSON.parse(t));
const g=[];let row=[],c='',q=false;for(let i=0;i<=t.length;i++){const ch=t[i];if(q){if(ch==='"'&&t[i+1]==='"'){c+='"';i++}else if(ch==='"')q=false;else c+=ch||''}else if(ch==='"')q=true;else if(ch===','){row.push(c);c=''}else if(ch==='\n'||ch===undefined){row.push(c.replace(/\r$/,''));g.push(row);row=[];c=''}else c+=ch}take(fromGrid(g))}catch(x){alert('فایل معتبر نیست')}};
$('f').innerHTML=Object.entries(F).map(([k,v])=>`<input id="x_${k}" placeholder="${v}">`).join('');
if(db)show();
