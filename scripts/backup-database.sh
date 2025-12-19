#!/bin/bash

# MindSync Database Backup Script
# Creates a backup of the SQLite database

set -e

BACKUP_DIR="./backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="mindsync_backup_${TIMESTAMP}.db"

echo "========================================="
echo "  MindSync Database Backup"
echo "========================================="
echo ""

# Create backup directory if it doesn't exist
mkdir -p "$BACKUP_DIR"

echo "Creating backup..."
echo "-----------------------------------"

# Check if backend container is running
if docker-compose ps backend | grep -q "Up"; then
    # Create backup inside container
    docker-compose exec backend sqlite3 /app/data/mindsync.db ".backup '/app/data/backup.db'"

    # Copy backup to host
    docker cp mindsync-backend:/app/data/backup.db "${BACKUP_DIR}/${BACKUP_FILE}"

    # Remove temp backup from container
    docker-compose exec backend rm /app/data/backup.db

    echo "✓ Backup created: ${BACKUP_DIR}/${BACKUP_FILE}"

    # Get backup size
    SIZE=$(du -h "${BACKUP_DIR}/${BACKUP_FILE}" | cut -f1)
    echo "  Size: $SIZE"
else
    echo "Error: backend container is not running"
    echo "Start it with: docker-compose up -d backend"
    exit 1
fi

# Optional: Remove old backups (keep last 7 days)
echo ""
echo "Cleaning old backups (keeping last 7 days)..."
find "$BACKUP_DIR" -name "mindsync_backup_*.db" -type f -mtime +7 -delete
echo "✓ Old backups cleaned"

echo ""
echo "========================================="
echo "  Backup Complete!"
echo "========================================="
echo ""
echo "Backup location: ${BACKUP_DIR}/${BACKUP_FILE}"
echo ""
echo "To restore this backup:"
echo "  1. Stop the application: docker-compose down"
echo "  2. Replace database: cp ${BACKUP_DIR}/${BACKUP_FILE} ./data/mindsync.db"
echo "  3. Start the application: docker-compose up -d"
echo ""
