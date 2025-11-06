# 🗄️ Database Setup Guide

## Complete MongoDB Configuration & Management

---

## Table of Contents

1. [Quick Start](#quick-start)
2. [Installation Options](#installation-options)
3. [Database Initialization](#database-initialization)
4. [Schema Overview](#schema-overview)
5. [Sample Data](#sample-data)
6. [Backup & Restore](#backup--restore)
7. [Database Management](#database-management)
8. [Troubleshooting](#troubleshooting)

---

## Quick Start

### Option 1: Auto-Initialize with Sample Data (Recommended)

```bash
# 1. Configure your database connection
cp env.example .env
# Edit .env and set MONGODB_URI

# 2. Initialize database with sample data
node database-init.js

# 3. Start your API server
npm start
```

**Done!** Your database is ready with sample data.

---

## Installation Options

### Option A: MongoDB Atlas (Cloud - Recommended for Beginners)

**Advantages:**
- ✅ Free tier (512MB)
- ✅ No local installation needed
- ✅ Automatic backups
- ✅ Scalable
- ✅ Accessible from anywhere

**Setup Steps:**

1. **Create Account**
   - Go to: https://www.mongodb.com/cloud/atlas/register
   - Sign up for free account

2. **Create Cluster**
   - Click "Build a Database"
   - Choose "FREE" tier (M0)
   - Select region closest to you
   - Click "Create Cluster"

3. **Create Database User**
   - Go to "Database Access"
   - Click "Add New Database User"
   - Username: `admin`
   - Password: `[create strong password]`
   - User Privileges: "Atlas Admin"
   - Click "Add User"

4. **Whitelist IP Address**
   - Go to "Network Access"
   - Click "Add IP Address"
   - Click "Allow Access from Anywhere" (0.0.0.0/0)
   - Or add your specific IP
   - Click "Confirm"

5. **Get Connection String**
   - Go to "Database" → "Connect"
   - Choose "Connect your application"
   - Copy connection string:
   ```
   mongodb+srv://admin:<password>@cluster0.xxxxx.mongodb.net/it_asset_management
   ```
   - Replace `<password>` with your actual password

6. **Configure .env**
   ```env
   MONGODB_URI=mongodb+srv://admin:YourPassword@cluster0.xxxxx.mongodb.net/it_asset_management
   ```

**Cost:** FREE (up to 512MB)

---

### Option B: Local MongoDB Installation

**Advantages:**
- ✅ Full control
- ✅ No internet required
- ✅ Faster for development
- ✅ No data limits

**Installation:**

**Windows:**
```bash
# Download from: https://www.mongodb.com/try/download/community
# Run installer
# Choose "Complete" installation
# Install as Windows Service
# MongoDB Compass (GUI) will be installed automatically
```

**macOS:**
```bash
# Using Homebrew
brew tap mongodb/brew
brew install mongodb-community@7.0

# Start MongoDB
brew services start mongodb-community@7.0
```

**Linux (Ubuntu/Debian):**
```bash
# Import MongoDB public GPG key
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -

# Create list file
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

# Update package database
sudo apt-get update

# Install MongoDB
sudo apt-get install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod
```

**Configure .env:**
```env
MONGODB_URI=mongodb://localhost:27017/it_asset_management
```

**Cost:** FREE

---

## Database Initialization

### Method 1: Automatic (With Sample Data) ⭐ Recommended

This creates the database and populates it with realistic sample data.

```bash
# Run initialization script
node database-init.js
```

**What it does:**
- ✅ Creates database: `it_asset_management`
- ✅ Creates 4 collections (assets, assignees, faassets, monitors)
- ✅ Inserts 34 sample records total:
  - 10 IT Assets
  - 8 Laptop Assignees
  - 6 FA IT Assets
  - 10 Monitors

**Output:**
```
🔄 Connecting to MongoDB...
✅ Connected to MongoDB successfully!
📊 Database: it_asset_management

🗑️  Clearing existing data...
✅ Existing data cleared

📝 Inserting sample data...
  → Inserting IT Assets...
  ✅ 10 IT Assets created
  → Inserting Assignees...
  ✅ 8 Assignees created
  → Inserting FA Assets...
  ✅ 6 FA Assets created
  → Inserting Monitors...
  ✅ 10 Monitors created

═══════════════════════════════════════
🎉 DATABASE INITIALIZATION COMPLETE!
═══════════════════════════════════════
```

---

### Method 2: Manual (Empty Database)

The database will be created automatically when you first start the API server.

```bash
# Just start the server
npm start
```

MongoDB will:
- Create the database on first connection
- Create collections when first document is inserted
- Use the schemas defined in server.js

---

## Schema Overview

### Collection: assets

**Purpose:** IT asset inventory (laptops, desktops, servers, etc.)

**Schema:**
```javascript
{
  _id: ObjectId,              // Auto-generated
  assetType: String,          // Required: "Laptop", "Desktop", "Server", etc.
  location: String,           // Required: "Manila Office", "Cebu Office", etc.
  description: String,        // Required: Detailed description
  model: String,              // Model number/name
  status: String,             // Default: "Available"
  count: Number,              // Default: 1
  notes: String,              // Additional notes
  createdAt: Date,            // Auto-generated
  updatedAt: Date             // Auto-updated
}
```

**Indexes:**
- `_id` (Primary Key)

**Sample Document:**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "assetType": "Laptop",
  "location": "Manila Office",
  "description": "Dell Latitude 5420",
  "model": "LAT-5420",
  "status": "In Use",
  "count": 15,
  "notes": "Standard employee laptops",
  "createdAt": "2025-10-21T09:00:00.000Z",
  "updatedAt": "2025-10-21T09:00:00.000Z"
}
```

---

### Collection: assignees

**Purpose:** Track laptop assignments to employees

**Schema:**
```javascript
{
  _id: ObjectId,              // Auto-generated
  fullName: String,           // Required: Employee full name
  userId: String,             // Required: Unique user ID
  businessUnit: String,       // Required: Department/BU
  computerName: String,       // Computer hostname
  serialNumber: String,       // Laptop serial number
  model: String,              // Laptop model
  remarks: String,            // Additional remarks
  createdAt: Date,            // Auto-generated
  updatedAt: Date             // Auto-updated
}
```

**Indexes:**
- `_id` (Primary Key)
- `userId` (Unique)

**Sample Document:**
```json
{
  "_id": "507f1f77bcf86cd799439012",
  "fullName": "Juan Dela Cruz",
  "userId": "JDELACRUZ",
  "businessUnit": "IT Department",
  "computerName": "IT-LAPTOP-001",
  "serialNumber": "DL5420-SN001",
  "model": "Dell Latitude 5420",
  "remarks": "System Administrator",
  "createdAt": "2025-10-21T09:00:00.000Z",
  "updatedAt": "2025-10-21T09:00:00.000Z"
}
```

---

### Collection: faassets

**Purpose:** Fixed Asset IT equipment tracking

**Schema:**
```javascript
{
  _id: ObjectId,              // Auto-generated
  location: String,           // Required: Asset location
  assetType: String,          // Required: Type of asset
  assetNum: String,           // Required: Unique FA number
  inventoryNum: String,       // Inventory number
  assetDescription: String,   // Asset description
  capitalizedOn: String,      // Capitalization date
  model: String,              // Model number
  serialNumber: String,       // Serial number
  assetStatus: String,        // Default: "Available"
  floorLocation: String,      // Specific floor/room location
  createdAt: Date,            // Auto-generated
  updatedAt: Date             // Auto-updated
}
```

**Indexes:**
- `_id` (Primary Key)
- `assetNum` (Unique)

**Sample Document:**
```json
{
  "_id": "507f1f77bcf86cd799439013",
  "location": "Manila",
  "assetType": "Computer",
  "assetNum": "FA-2024-001",
  "inventoryNum": "INV-2024-001",
  "assetDescription": "Dell Latitude 5420 Laptop",
  "capitalizedOn": "2024-01-15",
  "model": "LAT-5420",
  "serialNumber": "DL5420-FA001",
  "assetStatus": "In Use",
  "floorLocation": "3rd Floor - IT Department",
  "createdAt": "2025-10-21T09:00:00.000Z",
  "updatedAt": "2025-10-21T09:00:00.000Z"
}
```

---

### Collection: monitors

**Purpose:** Monitor inventory management

**Schema:**
```javascript
{
  _id: ObjectId,              // Auto-generated
  model: String,              // Required: Monitor model
  serial: String,             // Required: Unique serial number
  floorLocation: String,      // Physical location
  status: String,             // Default: "Available"
  createdAt: Date,            // Auto-generated
  updatedAt: Date             // Auto-updated
}
```

**Indexes:**
- `_id` (Primary Key)
- `serial` (Unique)

**Sample Document:**
```json
{
  "_id": "507f1f77bcf86cd799439014",
  "model": "Dell P2422H",
  "serial": "DLP2422H-001",
  "floorLocation": "3rd Floor - Workstation 1",
  "status": "In Use",
  "createdAt": "2025-10-21T09:00:00.000Z",
  "updatedAt": "2025-10-21T09:00:00.000Z"
}
```

---

## Sample Data

The `database-init.js` script includes realistic sample data:

### IT Assets (10 records)
- Laptops (Dell, Lenovo)
- Desktops (HP)
- Servers (Dell PowerEdge)
- Printers
- Network equipment (switches, routers)
- UPS units

### Assignees (8 records)
- Employees from various departments:
  - IT Department
  - Finance
  - HR
  - Marketing
  - Sales
  - Operations
  - Legal

### FA Assets (6 records)
- Fixed asset records with FA numbers
- Capitalization dates
- Floor locations

### Monitors (10 records)
- Various brands (Dell, LG, Samsung, HP, BenQ)
- Different locations
- Mixed status (In Use, Available, Maintenance)

---

## Backup & Restore

### Create Backup

```bash
# Make script executable (first time only)
chmod +x database-backup.sh

# Run backup
./database-backup.sh
```

**Output:**
```
🔄 Starting backup...
→ Backing up collection: assets
✅ assets backed up (10 records)
→ Backing up collection: assignees
✅ assignees backed up (8 records)
...
✅ Backup completed successfully!
📁 Backup location: ./backups/20251021_143022
```

**Backup Files Created:**
```
backups/20251021_143022/
├── assets.json
├── assignees.json
├── faassets.json
├── monitors.json
└── backup_info.txt
```

---

### Restore from Backup

```bash
# Make script executable (first time only)
chmod +x database-restore.sh

# List available backups
ls -d ./backups/*/

# Restore specific backup
./database-restore.sh ./backups/20251021_143022
```

**Output:**
```
⚠️  WARNING: This will REPLACE all data in the database!
Are you sure you want to continue? (yes/no): yes

🔄 Starting restore...
→ Restoring collection: assets
✅ assets restored (10 records)
...
✅ Restore completed!
```

---

## Database Management

### Using MongoDB Compass (GUI)

**Install:**
- Windows/Mac: Included with MongoDB installation
- Download: https://www.mongodb.com/products/compass

**Connect:**
1. Open MongoDB Compass
2. Enter connection string:
   - Local: `mongodb://localhost:27017`
   - Atlas: `mongodb+srv://...`
3. Click "Connect"

**Features:**
- ✅ Visual database browser
- ✅ Query builder
- ✅ Index management
- ✅ Schema analysis
- ✅ Performance monitoring

---

### Using MongoDB Shell (CLI)

**Connect:**
```bash
# Local
mongosh

# Remote
mongosh "mongodb+srv://cluster0.xxxxx.mongodb.net" --username admin
```

**Common Commands:**
```javascript
// Show databases
show dbs

// Switch to database
use it_asset_management

// Show collections
show collections

// Count documents
db.assets.countDocuments()

// Find all assets
db.assets.find()

// Find assets by status
db.assets.find({ status: "In Use" })

// Update asset
db.assets.updateOne(
  { _id: ObjectId("...") },
  { $set: { status: "Maintenance" } }
)

// Delete asset
db.assets.deleteOne({ _id: ObjectId("...") })

// Get database stats
db.stats()
```

---

### Database Maintenance

**View Database Statistics:**
```javascript
// In MongoDB shell
use it_asset_management
db.stats()
```

**Create Indexes for Performance:**
```javascript
// Assets - Index on status and location
db.assets.createIndex({ status: 1 })
db.assets.createIndex({ location: 1 })

// Assignees - Index on businessUnit
db.assignees.createIndex({ businessUnit: 1 })

// FA Assets - Index on assetStatus
db.faassets.createIndex({ assetStatus: 1 })

// Monitors - Index on status
db.monitors.createIndex({ status: 1 })
```

**Check Collection Sizes:**
```javascript
db.assets.stats()
db.assignees.stats()
db.faassets.stats()
db.monitors.stats()
```

---

## Troubleshooting

### Connection Issues

**Problem:** Cannot connect to MongoDB

**Solutions:**

1. **Check if MongoDB is running**
   ```bash
   # Windows
   services.msc → Look for "MongoDB"
   
   # Mac
   brew services list
   
   # Linux
   sudo systemctl status mongod
   ```

2. **Check connection string in .env**
   ```env
   # Local
   MONGODB_URI=mongodb://localhost:27017/it_asset_management
   
   # Atlas (check username, password, cluster name)
   MONGODB_URI=mongodb+srv://admin:password@cluster0.xxxxx.mongodb.net/it_asset_management
   ```

3. **For MongoDB Atlas:**
   - Verify IP whitelist
   - Check username/password
   - Ensure cluster is running

---

### Data Not Persisting

**Problem:** Data disappears after server restart

**Solutions:**

1. **Check database connection**
   ```javascript
   // Should see in server logs:
   ✅ MongoDB Connected Successfully
   ```

2. **Verify .env configuration**
   ```bash
   cat .env | grep MONGODB_URI
   ```

3. **Check if data is actually in database**
   ```bash
   mongosh
   use it_asset_management
   db.assets.find()
   ```

---

### Slow Queries

**Problem:** API responses are slow

**Solutions:**

1. **Create indexes**
   ```javascript
   db.assets.createIndex({ status: 1, location: 1 })
   ```

2. **Limit query results**
   ```javascript
   // In API calls, use pagination
   Asset.find().limit(50)
   ```

3. **Monitor slow queries**
   ```javascript
   db.setProfilingLevel(1, { slowms: 100 })
   db.system.profile.find().sort({ ts: -1 }).limit(5)
   ```

---

### Duplicate Key Errors

**Problem:** Error inserting duplicate records

**Solutions:**

1. **Check unique fields:**
   - `assignees.userId` must be unique
   - `faassets.assetNum` must be unique
   - `monitors.serial` must be unique

2. **Remove duplicates:**
   ```javascript
   // Find duplicates
   db.assignees.aggregate([
     { $group: { _id: "$userId", count: { $sum: 1 } } },
     { $match: { count: { $gt: 1 } } }
   ])
   
   // Delete duplicates (keep first)
   // Use with caution!
   ```

---

## Summary

**✅ Database Setup Complete When You:**
1. Have MongoDB running (local or Atlas)
2. Configured .env with correct connection string
3. Ran `node database-init.js` successfully
4. Can connect to database via Compass or shell
5. See sample data in collections

**🎯 Next Steps:**
1. Start API server: `npm start`
2. Test endpoints: `http://localhost:3000/api/assets`
3. Create regular backups: `./database-backup.sh`
4. Monitor performance via Compass

---

**Need Help?**
- MongoDB Docs: https://docs.mongodb.com/
- Mongoose Docs: https://mongoosejs.com/
- MongoDB University: https://university.mongodb.com/ (Free courses)
