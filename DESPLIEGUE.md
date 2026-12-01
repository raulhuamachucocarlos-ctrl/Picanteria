# Despliegue de Menu4D / Picantería en la nube (HTTPS gratis)

Arquitectura elegida (servicios gestionados, sin servidor propio):

```
                         ┌────────────────────────────┐
   Navegador  ─────────► │ Tienda (Vercel)             │  https://tu-tienda.vercel.app
                         │ React + Vite (static)       │
                         └────────────┬───────────────┘
                                      │ /api y /uploads (reescritura Vercel)
                                      ▼
                         ┌────────────────────────────┐
                         │ Backend (Render)            │  https://tu-api.onrender.com
                         │ Express + Socket.IO         │
                         └───────┬─────────────┬───────┘
                                 │             │
                    ┌────────────▼───┐   ┌─────▼──────────────────┐
                    │ Postgres (Neon)│   │ Asistente (Render)      │  https://tu-asistente.onrender.com
                    │ gestionado     │   │ Node + Socket.IO        │
                    └────────────────┘   └─────────┬───────────────┘
                                                   │ API compatible OpenAI
                                                   ▼
                                         ┌───────────────────┐
                                         │ Groq (LLM en nube)│
                                         └───────────────────┘

   Panel admin (Vercel)  https://tu-admin.vercel.app  ──► /api (reescritura) ──► Backend
```

Piezas del proyecto:

| Pieza | Carpeta | Servicio |
|-------|---------|----------|
| Tienda (cliente) | `aplicación/` | Vercel |
| Panel admin | `sistema/frontend/` | Vercel |
| Backend API | `sistema/backend/` | Render (Web Service) |
| Asistente IA | `aplicación/server/` | Render (Web Service) |
| Base de datos | — | Neon (Postgres) |
| Modelo IA | — | Groq |

> Importante: el repositorio git actual está en `C:\Users\RAUL` (toda tu carpeta personal). No lo uses para desplegar.
> Crea repositorios nuevos **dentro de cada proyecto** (paso 0).

---

## Paso 0 · Subir el código a GitHub

Necesitas **2 repositorios**:

1. `menu4d-storefront` → contenido de `C:\Users\RAUL\Documents\aplicación`
2. `menu4d-sistema` → contenido de `C:\Users\RAUL\Documents\sistema` (backend + admin)

Para cada carpeta, crea un repo independiente (no uses el `.git` de tu carpeta personal):

```powershell
# Repo 1: tienda
cd "C:\Users\RAUL\Documents\aplicación"
git init
git add .
git commit -m "Tienda lista para despliegue"
# Crea el repo vacío en github.com y luego:
git remote add origin https://github.com/TU-USUARIO/menu4d-storefront.git
git branch -M main
git push -u origin main
```

```powershell
# Repo 2: sistema (backend + admin)
cd "C:\Users\RAUL\Documents\sistema"
git init
git add .
git commit -m "Sistema listo para despliegue"
git remote add origin https://github.com/TU-USUARIO/menu4d-sistema.git
git branch -M main
git push -u origin main
```

Verifica que **no** se suban `node_modules`, `.env` ni `dist` (los `.gitignore` ya lo cubren).

---

## Paso 1 · Base de datos en Neon (gratis)

1. Entra a <https://neon.tech>, crea una cuenta y un proyecto.
2. En **Connection Details**, copia la cadena de conexión (modo *Pooled*), similar a:
   ```
   postgresql://USUARIO:CLAVE@ep-xxxx-pooler.us-east-1.aws.neon.tech/neondb?sslmode=require
   ```
3. Crea la base y los datos demo **desde tu PC** (una sola vez):

```powershell
cd "C:\Users\RAUL\Documents\sistema\backend"
Copy-Item .env.example .env
# Edita .env y pega tu DATABASE_URL de Neon
npm install
npm run db:init
npm run db:seed
```

> En Neon el aviso “No se pudo verificar/crear la base…” es normal: la base `neondb` ya existe y el esquema se aplica igual.

Guarda esa `DATABASE_URL` para el paso 2. **No la subas a GitHub.**

---

## Paso 2 · Backend en Render

1. Entra a <https://render.com> → **New → Web Service** → conecta `menu4d-sistema`.
2. Configura:
   - **Root Directory:** `backend`
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
   - **Instance Type:** Free
3. **Environment Variables** (Generate Value / Add):
   | Variable | Valor |
   |----------|-------|
   | `DATABASE_URL` | cadena de Neon del paso 1 |
   | `JWT_SECRET` | genera uno (abajo) |
   | `JWT_EXPIRES_IN` | `12h` |
   | `STOREFRONT_IDEMPOTENCY_ENCRYPTION_KEY` | genera una clave de 32 bytes (abajo) |
   | `UPLOAD_DIR` | `uploads` |
   | `CLIENT_URL` | (lo pones en el paso 5) |
   | `STOREFRONT_URL` | (lo pones en el paso 5) |

Genera los secretos en tu PC:

```powershell
node -e "console.log('JWT_SECRET=' + require('crypto').randomBytes(48).toString('base64url'))"
node -e "console.log('STOREFRONT_IDEMPOTENCY_ENCRYPTION_KEY=' + require('crypto').randomBytes(32).toString('base64'))"
```

4. Crea el servicio y copia su URL, por ejemplo `https://menu4d-api.onrender.com`.
5. Verifica: abre `https://menu4d-api.onrender.com/api/health` → debe responder `{"ok":true,...}`.

> El plan Free “duerme” tras ~15 min sin uso: la primera petición puede tardar ~50 s.

---

## Paso 3 · Asistente IA en Render (con Groq)

