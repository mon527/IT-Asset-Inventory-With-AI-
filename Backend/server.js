// server.js - Main Backend Server for IT Asset Management System
// Node.js + Express + MongoDB

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const app = express();

// ==========================================
// MIDDLEWARE
// ==========================================

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS - Allow frontend to connect
app.use(cors({
    origin: process.env.FRONTEND_URL || '*',
    credentials: true
}));

// Logging
app.use(morgan('dev'));

// ==========================================
// DATABASE CONNECTION
// ==========================================

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/it_asset_management';

mongoose.connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => console.log('✅ MongoDB Connected Successfully'))
.catch((err) => {
    console.error('❌ MongoDB Connection Error:', err);
    process.exit(1);
});

// ==========================================
// MODELS
// ==========================================

// IT Asset Schema
const assetSchema = new mongoose.Schema({
    assetType: { type: String, required: true },
    location: { type: String, required: true },
    description: { type: String, required: true },
    model: { type: String },
    status: { type: String, default: 'Available' },
    count: { type: Number, default: 1 },
    notes: { type: String }
}, { timestamps: true });

// Laptop Assignee Schema
const assigneeSchema = new mongoose.Schema({
    fullName: { type: String, required: true },
    userId: { type: String, required: true, unique: true },
    businessUnit: { type: String, required: true },
    computerName: { type: String },
    serialNumber: { type: String },
    model: { type: String },
    remarks: { type: String }
}, { timestamps: true });

// FA IT Asset Schema
const faAssetSchema = new mongoose.Schema({
    location: { type: String, required: true },
    assetType: { type: String, required: true },
    assetNum: { type: String, required: true, unique: true },
    inventoryNum: { type: String },
    assetDescription: { type: String },
    capitalizedOn: { type: String },
    model: { type: String },
    serialNumber: { type: String },
    assetStatus: { type: String, default: 'Available' },
    floorLocation: { type: String }
}, { timestamps: true });

// Monitor Schema
const monitorSchema = new mongoose.Schema({
    model: { type: String, required: true },
    serial: { type: String, required: true, unique: true },
    floorLocation: { type: String },
    status: { type: String, default: 'Available' }
}, { timestamps: true });

// Create Models
const Asset = mongoose.model('Asset', assetSchema);
const Assignee = mongoose.model('Assignee', assigneeSchema);
const FaAsset = mongoose.model('FaAsset', faAssetSchema);
const Monitor = mongoose.model('Monitor', monitorSchema);

// ==========================================
// HELPER FUNCTIONS
// ==========================================

// Success response
const sendSuccess = (res, data, message = 'Success') => {
    res.json({
        success: true,
        message,
        data
    });
};

// Error response
const sendError = (res, error, statusCode = 500) => {
    res.status(statusCode).json({
        success: false,
        error: error.message || 'An error occurred'
    });
};

// Pagination helper
const paginate = (query, page = 1, limit = 50) => {
    const skip = (page - 1) * limit;
    return query.skip(skip).limit(limit);
};

// ==========================================
// API ROUTES - IT ASSETS
// ==========================================

// Get all IT assets
app.get('/api/assets', async (req, res) => {
    try {
        const { status, location, assetType, page = 1, limit = 50 } = req.query;
        
        // Build filter
        const filter = {};
        if (status) filter.status = status;
        if (location) filter.location = new RegExp(location, 'i');
        if (assetType) filter.assetType = new RegExp(assetType, 'i');
        
        // Get total count
        const total = await Asset.countDocuments(filter);
        
        // Get paginated results
        const assets = await paginate(
            Asset.find(filter).sort({ createdAt: -1 }),
            parseInt(page),
            parseInt(limit)
        );
        
        res.json({
            success: true,
            data: assets,
            pagination: {
                total,
                page: parseInt(page),
                pages: Math.ceil(total / limit),
                limit: parseInt(limit)
            }
        });
    } catch (error) {
        sendError(res, error);
    }
});

// Get single IT asset
app.get('/api/assets/:id', async (req, res) => {
    try {
        const asset = await Asset.findById(req.params.id);
        if (!asset) {
            return res.status(404).json({ success: false, error: 'Asset not found' });
        }
        sendSuccess(res, asset);
    } catch (error) {
        sendError(res, error);
    }
});

// Create IT asset
app.post('/api/assets', async (req, res) => {
    try {
        const asset = new Asset(req.body);
        await asset.save();
        sendSuccess(res, asset, 'Asset created successfully');
    } catch (error) {
        sendError(res, error, 400);
    }
});

// Update IT asset
app.put('/api/assets/:id', async (req, res) => {
    try {
        const asset = await Asset.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if (!asset) {
            return res.status(404).json({ success: false, error: 'Asset not found' });
        }
        sendSuccess(res, asset, 'Asset updated successfully');
    } catch (error) {
        sendError(res, error, 400);
    }
});

