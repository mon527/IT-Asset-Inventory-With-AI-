// api-integration.js
// This file contains functions to integrate your frontend with the backend API
// Add this to your existing script.js or replace the data management sections

// ==========================================
// API CONFIGURATION
// ==========================================

const API_BASE_URL = 'http://localhost:3000/api'; // Change this to your API URL

// Helper function to handle API requests
async function apiRequest(endpoint, method = 'GET', data = null) {
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json',
        }
    };

    if (data) {
        options.body = JSON.stringify(data);
    }

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
        const result = await response.json();
        
        if (!result.success) {
            throw new Error(result.error || 'API request failed');
        }
        
        return result;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// ==========================================
// IT ASSETS API FUNCTIONS
// ==========================================

// Get all IT assets
async function getAllAssets(filters = {}) {
    try {
        const queryParams = new URLSearchParams(filters).toString();
        const endpoint = queryParams ? `/assets?${queryParams}` : '/assets';
        const result = await apiRequest(endpoint);
        return result.data;
    } catch (error) {
        console.error('Error fetching assets:', error);
        return [];
    }
}

// Get single asset
async function getAsset(id) {
    try {
        const result = await apiRequest(`/assets/${id}`);
        return result.data;
    } catch (error) {
        console.error('Error fetching asset:', error);
        return null;
    }
}

// Create new asset
async function createAsset(assetData) {
    try {
        const result = await apiRequest('/assets', 'POST', assetData);
        showNotification('Asset created successfully', 'success');
        return result.data;
    } catch (error) {
        showNotification('Error creating asset: ' + error.message, 'error');
        return null;
    }
}

// Update asset
async function updateAsset(id, assetData) {
    try {
        const result = await apiRequest(`/assets/${id}`, 'PUT', assetData);
        showNotification('Asset updated successfully', 'success');
        return result.data;
    } catch (error) {
        showNotification('Error updating asset: ' + error.message, 'error');
        return null;
    }
}

// Delete asset
async function deleteAsset(id) {
    try {
        await apiRequest(`/assets/${id}`, 'DELETE');
        showNotification('Asset deleted successfully', 'success');
        return true;
    } catch (error) {
        showNotification('Error deleting asset: ' + error.message, 'error');
        return false;
    }
}

// Bulk upload assets
async function bulkUploadAssets(assetsArray) {
    try {
        const result = await apiRequest('/assets/bulk', 'POST', assetsArray);
        showNotification(result.message, 'success');
        return result.data;
    } catch (error) {
        showNotification('Error uploading assets: ' + error.message, 'error');
        return null;
    }
}

// ==========================================
// ASSIGNEES API FUNCTIONS
// ==========================================

// Get all assignees
async function getAllAssignees(filters = {}) {
    try {
        const queryParams = new URLSearchParams(filters).toString();
        const endpoint = queryParams ? `/assignees?${queryParams}` : '/assignees';
        const result = await apiRequest(endpoint);
        return result.data;
    } catch (error) {
        console.error('Error fetching assignees:', error);
        return [];
    }
}

// Create assignee
async function createAssignee(assigneeData) {
    try {
        const result = await apiRequest('/assignees', 'POST', assigneeData);
        showNotification('Assignee created successfully', 'success');
        return result.data;
    } catch (error) {
        showNotification('Error creating assignee: ' + error.message, 'error');
        return null;
    }
}

// Update assignee
async function updateAssignee(id, assigneeData) {
    try {
        const result = await apiRequest(`/assignees/${id}`, 'PUT', assigneeData);
        showNotification('Assignee updated successfully', 'success');
        return result.data;
    } catch (error) {
        showNotification('Error updating assignee: ' + error.message, 'error');
        return null;
    }
}

// Delete assignee
async function deleteAssignee(id) {
    try {
        await apiRequest(`/assignees/${id}`, 'DELETE');
        showNotification('Assignee deleted successfully', 'success');
        return true;
    } catch (error) {
        showNotification('Error deleting assignee: ' + error.message, 'error');
        return false;
    }
}

// ==========================================
// FA ASSETS API FUNCTIONS
// ==========================================

// Get all FA assets
async function getAllFaAssets(filters = {}) {
    try {
        const queryParams = new URLSearchParams(filters).toString();
        const endpoint = queryParams ? `/fa-assets?${queryParams}` : '/fa-assets';
        const result = await apiRequest(endpoint);
        return result.data;
    } catch (error) {
        console.error('Error fetching FA assets:', error);
        return [];
    }
}

// Create FA asset
async function createFaAsset(faAssetData) {
    try {
        const result = await apiRequest('/fa-assets', 'POST', faAssetData);
        showNotification('FA Asset created successfully', 'success');
        return result.data;
    } catch (error) {
        showNotification('Error creating FA asset: ' + error.message, 'error');
        return null;
    }
}

// Update FA asset
async function updateFaAsset(id, faAssetData) {
    try {
        const result = await apiRequest(`/fa-assets/${id}`, 'PUT', faAssetData);
        showNotification('FA Asset updated successfully', 'success');
        return result.data;
    } catch (error) {
        showNotification('Error updating FA asset: ' + error.message, 'error');
        return null;
    }
}

// Delete FA asset
async function deleteFaAsset(id) {
    try {
        await apiRequest(`/fa-assets/${id}`, 'DELETE');
        showNotification('FA Asset deleted successfully', 'success');
        return true;
    } catch (error) {
        showNotification('Error deleting FA asset: ' + error.message, 'error');
        return false;
    }
}

