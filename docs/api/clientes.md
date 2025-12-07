# API de Clientes

Base: `http://localhost:3000/api/clientes`

## Listar clientes
GET `/`

Query opcional: `activo=true|false`

Respuesta:
```json
{ "success": true, "message": "Clientes obtenidos exitosamente", "data": { "total": 2, "clientes": [ {"id":1,"nombre":"María","apellido":"López","email":"maria@ejemplo.com","telefono":"","activo":true} ] } }
```

## Obtener cliente
GET `/:id`

## Crear cliente
POST `/`

Body:
```json
{ "nombre": "María", "apellido": "López", "email": "maria@ejemplo.com", "telefono": "+505 8888-8888" }
```

## Actualizar cliente
PUT `/:id`

Body parcial con campos a actualizar.

## Eliminar cliente
DELETE `/:id`

Query: `permanent=true` para borrado permanente; sin query desactiva.

## Activar/Desactivar
PATCH `/:id/toggle`

