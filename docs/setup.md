# Instalación y Entorno

## Requisitos
- Node.js 18+
- PostgreSQL 16+
- PowerShell (Windows) o Bash (Linux/Mac)

## Variables de entorno (.env)
Crea `.env` en `backend` con:
```env
NODE_ENV=development
PORT=3000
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

## Instalación
```powershell
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

## Ejecución en desarrollo
```powershell
# Backend (elige puerto disponible; el sistema intentará 3000→3009)
cd backend
npm run dev

# Frontend
cd ../frontend
npm run dev
```

## URLs
- Frontend: `http://localhost:5174/`
- Backend Health: `http://localhost:3001/api/health` (si 3000 está ocupado)

## Esquema de BD
- Archivo: `database/schema.sql`
- Ejecuta migraciones iniciales según script del proyecto o cliente de PostgreSQL
