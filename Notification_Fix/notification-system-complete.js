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
