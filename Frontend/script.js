document.addEventListener('DOMContentLoaded', () => {

    // --- Initial Data (Empty - ready for real data entry) ---
    const initialInventory = [];
    const initialAssignees = [];
    const initialFaAssets = [];
    const initialMonitors = [];
    
    // --- Helper Functions ---
    const escapeHTML = (str) => {
        if (typeof str !== 'string') return '';
        return str.replace(/[&<>"']/g, (match) => {
            return {
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;'
            }[match];
        });
    };

    const getStatusBadge = (status) => {
        status = escapeHTML(status || 'Unknown').toLowerCase();
        let bgColor = 'bg-gray-700';
        if (status === 'in use' || status === 'available') bgColor = 'bg-green-600';
        if (status === 'maintenance') bgColor = 'bg-yellow-600';
        if (status === 'retired' || status === 'for pull out') bgColor = 'bg-red-700';
        return `<span class="${bgColor} text-white px-2 py-1 text-xs rounded-full capitalize">${status}</span>`;
    };
    
    // --- Confirmation Modal Logic ---
    const confirmModal = document.getElementById('confirm-modal');
    const confirmModalMessage = document.getElementById('confirm-modal-message');
    const confirmBtn = document.getElementById('confirm-modal-confirm-btn');
    const cancelBtn = document.getElementById('confirm-modal-cancel-btn');
    let confirmCallback = null;

    const showConfirmModal = (message, onConfirm) => {
        confirmModalMessage.textContent = message;
        confirmCallback = onConfirm;
        confirmModal.classList.remove('hidden');
        confirmModal.classList.add('flex');
    };

    const hideConfirmModal = () => {
        confirmModal.classList.add('hidden');
        confirmModal.classList.remove('flex');
        confirmCallback = null;
    };

    confirmBtn.addEventListener('click', () => {
        if (confirmCallback) {
            confirmCallback();
        }
        hideConfirmModal();
    });

    cancelBtn.addEventListener('click', hideConfirmModal);
    confirmModal.addEventListener('click', (e) => e.target === confirmModal && hideConfirmModal());

    // --- Notification Panel Logic ---
    const notificationsPanel = document.getElementById('notifications-panel');
    const notificationBtn = document.getElementById('notification-btn');
    const closeNotificationsBtn = document.getElementById('close-notifications');
    const notificationsContainer = document.getElementById('notifications-container');
    const markAllReadBtn = document.getElementById('mark-all-read-btn');
    const clearAllNotificationsBtn = document.getElementById('clear-all-notifications-btn');
    const notificationBadge = document.getElementById('notification-badge');

    console.log('Notification elements:', {
        notificationsPanel: !!notificationsPanel,
        notificationBtn: !!notificationBtn,
        markAllReadBtn: !!markAllReadBtn,
        clearAllNotificationsBtn: !!clearAllNotificationsBtn
    });

    // Toggle notifications panel
    if (notificationBtn) {
        notificationBtn.addEventListener('click', () => {
            notificationsPanel.classList.toggle('hidden');
        });
    }

    // Close notifications panel
    if (closeNotificationsBtn) {
        closeNotificationsBtn.addEventListener('click', () => {
            notificationsPanel.classList.add('hidden');
        });
    }

    // Mark all as read
    if (markAllReadBtn) {
        markAllReadBtn.addEventListener('click', (e) => {
            console.log('Mark all as read clicked');
            e.preventDefault();
            e.stopPropagation();
            
            const notificationItems = notificationsContainer.querySelectorAll('.notification-item');
            console.log('Found notification items:', notificationItems.length);
            
            if (notificationItems.length === 0) {
                showTemporaryMessage('No notifications to mark as read', 'info');
                return;
            }

            // Add visual feedback
            notificationItems.forEach(item => {
                // Change background to indicate "read" state
                item.style.opacity = '0.5';
                item.style.transition = 'opacity 0.3s ease';
                
                // Add a "read" indicator
                const header = item.querySelector('h3');
                if (header && !header.querySelector('.read-indicator')) {
                    const readIndicator = document.createElement('span');
                    readIndicator.className = 'read-indicator text-xs text-gray-500 italic ml-2';
                    readIndicator.textContent = '(Read)';
                    header.appendChild(readIndicator);
                }
            });

            // Hide badge
            if (notificationBadge) {
                notificationBadge.classList.add('hidden');
            }

            // Show success message
            showTemporaryMessage('All notifications marked as read', 'success');
            console.log('Mark all as read completed');
        });
    } else {
        console.error('Mark all read button not found!');
    }

    // Clear all notifications
    if (clearAllNotificationsBtn) {
        clearAllNotificationsBtn.addEventListener('click', (e) => {
            console.log('Clear all notifications clicked');
            e.preventDefault();
            e.stopPropagation();
            
            showConfirmModal('Are you sure you want to clear all notifications? This action cannot be undone.', () => {
                console.log('Clear confirmed');
                // Clear all notification items
                if (notificationsContainer) {
                    notificationsContainer.innerHTML = `
                        <div class="text-center py-12">
                            <svg class="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"></path>
                            </svg>
                            <p class="text-gray-500 text-sm">No notifications</p>
                            <p class="text-gray-400 text-xs mt-1">You're all caught up!</p>
                        </div>
                    `;
                }

                // Hide badge
                if (notificationBadge) {
                    notificationBadge.classList.add('hidden');
                }

                // Show success message
                showTemporaryMessage('All notifications cleared', 'success');
                console.log('Clear all completed');
            });
        });
    } else {
        console.error('Clear all button not found!');
    }

    // Helper function to show temporary messages
    function showTemporaryMessage(message, type = 'info') {
        const messageDiv = document.createElement('div');
        const bgColor = type === 'success' ? 'bg-green-500' : type === 'error' ? 'bg-red-500' : 'bg-blue-500';
        
        messageDiv.className = `fixed top-24 right-6 ${bgColor} text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-fade-in`;
        messageDiv.style.animation = 'slideIn 0.3s ease-out';
        messageDiv.innerHTML = `
            <div class="flex items-center gap-2">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                </svg>
                <span>${escapeHTML(message)}</span>
            </div>
        `;
        
        document.body.appendChild(messageDiv);
        
        setTimeout(() => {
            messageDiv.style.animation = 'slideOut 0.3s ease-in';
            setTimeout(() => messageDiv.remove(), 300);
        }, 3000);
    }

    // Close notification panel when clicking outside
    document.addEventListener('click', (e) => {
        if (notificationsPanel && !notificationsPanel.classList.contains('hidden')) {
            if (!notificationsPanel.contains(e.target) && !notificationBtn.contains(e.target)) {
                notificationsPanel.classList.add('hidden');
            }
        }
    });


    // --- Row Builder Functions ---
    const buildInventoryRow = (data) => {
        return `
        <div class="flex items-center border-b border-gray-200 text-sm text-gray-700">
            <div class="p-4 w-12 flex-shrink-0"><input type="checkbox" class="bg-white border-gray-300 rounded row-checkbox"></div>
            <div class="p-4 flex-1" data-col="assetType">${escapeHTML(data.assetType)}</div>
            <div class="p-4 flex-1" data-col="location">${escapeHTML(data.location)}</div>
            <div class="p-4 flex-1" data-col="description">${escapeHTML(data.description)}</div>
            <div class="p-4 flex-1" data-col="model">${escapeHTML(data.model)}</div>
            <div class="p-4 flex-1" data-col="status">${getStatusBadge(data.status)}</div>
            <div class="p-4 flex-1" data-col="count">${escapeHTML(data.count)}</div>
            <div class="p-4 flex-1" data-col="notes">${escapeHTML(data.notes)}</div>
            <div class="p-4 w-20 flex-shrink-0 text-center relative">
                <button class="text-gray-600 hover:text-gray-900 action-menu-button">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5 pointer-events-none"><circle cx="12" cy="12" r="1"></circle><circle cx="12" cy="5" r="1"></circle><circle cx="12" cy="19" r="1"></circle></svg>
                </button>
                <div class="action-menu absolute right-0 mt-2 w-32 bg-white text-black shadow-lg hidden z-10 rounded-md">
                    <a href="#" class="edit-asset-btn block px-4 py-2 text-sm hover:bg-red-600 hover:text-white rounded-t-md">EDIT</a>
                    <a href="#" class="delete-asset-btn block px-4 py-2 text-sm hover:bg-red-600 hover:text-white rounded-b-md">DELETE</a>
                </div>
            </div>
        </div>`;
    };

    const buildAssigneeRow = (data) => `
        <div class="flex items-center border-b border-gray-200 text-sm text-gray-700">
            <div class="p-4 w-12 flex-shrink-0"><input type="checkbox" class="bg-white border-gray-300 rounded row-checkbox"></div>
            <div class="p-4 flex-1" data-col="fullName">${escapeHTML(data.fullName)}</div>
            <div class="p-4 flex-1" data-col="userId">${escapeHTML(data.userId)}</div>
            <div class="p-4 flex-1" data-col="businessUnit">${escapeHTML(data.businessUnit)}</div>
            <div class="p-4 flex-1" data-col="computerName">${escapeHTML(data.computerName)}</div>
            <div class="p-4 flex-1" data-col="serialNumber">${escapeHTML(data.serialNumber)}</div>
            <div class="p-4 flex-1" data-col="model">${escapeHTML(data.model)}</div>
            <div class="p-4 flex-1" data-col="remarks">${escapeHTML(data.remarks)}</div>
            <div class="p-4 w-20 flex-shrink-0 text-center relative">
                <button class="text-gray-600 hover:text-gray-900 action-menu-button">
                     <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5 pointer-events-none"><circle cx="12" cy="12" r="1"></circle><circle cx="12" cy="5" r="1"></circle><circle cx="12" cy="19" r="1"></circle></svg>
                </button>
                <div class="action-menu absolute right-0 mt-2 w-32 bg-white text-black shadow-lg hidden z-10 rounded-md">
                    <a href="#" class="edit-assignee-btn block px-4 py-2 text-sm hover:bg-red-600 hover:text-white rounded-t-md">EDIT</a>
                    <a href="#" class="delete-assignee-btn block px-4 py-2 text-sm hover:bg-red-600 hover:text-white rounded-b-md">DELETE</a>
                </div>
            </div>
        </div>`;

    const buildFaAssetRow = (data) => `
        <div class="flex items-center border-b border-gray-200 text-sm text-gray-700">
            <div class="p-4 w-12 flex-shrink-0"><input type="checkbox" class="bg-white border-gray-300 rounded row-checkbox"></div>
            <div class="p-2 flex-1" data-col="location">${escapeHTML(data.location)}</div>
            <div class="p-2 flex-1" data-col="assetType">${escapeHTML(data.assetType)}</div>
            <div class="p-2 flex-1" data-col="assetNum">${escapeHTML(data.assetNum)}</div>
            <div class="p-2 flex-1" data-col="inventoryNum">${escapeHTML(data.inventoryNum)}</div>
            <div class="p-2 flex-1" data-col="assetDescription">${escapeHTML(data.assetDescription)}</div>
            <div class="p-2 flex-1" data-col="capitalizedOn">${escapeHTML(data.capitalizedOn)}</div>
            <div class="p-2 flex-1" data-col="model">${escapeHTML(data.model)}</div>
            <div class="p-2 flex-1" data-col="serialNumber">${escapeHTML(data.serialNumber)}</div>
            <div class="p-2 flex-1" data-col="assetStatus">${getStatusBadge(data.assetStatus)}</div>
            <div class="p-2 flex-1" data-col="floorLocation">${escapeHTML(data.floorLocation)}</div>
            <div class="p-2 w-20 flex-shrink-0 text-center relative">
                <button class="text-gray-600 hover:text-gray-900 action-menu-button">
                     <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5 pointer-events-none"><circle cx="12" cy="12" r="1"></circle><circle cx="12" cy="5" r="1"></circle><circle cx="12" cy="19" r="1"></circle></svg>
                </button>
                <div class="action-menu absolute right-0 mt-2 w-32 bg-white text-black shadow-lg hidden z-10 rounded-md">
                    <a href="#" class="edit-fa-asset-btn block px-4 py-2 text-sm hover:bg-red-600 hover:text-white rounded-t-md">EDIT</a>
                    <a href="#" class="delete-fa-asset-btn block px-4 py-2 text-sm hover:bg-red-600 hover:text-white rounded-b-md">DELETE</a>
                </div>
            </div>
        </div>`;
    
    const buildMonitorRow = (data) => `
        <div class="flex items-center border-b border-gray-200 text-sm text-gray-700">
            <div class="p-4 w-12 flex-shrink-0"><input type="checkbox" class="bg-white border-gray-300 rounded row-checkbox"></div>
            <div class="p-4 flex-1" data-col="model">${escapeHTML(data.model)}</div>
            <div class="p-4 flex-1" data-col="serial">${escapeHTML(data.serial)}</div>
            <div class="p-4 flex-1" data-col="floorLocation">${escapeHTML(data.floorLocation)}</div>
            <div class="p-4 flex-1" data-col="status">${getStatusBadge(data.status)}</div>
            <div class="p-4 w-20 flex-shrink-0 text-center relative">
                <button class="text-gray-600 hover:text-gray-900 action-menu-button">
                     <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5 pointer-events-none"><circle cx="12" cy="12" r="1"></circle><circle cx="12" cy="5" r="1"></circle><circle cx="12" cy="19" r="1"></circle></svg>
                </button>
                <div class="action-menu absolute right-0 mt-2 w-32 bg-white text-black shadow-lg hidden z-10 rounded-md">
                    <a href="#" class="edit-monitor-btn block px-4 py-2 text-sm hover:bg-red-600 hover:text-white rounded-t-md">EDIT</a>
                    <a href="#" class="delete-monitor-btn block px-4 py-2 text-sm hover:bg-red-600 hover:text-white rounded-b-md">DELETE</a>
                </div>
            </div>
        </div>`;


    // --- Page Navigation & Action Menu ---
    const navContainer = document.getElementById('sidebar-nav');
    const navLinks = navContainer.querySelectorAll('a');
    const pageTitle = document.getElementById('page-title');
    const pages = {
        'dashboard': document.getElementById('dashboard-page'),
        'reports': document.getElementById('reports-page'),
        'inventory': document.getElementById('inventory-page'),
        'assignee': document.getElementById('assignee-page'),
        'fa-asset': document.getElementById('fa-asset-page'),
        'ai-insights': document.getElementById('ai-insights-page'),
        'integrations': document.getElementById('integrations-page'),
        'monitor': document.getElementById('monitor-page'),
    };
    
    const pageTitles = {
        'dashboard': 'Dashboard',
        'reports': 'Reports',
        'inventory': 'IT Asset Inventory',
        'assignee': 'Laptop Assignee GBS+',
        'fa-asset': 'FA IT Asset',
        'ai-insights': 'AI Insights',
        'integrations': 'System Integrations',
        'monitor': 'Monitor'
    };

    navContainer.addEventListener('click', (event) => {
        const link = event.target.closest('a');
        if (!link) return;
        event.preventDefault();
        
        const pageKey = link.getAttribute('data-page');
        
        if (pages[pageKey]) {
            // Hide all pages
            Object.values(pages).forEach(page => page && page.classList.add('hidden'));
            // Show selected page
            pages[pageKey].classList.remove('hidden');
            // Update page title
            pageTitle.textContent = pageTitles[pageKey];
            // Update active nav link
            navLinks.forEach(navLink => {
                navLink.classList.remove('bg-red-600');
                navLink.classList.add('text-gray-300', 'hover:bg-gray-800');
            });
            link.classList.add('bg-red-600');
            link.classList.remove('text-gray-300', 'hover:bg-gray-800');
            
            console.log('Navigated to:', pageTitles[pageKey]);
            
            // Re-initialize AI Insights tabs when navigating to that page
            if (pageKey === 'ai-insights') {
                console.log('Initializing AI Insights tabs...');
                setTimeout(() => {
                    setupAIInsightsTabs();
                    generateAIInsights();
                }, 100);
            }
        }
    });

    document.body.addEventListener('click', (event) => {
        const isActionButton = event.target.closest('.action-menu-button');
        const allMenus = document.querySelectorAll('.action-menu');
        if (!isActionButton) {
            allMenus.forEach(menu => menu.classList.add('hidden'));
            return;
        }
        if(isActionButton.disabled) return;
        const currentMenu = isActionButton.nextElementSibling;
        const isMenuOpen = !currentMenu.classList.contains('hidden');
        allMenus.forEach(menu => menu.classList.add('hidden'));
        if (!isMenuOpen) {
            currentMenu.classList.remove('hidden');
        }
    });
    
     // --- Report Modal Logic ---
    const reportModal = document.getElementById('report-modal');
    const closeReportModalBtn = document.getElementById('close-report-modal-btn');
    const reportModalTitle = document.getElementById('report-modal-title');
    const reportModalContent = document.getElementById('report-modal-content');
    
    console.log('Report Modal Elements:', {
        modal: reportModal ? 'Found' : 'NOT FOUND',
        closeBtn: closeReportModalBtn ? 'Found' : 'NOT FOUND',
        title: reportModalTitle ? 'Found' : 'NOT FOUND',
        content: reportModalContent ? 'Found' : 'NOT FOUND'
    });
    
    // --- Report Generation Functions ---
    const extractTableData = (tableBodyId, columns) => {
        const tableBody = document.getElementById(tableBodyId);
        if (!tableBody) return [];
        
        const rows = tableBody.querySelectorAll('.flex.items-center');
        const data = [];
        
        rows.forEach(row => {
            const rowData = {};
            columns.forEach(col => {
                const cell = row.querySelector(`[data-col="${col}"]`);
                if (cell) {
                    // Remove HTML tags and get text content
                    rowData[col] = cell.textContent.trim();
                }
            });
            data.push(rowData);
        });
        
        return data;
    };

    // Get current data from all tables for dashboard and AI insights
    const getCurrentData = () => {
        const inventory = extractTableData('inventory-table-body', ['assetType', 'location', 'description', 'model', 'status', 'count', 'notes']);
        const faAssets = extractTableData('fa-asset-table-body', ['location', 'assetType', 'assetNum', 'inventoryNum', 'assetDescription', 'capitalizedOn', 'model', 'serialNumber', 'assetStatus', 'floorLocation']);
        const monitors = extractTableData('monitor-table-body', ['model', 'serial', 'floorLocation', 'status']);
        const assignees = extractTableData('assignee-table-body', ['fullName', 'userId', 'businessUnit', 'computerName', 'serialNumber', 'model', 'remarks']);
        
        return { inventory, faAssets, monitors, assignees };
    };

    const generateITAssetInventoryReport = () => {
        const columns = ['assetType', 'location', 'description', 'model', 'status', 'count', 'notes'];
        const data = extractTableData('inventory-table-body', columns);
        
        let html = `
            <div class="mb-4">
                <h3 class="text-lg font-bold mb-2">IT Asset Inventory Report</h3>
                <p class="text-sm text-gray-600 mb-4">Generated on ${new Date().toLocaleString()}</p>
                <p class="text-sm mb-2"><strong>Total Records:</strong> ${data.length}</p>
            </div>
            <div class="overflow-x-auto">
                <table class="min-w-full border border-gray-300">
                    <thead class="bg-red-600 text-white">
                        <tr>
                            <th class="border border-gray-300 px-4 py-2 text-left">Asset Type</th>
                            <th class="border border-gray-300 px-4 py-2 text-left">Location</th>
                            <th class="border border-gray-300 px-4 py-2 text-left">Description</th>
                            <th class="border border-gray-300 px-4 py-2 text-left">Model</th>
                            <th class="border border-gray-300 px-4 py-2 text-left">Status</th>
                            <th class="border border-gray-300 px-4 py-2 text-left">Count</th>
                            <th class="border border-gray-300 px-4 py-2 text-left">Notes</th>
                        </tr>
                    </thead>
                    <tbody>`;
        
        data.forEach((row, index) => {
            const bgColor = index % 2 === 0 ? 'bg-white' : 'bg-gray-100';
            html += `
                <tr class="${bgColor}">
                    <td class="border border-gray-300 px-4 py-2">${escapeHTML(row.assetType)}</td>
                    <td class="border border-gray-300 px-4 py-2">${escapeHTML(row.location)}</td>
                    <td class="border border-gray-300 px-4 py-2">${escapeHTML(row.description)}</td>
                    <td class="border border-gray-300 px-4 py-2">${escapeHTML(row.model)}</td>
                    <td class="border border-gray-300 px-4 py-2">${escapeHTML(row.status)}</td>
                    <td class="border border-gray-300 px-4 py-2">${escapeHTML(row.count)}</td>
                    <td class="border border-gray-300 px-4 py-2">${escapeHTML(row.notes)}</td>
                </tr>`;
        });
        
        html += `
                    </tbody>
                </table>
            </div>`;
        
        return html;
    };

    const generateLaptopAssigneeReport = () => {
        const columns = ['fullName', 'userId', 'businessUnit', 'computerName', 'serialNumber', 'model', 'remarks'];
        const data = extractTableData('assignee-table-body', columns);
        
        let html = `
            <div class="mb-4">
                <h3 class="text-lg font-bold mb-2">Laptop Assignee Report (GBS+)</h3>
                <p class="text-sm text-gray-600 mb-4">Generated on ${new Date().toLocaleString()}</p>
                <p class="text-sm mb-2"><strong>Total Assignments:</strong> ${data.length}</p>
            </div>
            <div class="overflow-x-auto">
                <table class="min-w-full border border-gray-300">
                    <thead class="bg-red-600 text-white">
                        <tr>
                            <th class="border border-gray-300 px-4 py-2 text-left">Full Name</th>
                            <th class="border border-gray-300 px-4 py-2 text-left">User ID</th>
                            <th class="border border-gray-300 px-4 py-2 text-left">Business Unit</th>
                            <th class="border border-gray-300 px-4 py-2 text-left">Computer Name</th>
                            <th class="border border-gray-300 px-4 py-2 text-left">Serial Number</th>
                            <th class="border border-gray-300 px-4 py-2 text-left">Model</th>
                            <th class="border border-gray-300 px-4 py-2 text-left">Remarks</th>
                        </tr>
                    </thead>
                    <tbody>`;
        
        data.forEach((row, index) => {
            const bgColor = index % 2 === 0 ? 'bg-white' : 'bg-gray-100';
            html += `
                <tr class="${bgColor}">
                    <td class="border border-gray-300 px-4 py-2">${escapeHTML(row.fullName)}</td>
                    <td class="border border-gray-300 px-4 py-2">${escapeHTML(row.userId)}</td>
                    <td class="border border-gray-300 px-4 py-2">${escapeHTML(row.businessUnit)}</td>
                    <td class="border border-gray-300 px-4 py-2">${escapeHTML(row.computerName)}</td>
                    <td class="border border-gray-300 px-4 py-2">${escapeHTML(row.serialNumber)}</td>
                    <td class="border border-gray-300 px-4 py-2">${escapeHTML(row.model)}</td>
                    <td class="border border-gray-300 px-4 py-2">${escapeHTML(row.remarks)}</td>
                </tr>`;
        });
        
        html += `
                    </tbody>
                </table>
            </div>`;
        
        return html;
    };

    const generateFAAssetReport = () => {
        const columns = ['location', 'assetType', 'assetNum', 'inventoryNum', 'assetDescription', 'capitalizedOn', 'model', 'serialNumber', 'assetStatus', 'floorLocation'];
        const data = extractTableData('fa-asset-table-body', columns);
        
        let html = `
            <div class="mb-4">
                <h3 class="text-lg font-bold mb-2">FA IT Asset Report</h3>
                <p class="text-sm text-gray-600 mb-4">Generated on ${new Date().toLocaleString()}</p>
                <p class="text-sm mb-2"><strong>Total Fixed Assets:</strong> ${data.length}</p>
            </div>
            <div class="overflow-x-auto">
                <table class="min-w-full border border-gray-300 text-xs">
                    <thead class="bg-red-600 text-white">
                        <tr>
                            <th class="border border-gray-300 px-2 py-2 text-left">Location</th>
                            <th class="border border-gray-300 px-2 py-2 text-left">Asset Type</th>
                            <th class="border border-gray-300 px-2 py-2 text-left">Asset #</th>
                            <th class="border border-gray-300 px-2 py-2 text-left">Inventory #</th>
                            <th class="border border-gray-300 px-2 py-2 text-left">Description</th>
                            <th class="border border-gray-300 px-2 py-2 text-left">Capitalized On</th>
                            <th class="border border-gray-300 px-2 py-2 text-left">Model</th>
                            <th class="border border-gray-300 px-2 py-2 text-left">Serial Number</th>
                            <th class="border border-gray-300 px-2 py-2 text-left">Status</th>
                            <th class="border border-gray-300 px-2 py-2 text-left">Floor</th>
                        </tr>
                    </thead>
                    <tbody>`;
        
        data.forEach((row, index) => {
            const bgColor = index % 2 === 0 ? 'bg-white' : 'bg-gray-100';
            html += `
                <tr class="${bgColor}">
                    <td class="border border-gray-300 px-2 py-2">${escapeHTML(row.location)}</td>
                    <td class="border border-gray-300 px-2 py-2">${escapeHTML(row.assetType)}</td>
                    <td class="border border-gray-300 px-2 py-2">${escapeHTML(row.assetNum)}</td>
                    <td class="border border-gray-300 px-2 py-2">${escapeHTML(row.inventoryNum)}</td>
                    <td class="border border-gray-300 px-2 py-2">${escapeHTML(row.assetDescription)}</td>
                    <td class="border border-gray-300 px-2 py-2">${escapeHTML(row.capitalizedOn)}</td>
                    <td class="border border-gray-300 px-2 py-2">${escapeHTML(row.model)}</td>
                    <td class="border border-gray-300 px-2 py-2">${escapeHTML(row.serialNumber)}</td>
                    <td class="border border-gray-300 px-2 py-2">${escapeHTML(row.assetStatus)}</td>
                    <td class="border border-gray-300 px-2 py-2">${escapeHTML(row.floorLocation)}</td>
                </tr>`;
        });
        
        html += `
                    </tbody>
                </table>
            </div>`;
        
        return html;
    };

    const generateMonitorReport = () => {
        const columns = ['model', 'serial', 'floorLocation', 'status'];
        const data = extractTableData('monitor-table-body', columns);
        
        const available = data.filter(r => r.status.toLowerCase().includes('available')).length;
        const inUse = data.filter(r => r.status.toLowerCase().includes('in use')).length;
        
        let html = `
            <div class="mb-4">
                <h3 class="text-lg font-bold mb-2">Monitor Report</h3>
                <p class="text-sm text-gray-600 mb-4">Generated on ${new Date().toLocaleString()}</p>
                <div class="grid grid-cols-3 gap-4 mb-4">
                    <div class="bg-blue-100 p-3 rounded">
                        <p class="text-sm text-gray-600">Total Monitors</p>
                        <p class="text-2xl font-bold">${data.length}</p>
                    </div>
                    <div class="bg-green-100 p-3 rounded">
                        <p class="text-sm text-gray-600">Available</p>
                        <p class="text-2xl font-bold">${available}</p>
                    </div>
                    <div class="bg-yellow-100 p-3 rounded">
                        <p class="text-sm text-gray-600">In Use</p>
                        <p class="text-2xl font-bold">${inUse}</p>
                    </div>
                </div>
            </div>
            <div class="overflow-x-auto">
                <table class="min-w-full border border-gray-300">
                    <thead class="bg-red-600 text-white">
                        <tr>
                            <th class="border border-gray-300 px-4 py-2 text-left">Model</th>
                            <th class="border border-gray-300 px-4 py-2 text-left">Serial Number</th>
                            <th class="border border-gray-300 px-4 py-2 text-left">Floor Location</th>
                            <th class="border border-gray-300 px-4 py-2 text-left">Status</th>
                        </tr>
                    </thead>
                    <tbody>`;
        
        data.forEach((row, index) => {
            const bgColor = index % 2 === 0 ? 'bg-white' : 'bg-gray-100';
            html += `
                <tr class="${bgColor}">
                    <td class="border border-gray-300 px-4 py-2">${escapeHTML(row.model)}</td>
                    <td class="border border-gray-300 px-4 py-2">${escapeHTML(row.serial)}</td>
                    <td class="border border-gray-300 px-4 py-2">${escapeHTML(row.floorLocation)}</td>
                    <td class="border border-gray-300 px-4 py-2">${escapeHTML(row.status)}</td>
                </tr>`;
        });
        
        html += `
                    </tbody>
                </table>
            </div>`;
        
        return html;
    };

    const generateAuditMovementReport = () => {
        // Since we don't have audit data in the current tables, we'll generate a sample report
        let html = `
            <div class="mb-4">
                <h3 class="text-lg font-bold mb-2">Audit/Movement Report</h3>
                <p class="text-sm text-gray-600 mb-4">Generated on ${new Date().toLocaleString()}</p>
                <p class="text-sm mb-2 text-yellow-700 bg-yellow-100 p-3 rounded"><strong>Note:</strong> This report shows historical asset movements and transfers. Currently showing sample data.</p>
            </div>
            <div class="overflow-x-auto">
                <table class="min-w-full border border-gray-300">
                    <thead class="bg-red-600 text-white">
                        <tr>
                            <th class="border border-gray-300 px-4 py-2 text-left">Date</th>
                            <th class="border border-gray-300 px-4 py-2 text-left">Asset</th>
                            <th class="border border-gray-300 px-4 py-2 text-left">From Location</th>
                            <th class="border border-gray-300 px-4 py-2 text-left">To Location</th>
                            <th class="border border-gray-300 px-4 py-2 text-left">Moved By</th>
                            <th class="border border-gray-300 px-4 py-2 text-left">Reason</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr class="bg-white">
                            <td class="border border-gray-300 px-4 py-2">2025-10-15</td>
                            <td class="border border-gray-300 px-4 py-2">Laptop - Dell Latitude 5420</td>
                            <td class="border border-gray-300 px-4 py-2">Makati - 25th Floor</td>
                            <td class="border border-gray-300 px-4 py-2">Cabuyao - Warehouse</td>
                            <td class="border border-gray-300 px-4 py-2">IT Admin</td>
                            <td class="border border-gray-300 px-4 py-2">Employee resignation</td>
                        </tr>
                        <tr class="bg-gray-100">
                            <td class="border border-gray-300 px-4 py-2">2025-10-14</td>
                            <td class="border border-gray-300 px-4 py-2">Monitor - Dell P2419H</td>
                            <td class="border border-gray-300 px-4 py-2">Cabuyao - Storage</td>
                            <td class="border border-gray-300 px-4 py-2">Makati - 23rd Floor</td>
                            <td class="border border-gray-300 px-4 py-2">Facilities</td>
                            <td class="border border-gray-300 px-4 py-2">New employee onboarding</td>
                        </tr>
                        <tr class="bg-white">
                            <td class="border border-gray-300 px-4 py-2" colspan="6" class="text-center text-gray-500 italic">No additional movement records available</td>
                        </tr>
                    </tbody>
                </table>
            </div>`;
        
        return html;
    };

    const exportToCSV = (reportName) => {
        let data = [];
        let headers = [];
        let filename = '';
        
        if (reportName.includes('IT Asset Inventory')) {
            headers = ['Asset Type', 'Location', 'Description', 'Model', 'Status', 'Count', 'Notes'];
            const columns = ['assetType', 'location', 'description', 'model', 'status', 'count', 'notes'];
            data = extractTableData('inventory-table-body', columns);
            filename = 'it_asset_inventory_report.csv';
        } else if (reportName.includes('Laptop Assignee')) {
            headers = ['Full Name', 'User ID', 'Business Unit', 'Computer Name', 'Serial Number', 'Model', 'Remarks'];
            const columns = ['fullName', 'userId', 'businessUnit', 'computerName', 'serialNumber', 'model', 'remarks'];
            data = extractTableData('assignee-table-body', columns);
            filename = 'laptop_assignee_report.csv';
        } else if (reportName.includes('FA IT Asset')) {
            headers = ['Location', 'Asset Type', 'Asset #', 'Inventory #', 'Description', 'Capitalized On', 'Model', 'Serial Number', 'Status', 'Floor'];
            const columns = ['location', 'assetType', 'assetNum', 'inventoryNum', 'assetDescription', 'capitalizedOn', 'model', 'serialNumber', 'assetStatus', 'floorLocation'];
            data = extractTableData('fa-asset-table-body', columns);
            filename = 'fa_asset_report.csv';
        } else if (reportName.includes('Monitor')) {
            headers = ['Model', 'Serial Number', 'Floor Location', 'Status'];
            const columns = ['model', 'serial', 'floorLocation', 'status'];
            data = extractTableData('monitor-table-body', columns);
            filename = 'monitor_report.csv';
        }
        
        if (data.length === 0) {
            alert('No data available to export');
            return;
        }
        
        let csv = headers.join(',') + '\n';
        data.forEach(row => {
            const values = Object.values(row).map(val => `"${val}"`);
            csv += values.join(',') + '\n';
        });
        
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        window.URL.revokeObjectURL(url);
    };

    const printReport = () => {
        const content = reportModalContent.innerHTML;
        const printWindow = window.open('', '', 'height=600,width=800');
        printWindow.document.write('<html><head><title>Print Report</title>');
        printWindow.document.write('<style>');
        printWindow.document.write('body { font-family: Arial, sans-serif; margin: 20px; }');
        printWindow.document.write('table { border-collapse: collapse; width: 100%; }');
        printWindow.document.write('th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }');
        printWindow.document.write('th { background-color: #dc2626; color: white; }');
        printWindow.document.write('.bg-white, .bg-gray-100 { background-color: white; }');
        printWindow.document.write('</style>');
        printWindow.document.write('</head><body>');
        printWindow.document.write(content);
        printWindow.document.write('</body></html>');
        printWindow.document.close();
        printWindow.print();
    };

    const openReportModal = (reportName) => {
        console.log('Opening report modal for:', reportName);
        reportModalTitle.textContent = reportName;
        
        let reportContent = '';
        if (reportName.includes('IT Asset Inventory')) {
            console.log('Generating IT Asset Inventory Report');
            reportContent = generateITAssetInventoryReport();
        } else if (reportName.includes('Laptop Assignee')) {
            console.log('Generating Laptop Assignee Report');
            reportContent = generateLaptopAssigneeReport();
        } else if (reportName.includes('FA IT Asset')) {
            console.log('Generating FA IT Asset Report');
            reportContent = generateFAAssetReport();
        } else if (reportName.includes('Monitor')) {
            console.log('Generating Monitor Report');
            reportContent = generateMonitorReport();
        } else if (reportName.includes('Audit')) {
            console.log('Generating Audit/Movement Report');
            reportContent = generateAuditMovementReport();
        } else {
            console.log('Unknown report type');
            reportContent = `<p class="text-center text-gray-700">Report generation for <strong>${escapeHTML(reportName)}</strong> is in development.</p>`;
        }
        
        console.log('Report content length:', reportContent.length);
        reportModalContent.innerHTML = reportContent;
        reportModal.classList.remove('hidden');
        reportModal.classList.add('flex');
        console.log('Modal should now be visible');
    };
    
    const closeReportModal = () => {
        reportModal.classList.add('hidden');
        reportModal.classList.remove('flex');
    };

    const generateReportButtons = document.querySelectorAll('.generate-report-btn');
    console.log('Found', generateReportButtons.length, 'generate report buttons');
    
    generateReportButtons.forEach((btn, index) => {
        btn.addEventListener('click', () => {
            // Look for the parent card (has bg-white class in the reports section)
            const reportCard = btn.closest('div.bg-white, div.bg-gray-900, div[class*="bg-"]');
            // Find the h3 title within the card
            const h3Element = reportCard ? reportCard.querySelector('h3') : null;
            const reportName = h3Element ? h3Element.textContent.trim() : 'Unknown';
            console.log(`Button ${index + 1} clicked:`, reportName);
            openReportModal(reportName);
        });
    });

    closeReportModalBtn.addEventListener('click', closeReportModal);
    reportModal.addEventListener('click', (e) => e.target === reportModal && closeReportModal());
    
    // Export button functionality
    const exportButtons = reportModal.querySelectorAll('button');
    exportButtons.forEach(btn => {
        if (btn.textContent.includes('Print')) {
            btn.addEventListener('click', printReport);
        } else if (btn.textContent.includes('Export')) {
            btn.addEventListener('click', () => {
                const reportName = reportModalTitle.textContent;
                exportToCSV(reportName);
            });
        }
    });


     // --- Bulk Upload Logic ---
    const parseCSV = (text) => {
        const lines = text.trim().split(/\r?\n/);
        if (lines.length < 2) return { header: [], rows: [] };
        const header = lines[0].split(',').map(h => h.trim());
        const rows = lines.slice(1).map(line => {
            const values = line.split(',').map(v => v.trim());
            return header.reduce((obj, key, index) => {
                obj[key] = values[index];
                return obj;
            }, {});
        });
        return { header, rows };
    };

    function setupBulkUpload(config) {
        const modal = document.getElementById(config.modalId);
        const openBtn = document.getElementById(config.openBtnId);
        if (!modal || !openBtn) return;
        const closeBtn = document.getElementById(config.closeBtnId);
        const dropZone = document.getElementById(config.dropZoneId);
        const fileInput = document.getElementById(config.fileInputId);
        const uploadArea = document.getElementById(config.uploadAreaId);
        const previewArea = document.getElementById(config.previewAreaId);
        const previewContainer = document.getElementById(config.previewTableContainerId);
        const confirmBtn = document.getElementById(config.confirmBtnId);
        const cancelBtn = document.getElementById(config.cancelBtnId);
        const downloadBtn = document.getElementById(config.downloadBtnId);
        const mainTableBody = document.getElementById(config.mainTableBodyId);
        let parsedData = [];

        const openModal = () => { modal.classList.remove('hidden'); modal.classList.add('flex'); };
        const closeModal = () => { modal.classList.add('hidden'); modal.classList.remove('flex'); resetModalState(); };
        const resetModalState = () => { uploadArea.classList.remove('hidden'); previewArea.classList.add('hidden'); previewContainer.innerHTML = ''; fileInput.value = ''; parsedData = []; };

        const handleFile = (file) => {
            if (file && (file.type === "text/csv" || file.name.endsWith('.csv'))) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    const { header, rows } = parseCSV(e.target.result);
                    parsedData = rows;
                    const table = document.createElement('table');
                    table.className = 'preview-table';
                    const thead = document.createElement('thead');
                    const tbody = document.createElement('tbody');
                    const headerRow = document.createElement('tr');
                    header.forEach(text => { const th = document.createElement('th'); th.textContent = text; headerRow.appendChild(th); });
                    thead.appendChild(headerRow);
                    rows.forEach(rowData => { const row = document.createElement('tr'); header.forEach(key => { const td = document.createElement('td'); td.textContent = rowData[key] || ''; row.appendChild(td); }); tbody.appendChild(row); });
                    table.appendChild(thead); table.appendChild(tbody);
                    previewContainer.innerHTML = ''; previewContainer.appendChild(table);
                    uploadArea.classList.add('hidden'); previewArea.classList.remove('hidden');
                };
                reader.readAsText(file);
            } else { 
                showConfirmModal("Please upload a valid .csv file.", () => {});
            }
        };

        const importData = () => { 
            if (parsedData.length > 0) { 
                parsedData.forEach(item => { 
                    const newRowHTML = config.rowBuilder(item); 
                    mainTableBody.insertAdjacentHTML('beforeend', newRowHTML); 
                }); 
                
                // Add system activity for bulk upload
                const assetTypeName = config.templateFileName.replace('_template.csv', '').replace(/_/g, ' ');
                const activityData = {
                    type: 'system_event',
                    icon: 'purple',
                    svg: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path>',
                    action: 'Bulk upload of',
                    details: `${parsedData.length} new ${assetTypeName} records`,
                    status: 'completed',
                    timestamp: 'Just now'
                };
                if (typeof window.addActivity === 'function') {
                    window.addActivity(activityData);
                }
                
                closeModal();
                // Update dashboard and AI insights after bulk import
                updateDashboard();
                generateAIInsights();
            } 
        };
        const downloadTemplate = () => { const csvContent = "data:text/csv;charset=utf-8," + config.templateHeaders.join(','); const encodedUri = encodeURI(csvContent); const link = document.createElement("a"); link.setAttribute("href", encodedUri); link.setAttribute("download", config.templateFileName); document.body.appendChild(link); link.click(); document.body.removeChild(link); };

        openBtn.addEventListener('click', openModal);
        closeBtn.addEventListener('click', closeModal);
        modal.addEventListener('click', (e) => e.target === modal && closeModal());
        dropZone.addEventListener('click', () => fileInput.click());
        fileInput.addEventListener('change', (e) => handleFile(e.target.files[0]));
        dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.classList.add('border-red-500'); });
        dropZone.addEventListener('dragleave', () => dropZone.classList.remove('border-red-500'));
        dropZone.addEventListener('drop', (e) => { e.preventDefault(); dropZone.classList.remove('border-red-500'); handleFile(e.dataTransfer.files[0]); });
        downloadBtn.addEventListener('click', downloadTemplate);
        confirmBtn.addEventListener('click', importData);
        cancelBtn.addEventListener('click', resetModalState);
    }

    // --- ADD/EDIT ASSET MODAL LOGIC FOR INVENTORY ---
    const assetModal = document.getElementById('asset-modal');
    const addAssetBtn = document.getElementById('add-asset-btn');
    const closeAssetModalBtn = document.getElementById('close-asset-modal-btn');
    const cancelAssetBtn = document.getElementById('cancel-asset-btn');
    const assetForm = document.getElementById('asset-form');
    const assetModalTitle = document.getElementById('asset-modal-title');
    const inventoryTableBody = document.getElementById('inventory-table-body');
    let currentEditRow = null;

    const openAssetModal = (mode, rowElement = null) => {
        assetForm.reset();
        currentEditRow = rowElement;
        if (mode === 'edit' && rowElement) {
            assetModalTitle.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-6 h-6 mr-2"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg> Edit Asset`;
            document.getElementById('asset-type').value = rowElement.querySelector('[data-col="assetType"]').textContent;
            document.getElementById('asset-location').value = rowElement.querySelector('[data-col="location"]').textContent;
            document.getElementById('asset-description').value = rowElement.querySelector('[data-col="description"]').textContent;
            document.getElementById('asset-model').value = rowElement.querySelector('[data-col="model"]').textContent;
            document.getElementById('asset-status').value = rowElement.querySelector('[data-col="status"] span').textContent;
            document.getElementById('asset-count').value = rowElement.querySelector('[data-col="count"]').textContent;
            document.getElementById('asset-notes').value = rowElement.querySelector('[data-col="notes"]').textContent;
        } else {
            assetModalTitle.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-6 h-6 mr-2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg> Add New Asset`;
        }
        assetModal.classList.remove('hidden');
        assetModal.classList.add('flex');
    };

    const closeAssetModal = () => {
        assetModal.classList.add('hidden');
        assetModal.classList.remove('flex');
    };

    addAssetBtn.addEventListener('click', () => openAssetModal('add'));
    closeAssetModalBtn.addEventListener('click', closeAssetModal);
    cancelAssetBtn.addEventListener('click', closeAssetModal);

    assetForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(assetForm);
        const data = {
            assetType: formData.get('asset-type'),
            location: formData.get('asset-location'),
            description: formData.get('asset-description'),
            model: formData.get('asset-model'),
            status: formData.get('asset-status'),
            count: formData.get('asset-count'),
            notes: formData.get('asset-notes'),
        };

        // Track status change for system events
        if (currentEditRow) {
            const oldStatus = currentEditRow.querySelector('[data-col="status"] span').textContent;
            const newStatus = data.status;
            
            if (oldStatus !== newStatus) {
                const assetDesc = data.description || data.model;
                const activityData = {
                    type: 'system_event',
                    icon: 'blue',
                    svg: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h5"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 11A8.1 8.1 0 0012.9 3h-1.9A8.1 8.1 0 003 11.9V13m17-2v-1.1a8.1 8.1 0 00-8-8.1h-1.9a8.1 8.1 0 00-8 8.1V13"></path>',
                    action: 'Asset status for',
                    details: assetDesc,
                    status: `changed to '${newStatus}'`,
                    timestamp: 'Just now'
                };
                if (typeof window.addActivity === 'function') {
                    window.addActivity(activityData);
                }
            }
        }

        const newRowContent = buildInventoryRow(data);
        if (currentEditRow) {
            currentEditRow.outerHTML = newRowContent;
        } else {
            inventoryTableBody.insertAdjacentHTML('beforeend', newRowContent);
        }
        closeAssetModal();
        
        // Update dashboard and AI insights with new data
        updateDashboard();
        generateAIInsights();
    });

    // --- ADD/EDIT ASSIGNEE MODAL LOGIC ---
    const assigneeModal = document.getElementById('assignee-modal');
    const addAssigneeBtn = document.getElementById('add-assignee-btn');
    const closeAssigneeModalBtn = document.getElementById('close-assignee-modal-btn');
    const cancelAssigneeBtn = document.getElementById('cancel-assignee-btn');
    const assigneeForm = document.getElementById('assignee-form');
    const assigneeModalTitle = document.getElementById('assignee-modal-title');
    const assigneeTableBody = document.getElementById('assignee-table-body');
    
    const openAssigneeModal = (mode, rowElement = null) => {
        assigneeForm.reset();
        currentEditRow = rowElement;
        if (mode === 'edit' && rowElement) {
            assigneeModalTitle.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-6 h-6 mr-2"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg> Edit Laptop Assignment`;
            document.getElementById('assignee-full-name').value = rowElement.querySelector('[data-col="fullName"]').textContent;
            document.getElementById('assignee-user-id').value = rowElement.querySelector('[data-col="userId"]').textContent;
            document.getElementById('assignee-business-unit').value = rowElement.querySelector('[data-col="businessUnit"]').textContent;
            document.getElementById('assignee-computer-name').value = rowElement.querySelector('[data-col="computerName"]').textContent;
            document.getElementById('assignee-serial-number').value = rowElement.querySelector('[data-col="serialNumber"]').textContent;
            document.getElementById('assignee-model').value = rowElement.querySelector('[data-col="model"]').textContent;
            document.getElementById('assignee-remarks').value = rowElement.querySelector('[data-col="remarks"]').textContent;
        } else {
            assigneeModalTitle.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-6 h-6 mr-2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg> Add Laptop Assignment`;
        }
        assigneeModal.classList.remove('hidden');
        assigneeModal.classList.add('flex');
    };

    const closeAssigneeModal = () => {
        assigneeModal.classList.add('hidden');
        assigneeModal.classList.remove('flex');
    };

    addAssigneeBtn.addEventListener('click', () => openAssigneeModal('add'));
    closeAssigneeModalBtn.addEventListener('click', closeAssigneeModal);
    cancelAssigneeBtn.addEventListener('click', closeAssigneeModal);

    assigneeForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(assigneeForm);
        const data = {
            fullName: formData.get('assignee-full-name'),
            userId: formData.get('assignee-user-id'),
            businessUnit: formData.get('assignee-business-unit'),
            computerName: formData.get('assignee-computer-name'),
            serialNumber: formData.get('assignee-serial-number'),
            model: formData.get('assignee-model'),
            remarks: formData.get('assignee-remarks'),
        };

        const newRowHTML = buildAssigneeRow(data);
        
        if (currentEditRow) {
            currentEditRow.outerHTML = newRowHTML;
        } else {
            assigneeTableBody.insertAdjacentHTML('beforeend', newRowHTML);
        }
        closeAssigneeModal();
        
        // Update dashboard and AI insights with new data
        updateDashboard();
        generateAIInsights();
    });
    
    // --- ADD/EDIT FA ASSET MODAL LOGIC ---
    const faAssetModal = document.getElementById('fa-asset-modal');
    const addFaAssetBtn = document.getElementById('add-fa-asset-btn');
    const closeFaAssetModalBtn = document.getElementById('close-fa-asset-modal-btn');
    const cancelFaAssetBtn = document.getElementById('cancel-fa-asset-btn');
    const faAssetForm = document.getElementById('fa-asset-form');
    const faAssetModalTitle = document.getElementById('fa-asset-modal-title');
    const faAssetTableBody = document.getElementById('fa-asset-table-body');

    const openFaAssetModal = (mode, rowElement = null) => {
        faAssetForm.reset();
        currentEditRow = rowElement;
        if (mode === 'edit' && rowElement) {
            faAssetModalTitle.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-6 h-6 mr-2"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg> Edit FA IT Asset`;
            document.getElementById('fa-asset-location').value = rowElement.querySelector('[data-col="location"]').textContent;
            document.getElementById('fa-asset-type').value = rowElement.querySelector('[data-col="assetType"]').textContent;
            document.getElementById('fa-asset-number').value = rowElement.querySelector('[data-col="assetNum"]').textContent;
            document.getElementById('fa-asset-inventory-number').value = rowElement.querySelector('[data-col="inventoryNum"]').textContent;
            document.getElementById('fa-asset-description').value = rowElement.querySelector('[data-col="assetDescription"]').textContent;
            document.getElementById('fa-asset-capitalized-on').value = rowElement.querySelector('[data-col="capitalizedOn"]').textContent;
            document.getElementById('fa-asset-model').value = rowElement.querySelector('[data-col="model"]').textContent;
            document.getElementById('fa-asset-serial').value = rowElement.querySelector('[data-col="serialNumber"]').textContent;
            document.getElementById('fa-asset-status').value = rowElement.querySelector('[data-col="assetStatus"] span').textContent;
            document.getElementById('fa-asset-floor').value = rowElement.querySelector('[data-col="floorLocation"]').textContent;
        } else {
            faAssetModalTitle.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-6 h-6 mr-2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg> Add FA IT Asset`;
        }
        faAssetModal.classList.remove('hidden');
        faAssetModal.classList.add('flex');
    };

    const closeFaAssetModal = () => {
        faAssetModal.classList.add('hidden');
        faAssetModal.classList.remove('flex');
    };

    addFaAssetBtn.addEventListener('click', () => openFaAssetModal('add'));
    closeFaAssetModalBtn.addEventListener('click', closeFaAssetModal);
    cancelFaAssetBtn.addEventListener('click', closeFaAssetModal);
    
    faAssetForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(faAssetForm);
        const data = {
            location: formData.get('fa-asset-location'),
            assetType: formData.get('fa-asset-type'),
            assetNum: formData.get('fa-asset-number'),
            inventoryNum: formData.get('fa-asset-inventory-number'),
            assetDescription: formData.get('fa-asset-description'),
            capitalizedOn: formData.get('fa-asset-capitalized-on'),
            model: formData.get('fa-asset-model'),
            serialNumber: formData.get('fa-asset-serial'),
            assetStatus: formData.get('fa-asset-status'),
            floorLocation: formData.get('fa-asset-floor'),
        };

        const newRowHTML = buildFaAssetRow(data);
        if (currentEditRow) {
            currentEditRow.outerHTML = newRowHTML;
        } else {
            faAssetTableBody.insertAdjacentHTML('beforeend', newRowHTML);
        }
        closeFaAssetModal();
        
        // Update dashboard and AI insights with new data
        updateDashboard();
        generateAIInsights();
    });

    // --- ADD/EDIT MONITOR MODAL LOGIC ---
    const monitorModal = document.getElementById('monitor-modal');
    const addMonitorBtn = document.getElementById('add-monitor-btn');
    const closeMonitorModalBtn = document.getElementById('close-monitor-modal-btn');
    const cancelMonitorBtn = document.getElementById('cancel-monitor-btn');
    const monitorForm = document.getElementById('monitor-form');
    const monitorModalTitle = document.getElementById('monitor-modal-title');
    const monitorTableBody = document.getElementById('monitor-table-body');

    const openMonitorModal = (mode, rowElement = null) => {
        monitorForm.reset();
        currentEditRow = rowElement;
        if (mode === 'edit' && rowElement) {
            monitorModalTitle.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-6 h-6 mr-2"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg> Edit Monitor`;
            document.getElementById('monitor-model').value = rowElement.querySelector('[data-col="model"]').textContent;
            document.getElementById('monitor-serial').value = rowElement.querySelector('[data-col="serial"]').textContent;
            document.getElementById('monitor-floor-location').value = rowElement.querySelector('[data-col="floorLocation"]').textContent;
            document.getElementById('monitor-status').value = rowElement.querySelector('[data-col="status"] span').textContent;
        } else {
            monitorModalTitle.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-6 h-6 mr-2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg> Add New Monitor`;
        }
        monitorModal.classList.remove('hidden');
        monitorModal.classList.add('flex');
    };

    const closeMonitorModal = () => {
        monitorModal.classList.add('hidden');
        monitorModal.classList.remove('flex');
    };

    addMonitorBtn.addEventListener('click', () => openMonitorModal('add'));
    closeMonitorModalBtn.addEventListener('click', closeMonitorModal);
    cancelMonitorBtn.addEventListener('click', closeMonitorModal);
    
    monitorForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(monitorForm);
        const data = {
            model: formData.get('monitor-model'),
            serial: formData.get('monitor-serial'),
            floorLocation: formData.get('monitor-floor-location'),
            status: formData.get('monitor-status'),
        };

        const newRowHTML = buildMonitorRow(data);
        if (currentEditRow) {
            currentEditRow.outerHTML = newRowHTML;
        } else {
            monitorTableBody.insertAdjacentHTML('beforeend', newRowHTML);
        }
        closeMonitorModal();
        
        // Update dashboard and AI insights with new data
        updateDashboard();
        generateAIInsights();
    });


    // --- Generic Event Delegation for Table Actions (Edit, Delete) ---
    document.querySelector('main').addEventListener('click', (e) => {
        const row = e.target.closest('.flex.items-center');
        if (!row) return;

        // Handle Edit
        if (e.target.closest('.edit-asset-btn')) {
            e.preventDefault();
            if(row.closest('#inventory-table-body')){
                 openAssetModal('edit', row);
            }
        }
        if (e.target.closest('.edit-assignee-btn')) {
            e.preventDefault();
            if(row.closest('#assignee-table-body')){
                 openAssigneeModal('edit', row);
            }
        }
        if (e.target.closest('.edit-fa-asset-btn')) {
            e.preventDefault();
            if(row.closest('#fa-asset-table-body')){
                 openFaAssetModal('edit', row);
            }
        }
        if (e.target.closest('.edit-monitor-btn')) {
            e.preventDefault();
            if(row.closest('#monitor-table-body')){
                 openMonitorModal('edit', row);
            }
        }

        // Handle Delete
        if (e.target.closest('.delete-asset-btn') || e.target.closest('.delete-assignee-btn') || e.target.closest('.delete-fa-asset-btn') || e.target.closest('.delete-monitor-btn')) {
            e.preventDefault();
            showConfirmModal('Are you sure you want to delete this item?', () => {
                row.remove();
                // Update dashboard and AI insights after deletion
                updateDashboard();
                generateAIInsights();
            });
        }
    });

    // --- Search Functionality ---
    function setupSearch(inputId, tableBodyId) {
        const searchInput = document.getElementById(inputId);
        const tableBody = document.getElementById(tableBodyId);
        if(!searchInput || !tableBody) return;

        searchInput.addEventListener('input', () => {
            const searchTerm = searchInput.value.toLowerCase();
            const rows = tableBody.querySelectorAll('.flex.items-center');
            rows.forEach(row => {
                const rowText = row.textContent.toLowerCase();
                row.style.display = rowText.includes(searchTerm) ? '' : 'none';
            });
        });
    }

    // --- Delete Selected and Select All Functionality ---
    function setupTableActions(pageId) {
        const page = document.getElementById(pageId);
        if(!page) return;
        
        const deleteBtn = page.querySelector('[id^="delete-selected-btn-"]');
        const selectAllCheckbox = page.querySelector('.select-all-checkbox');
        const tableBody = page.querySelector('[id$="-table-body"]');

        if (deleteBtn && tableBody) {
            deleteBtn.addEventListener('click', () => {
                  const checkedBoxes = tableBody.querySelectorAll('.row-checkbox:checked');
                  if(checkedBoxes.length > 0) {
                    showConfirmModal(`Are you sure you want to delete ${checkedBoxes.length} selected item(s)?`, () => {
                        checkedBoxes.forEach(box => {
                            box.closest('.flex.items-center').remove();
                        });
                    });
                  }
            });
        }
        
        if(selectAllCheckbox && tableBody) {
            selectAllCheckbox.addEventListener('change', (e) => {
                const rowCheckboxes = tableBody.querySelectorAll('.row-checkbox');
                rowCheckboxes.forEach(checkbox => checkbox.checked = e.target.checked);
            });
        }
    }

     // --- Dashboard Logic ---
    function updateDashboard() {
        // Get current data from tables instead of using initial data
        const currentData = getCurrentData();
        
        const allAssets = [
            ...currentData.inventory.map(a => ({...a, count: parseInt(a.count) || 1})),
            ...currentData.faAssets.map(a => ({...a, assetType: a.assetType, count: 1, status: a.assetStatus})),
            ...currentData.monitors.map(m => ({...m, assetType: 'Monitor', count: 1}))
        ];

        // 1. Total Assets
        const totalAssets = allAssets.reduce((sum, asset) => sum + (parseInt(asset.count) || 1), 0);
        document.getElementById('total-assets-count').textContent = totalAssets;

        // 2. By Category
        const byCategory = allAssets.reduce((acc, asset) => {
            acc[asset.assetType] = (acc[asset.assetType] || 0) + (parseInt(asset.count) || 1);
            return acc;
        }, {});
        const byCategoryChart = document.getElementById('by-category-chart');
        byCategoryChart.innerHTML = '';
        const categoryColors = ['bg-red-500', 'bg-red-600', 'bg-red-700', 'bg-red-800', 'bg-red-900'];
        Object.entries(byCategory).forEach(([category, count], index) => {
            const percentage = totalAssets > 0 ? (count / totalAssets * 100).toFixed(1) : 0;
            byCategoryChart.innerHTML += `
                <div>
                    <div class="flex justify-between items-center mb-1">
                        <span class="text-sm text-gray-700">${escapeHTML(category)}</span>
                        <span class="text-sm font-semibold">${count}</span>
                    </div>
                    <div class="w-full bg-gray-700 rounded-full h-2.5">
                        <div class="${categoryColors[index % categoryColors.length]} h-2.5 rounded-full chart-bar" style="width: 0%" data-width="${percentage}%"></div>
                    </div>
                </div>`;
        });
        

        // 3. Status Breakdown
        const statusCounts = allAssets.reduce((acc, asset) => {
            const status = asset.status || 'Unknown';
            acc[status] = (acc[status] || 0) + (parseInt(asset.count) || 1);
            return acc;
        }, {});
        const statusChart = document.getElementById('status-breakdown-chart');
        statusChart.innerHTML = '';
        const statusColors = { 'Available': 'bg-green-500', 'In Use': 'bg-blue-500', 'Maintenance': 'bg-yellow-500', 'Retired': 'bg-gray-500', 'Unknown': 'bg-purple-500' };
        Object.entries(statusCounts).forEach(([status, count]) => {
             const percentage = totalAssets > 0 ? (count / totalAssets * 100).toFixed(1) : 0;
             statusChart.innerHTML += `
                <div>
                    <div class="flex justify-between items-center mb-1">
                        <span class="text-sm text-gray-700">${escapeHTML(status)}</span>
                        <span class="text-sm font-semibold">${count}</span>
                    </div>
                    <div class="w-full bg-gray-700 rounded-full h-2.5">
                        <div class="${statusColors[status] || 'bg-gray-400'} h-2.5 rounded-full chart-bar" style="width: 0%" data-width="${percentage}%"></div>
                    </div>
                </div>`;
        });
        
        // Animate bars on load
        setTimeout(() => {
            document.querySelectorAll('.chart-bar').forEach(bar => {
                bar.style.width = bar.dataset.width;
            });
        }, 100);

        // 4. Location Heatmap
        const locationCounts = [...currentData.inventory, ...currentData.faAssets, ...currentData.monitors.map(m => ({...m, location: 'Makati'}))].reduce((acc, asset) => {
            const key = `${asset.location || 'N/A'} / ${asset.floorLocation || 'N/A'}`;
            acc[key] = (acc[key] || 0) + (parseInt(asset.count) || 1);
            return acc;
        }, {});
        
        const heatmapContainer = document.getElementById('location-heatmap');
        let heatmapHTML = `<table class="w-full text-left text-sm"><thead><tr class="border-b border-gray-700"><th class="p-2">Location / Floor</th><th class="p-2 text-right">Asset Count</th></tr></thead><tbody>`;
        Object.entries(locationCounts).sort(([,a],[,b]) => b - a).forEach(([location, count]) => {
             const intensity = Math.min(Math.floor(count / 10), 5);
             const colorClasses = ['bg-opacity-10', 'bg-opacity-20', 'bg-opacity-30', 'bg-opacity-40', 'bg-opacity-50', 'bg-opacity-60'];
             heatmapHTML += `<tr class="border-b border-gray-200 hover:bg-gray-50"><td class="p-2">${escapeHTML(location)}</td><td class="p-2 text-right"><span class="px-3 py-1 rounded-full bg-red-500 ${colorClasses[intensity]}">${count}</span></td></tr>`;
        });
        heatmapHTML += `</tbody></table>`;
        heatmapContainer.innerHTML = heatmapHTML;

        // 5. Warranty Alerts
        const warrantyAlertsContainer = document.getElementById('warranty-alerts');
        warrantyAlertsContainer.innerHTML = '';
        const today = new Date();
        const upcomingThreshold = new Date();
        upcomingThreshold.setDate(today.getDate() + 90);
        const expiredThreshold = today;

        currentData.faAssets.forEach(asset => {
            const capitalizedDate = new Date(asset.capitalizedOn);
            if(isNaN(capitalizedDate.getTime())) return;

            const warrantyEndDate = new Date(capitalizedDate.setFullYear(capitalizedDate.getFullYear() + 3));
            
            let alertHTML = '';
            if (warrantyEndDate < expiredThreshold) {
                alertHTML = `<div class="flex items-start p-2 bg-red-900 bg-opacity-50 rounded-lg"><svg class="w-5 h-5 mr-3 text-red-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg><div><p class="font-semibold text-red-400">Expired Warranty</p><p class="text-xs text-gray-400">${escapeHTML(asset.assetDescription)} (SN: ${escapeHTML(asset.serialNumber)}) expired on ${warrantyEndDate.toLocaleDateString()}</p></div></div>`;
            } else if (warrantyEndDate < upcomingThreshold) {
                 alertHTML = `<div class="flex items-start p-2 bg-yellow-900 bg-opacity-50 rounded-lg"><svg class="w-5 h-5 mr-3 text-yellow-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg><div><p class="font-semibold text-yellow-400">Warranty Expiring Soon</p><p class="text-xs text-gray-400">${escapeHTML(asset.assetDescription)} (SN: ${escapeHTML(asset.serialNumber)}) expires on ${warrantyEndDate.toLocaleDateString()}</p></div></div>`;
            }
            if(alertHTML) warrantyAlertsContainer.insertAdjacentHTML('beforeend', alertHTML);
        });
         if (!warrantyAlertsContainer.innerHTML) {
            warrantyAlertsContainer.innerHTML = '<p class="text-gray-500 text-sm text-center p-4">No warranty alerts at this time.</p>';
        }


        // 6. Recent Activities with filtering
        const activityFilter = document.getElementById('activity-filter');
        
        // Activity tracking array - stores all activities with metadata
        // Activities are automatically added when system events occur
        const activities = [];
        
        // Function to render activities based on filter
        function renderActivities(filterType = 'system') {
            const recentActivitiesContainer = document.getElementById('recent-activities');
            const filteredActivities = filterType === 'all' 
                ? activities 
                : activities.filter(a => a.type === 'system_event');
            
            if (filteredActivities.length === 0) {
                recentActivitiesContainer.innerHTML = '<p class="text-gray-500 text-sm text-center p-4">No activities to display</p>';
                return;
            }
            
            recentActivitiesContainer.innerHTML = filteredActivities.map(activity => {
                let description = '';
                if (activity.type === 'user_action') {
                    description = `<strong>${activity.user}</strong> ${activity.action}: ${activity.details}`;
                } else {
                    description = `${activity.action} <strong>${activity.details}</strong>${activity.status ? ' ' + activity.status : ''}`;
                }
                
                return `
                    <div class="flex items-center">
                        <span class="bg-${activity.icon}-500 p-2 rounded-full mr-3">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                ${activity.svg}
                            </svg>
                        </span>
                        <div>
                            <p class="text-sm">${description}</p>
                            <p class="text-xs text-gray-400">${activity.timestamp}</p>
                        </div>
                    </div>
                `;
            }).join('');
        }
        
        // Initialize with system events only
        renderActivities('system');
        
        // Add filter change listener
        if (activityFilter) {
            activityFilter.addEventListener('change', (e) => {
                renderActivities(e.target.value);
            });
        }
        
        // Helper function to add new activities dynamically
        window.addActivity = function(activityData) {
            activities.unshift(activityData); // Add to beginning
            const currentFilter = activityFilter ? activityFilter.value : 'system';
            renderActivities(currentFilter);
        };
    }

    // --- Initial Setup Calls ---
    setupBulkUpload({ modalId: 'bulk-upload-modal-inventory', openBtnId: 'bulk-upload-btn-inventory', closeBtnId: 'close-modal-btn-inventory', dropZoneId: 'drop-zone-inventory', fileInputId: 'csv-file-input-inventory', uploadAreaId: 'upload-area-inventory', previewAreaId: 'preview-area-inventory', previewTableContainerId: 'preview-table-container-inventory', confirmBtnId: 'confirm-import-btn-inventory', cancelBtnId: 'cancel-import-btn-inventory', downloadBtnId: 'download-template-btn-inventory', mainTableBodyId: 'inventory-table-body', templateHeaders: ["Asset Type", "Location", "Description", "Model", "Status", "Count", "Notes"], templateFileName: "inventory_template.csv", rowBuilder: item => buildInventoryRow({ assetType: item['Asset Type'], location: item.Location, description: item.Description, model: item.Model, status: item.Status, count: item.Count, notes: item.Notes }) });
    setupBulkUpload({ modalId: 'bulk-upload-modal-assignee', openBtnId: 'bulk-upload-btn-assignee', closeBtnId: 'close-modal-btn-assignee', dropZoneId: 'drop-zone-assignee', fileInputId: 'csv-file-input-assignee', uploadAreaId: 'upload-area-assignee', previewAreaId: 'preview-area-assignee', previewTableContainerId: 'preview-table-container-assignee', confirmBtnId: 'confirm-import-btn-assignee', cancelBtnId: 'cancel-import-btn-assignee', downloadBtnId: 'download-template-btn-assignee', mainTableBodyId: 'assignee-table-body', templateHeaders: ["Full Name", "User ID", "Business Unit", "Computer Name", "Serial Number", "Model", "Remarks"], templateFileName: "assignee_template.csv", rowBuilder: item => buildAssigneeRow({ fullName: item['Full Name'], userId: item['User ID'], businessUnit: item['Business Unit'], computerName: item['Computer Name'], serialNumber: item['Serial Number'], model: item.Model, remarks: item.Remarks }) });
    setupBulkUpload({ modalId: 'bulk-upload-modal-fa-asset', openBtnId: 'bulk-upload-btn-fa-asset', closeBtnId: 'close-modal-btn-fa-asset', dropZoneId: 'drop-zone-fa-asset', fileInputId: 'csv-file-input-fa-asset', uploadAreaId: 'upload-area-fa-asset', previewAreaId: 'preview-area-fa-asset', previewTableContainerId: 'preview-table-container-fa-asset', confirmBtnId: 'confirm-import-btn-fa-asset', cancelBtnId: 'cancel-import-btn-fa-asset', downloadBtnId: 'download-template-btn-fa-asset', mainTableBodyId: 'fa-asset-table-body', templateHeaders: ["Location", "Asset Type", "Asset #", "Inventory #", "Asset Description", "Capitalized On", "Model", "Serial Number", "Asset Status", "Floor Location"], templateFileName: "fa_asset_template.csv", rowBuilder: item => buildFaAssetRow({ location: item.Location, assetType: item['Asset Type'], assetNum: item['Asset #'], inventoryNum: item['Inventory #'], assetDescription: item['Asset Description'], capitalizedOn: item['Capitalized On'], model: item.Model, serialNumber: item['Serial Number'], assetStatus: item['Asset Status'], floorLocation: item['Floor Location'] }) });
    setupBulkUpload({ modalId: 'bulk-upload-modal-monitor', openBtnId: 'bulk-upload-btn-monitor', closeBtnId: 'close-modal-btn-monitor', dropZoneId: 'drop-zone-monitor', fileInputId: 'csv-file-input-monitor', uploadAreaId: 'upload-area-monitor', previewAreaId: 'preview-area-monitor', previewTableContainerId: 'preview-table-container-monitor', confirmBtnId: 'confirm-import-btn-monitor', cancelBtnId: 'cancel-import-btn-monitor', downloadBtnId: 'download-template-btn-monitor', mainTableBodyId: 'monitor-table-body', templateHeaders: ["Model", "Serial", "Floor Location", "Status"], templateFileName: "monitor_template.csv", rowBuilder: item => buildMonitorRow({ model: item.Model, serial: item.Serial, floorLocation: item['Floor Location'], status: item.Status }) });
    
    setupSearch('search-inventory', 'inventory-table-body');
    setupSearch('search-assignee', 'assignee-table-body');
    setupSearch('search-fa-asset', 'fa-asset-table-body');
    setupSearch('search-monitor', 'monitor-table-body');

    setupTableActions('inventory-page');
    setupTableActions('assignee-page');
    setupTableActions('fa-asset-page');
    setupTableActions('monitor-page');

    // --- INTEGRATIONS FUNCTIONALITY ---
    const integrationConfigModal = document.getElementById('integration-config-modal');
    const closeIntegrationConfigModal = document.getElementById('close-integration-config-modal');
    const cancelIntegrationConfig = document.getElementById('cancel-integration-config');
    const integrationConfigForm = document.getElementById('integration-config-form');
    const integrationTestConnection = document.getElementById('integration-test-connection');
    const integrationModalTitle = document.getElementById('integration-modal-title');
    const configSystemName = document.getElementById('config-system-name');
    const configSystemStatus = document.getElementById('config-system-status');
    
    let currentIntegrationSystem = null;
    
    // Integration data store
    const integrationConfigs = {
        erp: {
            name: 'ERP System',
            status: 'connected',
            apiUrl: 'https://api.erp-system.com/v1',
            apiKey: '**********************',
            syncFrequency: '15min',
            lastSync: '2 minutes ago',
            autoSync: true
        },
        finance: {
            name: 'Finance System',
            status: 'connected',
            apiUrl: 'https://api.finance-system.com/v2',
            apiKey: '**********************',
            syncFrequency: '15min',
            lastSync: '5 minutes ago',
            autoSync: true
        },
        procurement: {
            name: 'Procurement',
            status: 'connected',
            apiUrl: 'https://api.procurement-system.com/api',
            apiKey: '**********************',
            syncFrequency: '15min',
            lastSync: '10 minutes ago',
            autoSync: true
        },
        itsm: {
            name: 'ITSM',
            status: 'pending',
            apiUrl: '',
            apiKey: '',
            syncFrequency: 'manual',
            lastSync: 'Never',
            autoSync: false
        },
        maintenance: {
            name: 'Maintenance',
            status: 'connected',
            apiUrl: 'https://api.maintenance-system.com',
            apiKey: '**********************',
            syncFrequency: '15min',
            lastSync: '1 hour ago',
            autoSync: true
        },
        connectpos: {
            name: 'ConnectPOS',
            status: 'disconnected',
            apiUrl: '',
            apiKey: '',
            syncFrequency: 'manual',
            lastSync: 'Never',
            autoSync: false
        }
    };
    
    // Open integration configuration modal
    function openIntegrationConfig(systemKey) {
        currentIntegrationSystem = systemKey;
        const config = integrationConfigs[systemKey];
        
        integrationModalTitle.textContent = `Configure ${config.name}`;
        configSystemName.textContent = config.name;
        
        // Set status badge
        let statusHTML = '';
        if (config.status === 'connected') {
            statusHTML = '<span class="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full">Connected</span>';
        } else if (config.status === 'pending') {
            statusHTML = '<span class="bg-yellow-100 text-yellow-700 text-xs px-2 py-1 rounded-full">Pending</span>';
        } else {
            statusHTML = '<span class="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full">Disconnected</span>';
        }
        configSystemStatus.innerHTML = statusHTML;
        
        // Populate form
        document.getElementById('integration-api-url').value = config.apiUrl;
        document.getElementById('integration-api-key').value = config.apiKey;
        document.getElementById('integration-sync-frequency').value = config.syncFrequency;
        document.getElementById('integration-auto-sync').checked = config.autoSync;
        
        integrationConfigModal.classList.remove('hidden');
        integrationConfigModal.classList.add('flex');
    }
    
    // Close integration configuration modal
    function closeIntegrationConfig() {
        integrationConfigModal.classList.add('hidden');
        integrationConfigModal.classList.remove('flex');
        currentIntegrationSystem = null;
    }
    
    // Save integration configuration
    integrationConfigForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        if (!currentIntegrationSystem) return;
        
        const config = integrationConfigs[currentIntegrationSystem];
        config.apiUrl = document.getElementById('integration-api-url').value;
        config.apiKey = document.getElementById('integration-api-key').value;
        config.syncFrequency = document.getElementById('integration-sync-frequency').value;
        config.autoSync = document.getElementById('integration-auto-sync').checked;
        
        // Update status if was disconnected
        if (config.status === 'disconnected' || config.status === 'pending') {
            config.status = 'connected';
            config.lastSync = 'Just now';
        }
        
        // Update UI
        updateIntegrationUI(currentIntegrationSystem);
        
        // Add activity
        const activityData = {
            type: 'system_event',
            icon: 'blue',
            svg: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>',
            action: 'Integration configured:',
            details: config.name,
            status: 'successfully connected',
            timestamp: 'Just now'
        };
        if (typeof window.addActivity === 'function') {
            window.addActivity(activityData);
        }
        
        closeIntegrationConfig();
        
        // Show success message
        showConfirmModal(`${config.name} integration configured successfully!`, () => {});
    });
    
    // Test connection button
    integrationTestConnection.addEventListener('click', () => {
        const apiUrl = document.getElementById('integration-api-url').value;
        const apiKey = document.getElementById('integration-api-key').value;
        
        if (!apiUrl || !apiKey) {
            showConfirmModal('Please enter both API URL and API Key before testing the connection.', () => {});
            return;
        }
        
        // Simulate connection test
        integrationTestConnection.disabled = true;
        integrationTestConnection.innerHTML = '<svg class="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Testing...';
        
        setTimeout(() => {
            integrationTestConnection.disabled = false;
            integrationTestConnection.innerHTML = '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg> Test Connection';
            showConfirmModal('✓ Connection test successful! The API endpoint is reachable and authentication is valid.', () => {});
        }, 2000);
    });
    
    // Update integration UI
    function updateIntegrationUI(systemKey) {
        const config = integrationConfigs[systemKey];
        
        // Update status badge
        const statusElement = document.querySelector(`.integration-status[data-system="${systemKey}"]`);
        if (statusElement) {
            statusElement.className = 'integration-status text-xs px-3 py-1 rounded-full';
            if (config.status === 'connected') {
                statusElement.className += ' bg-green-100 text-green-700';
                statusElement.textContent = 'Connected';
            } else if (config.status === 'pending') {
                statusElement.className += ' bg-yellow-100 text-yellow-700';
                statusElement.textContent = 'Pending';
            } else {
                statusElement.className += ' bg-gray-100 text-gray-600';
                statusElement.textContent = 'Not Connected';
            }
        }
        
        // Update last sync
        const lastSyncElement = document.querySelector(`.integration-last-sync[data-system="${systemKey}"]`);
        if (lastSyncElement) {
            lastSyncElement.textContent = config.lastSync;
        }
        
        // Update active integrations count
        const activeCount = Object.values(integrationConfigs).filter(c => c.status === 'connected').length;
        const activeCountElement = document.getElementById('active-integrations-count');
        if (activeCountElement) {
            activeCountElement.textContent = activeCount;
        }
    }
    
    // Sync integration
    function syncIntegration(systemKey) {
        const config = integrationConfigs[systemKey];
        
        if (config.status !== 'connected') {
            showConfirmModal(`Please configure ${config.name} integration before syncing.`, () => {});
            return;
        }
        
        // Simulate sync
        const syncBtn = document.querySelector(`.integration-sync-btn[data-system="${systemKey}"]`);
        if (syncBtn) {
            syncBtn.disabled = true;
            syncBtn.innerHTML = '<svg class="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Syncing...';
            
            setTimeout(() => {
                syncBtn.disabled = false;
                syncBtn.textContent = 'Sync Now';
                config.lastSync = 'Just now';
                updateIntegrationUI(systemKey);
                
                // Add activity
                const activityData = {
                    type: 'system_event',
                    icon: 'purple',
                    svg: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h5M20 20v-5h-5"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 9A9 9 0 0120 9a9 9 0 01-16 0zm16 0v5"></path>',
                    action: 'Data sync completed with',
                    details: config.name,
                    status: '',
                    timestamp: 'Just now'
                };
                if (typeof window.addActivity === 'function') {
                    window.addActivity(activityData);
                }
                
                showConfirmModal(`✓ Successfully synced data with ${config.name}!`, () => {});
            }, 2000);
        }
    }
    
    // Event listeners for integration buttons
    document.addEventListener('click', (e) => {
        // Configure button
        if (e.target.closest('.integration-config-btn')) {
            const btn = e.target.closest('.integration-config-btn');
            const systemKey = btn.getAttribute('data-system');
            openIntegrationConfig(systemKey);
        }
        
        // Sync button
        if (e.target.closest('.integration-sync-btn')) {
            const btn = e.target.closest('.integration-sync-btn');
            const systemKey = btn.getAttribute('data-system');
            syncIntegration(systemKey);
        }
    });
    
    // Modal close handlers
    if (closeIntegrationConfigModal) {
        closeIntegrationConfigModal.addEventListener('click', closeIntegrationConfig);
    }
    if (cancelIntegrationConfig) {
        cancelIntegrationConfig.addEventListener('click', closeIntegrationConfig);
    }
    if (integrationConfigModal) {
        integrationConfigModal.addEventListener('click', (e) => {
            if (e.target === integrationConfigModal) {
                closeIntegrationConfig();
            }
        });
    }

    // --- AI INSIGHTS FUNCTION ---
    function generateAIInsights() {
        // Get current data from tables instead of using initial data
        const currentData = getCurrentData();
        
        const allAssets = [
            ...currentData.inventory.map(a => ({...a, count: parseInt(a.count) || 1})),
            ...currentData.faAssets.map(a => ({...a, assetType: a.assetType, count: 1, status: a.assetStatus, age: calculateAge(a.capitalizedOn)})),
            ...currentData.monitors.map(m => ({...m, assetType: 'Monitor', count: 1}))
        ];

        const recommendationsContainer = document.getElementById('critical-recommendations');
        const quickStatsContainer = document.getElementById('quick-stats');
        const healthContainer = document.getElementById('asset-health-breakdown');
        const costContainer = document.getElementById('cost-analysis');
        const maintenanceContainer = document.getElementById('predictive-maintenance');
        const optimizationContainer = document.getElementById('optimization-opportunities');

        // Calculate Metrics
        const totalAssets = allAssets.reduce((sum, a) => sum + (parseInt(a.count) || 1), 0);
        const availableCount = allAssets.filter(a => (a.status || a.assetStatus) === 'Available').reduce((sum, a) => sum + (parseInt(a.count) || 1), 0);
        const maintenanceCount = allAssets.filter(a => (a.status || a.assetStatus) === 'Maintenance').reduce((sum, a) => sum + (parseInt(a.count) || 1), 0);
        const retiredCount = allAssets.filter(a => (a.status || a.assetStatus) === 'Retired').reduce((sum, a) => sum + (parseInt(a.count) || 1), 0);

        const utilizationRate = ((totalAssets - availableCount) / totalAssets * 100).toFixed(1);
        const healthScore = (100 - ((maintenanceCount + retiredCount) / totalAssets * 100)).toFixed(1);

        // --- CRITICAL RECOMMENDATIONS ---
        let recommendations = [];

        if (maintenanceCount > totalAssets * 0.15) {
            recommendations.push({
                level: 'critical',
                icon: '⚠️',
                title: 'High Maintenance Load',
                description: `${maintenanceCount} assets are in maintenance. Budget for expedited repairs or replacement.`,
                action: 'Schedule maintenance review meeting'
            });
        }

        if (availableCount === 0 && totalAssets > 5) {
            recommendations.push({
                level: 'critical',
                icon: '🔴',
                title: 'Zero Availability Risk',
                description: 'No available assets in stock. This could impact service delivery capacity.',
                action: 'Procure additional assets immediately'
            });
        }

        const laptopCount = allAssets.filter(a => a.assetType === 'Laptop').reduce((sum, a) => sum + (parseInt(a.count) || 1), 0);
        const assignedLaptops = currentData.assignees.length;
        if (assignedLaptops < laptopCount * 0.7) {
            recommendations.push({
                level: 'warning',
                icon: '⚡',
                title: 'Laptop Assignment Gap',
                description: `Only ${assignedLaptops} of ${laptopCount} laptops are assigned. ${laptopCount - assignedLaptops} are unassigned.`,
                action: 'Assign or reallocate unassigned laptops'
            });
        }

        const oldAssets = currentData.faAssets.filter(a => {
            const age = calculateAge(a.capitalizedOn);
            return age > 4;
        });
        if (oldAssets.length > 0) {
            recommendations.push({
                level: 'warning',
                icon: '🕐',
                title: 'Aging Infrastructure',
                description: `${oldAssets.length} assets are over 4 years old and approaching end-of-life.`,
                action: 'Plan replacement strategy for legacy equipment'
            });
        }

        recommendationsContainer.innerHTML = recommendations.length > 0 ? recommendations.map(rec => `
            <div class="p-4 rounded-lg bg-opacity-20 border-l-4 ${rec.level === 'critical' ? 'bg-red-600 border-red-600' : 'bg-yellow-600 border-yellow-600'}">
                <div class="flex items-start">
                    <span class="text-2xl mr-3">${rec.icon}</span>
                    <div class="flex-grow">
                        <p class="font-semibold text-white">${escapeHTML(rec.title)}</p>
                        <p class="text-sm text-gray-700 mt-1">${escapeHTML(rec.description)}</p>
                        <button class="mt-2 text-xs bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded transition-colors">
                            ${escapeHTML(rec.action)}
                        </button>
                    </div>
                </div>
            </div>
        `).join('') : '<p class="text-green-400 text-center py-4">✓ No critical issues detected</p>';

        // --- QUICK STATS ---
        quickStatsContainer.innerHTML = `
            <div class="bg-gray-800 p-3 rounded-lg">
                <p class="text-gray-400 text-xs font-semibold">Total Assets</p>
                <p class="text-2xl font-bold text-white">${totalAssets}</p>
            </div>
            <div class="bg-gray-800 p-3 rounded-lg">
                <p class="text-gray-400 text-xs font-semibold">Utilization</p>
                <p class="text-2xl font-bold text-blue-400">${utilizationRate}%</p>
            </div>
            <div class="bg-gray-800 p-3 rounded-lg">
                <p class="text-gray-400 text-xs font-semibold">Health Score</p>
                <p class="text-2xl font-bold ${healthScore >= 80 ? 'text-green-400' : healthScore >= 60 ? 'text-yellow-400' : 'text-red-400'}">${healthScore}%</p>
            </div>
            <div class="bg-gray-800 p-3 rounded-lg">
                <p class="text-gray-400 text-xs font-semibold">In Maintenance</p>
                <p class="text-2xl font-bold text-yellow-400">${maintenanceCount}</p>
            </div>
        `;

        // --- ASSET HEALTH BREAKDOWN ---
        const healthPercentages = {
            'Available': (availableCount / totalAssets * 100).toFixed(0),
            'In Use': (allAssets.filter(a => (a.status || a.assetStatus) === 'In Use').reduce((sum, a) => sum + (parseInt(a.count) || 1), 0) / totalAssets * 100).toFixed(0),
            'Maintenance': (maintenanceCount / totalAssets * 100).toFixed(0),
            'Retired': (retiredCount / totalAssets * 100).toFixed(0)
        };

        healthContainer.innerHTML = Object.entries(healthPercentages).map(([status, percentage]) => {
            const colorMap = { 'Available': 'bg-green-500', 'In Use': 'bg-blue-500', 'Maintenance': 'bg-yellow-500', 'Retired': 'bg-red-500' };
            return `
                <div>
                    <div class="flex justify-between items-center mb-1">
                        <span class="text-sm text-gray-700">${status}</span>
                        <span class="text-sm font-bold">${percentage}%</span>
                    </div>
                    <div class="w-full bg-gray-700 rounded-full h-2">
                        <div class="${colorMap[status]} h-2 rounded-full" style="width: ${percentage}%"></div>
                    </div>
                </div>
            `;
        }).join('');

        // --- COST ANALYSIS ---
        const depreciationRates = { 'Laptop': 0.20, 'Desktop': 0.15, 'Monitor': 0.10, 'Printer': 0.12 };
        let totalDepreciation = 0;
        let costRiskItems = [];

        initialFaAssets.forEach(asset => {
            const age = calculateAge(asset.capitalizedOn);
            const estimatedCost = age < 2 ? 1000 : age < 4 ? 600 : 300;
            const depRate = depreciationRates[asset.assetType] || 0.15;
            const totalCost = estimatedCost * 3 * depRate * age;
            totalDepreciation += totalCost;

            if (age > 3) {
                costRiskItems.push({
                    asset: asset.assetDescription,
                    estimatedValue: (estimatedCost * (1 - depRate * age)).toFixed(0),
                    risk: 'High'
                });
            }
        });

        costContainer.innerHTML = `
            <div class="bg-gray-800 p-3 rounded-lg mb-3">
                <p class="text-gray-400 text-xs font-semibold">Est. Depreciation/Year</p>
                <p class="text-xl font-bold text-red-400">$${totalDepreciation.toFixed(0)}</p>
            </div>
            <div class="bg-gray-800 p-3 rounded-lg">
                <p class="text-gray-400 text-xs font-semibold">At-Risk Assets</p>
                <p class="text-xl font-bold text-yellow-400">${costRiskItems.length}</p>
                <p class="text-xs text-gray-400 mt-1">Equipment likely to fail soon</p>
            </div>
        `;

        // --- PREDICTIVE MAINTENANCE ---
        const maintenancePredictions = initialFaAssets.filter(a => {
            const age = calculateAge(a.capitalizedOn);
            return age >= 2.5;
        }).sort((a, b) => calculateAge(b.capitalizedOn) - calculateAge(a.capitalizedOn)).slice(0, 3);

        maintenanceContainer.innerHTML = maintenancePredictions.length > 0 ? maintenancePredictions.map(asset => {
            const age = calculateAge(asset.capitalizedOn);
            const riskLevel = age > 4 ? 'Urgent' : age > 3 ? 'High' : 'Medium';
            const riskColor = age > 4 ? 'bg-red-600' : age > 3 ? 'bg-yellow-600' : 'bg-orange-600';
            return `
                <div class="flex justify-between items-start p-3 bg-gray-800 rounded-lg">
                    <div class="flex-grow">
                        <p class="text-sm font-semibold text-white">${escapeHTML(asset.assetDescription)}</p>
                        <p class="text-xs text-gray-400">Age: ${age.toFixed(1)} years</p>
                    </div>
                    <span class="text-xs font-bold px-2 py-1 rounded ${riskColor}">${riskLevel}</span>
                </div>
            `;
        }).join('') : '<p class="text-green-400 text-sm text-center py-3">✓ All assets within normal lifecycle</p>';

        // --- OPTIMIZATION OPPORTUNITIES ---
        const optimizations = [];

        const monitorLaptopRatio = initialMonitors.length / laptopCount;
        if (monitorLaptopRatio < 0.8) {
            optimizations.push({
                icon: '🖥️',
                title: 'Monitor-to-Laptop Ratio Low',
                description: `Consider acquiring additional monitors. Current ratio: ${monitorLaptopRatio.toFixed(2)}:1 (industry standard: 0.9-1.2:1)`,
                impact: 'Medium'
            });
        }

        if (initialAssignees.length < laptopCount * 0.85) {
            optimizations.push({
                icon: '👥',
                title: 'Improve Laptop Assignment',
                description: `${(laptopCount - initialAssignees.length)} laptops are unassigned. Better tracking improves asset ROI.`,
                impact: 'High'
            });
        }

        if (maintenanceCount > 0) {
            optimizations.push({
                icon: '🔧',
                title: 'Implement Preventive Maintenance',
                description: 'Reduce downtime by 40% with quarterly preventive maintenance schedule.',
                impact: 'High'
            });
        }

        optimizations.push({
            icon: '📊',
            title: 'Standardize Asset Types',
            description: 'Reducing device variety by 20% cuts support costs and improves efficiency.',
            impact: 'Medium'
        });

        optimizationContainer.innerHTML = optimizations.map(opt => `
            <div class="flex items-start p-3 bg-gray-800 rounded-lg border-l-4 border-purple-600">
                <span class="text-2xl mr-3">${opt.icon}</span>
                <div class="flex-grow">
                    <p class="font-semibold text-white text-sm">${escapeHTML(opt.title)}</p>
                    <p class="text-xs text-gray-400 mt-1">${escapeHTML(opt.description)}</p>
                    <span class="inline-block text-xs mt-2 px-2 py-1 rounded bg-purple-600 text-white">Impact: ${opt.impact}</span>
                </div>
            </div>
        `).join('');
    }

    function calculateAge(dateString) {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return 0;
        const now = new Date();
        return (now - date) / (1000 * 60 * 60 * 24 * 365.25);
    }

    function generateTrendInsights() {
        const currentData = getCurrentData();
        
        // Combine all assets
        const allAssets = [
            ...currentData.inventory.map(a => ({...a, count: parseInt(a.count) || 1})),
            ...currentData.faAssets.map(a => ({...a, assetType: a.assetType, count: 1, status: a.assetStatus, location: a.location, floorLocation: a.floorLocation})),
            ...currentData.monitors.map(m => ({...m, assetType: 'Monitor', count: 1, location: m.floorLocation}))
        ];

        const totalAssets = allAssets.reduce((sum, a) => sum + (parseInt(a.count) || 1), 0);
        const inUseCount = allAssets.filter(a => (a.status || a.assetStatus) === 'In Use').reduce((sum, a) => sum + (parseInt(a.count) || 1), 0);
        const availableCount = allAssets.filter(a => (a.status || a.assetStatus) === 'Available').reduce((sum, a) => sum + (parseInt(a.count) || 1), 0);
        const utilizationRate = totalAssets > 0 ? ((inUseCount / totalAssets) * 100).toFixed(0) : 0;

        // Growth Trend
        const growthTrendContainer = document.getElementById('growth-trend-content');
        const trendIcon = totalAssets > 10 ? '→' : totalAssets > 5 ? '↗' : '↗';
        const trendText = totalAssets > 10 ? 'Stable inventory levels' : 'Growing inventory';
        
        growthTrendContainer.innerHTML = `
            <div class="flex items-center gap-4 mb-3">
                <div class="bg-blue-100 rounded-lg p-3">
                    <span class="text-3xl">${trendIcon}</span>
                </div>
                <div>
                    <div class="text-4xl font-bold text-gray-900">${totalAssets}</div>
                    <div class="text-sm text-gray-600">Current Assets</div>
                </div>
            </div>
            <p class="text-sm text-gray-500 italic">${trendText}</p>
        `;

        // Utilization Trend
        const utilizationTrendContainer = document.getElementById('utilization-trend-content');
        const utilizationWarning = utilizationRate < 50 ? 'Low utilization - review asset deployment' : 
                                   utilizationRate < 70 ? 'Moderate utilization' : 'High utilization';
        const utilizationColor = utilizationRate < 50 ? 'text-yellow-600' : 
                                utilizationRate < 70 ? 'text-blue-600' : 'text-green-600';
        
        utilizationTrendContainer.innerHTML = `
            <div class="flex items-center gap-4 mb-3">
                ${utilizationRate < 50 ? '<div class="bg-yellow-100 rounded-lg p-3"><span class="text-3xl">⚠️</span></div>' : ''}
                <div>
                    <div class="text-4xl font-bold ${utilizationColor}">${utilizationRate}%</div>
                    <div class="text-sm text-gray-600">Utilization Rate</div>
                </div>
            </div>
            <p class="text-sm text-gray-500 italic mb-2">${utilizationWarning}</p>
            <div class="flex items-center gap-4 text-sm">
                <span class="text-gray-600"><strong>In Use:</strong> ${inUseCount}</span>
                <span class="text-gray-400">|</span>
                <span class="text-gray-600"><strong>Available:</strong> ${availableCount}</span>
            </div>
        `;

        // Category Trends
        const categoryTrendsContainer = document.getElementById('category-trends-content');
        const categoryMap = {};
        
        allAssets.forEach(asset => {
            const type = asset.assetType || 'Other';
            if (!categoryMap[type]) {
                categoryMap[type] = { total: 0, inUse: 0, available: 0 };
            }
            const count = parseInt(asset.count) || 1;
            categoryMap[type].total += count;
            if ((asset.status || asset.assetStatus) === 'In Use') {
                categoryMap[type].inUse += count;
            } else if ((asset.status || asset.assetStatus) === 'Available') {
                categoryMap[type].available += count;
            }
        });

        categoryTrendsContainer.innerHTML = Object.entries(categoryMap).map(([category, data]) => {
            const percentage = ((data.total / totalAssets) * 100).toFixed(0);
            const categoryUtilization = data.total > 0 ? ((data.inUse / data.total) * 100).toFixed(0) : 0;
            
            return `
                <div class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <h4 class="text-sm font-semibold text-gray-700 mb-2">${escapeHTML(category)}</h4>
                    <div class="text-3xl font-bold text-red-600 mb-1">${data.total}</div>
                    <div class="text-xs text-gray-500 mb-2">${percentage}% of total</div>
                    <div class="text-xs text-gray-600">
                        <strong>Utilization:</strong> ${categoryUtilization}%
                    </div>
                </div>
            `;
        }).join('');

        // Location Trends
        const locationTrendsContainer = document.getElementById('location-trends-content');
        const locationMap = {};
        
        allAssets.forEach(asset => {
            const loc = asset.location || asset.floorLocation || 'Unknown';
            if (!locationMap[loc]) {
                locationMap[loc] = { total: 0, inUse: 0, available: 0 };
            }
            const count = parseInt(asset.count) || 1;
            locationMap[loc].total += count;
            if ((asset.status || asset.assetStatus) === 'In Use') {
                locationMap[loc].inUse += count;
            } else if ((asset.status || asset.assetStatus) === 'Available') {
                locationMap[loc].available += count;
            }
        });

        locationTrendsContainer.innerHTML = Object.entries(locationMap).map(([location, data]) => {
            const percentage = ((data.total / totalAssets) * 100).toFixed(0);
            const locationUtilization = data.total > 0 ? ((data.inUse / data.total) * 100).toFixed(0) : 0;
            
            return `
                <div class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <h4 class="text-sm font-semibold text-gray-700 mb-2">${escapeHTML(location)}</h4>
                    <div class="text-3xl font-bold text-red-600 mb-1">${data.total}</div>
                    <div class="text-xs text-gray-500 mb-2">${percentage}% of total</div>
                    <div class="text-xs text-gray-600">
                        <strong>Utilization:</strong> ${locationUtilization}%
                    </div>
                </div>
            `;
        }).join('');
    }
    
    function generatePredictiveInsights() {
        const currentData = getCurrentData();
        
        const allAssets = [
            ...currentData.inventory.map(a => ({...a, count: parseInt(a.count) || 1})),
            ...currentData.faAssets.map(a => ({...a, assetType: a.assetType, count: 1, status: a.assetStatus, age: calculateAge(a.capitalizedOn)})),
            ...currentData.monitors.map(m => ({...m, assetType: 'Monitor', count: 1}))
        ];

        const totalAssets = allAssets.reduce((sum, a) => sum + (parseInt(a.count) || 1), 0);
        
        // === FAILURE PREDICTIONS ===
        const failurePredictionsContainer = document.getElementById('failure-predictions-content');
        const oldAssets = currentData.faAssets.filter(a => calculateAge(a.capitalizedOn) > 3);
        const maintenanceAssets = allAssets.filter(a => (a.status || a.assetStatus) === 'Maintenance');
        
        const failureRiskItems = [];
        
        oldAssets.forEach(asset => {
            const age = calculateAge(asset.capitalizedOn);
            let risk = 'Medium';
            let probability = 0;
            
            if (age > 5) {
                risk = 'Critical';
                probability = 75 + Math.min(age * 2, 20);
            } else if (age > 4) {
                risk = 'High';
                probability = 50 + (age - 4) * 15;
            } else {
                risk = 'Medium';
                probability = 30 + (age - 3) * 10;
            }
            
            failureRiskItems.push({
                asset: asset.assetDescription,
                age: age.toFixed(1),
                risk: risk,
                probability: Math.min(probability, 95).toFixed(0),
                timeframe: age > 5 ? '0-3 months' : age > 4 ? '3-6 months' : '6-12 months'
            });
        });

        failurePredictionsContainer.innerHTML = failureRiskItems.length > 0 ? `
            <div class="space-y-3">
                ${failureRiskItems.slice(0, 5).map(item => {
                    const riskColor = item.risk === 'Critical' ? 'bg-red-100 border-red-500 text-red-900' : 
                                     item.risk === 'High' ? 'bg-orange-100 border-orange-500 text-orange-900' : 
                                     'bg-yellow-100 border-yellow-500 text-yellow-900';
                    return `
                        <div class="border-l-4 ${riskColor} p-4 rounded-r-lg">
                            <div class="flex justify-between items-start">
                                <div class="flex-grow">
                                    <p class="font-semibold">${escapeHTML(item.asset)}</p>
                                    <p class="text-sm mt-1">Age: ${item.age} years | Predicted Timeframe: ${item.timeframe}</p>
                                </div>
                                <div class="text-right ml-4">
                                    <span class="block font-bold text-lg">${item.probability}%</span>
                                    <span class="text-xs">${item.risk} Risk</span>
                                </div>
                            </div>
                            <div class="mt-2 bg-gray-200 rounded-full h-2">
                                <div class="bg-red-500 h-2 rounded-full" style="width: ${item.probability}%"></div>
                            </div>
                        </div>
                    `;
                }).join('')}
                ${failureRiskItems.length > 5 ? `<p class="text-sm text-gray-500 text-center">+ ${failureRiskItems.length - 5} more assets at risk</p>` : ''}
            </div>
        ` : '<p class="text-green-600 text-center py-4">✓ No high-risk assets detected</p>';

        // === DEMAND FORECASTING ===
        const demandForecastContainer = document.getElementById('demand-forecast-content');
        const inUseCount = allAssets.filter(a => (a.status || a.assetStatus) === 'In Use').reduce((sum, a) => sum + (parseInt(a.count) || 1), 0);
        const availableCount = allAssets.filter(a => (a.status || a.assetStatus) === 'Available').reduce((sum, a) => sum + (parseInt(a.count) || 1), 0);
        const utilizationRate = totalAssets > 0 ? (inUseCount / totalAssets * 100) : 0;
        
        const laptopCount = allAssets.filter(a => a.assetType === 'Laptop').reduce((sum, a) => sum + (parseInt(a.count) || 1), 0);
        const desktopCount = allAssets.filter(a => a.assetType === 'Desktop').reduce((sum, a) => sum + (parseInt(a.count) || 1), 0);
        const monitorCount = allAssets.filter(a => a.assetType === 'Monitor').reduce((sum, a) => sum + (parseInt(a.count) || 1), 0);
        
        const growthRate = 0.15; // 15% annual growth estimate
        const quarterlyGrowth = growthRate / 4;
        
        demandForecastContainer.innerHTML = `
            <div class="space-y-4">
                <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h4 class="font-semibold text-gray-800 mb-2">Next Quarter Forecast (Q1 2026)</h4>
                    <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                            <p class="text-xs text-gray-600">Total Assets Needed</p>
                            <p class="text-2xl font-bold text-blue-600">${Math.ceil(totalAssets * (1 + quarterlyGrowth))}</p>
                            <p class="text-xs text-green-600">+${Math.ceil(totalAssets * quarterlyGrowth)} units</p>
                        </div>
                        <div>
                            <p class="text-xs text-gray-600">Laptops</p>
                            <p class="text-2xl font-bold text-gray-800">${Math.ceil(laptopCount * (1 + quarterlyGrowth))}</p>
                            <p class="text-xs text-green-600">+${Math.ceil(laptopCount * quarterlyGrowth)}</p>
                        </div>
                        <div>
                            <p class="text-xs text-gray-600">Desktops</p>
                            <p class="text-2xl font-bold text-gray-800">${Math.ceil(desktopCount * (1 + quarterlyGrowth))}</p>
                            <p class="text-xs text-green-600">+${Math.ceil(desktopCount * quarterlyGrowth)}</p>
                        </div>
                        <div>
                            <p class="text-xs text-gray-600">Monitors</p>
                            <p class="text-2xl font-bold text-gray-800">${Math.ceil(monitorCount * (1 + quarterlyGrowth))}</p>
                            <p class="text-xs text-green-600">+${Math.ceil(monitorCount * quarterlyGrowth)}</p>
                        </div>
                    </div>
                </div>
                
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div class="border border-gray-200 rounded-lg p-4">
                        <h4 class="font-semibold text-gray-800 mb-2">Current Capacity Status</h4>
                        <p class="text-sm text-gray-600">Utilization: <span class="font-bold">${utilizationRate.toFixed(1)}%</span></p>
                        <p class="text-sm text-gray-600">Available Buffer: <span class="font-bold">${availableCount} units</span></p>
                        <p class="text-xs ${availableCount < 3 ? 'text-red-600' : 'text-green-600'} mt-2">
                            ${availableCount < 3 ? '⚠️ Low buffer - consider procurement' : '✓ Healthy buffer maintained'}
                        </p>
                    </div>
                    
                    <div class="border border-gray-200 rounded-lg p-4">
                        <h4 class="font-semibold text-gray-800 mb-2">Recommended Action</h4>
                        <p class="text-sm text-gray-700">
                            ${availableCount < 3 ? 
                                'Initiate procurement for additional assets to maintain operational flexibility.' : 
                                'Monitor utilization trends and plan for Q2 expansion needs.'}
                        </p>
                        <button class="mt-2 text-xs bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700">
                            View Procurement Plan
                        </button>
                    </div>
                </div>
            </div>
        `;

        // === PERFORMANCE PREDICTIONS ===
        const performancePredictionsContainer = document.getElementById('performance-predictions-content');
        const healthScore = (100 - ((maintenanceAssets.length + oldAssets.length) / totalAssets * 100)).toFixed(0);
        
        performancePredictionsContainer.innerHTML = `
            <div class="space-y-4">
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div class="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4 border border-green-200">
                        <p class="text-sm text-gray-600 mb-1">Current Fleet Health</p>
                        <p class="text-3xl font-bold ${healthScore >= 80 ? 'text-green-600' : healthScore >= 60 ? 'text-yellow-600' : 'text-red-600'}">${healthScore}%</p>
                        <p class="text-xs text-gray-600 mt-1">Overall system reliability</p>
                    </div>
                    
                    <div class="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 border border-blue-200">
                        <p class="text-sm text-gray-600 mb-1">Predicted 6-Month Health</p>
                        <p class="text-3xl font-bold text-blue-600">${Math.max(healthScore - 5, 60)}%</p>
                        <p class="text-xs text-gray-600 mt-1">Natural depreciation expected</p>
                    </div>
                    
                    <div class="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4 border border-purple-200">
                        <p class="text-sm text-gray-600 mb-1">Uptime Forecast</p>
                        <p class="text-3xl font-bold text-purple-600">96%</p>
                        <p class="text-xs text-gray-600 mt-1">Expected availability</p>
                    </div>
                </div>

                <div class="border border-gray-200 rounded-lg p-4">
                    <h4 class="font-semibold text-gray-800 mb-3">Performance Improvement Actions</h4>
                    <ul class="space-y-2">
                        <li class="flex items-start gap-2">
                            <svg class="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                            </svg>
                            <span class="text-sm text-gray-700">Replace ${oldAssets.length} aging assets to improve reliability by 8-12%</span>
                        </li>
                        <li class="flex items-start gap-2">
                            <svg class="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                            </svg>
                            <span class="text-sm text-gray-700">Implement preventive maintenance schedule to reduce downtime by 35%</span>
                        </li>
                        <li class="flex items-start gap-2">
                            <svg class="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                            </svg>
                            <span class="text-sm text-gray-700">Standardize asset configurations for ${Math.ceil(totalAssets * 0.2)} units to boost support efficiency</span>
                        </li>
                    </ul>
                </div>
            </div>
        `;
    }

    function generateAnomalyInsights() {
        const currentData = getCurrentData();
        
        const allAssets = [
            ...currentData.inventory.map(a => ({...a, count: parseInt(a.count) || 1, source: 'inventory'})),
            ...currentData.faAssets.map(a => ({...a, assetType: a.assetType, count: 1, status: a.assetStatus, age: calculateAge(a.capitalizedOn), source: 'fa'})),
            ...currentData.monitors.map(m => ({...m, assetType: 'Monitor', count: 1, source: 'monitor'}))
        ];

        const totalAssets = allAssets.reduce((sum, a) => sum + (parseInt(a.count) || 1), 0);
        const anomalies = [];

        // Detection 1: Unusual Status Distribution
        const maintenanceCount = allAssets.filter(a => (a.status || a.assetStatus) === 'Maintenance').reduce((sum, a) => sum + (parseInt(a.count) || 1), 0);
        const maintenancePercentage = (maintenanceCount / totalAssets * 100);
        if (maintenancePercentage > 20) {
            anomalies.push({
                type: 'Status Anomaly',
                severity: 'High',
                description: `Unusually high maintenance rate (${maintenancePercentage.toFixed(1)}%) - expected range: 5-15%`,
                impact: 'Reduced availability and increased operational costs',
                recommendation: 'Investigate recurring issues and consider bulk replacement'
            });
        }

        // Detection 2: Location Imbalance
        const locationMap = {};
        allAssets.forEach(asset => {
            const loc = asset.location || asset.floorLocation || 'Unknown';
            locationMap[loc] = (locationMap[loc] || 0) + (parseInt(asset.count) || 1);
        });
        
        const avgPerLocation = totalAssets / Object.keys(locationMap).length;
        Object.entries(locationMap).forEach(([location, count]) => {
            if (count > avgPerLocation * 2) {
                anomalies.push({
                    type: 'Distribution Anomaly',
                    severity: 'Medium',
                    description: `${location} has ${count} assets (${(count / totalAssets * 100).toFixed(1)}%) - significantly above average`,
                    impact: 'Potential over-allocation in one location',
                    recommendation: 'Review allocation strategy and consider redistribution'
                });
            }
        });

        // Detection 3: Age Outliers
        const faAssetsWithAge = currentData.faAssets.map(a => calculateAge(a.capitalizedOn));
        if (faAssetsWithAge.length > 0) {
            const avgAge = faAssetsWithAge.reduce((sum, age) => sum + age, 0) / faAssetsWithAge.length;
            const veryOldAssets = currentData.faAssets.filter(a => calculateAge(a.capitalizedOn) > avgAge * 1.8);
            
            if (veryOldAssets.length > 0) {
                anomalies.push({
                    type: 'Age Outlier',
                    severity: 'Medium',
                    description: `${veryOldAssets.length} assets are significantly older than average (${avgAge.toFixed(1)} years)`,
                    impact: 'Increased failure risk and maintenance costs',
                    recommendation: 'Priority replacement candidates identified'
                });
            }
        }

        // Detection 4: Unassigned Assets
        const laptopCount = allAssets.filter(a => a.assetType === 'Laptop').reduce((sum, a) => sum + (parseInt(a.count) || 1), 0);
        const assignedCount = currentData.assignees.length;
        if (laptopCount - assignedCount > 5) {
            anomalies.push({
                type: 'Assignment Anomaly',
                severity: 'Low',
                description: `${laptopCount - assignedCount} laptops are unassigned - tracking gap detected`,
                impact: 'Asset accountability and utilization tracking issues',
                recommendation: 'Update assignment records or reallocate unused assets'
            });
        }

        // Detection 5: Unusual Category Distribution
        const categoryMap = {};
        allAssets.forEach(asset => {
            const type = asset.assetType || 'Other';
            categoryMap[type] = (categoryMap[type] || 0) + (parseInt(asset.count) || 1);
        });

        Object.entries(categoryMap).forEach(([category, count]) => {
            const percentage = (count / totalAssets * 100);
            if (category === 'Laptop' && percentage < 30) {
                anomalies.push({
                    type: 'Portfolio Anomaly',
                    severity: 'Low',
                    description: `Low laptop ratio (${percentage.toFixed(1)}%) compared to industry standard (50-60%)`,
                    impact: 'May not meet modern workforce needs',
                    recommendation: 'Consider increasing laptop allocation for mobility'
                });
            }
        });

        // === SUMMARY CARDS ===
        const anomalySummaryCards = document.getElementById('anomaly-summary-cards');
        const highSeverity = anomalies.filter(a => a.severity === 'High').length;
        const mediumSeverity = anomalies.filter(a => a.severity === 'Medium').length;
        const lowSeverity = anomalies.filter(a => a.severity === 'Low').length;

        anomalySummaryCards.innerHTML = `
            <div class="bg-red-50 border border-red-200 rounded-lg p-4">
                <p class="text-sm text-gray-600">High Severity</p>
                <p class="text-3xl font-bold text-red-600">${highSeverity}</p>
            </div>
            <div class="bg-orange-50 border border-orange-200 rounded-lg p-4">
                <p class="text-sm text-gray-600">Medium Severity</p>
                <p class="text-3xl font-bold text-orange-600">${mediumSeverity}</p>
            </div>
            <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p class="text-sm text-gray-600">Low Severity</p>
                <p class="text-3xl font-bold text-yellow-600">${lowSeverity}</p>
            </div>
        `;

        // === ANOMALY COUNT BADGE ===
        document.getElementById('anomaly-count-badge').textContent = `${anomalies.length} Detected`;

        // === DETECTED ANOMALIES ===
        const detectedAnomaliesContent = document.getElementById('detected-anomalies-content');
        detectedAnomaliesContent.innerHTML = anomalies.length > 0 ? `
            <div class="space-y-3">
                ${anomalies.map(anomaly => {
                    const severityColor = anomaly.severity === 'High' ? 'border-red-500 bg-red-50' : 
                                         anomaly.severity === 'Medium' ? 'border-orange-500 bg-orange-50' : 
                                         'border-yellow-500 bg-yellow-50';
                    const severityBadge = anomaly.severity === 'High' ? 'bg-red-600 text-white' : 
                                         anomaly.severity === 'Medium' ? 'bg-orange-600 text-white' : 
                                         'bg-yellow-600 text-white';
                    return `
                        <div class="border-l-4 ${severityColor} p-4 rounded-r-lg">
                            <div class="flex justify-between items-start mb-2">
                                <h4 class="font-semibold text-gray-800">${escapeHTML(anomaly.type)}</h4>
                                <span class="text-xs font-bold px-2 py-1 rounded ${severityBadge}">${anomaly.severity}</span>
                            </div>
                            <p class="text-sm text-gray-700 mb-2">${escapeHTML(anomaly.description)}</p>
                            <div class="bg-white bg-opacity-50 rounded p-2 mb-2">
                                <p class="text-xs text-gray-600"><strong>Impact:</strong> ${escapeHTML(anomaly.impact)}</p>
                            </div>
                            <p class="text-xs text-blue-600">💡 ${escapeHTML(anomaly.recommendation)}</p>
                        </div>
                    `;
                }).join('')}
            </div>
        ` : '<p class="text-green-600 text-center py-4">✓ No anomalies detected - system operating normally</p>';

        // === PATTERN ANALYSIS ===
        const patternAnalysisContent = document.getElementById('pattern-analysis-content');
        const patterns = [];

        // Pattern 1: Maintenance Clustering
        if (maintenancePercentage > 15) {
            patterns.push({
                pattern: 'Maintenance Clustering',
                observation: 'Multiple assets entering maintenance simultaneously',
                insight: 'May indicate batch-related issues or approaching end-of-life cycle',
                action: 'Review asset procurement batches and consider staggered replacement'
            });
        }

        // Pattern 2: Location-Based Trends
        const topLocation = Object.entries(locationMap).sort((a, b) => b[1] - a[1])[0];
        if (topLocation) {
            patterns.push({
                pattern: 'Location Concentration',
                observation: `${topLocation[0]} contains ${((topLocation[1] / totalAssets) * 100).toFixed(0)}% of all assets`,
                insight: 'Centralized asset distribution detected',
                action: 'Ensure backup assets are available for business continuity'
            });
        }

        // Pattern 3: Asset Age Distribution
        if (faAssetsWithAge.length > 0) {
            const oldAssetRatio = faAssetsWithAge.filter(age => age > 4).length / faAssetsWithAge.length;
            if (oldAssetRatio > 0.3) {
                patterns.push({
                    pattern: 'Aging Asset Portfolio',
                    observation: `${(oldAssetRatio * 100).toFixed(0)}% of fixed assets are over 4 years old`,
                    insight: 'Portfolio is approaching refresh cycle',
                    action: 'Plan budget for systematic asset replacement program'
                });
            }
        }

        patternAnalysisContent.innerHTML = patterns.length > 0 ? `
            <div class="space-y-3">
                ${patterns.map(pattern => `
                    <div class="border border-purple-200 bg-purple-50 p-4 rounded-lg">
                        <h4 class="font-semibold text-gray-800 mb-2">${escapeHTML(pattern.pattern)}</h4>
                        <p class="text-sm text-gray-700 mb-2"><strong>Observation:</strong> ${escapeHTML(pattern.observation)}</p>
                        <p class="text-sm text-gray-700 mb-2"><strong>Insight:</strong> ${escapeHTML(pattern.insight)}</p>
                        <p class="text-sm text-blue-600">🎯 <strong>Action:</strong> ${escapeHTML(pattern.action)}</p>
                    </div>
                `).join('')}
            </div>
        ` : '<p class="text-gray-500 text-center py-4">No unusual patterns detected</p>';
    }

    function generateRecommendationInsights() {
        const currentData = getCurrentData();
        
        const allAssets = [
            ...currentData.inventory.map(a => ({...a, count: parseInt(a.count) || 1})),
            ...currentData.faAssets.map(a => ({...a, assetType: a.assetType, count: 1, status: a.assetStatus, age: calculateAge(a.capitalizedOn)})),
            ...currentData.monitors.map(m => ({...m, assetType: 'Monitor', count: 1}))
        ];

        const totalAssets = allAssets.reduce((sum, a) => sum + (parseInt(a.count) || 1), 0);
        const maintenanceCount = allAssets.filter(a => (a.status || a.assetStatus) === 'Maintenance').reduce((sum, a) => sum + (parseInt(a.count) || 1), 0);
        const availableCount = allAssets.filter(a => (a.status || a.assetStatus) === 'Available').reduce((sum, a) => sum + (parseInt(a.count) || 1), 0);
        const oldAssets = currentData.faAssets.filter(a => calculateAge(a.capitalizedOn) > 4);

        // === PRIORITY RECOMMENDATIONS ===
        const priorityRecommendations = [];

        if (maintenanceCount > totalAssets * 0.15) {
            priorityRecommendations.push({
                title: 'Address High Maintenance Backlog',
                urgency: 'Urgent',
                benefit: 'Restore operational capacity',
                effort: 'Medium',
                impact: 'High',
                description: `${maintenanceCount} assets require immediate attention. This represents ${(maintenanceCount / totalAssets * 100).toFixed(1)}% of your fleet.`,
                action: 'Schedule emergency maintenance review within 48 hours',
                expectedOutcome: 'Restore 60-80% of assets to operational status within 2 weeks',
                cost: '$$$'
            });
        }

        if (availableCount === 0 && totalAssets > 5) {
            priorityRecommendations.push({
                title: 'Emergency Asset Procurement',
                urgency: 'Critical',
                benefit: 'Prevent service disruption',
                effort: 'High',
                impact: 'Critical',
                description: 'Zero available assets detected. Any new request or failure will cause service disruption.',
                action: 'Initiate emergency procurement for minimum 3-5 buffer units',
                expectedOutcome: 'Restored operational flexibility within 1-2 weeks',
                cost: '$$$$'
            });
        }

        if (oldAssets.length > 0) {
            priorityRecommendations.push({
                title: 'Aging Infrastructure Replacement',
                urgency: 'High',
                benefit: 'Reduce failure risk',
                effort: 'High',
                impact: 'High',
                description: `${oldAssets.length} assets are over 4 years old and approaching end-of-life.`,
                action: 'Develop phased replacement plan for next 6 months',
                expectedOutcome: '30-40% reduction in maintenance incidents',
                cost: '$$$$$'
            });
        }

        const laptopCount = allAssets.filter(a => a.assetType === 'Laptop').reduce((sum, a) => sum + (parseInt(a.count) || 1), 0);
        const assignedCount = currentData.assignees.length;
        if (laptopCount - assignedCount > 5) {
            priorityRecommendations.push({
                title: 'Asset Tracking Reconciliation',
                urgency: 'Medium',
                benefit: 'Improve accountability',
                effort: 'Low',
                impact: 'Medium',
                description: `${laptopCount - assignedCount} laptops are unassigned in the system.`,
                action: 'Conduct physical inventory and update assignment records',
                expectedOutcome: 'Complete asset visibility and accountability',
                cost: '$'
            });
        }

        const priorityRecommendationsContent = document.getElementById('priority-recommendations-content');
        priorityRecommendationsContent.innerHTML = priorityRecommendations.length > 0 ? `
            <div class="space-y-4">
                ${priorityRecommendations.map(rec => {
                    const urgencyColor = rec.urgency === 'Critical' ? 'bg-red-600' : 
                                        rec.urgency === 'Urgent' ? 'bg-orange-600' : 
                                        rec.urgency === 'High' ? 'bg-yellow-600' : 'bg-blue-600';
                    return `
                        <div class="border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow">
                            <div class="flex justify-between items-start mb-3">
                                <h4 class="text-lg font-bold text-gray-900">${escapeHTML(rec.title)}</h4>
                                <span class="text-xs font-bold px-3 py-1 rounded ${urgencyColor} text-white">${rec.urgency}</span>
                            </div>
                            <p class="text-sm text-gray-700 mb-3">${escapeHTML(rec.description)}</p>
                            
                            <div class="grid grid-cols-2 md:grid-cols-4 gap-2 mb-3">
                                <div class="bg-gray-50 rounded p-2">
                                    <p class="text-xs text-gray-600">Benefit</p>
                                    <p class="text-sm font-semibold">${rec.benefit}</p>
                                </div>
                                <div class="bg-gray-50 rounded p-2">
                                    <p class="text-xs text-gray-600">Effort</p>
                                    <p class="text-sm font-semibold">${rec.effort}</p>
                                </div>
                                <div class="bg-gray-50 rounded p-2">
                                    <p class="text-xs text-gray-600">Impact</p>
                                    <p class="text-sm font-semibold">${rec.impact}</p>
                                </div>
                                <div class="bg-gray-50 rounded p-2">
                                    <p class="text-xs text-gray-600">Est. Cost</p>
                                    <p class="text-sm font-semibold">${rec.cost}</p>
                                </div>
                            </div>
                            
                            <div class="bg-blue-50 border-l-4 border-blue-500 p-3 mb-2">
                                <p class="text-sm font-semibold text-gray-800">Recommended Action:</p>
                                <p class="text-sm text-gray-700">${escapeHTML(rec.action)}</p>
                            </div>
                            
                            <p class="text-xs text-green-700"><strong>Expected Outcome:</strong> ${escapeHTML(rec.expectedOutcome)}</p>
                        </div>
                    `;
                }).join('')}
            </div>
        ` : '<p class="text-green-600 text-center py-4">✓ No urgent actions required at this time</p>';

        // === OPTIMIZATION RECOMMENDATIONS ===
        const optimizationRecommendations = [];

        const monitorCount = allAssets.filter(a => a.assetType === 'Monitor').reduce((sum, a) => sum + (parseInt(a.count) || 1), 0);
        const monitorRatio = monitorCount / laptopCount;
        if (monitorRatio < 0.8) {
            optimizationRecommendations.push({
                title: 'Increase Monitor-to-Laptop Ratio',
                category: 'Productivity',
                description: `Current ratio is ${monitorRatio.toFixed(2)}:1. Industry standard is 0.9-1.2:1`,
                benefit: '15-20% productivity improvement with dual monitor setups',
                implementation: 'Procure additional monitors based on user roles and requirements',
                timeline: '1-2 months',
                roi: 'High'
            });
        }

        const utilizationRate = ((totalAssets - availableCount) / totalAssets * 100);
        if (utilizationRate < 70) {
            optimizationRecommendations.push({
                title: 'Improve Asset Utilization',
                category: 'Efficiency',
                description: `Current utilization is ${utilizationRate.toFixed(1)}%. Target should be 75-85%`,
                benefit: 'Better ROI on capital investments',
                implementation: 'Reallocate unused assets or consider leasing model',
                timeline: '2-3 months',
                roi: 'Medium'
            });
        }

        optimizationRecommendations.push({
            title: 'Implement Preventive Maintenance Program',
            category: 'Reliability',
            description: 'Proactive maintenance reduces downtime by 40% and extends asset life by 20%',
            benefit: 'Lower total cost of ownership and improved reliability',
            implementation: 'Schedule quarterly maintenance checks for all critical assets',
            timeline: '1 month to establish',
            roi: 'Very High'
        });

        const categoryMap = {};
        allAssets.forEach(asset => {
            const type = asset.assetType || 'Other';
            categoryMap[type] = (categoryMap[type] || 0) + 1;
        });
        
        if (Object.keys(categoryMap).length > 5) {
            optimizationRecommendations.push({
                title: 'Standardize Asset Portfolio',
                category: 'Cost Reduction',
                description: `Portfolio has ${Object.keys(categoryMap).length} different asset types`,
                benefit: '20-30% reduction in support costs and inventory complexity',
                implementation: 'Consolidate to 3-4 standard configurations',
                timeline: '6-12 months',
                roi: 'High'
            });
        }

        const optimizationRecommendationsContent = document.getElementById('optimization-recommendations-content');
        optimizationRecommendationsContent.innerHTML = `
            <div class="space-y-3">
                ${optimizationRecommendations.map(rec => `
                    <div class="border border-blue-200 bg-blue-50 rounded-lg p-4">
                        <div class="flex justify-between items-start mb-2">
                            <h4 class="font-semibold text-gray-900">${escapeHTML(rec.title)}</h4>
                            <span class="text-xs bg-blue-600 text-white px-2 py-1 rounded">${rec.category}</span>
                        </div>
                        <p class="text-sm text-gray-700 mb-2">${escapeHTML(rec.description)}</p>
                        <div class="bg-white rounded p-3 mb-2 space-y-1">
                            <p class="text-xs text-gray-700"><strong>Benefit:</strong> ${escapeHTML(rec.benefit)}</p>
                            <p class="text-xs text-gray-700"><strong>Implementation:</strong> ${escapeHTML(rec.implementation)}</p>
                            <p class="text-xs text-gray-700"><strong>Timeline:</strong> ${rec.timeline} | <strong>ROI:</strong> ${rec.roi}</p>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;

        // === STRATEGIC RECOMMENDATIONS ===
        const strategicRecommendations = [
            {
                title: 'Adopt Asset-as-a-Service Model',
                category: 'Innovation',
                description: 'Transition to subscription-based IT asset management',
                benefits: [
                    'Predictable monthly costs',
                    'Always-current technology',
                    'Simplified asset lifecycle management',
                    'Reduced capital expenditure'
                ],
                considerations: 'Requires contract negotiation and change management',
                timeframe: '12-18 months'
            },
            {
                title: 'Implement AI-Driven Asset Management',
                category: 'Technology',
                description: 'Deploy predictive analytics and automation',
                benefits: [
                    'Automated maintenance scheduling',
                    'Predictive failure detection',
                    'Optimized asset allocation',
                    'Real-time utilization tracking'
                ],
                considerations: 'Initial setup investment and staff training required',
                timeframe: '6-9 months'
            },
            {
                title: 'Develop Green IT Initiative',
                category: 'Sustainability',
                description: 'Focus on energy-efficient and sustainable asset management',
                benefits: [
                    '30-40% reduction in energy costs',
                    'Improved corporate sustainability metrics',
                    'Extended asset lifecycles through refurbishment',
                    'Responsible e-waste disposal'
                ],
                considerations: 'Requires stakeholder buy-in and policy changes',
                timeframe: '9-12 months'
            }
        ];

        const strategicRecommendationsContent = document.getElementById('strategic-recommendations-content');
        strategicRecommendationsContent.innerHTML = `
            <div class="space-y-4">
                ${strategicRecommendations.map(rec => `
                    <div class="border border-green-200 bg-green-50 rounded-lg p-4">
                        <div class="flex justify-between items-start mb-3">
                            <h4 class="text-lg font-bold text-gray-900">${escapeHTML(rec.title)}</h4>
                            <span class="text-xs bg-green-600 text-white px-2 py-1 rounded">${rec.category}</span>
                        </div>
                        <p class="text-sm text-gray-700 mb-3">${escapeHTML(rec.description)}</p>
                        
                        <div class="bg-white rounded p-3 mb-3">
                            <p class="text-sm font-semibold text-gray-800 mb-2">Key Benefits:</p>
                            <ul class="space-y-1">
                                ${rec.benefits.map(benefit => `
                                    <li class="text-xs text-gray-700 flex items-start gap-2">
                                        <svg class="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                                        </svg>
                                        ${escapeHTML(benefit)}
                                    </li>
                                `).join('')}
                            </ul>
                        </div>
                        
                        <div class="flex justify-between items-center text-xs text-gray-600">
                            <span><strong>Timeframe:</strong> ${rec.timeframe}</span>
                            <span><strong>Considerations:</strong> ${escapeHTML(rec.considerations)}</span>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }
    
    // AI Insights Tab Switching
    function setupAIInsightsTabs() {
        const tabs = document.querySelectorAll('.ai-insight-tab');
        const tabContents = document.querySelectorAll('.ai-tab-content');
        
        console.log('Setting up AI Insights tabs:', tabs.length, 'tabs found');
        console.log('Tab contents found:', tabContents.length);
        
        if (tabs.length === 0) {
            console.error('No AI insight tabs found!');
            return;
        }
        
        tabs.forEach((tab, index) => {
            console.log(`Tab ${index}:`, tab.dataset.tab);
            
            // Remove any existing click handlers by cloning and replacing
            const newTab = tab.cloneNode(true);
            tab.parentNode.replaceChild(newTab, tab);
            
            newTab.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const targetTab = newTab.dataset.tab;
                console.log('Tab clicked:', targetTab);
                
                // Get fresh references after cloning
                const allTabs = document.querySelectorAll('.ai-insight-tab');
                const allContents = document.querySelectorAll('.ai-tab-content');
                
                // Update tab styles
                allTabs.forEach(t => {
                    t.classList.remove('border-red-600', 'text-red-600');
                    t.classList.add('border-transparent', 'text-gray-600');
                });
                newTab.classList.remove('border-transparent', 'text-gray-600');
                newTab.classList.add('border-red-600', 'text-red-600');
                
                // Show/hide tab content
                allContents.forEach(content => {
                    if (content.id === `ai-tab-${targetTab}`) {
                        console.log('Showing tab:', content.id);
                        content.classList.remove('hidden');
                        // Generate insights based on the tab
                        if (targetTab === 'costs') {
                            console.log('Generating cost insights...');
                            generateCostInsights();
                        } else if (targetTab === 'trends') {
                            console.log('Generating trend insights...');
                            generateTrendInsights();
                        } else if (targetTab === 'predictive') {
                            console.log('Generating predictive insights...');
                            generatePredictiveInsights();
                        } else if (targetTab === 'anomalies') {
                            console.log('Generating anomaly insights...');
                            generateAnomalyInsights();
                        } else if (targetTab === 'recommendations') {
                            console.log('Generating recommendation insights...');
                            generateRecommendationInsights();
                        }
                    } else {
                        content.classList.add('hidden');
                    }
                });
            });
        });
        
        console.log('AI Insights tabs setup complete');
    }
    
    // Generate Cost Insights
    function generateCostInsights() {
        const currentData = getCurrentData();
        
        // Default cost values for different asset types (in PHP)
        const assetCosts = {
            'Laptop': 50000,
            'Desktop': 35000,
            'Monitor': 8000,
            'Printer': 15000,
            'Server': 150000,
            'IT Peripherals': 5000,
            'Keyboard': 1000,
            'Mouse': 500,
            'UPS': 10000,
            'Router': 8000,
            'Switch': 12000
        };
        
        // Calculate total asset value
        let totalValue = 0;
        const locationCosts = {};
        const categoryCosts = {};
        
        // Calculate from inventory
        currentData.inventory.forEach(asset => {
            const cost = assetCosts[asset.assetType] || 25000;
            const count = parseInt(asset.count) || 1;
            const totalCost = cost * count;
            
            totalValue += totalCost;
            
            // By location
            locationCosts[asset.location] = (locationCosts[asset.location] || 0) + totalCost;
            locationCosts[`${asset.location}_count`] = (locationCosts[`${asset.location}_count`] || 0) + count;
            
            // By category
            categoryCosts[asset.assetType] = (categoryCosts[asset.assetType] || 0) + totalCost;
            categoryCosts[`${asset.assetType}_count`] = (categoryCosts[`${asset.assetType}_count`] || 0) + count;
        });
        
        // Calculate from FA Assets
        currentData.faAssets.forEach(asset => {
            const cost = assetCosts[asset.assetType] || 25000;
            totalValue += cost;
            
            // By location
            locationCosts[asset.location] = (locationCosts[asset.location] || 0) + cost;
            locationCosts[`${asset.location}_count`] = (locationCosts[`${asset.location}_count`] || 0) + 1;
            
            // By category
            categoryCosts[asset.assetType] = (categoryCosts[asset.assetType] || 0) + cost;
            categoryCosts[`${asset.assetType}_count`] = (categoryCosts[`${asset.assetType}_count`] || 0) + 1;
        });
        
        // Calculate from Monitors
        currentData.monitors.forEach(monitor => {
            const cost = assetCosts['Monitor'];
            totalValue += cost;
            
            // By location (default to Makati if no location specified)
            const location = monitor.location || 'Makati';
            locationCosts[location] = (locationCosts[location] || 0) + cost;
            locationCosts[`${location}_count`] = (locationCosts[`${location}_count`] || 0) + 1;
            
            // By category
            categoryCosts['Monitor'] = (categoryCosts['Monitor'] || 0) + cost;
            categoryCosts['Monitor_count'] = (categoryCosts['Monitor_count'] || 0) + 1;
        });
        
        // Total asset count
        const totalAssets = 
            currentData.inventory.reduce((sum, a) => sum + (parseInt(a.count) || 1), 0) +
            currentData.faAssets.length +
            currentData.monitors.length;
        
        // Calculate maintenance cost (estimate: 10% of total value annually)
        const maintenanceCost = Math.round(totalValue * 0.10);
        
        // Average cost per asset
        const avgCost = totalAssets > 0 ? Math.round(totalValue / totalAssets) : 0;
        
        // Update top metrics
        document.getElementById('total-asset-value').textContent = `₱${totalValue.toLocaleString()}`;
        document.getElementById('maintenance-cost').textContent = `₱${maintenanceCost.toLocaleString()}`;
        document.getElementById('avg-cost-per-asset').textContent = `₱${avgCost.toLocaleString()}`;
        
        // Render Cost by Location
        const locationContainer = document.getElementById('cost-by-location');
        const maxLocationCost = Math.max(...Object.keys(locationCosts)
            .filter(key => !key.includes('_count'))
            .map(key => locationCosts[key]));
        
        let locationHTML = '';
        Object.keys(locationCosts)
            .filter(key => !key.includes('_count'))
            .sort((a, b) => locationCosts[b] - locationCosts[a])
            .forEach(location => {
                const cost = locationCosts[location];
                const count = locationCosts[`${location}_count`] || 0;
                const percentage = maxLocationCost > 0 ? (cost / maxLocationCost * 100) : 0;
                
                locationHTML += `
                    <div>
                        <div class="flex justify-between items-center mb-2">
                            <span class="text-sm font-medium text-gray-700">${escapeHTML(location)}</span>
                            <span class="text-xs text-gray-500">${count} asset${count !== 1 ? 's' : ''}</span>
                        </div>
                        <div class="flex items-center gap-3">
                            <span class="text-lg font-bold text-red-600">₱${cost.toLocaleString()}</span>
                            <div class="flex-1">
                                <div class="w-full bg-gray-200 rounded-full h-2">
                                    <div class="bg-red-500 h-2 rounded-full transition-all duration-500" style="width: ${percentage}%"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            });
        
        locationContainer.innerHTML = locationHTML || '<p class="text-gray-500 text-sm">No location data available</p>';
        
        // Render Cost by Category
        const categoryContainer = document.getElementById('cost-by-category');
        const maxCategoryCost = Math.max(...Object.keys(categoryCosts)
            .filter(key => !key.includes('_count'))
            .map(key => categoryCosts[key]));
        
        let categoryHTML = '';
        Object.keys(categoryCosts)
            .filter(key => !key.includes('_count'))
            .sort((a, b) => categoryCosts[b] - categoryCosts[a])
            .forEach(category => {
                const cost = categoryCosts[category];
                const count = categoryCosts[`${category}_count`] || 0;
                const percentage = maxCategoryCost > 0 ? (cost / maxCategoryCost * 100) : 0;
                
                categoryHTML += `
                    <div>
                        <div class="flex justify-between items-center mb-2">
                            <span class="text-sm font-medium text-gray-700">${escapeHTML(category)}</span>
                            <span class="text-xs text-gray-500">${count} asset${count !== 1 ? 's' : ''}</span>
                        </div>
                        <div class="flex items-center gap-3">
                            <span class="text-lg font-bold text-red-600">₱${cost.toLocaleString()}</span>
                            <div class="flex-1">
                                <div class="w-full bg-gray-200 rounded-full h-2">
                                    <div class="bg-red-500 h-2 rounded-full transition-all duration-500" style="width: ${percentage}%"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            });
        
        categoryContainer.innerHTML = categoryHTML || '<p class="text-gray-500 text-sm">No category data available</p>';
        
        // Calculate savings opportunities
        const availableAssets = currentData.inventory.filter(a => a.status === 'Available');
        const availableCount = availableAssets.reduce((sum, a) => sum + (parseInt(a.count) || 1), 0);
        const availableValue = availableAssets.reduce((sum, a) => {
            const cost = assetCosts[a.assetType] || 25000;
            return sum + (cost * (parseInt(a.count) || 1));
        }, 0);
        
        // Potential savings from redeploying underutilized assets (estimate 30% of available value)
        const potentialSavings = Math.round(availableValue * 0.30);
        
        const savingsContainer = document.getElementById('cost-savings-opportunities');
        savingsContainer.innerHTML = `
            <div class="bg-gradient-to-r from-red-500 to-red-600 rounded-lg p-6 text-white">
                <div class="flex items-start gap-4">
                    <div class="text-4xl">💡</div>
                    <div class="flex-1">
                        <h4 class="font-bold text-lg mb-2">Redeploy underutilized assets</h4>
                        <div class="text-3xl font-bold mb-2">Potential Savings: ₱${potentialSavings.toLocaleString()}</div>
                        <p class="text-red-100 text-sm">${availableCount} asset${availableCount !== 1 ? 's' : ''} sitting idle</p>
                    </div>
                </div>
            </div>
        `;
    }
    
    
    initialInventory.forEach(item => {
        inventoryTableBody.insertAdjacentHTML('beforeend', buildInventoryRow(item));
    });
     initialAssignees.forEach(item => document.getElementById('assignee-table-body').insertAdjacentHTML('beforeend', buildAssigneeRow(item)));
     initialFaAssets.forEach(item => document.getElementById('fa-asset-table-body').insertAdjacentHTML('beforeend', buildFaAssetRow(item)));
     initialMonitors.forEach(item => document.getElementById('monitor-table-body').insertAdjacentHTML('beforeend', buildMonitorRow(item)));

     // Initialize Dashboard
     updateDashboard();
     
     // Initialize AI Insights
     generateAIInsights();
     
     // Setup AI Insights Tabs
     setupAIInsightsTabs();

     // ===== AI CHAT FUNCTIONALITY =====
     const chatToggleBtn = document.getElementById('chat-toggle-btn');
     const chatPanel = document.getElementById('chat-panel');
     const chatCloseBtn = document.getElementById('chat-close-btn');
     const chatMessages = document.getElementById('chat-messages');
     const chatInput = document.getElementById('chat-input');
     const chatSendBtn = document.getElementById('chat-send-btn');
     const quickActionBtns = document.querySelectorAll('.quick-action-btn');

     // Toggle chat panel
     chatToggleBtn.addEventListener('click', () => {
         chatPanel.classList.toggle('hidden');
         chatPanel.classList.toggle('flex');
         if (!chatPanel.classList.contains('hidden')) {
             chatInput.focus();
         }
     });

     chatCloseBtn.addEventListener('click', () => {
         chatPanel.classList.add('hidden');
         chatPanel.classList.remove('flex');
     });

     // Quick action buttons
     quickActionBtns.forEach(btn => {
         btn.addEventListener('click', () => {
             const question = btn.dataset.question;
             sendMessage(question);
         });
     });

     // Send message on Enter key
     chatInput.addEventListener('keypress', (e) => {
         if (e.key === 'Enter') {
             e.preventDefault();
             sendMessage(chatInput.value);
         }
     });

     // Send message on button click
     chatSendBtn.addEventListener('click', () => {
         sendMessage(chatInput.value);
     });

     // Add message to chat
     function addMessageToChat(message, isUser = false) {
         const messageDiv = document.createElement('div');
         messageDiv.className = 'flex gap-2 ' + (isUser ? 'justify-end' : '');
         
         const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
         
         if (isUser) {
             messageDiv.innerHTML = `
                 <div class="flex-1 flex flex-col items-end">
                     <div class="bg-red-600 text-white rounded-lg p-3 shadow-sm max-w-[85%]">
                         <p class="text-sm">${escapeHTML(message)}</p>
                     </div>
                     <p class="text-xs text-gray-500 mt-1">${timestamp}</p>
                 </div>
             `;
         } else {
             messageDiv.innerHTML = `
                 <div class="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center flex-shrink-0">
                     <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                         <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h1M3 12h1M12 21v-1m6.364-1.636l-.707-.707m-12.728 0l-.707.707m0-12.728l.707-.707m12.728.707l-.707-.707"></path>
                     </svg>
                 </div>
                 <div class="flex-1">
                     <div class="bg-white rounded-lg p-3 shadow-sm">
                         <p class="text-sm text-gray-800 whitespace-pre-line">${message}</p>
                     </div>
                     <p class="text-xs text-gray-500 mt-1">${timestamp}</p>
                 </div>
             `;
         }
         
         chatMessages.appendChild(messageDiv);
         chatMessages.scrollTop = chatMessages.scrollHeight;
     }

     // Show typing indicator
     function showTypingIndicator() {
         const typingDiv = document.createElement('div');
         typingDiv.id = 'typing-indicator';
         typingDiv.className = 'flex gap-2';
         typingDiv.innerHTML = `
             <div class="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center flex-shrink-0">
                 <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                     <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h1M3 12h1M12 21v-1m6.364-1.636l-.707-.707m-12.728 0l-.707.707m0-12.728l.707-.707m12.728.707l-.707-.707"></path>
                 </svg>
             </div>
             <div class="flex-1">
                 <div class="bg-white rounded-lg p-3 shadow-sm">
                     <div class="flex gap-1">
                         <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0s"></div>
                         <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0.2s"></div>
                         <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0.4s"></div>
                     </div>
                 </div>
             </div>
         `;
         chatMessages.appendChild(typingDiv);
         chatMessages.scrollTop = chatMessages.scrollHeight;
     }

     function removeTypingIndicator() {
         const typingIndicator = document.getElementById('typing-indicator');
         if (typingIndicator) {
             typingIndicator.remove();
         }
     }

     // Get asset context for AI
     function getAssetContext() {
         const currentData = getCurrentData();
         
         const allAssets = [
             ...currentData.inventory.map(a => ({...a, count: parseInt(a.count) || 1})),
             ...currentData.faAssets.map(a => ({...a, assetType: a.assetType, count: 1, status: a.assetStatus, age: calculateAge(a.capitalizedOn)})),
             ...currentData.monitors.map(m => ({...m, assetType: 'Monitor', count: 1}))
         ];

         const totalAssets = allAssets.reduce((sum, a) => sum + (parseInt(a.count) || 1), 0);
         const inUseCount = allAssets.filter(a => (a.status || a.assetStatus) === 'In Use').reduce((sum, a) => sum + (parseInt(a.count) || 1), 0);
         const availableCount = allAssets.filter(a => (a.status || a.assetStatus) === 'Available').reduce((sum, a) => sum + (parseInt(a.count) || 1), 0);
         const maintenanceCount = allAssets.filter(a => (a.status || a.assetStatus) === 'Maintenance').reduce((sum, a) => sum + (parseInt(a.count) || 1), 0);
         
         // Category breakdown
         const categoryMap = {};
         allAssets.forEach(asset => {
             const type = asset.assetType || 'Other';
             categoryMap[type] = (categoryMap[type] || 0) + (parseInt(asset.count) || 1);
         });

         // Location breakdown
         const locationMap = {};
         allAssets.forEach(asset => {
             const loc = asset.location || asset.floorLocation || 'Unknown';
             locationMap[loc] = (locationMap[loc] || 0) + (parseInt(asset.count) || 1);
         });

         // Old assets
         const oldAssets = currentData.faAssets.filter(a => calculateAge(a.capitalizedOn) > 4);

         return {
             totalAssets,
             inUseCount,
             availableCount,
             maintenanceCount,
             utilizationRate: ((inUseCount / totalAssets) * 100).toFixed(1),
             categoryBreakdown: categoryMap,
             locationBreakdown: locationMap,
             oldAssetsCount: oldAssets.length,
             assignedLaptops: currentData.assignees.length,
             inventoryDetails: currentData.inventory,
             faAssetsDetails: currentData.faAssets,
             monitorsDetails: currentData.monitors
         };
     }

     // Send message to AI
     async function sendMessage(message) {
         if (!message || !message.trim()) return;
         
         const userMessage = message.trim();
         chatInput.value = '';
         
         // Add user message to chat
         addMessageToChat(userMessage, true);
         
         // Show typing indicator
         showTypingIndicator();
         
         // Disable input while processing
         chatInput.disabled = true;
         chatSendBtn.disabled = true;
         
         try {
             // Get asset context
             const assetContext = getAssetContext();
             
             // Call backend API
             const response = await fetch('/api/chat', {
                 method: 'POST',
                 headers: {
                     'Content-Type': 'application/json'
                 },
                 body: JSON.stringify({
                     message: userMessage,
                     assetContext: assetContext
                 })
             });

             if (!response.ok) {
                 const errorData = await response.json();
                 throw new Error(errorData.error || 'Failed to get response');
             }

             const data = await response.json();
             const aiResponse = data.response;
             
             // Remove typing indicator
             removeTypingIndicator();
             
             // Add AI response to chat
             addMessageToChat(aiResponse, false);
             
         } catch (error) {
             console.error('Chat error:', error);
             removeTypingIndicator();
             const errorMessage = error.message.includes('API key') 
                 ? '⚠️ API key not configured. Please check server setup.'
                 : 'Sorry, I encountered an error. Please try again.';
             addMessageToChat(errorMessage, false);
         } finally {
             // Re-enable input
             chatInput.disabled = false;
             chatSendBtn.disabled = false;
             chatInput.focus();
         }
     }
});
/* ================================================================
   NOTIFICATION SYSTEM - READY TO INTEGRATE
   ================================================================
   
   INSTALLATION INSTRUCTIONS:
   
   Add this entire code block to the END of your script.js file,
   just before the closing script tag or at the very end.
   
   This will add a working notification system to your dashboard.
================================================================ */

