// Manuscript Viewer functions
document.addEventListener('DOMContentLoaded', loadViewer);

async function loadViewer() {
    checkAuth();
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');
    if (!id) {
        window.location.href = 'content.html';
        return;
    }

    try {
        const res = await fetch(`${API_BASE}/content/${id}`, {
            headers: { 'Authorization': `Bearer ${getToken()}` }
        });
        const content = await res.json();
        if (res.ok) {
            document.getElementById('contentTitle').textContent = content.title;
            document.getElementById('articleMeta').textContent = `Classification: ${content.type.toUpperCase()} | Index ID: HUB-${content.id} | Access: ${content.required_plan}`;
            document.getElementById('accessBadge').innerHTML = `<span class="ieee-tag">${content.required_plan} Access</span>`;
            
            const articleBody = document.getElementById('articleContent');
            const sectionLinks = document.getElementById('sectionLinks');
            
            if (content.full_text) {
                // Parse markdown-ish headers and generate segments
                const lines = content.full_text.split('\n');
                let htmlContent = "";
                let sections = [];

                lines.forEach(line => {
                    if (line.startsWith('## ')) {
                        const sectionTitle = line.replace('## ', '').trim();
                        const anchor = sectionTitle.replace(/\s+/g, '-').toLowerCase();
                        htmlContent += `<h2 id="${anchor}">${sectionTitle}</h2>`;
                        sections.push({ title: sectionTitle, anchor: anchor });
                    } else if (line.trim() !== '') {
                        htmlContent += `<p>${line.trim()}</p>`;
                    }
                });

                articleBody.innerHTML = htmlContent;

                // Update Sidebar
                sectionLinks.innerHTML = sections.map(s => 
                    `<li><a href="#${s.anchor}" class="saas-nav-item" style="font-weight: 400; font-size: 0.85rem; padding: 8px 12px;">${s.title}</a></li>`
                ).join('');
            } else if (content.content_url && content.content_url.startsWith('http')) {
                articleBody.innerHTML = `
                    <p>The full text for <i>"${content.title}"</i> is available through our external repository.</p>
                    <p>${content.description || 'This abstract outlines the core findings of the study.'}</p>
                `;
                document.getElementById('externalLink').style.display = 'block';
                document.getElementById('doiLink').href = content.content_url;
            } else {
                articleBody.textContent = content.description || 'No manuscript content available in current index.';
            }
        } else {
            showAlert(content.message, 'error');
            window.location.href = 'content.html';
        }
    } catch (err) {
        console.error(err);
        showAlert('Failed to load manuscript', 'error');
    }
}