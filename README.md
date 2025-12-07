# 🎯 Sistema de Gestión — Tecnología MJ

## 📔 Propósito de la actividad (GA7-220501096-AA5-EV03)
- Diseñar y desarrollar las API requeridas según las características del software.
- Documentar cada servicio con rutas, parámetros y ejemplos.
- Gestionar el proyecto con herramientas de versionamiento.

## 🧭 Descripción
Sistema integral para gestionar:
- Artículos de tecnología (inventario y categorías)
- Asesorías técnicas vinculadas a clientes y servicios
- Servicios tecnológicos (catálogo y responsables)
- Usuarios, roles y autenticación

## 🔐 Autenticación
- JWT con rutas protegidas y roles (`administrador`, `vendedor`).
- Middleware de protección: `backend/src/middlewares/authMiddleware.js:8–58`.
- Login y perfil: `backend/src/routes/authRoutes.js:124–171`.

Credenciales demo:
- Email: `jeison@tecnologia.com`
- Password: `admin123`

## 🗄️ Base de datos
Esquema en `database/schema.sql` con tablas principales:
- `usuarios` `database/schema.sql:1–13`
- `categorias` `database/schema.sql:15–23`
- `productos` `database/schema.sql:25–40`
- `clientes` `database/schema.sql:44–55`
- `personal_servicio` `database/schema.sql:69–79`
- `servicios` `database/schema.sql:81–91`
- `asesorias` `database/schema.sql:95–106`
- `ventas` `database/schema.sql:111–121`
- `detalles_venta` `database/schema.sql:125–135`
- `compras` `database/schema.sql:137–147`
- `detalles_compra` `database/schema.sql:149–159`

## 🧩 APIs implementadas

### Categorías
Rutas: `backend/src/routes/categoriasRoutes.js` • Controlador: `backend/src/controllers/categoriasController.js`
- `GET /api/categorias`
- `GET /api/categorias/:id`
- `POST /api/categorias` (Admin)
- `PUT /api/categorias/:id` (Admin)
- `DELETE /api/categorias/:id` (Admin)
- `PATCH /api/categorias/:id/toggle` (Admin)
- `GET /api/categorias/stats`

### Productos
Rutas: `backend/src/routes/productosRoutes.js` • Controlador: `backend/src/controllers/productosController.js`
- `GET /api/productos`
- `GET /api/productos/:id`
- `GET /api/productos/search`
- `POST /api/productos` (Admin)
- `PUT /api/productos/:id` (Admin)
- `DELETE /api/productos/:id` (Admin)
- `PATCH /api/productos/:id/toggle` (Admin)
- `PATCH /api/productos/:id/stock` (Admin)

### Clientes
Rutas: `backend/src/routes/clientesRoutes.js` • Controlador: `backend/src/controllers/clientesController.js`
- `GET /api/clientes`
- `GET /api/clientes/:id`
- `POST /api/clientes` (Vendedor/Admin)
- `PUT /api/clientes/:id` (Vendedor/Admin)
- `DELETE /api/clientes/:id?permanent=true` (Admin)
- `PATCH /api/clientes/:id/toggle` (Vendedor/Admin)

### Servicios
Rutas: `backend/src/routes/serviciosRoutes.js` • Controlador: `backend/src/controllers/serviciosController.js`
- `GET /api/servicios`
- `GET /api/servicios/:id`
- `POST /api/servicios` (Vendedor/Admin)
- `PUT /api/servicios/:id` (Vendedor/Admin)
- `DELETE /api/servicios/:id?permanent=true` (Admin)
- `PATCH /api/servicios/:id/toggle` (Vendedor/Admin)

### Asesorías
Rutas: `backend/src/routes/asesoriasRoutes.js` • Controlador: `backend/src/controllers/asesoriasController.js`
- `GET /api/asesorias` (filtros: `cliente_id`, `usuario_id`, `servicio_id`, `estado`)
- `GET /api/asesorias/:id`
- `POST /api/asesorias` (Vendedor/Admin)
- `PUT /api/asesorias/:id` (Vendedor/Admin)
- `DELETE /api/asesorias/:id?permanent=true` (Admin)
- `PATCH /api/asesorias/:id/toggle` (Vendedor/Admin)

