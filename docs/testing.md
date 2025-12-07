# Pruebas y Datos de Ejemplo

## Datos sugeridos
- Usuario admin: `jeison@tecnologia.com / admin123`
- Crear 1 cliente, 1 servicio y 1 asesoría para validar vínculos.

## Pruebas manuales
### Login
```bash
curl -s -X POST http://localhost:3001/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"jeison@tecnologia.com","password":"admin123"}'
```

### Clientes
```bash
TOKEN=... # Pon aquí el token
curl -s http://localhost:3001/api/clientes -H "Authorization: Bearer $TOKEN"
```

### Asesorías (crear)
```bash
curl -s -X POST http://localhost:3001/api/asesorias \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"titulo":"Consultoría","cliente_id":1,"usuario_id":2,"servicio_id":3,"estado":"pendiente"}'
```

## Pruebas en UI
- Frontend en `http://localhost:5174`.
- Crear asesorías desde la página; validar filtros por Cliente, Asesor y Servicio.

## Lint y verificación
- Frontend: `npm run lint` en `frontend`.
- Backend: iniciar `npm run dev` y verificar `GET /api/health`.
