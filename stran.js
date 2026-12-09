// Izbirniki, sestavljalnik sporočila, kalkulator količine in seznam za teraso. Gibanje vstopne strani vodi scrollcraft.js.
// Vrstni red polaganja: vsaka ploščica dobi svoj delež poti (--i).
document.querySelectorAll(".vz g").forEach(function (g) {
  [].forEach.call(g.children, function (r, i) { r.style.setProperty("--i", (i / g.children.length).toFixed(4)); });
});
if (window.ScrollCraft) ScrollCraft.mount(document.body);
document.addEventListener("click", function (e) {
  var g = e.target.closest(".vz button[data-v], .sloji [data-v]");
  if (!g) return;
  var vz = g.closest(".vz, .sloji");
  vz.dataset.izbran = g.dataset.v;
  vz.querySelectorAll("button[data-v]").forEach(function (b) {
    b.setAttribute("aria-pressed", b.dataset.v === g.dataset.v ? "true" : "false");
  });
});
// Brez skripte so vidni opisi vseh slojev; s skripto se pokaže izbrani.
var prviSloj = document.querySelector(".sloji button[data-v]");
if (prviSloj) prviSloj.click();

var vejica = function (x) { return String(x).replace(".", ","); };
var WA = "https://wa.me/38651817764?text=";

var sestavi = document.querySelector(".sestavi");
if (sestavi) {
  var osvezi = function () {
    var delo = sestavi.querySelector('input[name="delo"]:checked').value;
    var m = parseFloat(sestavi.querySelector("#povrsina").value);
    var t = "Pozdravljeni, zanima me " + delo + ".";
    if (m > 0 && m <= 5000) t += " Površina je približno " + vejica(m) + " m².";
    sestavi.querySelector("#sporocilo").textContent = t;
    sestavi.querySelector("#poslji").href = WA + encodeURIComponent(t);
  };
  sestavi.addEventListener("input", osvezi);
  osvezi();
}

// Rezerva za odrez v odstotkih po vzorcu polaganja.
var REZERVA = {ravno: 10, zamik: 10, kost: 15, diag: 15};
// Površina v m², stranici ploščice v cm. Računa v celih cm², da 12 m² pri 10 % da natanko 13,2 m².
function kolicina(m2, a, b, vzorec) {
  var cm2 = Math.round(m2 * 100) * (100 + REZERVA[vzorec]);
  return {rezerva: REZERVA[vzorec], m2: Math.round(cm2 / 100) / 100, kosov: Math.ceil(cm2 / (a * b))};
}

var kalk = document.querySelector(".kalk");
if (kalk) {
  var izracunaj = function () {
    var m = parseFloat(kalk.querySelector("#k-povrsina").value);
    var prazno = !(m > 0 && m <= 5000);
    kalk.querySelector("#k-izid").hidden = kalk.querySelector("#k-opomba").hidden = prazno;
    if (prazno) return;
    var f = kalk.querySelector('input[name="k-format"]:checked').value.split("x");
    var k = kolicina(m, +f[0], +f[1], kalk.querySelector('input[name="k-vzorec"]:checked').value);
    kalk.querySelector("#k-rez").textContent = k.rezerva;
    kalk.querySelector("#k-m2").textContent = vejica(k.m2);
    kalk.querySelector("#k-kos").textContent = k.kosov;
  };
  kalk.addEventListener("input", izracunaj);
  izracunaj();
}

var preveri = document.querySelector(".preveri");
if (preveri) {
  var zacetek = preveri.querySelector("#t-sporocilo").textContent;
  var nastej = function () {
    var t = zacetek, prag = preveri.querySelector("#t-prag"), cm = parseFloat(prag.value);
    preveri.querySelectorAll("input:checked").forEach(function (i) { t += " " + i.value; });
    if (cm > 0 && cm <= 100) t += " " + prag.dataset.stavek.replace("#", vejica(cm));
    preveri.querySelector("#t-sporocilo").textContent = t;
    preveri.querySelector("#t-poslji").href = WA + encodeURIComponent(t);
  };
  preveri.addEventListener("input", nastej);
  nastej();
}

