// NexaFlow AI Chat Bot Logic

const AI_NAME = "NexaFlow AI";
const INITIAL_MESSAGE = "Hello! I'm NexaFlow AI, your research assistant. How can I help you navigate the global manuscript repository today?";

function initChat() {
    const chatContainer = document.createElement('div');
    chatContainer.className = 'saas-chat-container';
    chatContainer.id = 'chatContainer';
    chatContainer.innerHTML = `
        <div class="saas-chat-header">
            <h3><span class="status-dot"></span> ${AI_NAME}</h3>
            <button onclick="toggleChat()" style="background:none; border:none; color:var(--saas-text-dim); cursor:pointer;">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
            </button>
        </div>
        <div class="saas-chat-messages" id="chatMessages">
            <div class="message ai">${INITIAL_MESSAGE}</div>
        </div>
        <div class="typing-indicator" id="typingIndicator">NexaFlow is thinking...</div>
        <div class="saas-chat-input-area">
            <input type="text" class="saas-chat-input" id="chatInput" placeholder="Ask about research, tiers, or docs...">
            <button class="saas-chat-send" onclick="handleSendMessage()">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
            </button>
        </div>
    `;
    document.body.appendChild(chatContainer);

    // Handle Enter key
    document.getElementById('chatInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSendMessage();
    });
}

function toggleChat() {
    const chat = document.getElementById('chatContainer');
    chat.classList.toggle('active');
    if (chat.classList.contains('active')) {
        document.getElementById('chatInput').focus();
    }
}

function handleSendMessage() {
    const input = document.getElementById('chatInput');
    const text = input.value.trim();
    if (!text) return;

    appendMessage('user', text);
    input.value = '';
    
    showTyping(true);
    
    // Simulate AI response delay
    setTimeout(() => {
        const response = getAIResponse(text);
        appendMessage('ai', response);
        showTyping(false);
    }, 1000);
}

function appendMessage(sender, text) {
    const container = document.getElementById('chatMessages');
    const msg = document.createElement('div');
    msg.className = `message ${sender}`;
    msg.innerText = text;
    container.appendChild(msg);
    container.scrollTop = container.scrollHeight;
}

function showTyping(show) {
    document.getElementById('typingIndicator').style.display = show ? 'block' : 'none';
}

function getAIResponse(query) {
    const q = query.toLowerCase();
    
    if (q.includes('hello') || q.includes('hi')) {
        return "Greetings, researcher. I'm ready to assist with your academic inquiries.";
    }
    if (q.includes('pricing') || q.includes('tier') || q.includes('cost')) {
        return "We offer Free, Basic, Premium, and Enterprise tiers. The Premium tier is our most popular for dedicated researchers. Check pages/pricing.html for details.";
    }
    if (q.includes('search') || q.includes('find') || q.includes('manuscript')) {
        return "You can use the semantic search on your dashboard to find papers across IEEE, ACM, and more. It uses vector embeddings for high precision.";
    }
    if (q.includes('docs') || q.includes('help') || q.includes('documentation')) {
        return "Our documentation is available at pages/docs.html. It covers API usage and platform features.";
    }
    if (q.includes('who are you') || q.includes('what are you')) {
        return "I am NexaFlow AI, a specialized research assistant integrated into the StreamHub platform.";
    }
    
    return "That's an interesting inquiry! I can help you find manuscripts related to that or explain how our institutional repository works. What would you like to know more about?";
}
