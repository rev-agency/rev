const $=(s,p=document)=>p.querySelector(s); const $$=(s,p=document)=>[...p.querySelectorAll(s)];
const transition=$('.page-transition');
window.addEventListener('scroll',()=>$('.header')?.classList.toggle('scrolled',scrollY>30));
$('.menu')?.addEventListener('click',()=>$('.navlinks')?.classList.toggle('open'));
$$('a[href]').forEach(a=>{const href=a.getAttribute('href'); if(href&&href.endsWith('.html')) a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey) return; e.preventDefault(); transition?.classList.add('show'); setTimeout(()=>location.href=href,330)})});
const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add('visible')),{threshold:.12}); $$('.reveal').forEach(x=>io.observe(x));
const slides=$$('.hero-slide'); let slide=0; const showSlide=n=>slides.forEach((s,i)=>s.style.opacity=i===n?'1':'0'); if(slides.length){showSlide(0); setInterval(()=>{slide=(slide+1)%slides.length;showSlide(slide)},5500)}
$$('[data-lightbox]').forEach(el=>el.addEventListener('click',()=>{$('.lightbox img').src=el.dataset.lightbox;$('.lightbox').classList.add('open')})); $('.lightbox')?.addEventListener('click',e=>{if(e.target.closest('img'))return;$('.lightbox').classList.remove('open')});
const form=$('#contactForm'); const toast=$('.toast');
const showToast=m=>{if(!toast)return;toast.textContent=m;toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),6500)};
form?.addEventListener('submit',async e=>{e.preventDefault();
  const d=Object.fromEntries(new FormData(form)); const btn=form.querySelector('button[type=submit]'); const old=btn.textContent;
  btn.disabled=true; btn.textContent='Отправляем…';
  const subj=`Заявка с сайта R.E.V.: ${d.format||'мероприятие'}`;
  const r=await revSend({_subject:subj,'Имя':d.name,'Организация':d.company||'—','Телефон / Telegram':d.contact,'Формат':d.format,'Дата':d.date||'—','Бюджет':d.budget||'—','Пожелания':d.message||'—'});
  btn.disabled=false; btn.textContent=old;
  if(r.ok){form.reset();showToast('Заявка отправлена! Мы свяжемся с вами.');return}
  showToast(r.reason==='file'?'Сайт открыт как файл: прямая отправка работает только после публикации. Открываю почту…':'Не удалось отправить напрямую. Открываю почтовый клиент…');
  const body=encodeURIComponent(`Имя: ${d.name}\nОрганизация: ${d.company||''}\nТелефон / Telegram: ${d.contact}\nФормат: ${d.format}\nДата: ${d.date||''}\nБюджет: ${d.budget||''}\nПожелания: ${d.message||''}`);
  setTimeout(()=>{location.href=`mailto:${REV_MAIL}?subject=${encodeURIComponent(subj)}&body=${body}`},1400);
});
$$('[data-year]').forEach(x=>x.textContent=new Date().getFullYear());

