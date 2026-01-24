# Sistema de Gestión de Reservas de Espacios

Aplicación full-stack para gestionar reservas de espacios de coworking con integración IoT para monitoreo en tiempo real.

## Características

### Backend
- **CRUD** para Lugares, Espacios y Reservas
- **Lógica de negocio**: Detección de conflictos, límite semanal (3 reservas/semana/cliente), soft delete
- **Integración IoT**: Consumo MQTT, Digital Twin, alertas en tiempo real (CO2, ocupación), agregación de telemetría
- **Autenticación**: API key
- **Documentación**: Swagger en `/api/docs`

### Frontend
- **Usuario**: Navegación de espacios, detalles, creación y gestión de reservas
- **Admin**: Dashboard IoT con telemetría en tiempo real, visualización de Digital Twin, gestión de alertas y configuración de dispositivos
- **Internacionalización**: Español e Inglés

## Stack Tecnológico

**Backend**: NestJS, TypeORM, MySQL, MQTT  
**Frontend**: React 19, TypeScript, Vite, Tailwind CSS, TanStack Query, Formik, Yup

## Requisitos

- Node.js v20+
- Docker y Docker Compose (opcional)
- MySQL 8.0+ (si se ejecuta localmente)
- MQTT Broker (Mosquitto incluido en docker-compose)

## Inicio Rápido

### Con Docker Compose (Recomendado)

**Backend:**
```bash
cd backend
cp .env.example .env
# Editar .env con tu configuración
docker-compose up -d
```

**Frontend:**
```bash
cd frontend
cp .env.example .env
# Editar .env con tu configuración
docker-compose up -d
```

### Desarrollo Local

**Backend:**
```bash
cd backend
npm install
cp .env.example .env
# Editar .env con configuración de BD y MQTT
docker-compose up -d db mqtt  # Solo BD y MQTT
npm run seed                   # Poblar base de datos
npm run start:dev
```
- API: http://localhost:3000
- Swagger: http://localhost:3000/api/docs

**Frontend:**
```bash
cd frontend
npm install
cp .env.example .env
# Configurar VITE_API_URL y VITE_API_KEY
npm run dev
```
- Aplicación: http://localhost:5173

## Variables de Entorno

### Backend (.env)
```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=tu_password
DB_NAME=reservation_db
API_KEY=tu_api_key
MQTT_URL=mqtt://localhost:1883
NODE_ENV=development
PORT=3000
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:3000
VITE_API_KEY=tu_api_key
```

## Simulador IoT

El simulador IoT **no está incluido** en este repositorio. Para probar la funcionalidad IoT:

1. **Clonar el repositorio del simulador:**
   ```bash
   git clone https://github.com/darient/iot-simulator.git
   cd iot-simulator
   npm install
   ```

2. **Ejecutar el simulador de telemetría:**
   ```bash
   node index.js --site-id <PLACE_ID> --office-id <SPACE_ID>
   ```

3. **Enviar configuración deseada:**
   ```bash
   node send-desired.js --site-id <PLACE_ID> --office-id <SPACE_ID> --interval <INTERVAL> --co2 <CO2_THRESHOLD>
   ```

**Ejemplo:**
```bash
# Simular telemetría para lugar 1, espacio 1
node index.js --site-id 1 --office-id 1

# Configurar intervalo de 10s y umbral CO2 de 1000ppm
node send-desired.js --site-id 1 --office-id 1 --interval 10 --co2 1000
```

> **Nota**: Asegúrate de que el broker MQTT esté corriendo y que los IDs de lugar y espacio existan en la base de datos.

## API Endpoints

Todos los endpoints requieren el header `x-api-key`.

### Lugares
- `GET /places` - Listar lugares
- `GET /places/:id` - Detalles
- `POST /places` - Crear
- `PATCH /places/:id` - Actualizar
- `DELETE /places/:id` - Eliminar

### Espacios
- `GET /spaces?page=1&limit=10&search=&type=` - Listar (paginado, búsqueda, filtro por tipo)
- `GET /spaces/:id` - Detalles
- `POST /spaces` - Crear
- `PATCH /spaces/:id` - Actualizar
- `DELETE /spaces/:id` - Eliminar

### Reservas
- `GET /reservations?page=1&limit=10&search=&status=` - Listar (paginado, búsqueda, filtro por estado)
- `GET /reservations/:id` - Detalles
- `POST /reservations` - Crear
- `PATCH /reservations/:id` - Actualizar
- `DELETE /reservations/:id` - Eliminar

### IoT
- `GET /iot/spaces/:spaceId/telemetry` - Última telemetría
- `GET /iot/spaces/:spaceId/digital-twin` - Estado Digital Twin
- `GET /iot/spaces/:spaceId/alerts` - Alertas
- `POST /iot/spaces/:spaceId/desired` - Actualizar estado deseado

## Si el frontend no muestra datos

1. **Poblar la base de datos** (si está vacía):
   ```bash
   cd backend && npm run seed
   ```

2. **Comprobar variables de entorno** en `frontend/.env`:
   - `VITE_API_URL=http://localhost:3000` (o la URL donde corre el backend)
   - `VITE_API_KEY` **debe coincidir** con `API_KEY` del `backend/.env`

3. **Reiniciar el frontend** tras cambiar `.env`:
   ```bash
   # Ctrl+C para detener, luego:
   npm run dev
   ```

4. **Probar la API a mano:**
   ```bash
   curl -H "x-api-key: TU_API_KEY" "http://localhost:3000/spaces?page=1&limit=5"
   ```
   Si devuelve `{"data":{"data":[],...}}` sin espacios, ejecuta `npm run seed` en backend.

## Testing

**Backend:**
```bash
cd backend
npm test              # Unit tests
npm run test:e2e      # E2E tests
npm run test:cov      # Coverage
```

**Frontend:**
```bash
cd frontend
npm test
```

## Estructura del Proyecto

```
.
├── backend/          # API NestJS
│   ├── src/
│   │   ├── entities/         # Entidades TypeORM
│   │   ├── modules/          # Módulos (places, spaces, reservations, iot)
│   │   ├── common/           # Guards, filters, interceptors
│   │   └── database/         # Configuración y seed
│   └── docker-compose.yml
├── frontend/         # Aplicación React
│   ├── src/
│   │   ├── modules/         # Módulos (dashboard, reservations, detail, admin)
│   │   └── shared/          # Componentes y utilidades compartidas
│   └── docker-compose.yml
└── docs/            # Documentación técnica
```

## Licencia

MIT
