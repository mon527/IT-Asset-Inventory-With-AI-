// database-init.js
// Database Initialization Script
// This script creates collections and populates them with sample data

const mongoose = require('mongoose');
require('dotenv').config();

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/it_asset_management';

// ==========================================
// SCHEMAS
// ==========================================

const assetSchema = new mongoose.Schema({
    assetType: { type: String, required: true },
    location: { type: String, required: true },
    description: { type: String, required: true },
    model: { type: String },
    status: { type: String, default: 'Available' },
    count: { type: Number, default: 1 },
    notes: { type: String }
}, { timestamps: true });

const assigneeSchema = new mongoose.Schema({
    fullName: { type: String, required: true },
    userId: { type: String, required: true, unique: true },
    businessUnit: { type: String, required: true },
    computerName: { type: String },
    serialNumber: { type: String },
    model: { type: String },
    remarks: { type: String }
}, { timestamps: true });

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
// SAMPLE DATA
// ==========================================

const sampleAssets = [
    {
        assetType: 'Laptop',
        location: 'Manila Office',
        description: 'Dell Latitude 5420',
        model: 'LAT-5420',
        status: 'In Use',
        count: 15,
        notes: 'Standard employee laptops'
    },
    {
        assetType: 'Desktop',
        location: 'Manila Office',
        description: 'HP EliteDesk 800 G6',
        model: 'ED-800-G6',
        status: 'In Use',
        count: 25,
        notes: 'Office desktops'
    },
    {
        assetType: 'Server',
        location: 'Data Center',
        description: 'Dell PowerEdge R740',
        model: 'PE-R740',
        status: 'In Use',
        count: 3,
        notes: 'Production servers'
    },
    {
        assetType: 'Laptop',
        location: 'Cebu Office',
        description: 'Lenovo ThinkPad X1 Carbon',
        model: 'X1-C-G9',
        status: 'Available',
        count: 5,
        notes: 'Executive laptops'
    },
    {
        assetType: 'Desktop',
        location: 'Manila Office',
        description: 'HP ProDesk 400 G7',
        model: 'PD-400-G7',
        status: 'Maintenance',
        count: 3,
        notes: 'Under repair'
    },
    {
        assetType: 'Printer',
        location: 'Manila Office',
        description: 'HP LaserJet Pro MFP',
        model: 'LJ-MFP-M428',
        status: 'In Use',
        count: 8,
        notes: 'Department printers'
    },
    {
        assetType: 'Switch',
        location: 'Network Room',
        description: 'Cisco Catalyst 2960',
        model: 'C2960-48TC',
        status: 'In Use',
        count: 4,
        notes: 'Network switches'
    },
    {
        assetType: 'Router',
        location: 'Network Room',
        description: 'Cisco ISR 4331',
        model: 'ISR-4331',
        status: 'In Use',
        count: 2,
        notes: 'Main routers'
    },
    {
        assetType: 'UPS',
        location: 'Data Center',
        description: 'APC Smart-UPS 3000VA',
        model: 'SMT3000',
        status: 'In Use',
        count: 6,
        notes: 'Power backup'
    },
    {
        assetType: 'Laptop',
        location: 'Davao Office',
        description: 'Dell Latitude 7420',
        model: 'LAT-7420',
        status: 'For Pull Out',
        count: 2,
        notes: 'End of lease'
    }
];