// Ob prehodu med stranmi sliko na vrhu podstrani pripelje prehod, zato se njena maska ne predvaja še enkrat.
addEventListener("pagereveal", function (e) { if (e.viewTransition) document.documentElement.classList.add("vt"); });

var mirno = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Naslovi se razkrijejo po vrsticah: vsaka beseda dobi masko, vrstico (--l) pove njen odmik od vrha naslova.
if (!mirno && window.IntersectionObserver) {
  var vpogled = new IntersectionObserver(function (zapisi) {
    zapisi.forEach(function (z) {
      if (z.isIntersecting) { z.target.classList.add("vidno"); vpogled.unobserve(z.target); }
    });
  }, {rootMargin: "0px 0px -4% 0px"});
  document.querySelectorAll("h2.sc-display, .pod h1, .pod h2, .noga__beseda").forEach(function (n) {
    var sprehod = document.createTreeWalker(n, NodeFilter.SHOW_TEXT), vozlisca = [], t;
    if (!n.matches(".noga__beseda")) {
      while ((t = sprehod.nextNode())) vozlisca.push(t);
      vozlisca.forEach(function (t) {
        var d = document.createDocumentFragment();
        // Deli samo na navadnih presledkih, da nedeljivi presledek predlog še naprej drži ob besedi.
        t.data.split(" ").forEach(function (kos, i) {
          if (i) d.append(" ");
          if (!kos) return;
          var b = document.createElement("span"), s = document.createElement("span");
          b.className = "bes"; s.textContent = kos; b.append(s); d.append(b);
        });
        t.replaceWith(d);
      });
      var vrh = null, l = -1;
      n.querySelectorAll(".bes").forEach(function (b) {
        if (b.offsetTop !== vrh) { vrh = b.offsetTop; l++; }
        b.style.setProperty("--l", l);
      });
    }
    n.classList.add("pred");
    vpogled.observe(n);
  });
}

if (window.IntersectionObserver) {
  // Kazalo poglavij: označeno je poglavje, ki je čez sredino zaslona.
  var kazalo = document.querySelectorAll(".kazalo a");
  var poglavja = new IntersectionObserver(function (zapisi) {
    zapisi.forEach(function (z) {
      if (z.isIntersecting) kazalo.forEach(function (a) {
        if (a.hash === "#" + z.target.id) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      });
    });
  }, {rootMargin: "-50% 0px -50% 0px"});
  kazalo.forEach(function (a) { poglavja.observe(document.querySelector(a.hash)); });

  // Pripeta vrstica s klicem se umakne, dokler je na zaslonu uvod z gumboma, obrazec ali noga.
  var vrstica = document.querySelector(".vrstica"), ovire = new Set();
  var umik = new IntersectionObserver(function (zapisi) {
    zapisi.forEach(function (z) { ovire[z.isIntersecting ? "add" : "delete"](z.target); });
    vrstica.classList.toggle("skrita", ovire.size > 0);
  });
  document.querySelectorAll(".uvod, .pvrh .gumbi, .sestavi, .kalk, .preveri, .noga").forEach(function (n) { umik.observe(n); });
}

// Odmik kazalca od sredine zaslona (-1 do 1) premika ravnine uvoda in odsev na ploščicah. Samo z miško.
var odri = document.querySelectorAll(".uvod, .polozi");
if (odri.length && !mirno && matchMedia("(hover: hover) and (pointer: fine)").matches) {
  var caka = false;
  addEventListener("pointermove", function (e) {
    if (caka) return;
    caka = true;
    requestAnimationFrame(function () {
      caka = false;
      odri.forEach(function (o) {
        o.style.setProperty("--kx", (e.clientX / innerWidth * 2 - 1).toFixed(3));
        o.style.setProperty("--ky", (e.clientY / innerHeight * 2 - 1).toFixed(3));
      });
    });
  }, {passive: true});
}
