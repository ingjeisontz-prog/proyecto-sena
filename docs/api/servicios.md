# API de Servicios

Base: `http://localhost:3000/api/servicios`

## Listar servicios
GET `/`

Query opcional: `estado=activo|inactivo`

## Obtener servicio
GET `/:id`

## Crear servicio
POST `/`

Body:
```json
{ "nombre": "Instalación de redes", "descripcion": "Cableado y configuración", "precio": 120.0, "responsable_id": 1 }
```

## Actualizar servicio
PUT `/:id`

## Eliminar servicio
DELETE `/:id`

Query: `permanent=true` para borrado permanente; sin query desactiva y cambia `estado` a `inactivo`.

## Activar/Desactivar
PATCH `/:id/toggle`

