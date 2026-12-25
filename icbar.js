// استخراج‌گر اختصاصی کانون وکلای مرکز (icbar.ir)
(()=>{
const BASE='https://icbar.ir/fa/directory',listUrl=o=>`${BASE}?trainees=0&lawyers=1&searched=1&offset=${o}`;
function parse(lines,heads,url){
const get=re=>{for(let i=0;i<lines.length;i++){const m=lines[i].match(new RegExp('^(?:'+re+')\\s*[:：]?\\s*(.*)$'));if(m){const v=m[1]||(/[:：]$/.test(lines[i])?lines[i+1]:'')||'';if(v&&!/[:：]$/.test(v))return v}}return''};
const all=lines.join(' '),id=(url.match(/directory\/(\d+)/)||[])[1]||'';
const license=(get('شماره پروانه(?: وکالت)?').match(/\d+/)||[])[0]||'';
const first=get('نام'),family=get('نام خانوادگی');
const name=heads.find(h=>/^[آ-ی‌ ]{5,50}$/.test(h)&&h.includes(' ')&&!/کانون|وکلا|وکیل|دادگستری|جستجو|مشخصات/.test(h))||'';
const x={first:family?first:'',last:family||get('نام و نام خانوادگی')||name,license,
grade:(all.match(/پایه\s*(یک|دو|1|2)|کارآموز وکالت/)||[])[0]||'',
status:/بازنشسته|بازنشستگی/.test(get('وضعیت(?: فعالیت| وکیل)?')||heads.join(' ')||'')?'بازنشسته':get('وضعیت(?: فعالیت| وکیل)?'),
address:get('(?:نشانی|آدرس)(?: دفتر)?'),office:get('(?:تلفن|شماره تلفن)(?: دفتر)?'),mobile:get('(?:تلفن همراه|موبایل|شماره همراه)'),
firm:get('(?:نام )?(?:مؤسسه|موسسه)(?: حقوقی)?'),firmAddress:get('(?:نشانی|آدرس) (?:مؤسسه|موسسه)')};
if(!x.status&&/بازنشسته/.test(all))x.status='بازنشسته';
x.review=!license||license!==id?'بله':'';return x}
async function page(u){const r=await fetch($('w').value+'?url='+encodeURIComponent(u));if(!r.ok)throw Error(await r.text());
const d=new DOMParser().parseFromString(await r.text(),'text/html');d.querySelectorAll('script,style,nav,header,footer').forEach(e=>e.remove());return d}
function read(d,u){const heads=[...d.querySelectorAll('h1,h2,h3,h4')].map(e=>norm(e.textContent));
d.querySelectorAll('br,p,div,li,tr,td,th,dt,dd,h1,h2,h3,h4').forEach(e=>{e.prepend('\n');e.append('\n')});
return parse(d.body.textContent.split('\n').map(norm).filter(Boolean),heads,u)}
const wait=()=>new Promise(r=>setTimeout(r,3000));
let run=false;
async function scrape(offset){
const d=await page(listUrl(offset));
const anchors=[...d.querySelectorAll('a[href]')].map(a=>new URL(a.getAttribute('href'),BASE));
const links=[...new Set(anchors.filter(a=>/\/fa\/directory\/\d+\/?$/.test(a.pathname)).map(a=>a.origin+a.pathname))];
const next=Math.min(...anchors.map(a=>+a.searchParams.get('offset')).filter(o=>o>offset));
const s={links:links.length,opened:0,saved:0,dup:0,license:0,address:0,phone:0,failed:[],next:isFinite(next)?next:null};
for(const u of links){if(!run)break;await wait();
try{const x=read(await page(u),u);s.opened++;if(!x.last)throw Error('نام پیدا نشد');
ctx={type:'کانون وکلا',source:'icbar.ir',url:u,method:'استخراج‌گر مرکز'};
const c=await save([x],true);ctx={};s.saved+=c.add;s.dup+=c.dup;
s.license+=!!x.license;s.address+=!!x.address;s.phone+=!!(x.office||x.mobile)}catch(e){s.failed.push(u+' — '+e.message)}
report(offset,s)}
report(offset,s);return s}
const report=(o,s)=>$('ic').textContent=`offset=${o}\nلینک: ${s.links}\nباز شده: ${s.opened}\nذخیره جدید: ${s.saved}، تکراری: ${s.dup}\nپروانه: ${s.license}، آدرس: ${s.address}، تلفن: ${s.phone}\nصفحه بعد: ${s.next??'پیدا نشد'}\nناموفق: ${s.failed.length}\n${s.failed.join('\n')}`+(s.links?'':'\nلینکی پیدا نشد؛ شاید فهرست با JavaScript ساخته می‌شود.');
async function start(all){if(run)return;if(!$('w').value)return alert('آدرس Worker را وارد کنید');
if(all&&!localStorage.icOk)return alert('اول آزمایش offset=120 باید کامل موفق شود و آن را تأیید کنید');
run=true;try{let o=all?+(localStorage.icNext||0):120;
do{const s=await scrape(o);if(!run)break;
if(!all){if(s.links===24&&s.license===24&&!s.failed.length&&confirm('چند رکورد را با سایت مقایسه کنید. درست بود؟'))localStorage.icOk=1;break}
if(!s.links||s.failed.length||s.next===null)break;o=localStorage.icNext=s.next;await wait()}while(run)}
catch(e){$('ic').textContent='خطا: '+e.message}run=false}
document.querySelector('main').insertAdjacentHTML('afterbegin',`<details><summary>استخراج‌گر کانون مرکز</summary><button id="i1">آزمایش صفحه offset=120</button><button id="i2">استخراج تدریجی همه صفحات</button><button id="i3">توقف</button><pre id="ic" style="white-space:pre-wrap"></pre></details>`);
$('i1').onclick=()=>start(false);$('i2').onclick=()=>start(true);$('i3').onclick=()=>run=false;
$('fg').insertAdjacentHTML('beforeend','<option>بازنشسته</option>');
window.icbarParse=parse})();
