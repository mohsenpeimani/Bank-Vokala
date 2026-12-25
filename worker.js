// Cloudflare Worker: فقط سایت‌های این فهرست دریافت می‌شوند
const OK=['icbar.ir','icbar.org','23055.ir','hamivakil.ir','isfahanbar.org','ardebilbar.ir','zanjanbar.ir','qazvinbar.org','newqombar.ir','kermanbar.com','yazdbar.com','khorasanbar.com','mzbar.ir','guilanbar.ir','hamedanbar.ir','farsbar.ir','kermanshahbar.org'];
export default{async fetch(req){const h={'Access-Control-Allow-Origin':'*','Content-Type':'text/plain; charset=utf-8'};
try{const u=new URL(new URL(req.url).searchParams.get('url'));
if(!OK.some(d=>u.hostname===d||u.hostname.endsWith('.'+d)))return new Response('این سایت در فهرست مجاز نیست',{status:403,headers:h});
const r=await fetch(u);return new Response(r.body,{status:r.status,headers:h})}catch(e){return new Response('خطا: '+e.message,{status:502,headers:h})}}}
