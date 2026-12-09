/*==============================================================
  pazanga.js
  12 LD. JAVASCRIPT FUNKCIJŲ TAIKYMAS
  Įgūdžių pažangos modulis: Kanban lenta, XP, lygiai, rangai,
  progreso juosta, statistika, ikonėlė, pasiekimai, Local Storage.
==============================================================*/

(function () {
  "use strict";

  if (!document.getElementById("pazanga")) return;

  // [LD12-2] ---------- Duomenys ----------

  // Trys galimos būsenos
  const BUSENOS = ["Planuojama", "Mokomasi", "Atlikta"];

  // Pradinė būsena: masyvas iš objektų (6–8 įgūdžiai, XP nuo 20 iki 80, suma 350)
  const PRADINIAI_IGUDZIAI = [
    { pavadinimas: "HTML5",               busena: "Atlikta",    xp: 40 },
    { pavadinimas: "CSS3",                busena: "Atlikta",    xp: 50 },
    { pavadinimas: "Bootstrap 5",         busena: "Atlikta",    xp: 30 },
    { pavadinimas: "JavaScript",          busena: "Mokomasi",   xp: 80 },
    { pavadinimas: "Git ir GitHub",       busena: "Mokomasi",   xp: 40 },
    { pavadinimas: "MATLAB",              busena: "Mokomasi",   xp: 60 },
    { pavadinimas: "Responsive dizainas", busena: "Planuojama", xp: 50 },
  ];

  // [LD12-P2] Pasiekimai (papildoma užduotis)
  const PASIEKIMAI = [
    { pavadinimas: "Įgūdžių atradėjas", aprasymas: "Atlikite bent 1 įgūdį",  ikona: "bi-compass" },
    { pavadinimas: "Įgūdžių meistras",  aprasymas: "Atlikite bent 4 įgūdžius", ikona: "bi-award" },
    { pavadinimas: "Įgūdžių ekspertas", aprasymas: "Pasiekite 4 lygį",        ikona: "bi-trophy" },
  ];

  const SAUGYKLOS_RAKTAS = "cv-igudziai";

  // Darbinis masyvas (pradinių duomenų kopija arba duomenys iš Local Storage)
  let igudziai = ikeltiIgudzius();


  // ==========================================================
  // [LD12-2] 1 funkcija. Įgūdžių kortelių atvaizdavimas (Kanban lenta)
  // ==========================================================
  function rodytiKorteles() {
    // išvalome visus tris stulpelius
    BUSENOS.forEach(function (busena) {
      document.getElementById("stulpelis-" + busena.toLowerCase()).innerHTML = "";
    });

    igudziai.forEach(function (igudis, indeksas) {
      // kortelė sukuriama su JavaScript (ne HTML faile)
      const kortele = document.createElement("div");
      kortele.className = "cv-skill-card cv-skill-" + igudis.busena.toLowerCase();

      const pavadinimas = document.createElement("h4");
      pavadinimas.textContent = igudis.pavadinimas;

      const xp = document.createElement("span");
      xp.className = "cv-skill-xp";
      xp.textContent = igudis.xp + " XP";

      // būsenos pasirinkimas
      const pasirinkimas = document.createElement("select");
      pasirinkimas.className = "form-select form-select-sm";
      pasirinkimas.setAttribute("aria-label", "Įgūdžio „" + igudis.pavadinimas + "“ būsena");

      BUSENOS.forEach(function (busena) {
        const variantas = document.createElement("option");
        variantas.value = busena;
        variantas.textContent = busena;
        variantas.selected = busena === igudis.busena;
        pasirinkimas.appendChild(variantas);
      });

      // pakeitus būseną – kortelė perkeliama į kitą stulpelį be perkrovimo
      pasirinkimas.addEventListener("change", function () {
        pakeistiBusena(indeksas, pasirinkimas.value);
      });

      kortele.appendChild(pavadinimas);
      kortele.appendChild(xp);
      kortele.appendChild(pasirinkimas);

      document.getElementById("stulpelis-" + igudis.busena.toLowerCase()).appendChild(kortele);
    });
  }

  // ==========================================================
  // [LD12-3] 2 funkcija. Būsenos keitimas
  // ==========================================================
  function pakeistiBusena(indeksas, naujaBusena) {
    igudziai[indeksas].busena = naujaBusena;
    issaugotiIgudzius();   // papildoma: Local Storage
    atnaujintiModuli();    // viską perskaičiuojame iš naujo
  }

  // ==========================================================
  // [LD12-3] 3 funkcija. Bendras XP (skaičiuojami tik „Atlikta" įgūdžiai)
  // ==========================================================
  function skaiciuotiXP() {
    let suma = 0;
    igudziai.forEach(function (igudis) {
      if (igudis.busena === "Atlikta") {
        suma += igudis.xp;
      }
    });
    return suma;
  }

  // ==========================================================
  // [LD12-4] 4 funkcija. Lygis ir rangas pagal XP (lentelė iš užduoties)
  //   1: 0–49  Pradedantysis   2: 50–149 Praktikantas
  //   3: 150–299 Specialistas  4: ≥300   Profesionalas
  // ==========================================================
  function nustatytiLygi(xp) {
    if (xp >= 300) {
      return { lygis: 4, rangas: "Profesionalas", nuo: 300, iki: null };
    } else if (xp >= 150) {
      return { lygis: 3, rangas: "Specialistas", nuo: 150, iki: 300 };
    } else if (xp >= 50) {
      return { lygis: 2, rangas: "Praktikantas", nuo: 50, iki: 150 };
    } else {
      return { lygis: 1, rangas: "Pradedantysis", nuo: 0, iki: 50 };
    }
  }

  // ==========================================================
  // [LD12-5] 5 funkcija. Progreso informacija ir progreso juosta
  // ==========================================================
  function atnaujintiProgresa(xp, info) {
    document.getElementById("xp-viso").textContent = xp;
    document.getElementById("vartotojo-lygis").textContent = info.lygis;
    document.getElementById("vartotojo-rangas").textContent = info.rangas;

    let procentas;
    let tekstas;

    if (info.iki === null) {
      // 4 lygis – juosta pilna
      procentas = 100;
      tekstas = "Pasiektas aukščiausias lygis!";
    } else {
      // progresas nuo šio lygio pradžios iki kito lygio ribos
      procentas = Math.round(((xp - info.nuo) / (info.iki - info.nuo)) * 100);
      tekstas = xp + " / " + info.iki + " XP iki " + (info.lygis + 1) + " lygio (" + procentas + "%)";
    }

    document.getElementById("progreso-uzpildas").style.width = procentas + "%";
    document.getElementById("progreso-juosta").setAttribute("aria-valuenow", procentas);
    document.getElementById("progreso-tekstas").textContent = tekstas;
  }

  // ==========================================================
  // [LD12-6] 6 funkcija. Statistika
  // ==========================================================
  function atnaujintiStatistika() {
    const viso = igudziai.length;
    const atlikta = igudziai.filter(function (i) { return i.busena === "Atlikta"; }).length;
    const procentas = Math.round((atlikta / viso) * 100);

    document.getElementById("stat-viso").textContent = viso;
    document.getElementById("stat-atlikta").textContent = atlikta;
    document.getElementById("stat-procentas").textContent = procentas + "%";

    return atlikta;
  }

  // ==========================================================
  // [LD12-7] 7 funkcija. Vartotojo ikonėlė pagal lygį (if / else)
  // ==========================================================
  function atnaujintiIkonele(lygis) {
    const ikonele = document.getElementById("vartotojo-ikonele");
    let failas;
    let aprasymas;

    if (lygis === 4) {
      failas = "lygis4.svg";
      aprasymas = "Profesionalas: personažas su švarku, akiniais nuo saulės ir barzda";
    } else if (lygis === 3) {
      failas = "lygis3.svg";
      aprasymas = "Specialistas: šypsantis personažas su apvaliais akiniais ir megztiniu";
    } else if (lygis === 2) {
      failas = "lygis2.svg";
      aprasymas = "Praktikantas: besišypsantis personažas su akiniais ir marškinėliais";
    } else {
      failas = "lygis1.svg";
      aprasymas = "Pradedantysis: nustebęs personažas su džemperiu";
    }

    ikonele.src = "assets/img/avatarai/" + failas;
    ikonele.alt = aprasymas;
  }

  // ==========================================================
  // [LD12-P2] 8 funkcija (papildoma). Pasiekimai
  // ==========================================================
  function atnaujintiPasiekimus(atlikta, lygis) {
    const salygos = [
      atlikta >= 1,   // Įgūdžių atradėjas
      atlikta >= 4,   // Įgūdžių meistras
      lygis === 4,    // Įgūdžių ekspertas
    ];

    const vieta = document.getElementById("pasiekimai");
    vieta.innerHTML = "";

    PASIEKIMAI.forEach(function (pasiekimas, i) {
      const atrakinta = salygos[i];

      const stulpelis = document.createElement("div");
      stulpelis.className = "col-md-4";

      const kortele = document.createElement("div");
      kortele.className = "cv-achievement " + (atrakinta ? "is-unlocked" : "is-locked");

      const ikona = document.createElement("i");
      ikona.className = "bi " + (atrakinta ? pasiekimas.ikona : "bi-lock-fill");

      const pavadinimas = document.createElement("h4");
      pavadinimas.textContent = pasiekimas.pavadinimas;

      const aprasymas = document.createElement("p");
      aprasymas.textContent = pasiekimas.aprasymas;

      const busena = document.createElement("span");
      busena.className = "cv-achievement-state";
      busena.textContent = atrakinta ? "Atrakinta" : "Neatrakinta";

      kortele.append(ikona, pavadinimas, aprasymas, busena);
      stulpelis.appendChild(kortele);
      vieta.appendChild(stulpelis);
    });
  }

  // ==========================================================
  // [LD12-P1] 9–10 funkcijos (papildoma). Local Storage
  // ==========================================================
  function issaugotiIgudzius() {
    localStorage.setItem(SAUGYKLOS_RAKTAS, JSON.stringify(igudziai));
  }

  function ikeltiIgudzius() {
    // pradinių duomenų kopija (kad pradinis masyvas nesikeistų)
    const kopija = PRADINIAI_IGUDZIAI.map(function (i) {
      return { pavadinimas: i.pavadinimas, busena: i.busena, xp: i.xp };
    });

    const irasas = localStorage.getItem(SAUGYKLOS_RAKTAS);
    if (irasas === null) {
      return kopija;              // saugykloje nieko nėra -> pradinė būsena
    }

    try {
      const issaugoti = JSON.parse(irasas);
      // atkuriame tik būsenas, o pavadinimai ir XP lieka iš kodo
      kopija.forEach(function (igudis) {
        const rastas = issaugoti.find(function (s) { return s.pavadinimas === igudis.pavadinimas; });
        if (rastas && BUSENOS.includes(rastas.busena)) {
          igudis.busena = rastas.busena;
        }
      });
    } catch (klaida) {
      // sugadinti duomenys -> naudojame pradinę būseną
    }
    return kopija;
  }

  // ==========================================================
  // [LD12-8] Pagrindinė funkcija: atnaujina visą modulį
  // ==========================================================
  function atnaujintiModuli() {
    const xp = skaiciuotiXP();
    const info = nustatytiLygi(xp);

    rodytiKorteles();
    atnaujintiProgresa(xp, info);
    const atlikta = atnaujintiStatistika();
    atnaujintiIkonele(info.lygis);
    atnaujintiPasiekimus(atlikta, info.lygis);
  }

  atnaujintiModuli();
})();
