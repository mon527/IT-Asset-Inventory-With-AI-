#!/bin/bash
# database-backup.sh
# Backup MongoDB database to JSON files
# Make executable: chmod +x database-backup.sh

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Configuration
DB_NAME="it_asset_management"
BACKUP_DIR="./backups/$(date +%Y%m%d_%H%M%S)"
MONGODB_URI=${MONGODB_URI:-"mongodb://localhost:27017"}

echo "========================================="
echo "MongoDB Database Backup Tool"
echo "========================================="
echo ""

# Create backup directory
mkdir -p "$BACKUP_DIR"
echo -e "${YELLOW}Creating backup directory: $BACKUP_DIR${NC}"
echo ""

# Collections to backup
COLLECTIONS=("assets" "assignees" "faassets" "monitors" "users")

echo "🔄 Starting backup..."
echo ""

# Export each collection
for collection in "${COLLECTIONS[@]}"; do
    echo -e "${YELLOW}→ Backing up collection: $collection${NC}"
    
    mongoexport --uri="$MONGODB_URI/$DB_NAME" \
                --collection="$collection" \
                --out="$BACKUP_DIR/${collection}.json" \
                --jsonArray \
                --pretty 2>/dev/null
    
    if [ $? -eq 0 ]; then
        COUNT=$(grep -c '"_id"' "$BACKUP_DIR/${collection}.json")
        echo -e "${GREEN}✅ $collection backed up ($COUNT records)${NC}"
    else
        echo "⚠️  Collection $collection not found or empty"
    fi
    echo ""
done

# Create backup info file
cat > "$BACKUP_DIR/backup_info.txt" << EOF
Backup Information
==================
Database: $DB_NAME
Backup Date: $(date)
MongoDB URI: $MONGODB_URI
Collections: ${COLLECTIONS[@]}

Files:
$(ls -lh "$BACKUP_DIR"/*.json 2>/dev/null | awk '{print $9, "(" $5 ")"}')

Restore Command:
./database-restore.sh $BACKUP_DIR
EOF

echo "========================================="
echo -e "${GREEN}✅ Backup completed successfully!${NC}"
echo "========================================="
echo ""
echo "📁 Backup location: $BACKUP_DIR"
echo "📊 Total size: $(du -sh "$BACKUP_DIR" | cut -f1)"
echo ""
echo "Files created:"
ls -lh "$BACKUP_DIR"
echo ""
echo "To restore this backup, run:"
echo "  ./database-restore.sh $BACKUP_DIR"
echo ""
