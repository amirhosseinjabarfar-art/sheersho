(() => {
  const deliveryEndpoint = "https://tzrgixjjpkikiklkkrmh.supabase.co/functions/v1/store-deliveries";
  const css = document.createElement("style");
  css.textContent = `
    #storeDeliveryList{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:14px;margin-top:16px}
    .store-delivery-card{position:relative;overflow:hidden;padding:20px;border:1px solid #6ee7f966;border-radius:22px;background:linear-gradient(145deg,#102b40,#101827 72%);box-shadow:0 12px 34px #02061755;animation:storeGiftIn .55s cubic-bezier(.2,.8,.2,1) both}
    .store-delivery-card:before{content:"";position:absolute;inset:-60% auto auto -25%;width:170px;height:170px;border-radius:50%;background:#22d3ee20;filter:blur(16px);pointer-events:none}
    .store-delivery-card h4{position:relative;margin:10px 0;color:#e0faff;font-size:18px}
    .store-delivery-card p{position:relative;font-size:13px;line-height:2;color:#cbd5e1}
    .store-delivery-card .status{position:relative;display:inline-flex;padding:5px 11px;border-radius:30px;background:#22d3ee18;border:1px solid #67e8f955;color:#a5f3fc;font-size:11px}
    .store-delivery-card button{position:relative;width:100%;margin-top:10px;transition:transform .25s,filter .25s}
    .store-delivery-card button:hover{transform:translateY(-2px);filter:brightness(1.12)}
    .store-delivery-card.claiming{animation:storeGiftClaim .65s ease both;pointer-events:none}
    @keyframes storeGiftIn{from{opacity:0;transform:translateY(24px) scale(.96);filter:blur(5px)}to{opacity:1;transform:none;filter:none}}
    @keyframes storeGiftClaim{0%{transform:scale(1);opacity:1}45%{transform:scale(1.035);box-shadow:0 0 45px #22d3ee55}100%{transform:translateY(-12px) scale(.94);opacity:.25}}
    @media(prefers-reduced-motion:reduce){.store-delivery-card,.store-delivery-card.claiming{animation:none!important}}
  `;
  document.head.appendChild(css);
  async function userRequest(payload) {
    if (!accessToken) throw new Error("برای دریافت هدیه وارد حساب بیتو شو.");
    const response = await fetch(deliveryEndpoint, {method:"POST",headers:{"Content-Type":"application/json",apikey:SUPABASE_KEY,Authorization:"Bearer "+accessToken},body:JSON.stringify(payload)});
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.success) throw new Error(data.error || "دریافت هدیه انجام نشد.");
    return data;
  }
  window.loadStoreDeliveries = async function () {
    const root=document.getElementById("storeDeliveryList"); if(!root||!sessionUser)return;
    root.innerHTML='<div class="empty">در حال دریافت هدیه‌ها…</div>';
    try {
      const data=await userRequest({action:"list"});
      const rows=(data.deliveries||[]).filter(x=>x.item_type==="coins"||x.item_type==="vip");
      if(!rows.length){root.innerHTML='<div class="empty">هنوز هدیه‌ای برای حسابت ارسال نشده است.</div>';return;}
      root.innerHTML=rows.map((item,index)=>{
        const pending=item.status==="pending", status=pending?"هدیه آماده دریافت":"دریافت‌شده ✓";
        const details=item.item_type==="coins"?Number(item.quantity||0).toLocaleString("fa-IR")+" سکه به موجودی حسابت اضافه می‌شود.":Number(item.duration_days||0).toLocaleString("fa-IR")+" روز اشتراک VIP به حسابت اضافه می‌شود.";
        const action=pending?'<button class="btn" onclick="claimBeytoStoreDelivery(\''+item.id+'\',this)">✦ دریافت هدیه</button>':'<button class="btn secondary" disabled>در حساب ثبت شد ✓</button>';
        return '<article class="store-delivery-card" style="animation-delay:'+Math.min(index*75,450)+'ms"><span class="status">'+status+'</span><h4>✦ '+esc(item.title||"هدیه بیتو")+'</h4><p>'+esc(details)+'</p>'+action+'</article>';
      }).join("");
    } catch(error){root.innerHTML='<div class="notice error">'+esc(error.message)+'</div>';}
  };
  window.claimBeytoStoreDelivery=async function(id,button){
    const card=button?.closest(".store-delivery-card");if(card){card.classList.add("claiming");button.disabled=true;button.textContent="در حال دریافت هدیه…";}
    try{
      await userRequest({action:"claim",delivery_id:id});
      if(typeof refreshRemoteProfile==="function")await refreshRemoteProfile();
      if(typeof refreshVip==="function")await refreshVip();
      if(typeof renderProfile==="function")renderProfile();
      if(typeof updateTournamentVip==="function")updateTournamentVip();
      if(typeof toast==="function")toast("هدیه با موفقیت به حسابت اضافه شد!");
      await window.loadStoreDeliveries();
    }catch(error){if(card)card.classList.remove("claiming");if(button){button.disabled=false;button.textContent="✦ دریافت هدیه";}if(typeof toast==="function")toast(error.message);}
  };
  const oldGo=window.go;
  if(typeof oldGo==="function")window.go=function(page){const result=oldGo.apply(this,arguments);if(page==="profile")setTimeout(window.loadStoreDeliveries,250);return result;};
})();