const sampleAssignees = [
    {
        fullName: 'Juan Dela Cruz',
        userId: 'JDELACRUZ',
        businessUnit: 'IT Department',
        computerName: 'IT-LAPTOP-001',
        serialNumber: 'DL5420-SN001',
        model: 'Dell Latitude 5420',
        remarks: 'System Administrator'
    },
    {
        fullName: 'Maria Santos',
        userId: 'MSANTOS',
        businessUnit: 'Finance',
        computerName: 'FIN-LAPTOP-001',
        serialNumber: 'DL5420-SN002',
        model: 'Dell Latitude 5420',
        remarks: 'Senior Accountant'
    },
    {
        fullName: 'Jose Rizal',
        userId: 'JRIZAL',
        businessUnit: 'HR',
        computerName: 'HR-LAPTOP-001',
        serialNumber: 'X1C-SN001',
        model: 'Lenovo ThinkPad X1 Carbon',
        remarks: 'HR Manager'
    },
    {
        fullName: 'Ana Reyes',
        userId: 'AREYES',
        businessUnit: 'Marketing',
        computerName: 'MKT-LAPTOP-001',
        serialNumber: 'DL5420-SN003',
        model: 'Dell Latitude 5420',
        remarks: 'Marketing Specialist'
    },
    {
        fullName: 'Carlos Garcia',
        userId: 'CGARCIA',
        businessUnit: 'IT Department',
        computerName: 'IT-LAPTOP-002',
        serialNumber: 'DL7420-SN001',
        model: 'Dell Latitude 7420',
        remarks: 'Network Engineer'
    },
    {
        fullName: 'Sofia Lopez',
        userId: 'SLOPEZ',
        businessUnit: 'Sales',
        computerName: 'SALES-LAPTOP-001',
        serialNumber: 'DL5420-SN004',
        model: 'Dell Latitude 5420',
        remarks: 'Sales Manager'
    },
    {
        fullName: 'Miguel Torres',
        userId: 'MTORRES',
        businessUnit: 'Operations',
        computerName: 'OPS-LAPTOP-001',
        serialNumber: 'X1C-SN002',
        model: 'Lenovo ThinkPad X1 Carbon',
        remarks: 'Operations Director'
    },
    {
        fullName: 'Isabella Ramos',
        userId: 'IRAMOS',
        businessUnit: 'Legal',
        computerName: 'LEGAL-LAPTOP-001',
        serialNumber: 'DL5420-SN005',
        model: 'Dell Latitude 5420',
        remarks: 'Legal Counsel'
    }
];

const sampleFaAssets = [
    {
        location: 'Manila',
        assetType: 'Computer',
        assetNum: 'FA-2024-001',
        inventoryNum: 'INV-2024-001',
        assetDescription: 'Dell Latitude 5420 Laptop',
        capitalizedOn: '2024-01-15',
        model: 'LAT-5420',
        serialNumber: 'DL5420-FA001',
        assetStatus: 'In Use',
        floorLocation: '3rd Floor - IT Department'
    },
    {
        location: 'Manila',
        assetType: 'Computer',
        assetNum: 'FA-2024-002',
        inventoryNum: 'INV-2024-002',
        assetDescription: 'HP EliteDesk 800 Desktop',
        capitalizedOn: '2024-01-20',
        model: 'ED-800-G6',
        serialNumber: 'HP800-FA001',
        assetStatus: 'In Use',
        floorLocation: '2nd Floor - Finance'
    },
    {
        location: 'Manila',
        assetType: 'Server',
        assetNum: 'FA-2023-015',
        inventoryNum: 'INV-2023-015',
        assetDescription: 'Dell PowerEdge R740 Server',
        capitalizedOn: '2023-06-10',
        model: 'PE-R740',
        serialNumber: 'DELPE-R740-001',
        assetStatus: 'In Use',
        floorLocation: 'Data Center - Rack A1'
    },
    {
        location: 'Cebu',
        assetType: 'Computer',
        assetNum: 'FA-2024-010',
        inventoryNum: 'INV-2024-010',
        assetDescription: 'Lenovo ThinkPad X1 Carbon',
        capitalizedOn: '2024-02-01',
        model: 'X1-C-G9',
        serialNumber: 'X1C-FA001',
        assetStatus: 'Available',
        floorLocation: 'Cebu Office - 5th Floor'
    },
    {
        location: 'Manila',
        assetType: 'Printer',
        assetNum: 'FA-2023-025',
        inventoryNum: 'INV-2023-025',
        assetDescription: 'HP LaserJet Pro MFP M428',
        capitalizedOn: '2023-08-15',
        model: 'LJ-MFP-M428',
        serialNumber: 'HPLJ-M428-001',
        assetStatus: 'In Use',
        floorLocation: '3rd Floor - Common Area'
    },
    {
        location: 'Manila',
        assetType: 'Network Equipment',
        assetNum: 'FA-2023-030',
        inventoryNum: 'INV-2023-030',
        assetDescription: 'Cisco Catalyst 2960 Switch',
        capitalizedOn: '2023-09-20',
        model: 'C2960-48TC',
        serialNumber: 'CISCO-2960-001',
        assetStatus: 'In Use',
        floorLocation: 'Network Room - Main Cabinet'
    }
];

