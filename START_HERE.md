# 🚀 MITAOE Food Delivery Platform - START HERE

## ⚡ 60-Second Quick Start

```bash
bash QUICKSTART.sh
```

Then open: **http://localhost:3000**

---

## ✅ What You Get

✅ **7 Microservices** - All running and operational
✅ **React Frontend** - Beautiful, responsive, fully functional
✅ **4 Databases** - PostgreSQL, MongoDB, Redis, Elasticsearch
✅ **3-Broker Kafka** - Event-driven architecture
✅ **JWT Authentication** - Complete login system
✅ **Sample Data** - 4 restaurants, 8+ menu items, test users
✅ **Full Documentation** - Comprehensive guides and scripts

---

## 🔐 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Customer | kiran@mitaoe.com | demo123 |
| Restaurant | ashok.desai@sahyadri.com | demo123 |
| Driver | uday.sapate@delivery.com | demo123 |
| Admin | admin@mitaoe.com | demo123 |

---

## 🌐 Access URLs

| Component | URL |
|-----------|-----|
| **Frontend App** | http://localhost:3000 |
| API Gateway | http://localhost:8080 |
| PostgreSQL | localhost:5432 |
| MongoDB | localhost:27017 |
| Redis | localhost:6379 |
| Elasticsearch | http://localhost:9200 |

---

## 📋 What's Implemented

### Customer Features
✅ Browse 4 restaurants  
✅ View menu with 8+ items  
✅ Add to cart  
✅ Transparent pricing  
✅ Apply coupons (MITAOE20 = 20% off)  
✅ Place order  
✅ Track delivery  
✅ Rate restaurants  

### Restaurant Features
✅ Kitchen display system  
✅ Accept/reject orders  
✅ Mark order status  
✅ Real-time updates  

### Delivery Features
✅ View available jobs  
✅ Accept delivery  
✅ Stream GPS location  
✅ Confirm delivery  

### Admin Features
✅ Monitor all orders  
✅ View system events  
✅ Track metrics  

---

## 🔧 System Architecture

```
Frontend (React)
    ↓
Nginx LB (port 80)
    ↓
API Gateway (port 8080)
    ↓
├─ User Service (8081)
├─ Restaurant Service (8082)
├─ Order Service (8083)
├─ Payment Service (8084)
├─ Delivery Service (8085)
├─ Notification Service (8086)
└─ Common-Core Library

Databases:
├─ PostgreSQL (Users, Orders, Payments)
├─ MongoDB (Menus, Restaurants)
├─ Redis (Cache, Sessions)
└─ Elasticsearch (Search)

Message Queue:
├─ Kafka Cluster (3 brokers)
└─ Zookeeper (Coordination)
```

---

## 📚 Documentation

| File | Purpose |
|------|---------|
| **QUICKSTART.sh** | 60-second automated startup |
| **INDEX.md** | Documentation index |
| **SYSTEM_STATUS.txt** | Visual system overview |
| **COMPLETE_SETUP_GUIDE.md** | Full setup & troubleshooting |
| **RUN_COMMANDS.md** | Quick command reference |
| **FINAL_SUMMARY.md** | Implementation details |

---

## 🎯 Test Scenarios

### Scenario 1: Order Food as Customer
1. Login with: kiran@mitaoe.com / demo123
2. Browse restaurants
3. Add items to cart
4. Apply coupon: MITAOE20
5. See transparent price breakdown
6. Place order
7. Track order status

### Scenario 2: Manage Kitchen
1. Login with: ashok.desai@sahyadri.com / demo123
2. View incoming orders
3. Accept order
4. Mark as preparing
5. Mark as ready

### Scenario 3: Make Delivery
1. Login with: uday.sapate@delivery.com / demo123
2. View available jobs
3. Accept delivery
4. Update GPS location
5. Mark as delivered

### Scenario 4: Monitor Platform
1. Login with: admin@mitaoe.com / demo123
2. View all orders
3. See Kafka events
4. Check system health

---

## 🛠️ Common Commands

```bash
# View all services
docker compose ps

# View logs
docker compose logs -f [service]

# Check database
docker exec food-postgres-postgis psql -U foodadmin -d food_delivery_db \
  -c "SELECT * FROM restaurants;"

# Stop services
docker compose stop

# Full restart
docker compose down -v && docker compose up -d && sleep 20 && bash populate-db.sh
```

---

## 📊 Data Included

**PostgreSQL:**
- 13 users (customers, restaurant owners, drivers, admin)
- 4 restaurants with ratings
- 5 delivery addresses
- 3 delivery partners
- Pre-populated addresses

**MongoDB:**
- 4 restaurants (denormalized)
- 8 menu items with search tags

---

## ✨ Tech Stack

| Component | Technology |
|-----------|-----------|
| Backend | Spring Boot 3.3.5, Java 21 |
| Frontend | React 18, Vite, Tailwind CSS |
| Databases | PostgreSQL 16, MongoDB 7, Redis 7.4 |
| Search | Elasticsearch 8.15.2 |
| Queue | Apache Kafka 7.6.1 |
| Orchestration | Docker Compose |

---

## 🚨 Troubleshooting

### Services won't start?
```bash
export JAVA_HOME=/Library/Java/JavaVirtualMachines/temurin-21.jdk/Contents/Home
docker compose down -v
docker compose up -d
```

### Frontend blank?
```bash
cd frontend && npm install && npm run build
docker compose up -d frontend
```

### Need fresh data?
```bash
docker compose down -v
docker compose up -d
sleep 20
bash populate-db.sh
```

---

## 📞 Support

**Can't login?**
- Credentials: kiran@mitaoe.com / demo123
- Check frontend logs: docker compose logs frontend

**Services not running?**
- Check status: docker compose ps
- View logs: docker compose logs -f [service]

**Database issues?**
- PostgreSQL: docker exec food-postgres-postgis pg_isready
- MongoDB: docker exec food-mongodb mongosh admin --eval "db.adminCommand('ping')"

---

## 🎉 You're Ready!

```bash
bash QUICKSTART.sh
```

Then open **http://localhost:3000** and start testing!

---

**Version:** 1.0.0  
**Status:** ✅ Fully Operational  
**Updated:** 2026-11-30
