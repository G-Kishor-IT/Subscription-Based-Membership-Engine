// Plans functions
document.addEventListener('DOMContentLoaded', loadPlans);

async function loadPlans() {
    try {
        const res = await fetch(`${API_BASE}/plans`);
        const plans = await res.json();
        const container = document.getElementById('plansContainer');
        container.innerHTML = plans.map(plan => `
            <div class="saas-card" style="display: flex; flex-direction: column; height: 100%; cursor: default;">
                <div class="saas-card-tag">${plan.plan_name}</div>
                <h3 style="font-size: 2rem; margin: 10px 0; font-family: var(--saas-font-heading);">$${parseFloat(plan.price).toFixed(2)}<span style="font-size: 0.9rem; color: var(--saas-text-dim);">/mo</span></h3>
                <ul style="list-style: none; padding: 0; margin: 20px 0; flex-grow: 1; color: var(--saas-text-dim); font-size: 0.95rem;">
                    ${plan.features.split(', ').map(f => `
                        <li style="margin-bottom: 12px; display: flex; align-items: flex-start; gap: 8px;">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--saas-accent)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                            ${f}
                        </li>
                    `).join('')}
                </ul>
                <button class="saas-btn saas-btn-primary" onclick="subscribe(${plan.id})" style="width: 100%;">Activate Plan</button>
            </div>
        `).join('');
    } catch (err) {
        showAlert('Failed to load plans', 'error');
    }
}

async function subscribe(planId) {
    if (!getToken()) {
        window.location.href = 'login.html';
        return;
    }
    try {
        const res = await fetch(`${API_BASE}/subscribe`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getToken()}`
            },
            body: JSON.stringify({ plan_id: planId })
        });
        const data = await res.json();
        if (res.ok) {
            showAlert('Subscribed successfully!');
            window.location.href = 'dashboard.html';
        } else {
            showAlert(data.message, 'error');
        }
    } catch (err) {
        showAlert('Subscription failed', 'error');
    }
}