## 📘 Documentación de servicios
- Clientes: `docs/api/clientes.md`
- Servicios: `docs/api/servicios.md`
- Asesorías: `docs/api/asesorias.md`

## 🖼️ Frontend
- Lista y filtro de asesorías: `frontend/src/pages/Advisories.jsx:74–84`, chips clicables `frontend/src/pages/Advisories.jsx:189–209`.
- Formulario de asesorías con selección requerida de cliente/asesor: `frontend/src/components/forms/AdvisoryForm.jsx:24–39` y estado `completada` `frontend/src/components/forms/AdvisoryForm.jsx:95–106`.
- Hooks y servicios HTTP:
  - `frontend/src/hooks/useClients.js:4–99`
  - `frontend/src/services/api.js:308–377` (clientes), `frontend/src/services/api.js:233–302` (servicios), `frontend/src/services/api.js:304–377` (asesorías)

## ⚙️ Ejecución
Requisitos: Node.js 18+, PostgreSQL 16+, PowerShell.

- Backend
  - `cd backend`
  - `npm run dev`
  - Health: `http://localhost:3001/api/health` (el servidor toma `PORT` o el siguiente libre)
- Frontend
  - `cd frontend`
  - `npm run dev`
  - UI: `http://localhost:5174`

Variables de entorno (`backend/.env`):
```
NODE_ENV=development
PORT=3001
DB_HOST=localhost
DB_PORT=5432
DB_USER=jeison_tapia
DB_PASSWORD=1234
DB_NAME=tecnologia
JWT_SECRET=mi_clave_secreta_super_segura_cambiar_en_produccion_2024
JWT_EXPIRES_IN=24h
CORS_ORIGIN=http://localhost:5174
BCRYPT_ROUNDS=10
```

## 🧱 Estructura
```
tecnologia-mj/
├── backend/
│   └── src/
│       ├── app.js
│       ├── server.js
│       ├── config/
│       ├── middlewares/
│       ├── controllers/
│       │   ├── authController.js
│       │   ├── categoriasController.js
│       │   ├── productosController.js
│       │   ├── clientesController.js
│       │   ├── serviciosController.js
│       │   └── asesoriasController.js
│       └── routes/
│           ├── authRoutes.js
│           ├── categoriasRoutes.js
│           ├── productosRoutes.js
│           ├── clientesRoutes.js
│           ├── serviciosRoutes.js
│           └── asesoriasRoutes.js
├── frontend/
│   └── src/
│       ├── pages/
│       ├── components/
│       ├── hooks/
│       └── services/
└── database/
    └── schema.sql
```

## 🧪 Verificación rápida de API (PowerShell)
- Login: `Invoke-RestMethod -Uri http://localhost:3001/api/auth/login -Method POST -ContentType 'application/json' -Body '{"email":"jeison@tecnologia.com","password":"admin123"}'`
- Listar clientes: `Invoke-RestMethod -Uri http://localhost:3001/api/clientes -Headers @{ Authorization = "Bearer <TOKEN>" }`
- Crear asesoría (ejemplo body): `{ "titulo":"Consultoría", "cliente_id":1, "usuario_id":2, "fecha":"2025-12-01" }`

## 🌱 Versionamiento
- Repositorio: `docs/link-repositorio.txt`
- Flujo propuesto:
  - `main`: estable
  - ramas `feature/<modulo>` y `fix/<tema>`
  - Commits semánticos (ej: `feat(asesorias): crear endpoints CRUD`)
  - Pull Requests con revisión

## 🛠️ Troubleshooting
- Puerto frontend en uso: intenta en `5174`
- Backend usa el siguiente puerto libre desde `PORT`; verifica en consola el puerto final.
- CORS: ajusta `CORS_ORIGIN` si cambias el puerto del frontend.

---

Última actualización: 06 de Diciembre de 2025
Estado: Estable en desarrollo

