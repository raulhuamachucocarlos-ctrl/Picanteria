// Catálogo de la carta digital: categorías y platos del menú.
// Es un archivo estático (mock data); no consume ningún backend.

// Primera opción es "Todos": sirve de filtro por defecto en la carta.
export const CATEGORIAS = ['Todos', 'Entradas', 'Fondos', 'Postres', 'Bebidas'] // Define los filtros de categorías disponibles.

// Cada plato:
//  - id: identificador único (clave en React y en el carrito)
//  - categoria: debe coincidir con CATEGORIAS (sin "Todos")
//  - precio: en soles (S/), se formatea con .toFixed(2) al renderizar
//  - emoji/color: decoración visual de la tarjeta
//  - etiqueta: sello opcional ("El clásico", "Vegetariano", etc.)
// Inicia el arreglo exportado con todos los platos del menú.
export const PLATOS = [
  // ---------- Fondos ----------
  // Comienza el objeto del primer plato de fondo.
  {
    id: 'rocoto-relleno', // Asigna el identificador único del plato.
    nombre: 'Rocoto Relleno', // Establece el nombre visible del plato.
    categoria: 'Fondos', // Clasifica el plato en la categoría fondos.
    // Define el campo con la descripción del plato.
    descripcion:
      'Rocoto arequipeño relleno de carne molida, pasas y aceitunas, gratinado con queso fresco.', // Guarda el texto descriptivo del plato.
    precio: 22, // Fija el precio del plato en soles.
    emoji: '🌶️', // Asigna el emoji decorativo del plato.
    color: 'from-red-200 to-orange-200', // Define el degradado visual de la tarjeta.
    etiqueta: 'El clásico', // Añade la etiqueta destacada del plato.
  }, // Cierra el objeto del primer plato.
  // Comienza el objeto del segundo plato de fondo.
  {
    id: 'cuy-chactado', // Asigna el identificador único del plato.
    nombre: 'Cuy Chactado', // Establece el nombre visible del plato.
    categoria: 'Fondos', // Clasifica el plato en la categoría fondos.
    // Define el campo con la descripción del plato.
    descripcion:
      'Cuy crujiente prensado a la piedra, servido con papas doradas y salsa de la casa.', // Guarda el texto descriptivo del plato.
    precio: 38, // Fija el precio del plato en soles.
    emoji: '🍗', // Asigna el emoji decorativo del plato.
    color: 'from-amber-200 to-yellow-100', // Define el degradado visual de la tarjeta.
    etiqueta: 'Especialidad', // Añade la etiqueta destacada del plato.
  }, // Cierra el objeto del segundo plato.
  // Comienza el objeto del tercer plato de fondo.
  {
    id: 'adobo-arequipeno', // Asigna el identificador único del plato.
    nombre: 'Adobo Arequipeño', // Establece el nombre visible del plato.
    categoria: 'Fondos', // Clasifica el plato en la categoría fondos.
    // Define el campo con la descripción del plato.
    descripcion:
      'Cerdo marinado en chicha de jora y especias, cocido lentamente. Se sirve con pan.', // Guarda el texto descriptivo del plato.
    precio: 20, // Fija el precio del plato en soles.
    emoji: '🍲', // Asigna el emoji decorativo del plato.
    color: 'from-brand-200 to-brand-100', // Define el degradado visual de la tarjeta.
    etiqueta: 'Tradicional', // Añade la etiqueta destacada del plato.
  }, // Cierra el objeto del tercer plato.
  // Comienza el objeto del cuarto plato de fondo.
  {
    id: 'chupe-camarones', // Asigna el identificador único del plato.
    nombre: 'Chupe de Camarones', // Establece el nombre visible del plato.
    categoria: 'Fondos', // Clasifica el plato en la categoría fondos.
    // Define el campo con la descripción del plato.
    descripcion:
      'Camarones frescos en caldo espeso con papa, choclo, habas y un toque de rocoto.', // Guarda el texto descriptivo del plato.
    precio: 35, // Fija el precio del plato en soles.
    emoji: '🦐', // Asigna el emoji decorativo del plato.
    color: 'from-orange-200 to-rose-100', // Define el degradado visual de la tarjeta.
  }, // Cierra el objeto del cuarto plato.
  // ---------- Entradas ----------
  // Comienza el objeto de la primera entrada.
  {
    id: 'ocopa', // Asigna el identificador único del plato.
    nombre: 'Ocopa Arequipeña', // Establece el nombre visible del plato.
    categoria: 'Entradas', // Clasifica el plato en la categoría entradas.
    // Define el campo con la descripción del plato.
    descripcion:
      'Papas sancochadas bañadas en crema de ají, maní y huacatay. Con huevo duro.', // Guarda el texto descriptivo del plato.
    precio: 16, // Fija el precio del plato en soles.
    emoji: '🥔', // Asigna el emoji decorativo del plato.
    color: 'from-green-200 to-lime-100', // Define el degradado visual de la tarjeta.
    etiqueta: 'Vegetariano', // Añade la etiqueta destacada del plato.
  }, // Cierra el objeto de la primera entrada.
  // Comienza el objeto de la segunda entrada.
  {
    id: 'soltero-queso', // Asigna el identificador único del plato.
    nombre: 'Soltero de Queso', // Establece el nombre visible del plato.
    categoria: 'Entradas', // Clasifica el plato en la categoría entradas.
    // Define el campo con la descripción del plato.
    descripcion:
      'Ensalada fresca de queso, habas, choclo, cebolla y tomate con rocoto al gusto.', // Guarda el texto descriptivo del plato.
    precio: 15, // Fija el precio del plato en soles.
    emoji: '🥗', // Asigna el emoji decorativo del plato.
    color: 'from-emerald-200 to-green-100', // Define el degradado visual de la tarjeta.
    etiqueta: 'Vegetariano', // Añade la etiqueta destacada del plato.
  }, // Cierra el objeto de la segunda entrada.
  // Comienza el objeto de la tercera entrada.
  {
    id: 'pastel-papa', // Asigna el identificador único del plato.
    nombre: 'Pastel de Papa', // Establece el nombre visible del plato.
    categoria: 'Entradas', // Clasifica el plato en la categoría entradas.
    // Define el campo con la descripción del plato.
    descripcion:
      'Masa de papa rellena de carne, pasas y huevo, horneada con queso derretido.', // Guarda el texto descriptivo del plato.
    precio: 14, // Fija el precio del plato en soles.
    emoji: '🥧', // Asigna el emoji decorativo del plato.
    color: 'from-yellow-200 to-amber-100', // Define el degradado visual de la tarjeta.
  }, // Cierra el objeto de la tercera entrada.
  // ---------- Postres ----------
  // Comienza el objeto del primer postre.
  {
    id: 'queso-helado', // Asigna el identificador único del plato.
    nombre: 'Queso Helado', // Establece el nombre visible del plato.
    categoria: 'Postres', // Clasifica el plato en la categoría postres.
    // Define el campo con la descripción del plato.
    descripcion:
      'Postre arequipeño de leche, coco y canela. Cremoso, fresco y sin queso (¡de verdad!).', // Guarda el texto descriptivo del plato.
    precio: 10, // Fija el precio del plato en soles.
    emoji: '🍨', // Asigna el emoji decorativo del plato.
    color: 'from-sky-200 to-blue-100', // Define el degradado visual de la tarjeta.
    etiqueta: 'Favorito', // Añade la etiqueta destacada del plato.
  }, // Cierra el objeto del primer postre.
  // Comienza el objeto del segundo postre.
  {
    id: 'torta-chocolate', // Asigna el identificador único del plato.
    nombre: 'Torta de Chocolate', // Establece el nombre visible del plato.
    categoria: 'Postres', // Clasifica el plato en la categoría postres.
    // Define el campo con la descripción del plato.
    descripcion:
      'Bizcocho húmedo de cacao con manjar blanco y cobertura de chocolate arequipeño.', // Guarda el texto descriptivo del plato.
    precio: 12, // Fija el precio del plato en soles.
    emoji: '🍰', // Asigna el emoji decorativo del plato.
    color: 'from-amber-300 to-brand-200', // Define el degradado visual de la tarjeta.
  }, // Cierra el objeto del segundo postre.
  // ---------- Bebidas ----------
  // Comienza el objeto de la primera bebida.
  {
    id: 'chicha-morada', // Asigna el identificador único del plato.
    nombre: 'Chicha Morada', // Establece el nombre visible del plato.
    categoria: 'Bebidas', // Clasifica el plato en la categoría bebidas.
    // Define el campo con la descripción del plato.
    descripcion:
      'Refresco de maíz morado, piña, canela y clavo. Jarra para compartir.', // Guarda el texto descriptivo del plato.
    precio: 8, // Fija el precio del plato en soles.
    emoji: '🥤', // Asigna el emoji decorativo del plato.
    color: 'from-purple-200 to-fuchsia-100', // Define el degradado visual de la tarjeta.
  }, // Cierra el objeto de la primera bebida.
  // Comienza el objeto de la segunda bebida.
  {
    id: 'chicha-jora', // Asigna el identificador único del plato.
    nombre: 'Chicha de Jora', // Establece el nombre visible del plato.
    categoria: 'Bebidas', // Clasifica el plato en la categoría bebidas.
    // Define el campo con la descripción del plato.
    descripcion:
      'Bebida tradicional fermentada de maíz. Receta de la casa, servida bien fría.', // Guarda el texto descriptivo del plato.
    precio: 9, // Fija el precio del plato en soles.
    emoji: '🍺', // Asigna el emoji decorativo del plato.
    color: 'from-yellow-300 to-amber-200', // Define el degradado visual de la tarjeta.
    etiqueta: 'Artesanal', // Añade la etiqueta destacada del plato.
  }, // Cierra el objeto de la segunda bebida.
  // Comienza el objeto de la tercera bebida.
  {
    id: 'anis', // Asigna el identificador único del plato.
    nombre: 'Anís Najar', // Establece el nombre visible del plato.
    categoria: 'Bebidas', // Clasifica el plato en la categoría bebidas.
    // Define el campo con la descripción del plato.
    descripcion:
      'Licor aromático de anís, perfecto para cerrar la comida arequipeña.', // Guarda el texto descriptivo del plato.
    precio: 11, // Fija el precio del plato en soles.
    emoji: '🥃', // Asigna el emoji decorativo del plato.
    color: 'from-lime-200 to-green-100', // Define el degradado visual de la tarjeta.
  }, // Cierra el objeto de la tercera bebida.
] // Cierra el arreglo de platos del menú.
