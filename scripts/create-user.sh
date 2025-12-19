#!/bin/bash

# MindSync User Creation Script
# Wrapper for creating users in the application

echo "========================================="
echo "  MindSync User Creation"
echo "========================================="
echo ""

if [ $# -lt 2 ]; then
    echo "Usage: $0 <username> <password>"
    echo ""
    echo "Example:"
    echo "  $0 admin MySecurePassword123!"
    echo ""
    exit 1
fi

USERNAME=$1
PASSWORD=$2

echo "Creating user: $USERNAME"
echo "-----------------------------------"

# Check if backend container is running
if docker-compose ps backend | grep -q "Up"; then
    # Create user via Docker container
    docker-compose exec backend node scripts/createUser.js "$USERNAME" "$PASSWORD"
else
    echo "Error: backend container is not running"
    echo "Start it with: docker-compose up -d backend"
    exit 1
fi

echo ""
echo "========================================="
echo "  User Creation Complete!"
echo "========================================="
echo ""
echo "You can now login with:"
echo "  Username: $USERNAME"
echo "  Password: [hidden]"
echo ""
echo "Access the application at:"
echo "  https://pursuitofanaudience.com"
echo ""
