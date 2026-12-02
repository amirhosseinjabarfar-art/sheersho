(() => {
  const deliveryEndpoint = "https://tzrgixjjpkikiklkkrmh.supabase.co/functions/v1/store-deliveries";
  const css = document.createElement("style");
  css.textContent = `
    #beytoGiftWelcome{position:fixed;inset:0;z-index:9998;display:grid;place-items:center;padding:16px;background:#020617df;backdrop-filter:blur(16px);animation:vipOverlayIn .35s ease both}
    .beyto-gift-welcome-card{width:min(570px,100%);max-height:88vh;overflow:auto;padding:24px;border:1px solid #67e8f977;border-radius:26px;background:radial-gradient(circle at 50% 0%,#22d3ee20,transparent 48%),linear-gradient(145deg,#10243a,#080f1d);box-shadow:0 24px 90px #000b,0 0 55px #22d3ee18;animation:vipCardIn .55s cubic-bezier(.2,.9,.25,1.2) both}
    .beyto-gift-welcome-head{text-align:center;margin-bottom:18px}
    .beyto-gift-welcome-head .emblem{font-size:42px;color:#a5f3fc;text-shadow:0 0 25px #22d3ee88}
    .beyto-gift-welcome-head h2{margin:8px 0;color:#e0faff;font-size:25px}
    .beyto-gift-welcome-head p{color:#cbd5e1;font-size:13px;line-height:1.9}
    .beyto-gift-welcome-list{display:grid;gap:13px}
    .beyto-gift-welcome-close{display:block;margin:18px auto 0;background:transparent;border:0;color:#94a3b8;font:inherit;cursor:pointer}
    @media(max-width:520px){.beyto-gift-welcome-card{padding:17px;border-radius:20px}.beyto-gift-welcome-head h2{font-size:21px}}
    .store-delivery-card{position:relative;overflow:hidden;padding:20px;border:1px solid #6ee7f966;border-radius:22px;background:linear-gradient(145deg,#102b40,#101827 72%);box-shadow:0 12px 34px #02061755;animation:storeGiftIn .55s cubic-bezier(.2,.8,.2,1) both}
    .store-delivery-card:before{content:"";position:absolute;inset:-60% auto auto -25%;width:170px;height:170px;border-radius:50%;background:#22d3ee20;filter:blur(16px);pointer-events:none}
    .store-delivery-card h4{position:relative;margin:10px 0;color:#e0faff;font-size:18px}
    .store-delivery-card p{position:relative;font-size:13px;line-height:2;color:#cbd5e1}
    .store-delivery-card .status{position:relative;display:inline-flex;padding:5px 11px;border-radius:30px;background:#22d3ee18;border:1px solid #67e8f955;color:#a5f3fc;font-size:11px}
    .store-delivery-card button{position:relative;width:100%;margin-top:10px;transition:transform .25s,filter .25s}
    .store-delivery-card button:hover{transform:translateY(-2px);filter:brightness(1.12)}
    .store-delivery-card.claiming{animation:storeGiftClaim .65s ease both;pointer-events:none}
    .store-delivery-note{position:relative;margin-top:9px;padding:9px 11px;border-radius:12px;background:#ffffff08;color:#dbeafe;font-size:12px;line-height:1.9}
    .beyto-vip-activation{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:16px;background:#020617df;backdrop-filter:blur(16px);animation:vipOverlayIn .35s ease both}
    .beyto-vip-activation-card{position:relative;width:min(510px,100%);max-height:90vh;overflow:auto;padding:26px;border:1px solid #fcd34d88;border-radius:26px;background:radial-gradient(circle at 50% 0%,#fcd34d25,transparent 45%),linear-gradient(145deg,#1d1930,#0b1423);box-shadow:0 0 70px #f59e0b30,0 24px 90px #0009;text-align:center;animation:vipCardIn .65s cubic-bezier(.2,.9,.25,1.2) both}
    .beyto-vip-activation-emblem{width:76px;height:76px;margin:0 auto 14px;display:grid;place-items:center;border-radius:24px;border:1px solid #fcd34d99;background:linear-gradient(145deg,#fcd34d30,#f59e0b10);color:#fde68a;font-size:38px;box-shadow:0 0 35px #f59e0b40;animation:vipEmblemPulse 1.6s ease-in-out infinite}
    .beyto-vip-activation-card h2{margin:8px 0;color:#fde68a;font-size:26px}
    .beyto-vip-activation-card p{color:#d1d5db;font-size:13px;line-height:2}
    .beyto-vip-feature-list{display:grid;gap:9px;margin:18px 0;text-align:right}
    .beyto-vip-feature{display:flex;align-items:flex-start;gap:10px;padding:11px 12px;border:1px solid #fcd34d30;border-radius:13px;background:#fcd34d0b;color:#f8fafc;font-size:13px;line-height:1.9;animation:vipFeatureIn .4s both}
    .beyto-vip-feature b{color:#fde68a}
    .beyto-vip-feature i{font-style:normal;color:#86efac;font-size:17px}
    @keyframes storeGiftIn{from{opacity:0;transform:translateY(24px) scale(.96);filter:blur(5px)}to{opacity:1;transform:none;filter:none}}
    @keyframes storeGiftClaim{0%{transform:scale(1);opacity:1}45%{transform:scale(1.035);box-shadow:0 0 45px #22d3ee55}100%{transform:translateY(-12px) scale(.94);opacity:.25}}
    @keyframes vipOverlayIn{from{opacity:0}to{opacity:1}}
    @keyframes vipCardIn{from{opacity:0;transform:translateY(35px) scale(.88)}to{opacity:1;transform:none}}
    @keyframes vipEmblemPulse{50%{transform:translateY(-4px) rotate(4deg);filter:brightness(1.25)}}
    @keyframes vipFeatureIn{from{opacity:0;transform:translateX(15px)}to{opacity:1;transform:none}}
    @media(prefers-reduced-motion:reduce){.store-delivery-card,.store-delivery-card.claiming,.beyto-vip-activation,.beyto-vip-activation-card,.beyto-vip-activation-emblem,.beyto-vip-feature{animation:none!important}}
  `;
  document.head.appendChild(css);

  async function userRequest(payload) {
    if (!accessToken) throw new Error("برای مشاهده خریدها وارد حساب بیتو شو.");
    const response = await fetch(deliveryEndpoint, {
      method: "POST",
      headers: {"Content-Type":"application/json", apikey:SUPABASE_KEY, Authorization:"Bearer "+accessToken},
      body: JSON.stringify(payload)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.success) throw new Error(data.error || "ثبت خرید انجام نشد.");
    return data;
  }

  function playVipActivationSound() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      [523.25,659.25,783.99,1046.5].forEach((frequency,index) => {
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(frequency, now + index * .13);
        gain.gain.setValueAtTime(.0001, now + index * .13);
        gain.gain.exponentialRampToValueAtTime(.12, now + index * .13 + .025);
        gain.gain.exponentialRampToValueAtTime(.0001, now + index * .13 + .32);
        oscillator.connect(gain);
        gain.connect(ctx.destination);
        oscillator.start(now + index * .13);
        oscillator.stop(now + index * .13 + .34);
      });
      setTimeout(() => ctx.close().catch(() => {}), 1100);
    } catch (error) { console.warn("VIP activation sound:", error); }
  }

  function showVipActivation(days, endsAt) {
    document.getElementById("beytoVipActivation")?.remove();
    const overlay = document.createElement("div");
    overlay.id = "beytoVipActivation";
    overlay.className = "beyto-vip-activation";
    const endText = endsAt ? new Date(endsAt).toLocaleDateString("fa-IR") : "فعال";
    const features = [
      "ساخت دورهمی VIP با ظرفیت تا ۱۰ تیم",
      "انتخاب تا ۱۰۰ سؤال در دورهمی VIP",
      "باز شدن حالت «درست یا نادرست» در دورهمی VIP",
      "فعال شدن حالت چهارگزینه‌ای در بازی اصلی",
      "باز شدن بخش تورنمنت حذفی VIP"
    ];
    overlay.innerHTML = `
      <section class="beyto-vip-activation-card" role="dialog" aria-modal="true" aria-labelledby="beytoVipActivationTitle">
        <div class="beyto-vip-activation-emblem">♛</div>
        <span class="pill">BEYTO VIP · ACTIVATED</span>
        <h2 id="beytoVipActivationTitle">اشتراک VIP فعال شد!</h2>
        <p>اشتراک ${Number(days||0).toLocaleString("fa-IR")} روزه با موفقیت به حساب تو اضافه شد.</p>
        <p>اعتبار اشتراک تا <b style="color:#fde68a">${endText}</b></p>
        <div class="beyto-vip-feature-list">
          ${features.map((feature,index)=>'<div class="beyto-vip-feature" style="animation-delay:'+(index*90)+'ms"><i>✓</i><span>'+feature+'</span></div>').join("")}
        </div>
        <button class="btn" id="beytoVipActivationClose" style="width:100%">شروع تجربه VIP ✦</button>
      </section>`;
    document.body.appendChild(overlay);
    const close = () => overlay.remove();
    overlay.querySelector("#beytoVipActivationClose").addEventListener("click", close);
    overlay.addEventListener("click", event => { if (event.target === overlay) close(); });
    playVipActivationSound();
  }

  function closeGiftWelcome(){document.getElementById("beytoGiftWelcome")?.remove();}
  function renderGiftWelcome(rows){
    closeGiftWelcome();
    if(!rows.length)return;
    const overlay=document.createElement("div");
    overlay.id="beytoGiftWelcome";
    overlay.innerHTML='<section class="beyto-gift-welcome-card" role="dialog" aria-modal="true" aria-labelledby="beytoGiftWelcomeTitle"><header class="beyto-gift-welcome-head"><div class="emblem">✦</div><span class="pill">BEYTO · ONLINE STORE</span><h2 id="beytoGiftWelcomeTitle">خرید از فروشگاه اینترنتی</h2><p>خریدهای ثبت‌شدهٔ تو اینجا هستند. همهٔ کارت‌ها را یکی‌یکی دریافت کن تا پنجره به‌صورت خودکار بسته شود.</p></header><div class="beyto-gift-welcome-list" id="beytoGiftWelcomeList"></div></section>';
    document.body.appendChild(overlay);
    const list=overlay.querySelector("#beytoGiftWelcomeList");
    list.innerHTML=rows.map((item,index)=>{
      const isVip=item.item_type==="vip";
      const details=isVip
        ? Number(item.duration_days||0).toLocaleString("fa-IR")+" روز اشتراک VIP"
        : Number(item.quantity||0).toLocaleString("fa-IR")+" سکه";
      const description="";
      return '<article class="store-delivery-card" data-delivery-id="'+esc(item.id)+'" style="animation-delay:'+Math.min(index*100,500)+'ms"><span class="status">'+(isVip?"خرید اشتراک VIP":"خرید سکه")+'</span><h4>✦ '+((isVip?"اشتراک VIP":Number(item.quantity||0).toLocaleString("fa-IR")+" سکه"))+'</h4><p>'+details+' برای حساب تو ثبت شده است.</p>'+description+'<button class="btn" type="button" onclick="claimBeytoStoreDelivery(\''+item.id+'\',this)">مشاهده خرید و فعال‌سازی ✦</button></article>';
    }).join("");

  }

  window.loadStoreDeliveries = async function () {
    if(!sessionUser||!accessToken)return [];
    try{
      const data=await userRequest({action:"list"});
      const pending=(data.deliveries||[]).filter(item=>item.status==="pending"&&(item.item_type==="coins"||item.item_type==="vip"));
      renderGiftWelcome(pending);
      return pending;
    }catch(error){
      console.warn("بارگذاری خریدهای فروشگاه اینترنتی:",error);
      if(typeof toast==="function")toast(error.message||"بارگذاری خریدها انجام نشد.");
      return [];
    }
  };
  window.showStoreDeliveryWelcome = function(){
    if(!sessionUser||!accessToken)return;
    window.loadStoreDeliveries();
  };

  window.claimBeytoStoreDelivery = async function (id,button) {
    if(!id||button?.disabled)return;
    const card=button?.closest(".store-delivery-card");
    if(card)card.classList.add("claiming");
    if(button){button.disabled=true;button.textContent="در حال فعال‌سازی خرید…";}
    let result;
    try{
      result=await userRequest({action:"claim",delivery_id:id});
    }catch(error){
      if(card)card.classList.remove("claiming");
      if(button){button.disabled=false;button.textContent="مشاهده خرید و فعال‌سازی ✦";}
      if(typeof toast==="function")toast(error.message||"ثبت خرید انجام نشد.");
      return;
    }
    const delivery=result.delivery||{};
    try{
      if(typeof refreshRemoteProfile==="function")await refreshRemoteProfile();
      if(typeof refreshVip==="function")await refreshVip();
      if(typeof renderProfile==="function")renderProfile();
      if(typeof updateTournamentVip==="function")updateTournamentVip();
      if(delivery.item_type==="vip"){
        setTimeout(()=>showVipActivation(delivery.duration_days,vipInfo?.endsAt),350);
      }else if(typeof toast==="function"){
        toast(Number(delivery.quantity||0).toLocaleString("fa-IR")+" سکه به موجودی حساب تو اضافه شد!");
      }
    }catch(refreshError){console.warn("به‌روزرسانی حساب پس از دریافت خرید:",refreshError)}
    try{
      const data=await userRequest({action:"list"});
      const pending=(data.deliveries||[]).filter(item=>item.status==="pending"&&(item.item_type==="coins"||item.item_type==="vip"));
      renderGiftWelcome(pending);
      if(!pending.length){
        closeGiftWelcome();
        if(typeof go==="function")go("home");
        if(typeof updateNav==="function")updateNav();
        if(typeof toast==="function")toast("همهٔ خریدها با موفقیت دریافت شدند.");
      }else if(typeof toast==="function"){
        toast("این خرید دریافت شد؛ "+pending.length.toLocaleString("fa-IR")+" خرید دیگر باقی مانده است.");
      }
    }catch(error){
      card?.remove();
      const overlay=document.getElementById("beytoGiftWelcome");
      const note=overlay?.querySelector(".beyto-gift-welcome-head p");
      if(note)note.textContent="این خرید ثبت شد. برای بررسی و نمایش بقیهٔ خریدها، بارگذاری دوباره را بزن.";
      if(overlay&&!overlay.querySelector("#beytoGiftRetry")){
        const retry=document.createElement("button");
        retry.id="beytoGiftRetry";
        retry.type="button";
        retry.className="btn";
        retry.textContent="بارگذاری دوبارهٔ خریدها";
        retry.style.cssText="width:100%;margin-top:16px";
        retry.addEventListener("click",()=>window.loadStoreDeliveries());
        overlay.querySelector(".beyto-gift-welcome-card")?.appendChild(retry);
      }
      if(typeof toast==="function")toast("خرید ثبت شد؛ برای دریافت بقیه، فهرست را دوباره بارگذاری کن.");
    }
  };

  const oldGo = window.go;
  if (typeof oldGo === "function") {
    window.go = function(page) {
      const result = oldGo.apply(this,arguments);

      return result;
    };
  }
})();