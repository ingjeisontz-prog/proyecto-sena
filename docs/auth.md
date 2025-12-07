# Autenticación y Autorización

## Flujo
1. Login `POST /api/auth/login` devuelve `token` JWT.
2. El frontend guarda `token` y lo envía en `Authorization: Bearer <token>`.
3. Rutas protegidas usan `protect` para validar token y estado del usuario.
4. Roles con `isAdmin` y `isVendedor` controlan acceso.

## Endpoints
- `POST /api/auth/login`
- `GET /api/auth/me`
- `PUT /api/auth/profile`
- `PUT /api/auth/change-password`
- `POST /api/auth/logout`

## CORS
- Orígenes permitidos: `http://localhost:5173`, `http://localhost:5174`, configurable via `CORS_ORIGIN`.
- Métodos permitidos: `GET, POST, PUT, DELETE, PATCH, OPTIONS`.

## Manejo de errores
- Estructura de error: `{ success: false, message, errors? }`.
- Middleware: `backend/src/middlewares/errorMiddleware.js`.

## Roles
- `administrador` y `vendedor` (`backend/src/config/config.js`).
