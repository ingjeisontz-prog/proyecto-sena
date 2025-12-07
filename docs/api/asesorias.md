# API de Asesorías

Base: `http://localhost:3000/api/asesorias`

## Listar asesorías
GET `/`

Query opcional: `cliente_id`, `usuario_id`, `servicio_id`, `estado`

## Obtener asesoría
GET `/:id`

## Crear asesoría
POST `/`

Body:
```json
{
  "titulo": "Consultoría de redes",
  "descripcion": "Diseño de topología",
  "fecha": "2025-12-01",
  "estado": "pendiente",
  "cliente_id": 1,
  "usuario_id": 2,
  "servicio_id": 3
}
```

## Actualizar asesoría
PUT `/:id`

## Eliminar asesoría
DELETE `/:id`

Query: `permanent=true` para borrado permanente; sin query marca `estado` como `completada`.

## Alternar estado
PATCH `/:id/toggle`