1. Crea una API key gratis en <https://console.groq.com> → **API Keys**.
2. En Render: **New → Web Service** → conecta `menu4d-storefront`.
3. Configura:
   - **Root Directory:** `.` (raíz del repo de la tienda)
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm run server`
   - **Health Check Path:** `/`
   - **Instance Type:** Free
4. **Environment Variables**:
   | Variable | Valor |
   |----------|-------|
   | `LLM_PROVIDER` | `openai` |
   | `LLM_BASE_URL` | `https://api.groq.com/openai/v1` |
   | `LLM_API_KEY` | tu API key de Groq |
   | `LLM_MODEL` | `llama-3.1-8b-instant` |
   | `STOREFRONT_API_URL` | la URL del backend del paso 2 |

5. Copia la URL del asistente, por ejemplo `https://menu4d-asistente.onrender.com`.
6. Verifica en logs: `[asistente] Socket.IO montado | proveedor: openai | ...`.

> ¿Prefieres Ollama local? Deja `LLM_PROVIDER` sin definir y apunta `OLLAMA_URL`. En la nube se recomienda Groq por velocidad y RAM.

---

## Paso 4 · Tienda en Vercel

1. Antes de importar, edita `aplicación/vercel.json` y reemplaza **las dos** apariciones de
   `https://menu4d-api.onrender.com` por la URL real del backend del paso 2. Sube el cambio a GitHub.
2. En <https://vercel.com> → **Add New → Project** → importa `menu4d-storefront`.
   - **Framework Preset:** Vite
   - **Root Directory:** `.`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. **Environment Variables** (Production):
   | Variable | Valor |
   |----------|-------|
   | `VITE_ASISTENTE_URL` | URL del asistente (paso 3) |
   | `VITE_STOREFRONT_SOCKET_URL` | URL del backend (paso 2) |
4. **Deploy** y copia el dominio, por ejemplo `https://menu4d-tienda.vercel.app`.

> `vercel.json` ya incluye la regla SPA (React Router) y las reescrituras de `/api` y `/uploads`.

---

## Paso 5 · Panel admin en Vercel

1. Edita `sistema/frontend/vercel.json` y reemplaza las dos apariciones de
   `https://menu4d-api.onrender.com` por la URL real del backend. Sube el cambio.
2. En Vercel → **Add New → Project** → importa `menu4d-sistema`.
   - **Framework Preset:** Vite
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. **Environment Variables**:
   | Variable | Valor |
   |----------|-------|
   | `VITE_SOCKET_URL` | URL del backend (paso 2) |
4. **Deploy** y copia el dominio, por ejemplo `https://menu4d-admin.vercel.app`.

---

## Paso 6 · Cerrar el círculo (CORS)

Vuelve a Render (backend) y actualiza:

| Variable | Valor |
|----------|-------|
| `CLIENT_URL` | dominio del admin, p. ej. `https://menu4d-admin.vercel.app` |
| `STOREFRONT_URL` | dominio de la tienda, p. ej. `https://menu4d-tienda.vercel.app` |

Guarda → Render redepliega solo. Si usas varios orígenes de tienda, sepáralos con comas **poniendo primero** el dominio principal (se usa para generar los QR de mesa).

---

## Paso 7 · Verificación final

1. `https://tu-api.onrender.com/api/health` → `{ ok: true }`.
2. Tienda: la carta carga platos; el chat del asistente responde.
3. Pedido: agrega al carrito → checkout → sigue el pedido por código (estado en tiempo real).
4. Admin: inicia sesión con `admin@saborarequipeno.pe` / `admin123`; revisa Cocina, Caja, Mesas y Productos.
5. Si algo falla, revisa **Logs** en Render y la consola del navegador (F12 → Network/Console).

---

## Notas y límites del plan gratis

- **Render Free** duerme los servicios sin tráfico: primer acceso lento (~50 s) y los sockets se reconectan solos.
- **Uploads**: el disco de Render es efímero; las imágenes subidas desde el admin se pierden al reiniciar/desplegar. Opciones: disco persistente de Render (de pago) o cambiar a Cloudinary/S3. Las imágenes demo de la tienda van en `public/imagenes` y no dependen de esto.
- **Seguridad**: cambia la contraseña demo `admin123` antes de un uso real; nunca subas `.env` ni claves al repositorio.
- **Costo**: todo lo anterior entra en planes gratuitos. Si más adelante quieres un único servidor, la alternativa es un VPS con Docker Compose + Caddy (HTTPS automático), pero este esquema gestionado es más simple de mantener.

---

## Variables de entorno (resumen)

**Backend (Render · `sistema/backend`):**
```
DATABASE_URL=postgresql://...neon.tech/neondb?sslmode=require
JWT_SECRET=<aleatorio>
JWT_EXPIRES_IN=12h
STOREFRONT_IDEMPOTENCY_ENCRYPTION_KEY=<base64 32 bytes>
UPLOAD_DIR=uploads
CLIENT_URL=https://tu-admin.vercel.app
STOREFRONT_URL=https://tu-tienda.vercel.app
```

**Asistente (Render · `aplicación`):**
```
LLM_PROVIDER=openai
LLM_BASE_URL=https://api.groq.com/openai/v1
LLM_API_KEY=<tu key de Groq>
LLM_MODEL=llama-3.1-8b-instant
STOREFRONT_API_URL=https://tu-api.onrender.com
```

**Tienda (Vercel · `aplicación`):**
```
VITE_ASISTENTE_URL=https://tu-asistente.onrender.com
VITE_STOREFRONT_SOCKET_URL=https://tu-api.onrender.com
```

**Admin (Vercel · `sistema/frontend`):**
```
VITE_SOCKET_URL=https://tu-api.onrender.com
```
