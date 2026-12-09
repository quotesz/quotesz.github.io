/*==============================================================
  custom.js – mano JavaScript kodas.
  11 LD. JAVASCRIPT FORMOS (kontaktų forma)
==============================================================*/

(function () {
  "use strict";

  // [LD11-2] ---------- Formos elementai ----------
  const forma = document.getElementById("contact-form");
  if (!forma) return;

  const siustiMygtukas = document.getElementById("siusti");
  const isvalytiMygtukas = document.getElementById("isvalyti");
  const rezultatai = document.getElementById("formos-rezultatai");

  // privalomi tekstiniai laukai
  const laukai = {
    vardas: document.getElementById("vardas"),
    pavarde: document.getElementById("pavarde"),
    elPastas: document.getElementById("elPastas"),
    telefonas: document.getElementById("telefonas"),
    adresas: document.getElementById("adresas"),
  };

  // vertinimo klausimai (slankikliai 1–10)
  const vertinimai = [
    document.getElementById("vertinimas1"),
    document.getElementById("vertinimas2"),
    document.getElementById("vertinimas3"),
  ];

  // laukai, kuriuos vartotojas jau lietė (klaidas rodome tik jiems)
  const paliesti = new Set();

  // [LD11-P1] ---------- Taisyklės (reguliarios išraiškos) ----------
  const tikRaides = /^\p{L}+(-\p{L}+)*$/u;              // tik raidės (leidžiamas brūkšnelis: Ona-Marija)
  // El. paštas: prieš @ tik raidės, skaičiai ir . _ - (pradžioje ir gale – raidė ar skaičius),
  // po @ – domenas su tašku, pvz. gmail.com
  const elPastoPriesEta = /^[A-Za-z0-9](?:[A-Za-z0-9._-]*[A-Za-z0-9])?$/;
  const elPastoFormatas = /^[A-Za-z0-9](?:[A-Za-z0-9._-]*[A-Za-z0-9])?@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
  const telefonoFormatas = /^\+370 6\d{2} \d{5}$/;        // +370 6xx xxxxx

  // [LD11-P1] ---------- 1. Vieno lauko patikrinimas ----------
  // Grąžina klaidos tekstą arba tuščią eilutę, jei klaidos nėra.
  function tikrintiLauka(laukas) {
    const reiksme = laukas.value.trim();

    if (laukas.type === "range") {
      const skaicius = Number(laukas.value);
      if (!Number.isInteger(skaicius) || skaicius < 1 || skaicius > 10) {
        return "Vertinimas turi būti nuo 1 iki 10.";
      }
      return "";
    }

    if (reiksme === "") {
      return "Šis laukas privalomas.";
    }

    switch (laukas.id) {
      case "vardas":
        return tikRaides.test(reiksme) ? "" : "Vardą gali sudaryti tik raidės.";
      case "pavarde":
        return tikRaides.test(reiksme) ? "" : "Pavardę gali sudaryti tik raidės.";
      case "elPastas": {
        const priesEta = reiksme.split("@")[0];
        if (!elPastoPriesEta.test(priesEta) || priesEta.includes("..")) {
          return "Prieš @ galima rašyti tik raides, skaičius ir ženklus . _ -";
        }
        return elPastoFormatas.test(reiksme) ? "" : "Neteisingas el. pašto formatas (pvz. vardenis@pastas.lt).";
      }
      case "telefonas":
        return telefonoFormatas.test(reiksme) ? "" : "Numeris turi būti formatu +370 6xx xxxxx.";
      default:
        return "";
    }
  }

  // [LD11-P2] ---------- 2. Klaidos parodymas po lauku ----------
  function rodytiKlaida(laukas, klaida) {
    const klaidosVieta = document.getElementById(laukas.id + "-klaida");
    const rodyti = paliesti.has(laukas.id) && klaida !== "";

    laukas.classList.toggle("is-invalid", rodyti);   // raudonas rėmelis
    klaidosVieta.textContent = rodyti ? klaida : ""; // tekstas po lauku
  }

  // [LD11-6] ---------- 3. Mygtuko „Siųsti" būsena ----------
  // Mygtukas aktyvus tik tada, kai visi privalomi laukai užpildyti
  // ir nė viename lauke nėra klaidos.
  function atnaujintiMygtuka() {
    const visiLaukai = Object.values(laukai).concat(vertinimai);
    let viskasGerai = true;

    visiLaukai.forEach(function (laukas) {
      const klaida = tikrintiLauka(laukas);
      rodytiKlaida(laukas, klaida);
      if (klaida !== "") viskasGerai = false;
    });

    siustiMygtukas.disabled = !viskasGerai;
    return viskasGerai;
  }

  // [LD11-P3] ---------- 4. Telefono formatavimas realiu laiku ----------
  // Paliekame tik skaitmenis, o „+370", tarpus pridedame patys.
  function formatuotiTelefona(tekstas) {
    let skaitmenys = tekstas.replace(/\D/g, "");          // tik skaitmenys

    if (skaitmenys.startsWith("370")) {
      skaitmenys = skaitmenys.slice(3);                    // nuimame šalies kodą
    } else if (skaitmenys.startsWith("8")) {
      skaitmenys = skaitmenys.slice(1);                    // 86... -> 6...
    }

    skaitmenys = skaitmenys.slice(0, 8);                   // ilgis: 8 skaitmenys po +370

    if (skaitmenys === "") return "";
    if (skaitmenys.length <= 3) return "+370 " + skaitmenys;
    return "+370 " + skaitmenys.slice(0, 3) + " " + skaitmenys.slice(3);
  }

  // [LD11-4] ---------- 5. Formos duomenų surinkimas į objektą ----------
  function surinktiDuomenis() {
    return {
      vardas: laukai.vardas.value.trim(),
      pavarde: laukai.pavarde.value.trim(),
      elPastas: laukai.elPastas.value.trim(),
      telefonas: laukai.telefonas.value.trim(),
      adresas: laukai.adresas.value.trim(),
      vertinimas1: Number(vertinimai[0].value),
      vertinimas2: Number(vertinimai[1].value),
      vertinimas3: Number(vertinimai[2].value),
    };
  }

  // [LD11-5] ---------- 6. Vidurkio skaičiavimas ----------
  function skaiciuotiVidurki(duomenys) {
    const suma = duomenys.vertinimas1 + duomenys.vertinimas2 + duomenys.vertinimas3;
    return (suma / 3).toFixed(1);
  }

  // [LD11-4] ---------- 7. Rezultatų parodymas po forma ----------
  // Naudojame textContent, kad įvestas tekstas nebūtų vykdomas kaip HTML.
  function pridetiEilute(pavadinimas, reiksme, nuoroda) {
    const eilute = document.createElement("p");
    const zyme = document.createElement("strong");
    zyme.textContent = pavadinimas + ": ";
    eilute.appendChild(zyme);

    if (nuoroda) {
      const a = document.createElement("a");
      a.href = nuoroda;
      a.textContent = reiksme;
      eilute.appendChild(a);
    } else {
      eilute.appendChild(document.createTextNode(reiksme));
    }
    rezultatai.appendChild(eilute);
  }

  function rodytiRezultatus(duomenys) {
    rezultatai.innerHTML = "";

    const antraste = document.createElement("h3");
    antraste.textContent = "Pateikti duomenys";
    rezultatai.appendChild(antraste);

    pridetiEilute("Vardas", duomenys.vardas);
    pridetiEilute("Pavardė", duomenys.pavarde);
    pridetiEilute("El. paštas", duomenys.elPastas, "mailto:" + duomenys.elPastas);
    pridetiEilute("Tel. Numeris", duomenys.telefonas);
    pridetiEilute("Adresas", duomenys.adresas);
    pridetiEilute("Dizainas", duomenys.vertinimas1);
    pridetiEilute("Informacijos radimas", duomenys.vertinimas2);
    pridetiEilute("Rekomendacija", duomenys.vertinimas3);

    // Vidurkis formatu „Vardas Pavardė: vidurkis"
    const vidurkis = document.createElement("p");
    vidurkis.className = "cv-average";
    vidurkis.textContent = duomenys.vardas + " " + duomenys.pavarde + ": " + skaiciuotiVidurki(duomenys);
    rezultatai.appendChild(vidurkis);

    rezultatai.hidden = false;
  }

  // ---------- Įvykiai ----------

  // [LD11-P1] Rašant į bet kurį lauką – tikriname iš karto (realiu laiku)
  Object.values(laukai).forEach(function (laukas) {
    laukas.addEventListener("input", function () {
      if (laukas.id === "telefonas") {
        laukas.value = formatuotiTelefona(laukas.value);
      }
      paliesti.add(laukas.id);
      atnaujintiMygtuka();
    });

    laukas.addEventListener("blur", function () {
      paliesti.add(laukas.id);
      atnaujintiMygtuka();
    });
  });

  // [LD11-2] Slankikliai: rodome pasirinktą skaičių šalia
  vertinimai.forEach(function (slankiklis) {
    slankiklis.addEventListener("input", function () {
      document.getElementById(slankiklis.id + "-reiksme").textContent = slankiklis.value;
      paliesti.add(slankiklis.id);
      atnaujintiMygtuka();
    });
  });

  // [LD11-4] Paspaudus „Siųsti"
  forma.addEventListener("submit", function (ivykis) {
    ivykis.preventDefault();                       // a) puslapis neperkraunamas

    Object.values(laukai).forEach(function (l) { paliesti.add(l.id); });
    if (!atnaujintiMygtuka()) return;              // su klaidomis nesiunčiame

    const duomenys = surinktiDuomenis();           // b) duomenys -> objektas
    console.log("Formos duomenys:", duomenys);     // c) objektas konsolėje
    rodytiRezultatus(duomenys);                    // d) ir 5) rodome puslapyje
  });

  // [LD11-P4] Paspaudus „Išvalyti" – forma grįžta į pradinę būseną be perkrovimo
  isvalytiMygtukas.addEventListener("click", function () {
    forma.reset();                                 // visi laukai tušti, slankikliai = 5
    paliesti.clear();                              // klaidų neberodome

    vertinimai.forEach(function (slankiklis) {
      document.getElementById(slankiklis.id + "-reiksme").textContent = slankiklis.value;
    });

    rezultatai.innerHTML = "";                     // nuimame duomenis ir vidurkį
    rezultatai.hidden = true;

    atnaujintiMygtuka();                           // nuima klaidas, mygtukas vėl neaktyvus
  });

  // Pradžioje mygtukas neaktyvus
  atnaujintiMygtuka();
})();
