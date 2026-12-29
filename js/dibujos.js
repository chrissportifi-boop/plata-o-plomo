/* DIBUJOS: ilustraciones propias en SVG para los platos sin foto.
   dibujo(id, categoria) devuelve el SVG. Las hamburguesas se montan por capas
   con los ingredientes reales de cada una. */
const dibujo = (() => {
  const K = "#17100f", R = "#e0201b", W = "#fbf6ee", Y = "#ffd21f", PAN = "#f0a63a", PAN2 = "#f7bd5e";
  const VERDE = "#3aa64b", RES = "#6b2a18", TOSTADO = "#d98722", BARRO = "#b9442a", GAMBA = "#ff8264";

  const p = (d, f = "none", x = "") => `<path d="${d}" fill="${f}" ${x}/>`;
  const c = (x, y, r, f, e = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
  const el = (x, y, rx, ry, f, e = "") => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${e}/>`;
  const caja = (x, y, w, h, r, f, e = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`;
  const linea = (d, color, w) => p(d, "none", `stroke="${color}" stroke-width="${w}"`);
  const mover = (x, y, r, s, dentro) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${dentro}</g>`;
  const svg = (y, h, dentro) =>
    `<svg class="dibujo" viewBox="0 ${y} 300 ${h}" aria-hidden="true" focusable="false" stroke="${K}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${dentro}</svg>`;

  /* ---------- Hamburguesas por capas: [alto que ocupa, dibujo] ---------- */
  const onda = (y, alto, n = 8) => {
    const w = 252 / n;
    let d = `M24 ${y}H276`;
    for (let i = 0; i < n; i++) d += `q${i % 2 ? 3 : 7} ${alto + (i % 3) * 3} ${-w} ${i % 2 ? -3 : 3}`;
    return `${d}Z`;
  };
  const CAPAS = {
    panArriba: [68, p("M34 66C28 22 84 2 150 2s122 20 116 64q-1 8-10 8H44q-9 0-10-8Z", PAN)
      + linea("M60 42C72 26 92 19 112 16", PAN2, 8)
      + [[126, 30, -12], [164, 21, 8], [200, 34, 20], [150, 48, 0], [226, 54, 30], [98, 50, -20], [186, 56, 10]]
        .map(([x, y, r]) => mover(x, y, r, 1, el(0, 0, 6, 3.6, W, 'stroke-width="2.5"'))).join("")],
    salsa: [7, p("M36 0H264q6 8-4 9-8 0-10 12-8 8-14-2-2-9-14-9h-60q-8 0-9 15-7 9-15 0-1-15-12-15H72q-8 0-10 9-8 7-13-2-2-8-9-8-8-2-4-9Z", W)],
    lechuga: [15, p(onda(0, 22), VERDE)],
    tomate: [17, caja(34, 0, 112, 17, 8, R) + caja(154, 0, 112, 17, 8, R) + linea("M52 6h50M172 6h50", "#ff6a57", 4)],
    cebolla: [12, caja(42, 0, 92, 12, 6, W) + caja(128, 0, 86, 12, 6, W) + caja(206, 0, 56, 12, 6, W) + linea("M56 6h60M144 6h50", "#c9559a", 2.5)],
    pina: [19, caja(32, 0, 236, 19, 9, Y) + linea("M62 4v11M94 4v11M126 4v11M158 4v11M190 4v11M222 4v11", TOSTADO, 4)],
    bacon: [15, ["#17100f 22", "#c62a20 13", "#ffd9c4 4"].map((s) => {
      const [col, w] = s.split(" ");
      return linea("M32 8q20-13 39 0t39 0 39 0 39 0 39 0 39 0", col, w);
    }).join("")],
    queso: [10, p("M28 0H272L262 11H236L216 34 194 11H122L98 38 74 11H38Z", Y)],
    pollo: [26, p("M30 14C28 2 44 0 54 3c12-6 26-3 36 0 14-6 28-3 40 0 14-5 30-3 42 0 14-5 28-4 40 0 12-5 26-3 36 0 14-2 24 2 22 12 2 12-8 15-20 14-90 4-120 4-200 0-14 0-22-4-20-15Z", TOSTADO)
      + linea("M62 13l8 4M104 11l7 5M148 14l9 2M190 11l7 5M232 13l7 3", PAN2, 4)],
    cerdo: [22, caja(30, 0, 240, 22, 10, "#dd7a5c") + linea("M70 4l-9 14M112 4l-9 14M154 4l-9 14M196 4l-9 14M238 4l-9 14", "#93391f", 5)],
    res: [31, caja(26, 0, 248, 31, 14, RES) + linea("M48 11h22M96 19h16M140 10h26M194 20h18M232 11h16", "#a0492b", 5)],
    huevo: [15, p("M28 6C40-4 66 2 84-2 112-8 188-8 216-2c18 4 44-2 56 8 8 9-6 14-16 12-8 12-24 12-32 1-40 5-92 5-132 0-8 10-24 9-31-2-14 3-40 0-33-11Z", W)
      + p("M112-3q38-34 76 0Z", Y) + linea("M132-9q8-7 18-8", W, 4)],
    panAbajo: [44, p("M34 4H266q5 38-32 40H66Q29 42 34 4Z", PAN) + linea("M58 32q8 2 24 2", PAN2, 6)]
  };
  const HAMBURGUESAS = {
    "plata-o-plomo": ["panArriba", "salsa", "lechuga", "tomate", "cebolla", "pina", "bacon", "queso", "pollo", "cerdo", "queso", "res", "panAbajo"],
    "la-blindada": ["panArriba", "lechuga", "tomate", "cebolla", "queso", "pollo", "res", "panAbajo"],
    "la-intocable": ["panArriba", "salsa", "huevo", "bacon", "lechuga", "tomate", "cebolla", "queso", "res", "panAbajo"]
  };
  function hamburguesa(id) {
    const capas = HAMBURGUESAS[id];
    let y = 0;
    const puestas = capas.map((n) => { const s = [n, y]; y += CAPAS[n][0]; return s; });
    // De abajo arriba, para que el queso y la salsa caigan sobre la capa de debajo.
    return svg(-8, y + 16, puestas.reverse().map(([n, py], i) =>
      `<g transform="translate(0 ${py})"><g class="capa" style="--i:${i}">${CAPAS[n][1]}</g></g>`).join(""));
  }

  /* ---------- Piezas sueltas ---------- */
  const camaron = (x, y, r = 0, s = 1) => mover(x, y, r, s,
    p("M20 24l20-7-5 13 9 9Z", R)
    + linea("M24 24C4 34-24 24-24 0S-2-28 16-18", K, 25) + linea("M24 24C4 34-24 24-24 0S-2-28 16-18", GAMBA, 15)
    + linea("M-31 2l14-2M-24 22l9-11M-2 34l1-13M-20-18l9 9", W, 3) + c(13, -19, 2.5, K, 'stroke="none"'));
  const limon = (x, y, s = 1) => mover(x, y, 0, s, c(0, 0, 22, Y) + c(0, 0, 14, "#fff3a8", 'stroke-width="2"') + linea("M0-13V13M-12-6 12 6M-12 6 12-6", TOSTADO, 2.5));
  const patacon = (x, y, s = 1) => mover(x, y, 0, s, el(0, 5, 36, 25, TOSTADO) + el(0, 0, 36, 25, PAN2) + linea("M-16-7q8-5 16-3M4 9q9 2 15-4M-13 8l5 3", TOSTADO, 4));
  const huevo = (x, y, s = 1) => mover(x, y, 0, s, p("M-44 4C-50-22-26-24-14-36 4-50 24-38 32-26 52-20 54 2 42 14 36 34 12 28 0 38-18 44-42 28-44 4Z", W) + c(0, -4, 17, Y) + linea("M-8-9q3-5 8-5", W, 4));
  const salchicha = (x, y, r, col, s = 1) => mover(x, y, r, s, linea("M-40 6Q0-16 40 6", K, 34) + linea("M-40 6Q0-16 40 6", col, 24) + linea("M-22-7l7 13M-1-11l6 13M20-7l6 12", K, 3.5));
  const yuca = (x, y, s = 1) => [[-14, -12, -14], [12, -6, 8], [-4, 10, -4], [20, 14, 18]].map(([a, b, r]) => mover(x + a * s, y + b * s, r, s, caja(-28, -8, 56, 17, 7, "#fff0c2"))).join("");
  const plato = c(150, 120, 112, W) + c(150, 120, 88, "#efe5d8", 'stroke="#d8cabb" stroke-width="3"');

  /* ---------- Platos ---------- */
  const DIBUJOS = {
    perro: () => svg(18, 184,
      p("M32 104C24 56 70 44 150 44s126 12 118 60Z", PAN)
      + p("M40 78q8-26 26-14 12-22 30-6 14-20 32-3 16-18 34 0 14-18 32 0 18-14 28 6 18-8 28 14Z", VERDE)
      + linea("M34 98Q150 66 266 98", K, 52) + linea("M34 98Q150 66 266 98", "#c5341f", 41) + linea("M44 84Q92 71 142 69", "#ee6d4b", 7)
      + linea("M46 90l22-13 20 19 22-23 20 22 22-23 20 23 22-20 20 21 20-12", K, 17)
      + linea("M46 90l22-13 20 19 22-23 20 22 22-23 20 23 22-20 20 21 20-12", Y, 9)
      + p("M24 108Q150 76 276 108q14 72-42 78H66Q10 180 24 108Z", PAN) + linea("M58 164q12 6 40 7", PAN2, 7)),
    salchipapas: () => svg(4, 252,
      [[74, 118, -24], [100, 90, -12], [128, 76, -5], [156, 70, 4], [184, 84, 10], [212, 96, 17], [232, 120, 27], [114, 112, -16], [144, 104, 2], [172, 108, 7], [198, 122, 14]]
        .map(([x, y, r], i) => mover(x, y, r, 1, caja(-10, -58, 20, 116, 4, i % 3 ? Y : "#ffe27a"))).join("")
      + [[92, 118, -20], [140, 98, 8], [190, 112, 22]].map(([x, y, r]) => mover(x, y, r, 1, el(0, 0, 25, 19, "#c5341f") + linea("M-9-6 9 7M9-6-9 7", K, 3.5))).join("")
      + p("M48 134H252L226 250H74Z", R) + p("M88 134h28l8 116h-24ZM150 134h28l-6 116h-24ZM214 134h26l-22 116h-22Z", W, 'stroke-width="3"')
      + p("M44 126q8-9 18-4 46-9 90-2 48-8 86 0 14-4 19 6 3 10-7 12-4 20-14 19-10-2-11-16-30 4-46 1-3 28-14 27-11-1-12-26-36 3-58-1-5 17-14 16-10-2-10-19-29 1-27-13Z", "#fff0a6")),
    patacon: () => svg(16, 214,
      el(150, 170, 134, 50, TOSTADO) + el(150, 160, 134, 50, PAN2) + linea("M34 168q12 14 32 20M232 190q20-6 30-20M120 202h34", TOSTADO, 6)
      + p("M58 150C52 116 88 96 110 90 124 62 176 60 194 84 226 90 250 122 242 150 214 180 86 180 58 150Z", RES)
      + linea("M84 142q20-18 38-6M120 112q22-16 40 0M172 144q20-18 42-4M132 152q14-12 28 0M176 114q14-6 26 6", "#b45a36", 6)
      + [[92, 118, -38], [120, 92, -18], [212, 116, 42]].map(([x, y, r]) => mover(x, y, r, 1, p("M-32 8Q0-34 32 8 0-6-32 8Z", "#cfe08a") + linea("M-32 8Q0-34 32 8", "#3d7d33", 5))).join("")
      + linea("M70 142l24-26 22 32 26-44 26 46 24-42 34 34", K, 15) + linea("M70 142l24-26 22 32 26-44 26 46 24-42 34 34", W, 8)
      + [[108, 158], [150, 84], [168, 98], [196, 154], [138, 164], [222, 140]].map(([x, y]) => c(x, y, 6, Y, 'stroke-width="3"')).join("")),
    canasta: () => svg(8, 226,
      p("M78 112C60 70 104 60 116 66 126 34 180 32 190 62 226 54 244 88 224 116Z", VERDE)
      + camaron(112, 88, -14, 1.05) + camaron(196, 86, 34, 1.05) + camaron(154, 66, 6, 1.15)
      + p("M40 116L62 98 84 116 106 98 128 116 150 98 172 116 194 98 216 116 238 98 260 116 236 208Q150 242 64 208Z", PAN2)
      + linea("M84 122l12 88M128 122l5 96M172 122l-5 96M216 122l-12 88", TOSTADO, 6)
      + p("M54 124q24 14 42 2 18 18 40 2 24 16 46 0 22 14 40 0 16 8 26-4-2 34-18 34-12 0-15-18-20 6-30 2-4 26-16 25-12 0-14-24-26 4-40-2-4 20-16 18-10-2-11-18-28 4-34-17Z", Y)),
    cazuela: () => svg(2, 236,
      linea("M112 58q-14-14 0-26t0-24M152 52q-14-14 0-26t0-20M192 58q-14-14 0-26t0-24", W, 6)
      + p("M42 126Q8 118 12 142t38 20M258 126q34-8 30 16t-38 20", "none", `stroke-width="24"`) + p("M42 126Q8 118 12 142t38 20M258 126q34-8 30 16t-38 20", "none", `stroke="${BARRO}" stroke-width="13"`)
      + p("M32 112H268Q270 214 196 228H104Q30 214 32 112Z", BARRO) + linea("M52 150q4 38 30 56", "#dc6b4a", 8)
      + el(150, 112, 118, 34, "#8d2f1b") + el(150, 114, 102, 25, "#ff9d3d")
      + camaron(108, 104, -20, .85) + camaron(194, 104, 30, .85) + camaron(152, 98, 4, .9)
      + p("M66 120q14-7 26 0M136 130q14-5 30 0M212 122q10-6 20-2", "none", `stroke="${W}" stroke-width="4"`)),
    pescado: () => svg(20, 208,
      el(150, 142, 140, 82, W) + el(150, 138, 112, 60, "#efe5d8", 'stroke="#d8cabb" stroke-width="3"')
      + patacon(210, 182, .8) + patacon(166, 194, .8) + limon(84, 180, .95)
      + p("M120 88Q150 44 188 88Z", "#b51814") + p("M140 158q14 26 36 18l-6-22Z", "#b51814")
      + p("M30 122C62 74 156 70 214 114L270 72Q254 122 272 166L214 134C160 176 66 172 30 122Z", R)
      + linea("M92 88q22 34 0 70", K, 5) + linea("M122 104q12 16 0 34M148 100q14 20 0 42M174 106q12 16 0 30", "#ff8a72", 5)
      + c(64, 114, 9, W) + c(64, 114, 3, K) + linea("M36 128q10 5 18 2", K, 4)),
    filete: (blanco) => svg(20, 208,
      el(150, 142, 140, 82, W) + el(150, 138, 112, 60, "#efe5d8", 'stroke="#d8cabb" stroke-width="3"')
      + patacon(212, 178, .8) + patacon(170, 194, .8) + limon(82, 178, .95)
      + p("M56 128C60 82 120 66 178 74 226 80 250 104 240 126 226 158 160 150 116 158 78 164 54 154 56 128Z", blanco ? "#fff0c2" : "#ff8a5c")
      + linea("M92 92q22 26 8 58M128 80q24 32 8 68M166 80q22 30 6 62M202 88q16 24 2 48", blanco ? "#e0b45c" : "#ffd0b5", 6)
      + (blanco ? p("M96 104q30-24 62-12 34-8 48 14 0 20-26 18-10 16-34 8-42 10-50-28Z", "#ff9d3d") + camaron(150, 104, 6, .8) : linea("M112 104l10-6M150 122l10-5M184 104l9-5", "#3a7d3a", 6))),
    arroz: (extra) => svg(20, 208,
      el(150, 158, 138, 66, W) + el(150, 154, 112, 48, "#efe5d8", 'stroke="#d8cabb" stroke-width="3"')
      + p("M58 156C62 90 104 52 150 52s88 38 92 104Q150 196 58 156Z", "#ffd96b")
      + linea("M96 120l8-6M118 86l9 3M150 74l8 6M136 116l10-2M178 98l7 7M200 128l9-3M84 146l9 3M120 150l10-3M160 146l9 4M212 152l7-5M166 122l8-5", "#fff6d8", 6)
      + (extra === "pollo"
        ? [[112, 112, -20], [178, 82, 14], [190, 140, 30]].map(([x, y, r]) => mover(x, y, r, 1, p("M-28 2C-26-18-2-20 12-14 34-14 32 12 14 15-4 24-28 20-28 2Z", TOSTADO) + linea("M-12-4l8 4M6-4l7 5", PAN2, 4))).join("")
        : camaron(110, 116, -20, .85) + camaron(186, 92, 24, .85) + camaron(166, 142, 80, .8))),
    jugo: (color) => svg(4, 246,
      linea("M176 116L204 14 234 8", K, 17) + linea("M176 116L204 14 234 8", R, 8)
      + p("M84 56H216L200 246H100Z", W) + p("M91 88H209L197 238H103Z", color, 'stroke-width="3"')
      + linea("M112 108l7 106", "#ffffff99", 9) + c(168, 132, 6, "#ffffff88", 'stroke="none"') + c(150, 168, 4, "#ffffff88", 'stroke="none"')
      + c(90, 60, 32, color) + c(90, 60, 22, "#ffffff77", 'stroke="none"') + linea("M90 40v40M72 50l36 20M72 70l36-20", color, 4)),
    higado: () => svg(2, 236, plato + p("M70 108C72 68 128 58 156 76 186 88 186 126 156 134 120 150 72 146 70 108Z", RES) + linea("M88 104q18-22 38-4M112 122q18-18 40-4M130 88q12-10 28 2", W, 6) + yuca(176, 162)),
    morcilla: () => svg(2, 236, plato + salchicha(122, 92, -12, "#4a2430", 1.05) + salchicha(134, 136, -8, "#4a2430", 1.05) + patacon(196, 164) + patacon(200, 110, .8)),
    chicharron: () => svg(2, 236, plato + [[104, 104, -16], [148, 92, 8], [122, 144, -6]].map(([x, y, r]) => mover(x, y, r, 1, p("M-36-14q9-9 18 0t18 0 18 0 18 0V14q-9 9-18 0t-18 0-18 0-18 0Z", "#c4551f") + linea("M-28 2H28", "#ffd9c4", 6))).join("") + yuca(186, 156)),
    huevos: () => svg(2, 236, plato + huevo(116, 104, 1.05) + mover(188, 142, 0, 1, c(0, 5, 40, TOSTADO) + c(0, 0, 40, "#fff0c2") + linea("M-22-10 8-26M-24 8 24-14M-10 22 26 4", TOSTADO, 5)) + p("M88 160l44-10 14 26-46 10Z", W)),
    chorizo: () => svg(2, 236, plato + salchicha(124, 90, -12, R, 1.05) + salchicha(134, 134, -8, R, 1.05) + yuca(182, 166, .95)),
    calentado: () => svg(2, 236, plato + p("M66 134C64 98 106 96 122 104c36-10 82 4 96 38-10 52-150 54-152-8Z", "#ffd96b")
      + [[94, 128], [122, 122], [110, 150], [142, 160], [150, 134], [178, 142], [174, 168], [200, 152], [84, 152]].map(([x, y], i) => mover(x, y, i * 40, 1, el(0, 0, 11, 7, "#8c2318", 'stroke-width="3.5"'))).join("") + huevo(152, 86, .95))
  };
  const JUGOS = { mango: "#ffab1f", lulo: "#b9c83a", guanabana: "#fffdf2", fresa: "#f0474f", maracuya: "#ffc91c", "tomate-arbol": "#e8542b", mora: "#8b2a5b" };
  const ALIAS = {
    "salmon-marinero": ["filete"], "salmon-al-ajillo": ["filete"], "filete-camaron": ["filete", true],
    "canasta-la-reina-del-mar": ["canasta"], "cazuela-la-bala": ["cazuela"], "cazuela-camaron": ["cazuela"], "camarones-gratinados": ["cazuela"],
    "arroz-mariscos": ["arroz"], "arroz-camaron": ["arroz"], "arroz-pollo": ["arroz", "pollo"]
  };
  const POR_CATEGORIA = { desayunos: "huevos", perros: "perro", salchipapas: "salchipapas", patacones: "patacon", pescados: "pescado" };

  return (id, cat) => {
    if (HAMBURGUESAS[id]) return hamburguesa(id);
    if (id.startsWith("jugo-")) return DIBUJOS.jugo(JUGOS[id.slice(5)]);
    if (ALIAS[id]) return DIBUJOS[ALIAS[id][0]](ALIAS[id][1]);
    return (DIBUJOS[id] || DIBUJOS[POR_CATEGORIA[cat]])();
  };
})();
