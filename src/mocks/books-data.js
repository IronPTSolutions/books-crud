import { faker } from "@faker-js/faker/locale/es";

const stories = [
  {
    genre: "Novela negra",
    titles: ["El último testigo", "Las huellas", "El caso", "Los secretos"],
    plots: [
      (name, city) =>
        `Un fotógrafo de ${city} desaparece sin dejar rastro. Al revelar su último carrete, ${name} reconoce la escena de un crimen sin resolver.`,
      (name, city) =>
        `Cada viernes, alguien envía a la redacción de un diario de ${city} una esquela con fecha del lunes siguiente. Esta vez lleva el nombre de ${name}.`,
      (name, city) =>
        `Durante el derribo de un hotel de ${city} aparece una habitación que nunca figuró en los planos. Solo ${name} tiene la llave.`,
    ],
  },
  {
    genre: "Novela histórica",
    titles: ["Las crónicas", "Los herederos", "El manuscrito", "El retrato"],
    plots: [
      (name, city) =>
        `En plena guerra de la Independencia, ${name} recorre los caminos de ${city} con una imprenta clandestina y un salvoconducto falso.`,
      (name, city) =>
        `En 1898, ${name} regresa de Cuba a ${city} para reclamar el taller familiar. Los libros de cuentas revelan el precio de tres generaciones de silencio.`,
      (name, city) =>
        `Corre el año 1918 y la gripe ha paralizado ${city}. Mientras reparte medicinas a domicilio, ${name} lleva un registro de las familias que el ayuntamiento ha olvidado.`,
    ],
  },
  {
    genre: "Ciencia ficción",
    titles: ["La órbita", "El código", "El umbral", "Las señales"],
    plots: [
      (name, city) =>
        `Desde una estación orbital, ${name} recibe una llamada de ${city}, una ciudad que lleva dos siglos bajo el agua.`,
      (name, city) =>
        `En ${city} los recuerdos se compran por minutos. Cuando ${name} intenta recuperar su infancia, descubre que alguien ya la ha vendido.`,
      (name, city) =>
        `El sistema que predice el futuro de ${city} ha dejado de ofrecer pronósticos más allá del jueves. A ${name} le quedan tres días para averiguar por qué.`,
    ],
  },
  {
    genre: "Realismo mágico",
    titles: ["La casa", "El jardín", "Las voces", "El reloj"],
    plots: [
      (name, city) =>
        `En el viejo barrio de ${city} los almendros florecen cada vez que alguien miente. Una mañana de enero, ${name} encuentra todas las calles cubiertas de pétalos.`,
      (name, city) =>
        `Al vaciar la casa de su abuela en ${city}, ${name} descubre que cada espejo conserva un día distinto de la historia familiar.`,
      (name, city) =>
        `En ${city} hay una calle que solo aparece cuando llueve. Una tarde, ${name} reconoce en una de sus ventanas a su hermano desaparecido.`,
    ],
  },
  {
    genre: "Romance",
    titles: ["Las cartas", "La promesa", "El verano", "Los domingos"],
    plots: [
      (name, city) =>
        `Tras veinte años sin noticias de su primer amor, ${name} recibe una invitación para volver al pequeño cine de ${city} donde se conocieron.`,
      (name, city) =>
        `En una librería de ${city}, ${name} comienza a intercambiar notas con alguien que siempre devuelve los libros una semana antes.`,
      (name, city) =>
        `A punto de dejar ${city}, ${name} promete un último baile a la persona que le enseñó a bailar. La orquesta tiene otros planes para esa noche.`,
    ],
  },
  {
    genre: "Aventuras",
    titles: ["El mapa", "La ruta", "Los guardianes", "El tesoro"],
    plots: [
      (name, city) =>
        `Una brújula que nunca apunta al norte lleva a ${name} desde ${city} hasta un paso de montaña que no figura en ningún mapa.`,
      (name, city) =>
        `En el archivo municipal de ${city}, ${name} encuentra el diario de una expedición perdida y decide seguir sus pasos antes de las primeras nieves.`,
      (name, city) =>
        `Una tormenta abre un túnel bajo la plaza mayor de ${city}. Con una cuerda y dos linternas, ${name} desciende hasta el cauce de un río subterráneo.`,
    ],
  },
];

const settings = [
  "del faro",
  "de la isla gris",
  "del invierno",
  "de la ciudad invisible",
  "de la torre roja",
  "del valle",
  "de las sombras",
  "del río de plata",
  "de la frontera",
  "de los siete puentes",
  "del bosque azul",
  "de la niebla",
];

const cities = [
  "Burgos",
  "Cáceres",
  "Cádiz",
  "Córdoba",
  "Cuenca",
  "Girona",
  "Granada",
  "León",
  "Lugo",
  "Madrid",
  "Málaga",
  "Oviedo",
  "Palma",
  "Salamanca",
  "Segovia",
  "Sevilla",
  "Soria",
  "Teruel",
  "Toledo",
  "Valencia",
  "Zamora",
];

export function generateBooks() {
  // La semilla fija reproduce el mismo catálogo al recargar o reiniciar una prueba.
  faker.seed(42);
  const titles = stories.flatMap(({ genre, titles, plots }) =>
    titles.flatMap((start) => settings.map((end) => ({ title: `${start} ${end}`, genre, plots }))),
  );

  return faker.helpers.arrayElements(titles, 100).map(({ title, genre, plots }, index) => {
    const id = String(index + 1);
    const plot = faker.helpers.arrayElement(plots);
    const createdAt = faker.date
      .between({
        from: "2021-01-01T00:00:00Z",
        to: "2025-12-31T23:59:59Z",
      })
      .toISOString();

    return {
      id,
      title,
      author: `${faker.person.firstName()} ${faker.person.lastName()}`,
      description: plot(faker.person.firstName(), faker.helpers.arrayElement(cities)),
      genre,
      publishedYear: faker.number.int({ min: 1950, max: 2020 }),
      pages: faker.number.int({ min: 96, max: 850 }),
      coverUrl: `https://picsum.photos/seed/book-${id}/300/450`,
      isbn: faker.commerce.isbn({ separator: "" }),
      createdAt,
      updatedAt: createdAt,
    };
  });
}
