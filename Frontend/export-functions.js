// ========================================
// EXPORT FUNCTIONALITY FOR POWER BI
// Add this to your existing script.js
// ========================================

// Export to CSV function
function exportToCSV(data, filename) {
    if (!data || data.length === 0) {
        alert('No data to export!');
        return;
    }

    // Get all unique keys from the data
    const headers = Object.keys(data[0]);
    
    // Create CSV content
    let csvContent = headers.join(',') + '\n';
    
    data.forEach(row => {
        const values = headers.map(header => {
            let value = row[header] || '';
            // Escape quotes and wrap in quotes if contains comma
            if (typeof value === 'string') {
                value = value.replace(/"/g, '""');
                if (value.includes(',') || value.includes('\n') || value.includes('"')) {
                    value = `"${value}"`;
                }
            }
            return value;
        });
        csvContent += values.join(',') + '\n';
    });

    // Create download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Export to Excel (XLSX) function
function exportToExcel(data, filename) {
    if (!data || data.length === 0) {
        alert('No data to export!');
        return;
    }

    // Create workbook
    const wb = XLSX.utils.book_new();
    
    // Convert data to worksheet
    const ws = XLSX.utils.json_to_sheet(data);
    
    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(wb, ws, "Asset Data");
    
    // Save file
    XLSX.writeFile(wb, filename);
}

// Export all data to multiple sheets Excel
function exportAllToExcel() {
    // Create workbook
    const wb = XLSX.utils.book_new();
    
    // Add each inventory type as a separate sheet
    if (inventory.length > 0) {
        const ws1 = XLSX.utils.json_to_sheet(inventory);
        XLSX.utils.book_append_sheet(wb, ws1, "IT Assets");
    }
    
    if (assignees.length > 0) {
        const ws2 = XLSX.utils.json_to_sheet(assignees);
        XLSX.utils.book_append_sheet(wb, ws2, "Laptop Assignees");
    }
    
    if (faAssets.length > 0) {
        const ws3 = XLSX.utils.json_to_sheet(faAssets);
        XLSX.utils.book_append_sheet(wb, ws3, "FA IT Assets");
    }
    
    if (monitors.length > 0) {
        const ws4 = XLSX.utils.json_to_sheet(monitors);
        XLSX.utils.book_append_sheet(wb, ws4, "Monitors");
    }
    
    if (activities.length > 0) {
        const ws5 = XLSX.utils.json_to_sheet(activities);
        XLSX.utils.book_append_sheet(wb, ws5, "Activity Log");
    }
    
    // Generate timestamp
    const timestamp = new Date().toISOString().split('T')[0];
    
    // Save file
    XLSX.writeFile(wb, `IT_Assets_Full_Export_${timestamp}.xlsx`);
    
    // Show success notification
    showNotification('Export Complete', 'All data exported successfully!', 'success');
}

// Export for Power BI - Optimized format
function exportForPowerBI() {
    const timestamp = new Date().toISOString().split('T')[0];
    
    // Create a comprehensive dataset for Power BI
    const powerBIData = [];
    
    // Add IT Assets
    inventory.forEach(item => {
        powerBIData.push({
            AssetType: 'IT Asset',
            AssetID: item.id || '',
            AssetTag: item.assetTag || '',
            Category: item.category || '',
            Brand: item.brand || '',
            Model: item.model || '',
            SerialNumber: item.serialNumber || '',
            Status: item.status || '',
            Location: item.location || '',
            Department: item.department || '',
            AssignedTo: item.assignedTo || '',
            PurchaseDate: item.purchaseDate || '',
            WarrantyExpiry: item.warrantyExpiry || '',
            Cost: item.cost || 0,
            Vendor: item.vendor || '',
            Notes: item.notes || ''
        });
    });
    
    // Add Laptop Assignees
    assignees.forEach(item => {
        powerBIData.push({
            AssetType: 'Laptop Assignee',
            AssetID: item.id || '',
            AssetTag: item.assetTag || '',
            Category: 'Laptop',
            Brand: item.brand || '',
            Model: item.model || '',
            SerialNumber: item.serialNumber || '',
            Status: item.status || '',
            Location: item.location || '',
            Department: item.department || '',
            AssignedTo: item.assignedTo || '',
            PurchaseDate: item.purchaseDate || '',
            WarrantyExpiry: '',
            Cost: 0,
            Vendor: '',
            Notes: item.notes || ''
        });
    });
    
    // Add FA IT Assets
    faAssets.forEach(item => {
        powerBIData.push({
            AssetType: 'FA IT Asset',
            AssetID: item.id || '',
            AssetTag: item.faCode || '',
            Category: item.category || '',
            Brand: item.brand || '',
            Model: item.model || '',
            SerialNumber: item.serialNumber || '',
            Status: item.status || '',
            Location: item.location || '',
            Department: item.department || '',
            AssignedTo: item.assignedTo || '',
            PurchaseDate: item.purchaseDate || '',
            WarrantyExpiry: '',
            Cost: item.cost || 0,
            Vendor: '',
            Notes: item.notes || ''
        });
    });
    
    // Add Monitors
    monitors.forEach(item => {
        powerBIData.push({
            AssetType: 'Monitor',
            AssetID: item.id || '',
            AssetTag: item.assetTag || '',
            Category: 'Monitor',
            Brand: item.brand || '',
            Model: item.model || '',
            SerialNumber: item.serialNumber || '',
            Status: item.status || '',
            Location: item.location || '',
            Department: item.department || '',
            AssignedTo: item.assignedTo || '',
            PurchaseDate: item.purchaseDate || '',
            WarrantyExpiry: '',
            Cost: 0,
            Vendor: '',
            Notes: item.notes || ''
        });
    });
    
    // Export as Excel with proper structure for Power BI
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(powerBIData);
    
    // Add column widths
    ws['!cols'] = [
        { wch: 15 }, // AssetType
        { wch: 10 }, // AssetID
        { wch: 15 }, // AssetTag
        { wch: 15 }, // Category
        { wch: 15 }, // Brand
        { wch: 20 }, // Model
        { wch: 20 }, // SerialNumber
        { wch: 12 }, // Status
        { wch: 15 }, // Location
        { wch: 15 }, // Department
        { wch: 20 }, // AssignedTo
        { wch: 12 }, // PurchaseDate
        { wch: 12 }, // WarrantyExpiry
        { wch: 10 }, // Cost
        { wch: 15 }, // Vendor
        { wch: 30 }  // Notes
    ];
    
    XLSX.utils.book_append_sheet(wb, ws, "IT_Assets_PowerBI");
    XLSX.writeFile(wb, `PowerBI_IT_Assets_${timestamp}.xlsx`);
    
    showNotification('Power BI Export Complete', 'Data exported in Power BI-optimized format!', 'success');
}

// Add notification function if not exists
function showNotification(title, message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 ${
        type === 'success' ? 'bg-green-500' : 
        type === 'error' ? 'bg-red-500' : 
        'bg-blue-500'
    } text-white`;
    notification.innerHTML = `
        <div class="font-semibold">${title}</div>
        <div class="text-sm">${message}</div>
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Initialize export buttons when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Add export buttons to each inventory page
    addExportButtons();
});

function addExportButtons() {
    // Find all table containers and add export buttons
    const inventoryPages = [
        { id: 'inventory-page', dataKey: 'inventory', filename: 'IT_Assets' },
        { id: 'assignee-page', dataKey: 'assignees', filename: 'Laptop_Assignees' },
        { id: 'fa-asset-page', dataKey: 'faAssets', filename: 'FA_IT_Assets' },
        { id: 'monitor-page', dataKey: 'monitors', filename: 'Monitors' }
    ];
    
    inventoryPages.forEach(page => {
        const pageElement = document.getElementById(page.id);
        if (pageElement) {
            // Find the action button container
            const buttonContainer = pageElement.querySelector('.flex.gap-2, .space-x-2');
            if (buttonContainer) {
                // Add export dropdown button
                const exportButton = document.createElement('button');
                exportButton.className = 'px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors flex items-center gap-2';
                exportButton.innerHTML = `
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                    </svg>
                    Export
                `;
                
                exportButton.addEventListener('click', () => {
                    showExportMenu(page.dataKey, page.filename);
                });
                
                buttonContainer.insertBefore(exportButton, buttonContainer.firstChild);
            }
        }
    });
    
    // Add "Export All" button to dashboard
    const dashboardPage = document.getElementById('dashboard-page');
    if (dashboardPage) {
        const statsContainer = dashboardPage.querySelector('.grid');
        if (statsContainer && statsContainer.parentElement) {
            const exportAllButton = document.createElement('button');
            exportAllButton.className = 'mt-4 w-full px-6 py-3 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-lg hover:from-green-700 hover:to-blue-700 transition-all shadow-lg flex items-center justify-center gap-3';
            exportAllButton.innerHTML = `
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                </svg>
                <span class="font-semibold">Export All Data for Power BI</span>
            `;
            
            exportAllButton.addEventListener('click', exportForPowerBI);
            statsContainer.parentElement.insertBefore(exportAllButton, statsContainer.nextSibling);
        }
    }
}

function showExportMenu(dataKey, filename) {
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    modal.innerHTML = `
        <div class="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 class="text-xl font-semibold mb-4">Export Options</h3>
            <div class="space-y-3">
                <button class="export-csv w-full px-4 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-left flex items-center gap-3">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                    </svg>
                    <div>
                        <div class="font-semibold">Export as CSV</div>
                        <div class="text-sm opacity-90">Simple format for Excel/Google Sheets</div>
                    </div>
                </button>
                <button class="export-excel w-full px-4 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors text-left flex items-center gap-3">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                    </svg>
                    <div>
                        <div class="font-semibold">Export as Excel (XLSX)</div>
                        <div class="text-sm opacity-90">Best for Power BI import</div>
                    </div>
                </button>
            </div>
            <button class="cancel-export mt-4 w-full px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors">
                Cancel
            </button>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Get data based on key
    let data;
    switch(dataKey) {
        case 'inventory': data = inventory; break;
        case 'assignees': data = assignees; break;
        case 'faAssets': data = faAssets; break;
        case 'monitors': data = monitors; break;
        default: data = [];
    }
    
    const timestamp = new Date().toISOString().split('T')[0];
    
    modal.querySelector('.export-csv').addEventListener('click', () => {
        exportToCSV(data, `${filename}_${timestamp}.csv`);
        modal.remove();
    });
    
    modal.querySelector('.export-excel').addEventListener('click', () => {
        exportToExcel(data, `${filename}_${timestamp}.xlsx`);
        modal.remove();
    });
    
    modal.querySelector('.cancel-export').addEventListener('click', () => {
        modal.remove();
    });
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.remove();
    });
}
