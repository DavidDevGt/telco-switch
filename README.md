# TelcoSwitch - Microservicio de Recargas Telefónicas

[![NestJS](https://img.shields.io/badge/NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)](https://nestjs.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

Microservicio de recargas telefónicas desarrollado con NestJS bajo Arquitectura Hexagonal, diseñado para entornos de producción enterprise en la nube (AWS-like). Implementa failover inteligente entre proveedores, feature flags dinámicas, métricas Prometheus completas, persistencia robusta y APIs RESTful completas para gestión de transacciones.

## 🚀 Características

- **Arquitectura Hexagonal**: Separación clara entre dominio, aplicación e infraestructura
- **Failover Inteligente**: Conmutación automática entre proveedores (TelcoPrimary como primario, TelcoBackup como respaldo)
- **Feature Flags Dinámicas**: Control de funcionalidades via DynamoDB (ej. habilitar/deshabilitar failover)
- **Métricas Prometheus**: Monitoreo completo con contadores, histogramas y latencia por proveedor
- **APIs RESTful Completas**: CRUD completo para gestión de recargas y configuración
- **Validación Robusta**: Validaciones de entrada con class-validator
- **Logging Seguro**: Sanitización automática de datos sensibles (PII) en logs
- **Health Checks**: Endpoints de monitoreo para Kubernetes/Docker
- **Docker Ready**: Configuración completa para despliegue en contenedores
- **TypeORM**: Persistencia con PostgreSQL y manejo de precisión decimal
- **Múltiples Repositorios**: Soporte para in-memory (desarrollo) y PostgreSQL (producción)
- **Cobertura de Tests**: Suite completa de pruebas unitarias y e2e

## 📋 Prerrequisitos

- Node.js 18+
- Docker & Docker Compose
- PostgreSQL (via Docker)
- DynamoDB Local (via Docker)

## 🛠️ Instalación y Configuración

### 1. Clonar el repositorio
```bash
git clone <repository-url>
cd telco-switch
```

### 2. Instalar dependencias
```bash
npm install
```

### 3. Configurar variables de entorno
```bash
cp .env.example .env
# Editar .env con tus valores
```

### 4. Iniciar servicios de infraestructura
```bash
# Para desarrollo
docker-compose up -d

# Para producción
docker-compose -f docker-compose.prod.yml up -d
```

### 5. Inicializar LocalStack (DynamoDB)
```bash
npm run init:localstack
```

### 6. Ejecutar migraciones (si aplica)
```bash
npm run start:dev
# TypeORM sincronizará automáticamente las entidades
```

## 🚀 Ejecución

### Desarrollo
```bash
npm run start:dev
```

### Producción
```bash
npm run build
npm run start:prod
```

### Docker
```bash
docker build -t telco-switch .
docker run -p 3000:3000 telco-switch
```

## 📚 API Endpoints

### Recargas
- `POST /topups` - Crear nueva recarga
  ```json
  {
    "phoneNumber": "50212345678",
    "amount": 10.50
  }
  ```
  **Respuesta exitosa:**
  ```json
  {
    "id": "uuid",
    "phoneNumber": "50212345678",
    "amount": 10.50,
    "providerName": "TelcoPrimary",
    "status": "SUCCESSFUL",
    "transactionId": "TP-123456",
    "createdAt": "2023-..."
  }
  ```
- `GET /topups` - Listar todas las recargas
- `GET /topups/:id` - Obtener detalles de una recarga específica

### Health Checks
- `GET /health` - Estado general del servicio
- `GET /health/ready` - Verificación de readiness
- `GET /health/live` - Verificación de liveness

### Métricas y Configuración
- `GET /metrics` - Métricas Prometheus (contadores, histogramas)
- `GET /config/feature-flags` - Estado actual de feature flags
  ```json
  {
    "failover_enabled": true
  }
  ```

## 🧪 Testing

### Ejecutar todos los tests
```bash
npm test
```

### Tests unitarios
```bash
npm run test
```

### Tests e2e
```bash
npm run test:e2e
```

### Tests de integración
```bash
npm run test:integration
```

### Cobertura
```bash
npm run test:cov
```

## 🏗️ Arquitectura

El proyecto sigue la Arquitectura Hexagonal (Ports & Adapters), separando claramente las capas:

```
src/
├── common/                    # Utilidades compartidas
│   ├── filters/              # Filtros globales de excepciones
│   ├── interceptors/         # Interceptores de logging
│   ├── metrics/              # Módulo de métricas Prometheus
│   │   ├── metrics.controller.ts    # Endpoint /metrics
│   │   ├── metrics.module.ts        # Configuración de métricas
│   │   └── metrics.service.ts       # Servicio de métricas
│   └── index.ts              # Exportaciones comunes
├── config/                   # Configuración centralizada
├── topup/                    # Módulo principal de recargas
│   ├── domain/               # Lógica de dominio puro
│   │   ├── entities/         # Entidades de dominio (TopUp)
│   │   └── exceptions/       # Excepciones de dominio
│   ├── application/          # Casos de uso y lógica de aplicación
│   │   ├── ports/            # Interfaces (puertos)
│   │   │   ├── mobile-provider.port.ts  # Puerto para proveedores
│   │   │   └── topup-repository.port.ts # Puerto para repositorios
│   │   └── use-cases/        # Casos de uso
│   │       ├── process-topup.use-case.ts  # Procesar recarga
│   │       ├── get-topups.use-case.ts     # Listar recargas
│   │       └── get-topup.use-case.ts      # Obtener recarga por ID
│   └── infrastructure/       # Adaptadores externos
│       ├── adapters/
│       │   ├── providers/    # Adaptadores de proveedores
│       │   │   ├── telco-primary.adapter.ts   # Proveedor primario
│       │   │   └── telco-backup.adapter.ts     # Proveedor de respaldo
│       │   └── repositories/ # Adaptadores de repositorios
│       │       ├── in-memory-topup.repository.ts  # Para desarrollo
│       │       ├── postgres-topup.repository.ts   # Para producción
│       │       └── topup.orm-entity.ts            # Entidad TypeORM
│       ├── controllers/      # Controladores REST
│       │   ├── topup.controller.ts     # API de recargas
│       │   ├── health.controller.ts    # Health checks
│       │   └── config.controller.ts    # Configuración y feature flags
│       ├── dtos/             # Data Transfer Objects
│       │   └── create-topup.dto.ts     # DTO para crear recarga
│       └── services/         # Servicios de infraestructura
│           └── dynamodb-feature-flag.service.ts  # Feature flags
└── main.ts                   # Punto de entrada
```

## 🔧 Proveedores de Recargas

### TelcoPrimary (Primario)
- **Latencia**: ~1.5 segundos
- **Fiabilidad**: 60% éxito (simula fallos del 40%)
- **Uso**: Proveedor principal para todas las recargas

### TelcoBackup (Respaldo)
- **Latencia**: ~0.5 segundos
- **Fiabilidad**: 90% éxito (simula fallos del 10%)
- **Uso**: Proveedor de respaldo cuando TelcoPrimary falla

El sistema implementa failover automático: si TelcoPrimary falla, automáticamente intenta con TelcoBackup.

## 💾 Repositorios

### In-Memory Repository
- **Uso**: Desarrollo y testing
- **Ventajas**: Rápido, sin dependencias externas
- **Limitaciones**: Datos volátiles

### PostgreSQL Repository
- **Uso**: Producción
- **Características**: Persistencia durable, transacciones ACID
- **ORM**: TypeORM con precisión decimal para montos

## 🚩 Feature Flags

Control dinámico de funcionalidades via DynamoDB:

- **failover_enabled**: Habilita/desabilita el failover entre proveedores
- **Tabla**: `FeatureFlags`
- **Default**: `true` (failover habilitado)

Ejemplo de item en DynamoDB:
```json
{
  "flagName": "failover_enabled",
  "enabled": true
}
```

## 🔧 Configuración

### Variables de Entorno

| Variable | Descripción | Default |
|----------|-------------|---------|
| `PORT` | Puerto del servidor | `3000` |
| `NODE_ENV` | Entorno de ejecución | `development` |
| `DB_HOST` | Host de PostgreSQL | `localhost` |
| `DB_PORT` | Puerto de PostgreSQL | `5433` |
| `DB_USERNAME` | Usuario de BD | `admin` |
| `DB_PASSWORD` | Contraseña de BD | `password123` |
| `DB_NAME` | Nombre de la BD | `telco_switch` |
| `DYNAMODB_ENDPOINT` | Endpoint de DynamoDB | `http://localhost:8000` |
| `AWS_REGION` | Región AWS | `us-east-1` |
| `FAILOVER_ENABLED` | Habilitar failover (fallback) | `true` |

## 🐳 Despliegue

### Docker Compose (Producción)
```bash
docker-compose -f docker-compose.prod.yml up -d
```

### Kubernetes
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: telco-switch
spec:
  replicas: 3
  selector:
    matchLabels:
      app: telco-switch
  template:
    metadata:
      labels:
        app: telco-switch
    spec:
      containers:
      - name: telco-switch
        image: telco-switch:latest
        ports:
        - containerPort: 3000
        envFrom:
        - configMapRef:
            name: telco-switch-config
        livenessProbe:
          httpGet:
            path: /health/live
            port: 3000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /health/ready
            port: 3000
          initialDelaySeconds: 5
          periodSeconds: 5
```

## 📊 Monitoreo

### Health Checks
- **Liveness**: `/health/live` - Verifica si la aplicación está viva
- **Readiness**: `/health/ready` - Verifica si puede aceptar tráfico
- **General**: `/health` - Información completa del estado

### Métricas Prometheus
- **Endpoint**: `GET /metrics` - Expone métricas en formato Prometheus
- **Métricas disponibles**:
  - `topup_total{provider}` - Total de recargas procesadas por proveedor
  - `topup_success_total{provider}` - Total de recargas exitosas por proveedor
  - `topup_failure_total{provider}` - Total de recargas fallidas por proveedor
  - `topup_duration_seconds{provider}` - Histograma de duración de procesamiento

### Logs
Los logs incluyen:
- Sanitización automática de números de teléfono (últimos 4 dígitos visibles)
- Niveles configurables (info, warn, error)
- Formato estructurado para análisis
- Información de transacciones y proveedores utilizados

## 🔒 Seguridad

- **Sanitización PII**: Números de teléfono enmascarados en logs
- **Validación de Entrada**: Validaciones estrictas en todos los endpoints
- **Gestión de Errores**: Sin fuga de información sensible
- **Configuración Segura**: Variables de entorno para credenciales

## 📜 Scripts Disponibles

- `npm run init:localstack` - Inicializa LocalStack con tabla de feature flags
- `npm run test:integration` - Ejecuta tests de integración con servicios externos

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📝 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para más detalles.

## 👥 Soporte

Para soporte técnico o preguntas:
- Crear un issue en GitHub
- Revisar la documentación en `/docs`
- Contactar al equipo de desarrollo
