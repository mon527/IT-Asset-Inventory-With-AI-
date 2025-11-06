#!/bin/bash
# database-restore.sh
# Restore MongoDB database from JSON backup files
# Make executable: chmod +x database-restore.sh
# Usage: ./database-restore.sh <backup_directory>

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Configuration
DB_NAME="it_asset_management"
MONGODB_URI=${MONGODB_URI:-"mongodb://localhost:27017"}

echo "========================================="
echo "MongoDB Database Restore Tool"
echo "========================================="
echo ""

# Check if backup directory provided
if [ -z "$1" ]; then
    echo -e "${RED}❌ Error: Backup directory not specified${NC}"
    echo ""
    echo "Usage: ./database-restore.sh <backup_directory>"
    echo ""
    echo "Available backups:"
    ls -d ./backups/*/ 2>/dev/null || echo "  No backups found"
    exit 1
fi

BACKUP_DIR="$1"

# Check if backup directory exists
if [ ! -d "$BACKUP_DIR" ]; then
    echo -e "${RED}❌ Error: Backup directory not found: $BACKUP_DIR${NC}"
    exit 1
fi

echo "📁 Backup directory: $BACKUP_DIR"
echo "🗄️  Database: $DB_NAME"
echo ""

# Check for backup files
JSON_FILES=$(ls "$BACKUP_DIR"/*.json 2>/dev/null)
if [ -z "$JSON_FILES" ]; then
    echo -e "${RED}❌ Error: No backup files found in $BACKUP_DIR${NC}"
    exit 1
fi

echo "Found backup files:"
ls -lh "$BACKUP_DIR"/*.json
echo ""

# Confirm restore
echo -e "${YELLOW}⚠️  WARNING: This will REPLACE all data in the database!${NC}"
echo -n "Are you sure you want to continue? (yes/no): "
read -r CONFIRM

if [ "$CONFIRM" != "yes" ]; then
    echo "❌ Restore cancelled"
    exit 0
fi

echo ""
echo "🔄 Starting restore..."
echo ""

# Restore each collection
for file in "$BACKUP_DIR"/*.json; do
    COLLECTION=$(basename "$file" .json)
    
    echo -e "${YELLOW}→ Restoring collection: $COLLECTION${NC}"
    
    mongoimport --uri="$MONGODB_URI/$DB_NAME" \
                --collection="$COLLECTION" \
                --file="$file" \
                --jsonArray \
                --drop 2>/dev/null
    
    if [ $? -eq 0 ]; then
        COUNT=$(grep -c '"_id"' "$file")
        echo -e "${GREEN}✅ $COLLECTION restored ($COUNT records)${NC}"
    else
        echo -e "${RED}❌ Failed to restore $COLLECTION${NC}"
    fi
    echo ""
done

echo "========================================="
echo -e "${GREEN}✅ Restore completed!${NC}"
echo "========================================="
echo ""
echo "Verify the restore by running:"
echo "  mongo $DB_NAME --eval 'db.stats()'"
echo ""
echo "Or start your API server and check:"
echo "  npm start"
echo "  http://localhost:3000/api/stats"
echo ""
