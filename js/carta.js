/* CARTA: cada plato es [id, nombre, precio, [ingredientes], ¿estrella?, [opciones a elegir]] */
const CARTA = [
  {
    id: "desayunos", nombre: "Desayunos", nota: "Todos a 8 €",
    platos: [
      ["higado", "Hígado encebollado", 8, ["Hígado encebollado", "Yuca o patacón"], false, ["con yuca", "con patacón"]],
      ["morcilla", "Morcilla", 8, ["Morcilla", "Patacón o patatas fritas"], false, ["con patacón", "con patatas fritas"]],
      ["chicharron", "Chicharrón con yuca", 8, ["Chicharrón", "Yuca"]],
      ["huevos", "Huevos con arepa y queso", 8, ["Huevos perico, revueltos o rancheros", "Arepa", "Queso"], false, ["perico", "revueltos", "rancheros"]],
      ["chorizo", "Chorizo", 8, ["Chorizo", "Yuca o patacón"], false, ["con yuca", "con patacón"]],
      ["calentado", "Calentado de frijoles", 8, ["Frijoles", "Huevo frito o chicharrón"], false, ["con huevo frito", "con chicharrón"]]
    ]
  },
  {
    id: "hamburguesas", nombre: "Hamburguesas", nota: "Con bebida", extra: "+ bebida",
    platos: [
      ["plata-o-plomo", "Plata o Plomo", 17, ["Res", "Cerdo", "Pollo", "Bacon", "Piña asada", "Cebolla", "Tomate", "Lechuga", "Queso asado y gratinado", "Salsa de la casa", "Salsa tártara"], true],
      ["la-blindada", "La Blindada", 14, ["Res", "Pollo", "Cebolla caramelizada y a la plancha", "Lechuga", "Tomate", "Queso gratinado"]],
      ["la-intocable", "La Intocable", 10, ["Res", "Doble cheddar", "Lechuga", "Tomate", "Cebolla", "Huevo", "Bacon", "Salsa de la casa"]]
    ]
  },
  {
    id: "perros", nombre: "Perros", nota: "Bebida incluida", extra: "Bebida incluida",
    platos: [
      ["plata-salvaje", "Plata Salvaje", 15, ["Pollo", "Cerdo", "Res", "Chorizo", "Salchichas", "Tocineta", "Lechuga", "Queso asado y gratinado", "Piña", "Salsa de la casa"], true],
      ["plomo-al-carbon", "Plomo al Carbón", 12, ["Salchichas", "Chorizo", "Tocineta", "Queso gratinado", "Toque picante", "Salsa de la casa"]],
      ["el-9-milimetros", "El 9 Milímetros", 12, ["Frankfurt", "Carne desmechada", "Bacon", "Papa ripio", "Lechuga", "Salsa de piña", "Salsa tártara", "Queso gratinado"]]
    ]
  },
  {
    id: "salchipapas", nombre: "Salchipapas",
    platos: [
      ["salvajada-la-plomera", "Salvajada La Plomera", 22, ["Pollo", "Res", "Chorizo", "Cerdo", "Salchicha", "Chicharrón", "Lechuga", "Queso gratinado y costeño", "Salsa de la casa"], true],
      ["la-reina-del-plomo", "La Reina del Plomo", 20, ["Salchicha ranchera", "Pollo", "Lechuga", "Queso gratinado", "Salsa tártara", "Salsa de la casa", "Papa ripio"]],
      ["la-bala-peligrosa", "La Bala Peligrosa", 15, ["Pollo", "Cerdo", "Salchichas", "Lechuga", "Papa ripio", "Queso gratinado", "Salsa de la casa"]]
    ]
  },
  {
    id: "patacones", nombre: "Patacones y canastas", nota: "Con bebida", extra: "+ bebida",
    platos: [
      ["patacon-el-blindado", "Patacón El Blindado", 17, ["Carne desmechada", "Chicharrón", "Pollo", "Queso gratinado y costeño", "Aguacate", "Lechuga", "Cebolla crispy", "Maíz", "Salsa de la casa"], true],
      ["canasta-la-reina-del-mar", "Canasta La Reina del Mar", 17, ["Canasta de plátano", "Mariscos", "Aguacate", "Gratinada"], true]
    ]
  },
  {
    id: "pescados", nombre: "Pescados y mariscos", nota: "Con arroz, ensalada y patacones", extra: "Con arroz, ensalada y patacones",
    platos: [
      ["tilapia-dorada-trucha", "Tilapia, dorada o trucha", 18, [], false, ["tilapia", "dorada", "trucha"]],
      ["salmon-marinero", "Salmón marinero", 22, ["Salmón"]],
      ["salmon-al-ajillo", "Salmón al ajillo", 25, ["Salmón", "Ajillo"]],
      ["filete-camaron", "Filete en salsa de camarón", 20, ["Filete", "Salsa de camarón"]],
      ["tilapia-sudada", "Tilapia sudada o en zumo de coco", 20, ["Tilapia"], false, ["sudada", "en zumo de coco"]],
      ["cazuela-la-bala", "Cazuela La Bala", 25, [], true],
      ["cazuela-camaron", "Cazuela de camarón", 20, ["Camarón"]],
      ["camarones-gratinados", "Camarones gratinados", 20, ["Camarones", "Gratinado"]],
      ["arroz-mariscos", "Arroz de mariscos", 15, ["Arroz", "Mariscos"]],
      ["arroz-pollo", "Arroz con pollo", 20, ["Arroz", "Pollo"]],
      ["arroz-camaron", "Arroz con camarón", 20, ["Arroz", "Camarón"]]
    ]
  },
  {
    id: "jugos", nombre: "Jugos", nota: "Todos a 5 €, en agua o en leche", extra: "En agua o en leche",
    platos: [
      ["jugo-mango", "Jugo de mango", 5, ["Mango"], false, ["en agua", "en leche"]],
      ["jugo-lulo", "Jugo de lulo", 5, ["Lulo"], false, ["en agua", "en leche"]],
      ["jugo-guanabana", "Jugo de guanábana", 5, ["Guanábana"], false, ["en agua", "en leche"]],
      ["jugo-fresa", "Jugo de fresa", 5, ["Fresa"], false, ["en agua", "en leche"]],
      ["jugo-maracuya", "Jugo de maracuyá", 5, ["Maracuyá"], false, ["en agua", "en leche"]],
      ["jugo-tomate-arbol", "Jugo de tomate de árbol", 5, ["Tomate de árbol"], false, ["en agua", "en leche"]],
      ["jugo-mora", "Jugo de mora", 5, ["Mora"], false, ["en agua", "en leche"]]
    ]
  }
];
