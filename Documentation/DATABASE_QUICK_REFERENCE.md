# 🗄️ Database Quick Reference

## One-Page Database Guide

---

## Quick Setup (60 Seconds)

```bash
# 1. Configure database
cp env.example .env
# Edit .env with your MongoDB URI

# 2. Test connection
node test-database-connection.js

# 3. Initialize with sample data
node database-init.js

# 4. Start server
npm start
```

**Done!** Database is ready.

---

## Connection Strings

### Local MongoDB
```
MONGODB_URI=mongodb://localhost:27017/it_asset_management
```

### MongoDB Atlas (Cloud)
```
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/it_asset_management
```

---

## Database Files Reference

| File | Purpose | When to Use |
|------|---------|-------------|
| `database-init.js` | Initialize DB with sample data | First setup |
| `test-database-connection.js` | Test connection | Before starting |
| `database-backup.sh` | Backup all data | Regular backups |
| `database-restore.sh` | Restore from backup | Data recovery |
| `DATABASE_SETUP.md` | Full documentation | Detailed help |

---

## Quick Commands

### Initialize Database
```bash
node database-init.js
```
Creates database and adds 34 sample records.

### Test Connection
```bash
node test-database-connection.js
```
Verifies MongoDB connection works.

### Backup Database
```bash
chmod +x database-backup.sh
./database-backup.sh
```
Saves to `./backups/[timestamp]/`

### Restore Database
```bash
chmod +x database-restore.sh
./database-restore.sh ./backups/[timestamp]
```
Restores from specific backup.

---

## Collections

| Collection | Records | Purpose |
|------------|---------|---------|
| **assets** | ~10 | IT asset inventory |
| **assignees** | ~8 | Laptop assignments |
| **faassets** | ~6 | Fixed assets |
| **monitors** | ~10 | Monitor inventory |

**Total Sample Data:** 34 records

---

## MongoDB Shell Commands

```bash
# Connect to database
mongosh
use it_asset_management

# View collections
show collections

# Count documents
db.assets.countDocuments()
db.assignees.countDocuments()

# View all assets
db.assets.find()

# View assets by status
db.assets.find({ status: "In Use" })

# Database statistics
db.stats()
```

---

## Common Issues & Solutions

### ❌ Cannot connect to MongoDB
```bash
# Check if MongoDB is running
# Windows: services.msc → MongoDB
# Mac: brew services list
# Linux: sudo systemctl status mongod
```

### ❌ Authentication failed
```bash
# Check .env file
cat .env | grep MONGODB_URI
# Verify username and password
```

### ❌ Connection timeout
```bash
# For Atlas: Check IP whitelist
# Check internet connection
# Verify firewall settings
```

---

## API Database Endpoints

```bash
# Get all assets
curl http://localhost:3000/api/assets

# Get statistics
curl http://localhost:3000/api/stats

# Health check (includes DB status)
curl http://localhost:3000/api/health
```

---

## Backup Schedule Recommendation

```bash
# Daily backup (add to cron/Task Scheduler)
0 2 * * * /path/to/database-backup.sh

# Weekly backup (keep for 1 month)
0 2 * * 0 /path/to/database-backup.sh

# Monthly backup (keep indefinitely)
0 2 1 * * /path/to/database-backup.sh
```

---

## MongoDB Compass (GUI Tool)

**Connect:**
1. Open MongoDB Compass
2. Enter URI: `mongodb://localhost:27017` (or your Atlas URI)
3. Click Connect

**Features:**
- Visual database browser
- Query builder
- Performance monitoring
- Schema analysis

---

## Data Volume Estimates

### Sample Data
- Assets: ~10 records = ~2KB
- Assignees: ~8 records = ~1.5KB
- FA Assets: ~6 records = ~2KB
- Monitors: ~10 records = ~1KB
- **Total: ~7KB**

### Production (1 year)
- 100 employees
- 200 assets
- Regular updates
- **Estimated: 1-5MB**

### Free Tier Limits
- MongoDB Atlas Free: **512MB**
- Sufficient for: **50,000+ asset records**

---

## Performance Tips

### Create Indexes
```javascript
// In MongoDB shell
db.assets.createIndex({ status: 1 })
db.assets.createIndex({ location: 1 })
db.assignees.createIndex({ businessUnit: 1 })
```

### Use Pagination
```javascript
// In API calls
?limit=50&page=1
```

### Monitor Performance
```javascript
// Enable profiling
db.setProfilingLevel(1, { slowms: 100 })

// View slow queries
db.system.profile.find().sort({ ts: -1 })
```

---

## Sample Data Overview

### IT Assets (10 records)
- 4 different asset types
- 3 locations
- Mixed statuses
- Total count: 67 items

### Assignees (8 records)
- 7 different departments
- 4 different laptop models
- Complete user information

### FA Assets (6 records)
- Fixed asset numbers
- Capitalization dates
- Floor locations
- Status tracking

### Monitors (10 records)
- 5 different brands
- Various locations
- Mixed availability

---

## Environment Variables

```env
# Required
MONGODB_URI=mongodb://localhost:27017/it_asset_management

# Optional (for MongoDB Atlas)
DB_USER=admin
DB_PASSWORD=your_password
DB_NAME=it_asset_management
```

---

## Testing Checklist

- [ ] MongoDB installed/Atlas account created
- [ ] Connection string configured in .env
- [ ] test-database-connection.js runs successfully
- [ ] database-init.js completes without errors
- [ ] Can view data in MongoDB Compass
- [ ] API server connects to database
- [ ] Can create/read/update/delete via API

---

## Documentation

**Full Guide:** `DATABASE_SETUP.md`  
**This Reference:** `DATABASE_QUICK_REFERENCE.md`  
**API Docs:** `API_INTEGRATION_GUIDE.md`

---

## Support

**Issue?** Check `DATABASE_SETUP.md` → Troubleshooting section  
**MongoDB Docs:** https://docs.mongodb.com/  
**Mongoose Docs:** https://mongoosejs.com/

---

**🎯 Remember:** 
- Test connection first: `node test-database-connection.js`
- Initialize once: `node database-init.js`
- Backup regularly: `./database-backup.sh`
- Check status: `http://localhost:3000/api/health`
