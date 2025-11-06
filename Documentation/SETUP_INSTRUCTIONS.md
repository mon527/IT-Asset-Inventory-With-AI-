# 🚀 Quick Start Guide - API Setup

## Complete Setup in 15 Minutes!

---

## Prerequisites

### 1. Install Node.js
- Download from: https://nodejs.org/
- Choose the LTS (Long Term Support) version
- Verify installation:
```bash
node --version
npm --version
```

### 2. Install MongoDB
Choose ONE option:

**Option A: MongoDB Atlas (Cloud - Recommended for beginners)**
- Go to: https://www.mongodb.com/cloud/atlas/register
- Create free account
- Create a free cluster (512MB free)
- Get connection string
- Whitelist your IP address

**Option B: MongoDB Local Install**
- Windows: Download from https://www.mongodb.com/try/download/community
- Mac: `brew install mongodb-community`
- Linux: `sudo apt-get install mongodb`

---

## Step-by-Step Installation

### Step 1: Create Project Folder
```bash
mkdir IT_Asset_API
cd IT_Asset_API
```

### Step 2: Copy Files
Copy these files into your IT_Asset_API folder:
- `server.js`
- `package.json`
- `.env.example`

### Step 3: Install Dependencies
```bash
npm install
```

This will install:
- express (web server)
- mongoose (MongoDB driver)
- cors (allow frontend to connect)
- morgan (logging)
- dotenv (environment variables)

### Step 4: Configure Environment
```bash
# Copy .env.example to .env
cp .env.example .env

# Edit .env file with your settings
# On Windows: notepad .env
# On Mac/Linux: nano .env
```

**For Local MongoDB:**
```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/it_asset_management
FRONTEND_URL=*
```

**For MongoDB Atlas:**
```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/it_asset_management
FRONTEND_URL=*
```

### Step 5: Start the Server
```bash
npm start
```

You should see:
```
╔════════════════════════════════════════╗
║  IT Asset Management API Server       ║
║  Version: 1.0.0                        ║
║  Port: 3000                            ║
║  Environment: development              ║
║                                        ║
║  API Documentation:                    ║
║  http://localhost:3000/                ║
║  Health Check:                         ║
║  http://localhost:3000/api/health      ║
╚════════════════════════════════════════╝
✅ MongoDB Connected Successfully
```

### Step 6: Test the API

Open your browser and go to:
```
http://localhost:3000/api/health
```

You should see:
```json
{
  "success": true,
  "message": "Server is running",
  "mongodb": "connected"
}
```

---

## Testing with Postman

### 1. Download Postman
https://www.postman.com/downloads/

### 2. Import this collection or test manually:

**Test 1: Create an Asset**
```
POST http://localhost:3000/api/assets
Body (JSON):
{
  "assetType": "Laptop",
  "location": "Manila Office",
  "description": "Dell Latitude 5420",
  "model": "LAT-5420",
  "status": "In Use",
  "count": 1,
  "notes": "Test asset"
}
```

**Test 2: Get All Assets**
```
GET http://localhost:3000/api/assets
```

**Test 3: Get Dashboard Stats**
```
GET http://localhost:3000/api/stats
```

---

## Integrating with Your Frontend

### Step 1: Add API Integration Script
Add this line to your `index.html` before the closing `</body>` tag:
```html
<script src="api-integration.js"></script>
```

### Step 2: Update Your Script.js

Replace the data loading sections with API calls:

**Before (Old Code):**
```javascript
let inventory = []; // Array in memory

function loadInventory() {
    displayInventory(inventory);
}
```

**After (New Code):**
```javascript
// Remove the inventory array
// Use API instead

async function loadInventory() {
    showLoading();
    const assets = await getAllAssets();
    displayInventory(assets);
    hideLoading();
}
```

### Step 3: Update Add Function

**Before:**
```javascript
function addAsset(data) {
    inventory.push(data);
    displayInventory(inventory);
}
```

**After:**
```javascript
async function addAsset(data) {
    showLoading();
    const newAsset = await createAsset(data);
    if (newAsset) {
        await loadInventory();
    }
    hideLoading();
}
```

### Step 4: Update Delete Function

**Before:**
```javascript
function deleteAsset(index) {
    inventory.splice(index, 1);
    displayInventory(inventory);
}
```

**After:**
```javascript
async function deleteAssetHandler(id) {
    if (confirm('Delete this asset?')) {
        showLoading();
        await deleteAsset(id);
        await loadInventory();
        hideLoading();
    }
}
```

