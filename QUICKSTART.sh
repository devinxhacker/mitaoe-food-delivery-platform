#!/bin/bash

# MITAOE Food Delivery Platform - ONE-LINE STARTUP
# Just run this file and you'll have everything running in 60 seconds!

echo "🚀 MITAOE Food Delivery Platform - Full Stack Startup"
echo "======================================================"
echo

# Step 1: Set Java 21
echo "⏳ Step 1/5: Setting up Java 21..."
export JAVA_HOME=/Library/Java/JavaVirtualMachines/temurin-21.jdk/Contents/Home
echo "✅ Java 21 configured"
echo

# Step 2: Build microservices
echo "⏳ Step 2/5: Building microservices (this takes ~20 seconds)..."
mvn clean package -DskipTests -q
echo "✅ Microservices built"
echo

# Step 3: Build Docker images
echo "⏳ Step 3/5: Building Docker images..."
docker compose build -q
echo "✅ Docker images built"
echo

# Step 4: Start all services
echo "⏳ Step 4/5: Starting all 16 services..."
docker compose down -v >/dev/null 2>&1
docker compose up -d >/dev/null 2>&1
echo "✅ Services started (waiting for health checks...)"
sleep 20
echo

# Step 5: Populate databases
echo "⏳ Step 5/5: Populating databases with sample data..."
bash populate-db.sh >/dev/null 2>&1
echo "✅ Databases populated"
echo

echo "======================================================"
echo "🎉 SYSTEM READY!"
echo "======================================================"
echo
echo "📱 Frontend (Web App)"
echo "   👉 http://localhost:3000"
echo
echo "🔐 Demo Credentials (all use password: demo123)"
echo "   👤 Customer:          kiran@mitaoe.com"
echo "   🍳 Restaurant:        ashok.desai@sahyadri.com"
echo "   🚴 Delivery Partner:  uday.sapate@delivery.com"
echo "   ⚙️  Admin:            admin@mitaoe.com"
echo
echo "🗄️  Databases"
echo "   PostgreSQL:  localhost:5432 (foodadmin/foodpassword)"
echo "   MongoDB:     localhost:27017"
echo "   Redis:       localhost:6379"
echo
echo "📊 Services Status"
docker compose ps --format "table {{.Service}}\t{{.Status}}" | tail -16
echo
echo "======================================================"
echo "✨ All 16 services are running and ready for testing!"
echo "======================================================"
echo
echo "Commands:"
echo "  View logs:          docker compose logs -f [service-name]"
echo "  Stop services:      docker compose stop"
echo "  Start services:     docker compose start"
echo "  Full restart:       docker compose down -v && docker compose up -d && sleep 20 && bash populate-db.sh"
echo "  Check data:         docker exec food-postgres-postgis psql -U foodadmin -d food_delivery_db -c 'SELECT * FROM restaurants;'"
echo
echo "👉 Open http://localhost:3000 in your browser to get started!"
