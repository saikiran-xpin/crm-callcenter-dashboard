#!/bin/bash

# ICP Call Center Dashboard - Offline Deployment Script
# This script automates the deployment process on the target server

set -e

echo "=========================================="
echo "ICP Call Center Dashboard - Deployment"
echo "=========================================="
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "ERROR: Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    echo "ERROR: Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

echo "✓ Docker and Docker Compose are installed"
echo ""

# Check if image files exist
if [ ! -f "icp-call-center-latest.tar" ]; then
    echo "ERROR: icp-call-center-latest.tar not found in current directory"
    exit 1
fi

if [ ! -f "mongo-7.tar" ]; then
    echo "ERROR: mongo-7.tar not found in current directory"
    exit 1
fi

echo "✓ Image files found"
echo ""

# Load Docker images
echo "Loading Docker images..."
echo ""

echo "Loading application image..."
docker load -i icp-call-center-latest.tar

echo "Loading MongoDB image..."
docker load -i mongo-7.tar

echo ""
echo "✓ Images loaded successfully"
echo ""

# Verify images
echo "Verifying loaded images..."
docker images | grep -E "icp-call-center|mongo" || echo "Warning: Images may not be visible"
echo ""

# Check if docker-compose.yml exists
if [ ! -f "docker-compose.yml" ]; then
    echo "ERROR: docker-compose.yml not found in current directory"
    exit 1
fi

# Start services
echo "Starting services..."
docker-compose up -d

echo ""
echo "Waiting for services to be healthy..."
sleep 10

# Check status
echo ""
echo "Service Status:"
docker-compose ps

echo ""
echo "=========================================="
echo "Deployment Complete!"
echo "=========================================="
echo ""
echo "Access the dashboard at: http://localhost:3000/crm"
echo ""
echo "To view logs: docker-compose logs -f"
echo "To stop services: docker-compose stop"
echo "To restart services: docker-compose restart"
echo ""
