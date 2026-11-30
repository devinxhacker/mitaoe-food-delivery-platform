# MITAOE Food Delivery Platform - Complete Setup & Run Guide

## 🎯 Project Status: ✅ FULLY OPERATIONAL

All microservices, databases, and frontend are built, containerized, and running with complete dummy data.

---

## 🚀 Quick Start (60 seconds)

### **Option 1: Automated Startup Script**
```bash
bash startup.sh
```
This runs everything in one command.

### **Option 2: Manual Step-by-Step**

#### Step 1: Set Java 21 Environment
```bash
# macOS
export JAVA_HOME=/Library/Java/JavaVirtualMachines/temurin-21.jdk/Contents/Home

# Linux
export JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64

# Windows (PowerShell)
$env:JAVA_HOME = "C:\Program Files\OpenJDK\jdk-21"
```

#### Step 2: Build Microservices
```bash
mvn clean package -DskipTests
```

#### Step 3: Build & Start Docker Stack
```bash
docker compose build --no-cache
docker compose up -d
```

#### Step 4: Populate Databases (Wait 15s for PostgreSQL to be healthy)
```bash
sleep 15
bash populate-db.sh
```

#### Step 5: Verify All Services Running
```bash
docker compose ps
```
✅ You should see 16 containers all with "Up" status.

---

## 🔐 Login Credentials

### Demo Accounts (All use password: `demo123`)

| Role | Email | Password | Portal |
|------|-------|----------|--------|
| **Customer** | kiran@mitaoe.com | demo123 | Customer App |
| **Restaurant Owner** | ashok.desai@sahyadri.com | demo123 | Kitchen Display |
| **Delivery Partner** | uday.sapate@delivery.com | demo123 | Rider App |
| **Admin** | admin@mitaoe.com | demo123 | Admin Dashboard |

---

## 🌐 Access URLs

| Service | URL | Port |
|---------|-----|------|
| **Frontend** | http://localhost:3000 | 3000 |
| **API Gateway** | http://localhost:8080 | 8080 |
| **User Service** | http://localhost:8081 | 8081 |
| **Restaurant Service** | http://localhost:8082 | 8082 |
| **Order Service** | http://localhost:8083 | 8083 |
| **Payment Service** | http://localhost:8084 | 8084 |
| **Delivery Service** | http://localhost:8085 | 8085 |
| **Notification Service** | http://localhost:8086 | 8086 |
| **PostgreSQL** | localhost:5432 | 5432 |
| **MongoDB** | localhost:27017 | 27017 |
| **Redis** | localhost:6379 | 6379 |
| **Elasticsearch** | http://localhost:9200 | 9200 |
| **Kafka Brokers** | localhost:9092,9093,9094 | 9092-9094 |
| **Nginx LB** | http://localhost:80 | 80 |

---

## 📊 Database Access

### PostgreSQL
```bash
# Connect to PostgreSQL
docker exec -it food-postgres-postgis psql -U foodadmin -d food_delivery_db

# View tables
\dt

# Count users
SELECT COUNT(*) FROM users;

# Count restaurants
SELECT COUNT(*) FROM restaurants;

# View sample restaurant
SELECT name, cuisine, avg_rating FROM restaurants LIMIT 5;
```

### MongoDB
```bash
# Connect to MongoDB
docker exec -it food-mongodb mongosh food_menu_db

# Count restaurants
db.restaurants.countDocuments()

# View sample restaurant
db.restaurants.findOne()

# Search menu items
db.menu_items.find({ name: { $regex: "Butter" } })
```

### Redis
```bash
# Connect to Redis
docker exec -it food-redis redis-cli

# View all keys
KEYS *

# Get session data
GET session:key
```

---

## 🛠️ Common Operations

### View Service Logs
```bash
# View all logs
docker compose logs -f

# View specific service logs
docker compose logs -f api-gateway
docker compose logs -f user-service
docker compose logs -f order-service

# View last 100 lines
docker compose logs --tail=100 order-service

# View logs with timestamps
docker compose logs -f --timestamps user-service
```

### Stop & Start Services

#### Stop (Keep Data)
```bash
docker compose stop
```

#### Start Again
```bash
docker compose start
```

#### Restart All Services
```bash
docker compose restart
```

#### Stop & Remove Everything (Delete Data)
```bash
docker compose down -v
```

### Rebuild & Restart Individual Service
```bash
# Rebuild service image
docker compose build user-service

# Restart service
docker compose up -d user-service

# Or both together
docker compose up -d --build user-service
```