// ==========================================
// MONITORS API FUNCTIONS
// ==========================================

// Get all monitors
async function getAllMonitors(filters = {}) {
    try {
        const queryParams = new URLSearchParams(filters).toString();
        const endpoint = queryParams ? `/monitors?${queryParams}` : '/monitors';
        const result = await apiRequest(endpoint);
        return result.data;
    } catch (error) {
        console.error('Error fetching monitors:', error);
        return [];
    }
}

// Create monitor
async function createMonitor(monitorData) {
    try {
        const result = await apiRequest('/monitors', 'POST', monitorData);
        showNotification('Monitor created successfully', 'success');
        return result.data;
    } catch (error) {
        showNotification('Error creating monitor: ' + error.message, 'error');
        return null;
    }
}

// Update monitor
async function updateMonitor(id, monitorData) {
    try {
        const result = await apiRequest(`/monitors/${id}`, 'PUT', monitorData);
        showNotification('Monitor updated successfully', 'success');
        return result.data;
    } catch (error) {
        showNotification('Error updating monitor: ' + error.message, 'error');
        return null;
    }
}

// Delete monitor
async function deleteMonitor(id) {
    try {
        await apiRequest(`/monitors/${id}`, 'DELETE');
        showNotification('Monitor deleted successfully', 'success');
        return true;
    } catch (error) {
        showNotification('Error deleting monitor: ' + error.message, 'error');
        return false;
    }
}

// ==========================================
// DASHBOARD & STATISTICS
// ==========================================

// Get dashboard statistics
async function getDashboardStats() {
    try {
        const result = await apiRequest('/stats');
        return result.data;
    } catch (error) {
        console.error('Error fetching stats:', error);
        return null;
    }
}

// Export all data
async function exportAllData() {
    try {
        const result = await apiRequest('/export/all');
        return result.data;
    } catch (error) {
        console.error('Error exporting data:', error);
        return null;
    }
}

// ==========================================
// UTILITY FUNCTIONS
// ==========================================

// Show notification to user
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 ${
        type === 'success' ? 'bg-green-500' : 
        type === 'error' ? 'bg-red-500' : 
        'bg-blue-500'
    } text-white`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Show loading indicator
function showLoading() {
    const loader = document.createElement('div');
    loader.id = 'api-loader';
    loader.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    loader.innerHTML = `
        <div class="bg-white p-6 rounded-lg shadow-xl">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
            <p class="mt-4 text-gray-700">Loading...</p>
        </div>
    `;
    document.body.appendChild(loader);
}

// Hide loading indicator
function hideLoading() {
    const loader = document.getElementById('api-loader');
    if (loader) {
        loader.remove();
    }
}

// ==========================================
// EXAMPLE: HOW TO INTEGRATE WITH YOUR EXISTING CODE
// ==========================================

/*
STEP 1: Replace your current data arrays with API calls

OLD CODE:
let inventory = [...]; // Array stored in memory

NEW CODE:
// Remove the array declaration, use API instead

// When loading the page:
async function loadInventoryPage() {
    showLoading();
    const assets = await getAllAssets();
    displayAssets(assets);
    hideLoading();
}

STEP 2: Update your add/edit/delete functions

OLD CODE:
function addAsset(data) {
    inventory.push(data);
    displayAssets();
}

NEW CODE:
async function addAsset(data) {
    showLoading();
    const newAsset = await createAsset(data);
    if (newAsset) {
        await loadInventoryPage(); // Reload the list
    }
    hideLoading();
}

STEP 3: Update your delete function

OLD CODE:
function deleteAsset(index) {
    inventory.splice(index, 1);
    displayAssets();
}

NEW CODE:
async function deleteAssetHandler(id) {
    if (confirm('Are you sure you want to delete this asset?')) {
        showLoading();
        const success = await deleteAsset(id);
        if (success) {
            await loadInventoryPage(); // Reload the list
        }
        hideLoading();
    }
}

STEP 4: Update your edit function

OLD CODE:
function editAsset(index, data) {
    inventory[index] = data;
    displayAssets();
}

NEW CODE:
async function editAssetHandler(id, data) {
    showLoading();
    const updated = await updateAsset(id, data);
    if (updated) {
        await loadInventoryPage(); // Reload the list
    }
    hideLoading();
}
*/

// ==========================================
// INITIALIZATION
// ==========================================

// Check API connection on page load
async function checkAPIConnection() {
    try {
        const response = await fetch(`${API_BASE_URL.replace('/api', '')}/api/health`);
        const result = await response.json();
        
        if (result.success) {
            console.log('✅ Connected to API successfully');
            return true;
        } else {
            console.error('❌ API connection failed');
            return false;
        }
    } catch (error) {
        console.error('❌ Cannot connect to API:', error);
        showNotification('Cannot connect to API server. Please check if the server is running.', 'error');
        return false;
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    checkAPIConnection();
});

// Export functions for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        getAllAssets,
        getAsset,
        createAsset,
        updateAsset,
        deleteAsset,
        bulkUploadAssets,
        getAllAssignees,
        createAssignee,
        updateAssignee,
        deleteAssignee,
        getAllFaAssets,
        createFaAsset,
        updateFaAsset,
        deleteFaAsset,
        getAllMonitors,
        createMonitor,
        updateMonitor,
        deleteMonitor,
        getDashboardStats,
        exportAllData
    };
}
