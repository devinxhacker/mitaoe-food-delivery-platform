# MITAOE Food Delivery Platform

A microservices-based food delivery platform built with Spring Boot, Kafka, and PostgreSQL, orchestrated via Docker Compose.

## Architecture Overview

### Edge & Load Balancing
- **Nginx Load Balancer** (port 80): Routes traffic to API Gateway and Frontend

### API Gateway & Services
- **API Gateway** (port 8080): Central entry point for all client requests
- **User Service** (port 8081): User authentication and profile management
- **Restaurant Menu Service** (port 8082): Restaurant catalog and menu management
- **Order Service** (port 8083): Order processing and tracking
- **Payment Service** (port 8084): Payment processing (Stripe, Razorpay)
- **Delivery Tracking Service** (port 8085): Real-time delivery tracking
- **Notification Service** (port 8086): Email and push notifications

### Data & Storage Layer
- **PostgreSQL 16 PostGIS** (port 5432): Primary relational database with geospatial support
- **MongoDB 7.0** (port 27017): Document store for menu data
- **Redis 7.4** (port 6379): In-memory cache and session storage
- **Elasticsearch 8.15.2** (port 9200): Full-text search for restaurant/menu discovery
- **MinIO** (ports 9000, 9001): S3-compatible object storage for images/assets

### Message Queue
- **Apache Kafka Cluster** (3-broker, RF=3):
  - Zookeeper (coordination)
  - Kafka-1 (port 9092)
  - Kafka-2 (port 9093)
  - Kafka-3 (port 9094)
- Used for asynchronous order, payment, and delivery events

### Frontend
- **React Frontend** (port 3000): Unified 4-portal application (customer, restaurant, delivery, admin)

## Quick Start

### Prerequisites
- Docker Desktop (or Docker + Docker Compose v2+)
- 8GB+ RAM recommended
- Ports 80, 3000, 5432, 6379, 9092-9094, 27017, 9200, 9000-9001 available

### Launch the Stack
```bash
docker compose up -d
```

Access the services:
- **Frontend**: http://localhost:3000
- **API Gateway**: http://localhost:8080
- **Nginx LB**: http://localhost:80
- **PostgreSQL**: localhost:5432
- **MongoDB**: localhost:27017
- **Redis**: localhost:6379
- **Elasticsearch**: http://localhost:9200
- **MinIO Console**: http://localhost:9001 (minioadmin / minioadmin123)
- **Kafka Brokers**: localhost:9092, 9093, 9094

### View Logs
```bash
docker compose logs -f [service-name]
```

### Stop the Stack
```bash
docker compose down
```

## Development

### Build Images
Services are built from local Dockerfiles:
```bash
docker compose build
```

### Environment Variables
Key secrets (defined in compose):
- `JWT_SECRET`: JWT signing key
- `SPRING_DATASOURCE_PASSWORD`: PostgreSQL password
- `STRIPE_WEBHOOK_SECRET`: Stripe webhook signing secret
- `RAZORPAY_WEBHOOK_SECRET`: Razorpay webhook signing secret
- `MINIO_ROOT_USER` / `MINIO_ROOT_PASSWORD`: MinIO credentials

### Database Initialization
- PostgreSQL: SQL scripts in `infra/postgres/init.sql`
- MongoDB: JavaScript initialization in `infra/mongo/init-menus.js`

### Networking
All services communicate via the `food-net` bridge network. Service discovery by container name (e.g., `http://user-service:8081`).

## Project Structure
```
.
├── api-gateway/               # Spring Boot API Gateway
├── user-service/              # User management microservice
├── restaurant-menu-service/   # Menu and restaurant catalog
├── order-service/             # Order processing
├── payment-service/           # Payment handling
├── delivery-tracking-service/ # Delivery tracking
├── notification-service/      # Notifications
├── frontend/                  # React multi-portal UI
├── infra/                     # Infrastructure configs
│   ├── postgres/              # PostgreSQL init scripts
│   └── mongo/                 # MongoDB init scripts
├── nginx/                     # Nginx load balancer config
└── docker-compose.yml         # Service orchestration
```

## Notes
- Kafka is configured with replication factor 3 and min in-sync replicas of 2 for durability
- PostgreSQL has health checks enabled for reliable service startup ordering
- All data persists in Docker volumes across restarts
- Secrets in this compose file are for **development only** — use Docker Secrets or environment files for production
