// test-database-connection.js
// Quick script to test MongoDB connection
// Usage: node test-database-connection.js

const mongoose = require('mongoose');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/it_asset_management';

console.log('╔════════════════════════════════════════╗');
console.log('║  MongoDB Connection Test               ║');
console.log('╚════════════════════════════════════════╝');
console.log('');

console.log('🔍 Configuration:');
console.log(`   URI: ${MONGODB_URI.replace(/:[^:@]+@/, ':****@')}`); // Hide password
console.log('');

console.log('🔄 Attempting to connect...');
console.log('');

const testConnection = async () => {
    try {
        // Set timeout for connection
        const options = {
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 5000,
        };

        await mongoose.connect(MONGODB_URI, options);

        console.log('✅ SUCCESS! Connected to MongoDB');
        console.log('');
        
        // Get connection info
        const db = mongoose.connection.db;
        const admin = db.admin();
        
        console.log('📊 Database Information:');
        console.log(`   Database Name: ${db.databaseName}`);
        console.log(`   Host: ${mongoose.connection.host}`);
        console.log(`   Port: ${mongoose.connection.port}`);
        console.log(`   Ready State: ${mongoose.connection.readyState === 1 ? 'Connected' : 'Not Connected'}`);
        console.log('');

        // List collections
        const collections = await db.listCollections().toArray();
        console.log('📁 Collections:');
        if (collections.length === 0) {
            console.log('   No collections found (database is empty)');
            console.log('   Run: node database-init.js to initialize with sample data');
        } else {
            for (const collection of collections) {
                const count = await db.collection(collection.name).countDocuments();
                console.log(`   ✓ ${collection.name} (${count} documents)`);
            }
        }
        console.log('');

        // Database stats
        try {
            const stats = await db.stats();
            console.log('💾 Database Statistics:');
            console.log(`   Data Size: ${(stats.dataSize / 1024 / 1024).toFixed(2)} MB`);
            console.log(`   Storage Size: ${(stats.storageSize / 1024 / 1024).toFixed(2)} MB`);
            console.log(`   Collections: ${stats.collections}`);
            console.log(`   Indexes: ${stats.indexes}`);
            console.log('');
        } catch (error) {
            // Stats might not be available in some MongoDB configurations
        }

        console.log('╔════════════════════════════════════════╗');
        console.log('║  ✅ All Tests Passed!                  ║');
        console.log('╚════════════════════════════════════════╝');
        console.log('');
        console.log('🎉 Your database is ready!');
        console.log('');
        console.log('Next steps:');
        console.log('  1. Start API server: npm start');
        console.log('  2. Visit: http://localhost:3000/api/health');
        console.log('  3. Test API: http://localhost:3000/api/assets');
        console.log('');

    } catch (error) {
        console.log('❌ CONNECTION FAILED!');
        console.log('');
        console.log('Error Details:');
        console.log(`   ${error.message}`);
        console.log('');
        
        console.log('Troubleshooting:');
        console.log('');
        
        if (error.message.includes('ECONNREFUSED')) {
            console.log('  ⚠️  MongoDB server is not running');
            console.log('');
            console.log('  Solutions:');
            console.log('    • Windows: Check Services → MongoDB');
            console.log('    • Mac: Run "brew services start mongodb-community"');
            console.log('    • Linux: Run "sudo systemctl start mongod"');
        } else if (error.message.includes('authentication failed')) {
            console.log('  ⚠️  Authentication error');
            console.log('');
            console.log('  Solutions:');
            console.log('    • Check username and password in .env');
            console.log('    • Verify MongoDB user exists');
            console.log('    • For Atlas: Check Database Access settings');
        } else if (error.message.includes('ETIMEDOUT') || error.message.includes('timed out')) {
            console.log('  ⚠️  Connection timeout');
            console.log('');
            console.log('  Solutions:');
            console.log('    • Check internet connection');
            console.log('    • For Atlas: Verify IP whitelist');
            console.log('    • Check firewall settings');
        } else {
            console.log('  ⚠️  Unknown error');
            console.log('');
            console.log('  Solutions:');
            console.log('    • Check MONGODB_URI in .env file');
            console.log('    • Verify MongoDB is installed and running');
            console.log('    • Check connection string format');
        }
        
        console.log('');
        console.log('📖 For more help, see: DATABASE_SETUP.md');
        console.log('');
        
        process.exit(1);
    } finally {
        await mongoose.connection.close();
        console.log('👋 Connection closed');
    }
};

// Run the test
testConnection();
