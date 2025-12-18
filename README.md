# FlowBridge

## Descripción

Plataforma de integraciones empresariales basada en workflows visuales que permite automatizar procesos mediante la conexión de diferentes servicios y sistemas. El sistema proporciona un editor visual de flujos de trabajo donde los usuarios pueden crear, configurar y ejecutar integraciones complejas sin necesidad de programación.

## Propósito

Esta plataforma está diseñada para:

- Automatizar procesos empresariales mediante workflows configurables
- Integrar múltiples sistemas y servicios (APIs, bases de datos, servicios en la nube, email, etc.)
- Reducir la necesidad de desarrollo personalizado para integraciones comunes
- Centralizar la gestión de credenciales y variables de entorno
- Proporcionar visibilidad y control sobre las ejecuciones mediante logs y estadísticas
- Permitir la ejecución de workflows mediante webhooks, programación temporal o ejecución manual

## Funcionalidades Principales

### Editor Visual de Workflows

- Interfaz gráfica para crear workflows mediante nodos y conexiones
- Tipos de nodos: triggers (Webhook, Email, Programado), acciones (Base de Datos, API REST, Email, Archivo, Cloud Storage, Servidor, Chat, E-commerce, Pagos, Analytics), transformaciones (Transformar Datos, Filtrar, Validar)
- Configuración individual de cada nodo mediante formularios dinámicos
- Validación de esquemas mediante JSON Schema
- Plantillas predefinidas de workflows
- Sistema de versionado de workflows

### Gestión de Credenciales

- Almacenamiento seguro de credenciales para diferentes tipos de servicios
- Tipos soportados: API REST, Base de Datos (MySQL, PostgreSQL, MongoDB, SQLite), Email (SMTP), Cloud Storage (AWS, GCP, Azure), Webhook, Chat (Slack, Discord, Teams), E-commerce (Shopify, WooCommerce, Magento), Pagos
- Encriptación de datos sensibles
- Reutilización de credenciales en múltiples workflows

### Variables Globales

- Sistema de variables globales reutilizables
- Tipos soportados: string, number, boolean, JSON
- Interpolación de variables en configuraciones mediante sintaxis {{variable}}
- Gestión centralizada de valores configurables

### Ejecución de Workflows

- Ejecución manual desde la interfaz
- Ejecución mediante webhooks HTTP
- Programación temporal (minutely, hourly, daily, weekly)
- Ejecución secuencial de nodos con ordenamiento topológico
- Manejo de errores y rollback
- Modo debug con breakpoints
- Resultados detallados por nodo

### Logs y Monitoreo

- Registro completo de todas las ejecuciones
- Filtrado por workflow, estado y fecha
- Métricas de rendimiento (duración, tasa de éxito)
- Estadísticas agregadas (total de ejecuciones, workflows activos, tasa de éxito global)
- Visualización de resultados y errores por nodo

### API REST

- Endpoints para gestión de workflows (CRUD)
- Endpoints para ejecución de workflows
- Endpoints para gestión de credenciales
- Endpoints para gestión de variables
- Endpoints para webhooks dinámicos
- Endpoints para programación de tareas
- Endpoints para consulta de logs y estadísticas

## Tecnologías

- **Frontend**: Next.js 14, React 18, TypeScript
- **UI Components**: Radix UI, Tailwind CSS
- **Backend**: Next.js API Routes
- **Almacenamiento**: Sistema de archivos JSON (workflows.json, logs.json)
- **Validación**: JSON Schema

## Estructura del Proyecto

```
integraciones/
├── app/
│   ├── api/              # Endpoints de la API REST
│   │   ├── credentials/  # Gestión de credenciales
│   │   ├── logs/         # Consulta de logs
│   │   ├── scheduler/    # Programación de workflows
│   │   ├── stats/        # Estadísticas
│   │   ├── variables/    # Gestión de variables
│   │   ├── webhook/      # Webhooks dinámicos
│   │   └── workflows/    # Gestión de workflows
│   ├── page.tsx          # Interfaz principal del editor
│   └── layout.tsx        # Layout de la aplicación
├── components/
│   └── ui/               # Componentes de UI reutilizables
├── data/                 # Archivos de almacenamiento JSON
├── lib/
│   ├── credentials.ts    # Lógica de credenciales
│   ├── storage.ts        # Persistencia de datos
│   ├── types.ts          # Definiciones TypeScript
│   ├── variables.ts      # Gestión de variables
│   ├── workflow-executor.ts    # Motor de ejecución
│   ├── workflow-templates.ts   # Plantillas
│   ├── workflow-utils.ts       # Utilidades
│   └── workflow-versions.ts    # Versionado
└── package.json
```