// Delete IT asset
app.delete('/api/assets/:id', async (req, res) => {
    try {
        const asset = await Asset.findByIdAndDelete(req.params.id);
        if (!asset) {
            return res.status(404).json({ success: false, error: 'Asset not found' });
        }
        sendSuccess(res, asset, 'Asset deleted successfully');
    } catch (error) {
        sendError(res, error);
    }
});

// Bulk upload IT assets
app.post('/api/assets/bulk', async (req, res) => {
    try {
        const assets = await Asset.insertMany(req.body);
        sendSuccess(res, assets, `${assets.length} assets created successfully`);
    } catch (error) {
        sendError(res, error, 400);
    }
});

// ==========================================
// API ROUTES - ASSIGNEES
// ==========================================

// Get all assignees
app.get('/api/assignees', async (req, res) => {
    try {
        const { businessUnit, page = 1, limit = 50 } = req.query;
        
        const filter = {};
        if (businessUnit) filter.businessUnit = new RegExp(businessUnit, 'i');
        
        const total = await Assignee.countDocuments(filter);
        const assignees = await paginate(
            Assignee.find(filter).sort({ fullName: 1 }),
            parseInt(page),
            parseInt(limit)
        );
        
        res.json({
            success: true,
            data: assignees,
            pagination: {
                total,
                page: parseInt(page),
                pages: Math.ceil(total / limit),
                limit: parseInt(limit)
            }
        });
    } catch (error) {
        sendError(res, error);
    }
});

// Get single assignee
app.get('/api/assignees/:id', async (req, res) => {
    try {
        const assignee = await Assignee.findById(req.params.id);
        if (!assignee) {
            return res.status(404).json({ success: false, error: 'Assignee not found' });
        }
        sendSuccess(res, assignee);
    } catch (error) {
        sendError(res, error);
    }
});

// Create assignee
app.post('/api/assignees', async (req, res) => {
    try {
        const assignee = new Assignee(req.body);
        await assignee.save();
        sendSuccess(res, assignee, 'Assignee created successfully');
    } catch (error) {
        sendError(res, error, 400);
    }
});

// Update assignee
app.put('/api/assignees/:id', async (req, res) => {
    try {
        const assignee = await Assignee.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if (!assignee) {
            return res.status(404).json({ success: false, error: 'Assignee not found' });
        }
        sendSuccess(res, assignee, 'Assignee updated successfully');
    } catch (error) {
        sendError(res, error, 400);
    }
});

// Delete assignee
app.delete('/api/assignees/:id', async (req, res) => {
    try {
        const assignee = await Assignee.findByIdAndDelete(req.params.id);
        if (!assignee) {
            return res.status(404).json({ success: false, error: 'Assignee not found' });
        }
        sendSuccess(res, assignee, 'Assignee deleted successfully');
    } catch (error) {
        sendError(res, error);
    }
});

// ==========================================
// API ROUTES - FA ASSETS
// ==========================================

// Get all FA assets
app.get('/api/fa-assets', async (req, res) => {
    try {
        const { location, assetStatus, page = 1, limit = 50 } = req.query;
        
        const filter = {};
        if (location) filter.location = new RegExp(location, 'i');
        if (assetStatus) filter.assetStatus = assetStatus;
        
        const total = await FaAsset.countDocuments(filter);
        const faAssets = await paginate(
            FaAsset.find(filter).sort({ createdAt: -1 }),
            parseInt(page),
            parseInt(limit)
        );
        
        res.json({
            success: true,
            data: faAssets,
            pagination: {
                total,
                page: parseInt(page),
                pages: Math.ceil(total / limit),
                limit: parseInt(limit)
            }
        });
    } catch (error) {
        sendError(res, error);
    }
});

// Create FA asset
app.post('/api/fa-assets', async (req, res) => {
    try {
        const faAsset = new FaAsset(req.body);
        await faAsset.save();
        sendSuccess(res, faAsset, 'FA Asset created successfully');
    } catch (error) {
        sendError(res, error, 400);
    }
});

// Update FA asset
app.put('/api/fa-assets/:id', async (req, res) => {
    try {
        const faAsset = await FaAsset.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if (!faAsset) {
            return res.status(404).json({ success: false, error: 'FA Asset not found' });
        }
        sendSuccess(res, faAsset, 'FA Asset updated successfully');
    } catch (error) {
        sendError(res, error, 400);
    }
});

// Delete FA asset
app.delete('/api/fa-assets/:id', async (req, res) => {
    try {
        const faAsset = await FaAsset.findByIdAndDelete(req.params.id);
        if (!faAsset) {
            return res.status(404).json({ success: false, error: 'FA Asset not found' });
        }
        sendSuccess(res, faAsset, 'FA Asset deleted successfully');
    } catch (error) {
        sendError(res, error);
    }
});

