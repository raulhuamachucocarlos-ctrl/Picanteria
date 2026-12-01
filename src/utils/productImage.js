// Relaciona los nombres de platos con sus archivos de imagen.
const IMAGENES_PLATOS = {
  'chupe de camarones': 'chupe-de-camarones.jpg', // Asocia el chupe con su imagen.
  'ocopa arequipena': 'ocopa-arequipena.jpg', // Asocia la ocopa con su imagen.
  'solterito arequipeno': 'solterito-arequipeno.jpg', // Asocia el solterito con su imagen.
  'adobo arequipeno': 'adobo-arequipeno.jpg', // Asocia el adobo con su imagen.
  'rocoto relleno': 'rocoto-relleno.jpg', // Asocia el rocoto con su imagen.
  americano: 'americano.jpg', // Asocia el café americano con su imagen.
  escribano: 'escribano.jpg', // Asocia el escribano con su imagen.
  'cauche de queso': 'cauche-de-queso.jpg', // Asocia el cauche con su imagen.
  'locro de pecho': 'locro-de-pecho.jpg', // Asocia el locro con su imagen.
  'chicha de jora': 'chicha jora.jpg', // Asocia la chicha de jora con su imagen.
  emoliente: 'emoliente.jpg', // Asocia el emoliente con su imagen.
  'inca kola 500ml': 'inca kola.png', // Asocia la Inca Kola con su imagen.
  'bunuelos con miel': 'bunuelos-con-miel.jpg', // Asocia los buñuelos con su imagen.
  'queso helado': 'queso-helado.jpg', // Asocia el queso helado con su imagen.
} // Cierra el mapa de nombres e imágenes.

// Declara la búsqueda de imagen por nombre.
export function obtenerImagenProducto(nombre) {
  // Copia el nombre para normalizarlo.
  const nombreNormalizado = nombre
    .normalize('NFD') // Descompone los acentos del nombre.
    .replace(/[\u0300-\u036f]/g, '') // Quita los diacríticos del nombre.
    .toLowerCase() // Convierte el nombre a minúsculas.
    .trim() // Elimina espacios extremos del nombre.

  const archivo = IMAGENES_PLATOS[nombreNormalizado] // Busca el archivo de imagen correspondiente.

  return archivo ? `/imagenes/${archivo}` : null // Devuelve la ruta de la imagen o null.
} // Cierra la función de búsqueda de imagen.
