# Versionamiento (Git)

## Flujo de trabajo
- Rama principal: `main`
- Ramas de funcionalidad: `feature/<modulo>` (ej. `feature/asesorias`)
- Ramas de corrección: `fix/<issue>`

## Convención de commits
```
feat(asesorias): crear endpoints CRUD y toggle
fix(auth): corregir expiración de token en interceptor
docs(api): añadir documentación de clientes
chore(ci): actualizar scripts
```

## Pull Requests
- Descripción clara de cambios
- Checklist: lint, ejecución local, endpoints probados
- Revisión y squash merge

## Tags y Releases
- Tags semánticos: `v1.0.0`
- Changelog en PRs y sección de Releases
