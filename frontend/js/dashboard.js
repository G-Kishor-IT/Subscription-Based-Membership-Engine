// Dashboard functions
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    loadDashboard();
});

async function loadDashboard() {
    try {
        const res = await fetch(`${API_BASE}/user/subscription`, {
            headers: { 'Authorization': `Bearer ${getToken()}` }
        });
        const sub = await res.json();
        if (sub) {
            document.getElementById('currentPlan').textContent = sub.plan_name;
            document.getElementById('subStatus').textContent = sub.status;
        } else {
            document.getElementById('currentPlan').textContent = 'No active subscription';
            document.getElementById('subStatus').textContent = 'Inactive';
        }
    } catch (err) {
        showAlert('Failed to load dashboard', 'error');
    }
}