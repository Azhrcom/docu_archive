#!/bin/bash

# Database Backup Script
BACKUP_DIR="$HOME/Desktop/docu_archive_backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

echo "=========================================="
echo "  DocArchive Backup"
echo "=========================================="

# Create backup directory
mkdir -p $BACKUP_DIR

# Backup SQLite database
echo "Backing up database..."
cd backend
cp db.sqlite3 "$BACKUP_DIR/db_$TIMESTAMP.sqlite3"

# Backup media files
echo "Backing up media files..."
cd ..
tar -czf "$BACKUP_DIR/media_$TIMESTAMP.tar.gz" backend/media/ 2>/dev/null || true

# Backup environment file
echo "Backing up environment..."
cp backend/.env "$BACKUP_DIR/env_$TIMESTAMP.env" 2>/dev/null || true

# Create backup log
echo "Creating backup log..."
cat > "$BACKUP_DIR/backup_$TIMESTAMP.log" << LOG
Backup Date: $(date)
Database Size: $(du -h backend/db.sqlite3 | cut -f1)
Media Size: $(du -h backend/media/ 2>/dev/null | tail -1 | cut -f1 || echo "N/A")
LOG

echo ""
echo "✅ Backup Complete!"
echo "📁 Location: $BACKUP_DIR"
echo "📄 Files:"
ls -la $BACKUP_DIR | grep $TIMESTAMP
