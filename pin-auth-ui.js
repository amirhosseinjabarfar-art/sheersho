(()=> {
'use strict';
const SB='https://tzrgixjjpkikiklkkrmh.supabase.co';
const KEY='sb_publishable_S2W66HL9Ry6m3eEcpEPF5g_aQz_NEaH';
const PIN_API=SB+'/functions/v1/pin-auth';
const TOK='shearsho_access_token', REF='shearsho_refresh_token';
const $=id=>document.getElementById(id);
const isGame=!!$('authModal') && !!$('userPassword');
const isShop=!!$('authOverlay') && !!$('authPassword');
async function request(action,payload={},token=''){
 const r=await fetch(PIN_API,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify({action,...payload})});
 const d=await r.json().catch(()=>({}));
 if(!r.ok||!d.success)throw Error(d.error||'عملیات ورود انجام نشد.');
 return d;
}
function makePinBoxes(input,field){
 if(field.querySelector('.be-pin-boxes'))return;
 const wrap=document.createElement('div');wrap.className='be-pin-boxes';wrap.dir='ltr';
 for(let i=0;i<4;i++){const b=document.createElement('input');b.type='text';b.inputMode='numeric';b.autocomplete=i===0?'one-time-code':'off';b.maxLength=1;b.setAttribute('aria-label','رقم '+(i+1));b.addEventListener('input',()=>{b.value=b.value.replace(/\D/g,'').slice(-1);sync();if(b.value&&i<3)wrap.children[i+1].focus()});b.addEventListener('keydown',e=>{if(e.key==='Backspace'&&!b.value&&i>0)wrap.children[i-1].focus();if(e.key==='ArrowLeft'&&i<3)wrap.children[i+1].focus();if(e.key==='ArrowRight'&&i>0)wrap.children[i-1].focus()});b.addEventListener('paste',e=>{const t=(e.clipboardData?.getData('text')||'').replace(/\D/g,'').slice(0,4);if(t){e.preventDefault();[...wrap.children].forEach((el,j)=>el.value=t[j]||'');sync();wrap.children[Math.min(t.length,3)].focus()}});wrap.appendChild(b)}
 function sync(){input.value=[...wrap.children].map(x=>x.value).join('');input.dispatchEvent(new Event('input',{bubbles:true}))}
 input.type='hidden';input.maxLength=4;input.autocomplete='off';input.insertAdjacentElement('afterend',wrap);
 const style=document.createElement('style');style.textContent='.be-pin-boxes{display:flex;direction:ltr;justify-content:center;gap:10px;margin:12px auto 16px}.be-pin-boxes input{width:clamp(48px,13vw,62px)!important;height:60px!important;text-align:center!important;direction:ltr!important;font-size:27px!important;font-weight:900!important;letter-spacing:0!important;border:1px solid #65d8ff88!important;border-radius:15px!important;background:linear-gradient(145deg,#10213b,#17142e)!important;color:#fff!important;box-shadow:inset 0 0 18px #3b82f622,0 0 16px #22d3ee18!important;outline:none!important}.be-pin-boxes input:focus{border-color:#67e8f9!important;box-shadow:0 0 0 3px #22d3ee25,0 0 25px #22d3ee55!important;transform:translateY(-2px)}';
 document.head.appendChild(style);
 return {wrap,clear:()=>{[...wrap.children].forEach(x=>x.value='');input.value='';wrap.children[0].focus()}};
}
function addCodeCard(container,token,theme='dark'){
 if(!container||container.querySelector('.be-account-pin-card'))return;
 const card=document.createElement('section');card.className='be-account-pin-card';
 card.style.cssText='margin:16px 0;padding:18px;border-radius:20px;border:1px solid '+(theme==='dark'?'#67e8f966':'#2458e866')+';background:'+(theme==='dark'?'linear-gradient(135deg,#101d36,#24143b)':'linear-gradient(135deg,#fff,#edf3ff)')+';color:'+(theme==='dark'?'#f8fbff':'#101820')+';box-shadow:0 12px 35px #0002;font-family:Estedad,sans-serif;text-align:center';
 card.innerHTML='<div style="font-weight:900;font-size:18px">کد اختصاصی ورود بیتو</div><div class="be-pin-value" dir="ltr" style="font-size:30px;font-weight:900;letter-spacing:12px;margin:12px 0">••••</div><div class="be-pin-note" style="font-size:12px;opacity:.8">کد ورود بازی و فروشگاه یکسان است؛ آن را محرمانه نگه دار.</div><button type="button" class="be-copy-pin" style="margin-top:12px;padding:9px 18px;border:0;border-radius:12px;background:#2563eb;color:#fff;font-weight:800;cursor:pointer">کپی کد</button>';
 container.prepend(card);
 request('get_pin',{},token).then(d=>{card.querySelector('.be-pin-value').textContent=d.pin;card.querySelector('.be-copy-pin').onclick=()=>navigator.clipboard?.writeText(d.pin).then(()=>{card.querySelector('.be-copy-pin').textContent='کپی شد ✓'}).catch(()=>{card.querySelector('.be-pin-note').textContent='کد: '+d.pin})}).catch(()=>{card.querySelector('.be-pin-value').textContent='—';card.querySelector('.be-pin-note').textContent='برای این حساب هنوز کدی ساخته نشده است.';const btn=card.querySelector('.be-copy-pin');btn.textContent='ساخت کد اختصاصی';btn.onclick=()=>request('set_pin',{},token).then(x=>{card.querySelector('.be-pin-value').textContent=x.pin;card.querySelector('.be-pin-note').textContent='این کد برای ورود به بازی و فروشگاه یکسان است؛ آن را یادداشت کن.';btn.textContent='کپی کد';btn.onclick=()=>navigator.clipboard?.writeText(x.pin).then(()=>btn.textContent='کپی شد ✓')}).catch(e=>{card.querySelector('.be-pin-note').textContent=e.message||'ساخت کد انجام نشد.'})});
}
function showCode(pin){
 const old=document.getElementById('bePinCreatedModal');old?.remove();
 const m=document.createElement('div');m.id='bePinCreatedModal';m.style.cssText='position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:18px;background:#030712dd;backdrop-filter:blur(12px);font-family:Estedad,sans-serif;direction:rtl';
 m.innerHTML='<div style="width:min(420px,100%);padding:26px;border-radius:26px;background:linear-gradient(145deg,#111e3c,#29133f);border:1px solid #67e8f977;color:#fff;text-align:center;box-shadow:0 25px 90px #0009"><div style="font-size:27px;font-weight:900">حساب بیتو ساخته شد!</div><p style="color:#cbd5e1">این کد، کلید ورود تو به بازی و فروشگاه است.</p><div dir="ltr" style="font-size:38px;letter-spacing:14px;font-weight:900;color:#67e8f9;margin:18px 0">'+pin+'</div><div style="color:#fde68a;font-weight:800">حتماً کد را یادداشت و حفظ کن.</div><button id="bePinCopyCreated" style="margin:18px 6px 0;padding:11px 20px;border:0;border-radius:12px;background:#0891b2;color:white;font-weight:900">کپی کد</button><button id="bePinCloseCreated" style="margin:18px 6px 0;padding:11px 20px;border:1px solid #ffffff44;border-radius:12px;background:#ffffff12;color:white;font-weight:800">متوجه شدم</button></div>';
 document.body.appendChild(m);m.querySelector('#bePinCopyCreated').onclick=()=>navigator.clipboard?.writeText(pin).then(()=>m.querySelector('#bePinCopyCreated').textContent='کپی شد ✓');m.querySelector('#bePinCloseCreated').onclick=()=>m.remove();
}
if(isGame){
 const input=$('userPassword'),field=input.closest('.field');field.querySelector('label').textContent='کد اختصاصی ۴ رقمی';
 const boxes=makePinBoxes(input,field);
 const legacy=document.createElement('button');legacy.type='button';legacy.textContent='کد ۴ رقمی را فراموش کردی؟ ورود با رمز قبلی';legacy.className='ghost';legacy.style.cssText='display:block;margin:10px auto;color:#a5f3fc;font-size:13px';
 $('authSwitch').insertAdjacentElement('afterend',legacy);
 const original=window.submitAuth;
 let legacyMode=false;
 function syncMode(){const reg=authMode==='register';field.style.display=reg?'none':'';if(boxes?.wrap)boxes.wrap.style.display=reg?'none':'';input.value='';if(boxes?.wrap)[...boxes.wrap.children].forEach(x=>x.value='');legacy.style.display=reg?'none':'';$('authDesc').textContent=reg?'نام کاربری و نام نمایشی را وارد کن؛ سیستم کد اختصاصی‌ات را می‌سازد.':'ابتدا نام کاربری را وارد کن، سپس کد ۴ رقمی اختصاصی را بزن.';if(!legacyMode){const label=field.querySelector('label');if(label)label.textContent='کد اختصاصی ۴ رقمی'}}
 const oldUpdate=window.updateAuthMode;window.updateAuthMode=function(){oldUpdate?.();legacyMode=false;syncMode()};
 legacy.onclick=()=>{legacyMode=true;field.style.display='';boxes.wrap.style.display='none';input.type='password';input.hidden=false;input.style.display='block';input.placeholder='رمز عبور قبلی';field.querySelector('label').textContent='رمز عبور قدیمی';$('authDesc').textContent='اگر کد ۴ رقمی را فراموش کرده‌ای، با رمز قبلی حسابت وارد شو تا کد جدید بسازی.';$('authSubmit').textContent='ورود و ساخت کد اختصاصی'};
 window.submitAuth=async function(){
  const username=$('username').value.trim().replace(/^@/,'').toLowerCase();
  if(!/^[a-z0-9_.-]{3,24}$/.test(username))return toast('نام کاربری معتبر نیست.');
  $('authSubmit').disabled=true;
  try{
   if(legacyMode){
    await original();
    if(accessToken&&sessionUser?.id){const d=await request('set_pin',{rotate:true},accessToken);showCode(d.pin);legacyMode=false;input.type='hidden';syncMode();renderProfile?.()}
    return;
   }
   let d;
   if(authMode==='register'){
    const display_name=$('displayName').value.trim();if(display_name.length<2||display_name.length>30)throw Error('نام نمایشی باید ۲ تا ۳۰ نویسه باشد.');
    d=await request('register',{username,display_name});
   }else{
    const pin=input.value;if(!/^\d{4}$/.test(pin))throw Error('کد باید دقیقاً ۴ رقم باشد.');
    d=await request('login',{username,pin});
   }
   const s=d.session;if(!s?.access_token||!s?.refresh_token)throw Error(d.message||'نشست ورود ساخته نشد.');
   authGeneration++;localStorage.setItem(REF,s.refresh_token);localStorage.setItem(TOK,s.access_token);accessToken=s.access_token;sessionUser=d.user||s.user||{id:s.user?.id,username};
   sessionUser.username=sessionUser.user_metadata?.username||username;sessionUser.display_name=sessionUser.user_metadata?.display_name||$('displayName')?.value||username;
   localStorage.setItem('beyto_session_user',JSON.stringify({id:sessionUser.id,username:sessionUser.username,display_name:sessionUser.display_name,user_metadata:sessionUser.user_metadata||{}}));
   scheduleTokenRefresh?.();closeModal('authModal');document.body.classList.remove('auth-page-open');getPlayer?.();await refreshRemoteProfile?.();await refreshVip?.();updateNav?.();renderRanks?.();renderProfile?.();
   if(authMode==='register')showCode(d.pin);
   toast(authMode==='register'?'حساب ساخته شد؛ کد اختصاصی را یادداشت کن.':'با موفقیت وارد شدی.');
   const destination=authReturnTo||'home';authReturnTo='home';history.replaceState(null,'',location.pathname+location.search);go?.(destination);
  }catch(e){toast(e.message||'ورود انجام نشد.')}finally{$('authSubmit').disabled=false;input.type='hidden';syncMode();$('authSubmit').textContent=authMode==='register'?'ثبت نام':'ورود'}
 };
 const oldRender=window.renderProfile;window.renderProfile=function(){oldRender?.();const root=$('profileContent');if(root&&accessToken)addCodeCard(root,accessToken,'dark')};

 // ورود مرحله‌ای: ابتدا نام کاربری، سپس کد چهاررقمی
 const usernameField=$('username').closest('.field');
 const nextStep=document.createElement('button');nextStep.type='button';nextStep.className='btn cyan';nextStep.textContent='ادامه ← واردکردن کد';
 nextStep.style.cssText='width:100%;margin:8px 0';
 const backStep=document.createElement('button');backStep.type='button';backStep.className='ghost';backStep.textContent='تغییر نام کاربری';
 backStep.style.cssText='display:block;margin:8px auto;color:#a5f3fc';
 usernameField.insertAdjacentElement('afterend',nextStep);field.insertAdjacentElement('afterend',backStep);
 function resetLoginStep(){if(authMode==='register'||legacyMode){nextStep.style.display='none';backStep.style.display='none';if(authMode==='register'){usernameField.style.display='';$('authSubmit').style.display=''}return}usernameField.style.display='';$('username').disabled=false;field.style.display='none';$('authSubmit').style.display='none';nextStep.style.display='block';backStep.style.display='none'}
 nextStep.onclick=()=>{const name=$('username').value.trim().replace(/^@/,'').toLowerCase();if(!/^[a-z0-9_.-]{3,24}$/.test(name)){toast('ابتدا نام کاربری معتبر را وارد کن.');$('username').focus();return}$('username').value=name;$('username').disabled=true;nextStep.style.display='none';field.style.display='';$('authSubmit').style.display='';backStep.style.display='block';boxes.wrap.children[0]?.focus()};
 backStep.onclick=()=>{boxes.clear();$('username').disabled=false;field.style.display='none';$('authSubmit').style.display='none';nextStep.style.display='block';backStep.style.display='none';$('username').focus()};
 const baseSyncMode=syncMode;syncMode=function(){baseSyncMode();resetLoginStep()};
 legacy.addEventListener('click',()=>{nextStep.style.display='none';backStep.style.display='none';usernameField.style.display='';$('username').disabled=false;$('authSubmit').style.display='';});

 syncMode();
}
if(isShop){
 const input=$('authPassword'),field=input.closest('.field');field.querySelector('label').textContent='کد اختصاصی ۴ رقمی';const boxes=makePinBoxes(input,field);
 const note=document.createElement('div');note.style.cssText='font-size:12px;line-height:1.9;color:#526174;margin:6px 0 12px;text-align:center';note.textContent='همان کد اختصاصی حساب بازی بیتو را وارد کن.';field.insertAdjacentElement('afterend',note);
 window.submitAuth=async function(){const b=$('authSubmit');b.disabled=true;try{const username=$('authUsername').value.trim().toLowerCase().replace(/^@/,'');const pin=input.value;if(!/^[a-z0-9_.-]{3,24}$/.test(username))throw Error('نام کاربری معتبر نیست.');if(!/^\d{4}$/.test(pin))throw Error('کد باید دقیقاً ۴ رقم باشد.');$('authStatus').textContent='در حال بررسی کد اختصاصی...';const d=await request('login',{username,pin});access=d.session.access_token;refresh=d.session.refresh_token;user=d.user;localStorage.setItem(TOK,access);localStorage.setItem(REF,refresh);await loadAccount();closeOverlay('authOverlay');toast('ورود موفق بود؛ فروشگاه به حساب بیتو متصل شد.');$('authButton').textContent='حساب من';await renderAccount()}catch(e){$('authStatus').textContent=e.message||'ورود انجام نشد.'}finally{b.disabled=false}};
 const oldAccount=window.renderAccount;window.renderAccount=async function(){await oldAccount?.();if(user&&access)addCodeCard($('accountContent'),access,'light')};
}
})();