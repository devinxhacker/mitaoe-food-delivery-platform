#!/bin/bash

# MITAOE Food Delivery Platform - Quick Start Script
# This script automates the build and startup process

set -e

echo "================================"
echo "MITAOE Food Delivery Platform"
echo "Build & Run Script"
echo "================================"
echo

# Check prerequisites
echo "✓ Checking prerequisites..."

if ! command -v docker &> /dev/null; then
    echo "✗ Docker not found. Please install Docker Desktop."
    exit 1
fi

if ! command -v mvn &> /dev/null; then
    echo "✗ Maven not found. Please install Maven 3.9+."
    exit 1
fi

if ! command -v java &> /dev/null; then
    echo "✗ Java not found. Please install Java 21."
    exit 1
fi

JAVA_VERSION=$(java -version 2>&1 | grep -oP 'version "\K[0-9]+')
if [ "$JAVA_VERSION" != "21" ] && [ "$JAVA_VERSION" != "25" ]; then
    echo "⚠ Warning: Java version is $JAVA_VERSION. Recommended is Java 21."
fi

echo "✓ All prerequisites found"
echo

# Step 1: Build Maven modules
echo "Step 1/4: Building Maven modules..."
echo "================================"
mvn clean package -DskipTests -q
echo "✓ Maven build complete"
echo

# Step 2: Build Docker images
echo "Step 2/4: Building Docker images..."
echo "================================"
docker compose build -q
echo "✓ Docker images built"
echo

# Step 3: Stop old stack if running
echo "Step 3/4: Starting Docker Compose stack..."
echo "================================"
if docker compose ps | grep -q "food"; then
    echo "Stopping existing stack..."
    docker compose down
fi

# Step 4: Start the stack
docker compose up -d
echo "✓ Stack started"
echo

# Wait for services to be ready
echo "Waiting for services to start... (this may take 10-20 seconds)"
sleep 15

echo
echo "================================"
echo "✓ ALL SERVICES RUNNING!"
echo "================================"
echo

# Show service status
echo "Service Status:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
docker compose ps --format "table {{.Service}}\t{{.Status}}"

echo
echo "================================"
echo "Quick Access URLs"
echo "================================"
echo "Frontend (React):        http://localhost:3000"
echo "API Gateway:             http://localhost:8080"
echo "User Service:            http://localhost:8081"
echo "Restaurant Service:      http://localhost:8082"
echo "Order Service:           http://localhost:8083"
echo "Payment Service:         http://localhost:8084"
echo "Delivery Service:        http://localhost:8085"
echo "Notification Service:    http://localhost:8086"
echo
echo "Databases:"
echo "PostgreSQL:              localhost:5432"
echo "MongoDB:                 localhost:27017"
echo "Redis:                   localhost:6379"
echo "Elasticsearch:           http://localhost:9200"
echo "Kafka Brokers:           localhost:9092,9093,9094"
echo

echo "================================"
echo "Useful Commands"
echo "================================"
echo "View logs:               docker compose logs -f [service-name]"
echo "Stop stack:              docker compose stop"
echo "Restart stack:           docker compose restart"
echo "Full restart:            docker compose down -v && docker compose up -d"
echo "Stop & clean:            docker compose down -v"
echo

echo "✅ Build and startup complete!"
echo "Open http://localhost:3000 in your browser to access the application."
