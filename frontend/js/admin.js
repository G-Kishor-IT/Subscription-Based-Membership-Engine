// Admin functions
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    checkAdmin();
    loadAdminDashboard();
});

async function loadAdminDashboard() {
    try {
        const [usersRes, subsRes, revRes] = await Promise.all([
            fetch(`${API_BASE}/admin/users`, { headers: { 'Authorization': `Bearer ${getToken()}` } }),
            fetch(`${API_BASE}/admin/subscriptions`, { headers: { 'Authorization': `Bearer ${getToken()}` } }),
            fetch(`${API_BASE}/admin/revenue`, { headers: { 'Authorization': `Bearer ${getToken()}` } })
        ]);

        const users = await usersRes.json();
        const subs = await subsRes.json();
        const rev = await revRes.json();

        document.getElementById('totalUsers').textContent = users.length;
        document.getElementById('activeSubs').textContent = subs.filter(s => s.status === 'active').length;
        document.getElementById('revenue').textContent = `$${parseFloat(rev.total_revenue).toFixed(2)}`;

        // Populate Recent Users
        const recentUsersHTML = users.slice(0, 5).map(u => `
            <div style="display: flex; justify-content: space-between; border-bottom: 1px solid var(--border-subtle); padding: 1rem 0;">
                <div>
                    <strong>${u.name}</strong><br>
                    <span style="color: var(--text-secondary); font-size: 0.9rem;">${u.email}</span>
                </div>
                <div style="text-align: right; color: var(--text-secondary); font-size: 0.9rem;">
                    <span style="display: inline-block; padding: 0.1rem 0.5rem; border-radius: 4px; background: rgba(79, 70, 229, 0.2); color: #8b5cf6; margin-bottom: 0.25rem; font-weight: 500;">
                        ${u.plan_name || 'Free'}
                    </span><br>
                    Joined: ${new Date(u.created_at).toLocaleDateString()}
                </div>
            </div>
        `).join('');
        
        document.getElementById('recentUsersList').innerHTML = recentUsersHTML || '<p>No users found.</p>';

        // Setup Revenue History data
        const historyLabels = rev.history.length ? rev.history.map(item => item.day) : ['No Data'];
        const revenueData = rev.history.length ? rev.history.map(item => item.revenue) : [0];

        // NEW: Calculate User Signups Pulse from existing users array
        const userSignupCounts = {};
        users.forEach(u => {
            const date = new Date(u.created_at);
            const label = date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
            userSignupCounts[label] = (userSignupCounts[label] || 0) + 1;
        });
        const userData = historyLabels.map(label => userSignupCounts[label] || 0);

        // ECG Style Pulse Chart
        const ctx = document.getElementById('revenueChart').getContext('2d');
        
        // Neon Lime (Revenue) & Cyan (Users) Gradients
        const revGradient = ctx.createLinearGradient(0, 0, 0, 400);
        revGradient.addColorStop(0, 'rgba(57, 255, 20, 0.1)');
        revGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

        const userGradient = ctx.createLinearGradient(0, 0, 0, 400);
        userGradient.addColorStop(0, 'rgba(0, 255, 255, 0.1)');
        userGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

        // Cleanup instance
        if (window.adminChart) {
            window.adminChart.destroy();
        }

        window.adminChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: historyLabels,
                datasets: [
                    {
                        label: 'Revenue Pulse',
                        data: revenueData,
                        borderColor: '#39ff14', 
                        borderWidth: 2,
                        backgroundColor: revGradient,
                        fill: true,
                        tension: 0, // ECG Sharpness
                        pointRadius: (ctx) => ctx.raw > 0 ? 3 : 0,
                        pointBackgroundColor: '#39ff14'
                    },
                    {
                        label: 'User Pulse',
                        data: userData,
                        borderColor: '#00ffff', 
                        borderWidth: 2,
                        backgroundColor: userGradient,
                        fill: true,
                        tension: 0, // ECG Sharpness
                        pointRadius: (ctx) => ctx.raw > 0 ? 3 : 0,
                        pointBackgroundColor: '#00ffff'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: {
                    duration: 3000,
                    easing: 'easeOutQuart'
                },
                plugins: {
                    legend: {
                        display: true,
                        labels: {
                            color: '#fff',
                            font: { family: 'monospace', size: 10 },
                            usePointStyle: true,
                            padding: 20
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.9)',
                        titleColor: '#39ff14',
                        bodyColor: '#fff',
                        borderColor: 'rgba(255, 255, 255, 0.1)',
                        borderWidth: 1,
                        padding: 12,
                        cornerRadius: 4,
                        callbacks: {
                            label: function(context) {
                                const val = context.parsed.y;
                                if (context.datasetIndex === 0) return `Revenue: $${val}`;
                                return `New Users: ${val}`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: 'rgba(255, 255, 255, 0.05)', drawBorder: false },
                        ticks: {
                            color: '#94a3b8',
                            font: { family: 'monospace', size: 10 },
                            callback: (val) => '$' + val
                        }
                    },
                    x: {
                        grid: { display: false },
                        ticks: {
                            color: '#94a3b8',
                            font: { family: 'monospace', size: 9 },
                            maxTicksLimit: 10
                        }
                    }
                }
            }
        });
    } catch (err) {
        showAlert('Failed to load admin data', 'error');
    }
}

// Quick Actions Functions
async function exportReport() {
    try {
        const res = await fetch(`${API_BASE}/admin/users`, {
            headers: { 'Authorization': `Bearer ${getToken()}` }
        });
        
        if (!res.ok) {
            showAlert('Failed to fetch user data for export', 'error');
            return;
        }
        
        const users = await res.json();
        
        // Generate CSV Content
        let csvContent = "data:text/csv;charset=utf-8,";
        csvContent += "Name,Email,Plan\n";
        
        users.forEach(user => {
            const name = `"${user.name || ''}"`;
            const email = `"${user.email || ''}"`;
            const plan = `"${user.plan_name || 'Free'}"`;
            csvContent += `${name},${email},${plan}\n`;
        });
        
        // Trigger download
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `StreamHub_Users_Report_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        
        link.click();
        
        document.body.removeChild(link);
        showAlert('Export downloaded successfully!', 'success');
        
    } catch (err) {
        console.error(err);
        showAlert('Error generating export', 'error');
    }
}