### Full Stack Rebuild & Restart
```bash
# 1. Set Java 21
export JAVA_HOME=/Library/Java/JavaVirtualMachines/temurin-21.jdk/Contents/Home

# 2. Build Maven modules
mvn clean package -DskipTests

# 3. Rebuild Docker images (no cache)
docker compose build --no-cache

# 4. Full restart
docker compose down -v
docker compose up -d

# 5. Wait and populate databases
sleep 15
bash populate-db.sh
```

---

## 🔍 Debugging & Troubleshooting

### Check Service Health
```bash
# View all containers and status
docker compose ps

# View detailed stats
docker stats

# Check specific container
docker inspect food-api-gateway
```

### View Application Logs
```bash
# Real-time logs
docker compose logs -f [service-name]

# Example: View API Gateway logs
docker compose logs -f api-gateway

# Example: View Order Service logs
docker compose logs -f order-service

# Example: View User Service logs
docker compose logs -f user-service
```

### Check Network Connectivity
```bash
# Verify service discovery
docker exec food-api-gateway ping user-service

# Check port availability
docker exec food-api-gateway curl -s http://user-service:8081/health

# Verify Kafka connectivity
docker exec food-order-service ping kafka-1
```

### Database Connectivity

#### PostgreSQL
```bash
# Test connection
docker exec food-postgres-postgis pg_isready -U foodadmin

# View database size
docker exec food-postgres-postgis psql -U foodadmin -d food_delivery_db -c "SELECT pg_size_pretty(pg_database_size('food_delivery_db'));"
```

#### MongoDB
```bash
# Test connection
docker exec food-mongodb mongosh admin --eval "db.adminCommand('ping')"

# View database stats
docker exec food-mongodb mongosh food_menu_db --eval "db.stats()"
```

---

## 📁 Project Structure

```
.
├── api-gateway/                    # Spring Cloud Gateway
├── user-service/                   # User auth & profiles
├── restaurant-menu-service/        # Menu catalog
├── order-service/                  # Order processing (Kafka saga)
├── payment-service/                # Payment handling (Stripe/Razorpay)
├── delivery-tracking-service/      # Real-time tracking
├── notification-service/           # Email/Push notifications
├── common-core/                    # Shared DTOs & utilities
├── frontend/                       # React multi-portal app
├── nginx/                          # Load balancer config
├── infra/                          # Infrastructure configs
│   ├── postgres/                   # PostgreSQL init scripts
│   └── mongo/                      # MongoDB init scripts
├── docker-compose.yml              # Service orchestration
├── pom.xml                         # Maven parent POM
├── populate-db.sh                  # Database seed script
├── startup.sh                      # Automated startup script
└── README.md                       # This file
```

---

## 🗄️ Database Schema

### PostgreSQL (users, orders, payments, etc.)

**Tables:**
- `users` - All user accounts (customers, restaurant owners, delivery partners, admins)
- `customers` - Customer profile data
- `addresses` - Delivery addresses
- `restaurants` - Restaurant information
- `restaurant_owners` - Owner details
- `delivery_partners` - Rider information
- `orders` - Customer orders
- `order_items` - Items in orders
- `payments` - Payment records
- `deliveries` - Delivery tracking
- `reviews` - Customer reviews

### MongoDB (menu data, search documents)

**Collections:**
- `restaurants` - Denormalized restaurant data for search
- `menu_items` - Menu items with search tags

### Redis

**Usage:**
- Session storage
- Order caching
- Rate limiting
- Real-time notifications

### Elasticsearch

**Purpose:**
- Full-text search for restaurants and menu items

### Kafka

**Topics (3-broker cluster, RF=3):**
- `order.placed` - New order events
- `order.paid` - Payment confirmation
- `order.accepted` - Restaurant acceptance
- `order.ready` - Order ready for pickup
- `order.picked_up` - Rider collected order
- `order.delivered` - Delivery complete
- `payment.completed` - Payment success
- `payment.failed` - Payment failure
- `driver.assigned` - Driver assignment
- `notification.email` - Email events

---

## 🧪 Testing

### Manual API Testing

#### Create Order
```bash
curl -X POST http://localhost:8080/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "custId": "11111111-1111-1111-1111-111111111111",
    "restId": "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
    "items": [
      {"itemId": "cccccccc-cccc-cccc-cccc-cccccccccccc", "qty": 2}
    ]
  }'
```

#### Get Restaurants
```bash
curl http://localhost:8080/api/restaurants
```

#### Get Menu Items
```bash
curl http://localhost:8080/api/menus/bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb
```

---

## 📈 Performance Monitoring

### Docker Resource Usage
```bash
# Real-time stats
docker stats

# Specific service
docker stats food-api-gateway

# Memory usage
docker stats --no-stream
```

### Database Performance

