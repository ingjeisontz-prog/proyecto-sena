# APIs del Sistema

## Resumen
- Autenticación: `/api/auth/*`
- Categorías: `/api/categorias/*`
- Productos: `/api/productos/*`
- Usuarios: `/api/usuarios/*`
- Clientes: `/api/clientes/*`
- Servicios: `/api/servicios/*`
- Asesorías: `/api/asesorias/*`

## Convenciones
- Respuesta exitosa: `{ success: true, message, data }` o `{ success: true, data: {...} }`.
- Respuesta de listado: `{ total, items }` o campo específico (`productos`, `categorias`, etc.).
- Autenticación vía header `Authorization`.

## Referencias por módulo
- Clientes: `docs/api/clientes.md`
- Servicios: `docs/api/servicios.md`
- Asesorías: `docs/api/asesorias.md`

## Ejemplos
Autenticación:
```http
POST /api/auth/login
Content-Type: application/json

{ "email": "jeison@tecnologia.com", "password": "admin123" }
```

Lista de asesorías filtradas:
```http
GET /api/asesorias?cliente_id=1&usuario_id=2&servicio_id=3&estado=pendiente
Authorization: Bearer <token>
```