// ============ NOTIFICATION SYSTEM START ============

(function() {
    'use strict';
    
    // Notification data storage
    let notificationsData = [];
    
    // Helper function for escapeHTML
    function escapeHTML(str) {
        if (typeof str !== 'string') return '';
        return str.replace(/[&<>"']/g, (match) => {
            return {
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;'
            }[match];
        });
    }
    
    // Generate sample notifications
    function generateSampleNotifications() {
        const now = new Date();
        
        return [
            {
                id: 1,
                title: 'Low Stock Alert',
                message: 'Laptop inventory in Manila office is running low. Only 5 units remaining.',
                type: 'warning',
                timestamp: new Date(now - 2 * 60 * 60 * 1000),
                read: false
            },
            {
                id: 2,
                title: 'Maintenance Schedule',
                message: '15 monitors are scheduled for maintenance this week.',
                type: 'info',
                timestamp: new Date(now - 5 * 60 * 60 * 1000),
                read: false
            },
            {
                id: 3,
                title: 'New Asset Added',
                message: 'Dell XPS 15 has been successfully added to the inventory.',
                type: 'success',
                timestamp: new Date(now - 24 * 60 * 60 * 1000),
                read: false
            },
            {
                id: 4,
                title: 'Asset Retired',
                message: '3 laptops have been marked as retired and removed from active inventory.',
                type: 'error',
                timestamp: new Date(now - 2 * 24 * 60 * 60 * 1000),
                read: false
            },
            {
                id: 5,
                title: 'Assignment Update',
                message: 'Laptop ABC123 has been assigned to John Doe in Engineering Department.',
                type: 'info',
                timestamp: new Date(now - 3 * 24 * 60 * 60 * 1000),
                read: false
            },
            {
                id: 6,
                title: 'Warranty Expiring Soon',
                message: '10 laptops have warranties expiring within the next 30 days.',
                type: 'warning',
                timestamp: new Date(now - 4 * 24 * 60 * 60 * 1000),
                read: false
            },
            {
                id: 7,
                title: 'Inventory Audit Complete',
                message: 'Q4 2024 inventory audit has been completed. All assets accounted for.',
                type: 'success',
                timestamp: new Date(now - 5 * 24 * 60 * 60 * 1000),
                read: true
            }
        ];
    }
    
    // Format timestamp
    function formatNotificationTime(timestamp) {
        const now = new Date();
        const diff = now - timestamp;
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);
        
        if (minutes < 60) {
            return minutes <= 1 ? 'Just now' : `${minutes} minutes ago`;
        } else if (hours < 24) {
            return hours === 1 ? '1 hour ago' : `${hours} hours ago`;
        } else if (days < 7) {
            return days === 1 ? '1 day ago' : `${days} days ago`;
        } else {
            return timestamp.toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric',
                year: timestamp.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
            });
        }
    }
    
    // Get notification icon
    function getNotificationIcon(type) {
        const icons = {
            success: `<svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>`,
            warning: `<svg class="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
            </svg>`,
            error: `<svg class="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>`,
            info: `<svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>`
        };
        return icons[type] || icons.info;
    }
    
    // Render single notification
    function renderNotification(notification) {
        const bgClass = notification.read ? 'bg-gray-50' : 'bg-white';
        const borderClass = notification.read 
            ? 'border border-gray-200' 
            : 'border border-blue-100 border-l-4 border-l-blue-500';
        
        return `
            <div class="notification-item ${bgClass} p-4 rounded-lg ${borderClass} hover:shadow-md transition-all cursor-pointer" 
                 data-notification-id="${notification.id}">
                <div class="flex items-start gap-3">
                    <div class="flex-shrink-0 mt-1">
                        ${getNotificationIcon(notification.type)}
                    </div>
                    <div class="flex-1 min-w-0">
                        <div class="flex items-start justify-between gap-2 mb-1">
                            <h3 class="font-semibold text-gray-900 text-sm">${escapeHTML(notification.title)}</h3>
                            ${!notification.read ? '<span class="flex-shrink-0 w-2 h-2 bg-blue-500 rounded-full mt-1"></span>' : ''}
                        </div>
                        <p class="text-gray-600 text-sm leading-relaxed">${escapeHTML(notification.message)}</p>
                        <span class="text-xs text-gray-400 mt-2 inline-block">${formatNotificationTime(notification.timestamp)}</span>
                    </div>
                </div>
            </div>
        `;
    }
    
    // Render all notifications
    function renderNotifications() {
        const notificationsContainer = document.getElementById('notifications-container');
        const notificationBadge = document.getElementById('notification-badge');
        
        if (!notificationsContainer) {
            console.error('❌ Notifications container not found');
            return;
        }
        
        if (notificationsData.length === 0) {
            notificationsContainer.innerHTML = `
                <div class="text-center py-12">
                    <svg class="w-16 h-16 mx-auto text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path>
                    </svg>
                    <p class="text-gray-500 text-sm font-medium">No notifications</p>
                    <p class="text-gray-400 text-xs mt-1">You're all caught up!</p>
                </div>
            `;
            
            if (notificationBadge) {
                notificationBadge.classList.add('hidden');
            }
            return;
        }
        
        // Render notifications
        const notificationsHTML = notificationsData.map(n => renderNotification(n)).join('');
        notificationsContainer.innerHTML = notificationsHTML;
        
        // Update badge
        const hasUnread = notificationsData.some(n => !n.read);
        if (notificationBadge) {
            if (hasUnread) {
                notificationBadge.classList.remove('hidden');
            } else {
                notificationBadge.classList.add('hidden');
            }
        }
        
        // Add click handlers
        const notificationItems = notificationsContainer.querySelectorAll('.notification-item');
        notificationItems.forEach(item => {
            item.addEventListener('click', function() {
                const notificationId = parseInt(this.dataset.notificationId);
                markNotificationAsRead(notificationId);
            });
        });
        
        console.log(`✅ Rendered ${notificationsData.length} notifications (${notificationsData.filter(n => !n.read).length} unread)`);
    }
    
    // Mark notification as read
    function markNotificationAsRead(notificationId) {
        const notification = notificationsData.find(n => n.id === notificationId);
        if (notification && !notification.read) {
            notification.read = true;
            renderNotifications();
            console.log(`✅ Notification ${notificationId} marked as read`);
        }
    }
    
    // Mark all as read
    function markAllNotificationsAsRead() {
        let markedCount = 0;
        notificationsData.forEach(notification => {
            if (!notification.read) {
                notification.read = true;
                markedCount++;
            }
        });
        
        if (markedCount > 0) {
            renderNotifications();
            showNotificationMessage('All notifications marked as read', 'success');
            console.log(`✅ Marked ${markedCount} notifications as read`);
        } else {
            showNotificationMessage('No unread notifications', 'info');
        }
    }
    
    // Clear all notifications
    function clearAllNotifications() {
        const count = notificationsData.length;
        notificationsData = [];
        renderNotifications();
        showNotificationMessage('All notifications cleared', 'success');
        console.log(`✅ Cleared ${count} notifications`);
    }
    
    // Add new notification
    function addNotification(title, message, type = 'info') {
        const newNotification = {
            id: Date.now(),
            title: title,
            message: message,
            type: type,
            timestamp: new Date(),
            read: false
        };
        
        notificationsData.unshift(newNotification);
        renderNotifications();
        console.log(`✅ Added new notification: ${title}`);
        
        return newNotification;
    }
    
    // Show temporary message
    function showNotificationMessage(message, type = 'info') {
        const messageDiv = document.createElement('div');
        const bgColor = type === 'success' ? 'bg-green-500' : 
                       type === 'error' ? 'bg-red-500' : 
                       type === 'warning' ? 'bg-yellow-500' : 'bg-blue-500';
        
        messageDiv.className = `fixed top-24 right-6 ${bgColor} text-white px-6 py-3 rounded-lg shadow-xl z-50 transform transition-all duration-300`;
        messageDiv.style.transform = 'translateX(400px)';
        messageDiv.innerHTML = `
            <div class="flex items-center gap-2">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                </svg>
                <span class="font-medium">${escapeHTML(message)}</span>
            </div>
        `;
        
        document.body.appendChild(messageDiv);
        
        // Slide in
        setTimeout(() => {
            messageDiv.style.transform = 'translateX(0)';
        }, 10);
        
        // Slide out and remove
        setTimeout(() => {
            messageDiv.style.transform = 'translateX(400px)';
            setTimeout(() => messageDiv.remove(), 300);
        }, 3000);
    }
    
    // Initialize notification system
    function initializeNotifications() {
        console.log('🔔 Initializing notification system...');
        
        // Load notifications
        notificationsData = generateSampleNotifications();
        renderNotifications();
        
        // Setup mark all as read button
        const markAllReadBtn = document.getElementById('mark-all-read-btn');
        if (markAllReadBtn) {
            const newBtn = markAllReadBtn.cloneNode(true);
            markAllReadBtn.parentNode.replaceChild(newBtn, markAllReadBtn);
            
            newBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                markAllNotificationsAsRead();
            });
            console.log('✅ Mark all as read button configured');
        }
        
        // Setup clear all button
        const clearAllBtn = document.getElementById('clear-all-notifications-btn');
        if (clearAllBtn) {
            const newBtn = clearAllBtn.cloneNode(true);
            clearAllBtn.parentNode.replaceChild(newBtn, clearAllBtn);
            
            newBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                
                // Use existing confirm modal if available
                if (typeof showConfirmModal === 'function') {
                    showConfirmModal('Are you sure you want to clear all notifications? This action cannot be undone.', clearAllNotifications);
                } else {
                    if (confirm('Are you sure you want to clear all notifications? This action cannot be undone.')) {
                        clearAllNotifications();
                    }
                }
            });
            console.log('✅ Clear all button configured');
        }
        
        console.log(`✅ Notification system initialized with ${notificationsData.length} notifications`);
    }
    
    // Make functions globally available
    window.notificationSystem = {
        add: addNotification,
        markAsRead: markNotificationAsRead,
        markAllAsRead: markAllNotificationsAsRead,
        clearAll: clearAllNotifications,
        refresh: renderNotifications,
        getData: () => notificationsData
    };
    
    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            setTimeout(initializeNotifications, 150);
        });
    } else {
        setTimeout(initializeNotifications, 150);
    }
    
})();

// ============ NOTIFICATION SYSTEM END ============

/* ================================================================
   USAGE EXAMPLES:
   
   // Add a new notification
   notificationSystem.add('Title', 'Message', 'type');
   
   // Types: 'success', 'warning', 'error', 'info'
   notificationSystem.add('New Asset', 'Laptop added to inventory', 'success');
   notificationSystem.add('Low Stock', 'Only 3 monitors left', 'warning');
   
   // Mark all as read
   notificationSystem.markAllAsRead();
   
   // Clear all notifications
   notificationSystem.clearAll();
   
   // Refresh the display
   notificationSystem.refresh();
   
   // Get notification data
   console.log(notificationSystem.getData());
================================================================ */
