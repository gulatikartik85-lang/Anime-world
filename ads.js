// TEST ad units (Google ke official). Approval ke baad apne real IDs yahan daalo.
const AD = {
  banner: "ca-app-pub-3940256099942544/6300978111",
  interstitial: "ca-app-pub-3940256099942544/1033173712",
  rewarded: "ca-app-pub-3940256099942544/5224354917",
  adsenseClient: "ca-pub-XXXXXXXXXXXXXXXX", // web ke liye AdSense (approval ke baad)
  adsenseSlot: "0000000000"
};
const native = !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
const Admob = native ? Capacitor.Plugins.AdMob : null;
let lastInter = 0;

async function adsInit() {
  if (native) { await Admob.initialize({ initializeForTesting: true }); }
}
// Banner slot: native me AdMob banner, web me AdSense / test box
function showBanner(el) {
  if (native) { Admob.showBanner({ adId: AD.banner, adSize: "ADAPTIVE_BANNER", position: "BOTTOM_CENTER", margin: 56, isTesting: true }).catch(()=>{}); return; }
  if (!el) return;
  if (AD.adsenseClient.includes("XXXX")) { el.innerHTML = '<div class="adbox">📢 Test Ad Banner (AdSense/AdMob approval ke baad real ad dikhega)</div>'; return; }
  el.innerHTML = `<ins class="adsbygoogle" style="display:block" data-ad-client="${AD.adsenseClient}" data-ad-slot="${AD.adsenseSlot}" data-ad-format="auto"></ins>`;
  try { (adsbygoogle = window.adsbygoogle || []).push({}); } catch(e){}
}
function hideBanner() { if (native) Admob.removeBanner().catch(()=>{}); }
// Full-screen ad with 5s countdown (app open)
function openingAd() {
  return new Promise(res => {
    const o = document.getElementById("openAd"); o.style.display = "flex";
    showBanner(document.getElementById("openAdSlot"));
    let t = 5; const c = document.getElementById("cd"), s = document.getElementById("skip");
    const iv = setInterval(() => { t--; c.textContent = t > 0 ? `Skip in ${t}s` : ""; if (t <= 0) { clearInterval(iv); s.style.display = "block"; } }, 1000);
    const done = () => { o.style.display = "none"; hideBanner(); res(); };
    s.onclick = done; setTimeout(done, 12000);
  });
}
// Interstitial: har 4 minute se zyada gap pe hi (policy friendly), video ke time kabhi nahi
async function maybeInterstitial() {
  if (Date.now() - lastInter < 240000) return; lastInter = Date.now();
  if (native) { try { await Admob.prepareInterstitial({ adId: AD.interstitial, isTesting: true }); await Admob.showInterstitial(); } catch(e){} }
  else toast("📢 Test Interstitial Ad (web preview)");
}
async function rewardedAd() {
  if (native) { try { await Admob.prepareRewardVideoAd({ adId: AD.rewarded, isTesting: true }); const r = await Admob.showRewardVideoAd(); return !!r; } catch(e){ return false; } }
  return confirm("Test Rewarded Ad (web preview). Reward lene ke liye OK dabao.");
}