---

## Troubleshooting

### Problem: "Cannot connect to MongoDB"
**Solution:**
1. Check if MongoDB is running:
   - Local: `sudo systemctl status mongodb` (Linux)
   - Local: Open MongoDB Compass
   - Atlas: Check your connection string and IP whitelist

### Problem: "Port 3000 already in use"
**Solution:**
1. Change port in `.env` file: `PORT=3001`
2. Or kill the process using port 3000:
   - Windows: `netstat -ano | findstr :3000` then `taskkill /PID [PID] /F`
   - Mac/Linux: `lsof -ti:3000 | xargs kill`

### Problem: "CORS error" in browser
**Solution:**
1. Make sure your backend is running
2. Check FRONTEND_URL in `.env`
3. Try setting it to `*` for development

### Problem: API returns 404
**Solution:**
1. Check the endpoint URL (should start with `/api/`)
2. Verify server is running on correct port
3. Check API_BASE_URL in `api-integration.js`

---

## Development Tips

### 1. Use Nodemon for Auto-Restart
```bash
npm install -g nodemon
nodemon server.js
```

### 2. Enable Detailed Logging
In your `.env`:
```env
NODE_ENV=development
```

### 3. View Database Contents
- Install MongoDB Compass (GUI tool)
- Connect to your database
- Browse collections: assets, assignees, faassets, monitors

### 4. Backup Your Data
```bash
# Export all data
mongodump --db it_asset_management --out ./backup

# Restore data
mongorestore --db it_asset_management ./backup/it_asset_management
```

---

## Production Deployment

### Option 1: Heroku (Free Tier)

1. Install Heroku CLI: https://devcenter.heroku.com/articles/heroku-cli

2. Login and create app:
```bash
heroku login
heroku create your-app-name
```

3. Add MongoDB addon:
```bash
heroku addons:create mongolab:sandbox
```

4. Deploy:
```bash
git init
git add .
git commit -m "Initial commit"
git push heroku main
```

### Option 2: AWS EC2

1. Create EC2 instance (Ubuntu)
2. Install Node.js and MongoDB
3. Upload your files
4. Run with PM2:
```bash
npm install -g pm2
pm2 start server.js
pm2 save
```

### Option 3: DigitalOcean

1. Create Droplet ($5/month)
2. Use One-Click Node.js app
3. Upload files via SFTP
4. Configure Nginx as reverse proxy

---

## Next Steps

1. ✅ API is running
2. ✅ Database is connected
3. ✅ Test endpoints work

**Now you can:**
- Integrate frontend with API
- Add user authentication
- Deploy to production
- Build mobile app
- Create reports
- Add advanced features

---

## Common Commands

```bash
# Start server
npm start

# Start with auto-restart (development)
npm run dev

# Check if server is running
curl http://localhost:3000/api/health

# View logs
tail -f logs/app.log

# Stop server (if running in background)
pkill -f node
```

---

## Security Checklist for Production

- [ ] Change JWT_SECRET to a strong random value
- [ ] Set NODE_ENV=production
- [ ] Enable HTTPS
- [ ] Configure proper CORS (not *)
- [ ] Set up rate limiting
- [ ] Enable authentication
- [ ] Use environment variables for secrets
- [ ] Set up database backups
- [ ] Configure firewall
- [ ] Use a process manager (PM2)

---

## Support Resources

### Documentation:
- Node.js: https://nodejs.org/docs/
- Express: https://expressjs.com/
- MongoDB: https://docs.mongodb.com/
- Mongoose: https://mongoosejs.com/docs/

### Community:
- Stack Overflow: Tag with [node.js] [express] [mongodb]
- GitHub Issues: Create issues for bugs
- Discord/Slack: Join Node.js communities

---

## Summary

**What You've Built:**
- ✅ RESTful API with Node.js + Express
- ✅ MongoDB database for persistence
- ✅ CRUD operations for all asset types
- ✅ Dashboard statistics endpoint
- ✅ Export functionality
- ✅ Production-ready architecture

**Time Investment:**
- Setup: 10-15 minutes
- Integration: 1-2 hours
- Deployment: 30 minutes
- **Total: 2-3 hours to go from local app to production API!**

**What's Next:**
- Add authentication
- Create user roles
- Build mobile app
- Add real-time updates
- Integrate with other systems

---

**Congratulations! Your IT Asset Management System now has a professional API backend! 🎉**
