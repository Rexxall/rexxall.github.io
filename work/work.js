(()=>{
const root=document.documentElement,qs=new URLSearchParams(location.search);
let lang=qs.get('lang');try{lang=lang||localStorage.getItem('work-lang')}catch(e){}
const setLang=l=>{l=l==='zh'||l==='en'?l:'ja';root.dataset.lang=l;root.lang=l==='zh'?'zh-Hans':l;
 document.querySelectorAll('.lang button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===l));
 const t=document.querySelector('meta[name=title-'+l+']');if(t)document.title=t.content;
 try{localStorage.setItem('work-lang',l)}catch(e){}};
document.querySelectorAll('.lang button').forEach(b=>b.addEventListener('click',()=>setLang(b.dataset.l)));
setLang(lang);
const log=document.querySelector('.log');
if(log){
 const btns=document.querySelectorAll('.mode button');
 const setMode=m=>{log.classList.toggle('brief',m==='brief');log.querySelectorAll('section.open').forEach(s=>s.classList.remove('open'));btns.forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m))};
 btns.forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.m)));
 log.querySelectorAll('section').forEach(s=>{const n=s.querySelectorAll('li:not(.mile)').length;if(!n)return;
  const b=document.createElement('button');b.type='button';b.className='more-btn';
  b.innerHTML=`<span class="ja">＋ 小さな積み重ね ${n} 件</span><span class="zh">＋ 其余 ${n} 条小积累</span><span class="en">+ ${n} smaller steps</span>`;
  b.addEventListener('click',()=>s.classList.add('open'));s.appendChild(b)});
 setMode('brief');
 document.querySelectorAll('.picks a[href^="#"]').forEach(a=>a.addEventListener('click',()=>{const li=document.getElementById(a.getAttribute('href').slice(1));if(li&&!li.classList.contains('mile'))li.closest('section')?.classList.add('open')}));
}
})();
