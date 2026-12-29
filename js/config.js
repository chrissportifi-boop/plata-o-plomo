/* CONFIGURACIÓN: todo lo que cambia a menudo está aquí. */
const WHATSAPP = "34979710775"; // único sitio donde se cambia el número de WhatsApp

const CONFIG = {
  mensajeConsulta: "Hola, quiero hacer una consulta",

  // Minutos desde las 00:00 del día en que se abre. Más de 24 h = cierra de madrugada.
  // 0 = domingo, 1 = lunes...
  horario: {
    0: { abre: 10 * 60 + 30, cierra: 22 * 60 },
    1: null,
    2: { abre: 9 * 60, cierra: 22 * 60 },
    3: { abre: 9 * 60, cierra: 22 * 60 },
    4: { abre: 9 * 60, cierra: 22 * 60 },
    5: { abre: 9 * 60 + 30, cierra: 25 * 60 + 30 },
    6: { abre: 9 * 60 + 30, cierra: 25 * 60 + 30 }
  },
  cocina: { cierra: 16 * 60, vuelve: 19 * 60 },
  festivos: { "2027-01-01": "Año Nuevo" },

  /* FOTOS: copia los archivos en /fotos y escribe aquí su nombre.
     Mientras esté vacío, la portada usa el rótulo ilustrado de /img y los platos van sin foto. */
  fotos: {
    fachada: "",            // ej.: "fachada.webp"
    galeria: [],            // ej.: [{ src: "local-1.webp", alt: "La barra" }]
    platos: {}              // ej.: { "la-blindada": "la-blindada.webp" }  (id del plato en carta.js)
  }
};

/* Activa las animaciones solo si el navegador y el usuario las admiten.
   Si app.js no llegara a cargar, se quitan para que nada quede oculto. */
if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.documentElement.classList.add("anim");
  setTimeout(() => { if (!window.PP) document.documentElement.classList.remove("anim"); }, 4000);
}
