(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const waLink = (msg) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const suave = () => (reduce.matches ? "auto" : "smooth");
  const mayus = (t) => t[0].toUpperCase() + t.slice(1);

  /* ---------- Platos ---------- */
  const platos = new Map();
  CARTA.forEach((cat) => cat.platos.forEach(([id, nombre, precio, ingredientes, estrella = false, opciones = []]) => {
    platos.set(id, { id, nombre, precio, ingredientes, estrella, opciones, cat, foto: CONFIG.fotos.platos[id] || "" });
  }));

  const media = (p) => p.foto
    ? `<img src="fotos/${p.foto}" alt="${p.nombre}" loading="lazy" decoding="async">`
    : "";

  // Línea de ingredientes de la lista, sin repetir el nombre del plato.
  const resumen = (p) => {
    const t = p.ingredientes.filter((i) => i !== p.nombre).join(", ").toLowerCase();
    return p.ingredientes.length > 1 && t ? `<small>${mayus(t)}</small>` : "";
  };

  $$("[data-wa]").forEach((a) => { a.href = waLink(CONFIG.mensajeConsulta); });

  /* ---------- Abierto / cerrado (hora de España) ---------- */
  const DIA = 1440;
  const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  const fmtMadrid = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23"
  });
  const fecha = (d) => new Date(d * 864e5); // d = número de día
  const festivo = (d) => CONFIG.festivos[fecha(d).toISOString().slice(0, 10)];
  const hora = (m) => `${Math.floor((m % DIA) / 60)}:${String(m % 60).padStart(2, "0")}`;

  // Turno que EMPIEZA el día d. El de viernes y sábado termina de madrugada.
  const turno = (d) => {
    const h = CONFIG.horario[fecha(d).getUTCDay()];
    return h && !festivo(d) ? { d, ini: d * DIA + h.abre, fin: d * DIA + h.cierra } : null;
  };

  function estado(date = new Date()) {
    const p = Object.fromEntries(fmtMadrid.formatToParts(date).map((x) => [x.type, +x.value]));
    const hoy = Date.UTC(p.year, p.month - 1, p.day) / 864e5;
    const minutos = p.hour * 60 + p.minute;
    const ahora = hoy * DIA + minutos;

    for (const d of [hoy, hoy - 1]) {
      const t = turno(d);
      if (t && ahora >= t.ini && ahora < t.fin) {
        const m = ahora - d * DIA;
        const { cierra, vuelve } = CONFIG.cocina;
        const cocina = m < cierra ? `Cocina abierta hasta las ${hora(cierra)}`
          : m < vuelve ? `La cocina vuelve a las ${hora(vuelve)}` : "";
        // De madrugada, el día que cuenta es el del turno que sigue abierto.
        return { hoy, minutos, dia: fecha(d).getUTCDay(), abierto: true, texto: `Abierto ahora · hasta las ${hora(t.fin)}`, cocina };
      }
    }
    const cerrado = { hoy, minutos, dia: festivo(hoy) ? null : fecha(hoy).getUTCDay(), abierto: false, texto: "Cerrado ahora", cocina: festivo(hoy) ? `Hoy cerramos por ${festivo(hoy)}` : "" };
    for (let k = 0; k < 14; k++) {
      const t = turno(hoy + k);
      if (t && t.ini > ahora) {
        const cuando = k === 0 ? "hoy" : k === 1 ? "mañana" : `el ${DIAS[fecha(t.d).getUTCDay()]}`;
        return { ...cerrado, texto: `Cerrado ahora · abre ${cuando} a las ${hora(t.ini)}` };
      }
    }
    return cerrado;
  }

  // La tabla sale de CONFIG.horario: los días seguidos con las mismas horas van juntos.
  const grupos = [];
  [1, 2, 3, 4, 5, 6, 0].forEach((d) => {
    const h = CONFIG.horario[d];
    const horas = h ? `${hora(h.abre)} – ${hora(h.cierra)}` : "Cerrado";
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && ultimo.horas === horas) ultimo.dias.push(d);
    else grupos.push({ dias: [d], horas });
  });
  $("#horas tbody").innerHTML = grupos.map(({ dias, horas }) => {
    const a = DIAS[dias[0]], b = DIAS[dias[dias.length - 1]];
    const nombre = dias.length === 1 ? a : dias.length === 2 ? `${a} y ${b}` : `${a} a ${b}`;
    return `<tr data-d="${dias}"><th scope="row">${mayus(nombre)}</th><td>${horas}</td></tr>`;
  }).join("");

  const poner = (el, t) => { if (el.textContent !== t) el.textContent = t; }; // no repite avisos al lector de pantalla
  // Barra del turno de hoy: horas abiertas, pausa de cocina y la hora actual.
  function pintarDia(e) {
    const h = e.dia === null ? null : CONFIG.horario[e.dia];
    const caja = $("#dia");
    caja.hidden = !h;
    if (!h) return;
    const pct = (m) => `${((m - h.abre) / (h.cierra - h.abre) * 100).toFixed(2)}%`;
    const { cierra, vuelve } = CONFIG.cocina;
    let m = e.minutos;
    if (e.abierto && m < h.abre) m += DIA;
    caja.innerHTML = `<div class="dia-b"><i style="left:${pct(cierra)};right:calc(100% - ${pct(vuelve)})"></i>${
      e.abierto ? `<b style="left:${pct(m)}"></b>` : ""}</div><p><span>${hora(h.abre)}</span><span style="left:${pct((cierra + vuelve) / 2)}">Cocina cerrada</span><span>${hora(h.cierra)}</span></p>`;
  }
  function pintarEstado() {
    const e = estado();
    $$("[data-estado]").forEach((el) => {
      el.classList.toggle("on", e.abierto);
      poner($("span", el), e.texto);
    });
    poner($("#cocina"), e.cocina);
    $$("#horas tr").forEach((tr) => tr.classList.toggle("hoy", tr.dataset.d.split(",").includes(String(e.dia))));
    pintarDia(e);
    // Avisa de los festivos de los próximos 60 días y los retira cuando pasan.
    poner($("#festivos"), Object.entries(CONFIG.festivos)
      .filter(([f]) => { const n = Date.parse(f) / 864e5 - e.hoy; return n >= 0 && n <= 60; })
      .map(([f, motivo]) => `${new Date(f).toLocaleDateString("es-ES", { dateStyle: "long", timeZone: "UTC" })}: cerrado por ${motivo}.`).join(" "));
  }
  pintarEstado();
  setInterval(pintarEstado, 30000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) pintarEstado(); });

  /* ---------- Portada ---------- */
  if (CONFIG.fotos.fachada) {
    const img = new Image();
    img.alt = "Fachada de Plata o Plomo en la calle Casañé";
    img.fetchPriority = "high";
    img.src = `fotos/${CONFIG.fotos.fachada}`;
    $("#fachada").replaceChildren(img);
    $("#inicio").classList.add("con-foto");
  }

  /* ---------- Rótulo vivo ----------
     Cada pocos segundos falla una letra. Uno de cada cuatro turnos es un duelo:
     se queda solo PLATA, luego solo PLOMO, y vuelven las dos. */
  // Centro y medio tamaño de cada letra, en % de la imagen: [x, y, ancho, alto].
  // Falta la T de PLATA a propósito: su recorte pisa la A de al lado.
  const LETRAS = {
    ancho: [[49.4, 23, 7, 14.5], [58.9, 23.2, 5.6, 13], [68.2, 24, 6, 13], [86.4, 24.8, 5.8, 13],
      [49.7, 48.4, 3.2, 7], [56.9, 46.8, 4, 9.5], [62.9, 47, 4, 9.5], [70, 47, 4.3, 9.5], [78.6, 47.2, 5.6, 9.5], [87, 47.2, 4.4, 9.5]],
    movil: [[14, 19, 12.5, 12], [31, 19.5, 9.5, 11], [49, 19, 11, 11], [84.6, 19, 11, 11],
      [14.4, 40.2, 5.5, 5.6], [27.2, 38.8, 7.4, 8], [38.6, 38.8, 7.4, 8], [51.8, 38.8, 8, 8], [68.6, 38.8, 10.5, 8], [85.4, 38.8, 8, 8]]
  };
  const pantallaAncha = matchMedia("(min-width: 900px)");
  const [plata, plomo, fallo] = [".plata", ".plomo", ".fallo"].map((s) => $(`#fachada ${s}`));
  let ultima = -1;

  function fallaLetra(i) {
    if (i === undefined) do i = Math.floor(Math.random() * LETRAS.ancho.length); while (i === ultima);
    ultima = i;
    const [x, y, w, h] = LETRAS[pantallaAncha.matches ? "ancho" : "movil"][i];
    Object.entries({ x, y, w, h }).forEach(([k, v]) => fallo.style.setProperty(`--${k}`, `${v}%`));
    // Dos caídas en 1,7 s: se nota, pero no llega a destellar.
    return [fallo.animate(
      { opacity: [0, .85, .15, .1, .95, .9, .3, 0], offset: [0, .06, .16, .36, .44, .8, .9, 1] },
      { duration: 1700 })];
  }

  function duelo() {
    const opciones = { duration: 6800, easing: "linear" };
    return [
      plomo.animate({ opacity: [1, .1, .04, .04, .7, .45, 1, 1], offset: [0, .05, .09, .36, .40, .43, .47, 1] }, opciones),
      plata.animate({ opacity: [1, 1, .1, .04, .04, .7, .45, 1, 1], offset: [0, .46, .51, .55, .82, .86, .89, .93, 1] }, opciones)
    ];
  }

  if (fallo && fallo.animate && "IntersectionObserver" in window) {
    let visible = true, turnos = 0, reloj;
    const siguiente = (ms) => { clearTimeout(reloj); reloj = setTimeout(vive, ms); };
    const vive = () => {
      if (!visible || document.hidden || reduce.matches) return; // se reanuda al volver
      const [a] = ++turnos % 4 === 2 ? duelo() : fallaLetra(turnos === 1 ? 9 : undefined);
      a.onfinish = () => siguiente(2200 + Math.random() * 2600);
    };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) siguiente(3200); else clearTimeout(reloj); }, { threshold: .15 }).observe($("#fachada"));
    document.addEventListener("visibilitychange", () => { if (!document.hidden && visible) siguiente(2000); });
    reduce.addEventListener("change", () => siguiente(1000));
  }

  /* ---------- Carrusel ---------- */
  const rail = $("#rail");
  rail.innerHTML = [...platos.values()].filter((p) => p.estrella).map((p) => `
    <li><button class="card${p.foto ? " con-foto" : ""}" type="button" data-plato="${p.id}">
      <span class="media">${media(p)}</span>
      <small>${p.cat.nombre}</small>
      <strong>${p.nombre}</strong>
      <span class="card-i">${p.ingredientes.slice(0, 5).join(" · ")}</span>
      <span class="card-p"><span class="precio">${p.precio}&nbsp;€</span><svg><use href="#i-fl"/></svg></span>
    </button></li>`).join("");

  const flechas = $$("[data-mover]");
  const pintarFlechas = () => {
    flechas[0].disabled = rail.scrollLeft < 8;
    flechas[1].disabled = rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 8;
  };
  flechas.forEach((b) => b.addEventListener("click", () => {
    rail.scrollBy({ left: ($("li", rail).offsetWidth + 16) * +b.dataset.mover, behavior: suave() });
  }));
  rail.addEventListener("scroll", pintarFlechas, { passive: true });
  addEventListener("resize", pintarFlechas);
  pintarFlechas();

  /* ---------- Carta con pestañas ---------- */
  const tabs = $("#tabs"), panel = $("#panel");
  tabs.innerHTML = CARTA.map((c) =>
    `<button type="button" role="tab" id="tab-${c.id}" aria-controls="panel" data-cat="${c.id}">${c.nombre}<sup aria-hidden="true">${c.platos.length}</sup></button>`).join("");

  function verCategoria(id, mover) {
    const cat = CARTA.find((c) => c.id === id);
    $$("[role=tab]", tabs).forEach((t) => {
      const on = t.dataset.cat === id;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      if (on && mover) tabs.scrollTo({ left: t.offsetLeft - (tabs.clientWidth - t.offsetWidth) / 2, behavior: suave() });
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
    if (top < 56) scrollTo({ top: scrollY + top - 56, behavior: "instant" });
  });
  tabs.addEventListener("keydown", (ev) => {
    const all = $$("[role=tab]", tabs), i = all.indexOf(document.activeElement);
    const j = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: all.length - 1 }[ev.key];
    if (i < 0 || j === undefined) return;
    ev.preventDefault();
    const t = all[(j + all.length) % all.length];
    verCategoria(t.dataset.cat, true);
    t.focus();
  });
  // Por la mañana se abre en desayunos; el resto del día, en hamburguesas.
  const { minutos } = estado();
  verCategoria(minutos >= 300 && minutos < 720 ? "desayunos" : "hamburguesas");

  /* ---------- Ficha y visor ---------- */
  const ficha = $("#ficha"), visor = $("#visor"), raiz = document.documentElement;
  const abrir = (dlg) => {
    raiz.style.setProperty("--barra-scroll", `${innerWidth - raiz.clientWidth}px`); // evita el salto al ocultarla
    raiz.classList.add("fijo");
    dlg.showModal();
  };
  [ficha, visor].forEach((dlg) => {
    dlg.addEventListener("click", (ev) => {
      if (ev.target === dlg || ev.target.closest("[data-cerrar]")) dlg.close();
    });
    dlg.addEventListener("close", () => raiz.classList.remove("fijo"));
  });

  let actual;
  const pintarPedido = () => {
    const op = $("#f-op input:checked");
    $("#f-wa").href = waLink(`Hola, quiero pedir: ${actual.nombre}${op ? ` – ${op.value}` : ""} (${actual.cat.nombre}, ${actual.precio} €)`);
  };
  $("#f-op").addEventListener("change", pintarPedido);

  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-plato]");
    if (!b) return;
    const p = actual = platos.get(b.dataset.plato);
    $("#f-media").innerHTML = media(p);
    $("#f-cab").classList.toggle("con-foto", !!p.foto);
    $("#f-cat").textContent = p.cat.nombre;
    $("#f-nombre").textContent = p.nombre;
    $("#f-precio").textContent = `${p.precio} €`;
    $("#f-extra").textContent = p.cat.extra || "";
    $("#f-ing").innerHTML = p.ingredientes.map((i) => `<li>${i}</li>`).join("");
    $("#f-ing-t").hidden = !p.ingredientes.length;
    $("#f-op").hidden = !p.opciones.length;
    $("#f-op div").innerHTML = p.opciones.map((o, i) =>
      `<label><input type="radio" name="opcion" value="${o}"${i ? "" : " checked"}><span>${mayus(o)}</span></label>`).join("");
    pintarPedido();
    abrir(ficha);
    $(".hoja", ficha).scrollTop = 0;
  });

  /* ---------- Galería ---------- */
  const { galeria } = CONFIG.fotos;
  if (galeria.length) {
    $("#galeria").innerHTML = galeria.map((f, i) =>
      `<button type="button" data-foto="${i}" aria-label="Ampliar: ${f.alt}"><img src="fotos/${f.src}" alt="" loading="lazy" decoding="async"></button>`).join("");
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
  const mapa = $("#mapa");
  const cargarMapa = () => { mapa.src = mapa.dataset.src; };
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -6% 0px" });
    $$(".rv").forEach((el) => io.observe(el));
    const im = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { cargarMapa(); im.disconnect(); }
    }, { rootMargin: "300px" });
    im.observe(mapa);
  } else {
    cargarMapa();
  }

  window.PP = { estado, fallaLetra, duelo }; // para comprobar el horario: PP.estado(new Date("2027-01-01T12:00:00+01:00"))
})();
