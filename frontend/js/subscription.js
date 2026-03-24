/**
 * Subscription Management Logic - Rewritten from Scratch
 */

// Global State
let userActiveSub = null;
let availablePlans = [];

// Initialize Page
document.addEventListener('DOMContentLoaded', async () => {
    console.log('--- Initializing Subscription Engine ---');
    try {
        checkAuth(); // Redirects to login if no token
        await syncSubscriptionState();
        await loadAndRenderPlans();
    } catch (err) {
        console.error('Critical Initialization Failure:', err);
        showAlert('Network synchronization failed. Please check your connection.', 'error');
    }
});

/**
 * Synchronize the current subscription state from the server
 */
async function syncSubscriptionState() {
    const token = getToken();
    if (!token) return;

    try {
        const res = await fetch(`${API_BASE}/user/subscription`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (res.status === 401) {
            logout();
            return;
        }

        userActiveSub = await res.json();
        updateSubscriptionUI();
    } catch (err) {
        console.error('Sync Error:', err);
        userActiveSub = null;
        updateSubscriptionUI();
    }
}

/**
 * Update the "Current Subscription" card in the UI
 */
function updateSubscriptionUI() {
    const nameEl = document.getElementById('activePlanName');
    const detailsEl = document.getElementById('activePlanDetails');
    const priceEl = document.getElementById('activePlanPrice');
    
    if (userActiveSub) {
        nameEl.innerText = userActiveSub.plan_name;
        detailsEl.innerHTML = `
            <div style="margin-top: 10px; display: flex; flex-direction: column; gap: 5px;">
                <span style="color: #10b981; font-weight: 600;">● Active License</span>
                <span>Renewal Date: ${new Date(userActiveSub.expiry_date).toLocaleDateString(undefined, { dateStyle: 'long' })}</span>
                <span style="font-size: 0.8rem; color: var(--saas-text-dim);">Transaction ID: #SUB-${userActiveSub.id}</span>
            </div>
        `;
        priceEl.innerText = `$${parseFloat(userActiveSub.price).toFixed(2)}`;
    } else {
        nameEl.innerText = 'No Active Access';
        detailsEl.innerHTML = `
            <div style="margin-top: 10px; color: #ef4444;">
                <span>● Status: Deactivated</span>
                <p style="margin-top: 8px;">Select a tier below to regain repository decrypting capabilities.</p>
            </div>
        `;
        priceEl.innerText = '$0.00';
    }
}

/**
 * Fetch all available plans and render them in the grid
 */
async function loadAndRenderPlans() {
    try {
        const res = await fetch(`${API_BASE}/plans`);
        availablePlans = await res.json();
        const grid = document.getElementById('plansGrid');
        
        if (!grid) return;

        grid.innerHTML = availablePlans.map(plan => {
            const isCurrent = userActiveSub && plan.id === userActiveSub.plan_id;
            return `
                <div class="saas-card" style="display: flex; flex-direction: column; height: 100%; border-top: 2px solid ${isCurrent ? 'var(--saas-accent)' : 'transparent'};">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <span class="saas-card-tag">${plan.plan_name === 'Enterprise' ? 'Institutional' : 'Research Tier'}</span>
                        ${isCurrent ? '<span class="glass-badge" style="color: var(--saas-accent); border-color: var(--saas-accent);">CURRENT</span>' : ''}
                    </div>
                    
                    <h3 style="font-family: var(--saas-font-heading); font-size: 1.8rem; margin: 15px 0 5px 0;">${plan.plan_name}</h3>
                    <div style="font-size: 2.2rem; font-weight: 800; margin-bottom: 24px; color: var(--saas-text-main);">
                        $${Math.floor(plan.price)}<span style="font-size: 1rem; color: var(--saas-text-dim); font-weight: 400;">/mo</span>
                    </div>
                    
                    <ul style="list-style: none; flex-grow: 1; margin-bottom: 32px; padding: 0;">
                        ${plan.features.split(', ').map(f => `
                            <li style="display: flex; gap: 12px; font-size: 0.85rem; color: var(--saas-text-dim); margin-bottom: 14px; align-items: flex-start;">
                                <div style="background: rgba(99, 102, 241, 0.1); padding: 4px; border-radius: 50%;">
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--saas-accent)" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
                                </div>
                                ${f}
                            </li>
                        `).join('')}
                    </ul>
                    
                    <button class="saas-btn ${isCurrent ? '' : 'saas-btn-primary'} plan-action-button" 
                            data-id="${plan.id}" 
                            ${isCurrent ? 'disabled' : ''} 
                            style="width: 100%; justify-content: center; font-weight: 600;">
                        ${isCurrent ? 'Tier Active' : (userActiveSub ? 'Switch to Tier' : 'Activate Tier')}
                    </button>
                </div>
            `;
        }).join('');

        // Event Listeners for Plan Action Buttons
        document.querySelectorAll('.plan-action-button').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const planId = e.currentTarget.getAttribute('data-id');
                executePlanChange(planId);
            });
        });

    } catch (err) {
        console.error('Render Error:', err);
        showAlert('Tier synchronization interrupted.', 'error');
    }
}

/**
 * Handle the actual API call for subscribing or changing plan
 */
async function executePlanChange(planId) {
    const isUpdate = !!userActiveSub;
    const endpoint = isUpdate ? `${API_BASE}/change-plan` : `${API_BASE}/subscribe`;
    const method = isUpdate ? 'PUT' : 'POST';
    
    // UI Feedback: Disable all buttons during transaction
    document.querySelectorAll('.plan-action-button').forEach(b => b.disabled = true);
    document.getElementById('billingBadge').innerText = 'Syncing...';

    try {
        const res = await fetch(endpoint, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getToken()}`
            },
            body: JSON.stringify({ plan_id: parseInt(planId) })
        });

        const data = await res.json();

        if (res.ok) {
            showAlert(isUpdate ? 'Tier upgraded successfully!' : 'Access license activated!', 'info');
            // Wait for feedback then redirect
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1500);
        } else {
            // Error Handling: If update failed because sub was lost, retry as new sub
            if (isUpdate && res.status === 404) {
                console.warn('Session mismatch: Active sub not found on server. Retrying as new activation...');
                userActiveSub = null;
                return executePlanChange(planId);
            }
            
            showAlert(data.message || 'Transmission error. Please try again.', 'error');
            document.querySelectorAll('.plan-action-button').forEach(b => {
                if (!userActiveSub || b.getAttribute('data-id') != userActiveSub.plan_id) b.disabled = false;
            });
            document.getElementById('billingBadge').innerText = 'Failed';
        }
    } catch (err) {
        console.error('XHR Error:', err);
        showAlert('Repository connection lost.', 'error');
        document.querySelectorAll('.plan-action-button').forEach(b => b.disabled = false);
    }
}