## Instalación

```bash
npm install
npm run dev
```

La aplicación estará disponible en `http://localhost:3000`

## Mejoras Pendientes para Optimización

### Persistencia y Escalabilidad

- Migrar de almacenamiento en archivos JSON a base de datos (PostgreSQL, MongoDB)
- Implementar índices para consultas eficientes de logs y workflows
- Agregar paginación en endpoints de logs y workflows
- Implementar caché para workflows frecuentemente ejecutados
- Agregar compresión de logs antiguos

### Seguridad

- Implementar autenticación y autorización (JWT, OAuth2)
- Encriptar credenciales almacenadas (AES-256)
- Implementar rotación de credenciales
- Agregar rate limiting en endpoints públicos
- Validar y sanitizar todas las entradas de usuario
- Implementar CSRF protection
- Agregar logging de auditoría para acciones sensibles

### Rendimiento

- Implementar cola de trabajos (Bull, RabbitMQ) para ejecuciones asíncronas
- Agregar workers separados para procesamiento pesado
- Implementar retry automático con backoff exponencial
- Agregar timeouts configurables por nodo
- Optimizar el ordenamiento topológico de nodos
- Implementar ejecución paralela de nodos independientes

### Funcionalidades

- Agregar nodos condicionales (if/else, switch)
- Implementar loops y iteraciones sobre arrays
- Agregar nodos de espera y delay
- Implementar sub-workflows reutilizables
- Agregar notificaciones en tiempo real (WebSockets)
- Implementar dashboard de métricas en tiempo real
- Agregar exportación/importación de workflows (JSON, YAML)
- Implementar testing unitario de workflows
- Agregar validación de workflows antes de guardar
- Implementar rollback automático en caso de error

### Programación

- Reemplazar setInterval por sistema de cron jobs robusto (node-cron, agenda)
- Agregar soporte para expresiones cron personalizadas
- Implementar persistencia de trabajos programados
- Agregar notificaciones de fallos en trabajos programados
- Implementar ejecución única distribuida (evitar duplicados en múltiples instancias)

### Monitoreo y Observabilidad

- Integrar sistema de logging estructurado (Winston, Pino)
- Agregar métricas (Prometheus, StatsD)
- Implementar tracing distribuido
- Agregar alertas configurables (email, webhook, Slack)
- Implementar health checks
- Agregar métricas de rendimiento por nodo

### UI/UX

- Agregar búsqueda y filtros avanzados en lista de workflows
- Implementar atajos de teclado
- Agregar modo oscuro
- Mejorar la visualización de logs grandes
- Agregar visualización de flujo de datos entre nodos
- Implementar historial de cambios (undo/redo)
- Agregar colaboración en tiempo real (edición simultánea)

### Testing

- Agregar tests unitarios para funciones críticas
- Implementar tests de integración para workflows
- Agregar tests end-to-end para flujos completos
- Implementar tests de carga y rendimiento

### Documentación

- Agregar documentación de API (OpenAPI/Swagger)
- Crear guías de usuario
- Documentar tipos de nodos y configuraciones
- Agregar ejemplos de workflows comunes

---

# Pekka Soft - Integration Platform

## Description

Enterprise integration platform based on visual workflows that enables process automation through the connection of different services and systems. The system provides a visual workflow editor where users can create, configure, and execute complex integrations without programming.

## Purpose

This platform is designed to:

- Automate business processes through configurable workflows
- Integrate multiple systems and services (APIs, databases, cloud services, email, etc.)
- Reduce the need for custom development for common integrations
- Centralize credential and environment variable management
- Provide visibility and control over executions through logs and statistics
- Enable workflow execution via webhooks, scheduling, or manual execution

## Main Features

### Visual Workflow Editor

- Graphical interface to create workflows using nodes and connections
- Node types: triggers (Webhook, Email, Scheduled), actions (Database, REST API, Email, File, Cloud Storage, Server, Chat, E-commerce, Payments, Analytics), transformations (Transform Data, Filter, Validate)
- Individual configuration of each node through dynamic forms
- Schema validation using JSON Schema
- Predefined workflow templates
- Workflow versioning system

### Credential Management

- Secure storage of credentials for different service types
- Supported types: REST API, Database (MySQL, PostgreSQL, MongoDB, SQLite), Email (SMTP), Cloud Storage (AWS, GCP, Azure), Webhook, Chat (Slack, Discord, Teams), E-commerce (Shopify, WooCommerce, Magento), Payments
- Encryption of sensitive data
- Reuse of credentials across multiple workflows

### Global Variables

