// متغیر ALLOW در تنظیمات Worker: دامنه‌های اضافه با ویرگول
const OK=['icbar.ir','icbar.org','23055.ir','hamivakil.ir','scoda.ir','isfahanbar.org','ardebilbar.ir','zanjanbar.ir','qazvinbar.org','newqombar.ir','kermanbar.com','yazdbar.com','khorasanbar.com','mzbar.ir','guilanbar.ir','hamedanbar.ir','farsbar.ir','kermanshahbar.org'];
export default{async fetch(req,env){const h={'Access-Control-Allow-Origin':'*','Content-Type':'text/plain; charset=utf-8'},no=(t,s)=>new Response(t,{status:s,headers:h});
const list=OK.concat((env.ALLOW||'').split(',').map(s=>s.trim()).filter(Boolean)),ok=u=>/^https?:$/.test(u.protocol)&&list.some(d=>u.hostname===d||u.hostname.endsWith('.'+d));
try{let u=new URL(new URL(req.url).searchParams.get('url'));
const rb=await fetch(u.origin+'/robots.txt');if(rb.ok){let all=false;for(const l of (await rb.text()).split('\n')){const [k,...v]=l.split(':'),val=v.join(':').trim();if(/^user-agent$/i.test(k.trim()))all=val==='*';else if(all&&/^disallow$/i.test(k.trim())&&val&&(u.pathname+u.search).startsWith(val))return no('robots.txt این صفحه را ممنوع کرده است',403)}}
for(let i=0;i<4;i++){if(!ok(u))return no('دامنه مجاز نیست',403);const r=await fetch(u,{redirect:'manual'});const loc=r.headers.get('location');if(r.status>=300&&r.status<400&&loc){u=new URL(loc,u);continue}return no(r.body,r.status)}
return no('تغییر مسیر زیاد',508)}catch(e){return no('خطا: '+e.message,502)}}}
