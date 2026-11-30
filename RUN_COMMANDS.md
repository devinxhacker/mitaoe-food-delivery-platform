# MITAOE Food Delivery Platform - Quick Run Commands

## 🚀 Initial Setup (One-Time)

### 1. Build all microservices with Maven
```bash
# Set Java 21 environment (macOS example - adjust path for your OS)
export JAVA_HOME=/Library/Java/JavaVirtualMachines/temurin-21.jdk/Contents/Home

# Build all Maven modules and create executable JARs
mvn clean package -DskipTests
```

### 2. Build Docker images
```bash
docker compose build
```

### 3. Start the entire stack
```bash
docker compose up -d
```

### 4. Verify all services are running
```bash
docker compose ps
```

Expected: 16 containers running (7 microservices + 9 infrastructure services)

---

## 📊 Service Access URLs

### Microservices
- **API Gateway**: http://localhost:8080
- **User Service**: http://localhost:8081  
- **Restaurant Menu Service**: http://localhost:8082
- **Order Service**: http://localhost:8083
- **Payment Service**: http://localhost:8084
- **Delivery Tracking Service**: http://localhost:8085
- **Notification Service**: http://localhost:8086

### Frontend & UI
- **React App**: http://localhost:3000
- **Nginx Load Balancer**: http://localhost:80

### Databases & Storage
- **PostgreSQL**: localhost:5432 (foodadmin / foodpassword)
- **MongoDB**: localhost:27017
- **Redis**: localhost:6379
- **Elasticsearch**: http://localhost:9200
- **Kafka Brokers**: localhost:9092, 9093, 9094
- **MinIO Console**: http://localhost:9001 (minioadmin / minioadmin123) [if enabled]

---

## 🔍 Useful Commands

### View Logs
```bash
# View logs for a specific service (follow mode)
docker compose logs -f [service-name]

# Examples:
docker compose logs -f api-gateway
docker compose logs -f user-service
docker compose logs -f order-service
docker compose logs -f postgres

# View all logs (last 50 lines)
docker compose logs --tail=50
```

### Stop & Start Services
```bash
# Stop all services (keep data)
docker compose stop

# Start services again
docker compose start

# Restart all services
docker compose restart

# Restart a specific service
docker compose restart user-service
```

### Rebuild & Restart
```bash
# Rebuild a specific service's Docker image
docker compose build [service-name]

# Rebuild all images
docker compose build

# Rebuild without using cache (clean build)
docker compose build --no-cache

# Rebuild and restart a service
docker compose up -d --build [service-name]
```

### Full Stack Rebuild & Restart
```bash
# 1. Set Java 21
export JAVA_HOME=/Library/Java/JavaVirtualMachines/temurin-21.jdk/Contents/Home

# 2. Rebuild Maven modules
mvn clean package -DskipTests

# 3. Rebuild Docker images (no cache)
docker compose build --no-cache

# 4. Stop and remove old containers/volumes
docker compose down -v

# 5. Start fresh stack
docker compose up -d

# 6. Verify all running
docker compose ps
```

### Stop & Clean Everything
```bash
# Stop and remove containers, volumes, networks
docker compose down -v

# Also remove dangling images
docker image prune -f
```

### Database Initialization
```bash
# PostgreSQL is initialized automatically with scripts from infra/postgres/init.sql
# MongoDB is initialized automatically with scripts from infra/mongo/init-menus.js

# To re-initialize databases (removes data):
docker compose down -v
docker compose up -d
```

---

## 🐛 Debugging

### Check service health
```bash
# See all running containers and their status
docker compose ps

# See all containers including stopped ones
docker compose ps -a
```

### View service logs and errors
```bash
# View latest logs for a service
docker compose logs [service-name]

# Follow logs in real-time
docker compose logs -f [service-name]

# Show last 100 lines
docker compose logs --tail=100 [service-name]
```

### Inspect running containers
```bash
# Get detailed info about a container
docker inspect [container-name]

# Check resource usage
docker stats

# Execute command inside container
docker exec [container-name] [command]

# Example: Check PostgreSQL connection
docker exec food-postgres-postgis psql -U foodadmin -d food_delivery_db -c "SELECT version();"
```

### Network debugging
```bash
# List all Docker networks
docker network ls

# Inspect the food delivery network
docker network inspect mitaoe-food-delivery-platform_food-net

# Test connectivity between services
docker exec food-api-gateway ping user-service
```

---

## 📦 Available Services & Ports Reference

| Service | Port | Type | Status |
|---------|------|------|--------|
| Nginx LB | 80 | Frontend | Running |
| API Gateway | 8080 | Microservice | Running |
| User Service | 8081 | Microservice | Running |
| Restaurant Service | 8082 | Microservice | Running |
| Order Service | 8083 | Microservice | Running |
| Payment Service | 8084 | Microservice | Running |
| Delivery Service | 8085 | Microservice | Running |
| Notification Service | 8086 | Microservice | Running |
| React Frontend | 3000 | UI | Running |
| PostgreSQL | 5432 | Database | Running |
| MongoDB | 27017 | Database | Running |
| Redis | 6379 | Cache | Running |
| Elasticsearch | 9200 | Search | Running |
| Kafka-1 | 9092 | Message Queue | Running |
| Kafka-2 | 9093 | Message Queue | Running |
| Kafka-3 | 9094 | Message Queue | Running |
| Zookeeper | 2181 | Coordination | Running |
| MinIO | 9000 | Storage | (Optional) |
| MinIO Console | 9001 | UI | (Optional) |

---

## ⚙️ Environment Setup

### For macOS
```bash
export JAVA_HOME=/Library/Java/JavaVirtualMachines/temurin-21.jdk/Contents/Home
```

### For Linux
```bash
export JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64
```

### For Windows (PowerShell)
```powershell
$env:JAVA_HOME = "C:\Program Files\OpenJDK\jdk-21"
```

---

## 🔧 Key Configuration Files

- **docker-compose.yml**: Main orchestration file (all services, networks, volumes)
- **pom.xml**: Maven parent POM with Spring Boot configuration
- **[service]/Dockerfile**: Individual service build configurations
- **infra/postgres/init.sql**: PostgreSQL initialization scripts
- **infra/mongo/init-menus.js**: MongoDB initialization scripts
- **nginx/nginx.conf**: Nginx load balancer configuration

---

## 📝 Notes

- All microservices are Spring Boot applications running Java 21
- Kafka cluster uses 3 brokers with replication factor 3 for high availability
- PostgreSQL has health checks for reliable startup ordering
- All data persists in Docker volumes across container restarts
- Secrets/credentials shown here are for **development only**
- Use Docker Secrets or environment files for production deployments

---

## 🆘 Common Issues & Solutions

### Services won't start
- Ensure Java 21 is installed and JAVA_HOME is set
- Check that required ports are available
- Run `mvn clean package -DskipTests` first to build JARs
- Check logs: `docker compose logs [service-name]`

### Docker images not found
- Run `docker compose build` to build all images
- Use `docker images` to verify images exist

### Database connection errors
- Wait 10-15 seconds for PostgreSQL to start and be healthy
- Check: `docker compose logs postgres`
- Verify credentials in docker-compose.yml

### Out of memory errors
- Increase Docker Desktop memory allocation (Settings → Resources)
- Recommended: 8GB or more

### Port conflicts
- Check which process is using the port: `lsof -i :[port-number]`
- Stop conflicting services or change ports in docker-compose.yml