- System of reusable global variables
- Supported types: string, number, boolean, JSON
- Variable interpolation in configurations using {{variable}} syntax
- Centralized management of configurable values

### Workflow Execution

- Manual execution from the interface
- Execution via HTTP webhooks
- Temporal scheduling (minutely, hourly, daily, weekly)
- Sequential node execution with topological ordering
- Error handling and rollback
- Debug mode with breakpoints
- Detailed results per node

### Logs and Monitoring

- Complete logging of all executions
- Filtering by workflow, status, and date
- Performance metrics (duration, success rate)
- Aggregated statistics (total executions, active workflows, global success rate)
- Visualization of results and errors per node

### REST API

- Endpoints for workflow management (CRUD)
- Endpoints for workflow execution
- Endpoints for credential management
- Endpoints for variable management
- Endpoints for dynamic webhooks
- Endpoints for task scheduling
- Endpoints for log and statistics queries

## Technologies

- **Frontend**: Next.js 14, React 18, TypeScript
- **UI Components**: Radix UI, Tailwind CSS
- **Backend**: Next.js API Routes
- **Storage**: JSON file system (workflows.json, logs.json)
- **Validation**: JSON Schema

## Project Structure

```
integraciones/
├── app/
│   ├── api/              # REST API endpoints
│   │   ├── credentials/  # Credential management
│   │   ├── logs/         # Log queries
│   │   ├── scheduler/    # Workflow scheduling
│   │   ├── stats/        # Statistics
│   │   ├── variables/    # Variable management
│   │   ├── webhook/      # Dynamic webhooks
│   │   └── workflows/    # Workflow management
│   ├── page.tsx          # Main editor interface
│   └── layout.tsx        # Application layout
├── components/
│   └── ui/               # Reusable UI components
├── data/                 # JSON storage files
├── lib/
│   ├── credentials.ts    # Credential logic
│   ├── storage.ts        # Data persistence
│   ├── types.ts          # TypeScript definitions
│   ├── variables.ts      # Variable management
│   ├── workflow-executor.ts    # Execution engine
│   ├── workflow-templates.ts   # Templates
│   ├── workflow-utils.ts       # Utilities
│   └── workflow-versions.ts    # Versioning
└── package.json
```

## Installation

```bash
npm install
npm run dev
```

The application will be available at `http://localhost:3000`

## Pending Improvements for Optimization

### Persistence and Scalability

- Migrate from JSON file storage to database (PostgreSQL, MongoDB)
- Implement indexes for efficient log and workflow queries
- Add pagination to log and workflow endpoints
- Implement caching for frequently executed workflows
- Add compression for old logs

### Security

- Implement authentication and authorization (JWT, OAuth2)
- Encrypt stored credentials (AES-256)
- Implement credential rotation
- Add rate limiting on public endpoints
- Validate and sanitize all user inputs
- Implement CSRF protection
- Add audit logging for sensitive actions

### Performance

- Implement job queue (Bull, RabbitMQ) for asynchronous executions
- Add separate workers for heavy processing
- Implement automatic retry with exponential backoff
- Add configurable timeouts per node
- Optimize topological node ordering
- Implement parallel execution of independent nodes

### Features

- Add conditional nodes (if/else, switch)
- Implement loops and iterations over arrays
- Add wait and delay nodes
- Implement reusable sub-workflows
- Add real-time notifications (WebSockets)
- Implement real-time metrics dashboard
- Add workflow export/import (JSON, YAML)
- Implement unit testing of workflows
- Add workflow validation before saving
- Implement automatic rollback on error

### Scheduling

- Replace setInterval with robust cron job system (node-cron, agenda)
- Add support for custom cron expressions
- Implement persistence of scheduled jobs
- Add notifications for scheduled job failures
- Implement distributed single execution (avoid duplicates in multiple instances)

### Monitoring and Observability

- Integrate structured logging system (Winston, Pino)
- Add metrics (Prometheus, StatsD)
- Implement distributed tracing
- Add configurable alerts (email, webhook, Slack)
- Implement health checks
- Add performance metrics per node

### UI/UX

- Add search and advanced filters in workflow list
- Implement keyboard shortcuts
- Add dark mode
- Improve visualization of large logs
- Add data flow visualization between nodes
- Implement change history (undo/redo)
- Add real-time collaboration (simultaneous editing)

### Testing

- Add unit tests for critical functions
- Implement integration tests for workflows
- Add end-to-end tests for complete flows
- Implement load and performance tests

### Documentation

- Add API documentation (OpenAPI/Swagger)
- Create user guides
- Document node types and configurations
- Add examples of common workflows