const sampleMonitors = [
    {
        model: 'Dell P2422H',
        serial: 'DLP2422H-001',
        floorLocation: '3rd Floor - Workstation 1',
        status: 'In Use'
    },
    {
        model: 'Dell P2422H',
        serial: 'DLP2422H-002',
        floorLocation: '3rd Floor - Workstation 2',
        status: 'In Use'
    },
    {
        model: 'LG 24MK430H',
        serial: 'LG24MK-001',
        floorLocation: '2nd Floor - Finance Dept',
        status: 'In Use'
    },
    {
        model: 'Samsung S24F350',
        serial: 'SAMS24F-001',
        floorLocation: '2nd Floor - HR Dept',
        status: 'Available'
    },
    {
        model: 'Dell P2422H',
        serial: 'DLP2422H-003',
        floorLocation: '4th Floor - Marketing',
        status: 'In Use'
    },
    {
        model: 'HP E243',
        serial: 'HPE243-001',
        floorLocation: '3rd Floor - IT Department',
        status: 'Maintenance'
    },
    {
        model: 'LG 27UK850',
        serial: 'LG27UK-001',
        floorLocation: '5th Floor - Executive Office',
        status: 'In Use'
    },
    {
        model: 'Dell P2422H',
        serial: 'DLP2422H-004',
        floorLocation: 'Storage Room',
        status: 'Available'
    },
    {
        model: 'Samsung S24F350',
        serial: 'SAMS24F-002',
        floorLocation: '2nd Floor - Training Room',
        status: 'Available'
    },
    {
        model: 'BenQ GW2480',
        serial: 'BENQ-GW2480-001',
        floorLocation: '3rd Floor - Conference Room',
        status: 'In Use'
    }
];

// ==========================================
// INITIALIZATION FUNCTION
// ==========================================

async function initializeDatabase() {
    try {
        console.log('🔄 Connecting to MongoDB...');
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connected to MongoDB successfully!');
        console.log(`📊 Database: ${mongoose.connection.name}`);
        console.log('');

        // Clear existing data (optional - comment out if you want to keep existing data)
        console.log('🗑️  Clearing existing data...');
        await Asset.deleteMany({});
        await Assignee.deleteMany({});
        await FaAsset.deleteMany({});
        await Monitor.deleteMany({});
        console.log('✅ Existing data cleared');
        console.log('');

        // Insert sample data
        console.log('📝 Inserting sample data...');
        
        // Insert Assets
        console.log('  → Inserting IT Assets...');
        const assets = await Asset.insertMany(sampleAssets);
        console.log(`  ✅ ${assets.length} IT Assets created`);

        // Insert Assignees
        console.log('  → Inserting Assignees...');
        const assignees = await Assignee.insertMany(sampleAssignees);
        console.log(`  ✅ ${assignees.length} Assignees created`);

        // Insert FA Assets
        console.log('  → Inserting FA Assets...');
        const faAssets = await FaAsset.insertMany(sampleFaAssets);
        console.log(`  ✅ ${faAssets.length} FA Assets created`);

        // Insert Monitors
        console.log('  → Inserting Monitors...');
        const monitors = await Monitor.insertMany(sampleMonitors);
        console.log(`  ✅ ${monitors.length} Monitors created`);

        console.log('');
        console.log('═══════════════════════════════════════');
        console.log('🎉 DATABASE INITIALIZATION COMPLETE!');
        console.log('═══════════════════════════════════════');
        console.log('');
        console.log('📊 Summary:');
        console.log(`   IT Assets:   ${assets.length} records`);
        console.log(`   Assignees:   ${assignees.length} records`);
        console.log(`   FA Assets:   ${faAssets.length} records`);
        console.log(`   Monitors:    ${monitors.length} records`);
        console.log(`   TOTAL:       ${assets.length + assignees.length + faAssets.length + monitors.length} records`);
        console.log('');
        console.log('🚀 You can now start your API server:');
        console.log('   npm start');
        console.log('');
        console.log('🌐 Test your API:');
        console.log('   http://localhost:3000/api/assets');
        console.log('   http://localhost:3000/api/assignees');
        console.log('   http://localhost:3000/api/fa-assets');
        console.log('   http://localhost:3000/api/monitors');
        console.log('');

    } catch (error) {
        console.error('❌ Error initializing database:', error);
        process.exit(1);
    } finally {
        await mongoose.connection.close();
        console.log('👋 Database connection closed');
    }
}

// Run initialization
initializeDatabase();