/* ===== Регистрация на событие ===== */
(()=>{
const modal=$('#regModal'); if(!modal) return;
const EVENT='Бизнес-хакатон в Распределенном Лицее НИУ ВШЭ (январь 2027)', KEY='rev_event_regs_lyceum_2027', MAIL='rev.event.agency@gmail.com';
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||[]}catch(e){return []}};
const save=a=>{try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}};
const counter=$('#regCount'), form=$('#regForm'), err=$('#regError');
const paint=()=>{const n=load().length; if(counter) counter.textContent=n?`Зарегистрировано с этого устройства: ${n}`:''};
const open=()=>{modal.classList.add('open');modal.setAttribute('aria-hidden','false');$('#regFormWrap').hidden=false;$('#regDone').hidden=true};
const close=()=>{modal.classList.remove('open');modal.setAttribute('aria-hidden','true')};
$$('[data-register]').forEach(b=>b.addEventListener('click',open));
$$('.modal-close,[data-close]',modal).forEach(b=>b.addEventListener('click',close));
modal.addEventListener('click',e=>{if(e.target===modal)close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
form.addEventListener('submit',async e=>{
  e.preventDefault(); err.textContent='';
  const d=Object.fromEntries(new FormData(form));
  if(d._honey) return;
  if(!d.name.trim()||!/^\S+@\S+\.\S+$/.test(d.email)){err.textContent='Проверьте имя и email.';return}
  if(!form.consent.checked){err.textContent='Нужно согласие на обработку данных.';return}
  const regs=load();
  if(regs.some(r=>r.email.toLowerCase()===d.email.toLowerCase())){err.textContent='Этот email уже зарегистрирован.';return}
  const rec={name:d.name.trim(),email:d.email.trim(),phone:(d.phone||'').trim(),role:d.role,date:new Date().toISOString()};
  regs.push(rec); save(regs); paint();
  const btn=form.querySelector('button[type=submit]'); btn.disabled=true; btn.textContent='Отправляем…';
  const res=await revSend({_subject:'Новая регистрация: '+EVENT,'Событие':EVENT,'Имя':rec.name,'email':rec.email,'Телефон':rec.phone||'—','Роль':rec.role},
    `Здравствуйте, ${rec.name}! Вы зарегистрированы на событие «${EVENT}». Подробности мы пришлём на этот адрес. — команда R.E.V.`);
  const sent=res.ok;
  btn.disabled=false; btn.textContent='Подтвердить регистрацию →';
  $('#regFormWrap').hidden=true; $('#regDone').hidden=false;
  $('#regDoneText').textContent=sent
    ? `Спасибо, ${rec.name}! Заявка отправлена организаторам, а на ${rec.email} придёт письмо с подтверждением.`
    : (res.reason==='file'?`Заявка сохранена на этом устройстве. Письма не отправлены, потому что сайт открыт как файл: после публикации на хостинге они заработают. Пока можно написать на ${MAIL}.`:`Заявка сохранена на этом устройстве, но письмо отправить не удалось. Напишите нам на ${MAIL}, чтобы подтвердить участие.`);
  form.reset();
});
paint();
})();

/* ===== Тёмная тема ===== */
(()=>{const root=document.documentElement,nav=$('.nav');if(!nav)return;
const b=document.createElement('button');b.className='theme-toggle';b.type='button';b.setAttribute('aria-label','Переключить тему');
const paint=()=>{const d=root.getAttribute('data-theme')==='dark';b.textContent=d?'☀':'☾';b.title=d?'Светлая тема':'Тёмная тема'};
b.addEventListener('click',()=>{const n=root.getAttribute('data-theme')==='dark'?'light':'dark';root.setAttribute('data-theme',n);try{localStorage.setItem('rev_theme',n)}catch(e){}paint()});
nav.insertBefore(b,$('.menu',nav));paint()})();

/* ===== Отправка писем (общая) ===== */
const REV_MAIL='rev.event.agency@gmail.com';
async function revSend(fields,autoresponse){
  if(location.protocol==='file:') return {ok:false,reason:'file'};
  try{
    const r=await fetch('https://formsubmit.co/ajax/'+REV_MAIL,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},
      body:JSON.stringify({_template:'table',_captcha:'false',...(autoresponse&&fields.email?{_autoresponse:autoresponse}:{}),...fields})});
    const j=await r.json().catch(()=>({}));
    if(r.ok&&String(j.success)!=='false') return {ok:true};
    return {ok:false,reason:'service',message:j.message||''};
  }catch(e){return {ok:false,reason:'network'}}
}

/* Дата мероприятия: только от сегодняшнего дня до 3 лет вперёд */
(()=>{const d=$('#contactForm [name=date]');if(!d)return;const t=new Date(),f=x=>x.toISOString().slice(0,10);const m=new Date(t);m.setFullYear(t.getFullYear()+3);d.min=f(t);d.max=f(m)})();

/* ===== Блестки ===== */
(()=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const mk=(host,n)=>{const l=document.createElement('div');l.className='sparkles';l.setAttribute('aria-hidden','true');
for(let i=0;i<n;i++){const s=document.createElement('i');s.style.cssText=`left:${(Math.random()*100).toFixed(1)}%;top:${(Math.random()*100).toFixed(1)}%;--s:${(Math.random()*9+5).toFixed(1)}px;animation-delay:${(Math.random()*6).toFixed(2)}s;animation-duration:${(Math.random()*3+3).toFixed(2)}s`;l.appendChild(s)}host.prepend(l)};
$$('.hero,.page-hero,.closing').forEach(h=>mk(h,innerWidth<700?14:32))})();
