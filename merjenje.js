/* Merjenje oglasov Google Ads. Googlova oznaka se naloži šele po privolitvi obiskovalca.
   Dokler je AW prazen, se ne zgodi nič: ni pasice, ni piškotkov, ni klicev k Googlu.
   Vrednosti so v Google Ads: Cilji, Konverzije, dejanje, Nastavitev oznake. */
(function () {
  var AW = "";                                // ID oznake, npr. "AW-123456789"
  var OZNAKE = { tel: "", wa: "", mail: "" }; // oznaka konverzije za klic, WhatsApp, e-pošto
  var KLJUC = "keramike-merjenje";
  if (!AW) return;

  var zasebnost = new URL("zasebnost/", document.currentScript.src).href;
  function beri() { try { return localStorage.getItem(KLJUC); } catch (e) { return null; } }
  function pisi(v) { try { localStorage.setItem(KLJUC, v); } catch (e) {} }

  function meri() {
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag("consent", "default", { ad_storage: "granted", ad_user_data: "granted", ad_personalization: "denied", analytics_storage: "denied" });
    gtag("js", new Date());
    gtag("config", AW);
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + AW;
    document.head.appendChild(s);
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[href]");
      if (!a) return;
      var h = a.getAttribute("href");
      var k = h.indexOf("tel:") === 0 ? "tel" : h.indexOf("wa.me") > -1 ? "wa" : h.indexOf("mailto:") === 0 ? "mail" : "";
      if (k && OZNAKE[k]) gtag("event", "conversion", { send_to: AW + "/" + OZNAKE[k] });
    }, true);
  }

  function izberi(v) {
    var prej = beri();
    pisi(v);
    if (v === "da" && prej !== "da") meri();
    if (v === "ne" && prej === "da") {
      document.cookie.split(";").forEach(function (c) {
        var ime = c.split("=")[0].trim();
        if (ime.indexOf("_gcl") === 0) [location.hostname, "." + location.hostname].forEach(function (d) {
          document.cookie = ime + "=; Max-Age=0; path=/; domain=" + d;
        });
      });
      location.reload();
    }
  }

  function pasica() {
    if (document.getElementById("merjenje-pasica")) return;
    var d = document.createElement("div");
    d.id = "merjenje-pasica";
    d.setAttribute("role", "region");
    d.setAttribute("aria-label", "Dovoljenje za merjenje oglasov");
    d.style.cssText = "position:fixed;left:0;right:0;bottom:0;z-index:1000;background:#fff;color:#1f1d21;border-top:1px solid #1f1d21;padding:14px 16px;font:400 0.9375rem/1.45 system-ui,'Segoe UI',sans-serif;display:flex;flex-wrap:wrap;gap:10px 20px;align-items:center;justify-content:center";
    var p = document.createElement("p");
    p.style.cssText = "margin:0;max-width:62ch;flex:1 1 280px";
    p.textContent = "Radi bi vedeli, ali ste nas našli prek Googlovega oglasa. Če dovolite, Google shrani piškotek in zabeleži klic ali sporočilo s te strani. ";
    var vec = document.createElement("a");
    vec.href = zasebnost;
    vec.textContent = "Več o zasebnosti";
    vec.style.color = "inherit";
    p.appendChild(vec);
    d.appendChild(p);
    var gumbi = document.createElement("div");
    gumbi.style.cssText = "display:flex;gap:10px";
    [["ne", "Ne dovolim"], ["da", "Dovolim"]].forEach(function (g) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = g[1];
      b.style.cssText = "min-height:44px;min-width:120px;padding:0 18px;border-radius:999px;border:1.5px solid #1f1d21;background:#fff;color:#1f1d21;font:600 0.9375rem/1 system-ui,'Segoe UI',sans-serif;cursor:pointer";
      b.addEventListener("click", function () { d.remove(); izberi(g[0]); });
      gumbi.appendChild(b);
    });
    d.appendChild(gumbi);
    document.body.appendChild(d);
  }

  if (beri() === "da") meri();
  else if (beri() !== "ne") pasica();

  var sprememba = document.getElementById("merjenje-sprememba");
  if (sprememba) {
    sprememba.hidden = false;
    sprememba.addEventListener("click", pasica);
  }
})();
