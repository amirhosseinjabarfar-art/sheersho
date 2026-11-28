(() => {
  const deliveryEndpoint = "https://tzrgixjjpkikiklkkrmh.supabase.co/functions/v1/store-deliveries";
  let goldenDeliveryId = "";
  const css = document.createElement("style");
  css.textContent = `
    #storeDeliveryList{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:12px;margin-top:14px}
    .store-delivery-card{padding:17px;border:1px solid #f5d37a55;border-radius:20px;background:linear-gradient(145deg,#2a241b,#111827);animation:storeDeliveryIn .45s ease both}
    .store-delivery-card h4{margin:8px 0;color:#ffe7a0}.store-delivery-card p{font-size:13px;line-height:2;color:#d6d9e5}
    .store-delivery-card .status{display:inline-block;padding:5px 10px;border-radius:20px;background:#ffffff14;color:#fde68a;font-size:11px}
    .store-delivery-card button{width:100%;margin-top:8px}
    #beytoGoldenTicket{position:fixed;inset:0;z-index:100900;display:none;place-items:center;padding:18px;background:#070713f5;backdrop-filter:blur(20px)}
    #beytoGoldenTicket.show{display:grid;animation:storeDeliveryIn .3s ease both}
    #beytoGoldenTicket .golden-inner{width:min(590px,100%);padding:35px 22px;text-align:center;border:1px solid #fcd34d;border-radius:28px;background:linear-gradient(145deg,#47310b,#171321);box-shadow:0 0 65px #facc1540}
    #beytoGoldenTicket .ticket-art{margin:20px auto;padding:24px 12px;border:2px dashed #fde68a;border-radius:18px;color:#fff0b2;font-size:clamp(23px,5vw,36px);font-weight:900}
    @keyframes storeDeliveryIn{from{opacity:0;transform:translateY(15px) scale(.97)}to{opacity:1;transform:none}}
  `;
  document.head.appendChild(css);
  function playStudioLightSound() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      osc.type = "sine";
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1500, ctx.currentTime);
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(740, ctx.currentTime + 0.48);
      osc.frequency.exponentialRampToValueAtTime(520, ctx.currentTime + 0.82);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.11, ctx.currentTime + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.9);
      osc.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + 0.92);
      osc.onended = () => ctx.close();
    } catch (_) {}
  }
  playStudioLightSound();


  function ensureGoldenScreen() {
    if (document.getElementById("beytoGoldenTicket")) return;
    const el = document.createElement("div");
    el.id = "beytoGoldenTicket";
    el.innerHTML = '<div class="golden-inner"><button class="close" type="button" onclick="closeBeytoGoldenTicket()">×</button><span class="pill">BEYTO · GOLDEN PASS</span><div class="ticket-art">✦ بلیط طلایی بیتو ✦</div><h2 id="goldenDeliveryTitle">فعال‌سازی بلیط طلایی</h2><p id="goldenDeliveryDescription" class="muted">این بلیط به حساب تو تعلق دارد.</p><button id="goldenDeliveryActivate" class="btn" onclick="activateBeytoGoldenTicket()">فعال‌سازی بلیط</button></div>';
    document.body.appendChild(el);
  }
  async function userRequest(payload) {
    if (!accessToken) throw new Error("برای دریافت بسته وارد حساب بیتو شو.");
    const response = await fetch(deliveryEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY, Authorization: "Bearer " + accessToken },
      body: JSON.stringify(payload)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.success) throw new Error(data.error || "ارتباط با فروشگاه برقرار نشد.");
    return data;
  }
  window.loadStoreDeliveries = async function () {
    const root = document.getElementById("storeDeliveryList");
    if (!root || !sessionUser) return;
    root.innerHTML = '<div class="empty">در حال دریافت بسته‌ها…</div>';
    try {
      const data = await userRequest({ action: "list" });
      const rows = data.deliveries || [];
      if (!rows.length) { root.innerHTML = '<div class="empty">هنوز بسته‌ای برای حسابت ارسال نشده است.</div>'; return; }
      root.innerHTML = rows.map((item, index) => {
        const status = item.status === "pending" ? "آماده دریافت" : item.status === "activated" ? "فعال شده" : "دریافت شده";
        let details = item.description || "هدیه اختصاصی فروشگاه بیتو";
        if (item.item_type === "coins") details += " · " + Number(item.quantity || 0).toLocaleString("fa-IR") + " سکه";
        if (item.item_type === "vip") details += " · " + Number(item.duration_days || 0).toLocaleString("fa-IR") + " روز VIP";
        const action = item.status === "pending"
          ? '<button class="btn" onclick="claimBeytoStoreDelivery(\'' + item.id + '\')">دریافت در حساب من</button>'
          : item.item_type === "golden_ticket" && item.status === "claimed"
            ? '<button class="btn" onclick="openBeytoGoldenTicket(\'' + item.id + '\')">باز کردن بلیط طلایی</button>'
            : '<button class="btn secondary" disabled>' + (item.status === "activated" ? "فعال شده ✓" : "در حساب ثبت شد ✓") + '</button>';
        return '<article class="store-delivery-card" style="animation-delay:' + Math.min(index * 65, 390) + 'ms"><span class="status">' + status + '</span><h4>✦ ' + esc(item.title || "بسته بیتو") + '</h4><p>' + esc(details) + '</p>' + action + '</article>';
      }).join("");
    } catch (error) {
      root.innerHTML = '<div class="notice error">' + esc(error.message) + '</div>';
    }
  };
  window.claimBeytoStoreDelivery = async function (id) {
    try {
      const data = await userRequest({ action: "claim", delivery_id: id });
      if (typeof refreshRemoteProfile === "function") await refreshRemoteProfile();
      if (typeof refreshVip === "function") await refreshVip();
      if (typeof renderProfile === "function") renderProfile();
      await window.loadStoreDeliveries();
      if (data.delivery && data.delivery.item_type === "golden_ticket") window.openBeytoGoldenTicket(id);
      if (typeof toast === "function") toast("بسته با موفقیت به حسابت اضافه شد!");
    } catch (error) { if (typeof toast === "function") toast(error.message); }
  };
  window.openBeytoGoldenTicket = async function (id) {
    ensureGoldenScreen();
    goldenDeliveryId = id;
    const rows = await userRequest({ action: "list" });
    const item = (rows.deliveries || []).find(x => x.id === id);
    document.getElementById("goldenDeliveryTitle").textContent = item?.title || "فعال‌سازی بلیط طلایی";
    document.getElementById("goldenDeliveryDescription").textContent = item?.description || "این بلیط به حساب تو تعلق دارد.";
    const btn = document.getElementById("goldenDeliveryActivate");
    btn.disabled = false; btn.textContent = "فعال‌سازی بلیط";
    document.getElementById("beytoGoldenTicket").classList.add("show");
    document.body.style.overflow = "hidden";
  };
  window.closeBeytoGoldenTicket = function () {
    document.getElementById("beytoGoldenTicket")?.classList.remove("show");
    document.body.style.overflow = "";
    goldenDeliveryId = "";
  };
  window.activateBeytoGoldenTicket = async function () {
    if (!goldenDeliveryId) return;
    const btn = document.getElementById("goldenDeliveryActivate");
    btn.disabled = true; btn.textContent = "در حال فعال‌سازی…";
    try {
      await userRequest({ action: "activate-golden-ticket", delivery_id: goldenDeliveryId });
      btn.textContent = "بلیط طلایی فعال شد ✓";
      await window.loadStoreDeliveries();
      if (typeof toast === "function") toast("بلیط طلایی فعال شد.");
      setTimeout(window.closeBeytoGoldenTicket, 1000);
    } catch (error) {
      btn.disabled = false; btn.textContent = "تلاش دوباره";
      if (typeof toast === "function") toast(error.message);
    }
  };
  window.adminAssignStoreDelivery = async function () {
    if (!selectedAdminUser) { toast("ابتدا یک بازیکن را انتخاب کن."); return; }
    const payload = {
      action: "store-delivery-create", password: adminPasswordSession, user_id: selectedAdminUser,
      item_type: document.getElementById("deliveryType").value,
      title: document.getElementById("deliveryTitle").value.trim(),
      description: document.getElementById("deliveryDescription").value.trim(),
      quantity: Number(document.getElementById("deliveryQuantity").value || 1),
      duration_days: Number(document.getElementById("deliveryDays").value || 0),
      frame_id: document.getElementById("deliveryFrameId").value.trim() || null
    };
    const status = document.getElementById("adminDeliveryStatus");
    status.textContent = "در حال ثبت بسته…";
    try {
      const data = await api(ADMIN_API, payload, SUPABASE_KEY);
      status.className = "notice success"; status.textContent = "بسته با موفقیت ارسال شد.";
      await window.adminLoadStoreDeliveries();
      toast("بسته برای بازیکن ارسال شد.");
    } catch (error) { status.className = "notice error"; status.textContent = error.message || "ارسال بسته انجام نشد."; }
  };
  window.adminLoadStoreDeliveries = async function () {
    if (!selectedAdminUser || !adminPasswordSession) return;
    try {
      const data = await api(ADMIN_API, { action: "store-delivery-list", password: adminPasswordSession, user_id: selectedAdminUser }, SUPABASE_KEY);
      const root = document.getElementById("adminDeliveryRows");
      root.innerHTML = (data.deliveries || []).map(x => '<div class="notice">' + esc(x.title) + " · " + (x.status === "pending" ? "در انتظار دریافت" : x.status === "activated" ? "فعال شده" : "دریافت شده") + "</div>").join("") || '<div class="empty">هنوز بسته‌ای برای این کاربر ثبت نشده.</div>';
    } catch (error) { const root = document.getElementById("adminDeliveryRows"); if (root) root.textContent = error.message; }
  };

  window.adminLoadFrames = async function () {
    const select = document.getElementById("deliveryFrameId");
    if (!select || !adminPasswordSession) return;
    try {
      const data = await api(ADMIN_API, { action: "store-frame-list", password: adminPasswordSession }, SUPABASE_KEY);
      select.innerHTML = '<option value="">انتخاب قاب</option>' + (data.frames || []).map(frame => '<option value="' + frame.id + '">' + esc(frame.name) + ' · ' + Number(frame.price_coins || 0).toLocaleString("fa-IR") + ' سکه</option>').join("");
    } catch (error) { select.innerHTML = '<option value="">دریافت قاب‌ها ناموفق بود</option>'; }
  };

  const oldGo = window.go;
  if (typeof oldGo === "function") window.go = function (page) {
    const result = oldGo.apply(this, arguments);
    if (page === "profile") setTimeout(window.loadStoreDeliveries, 250);
    return result;
  };
  const oldSelect = window.selectAdminUser;
  if (typeof oldSelect === "function") window.selectAdminUser = function (id) {
    const result = oldSelect.apply(this, arguments);
    setTimeout(window.adminLoadStoreDeliveries, 100);\n    setTimeout(window.adminLoadFrames, 100);
    return result;
  };
})();