#### PostgreSQL
```bash
# Active connections
docker exec food-postgres-postgis psql -U foodadmin -d food_delivery_db -c "SELECT count(*) FROM pg_stat_activity;"

# Slow queries
docker exec food-postgres-postgis psql -U foodadmin -d food_delivery_db -c "SELECT * FROM pg_stat_statements ORDER BY total_time DESC LIMIT 10;"
```

#### MongoDB
```bash
# Database size
docker exec food-mongodb mongosh food_menu_db --eval "db.stats()"

# Collection sizes
docker exec food-mongodb mongosh food_menu_db --eval "db.restaurants.stats()"
```

---

## 🔧 Configuration

### Environment Variables
Located in `docker-compose.yml`:

```yaml
environment:
  SPRING_DATASOURCE_URL: jdbc:postgresql://postgres:5432/food_delivery_db
  SPRING_DATASOURCE_USERNAME: foodadmin
  SPRING_DATASOURCE_PASSWORD: foodpassword
  SPRING_DATA_MONGODB_URI: mongodb://mongodb:27017/food_menu_db
  SPRING_DATA_REDIS_HOST: redis
  KAFKA_BOOTSTRAP_SERVERS: kafka-1:29092,kafka-2:29093,kafka-3:29094
  JWT_SECRET: MitaoeFoodDeliverySuperSecretKey2026ForJWTSigning256Bit!
```

### Kafka Configuration
- **Brokers**: 3 (high availability)
- **Replication Factor**: 3
- **Min In-Sync Replicas**: 2
- **Topics**: Auto-created on first use

---

## 🐛 Common Issues & Solutions

### "PostgreSQL not healthy"
```bash
# Wait longer
sleep 30
docker compose ps

# Or check logs
docker compose logs postgres
```

### "Cannot connect to service"
```bash
# Check if service is running
docker compose ps

# Restart service
docker compose restart [service-name]

# Check logs
docker compose logs [service-name]
```

### "Port already in use"
```bash
# Find process using port
lsof -i :3000

# Kill process or change port in docker-compose.yml
```

### "Out of memory"
```bash
# Increase Docker Desktop memory
# Settings > Resources > Memory > Increase to 8GB+

# Or reduce concurrent services
docker compose stop notification-service
```

### "Frontend shows blank page"
```bash
# Rebuild frontend
cd frontend && npm install && npm run build

# Restart frontend service
docker compose up -d --build frontend
```

---

## 📚 Documentation Files

- **README.md** - This comprehensive guide
- **BUILD_SUMMARY.md** - Build and deployment summary
- **RUN_COMMANDS.md** - Quick reference of common commands
- **QUICK_REFERENCE.md** - Architecture quick reference

---

## ✅ Verification Checklist

Before considering the system ready:

- [ ] All 16 Docker containers running: `docker compose ps`
- [ ] PostgreSQL healthy: `docker exec food-postgres-postgis pg_isready`
- [ ] MongoDB responsive: `docker exec food-mongodb mongosh admin --eval "db.adminCommand('ping')"`
- [ ] Redis accessible: `docker exec food-redis redis-cli ping`
- [ ] Frontend loads: `curl http://localhost:3000`
- [ ] Can login with demo credentials
- [ ] Database has seed data: `docker exec food-postgres-postgis psql -U foodadmin -d food_delivery_db -c "SELECT COUNT(*) FROM users;"`
- [ ] Can browse restaurants
- [ ] Can add items to cart
- [ ] Can proceed to checkout

---

## 🚀 Next Steps

1. **Access the Frontend**: http://localhost:3000
2. **Login with Demo Account**: kiran@mitaoe.com / demo123
3. **Browse Restaurants**: 4 sample restaurants with 8+ menu items each
4. **Add Items to Cart**: Transparent pricing breakdown
5. **Place Order**: End-to-end order flow
6. **Check Admin Dashboard**: Monitor all orders across platform
7. **Monitor Kafka Events**: Watch real-time event streaming

---

## 📞 Support

If you encounter issues:

1. **Check logs**: `docker compose logs -f [service-name]`
2. **Verify data**: Check PostgreSQL and MongoDB directly
3. **Restart service**: `docker compose restart [service-name]`
4. **Full restart**: `docker compose down -v && docker compose up -d && sleep 15 && bash populate-db.sh`

---

## 📝 Notes

- **Demo Credentials**: All demo accounts use password `demo123`
- **Databases**: All data persists in Docker volumes across restarts
- **Kafka**: 3-broker cluster for high availability
- **Frontend**: React with Tailwind CSS, fully responsive
- **API Gateway**: JWT-based authentication on all services
- **Search**: Elasticsearch integration for restaurant/menu discovery
- **Real-time**: Kafka events for order state machine and notifications

---

**🎉 System Status: FULLY OPERATIONAL & READY FOR TESTING**

Last Updated: 2026-11-30
Version: 1.0.0 (Complete)
