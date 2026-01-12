# TelcoSwitch - Microservicio de Recargas Telefónicas

[![NestJS](https://img.shields.io/badge/NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)](https://nestjs.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![DynamoDB](https://img.shields.io/badge/Amazon_DynamoDB-4053D6?style=for-the-badge&logo=Amazon%20DynamoDB&logoColor=white)](https://aws.amazon.com/dynamodb/)
[![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

Microservicio de recargas telefónicas desarrollado con NestJS bajo Arquitectura Hexagonal, diseñado para entornos de producción en la nube (AWS-like).

## 🚀 Características

- **Arquitectura Hexagonal**: Separación clara entre dominio, aplicación e infraestructura
- **Failover Inteligente**: Soporte para múltiples proveedores con conmutación automática
- **Feature Flags Dinámicas**: Control de funcionalidades via DynamoDB
- **Validación Robusta**: Validaciones de entrada con class-validator
- **Logging Seguro**: Sanitización automática de datos sensibles (PII)
- **Health Checks**: Endpoints de monitoreo para Kubernetes/Docker
- **Docker Ready**: Configuración completa para despliegue en contenedores
- **TypeORM**: Persistencia con PostgreSQL y manejo de precisión decimal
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

### 5. Ejecutar migraciones (si aplica)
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

### Health Checks
- `GET /health` - Estado general del servicio
- `GET /health/ready` - Verificación de readiness
- `GET /health/live` - Verificación de liveness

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

### Cobertura
```bash
npm run test:cov
```

## 🏗️ Arquitectura

```
src/
├── common/                    # Utilidades compartidas
│   ├── filters/              # Filtros globales de excepciones
│   ├── interceptors/         # Interceptores de logging
│   └── services/             # Servicios comunes
├── config/                   # Configuración centralizada
├── topup/                    # Módulo principal
│   ├── domain/               # Lógica de dominio
│   │   ├── entities/         # Entidades de dominio
│   │   └── exceptions/       # Excepciones de dominio
│   ├── application/          # Casos de uso
│   │   ├── ports/            # Interfaces (puertos)
│   │   └── use-cases/        # Casos de uso
│   └── infrastructure/       # Adaptadores externos
│       ├── adapters/         # Adaptadores de proveedores/repos
│       ├── controllers/      # Controladores REST
│       ├── dtos/             # Data Transfer Objects
│       └── services/         # Servicios de infraestructura
└── main.ts                   # Punto de entrada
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
| `FAILOVER_ENABLED` | Habilitar failover | `true` |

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

### Logs
Los logs incluyen:
- Sanitización automática de números de teléfono
- Niveles configurables (info, warn, error)
- Formato estructurado para análisis

## 🔒 Seguridad

- **Sanitización PII**: Números de teléfono enmascarados en logs
- **Validación de Entrada**: Validaciones estrictas en todos los endpoints
- **Gestión de Errores**: Sin fuga de información sensible
- **Configuración Segura**: Variables de entorno para credenciales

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

## Project setup

```bash
$ npm install
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ npm install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
