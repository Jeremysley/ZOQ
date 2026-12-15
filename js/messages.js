/**
 * ZOQ Direct Collaboration Messaging & Inbox Drawer
 * Grounded in ZOQ Team Handbook Chapters 06, 09, 10 ("Inbox interface", "Interact — ... and message")
 */

(function initZoqMessages() {
  const CONVERSATIONS_KEY = 'zoq_conversations';

  const DEFAULT_CONVERSATIONS = [
    {
      id: 'thread_marcus',
      contact: {
        id: 'usr_marcus',
        name: 'Marcus Vance',
        username: 'marcus_v',
        role: 'Developer',
        headline: 'Lead Architect @ ZeroTrace • Rust & Cryptography',
        avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
        avatarBg: 'avatar-bg-indigo',
        initials: 'MV',
        online: true
      },
      unread: false,
      messages: [
        {
          id: 'm_1',
          sender: 'contact',
          text: 'Hey Elena! Saw the updates on your token architecture. Our ZeroTrace auth client circuits are ready for integration.',
          time: '2h ago',
          timestamp: Date.now() - 1000 * 60 * 120
        },
        {
          id: 'm_2',
          sender: 'self',
          text: "That's fantastic Marcus. How is the proof latency looking in the browser with WebAssembly?",
          time: '1h ago',
          timestamp: Date.now() - 1000 * 60 * 60
        },
        {
          id: 'm_3',
          sender: 'contact',
          text: 'Down to ~38ms on average! Let me know when you want to plug it into the canvas.',
          time: '30m ago',
          timestamp: Date.now() - 1000 * 60 * 30
        }
      ]
    },
    {
      id: 'thread_devon',
      contact: {
        id: 'usr_devon',
        name: 'Devon Vance',
        username: 'devon_v',
        role: 'Systems Engineer',
        headline: 'High-performance graphics & WebGPU shaders engine builder',
        avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
        avatarBg: 'avatar-bg-indigo',
        initials: 'DV',
        online: true
      },
      unread: true,
      messages: [
        {
          id: 'm_4',
          sender: 'contact',
          text: "Hey Elena! Sent you a collaboration invite for Spatial Canvas 3D. I've built compute shaders for Three.js node graphs before.",
          time: '3h ago',
          timestamp: Date.now() - 1000 * 60 * 180
        },
        {
          id: 'm_5',
          sender: 'self',
          text: 'Hey Devon, thanks for reaching out! We are definitely looking for someone to optimize the particle compute passes.',
          time: '2h ago',
          timestamp: Date.now() - 1000 * 60 * 120
        },
        {
          id: 'm_6',
          sender: 'contact',
          text: 'Awesome, let me know where I can review the repo and shader specifications!',
          time: '15m ago',
          timestamp: Date.now() - 1000 * 60 * 15
        }
      ]
    },
    {
      id: 'thread_chloe',
      contact: {
        id: 'usr_chloe',
        name: 'Chloe Dupont',
        username: 'chloedupont',
        role: 'Designer',
        headline: 'Staff Design Systems Architect • WebGPU / Spatial UI',
        avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
        avatarBg: 'avatar-bg-violet',
        initials: 'CD',
        online: false
      },
      unread: false,
      messages: [
        {
          id: 'm_7',
          sender: 'contact',
          text: 'Elena, the glass tokens v2 contrast ratios in dark mode look super clean. Great refinement!',
          time: '1d ago',
          timestamp: Date.now() - 1000 * 60 * 1440
        },
        {
          id: 'm_8',
          sender: 'self',
          text: 'Thanks Chloe! Really appreciate your feedback on the blur scales.',
          time: '1d ago',
          timestamp: Date.now() - 1000 * 60 * 1400
        }
      ]
    }
  ];

  // Storage
  function getConversations() {
    try {
      const stored = JSON.parse(localStorage.getItem(CONVERSATIONS_KEY));
      return stored && Array.isArray(stored) && stored.length ? stored : DEFAULT_CONVERSATIONS;
    } catch {
      return DEFAULT_CONVERSATIONS;
    }
  }

  function saveConversations(convs) {
    localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(convs));
    syncUnreadBadge();
  }

  function getUnreadCount() {
    const convs = getConversations();
    return convs.filter(c => c.unread).length;
  }

  // Toast
  function showToast(message) {
    let toast = document.getElementById('zoqToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'zoqToast';
      toast.className = 'zoq-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('visible');
    setTimeout(() => toast.classList.remove('visible'), 3200);
  }

  // DOM Elements
  let launcherEl = null;
  let drawerEl = null;
  let activeThreadId = 'thread_marcus';

  function buildMessengerDOM() {
    if (document.getElementById('zoqMessagesDrawer')) return;

    // 1. Floating Launcher Pill
    launcherEl = document.createElement('button');
    launcherEl.id = 'zoqMessagesLauncher';
    launcherEl.className = 'zoq-messages-launcher';
    launcherEl.setAttribute('aria-label', 'Open Direct Collaboration Messages');
    launcherEl.innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
      </svg>
      <span>Messages</span>
      <span class="zoq-messages-launcher-badge" id="zoqMessagesBadge" style="display: none;">0</span>
    `;

    launcherEl.addEventListener('click', toggleDrawer);
    document.body.appendChild(launcherEl);

    // 2. Expanded Drawer
    drawerEl = document.createElement('div');
    drawerEl.id = 'zoqMessagesDrawer';
    drawerEl.className = 'zoq-messages-drawer';
    drawerEl.setAttribute('role', 'dialog');
    drawerEl.setAttribute('aria-label', 'Collaboration Messenger');

    drawerEl.innerHTML = `
      <!-- Header -->
      <div class="messages-drawer-header">
        <div class="messages-header-contact" id="msgHeaderContact">
          <!-- Rendered dynamically -->
        </div>
        <div class="messages-header-actions">
          <button type="button" class="messages-action-btn" id="msgMinimizeBtn" title="Minimize">—</button>
          <button type="button" class="messages-action-btn" id="msgCloseBtn" title="Close">×</button>
        </div>
      </div>

      <!-- Thread Selector Tabs -->
      <div class="messages-thread-selector" id="msgThreadSelector">
        <!-- Rendered dynamically -->
      </div>

      <!-- Messages Log -->
      <div class="messages-log-container" id="msgLogContainer">
        <!-- Rendered dynamically -->
      </div>

      <!-- Composer Footer -->
      <div class="messages-composer-footer">
        <input type="text" class="messages-input" id="msgInput" placeholder="Write a collaboration message..." autocomplete="off">
        <button type="button" class="messages-send-btn" id="msgSendBtn" aria-label="Send message">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <line x1="22" y1="2" x2="11" y2="13"></line>
            <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
          </svg>
        </button>
      </div>
    `;

    document.body.appendChild(drawerEl);

    // Event listeners
    drawerEl.querySelector('#msgMinimizeBtn').addEventListener('click', closeDrawer);
    drawerEl.querySelector('#msgCloseBtn').addEventListener('click', closeDrawer);

    const input = drawerEl.querySelector('#msgInput');
    const sendBtn = drawerEl.querySelector('#msgSendBtn');

    function handleSend() {
      const text = input.value.trim();
      if (!text) return;
      sendMessage(activeThreadId, text);
      input.value = '';
    }

    sendBtn.addEventListener('click', handleSend);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleSend();
    });

    syncUnreadBadge();
  }

  function toggleDrawer() {
    if (!drawerEl) buildMessengerDOM();
    const isActive = drawerEl.classList.contains('active');
    if (isActive) {
      closeDrawer();
    } else {
      openDrawer();
    }
  }

  function openDrawer(threadId = null) {
    if (!drawerEl) buildMessengerDOM();
    if (threadId) activeThreadId = threadId;

    drawerEl.classList.add('active');
    renderActiveThread();
    setTimeout(() => {
      const input = drawerEl.querySelector('#msgInput');
      if (input) input.focus();
    }, 100);
  }

  function closeDrawer() {
    if (!drawerEl) return;
    drawerEl.classList.remove('active');
  }

  function syncUnreadBadge() {
    const unread = getUnreadCount();
    const badge = document.getElementById('zoqMessagesBadge');
    if (badge) {
      if (unread > 0) {
        badge.textContent = unread;
        badge.style.display = 'inline-block';
      } else {
        badge.style.display = 'none';
      }
    }
  }

  function renderActiveThread() {
    if (!drawerEl) return;
    const convs = getConversations();
    let currentConv = convs.find(c => c.id === activeThreadId);
    if (!currentConv && convs.length > 0) {
      currentConv = convs[0];
      activeThreadId = currentConv.id;
    }
    if (!currentConv) return;

    // Mark as read
    if (currentConv.unread) {
      currentConv.unread = false;
      saveConversations(convs);
    }

    // 1. Render Header Contact
    const headerContact = drawerEl.querySelector('#msgHeaderContact');
    headerContact.innerHTML = `
      <div class="messages-contact-avatar">
        ${currentConv.contact.avatarUrl ? `<img src="${currentConv.contact.avatarUrl}" alt="${currentConv.contact.name}">` : `<div class="avatar-ph ${currentConv.contact.avatarBg || 'avatar-bg-indigo'}">${currentConv.contact.initials}</div>`}
        ${currentConv.contact.online ? `<span class="messages-online-dot" title="Online"></span>` : ''}
      </div>
      <div class="messages-contact-info">
        <h4>${currentConv.contact.name}</h4>
        <span>@${currentConv.contact.username} • ${currentConv.contact.online ? 'Online' : 'Active 1h ago'}</span>
      </div>
    `;

    // 2. Render Thread Selector
    const selector = drawerEl.querySelector('#msgThreadSelector');
    selector.innerHTML = '';
    convs.forEach(c => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `messages-thread-chip ${c.id === activeThreadId ? 'active' : ''}`;
      chip.innerHTML = `
        <span>${c.contact.name.split(' ')[0]}</span>
        ${c.unread ? `<span style="width:6px; height:6px; border-radius:50%; background:var(--zoq-primary);"></span>` : ''}
      `;
      chip.addEventListener('click', () => {
        activeThreadId = c.id;
        renderActiveThread();
      });
      selector.appendChild(chip);
    });

    // 3. Render Message Log
    const log = drawerEl.querySelector('#msgLogContainer');
    log.innerHTML = '';

    currentConv.messages.forEach(m => {
      const bubbleWrap = document.createElement('div');
      bubbleWrap.className = `msg-bubble-wrap ${m.sender === 'self' ? 'outgoing' : 'incoming'}`;
      bubbleWrap.innerHTML = `
        <div class="msg-bubble">${m.text}</div>
        <span class="msg-timestamp">${m.time}</span>
      `;
      log.appendChild(bubbleWrap);
    });

    // Scroll to bottom
    log.scrollTop = log.scrollHeight;
  }

  function sendMessage(threadId, text) {
    const convs = getConversations();
    const currentConv = convs.find(c => c.id === threadId);
    if (!currentConv) return;

    const newMsg = {
      id: 'm_' + Date.now(),
      sender: 'self',
      text: text,
      time: 'Just now',
      timestamp: Date.now()
    };

    currentConv.messages.push(newMsg);
    saveConversations(convs);
    renderActiveThread();

    // Trigger intelligent simulated reply after 1.2s
    simulateContactReply(currentConv, text);
  }

  function simulateContactReply(conv, userPrompt) {
    const log = drawerEl.querySelector('#msgLogContainer');
    if (!log) return;

    // Add typing indicator
    const typingEl = document.createElement('div');
    typingEl.className = 'msg-typing-indicator';
    typingEl.id = 'msgTypingIndicator';
    typingEl.innerHTML = `
      <div class="msg-typing-dot"></div>
      <div class="msg-typing-dot"></div>
      <div class="msg-typing-dot"></div>
    `;
    log.appendChild(typingEl);
    log.scrollTop = log.scrollHeight;

    setTimeout(() => {
      const indicator = document.getElementById('msgTypingIndicator');
      if (indicator) indicator.remove();

      // Determine contextual response
      let replyText = `Thanks for the message! Let's definitely collaborate on this.`;
      const p = userPrompt.toLowerCase();

      if (conv.contact.name.includes('Marcus')) {
        if (p.includes('latency') || p.includes('circuit') || p.includes('zerotrace') || p.includes('proof')) {
          replyText = `The WASM verification circuits are compiled and verified on local testnet. I'll drop the contract address in our thread!`;
        } else {
          replyText = `Sounds great Elena! I'm pushing the latest ZeroTrace crate update now. Let's sync on the integration.`;
        }
      } else if (conv.contact.name.includes('Devon')) {
        if (p.includes('shader') || p.includes('webgpu') || p.includes('canvas')) {
          replyText = `Awesome! I'll fork the Spatial Canvas branch and implement the compute passes for node layout tomorrow.`;
        } else {
          replyText = `Got it! Really excited to contribute to this part of the ecosystem.`;
        }
      } else if (conv.contact.name.includes('Chloe')) {
        replyText = `Let me check the dark mode tokens against WCAG AAA contrast today and I'll send over the updated palette!`;
      }

      const replyMsg = {
        id: 'm_reply_' + Date.now(),
        sender: 'contact',
        text: replyText,
        time: 'Just now',
        timestamp: Date.now()
      };

      conv.messages.push(replyMsg);
      saveConversations(getConversations());
      renderActiveThread();
      showToast(`New message from ${conv.contact.name}`);
    }, 1300);
  }

  // Open thread directly with specific user by username or id
  function sendMessageToUser(targetIdentifier, initialDraft = '') {
    const convs = getConversations();
    let thread = convs.find(c => 
      c.contact.id === targetIdentifier || 
      c.contact.username === targetIdentifier ||
      c.contact.name.toLowerCase().includes(targetIdentifier.toLowerCase())
    );

    if (!thread) {
      // Create new thread for this user
      thread = {
        id: 'thread_' + Date.now(),
        contact: {
          id: 'usr_' + Date.now(),
          name: targetIdentifier,
          username: targetIdentifier.toLowerCase().replace(/\s+/g, '_'),
          role: 'Builder',
          headline: 'Collaborator in the ZOQ Network',
          avatarUrl: null,
          avatarBg: 'avatar-bg-cyan',
          initials: targetIdentifier.slice(0, 2).toUpperCase(),
          online: true
        },
        unread: false,
        messages: []
      };
      convs.unshift(thread);
      saveConversations(convs);
    }

    activeThreadId = thread.id;
    openDrawer(thread.id);

    if (initialDraft) {
      setTimeout(() => {
        const input = drawerEl.querySelector('#msgInput');
        if (input) {
          input.value = initialDraft;
          input.focus();
        }
      }, 150);
    }
  }

  // Auto-init on DOM ready
  document.addEventListener('DOMContentLoaded', () => {
    buildMessengerDOM();

    // Wire any external message buttons
    document.querySelectorAll('[data-action="message-user"]').forEach(btn => {
      btn.addEventListener('click', () => {
        const userId = btn.getAttribute('data-user-id') || btn.getAttribute('data-username');
        if (userId) sendMessageToUser(userId);
      });
    });
  });

  // Expose Global API
  window.zoqMessages = {
    openDrawer,
    closeDrawer,
    toggleDrawer,
    sendMessageToUser,
    getConversations
  };
})();
