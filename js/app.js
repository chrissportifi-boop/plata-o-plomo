(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const waLink = (msg) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Platos ---------- */
  const platos = new Map();
  CARTA.forEach((cat) => cat.platos.forEach(([id, nombre, precio, ingredientes, estrella]) => {
    platos.set(id, { id, nombre, precio, ingredientes, estrella: !!estrella, cat, foto: CONFIG.fotos.platos[id] || "" });
  }));

  const media = (p) => p.foto
    ? `<img src="fotos/${p.foto}" alt="${p.nombre}" loading="lazy" decoding="async">`
    : `<span class="ph" aria-hidden="true"><b>${p.nombre.replace(/^(La|El|Jugo de) /, "")}</b></span>`;

  // Línea de ingredientes de la lista, sin repetir el nombre del plato.
  const resumen = (p) => {
    if (p.ingredientes.length < 2) return "";
    const t = p.ingredientes.filter((i) => i !== p.nombre).join(", ").toLowerCase();
    return `<small>${t[0].toUpperCase()}${t.slice(1)}</small>`;
  };

  /* ---------- Enlaces de WhatsApp ---------- */
  $$("[data-wa]").forEach((a) => { a.href = waLink(CONFIG.mensajeConsulta); });

  /* ---------- Abierto / cerrado (hora de España) ---------- */
  const DIA = 1440;
  const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  const fmtMadrid = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23"
  });
  const fecha = (d) => new Date(d * 864e5);           // d = número de día
  const hora = (m) => `${Math.floor((m % DIA) / 60)}:${String(m % 60).padStart(2, "0")}`;

  // Turno que EMPIEZA el día d. El de viernes y sábado termina de madrugada.
  const turno = (d) => {
    const h = CONFIG.horario[fecha(d).getUTCDay()];
    if (!h || CONFIG.festivos[fecha(d).toISOString().slice(0, 10)]) return null;
    return { d, ini: d * DIA + h.abre, fin: d * DIA + h.cierra };
  };

  function estado(date = new Date()) {
    const p = Object.fromEntries(fmtMadrid.formatToParts(date).map((x) => [x.type, +x.value]));
    const hoy = Date.UTC(p.year, p.month - 1, p.day) / 864e5;
    const ahora = hoy * DIA + p.hour * 60 + p.minute;
    const base = { hoy: fecha(hoy).getUTCDay(), minutos: p.hour * 60 + p.minute };

    for (const d of [hoy, hoy - 1]) {
      const t = turno(d);
      if (t && ahora >= t.ini && ahora < t.fin) {
        const m = ahora - d * DIA;
        const { cierra, vuelve } = CONFIG.cocina;
        const cocina = m < cierra ? `Cocina abierta hasta las ${hora(cierra)}`
          : m < vuelve ? `La cocina vuelve a las ${hora(vuelve)}` : "";
        return { ...base, abierto: true, texto: `Abierto ahora · hasta las ${hora(t.fin)}`, cocina };
      }
    }
    const festivo = CONFIG.festivos[fecha(hoy).toISOString().slice(0, 10)];
    for (let k = 0; k < 14; k++) {
      const t = turno(hoy + k);
      if (t && t.ini > ahora) {
        const cuando = k === 0 ? "hoy" : k === 1 ? "mañana" : `el ${DIAS[fecha(t.d).getUTCDay()]}`;
        return {
          ...base, abierto: false,
          texto: `Cerrado ahora · abre ${cuando} a las ${hora(t.ini)}`,
          cocina: festivo ? `Hoy cerramos por ${festivo}` : ""
        };
      }
    }
    return { ...base, abierto: false, texto: "Cerrado ahora", cocina: "" };
  }

  function pintarEstado() {
    const e = estado();
    $$("[data-estado]").forEach((el) => {
      el.classList.toggle("on", e.abierto);
      $("span", el).textContent = e.texto;
    });
    $("#cocina").textContent = e.cocina;
    $$("#horas tr").forEach((tr) => tr.classList.toggle("hoy", tr.dataset.d.split(",").includes(String(e.hoy))));
  }
  pintarEstado();
  setInterval(pintarEstado, 30000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) pintarEstado(); });

  /* ---------- Fachada ---------- */
  if (CONFIG.fotos.fachada) {
    const img = new Image();
    img.alt = "Fachada de Plata o Plomo en la calle Casañé";
    img.fetchPriority = "high";
    img.src = `fotos/${CONFIG.fotos.fachada}`;
    $("#fachada").append(img);
    $("#fachada").classList.add("con-foto");
  }

  /* ---------- Carrusel ---------- */
  const rail = $("#rail");
  rail.innerHTML = [...platos.values()].filter((p) => p.estrella).map((p) => `
    <li><button class="card" type="button" data-plato="${p.id}">
      <span class="media">${media(p)}</span>
      <span class="card-t"><small>${p.cat.nombre}</small><strong>${p.nombre}</strong></span>
      <span class="precio">${p.precio}&nbsp;€</span>
    </button></li>`).join("");

  const [prev, next] = $$("[data-mover]");
  const flechas = () => {
    prev.disabled = rail.scrollLeft < 8;
    next.disabled = rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 8;
  };
  [prev, next].forEach((b) => b.addEventListener("click", () => {
    const paso = $("li", rail).offsetWidth + 14;
    rail.scrollBy({ left: paso * +b.dataset.mover, behavior: reduce.matches ? "auto" : "smooth" });
  }));
  rail.addEventListener("scroll", flechas, { passive: true });
  addEventListener("resize", flechas);
  flechas();

  /* ---------- Carta con pestañas ---------- */
  const tabs = $("#tabs"), panel = $("#panel");
  tabs.innerHTML = CARTA.map((c) =>
    `<button type="button" role="tab" id="tab-${c.id}" aria-controls="panel" data-cat="${c.id}">${c.nombre}</button>`).join("");

  function verCategoria(id, mover) {
    const cat = CARTA.find((c) => c.id === id);
    $$("[role=tab]", tabs).forEach((t) => {
      const on = t.dataset.cat === id;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      if (on && mover) {
        tabs.scrollTo({ left: t.offsetLeft - (tabs.clientWidth - t.offsetWidth) / 2, behavior: reduce.matches ? "auto" : "smooth" });
      }
    });
    panel.setAttribute("aria-labelledby", `tab-${id}`);
    panel.innerHTML = `${cat.nota ? `<p class="nota">${cat.nota}</p>` : ""}<ul class="lista">${
      cat.platos.map(([pid]) => platos.get(pid)).map((p) => `
      <li><button class="plato" type="button" data-plato="${p.id}">
        ${p.foto ? `<span class="mini">${media(p)}</span>` : ""}
        <span class="plato-t"><strong>${p.nombre}</strong>${resumen(p)}</span>
        <span class="precio">${p.precio}&nbsp;€</span>
      </button></li>`).join("")}</ul>`;
  }
  tabs.addEventListener("click", (ev) => {
    const t = ev.target.closest("[role=tab]");
    if (!t) return;
    verCategoria(t.dataset.cat, true);
    // Si la barra está fijada arriba, vuelve al principio de la lista.
    const top = $("#carta-lista").getBoundingClientRect().top;
    if (top < 0) scrollTo({ top: scrollY + top - 56, behavior: "auto" });
  });
  tabs.addEventListener("keydown", (ev) => {
    const all = $$("[role=tab]", tabs), i = all.indexOf(document.activeElement);
    const j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: all.length - 1 }[ev.key];
    if (i < 0 || j === undefined) return;
    ev.preventDefault();
    const t = all[(j + all.length) % all.length];
    verCategoria(t.dataset.cat, true);
    t.focus();
  });
  // Por la mañana se abre en desayunos; el resto del día, en hamburguesas.
  verCategoria(estado().minutos < 720 && estado().minutos > 300 ? "desayunos" : "hamburguesas");

  /* ---------- Ficha y visor ---------- */
  const ficha = $("#ficha"), visor = $("#visor");
  const abrir = (dlg) => { dlg.showModal(); document.documentElement.classList.add("fijo"); };
  [ficha, visor].forEach((dlg) => {
    dlg.addEventListener("click", (ev) => {
      if (ev.target === dlg || ev.target.closest("[data-cerrar]")) dlg.close();
    });
    dlg.addEventListener("close", () => document.documentElement.classList.remove("fijo"));
  });

  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-plato]");
    if (!b) return;
    const p = platos.get(b.dataset.plato);
    $("#f-media").innerHTML = media(p);
    $("#f-cat").textContent = p.cat.nombre;
    $("#f-nombre").textContent = p.nombre;
    $("#f-precio").textContent = `${p.precio} €`;
    $("#f-extra").textContent = p.cat.extra || "";
    $("#f-ing").innerHTML = p.ingredientes.map((i) => `<li>${i}</li>`).join("");
    $("#f-ing-t").hidden = !p.ingredientes.length;
    $("#f-wa").href = waLink(`Hola, quiero pedir: ${p.nombre} (${p.cat.nombre}, ${p.precio} €)`);
    abrir(ficha);
    $(".hoja", ficha).scrollTop = 0;
  });

  /* ---------- Galería ---------- */
  const { galeria } = CONFIG.fotos;
  if (galeria.length) {
    $("#galeria").innerHTML = galeria.map((f, i) =>
      `<button type="button" data-foto="${i}" aria-label="Ampliar: ${f.alt}"><img src="fotos/${f.src}" alt="${f.alt}" loading="lazy" decoding="async"></button>`).join("");
    $("#galeria").addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-foto]");
      if (!b) return;
      const f = galeria[b.dataset.foto];
      $("#v-img").src = `fotos/${f.src}`;
      $("#v-img").alt = f.alt;
      abrir(visor);
    });
  }

  /* ---------- Apariciones y mapa diferido ---------- */
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -6% 0px" });
    $$(".rv").forEach((el) => io.observe(el));

    const mapa = $("#mapa");
    const im = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { mapa.src = mapa.dataset.src; im.disconnect(); }
    }, { rootMargin: "300px" });
    im.observe(mapa);
  } else {
    $("#mapa").src = $("#mapa").dataset.src;
  }

  window.PP = { estado }; // permite comprobar el horario: PP.estado(new Date("2027-01-01T12:00:00+01:00"))
})();
