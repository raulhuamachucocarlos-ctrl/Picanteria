# Picantería Sabor Arequipeño

Aplicación web adaptable (responsive) para una picantería arequipeña ficticia.

## Stack

- React + Vite
- JavaScript
- Tailwind CSS v4
- React Router

## Funcionalidades

- Carta digital como pantalla principal, con filtros por categoría y búsqueda.
- Carrito de pedidos con persistencia en `localStorage`.
- Checkout: boleta/factura, datos del cliente y pago simulado con Yape o tarjeta.
- Microservicio de pagos y verificación simulados (`src/services/pedidos.js`).
- Seguimiento del pedido con línea de tiempo que avanza automáticamente.
- Calificación con estrellas y comentario.
- Consulta de pedidos por código.
- Página de historia y valores del restaurante.
- Formulario de reservas con validación.
- Rutas con React Router y página 404.

## Flujo de compra

1. Explorar el menú y agregar platos al carrito.
2. Revisar el pedido en el carrito.
3. Elegir boleta o factura e ingresar los datos.
4. Pagar con Yape o tarjeta (simulado).
5. Ver la confirmación y el estado del pedido.
6. Calificar el servicio y dejar un comentario.

## Comandos

```bash
npm install      # instalar dependencias
npm run dev      # servidor de desarrollo
npm run build    # build de producción
npm run preview  # previsualizar el build
npm run lint     # análisis estático (oxlint)
```

Sitio de demostración ficticio. Todos los datos son inventados.
