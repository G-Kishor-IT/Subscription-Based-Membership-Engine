// Admin Researchers Management Logic
document.addEventListener('DOMContentLoaded', async () => {
    checkAuth();
    checkAdmin();
    loadResearchers();
});

async function loadResearchers() {
    try {
        const res = await fetch(`${API_BASE}/admin/users`, {
            headers: { 'Authorization': `Bearer ${getToken()}` }
        });
        const users = await res.json();
        const container = document.getElementById('usersContainer');
        container.innerHTML = users.map(user => `
            <div class="saas-card" style="cursor: default;">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 15px;">
                    <span class="saas-card-tag">${user.role.toUpperCase()}</span>
                    <span style="font-size: 0.75rem; font-weight: 600; color: var(--saas-accent); background: rgba(79, 70, 229, 0.1); padding: 2px 8px; border-radius: 4px; border: 1px solid rgba(79, 70, 229, 0.2);">
                        ${user.plan_name || 'Free'}
                    </span>
                </div>
                <div style="display: flex; align-items: center; gap: 15px;">
                    <div style="width: 48px; height: 48px; background: rgba(16, 185, 129, 0.1); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: var(--saas-accent); font-weight: 700; font-size: 1.2rem; border: 1px solid var(--saas-border);">
                        ${user.name.charAt(0)}
                    </div>
                    <div>
                        <h4 style="font-size: 1.1rem; margin-bottom: 2px;">${user.name}</h4>
                        <div style="font-size: 0.85rem; color: var(--saas-text-dim);">${user.email}</div>
                    </div>
                </div>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 20px; font-size: 0.75rem; color: var(--saas-text-dim);">
                    <span>Indexed: ${new Date(user.created_at).toLocaleDateString()}</span>
                    <div style="display: flex; align-items: center; gap: 5px;">
                        <div style="width: 6px; height: 6px; background: #10b981; border-radius: 50%;"></div>
                        <span>Active State</span>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (err) {
        showAlert('Failed to load researchers', 'error');
    }
}
