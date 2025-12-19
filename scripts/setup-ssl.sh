#!/bin/bash

# MindSync SSL/TLS Setup Script
# Automates Let's Encrypt certificate setup

set -e

echo "========================================="
echo "  MindSync SSL/TLS Setup"
echo "========================================="
echo ""

# Load environment variables
if [ -f ".env" ]; then
    export $(cat .env | grep -v '^#' | xargs)
else
    echo "Error: .env file not found"
    exit 1
fi

# Check required variables
if [ -z "$LETSENCRYPT_DOMAIN" ] || [ -z "$LETSENCRYPT_EMAIL" ]; then
    echo "Error: LETSENCRYPT_DOMAIN and LETSENCRYPT_EMAIL must be set in .env"
    exit 1
fi

echo "Domain: $LETSENCRYPT_DOMAIN"
echo "Email: $LETSENCRYPT_EMAIL"
echo "Staging: ${LETSENCRYPT_USE_STAGING:-0}"
echo ""

# Check if nginx container is running
if ! docker-compose ps nginx | grep -q "Up"; then
    echo "Error: nginx container is not running"
    echo "Run: docker-compose up -d nginx"
    exit 1
fi

echo "Requesting SSL certificate..."
echo "-----------------------------------"

# Build certbot command
CERTBOT_CMD="certbot certonly --webroot --webroot-path=/var/www/certbot --email $LETSENCRYPT_EMAIL --agree-tos --no-eff-email"

# Add staging flag if requested
if [ "$LETSENCRYPT_USE_STAGING" = "1" ]; then
    CERTBOT_CMD="$CERTBOT_CMD --staging"
    echo "Using Let's Encrypt staging environment (for testing)"
fi

# Add domain
CERTBOT_CMD="$CERTBOT_CMD -d $LETSENCRYPT_DOMAIN"

# Run certbot
docker-compose run --rm certbot $CERTBOT_CMD

echo ""
echo "✓ SSL certificate obtained successfully"
echo ""
echo "Restarting nginx to load certificate..."
docker-compose restart nginx

echo ""
echo "========================================="
echo "  SSL/TLS Setup Complete!"
echo "========================================="
echo ""
echo "Your site should now be accessible via HTTPS:"
echo "  https://$LETSENCRYPT_DOMAIN"
echo ""
echo "Certificate will auto-renew via the certbot container."
echo ""
