// Admin content functions refactored for IEEE Editorial Panel
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    checkAdmin();
    loadContent();
    document.getElementById('addContentForm').addEventListener('submit', addContent);
});

async function loadContent() {
    try {
        const res = await fetch(`${API_BASE}/content`, {
            headers: { 'Authorization': `Bearer ${getToken()}` }
        });
        const content = await res.json();
        const container = document.getElementById('contentContainer');
        container.innerHTML = content.map(item => `
            <div class="saas-card fade-in" style="cursor: default;">
                <span class="saas-card-tag">${item.required_plan}</span>
                <div style="font-size: 0.75rem; color: var(--saas-text-dim); margin-bottom: 8px;">ID: HUB-${item.id}</div>
                <h3 style="font-size: 1.1rem; margin-bottom: 12px;">${item.title}</h3>
                <div style="display: flex; gap: 10px; margin-top: auto;">
                    <button class="saas-btn" style="background: rgba(239, 68, 68, 0.1); color: #ef4444; font-size: 0.75rem; padding: 6px 12px;" onclick="deleteContent(${item.id})">Withdraw</button>
                    <button class="saas-btn" style="background: rgba(255, 255, 255, 0.05); color: var(--saas-text-main); font-size: 0.75rem; padding: 6px 12px;" onclick="viewContent(${item.id})">Review</button>
                </div>
            </div>
        `).join('');
    } catch (err) {
        showAlert('Failed to load editorial repository', 'error');
    }
}

function viewContent(id) {
    window.location.href = `player.html?id=${id}`;
}



async function addContent(e) {
    e.preventDefault();
    const title = document.getElementById('title').value;
    const type = document.getElementById('type').value;
    const content_url = document.getElementById('content_url').value;
    const required_plan = document.getElementById('required_plan').value;
    const description = document.getElementById('description').value;
    const full_text = document.getElementById('full_text').value;

    try {
        const res = await fetch(`${API_BASE}/admin/add-content`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getToken()}`
            },
            body: JSON.stringify({ title, type, content_url, required_plan, description, full_text })
        });
        const data = await res.json();
        if (res.ok) {
            showAlert('Content indexed successfully!');
            loadContent();
            e.target.reset();
        } else {
            showAlert(data.message, 'error');
        }
    } catch (err) {
        showAlert('Failed to index content', 'error');
    }
}

async function deleteContent(id) {
    if (!confirm('Withdraw this publication from the index?')) return;
    try {
        const res = await fetch(`${API_BASE}/admin/content/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${getToken()}` }
        });
        if (res.ok) {
            showAlert('Publication withdrawn');
            loadContent();
        } else {
            showAlert('Failed to withdraw', 'error');
        }
    } catch (err) {
        showAlert('Error during withdrawal process', 'error');
    }
}