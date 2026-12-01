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
- Maven 3.9+ and Java 21
- 8GB+ RAM recommended
- Ports 80, 3000, 5432, 6379, 9092-9094, 27017, 9200, 8080-8086 available

### Build the Stack (does not start containers)

**Step 1: Create the local environment file**
```bash
cp .env.example .env
```
Docker Compose reads the root `.env` automatically. It is ignored by Git; keep real credentials out of source control. The checked-in `.env.example` contains local demo values only.

**Step 2: Build all microservices with Maven**
```bash
export JAVA_HOME=/Library/Java/JavaVirtualMachines/temurin-21.jdk/Contents/Home  # macOS
# Or set JAVA_HOME to your Java 21 installation path

mvn clean test package
```

**Step 3: Build Docker images**
```bash
docker compose build
```

These build commands do not start containers or claim host ports. To launch the stack later, first check for port conflicts and adjust the published ports and `VITE_API_URL` in `.env`, then use:
```bash
docker compose up -d
```

**Verify all services are running:**
```bash
docker compose ps
```

You should see 16 containers running:
- **Microservices** (7): api-gateway, user-service, restaurant-menu-service, order-service, payment-service, delivery-tracking-service, notification-service
- **Infrastructure**: postgres, mongodb, redis, elasticsearch, zookeeper
- **Message Queue** (3-broker Kafka): kafka-1, kafka-2, kafka-3
- **Frontend**: React multi-portal UI
- **Load Balancer**: Nginx

Access the services:
- **Frontend**: http://localhost:3000
- **API Gateway**: http://localhost:8080
- **Nginx LB**: http://localhost:80
- **User Service**: http://localhost:8081
- **Restaurant Menu Service**: http://localhost:8082
- **Order Service**: http://localhost:8083
- **Payment Service**: http://localhost:8084
- **Delivery Tracking Service**: http://localhost:8085
- **Notification Service**: http://localhost:8086
- **PostgreSQL**: localhost:5432
- **MongoDB**: localhost:27017
- **Redis**: localhost:6379
- **Elasticsearch**: http://localhost:9200
- **Kafka Brokers**: localhost:9092, 9093, 9094
- **MinIO Console** (if enabled): http://localhost:9001

### Common Commands

**View logs of a specific service:**
```bash
docker compose logs -f [service-name]
# Examples:
docker compose logs -f api-gateway
docker compose logs -f user-service
docker compose logs -f order-service
```

**Stop all services (preserving data):**
```bash
docker compose stop
```

**Restart services:**
```bash
docker compose restart
```

**Stop and remove all containers/volumes (clears data):**
```bash
docker compose down -v
```

**Rebuild and restart a specific service:**
```bash
docker compose build [service-name]
docker compose up -d [service-name]
# Example:
docker compose build user-service
docker compose up -d user-service
```

**Rebuild with no cache (cleans old layers):**
```bash
docker compose build --no-cache
```

**Rebuild and restart entire stack:**
```bash
export JAVA_HOME=/Library/Java/JavaVirtualMachines/temurin-21.jdk/Contents/Home
mvn clean package -DskipTests
docker compose build --no-cache
docker compose down -v
docker compose up -d
```

## Development

### Build Images
Services are built from local Dockerfiles:
```bash
docker compose build
```

### Environment Variables
Compose reads the root `.env` and maps the required values into the relevant services. Copy `.env.example` to `.env` before building. Configure:

| Variables | Used for |
|---|---|
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_PORT` | PostgreSQL database and published host port |
| `MONGO_DB`, `MONGO_PORT` | MongoDB database and published host port |
| `REDIS_PORT`, `ELASTICSEARCH_PORT`, `ES_JAVA_OPTS` | Cache and search infrastructure |
| `KAFKA_1_PORT`, `KAFKA_2_PORT`, `KAFKA_3_PORT` | Published Kafka broker ports |
| `NGINX_PORT`, `API_GATEWAY_PORT`, `USER_SERVICE_PORT`, `RESTAURANT_SERVICE_PORT`, `ORDER_SERVICE_PORT`, `PAYMENT_SERVICE_PORT`, `DELIVERY_SERVICE_PORT`, `NOTIFICATION_SERVICE_PORT`, `FRONTEND_PORT` | Published application ports |
| `JWT_SECRET` | Shared signing key for gateway and user service; use a random key of at least 32 characters outside local demos |
| `USER_SERVICE_URI`, `RESTAURANT_SERVICE_URI`, `ORDER_SERVICE_URI`, `PAYMENT_SERVICE_URI`, `DELIVERY_SERVICE_URI`, `NOTIFICATION_SERVICE_URI` | Internal API gateway routes |
| `VITE_API_URL` | API URL embedded in the frontend image at build time |
| `STRIPE_WEBHOOK_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | Payment webhook configuration |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Razorpay API credentials; keep secrets only in the ignored local `.env` |

Compose builds backend database URLs using the database credentials and internal service names. The same `.env` is used by `docker-compose.infra.yml`. Rebuild the frontend image after changing `VITE_API_URL`. Changing `POSTGRES_PASSWORD` in `.env` does not update a password already stored in an existing PostgreSQL volume. Razorpay credentials are configured for the payment service, but its current checkout endpoint is simulated and does not create or verify live Razorpay orders. Never use demo secrets for production.

### Database Initialization
- PostgreSQL: SQL scripts in `infra/postgres/init.sql`
- MongoDB: JavaScript initialization in `infra/mongo/init-menus.js`

Initialization scripts run automatically only when their database volumes are first created. For an existing local database, rerun the idempotent seeds after starting the stack; adjust the database names/users if you changed them in `.env`:
```bash
docker exec -i food-postgres-postgis psql -v ON_ERROR_STOP=1 -U foodadmin -d food_delivery_db < infra/postgres/init.sql
docker exec -i food-mongodb mongosh food_menu_db < infra/mongo/init-menus.js
```

### Demo Login
The demo accounts use the password `demo123`:
- Customer: `kiran@mitaoe.ac.in`
- Restaurant owner: `owner@mitaoe.ac.in`
- Delivery partner: `rider@mitaoe.ac.in`
- Admin: `admin@mitaoe.ac.in`

If PostgreSQL was already initialized, its initialization script will not run again automatically. Applying it to the existing database updates the demo password hashes and adds the seeded restaurants, addresses, and coupons without adding users:
```bash
docker exec -i food-postgres-postgis psql -v ON_ERROR_STOP=1 -U foodadmin -d food_delivery_db < infra/postgres/init.sql
```
Rebuild and restart the frontend to pick up frontend changes:
```bash
docker compose build frontend
docker compose up -d frontend
```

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

## Implemented Workflows

- **Customer:** registration, restaurant/menu browsing, cart, promo preview, address selection, demo checkout, order history, and eligible order cancellation.
- **Restaurant:** order queue/status updates and menu availability management.
- **Delivery:** available job list, job claiming, GPS location updates, and delivery completion.
- **Admin:** account/order/restaurant summaries, restaurant verification, order status controls, and recent activity.

The demo accounts use password `demo123`. Additional restaurant, address, coupon, and menu records are seeded without adding demo users.

Build verification runs Maven and the frontend production build. Container startup/deployment is a separate step; check host-port availability before launching the stack.

## Notes
- Kafka is configured with replication factor 3 and min in-sync replicas of 2 for durability
- PostgreSQL has health checks enabled for reliable service startup ordering
- All data persists in Docker volumes across restarts
- Secrets in this compose file are for **development only** — use Docker Secrets or environment files for production
