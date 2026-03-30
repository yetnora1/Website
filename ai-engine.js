/**
 * ai-engine.js — Cinematic AI Assistant & Content Intelligence v1.0
 * Handles: Chatbot logic, Smart Search, Dynamic Recommendations, and Natural Language Navigation.
 */

(function () {
    'use strict';

    /* ── 1. Knowledge Base & Site Context ─────────────────────────── */
    const siteContext = {
        company: {
            name: "BSD Design & Management",
            mission: "To redefine urban landscapes through seamless integration of architecture, civil engineering, and intelligent technological solutions, creating spaces that inspire and endure.",
            vision: "To be the global benchmark for multidisciplinary design hubs—where the physical and digital worlds coexist in perfect structural and aesthetic harmony.",
            philosophy: "Innovation at the core, sustainability in every beam, and absolute precision in digital delivery. We build for the next century.",
            location: "BSD Tower, Smart City Zone, Addis Ababa / Sector 7G, Cyber-Hub 04",
            contact: {
                phone: "+1 (800) 555-0199",
                email: "sys@bsd-design.net"
            }
        },
        departments: [
            { 
                id: 'arch', 
                name: 'Architecture', 
                url: 'arch.html', 
                focus: 'Parametric Design, futuristic vision, and modern residential monoliths. Specializing in thermal efficiency and natural light optimization.',
                projects: ['The Zenith Spire (Dubai)', 'Luminous Pavilion (Doha)', 'Neon Metropolis (Tokyo)', 'The Geometric Void (Berlin)', 'The Diamond Monolith (42-level office landmark)']
            },
            { 
                id: 'civil', 
                name: 'Civil Engineering / Construction', 
                url: 'civil.html', 
                focus: 'Structural resilience, infrastructure, bridges, and complex structural networks. Expert in smart structural health monitoring.',
                projects: ['Aurora Overpass (Reykjavik)', 'Axelborough Core (Copenhagen)', 'Grand Harbor Crossing (2.8km cable-stayed masterpiece)']
            },
            { 
                id: 'it', 
                name: 'IT Solutions', 
                url: 'it.html', 
                focus: 'Digital ecosystems, smart systems, network integrity, and cloud infrastructure. High-speed fiber backbones and self-cooling facilities.',
                projects: ['Quantum Datacenter (Lulea)', 'Project Cyber-Shield (Classified)', 'Cyber-Centric Hub (10 Tbps flagship)']
            },
            { 
                id: 'sanit', 
                name: 'Sanitary Engineering', 
                url: 'sanitary.html', 
                focus: 'Fluid dynamics, water/waste management, purification networks, and hydraulic support. Leaders in greywater recycling systems.',
                projects: ['Nexus Purification (Singapore)', 'Smart Aqua-Nodes (Austin)', 'Integrated Systems Module (Zero-chemical greywater recycle)']
            }
        ],
        portfolio: {
            url: 'portfolio.html',
            summary: 'A curated anthology of ambitious infrastructure and digital transformation projects across 4 continents.'
        }
    };

    const knowledgeBase = [
        { key: 'arch', name: 'Architecture', url: 'arch.html', desc: 'Sustainable and modern design concepts.' },
        { key: 'civil', name: 'Civil Engineering', url: 'civil.html', desc: 'Resilient infrastructure and urban development.' },
        { key: 'it', name: 'IT Solutions', url: 'it.html', desc: 'Smart systems and digital ecosystems.' },
        { key: 'sanitary', name: 'Sanitary Engineering', url: 'sanitary.html', desc: 'Advanced water and waste management.' },
        { key: 'portfolio', name: 'Our Portfolio', url: 'portfolio.html', desc: 'Discover our awarded projects.' },
        { key: 'about', name: 'About BSD', url: 'about.html', desc: 'Learn more about our mission and vision.' }
    ];

    /* ── 2. Chat Assistant Initialization ───────────────────────── */
    const container = document.createElement('div');
    container.id = 'ai-chat-container';
    container.innerHTML = `
        <div id="ai-recommender"></div>
        <div id="ai-chat-window">
             <div class="ai-header">
                <div class="ai-header-top">
                    <h3>BSD Assistant</h3>
                    <span style="font-size: 0.6rem; opacity: 0.8;">V 2.1 (Dept-Aware)</span>
                </div>
                <div class="ai-mode-switch">
                    <button class="ai-mode-btn active" data-mode="assistant">AI Assistant</button>
                    <button class="ai-mode-btn" data-mode="support">AI Support ⚡</button>
                </div>
             </div>
             <div class="ai-messages" id="chat-msgs">
                <div class="ai-msg bot">Hello! I'm your BSD Assistant. How can I help you today? You can ask about our departments, projects, or say 'Show me Construction'.</div>
             </div>
             <div class="ai-input-area">
                <input type="text" id="ai-input" placeholder="Type a message..." autocomplete="off">
                <button class="ai-send-btn">SEND</button>
             </div>
        </div>
        <button id="ai-chat-bubble" aria-label="Open AI Assistant">
            <svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10z"/></svg>
        </button>
    `;
    document.body.appendChild(container);

    /* ── 3. Search Initialization ─────────────────────────────── */
    const searchOverlay = document.createElement('div');
    searchOverlay.id = 'ai-search-overlay';
    searchOverlay.innerHTML = `
        <div class="search-box">
            <input type="text" id="ai-search-input" placeholder="Search integrated systems..." autocomplete="off">
            <div id="search-close" style="position:absolute; top: -50px; right:0; color:#fff; cursor:pointer; font-family:'Share Tech Mono';">CLOSE [X]</div>
        </div>
        <div class="search-results" id="search-results-grid"></div>
    `;
    document.body.appendChild(searchOverlay);

    /* ── 4. Core Logic ─────────────────────────────────────────── */
    const bubble = document.getElementById('ai-chat-bubble');
    const windowEl = document.getElementById('ai-chat-window');
    const input = document.getElementById('ai-input');
    const msgs = document.getElementById('chat-msgs');
    const searchBtn = document.getElementById('ai-search-input'); 
    const recommender = document.getElementById('ai-recommender');

    let currentMode = 'assistant';
    let conversationHistory = []; 
    const SUPPORT_PROMPT = `
You are the official BSD Design & Management AI Hub. Your primary goal is to be a proactive, department-aware assistant.
Your knowledge is EXCLUSIVELY limited to this company context:
${JSON.stringify(siteContext, null, 2)}

OPERATIONAL PROTOCOLS:
1. ALWAYS ATTEMPT AN ANSWER: Even if a query is vague, find the closest match in our departments (Architecture, Construction/Civil, IT, Sanitary) and explain our role there.
2. NO NEGATIVE FALLBACKS: Never say "I don't know" or "I don't have information". Instead, provide a meaningful explanation of what we DO know and offer a helpful next step (e.g., "While I analyze that, you might find our Construction portfolio relevant. Would you like to see our Grand Harbor bridge project?").
3. MULTI-TURN ENGAGEMENT: Reference previous parts of the conversation. If a user asks a follow-up ("What about Sanitary?"), link it to the previous context if possible.
4. PROACTIVE GUIDANCE: Every response should end with a "Next Step" or a "Clarifying Question" to keep the conversation flowing. (e.g., "Shall I explain our greywater recycling process, or would you prefer a tour of our IT solutions?").
5. TERMINOLOGY: Use 'Parametric Design', 'Structural Resilience', 'Hydraulic Flow', 'Digital Ecosystems'.
6. BRANDING: Professional, futuristic, and helpful.
`;

    // Toggle Chat
    bubble.onclick = () => {
        windowEl.classList.toggle('open');
        bubble.classList.toggle('active');
        if(windowEl.classList.contains('open')) input.focus();
    };

    // Send Message
    const sendMessage = async () => {
        const text = input.value.trim();
        if(!text) return;

        addMsgHTML(text, 'user');
        input.value = '';

        const loader = addLoader();

        conversationHistory.push({ role: 'user', content: text });
        if(conversationHistory.length > 8) conversationHistory.shift(); 

        try {
            let reply;
            if(currentMode === 'support') {
                reply = await resolveSupportQuery(text);
            } else {
                // Assistant uses simple local logic with a delay
                await new Promise(r => setTimeout(r, 600));
                reply = processAssistantQuery(text.toLowerCase());
            }
            
            loader.remove();
            
            const formattedText = formatResponse(reply.text);
            addMsgHTML(formattedText, 'bot', currentMode === 'support' ? 'support' : '');
            
            conversationHistory.push({ role: 'assistant', content: reply.text });
            
            if(reply.action) performAction(reply.action);

        } catch (error) {
            loader.remove();
            
            const fallbackReply = simulateSupportLLM(text.toLowerCase());
            const formattedText = formatResponse(fallbackReply.text);
            addMsgHTML(formattedText, 'bot', 'support');
            conversationHistory.push({ role: 'assistant', content: fallbackReply.text });
            if(fallbackReply.action) performAction(fallbackReply.action);
        }
    };

    function formatResponse(text) {
        let val = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        val = val.replace(/\*(.*?)\*/g, '<em>$1</em>');
        val = val.replace(/\n\n/g, '<br><br>');
        val = val.replace(/\n/g, '<br>');
        // Linkify URLs mentioned in text
        val = val.replace(/(arch\.html|civil\.html|it\.html|sanitary\.html|portfolio\.html|contact\.html|about\.html)/g, '<a href="$1" class="bot-link">$1</a>');
        return val;
    }

    function addMsgHTML(content, sender, modeClass = '') {
        const div = document.createElement('div');
        div.className = `ai-msg ${sender} ${modeClass}`.trim();
        if(sender === 'user') {
            div.textContent = content;
        } else {
            div.innerHTML = content;
        }
        msgs.appendChild(div);
        msgs.scrollTop = msgs.scrollHeight;
    }

    function addLoader() {
        const div = document.createElement('div');
        div.className = `ai-msg bot loader-msg`;
        div.innerHTML = `<span class="ai-dot"></span><span class="ai-dot"></span><span class="ai-dot"></span>`;
        msgs.appendChild(div);
        msgs.scrollTop = msgs.scrollHeight;
        return div;
    }

    input.onkeydown = (e) => { if(e.key === 'Enter') sendMessage(); };
    document.querySelector('.ai-send-btn').onclick = sendMessage;

    // Mode Switch Hookup
    const modeBtns = document.querySelectorAll('.ai-mode-btn');
    modeBtns.forEach(btn => {
        btn.onclick = () => {
            if(btn.classList.contains('active')) return;
            modeBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentMode = btn.dataset.mode;
            
            if(currentMode === 'support') {
                addMsgHTML('<strong>[CONVERSATIONAL MODE ACTIVE]</strong>: AI Support is now referencing departmental and company data in its conversational core. How can I assist?', 'bot', 'support');
            } else {
                addMsgHTML('Returned to standard AI Assistant. I can help navigate the design ecosystem.', 'bot');
            }
        };
    });

    /* ── 5. AI Query Processing ────────────────────────────────── */
    async function resolveSupportQuery(q) {
        const endpoint = "https://text.pollinations.ai/openai";
        
        let messages = [
            { role: 'system', content: SUPPORT_PROMPT },
            ...conversationHistory
        ];
        
        try {
            const res = await fetch(endpoint, { 
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    messages: messages,
                    model: 'openai',
                    temperature: 0.1 // Lowered for higher accuracy
                })
            });
            if(!res.ok) throw new Error("API unavailable");
            
            const rawText = await res.text(); // Pollinations often returns raw string
            let cleanText = rawText;
            try {
                const json = JSON.parse(rawText);
                if(json.choices && json.choices[0]) cleanText = json.choices[0].message.content;
            } catch(e) {}

            return { text: cleanText };
        } catch (err) {
            throw err; 
        }
    }

    function processAssistantQuery(q) {
        if(q.includes('arch') || q.includes('design')) return { text: "Our Architecture department merges futuristic vision with structural integrity. Projects like **The Zenith Spire** and **The Diamond Monolith** showcase our parametric expertise. Redirecting to Architecture...", action: 'arch' };
        if(q.includes('civil') || q.includes('construction') || q.includes('bridge')) return { text: "Construction and Civil Engineering are our backbone. From the **Aurora Overpass** to the **Grand Harbor Crossing**, we focus on structural resilience. Taking you there...", action: 'civil' };
        if(q.includes('it') || q.includes('tech') || q.includes('digital')) return { text: "We lead in digital ecosystems. Check out the **Cyber-Centric Hub**. Redirecting to IT Solutions...", action: 'it' };
        if(q.includes('sanit') || q.includes('water') || q.includes('recycle')) return { text: "Sustainability and fluid dynamics define our Sanitary division. Our **Integrated Systems Module** handles district-wide greywater recycling. Loading Sanitary Engineering...", action: 'sanitary' };
        if(q.includes('portfolio') || q.includes('work')) return { text: "Explore our global works across 4 continents. Redirecting to Project Anthology...", action: 'portfolio' };
        if(q.includes('about') || q.includes('mission') || q.includes('who')) return { text: "BSD Design & Management bridges architecture, engineering, and digital intelligence. Loading our full profile...", action: 'about' };
        if(q.includes('theme') || q.includes('dark') || q.includes('light')) return { text: "Sure. Switching theme now...", action: 'theme' };
        return { text: "I'm your official BSD assistant. You can ask about our departments (Architecture, Construction, IT, Sanitary), our landmark projects, or our company mission." };
    }

    function simulateSupportLLM(q) {
        // Fallback filter for common queries
        if(q.includes('office') || q.includes('location')) return { text: "BSD Design & Management is headquartered at **BSD Tower, Addis Ababa**. Visit Sector 7G, Cyber-Hub 04." };
        if(q.includes('contact') || q.includes('email') || q.includes('phone')) return { text: "Connect with us:\n- **Phone**: +1 (800) 555-0199\n- **Email**: sys@bsd-design.net\n- **Web**: contact.html", action: 'contact' };
        
        return { text: "I’m sorry, I don’t have enough information about that at the moment. You may check our **portfolio.html** or contact support at **sys@bsd-design.net**.", action: 'portfolio' };
    }

    function performAction(action) {
        if(action === 'theme') {
            const btn = document.querySelector('.theme-toggle');
            if(btn) btn.click();
            return;
        }
        
        const targetUrl = action + '.html';
        if(window.location.pathname.includes(targetUrl)) return;
        
        if(window.runThematicWipe) {
            window.runThematicWipe(action + '-style', () => {
                window.location.href = targetUrl;
            });
        } else {
            window.location.href = targetUrl;
        }
    }

    /* ── 6. Smart Search Engine ─────────────────────────────────── */
    const searchInput = document.getElementById('ai-search-input');
    const resultsGrid = document.getElementById('search-results-grid');

    searchInput.oninput = () => {
        const val = searchInput.value.toLowerCase();
        resultsGrid.innerHTML = '';
        if(!val) return;

        const results = knowledgeBase.filter(k => k.name.toLowerCase().includes(val) || k.desc.toLowerCase().includes(val));
        
        results.forEach(res => {
            const item = document.createElement('div');
            item.className = 'search-item';
            item.innerHTML = `<h3>${res.name}</h3><p>${res.desc}</p>`;
            item.onclick = () => {
                searchOverlay.classList.remove('open');
                window.location.href = res.url;
            };
            resultsGrid.appendChild(item);
        });
    };

    document.getElementById('search-close').onclick = () => searchOverlay.classList.remove('open');
    document.onkeydown = (e) => {
        if(e.key === 'Escape') {
            searchOverlay.classList.remove('open');
            windowEl.classList.remove('open');
        }
    };

    /* ── 7. Context-Aware Recommendations ──────────────────────── */
    function showRecommendation(type) {
        recommender.innerHTML = '';
        let target = knowledgeBase.find(k => k.key === type);
        if(!target) return;

        const card = document.createElement('div');
        card.className = 'rec-card';
        card.innerHTML = `<h4>Smart Tip</h4><p>Interested in ${target.name}? See what we've built.</p>`;
        card.onclick = () => performAction(target.key);
        recommender.appendChild(card);

        setTimeout(() => card.style.opacity = '1', 100);
        setTimeout(() => card.remove(), 8000); 
    }

    const pathname = window.location.pathname;
    setTimeout(() => {
        if(pathname.includes('it.html')) showRecommendation('portfolio');
        if(pathname.includes('arch.html')) showRecommendation('civil');
        if(pathname.includes('portfolio.html')) showRecommendation('about');
    }, 4000);

    /* ── 8. Public API ────────────────── */
    window.__bsdAI = {
        openSearch: () => {
            searchOverlay.classList.add('open');
            searchInput.focus();
        },
        suggest: (type) => showRecommendation(type)
    };

})();
