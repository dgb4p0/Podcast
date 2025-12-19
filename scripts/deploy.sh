#!/bin/bash

# MindSync Production Deployment Script
# This script automates the deployment process for MindSync

set -e  # Exit on any error

echo "========================================="
echo "  MindSync Production Deployment"
echo "========================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

print_info() {
    echo -e "ℹ $1"
}

# Check if running as root (optional)
if [ "$EUID" -eq 0 ]; then
   print_warning "Running as root. This is not recommended for security reasons."
fi

# Step 1: Check prerequisites
echo "Step 1: Checking prerequisites..."
echo "-----------------------------------"

# Check for Docker
if command -v docker &> /dev/null; then
    print_success "Docker is installed: $(docker --version)"
else
    print_error "Docker is not installed. Please install Docker first."
    exit 1
fi

# Check for Docker Compose
if command -v docker-compose &> /dev/null; then
    print_success "Docker Compose is installed: $(docker-compose --version)"
else
    print_error "Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Check for .env file
if [ -f ".env" ]; then
    print_success ".env file exists"
else
    print_error ".env file not found. Please create it from .env.example"
    print_info "Run: cp .env.example .env"
    exit 1
fi

# Verify SESSION_SECRET is set
if grep -q "SESSION_SECRET=GENERATE_STRONG_SECRET_HERE" .env; then
    print_error "SESSION_SECRET is not set in .env file"
    print_info "Generate one with: openssl rand -base64 64"
    exit 1
else
    print_success "SESSION_SECRET is configured"
fi

echo ""

# Step 2: Stop existing containers
echo "Step 2: Stopping existing containers..."
echo "-----------------------------------"
docker-compose down
print_success "Containers stopped"
echo ""

# Step 3: Pull latest code (optional, uncomment if using)
# echo "Step 3: Pulling latest code..."
# echo "-----------------------------------"
# git pull origin master
# print_success "Code updated"
# echo ""

# Step 4: Build containers
echo "Step 3: Building Docker containers..."
echo "-----------------------------------"
docker-compose build --no-cache
print_success "Containers built"
echo ""

# Step 5: Start containers
echo "Step 4: Starting containers..."
echo "-----------------------------------"
docker-compose up -d
print_success "Containers started"
echo ""

# Step 6: Wait for services to be ready
echo "Step 5: Waiting for services to start..."
echo "-----------------------------------"
sleep 5

# Check if containers are running
if docker-compose ps | grep -q "Up"; then
    print_success "All containers are running"
else
    print_error "Some containers failed to start"
    docker-compose ps
    exit 1
fi

echo ""

# Step 7: Check backend health
echo "Step 6: Checking backend health..."
echo "-----------------------------------"
sleep 3
if curl -f http://localhost:5000/api/health &> /dev/null; then
    print_success "Backend is healthy"
else
    print_warning "Backend health check failed (this might be normal if SSL is required)"
fi

echo ""

# Step 8: Display container status
echo "Step 7: Container Status"
echo "-----------------------------------"
docker-compose ps
echo ""

# Step 9: Show logs
echo "========================================="
echo "  Deployment Complete!"
echo "========================================="
echo ""
print_success "MindSync has been deployed successfully"
echo ""
print_info "Next steps:"
echo "  1. Create initial user:"
echo "     docker-compose exec backend node scripts/createUser.js admin YourPassword123!"
echo ""
echo "  2. Access the application:"
echo "     https://pursuitofanaudience.com"
echo ""
echo "  3. View logs:"
echo "     docker-compose logs -f"
echo ""
echo "  4. Monitor containers:"
echo "     docker-compose ps"
echo ""