// ==========================================
// API ROUTES - MONITORS
// ==========================================

// Get all monitors
app.get('/api/monitors', async (req, res) => {
    try {
        const { status, page = 1, limit = 50 } = req.query;
        
        const filter = {};
        if (status) filter.status = status;
        
        const total = await Monitor.countDocuments(filter);
        const monitors = await paginate(
            Monitor.find(filter).sort({ createdAt: -1 }),
            parseInt(page),
            parseInt(limit)
        );
        
        res.json({
            success: true,
            data: monitors,
            pagination: {
                total,
                page: parseInt(page),
                pages: Math.ceil(total / limit),
                limit: parseInt(limit)
            }
        });
    } catch (error) {
        sendError(res, error);
    }
});

// Create monitor
app.post('/api/monitors', async (req, res) => {
    try {
        const monitor = new Monitor(req.body);
        await monitor.save();
        sendSuccess(res, monitor, 'Monitor created successfully');
    } catch (error) {
        sendError(res, error, 400);
    }
});

// Update monitor
app.put('/api/monitors/:id', async (req, res) => {
    try {
        const monitor = await Monitor.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if (!monitor) {
            return res.status(404).json({ success: false, error: 'Monitor not found' });
        }
        sendSuccess(res, monitor, 'Monitor updated successfully');
    } catch (error) {
        sendError(res, error, 400);
    }
});

// Delete monitor
app.delete('/api/monitors/:id', async (req, res) => {
    try {
        const monitor = await Monitor.findByIdAndDelete(req.params.id);
        if (!monitor) {
            return res.status(404).json({ success: false, error: 'Monitor not found' });
        }
        sendSuccess(res, monitor, 'Monitor deleted successfully');
    } catch (error) {
        sendError(res, error);
    }
});

// ==========================================
// API ROUTES - DASHBOARD & STATS
// ==========================================

// Get dashboard statistics
app.get('/api/stats', async (req, res) => {
    try {
        const [
            totalAssets,
            totalAssignees,
            totalFaAssets,
            totalMonitors,
            assetsByStatus,
            assetsByLocation
        ] = await Promise.all([
            Asset.countDocuments(),
            Assignee.countDocuments(),
            FaAsset.countDocuments(),
            Monitor.countDocuments(),
            Asset.aggregate([
                { $group: { _id: '$status', count: { $sum: '$count' } } }
            ]),
            Asset.aggregate([
                { $group: { _id: '$location', count: { $sum: '$count' } } }
            ])
        ]);
        
        res.json({
            success: true,
            data: {
                totals: {
                    assets: totalAssets,
                    assignees: totalAssignees,
                    faAssets: totalFaAssets,
                    monitors: totalMonitors
                },
                assetsByStatus,
                assetsByLocation
            }
        });
    } catch (error) {
        sendError(res, error);
    }
});

// Export all data
app.get('/api/export/all', async (req, res) => {
    try {
        const [assets, assignees, faAssets, monitors] = await Promise.all([
            Asset.find(),
            Assignee.find(),
            FaAsset.find(),
            Monitor.find()
        ]);
        
        res.json({
            success: true,
            data: {
                assets,
                assignees,
                faAssets,
                monitors,
                exportedAt: new Date()
            }
        });
    } catch (error) {
        sendError(res, error);
    }
});

// ==========================================
// HEALTH CHECK
// ==========================================

app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'Server is running',
        timestamp: new Date(),
        mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
    });
});

// Root route
app.get('/', (req, res) => {
    res.json({
        message: 'IT Asset Management API',
        version: '1.0.0',
        endpoints: {
            assets: '/api/assets',
            assignees: '/api/assignees',
            faAssets: '/api/fa-assets',
            monitors: '/api/monitors',
            stats: '/api/stats',
            export: '/api/export/all',
            health: '/api/health'
        }
    });
});

// ==========================================
// ERROR HANDLING
// ==========================================

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Route not found'
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        success: false,
        error: 'Internal server error'
    });
});

// ==========================================
// START SERVER
// ==========================================

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════╗
║  IT Asset Management API Server       ║
║  Version: 1.0.0                        ║
║  Port: ${PORT}                          ║
║  Environment: ${process.env.NODE_ENV || 'development'}              ║
║                                        ║
║  API Documentation:                    ║
║  http://localhost:${PORT}/              ║
║  Health Check:                         ║
║  http://localhost:${PORT}/api/health   ║
╚════════════════════════════════════════╝
    `);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
    console.error('Unhandled Promise Rejection:', err);
    process.exit(1);
});
