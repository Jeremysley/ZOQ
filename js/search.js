/**
 * ZOQ Global Omnibar Search
 * Spotlight / Command Palette Overlay for entire ecosystem
 * Grounded in ZOQ Team Handbook Chapters 06, 08, 09, 10
 */

(function initZoqGlobalSearch() {
  const RECENT_SEARCHES_KEY = 'zoq_recent_searches';

  // Master Ecosystem Index
  const SEARCH_INDEX = {
    builders: [
      {
        id: 'usr_marcus',
        name: 'Marcus Vance',
        username: 'marcus_v',
        role: 'Developer',
        badge: 'Developer',
        headline: 'Lead Architect @ ZeroTrace • Rust & Cryptography',
        skills: ['Rust', 'ZeroKnowledge', 'Distributed Systems'],
        avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
        avatarInitials: 'MV',
        avatarBg: 'avatar-bg-indigo',
        url: 'profile.html?u=marcus_v'
      },
      {
        id: 'usr_chloe',
        name: 'Chloe Dupont',
        username: 'chloedupont',
        role: 'Designer',
        badge: 'Designer',
        headline: 'Staff Design Systems Architect • WebGPU / Spatial UI',
        skills: ['Figma', 'UI/UX', 'Design Tokens', 'Three.js'],
        avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
        avatarInitials: 'CD',
        avatarBg: 'avatar-bg-violet',
        url: 'profile.html?u=chloedupont'
      },
      {
        id: 'usr_kai',
        name: 'Kai Tanaka',
        username: 'kaitanaka',
        role: 'Researcher',
        badge: 'Researcher',
        headline: 'Robotics & Embodied AI Lead • Edge Computing',
        skills: ['PyTorch', 'ROS', 'Reinforcement Learning'],
        avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
        avatarInitials: 'KT',
        avatarBg: 'avatar-bg-cyan',
        url: 'profile.html?u=kaitanaka'
      },
      {
        id: 'usr_devon',
        name: 'Devon Vance',
        username: 'devon_v',
        role: 'Developer',
        badge: 'Developer',
        headline: 'High-performance graphics & WebGPU shaders engine builder',
        skills: ['WebGPU', 'Rust', 'Three.js', 'Wasm'],
        avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
        avatarInitials: 'DV',
        avatarBg: 'avatar-bg-indigo',
        url: 'profile.html?u=devon_v'
      },
      {
        id: 'usr_sophia',
        name: 'Sophia Lin',
        username: 'sophialin',
        role: 'Researcher',
        badge: 'Researcher',
        headline: 'Agentic synthesis loops & genomic variant calibration benchmarks',
        skills: ['Genomics', 'Multi-Agent', 'BioInformatics', 'Python'],
        avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
        avatarInitials: 'SL',
        avatarBg: 'avatar-bg-emerald',
        url: 'profile.html?u=sophialin'
      },
      {
        id: 'usr_alex',
        name: 'Alex Rivera',
        username: 'alexrivera',
        role: 'Developer',
        badge: 'Developer',
        headline: 'Distributed Systems & Database Architect • Raft consensus engine',
        skills: ['Go', 'Distributed DB', 'Kubernetes', 'Raft'],
        avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
        avatarInitials: 'AR',
        avatarBg: 'avatar-bg-indigo',
        url: 'connections.html?tab=suggested'
      },
      {
        id: 'usr_zara',
        name: 'Zara Ahmed',
        username: 'zara_a',
        role: 'Founder',
        badge: 'Founder',
        headline: 'AI Product Founder • Scaled autonomous agent pipelines',
        skills: ['Product Strategy', 'LLMs', 'Vector DBs', 'System Design'],
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        avatarInitials: 'ZA',
        avatarBg: 'avatar-bg-violet',
        url: 'connections.html?tab=suggested'
      },
      {
        id: 'usr_maya',
        name: 'Maya Patel',
        username: 'mayapatel',
        role: 'Designer',
        badge: 'Designer',
        headline: 'Spatial Computing & Generative Design • Crafting future human interfaces',
        skills: ['Blender', 'Spline', 'Three.js', 'Design Systems'],
        avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
        avatarInitials: 'MP',
        avatarBg: 'avatar-bg-rose',
        url: 'connections.html?tab=suggested'
      },
      {
        id: 'usr_tariq',
        name: 'Tariq Al-Mansoor',
        username: 'tariq_m',
        role: 'Developer',
        badge: 'Developer',
        headline: 'Hardware & Edge AI Engineer • Robotics and embedded Linux',
        skills: ['C++', 'RTOS', 'Embedded Linux', 'Computer Vision'],
        avatarUrl: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&auto=format&fit=crop&q=80',
        avatarInitials: 'TM',
        avatarBg: 'avatar-bg-cyan',
        url: 'connections.html?tab=suggested'
      },
      {
        id: 'usr_elena',
        name: 'Elena Rostova',
        username: 'elena_rostova',
        role: 'Designer',
        badge: 'Designer',
        headline: 'Product architect & design systems lead • UI Kit & spatial canvases',
        skills: ['Design Systems', 'TypeScript', 'UI/UX', 'Three.js'],
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        avatarInitials: 'ER',
        avatarBg: 'avatar-bg-indigo',
        url: 'profile.html'
      }
    ],

    projects: [
      {
        id: 'proj_zerotrace',
        title: 'ZeroTrace Auth',
        category: 'Privacy Protocol',
        badge: 'LIVE',
        desc: 'Zero-knowledge client authentication protocol with sub-50ms verification proofs.',
        tech: ['Rust', 'ZK-SNARKs', 'Wasm'],
        owner: 'Marcus Vance',
        url: 'dashboard.html'
      },
      {
        id: 'proj_spatial',
        title: 'Spatial Canvas 3D',
        category: 'Interactive Graphics',
        badge: 'IN DEVELOPMENT',
        desc: 'An open-source interactive 3D spatial node canvas for exploring complex tech graphs.',
        tech: ['Three.js', 'WebGPU', 'TypeScript'],
        owner: 'Elena Rostova',
        url: 'dashboard.html'
      },
      {
        id: 'proj_tokens',
        title: 'Zoq Design Tokens & UI Kit',
        category: 'Design System',
        badge: 'ACTIVE',
        desc: 'A component library and token architecture for open collaboration platforms.',
        tech: ['Figma', 'TypeScript', 'TailwindCSS'],
        owner: 'Elena Rostova',
        url: 'profile.html'
      },
      {
        id: 'proj_alphagenome',
        title: 'AlphaGenome Engine',
        category: 'BioInformatics',
        badge: 'CONCEPT',
        desc: 'Multi-agent deep biological sequence variant scoring and protein calibration.',
        tech: ['PyTorch', 'Python', 'BioInformatics'],
        owner: 'Sophia Lin',
        url: 'dashboard.html'
      },
      {
        id: 'proj_hyperion',
        title: 'Hyperion Micro-VM',
        category: 'Systems Infrastructure',
        badge: 'RESEARCH',
        desc: 'Sub-millisecond lightweight isolation runtime for secure agentic execution sandboxes.',
        tech: ['Rust', 'KVM', 'Linux'],
        owner: 'Alex Rivera',
        url: 'index.html#projects'
      }
    ],

    posts: [
      {
        id: 'post_01',
        title: 'ZeroTrace Auth v1.0 Deployed on Testnet',
        badge: 'Milestone',
        desc: 'Deployed sub-50ms client verification proofs with offline session support.',
        author: 'Marcus Vance',
        url: 'dashboard.html'
      },
      {
        id: 'post_02',
        title: 'Looking for WebGPU / Three.js Developer',
        badge: 'Collaboration',
        desc: 'Partnering on Spatial Canvas 3D shader compute pipeline and interactive node canvas.',
        author: 'Elena Rostova',
        url: 'dashboard.html'
      },
      {
        id: 'post_03',
        title: 'Multi-Agent Synthesis Loops for Variant Calibration',
        badge: 'Idea',
        desc: 'Exploring agent debate loops over synthetic genomic variant benchmarking datasets.',
        author: 'Sophia Lin',
        url: 'dashboard.html'
      }
    ],

    opportunities: [
      {
        id: 'opp_01',
        title: '$25k Open Source Builder Fellowship 2026',
        badge: 'Fellowship',
        category: 'Grant',
        desc: 'Non-dilutive ecosystem grants for builders creating public good protocols.',
        sponsor: 'Zoq Ecosystem',
        url: 'index.html#opportunities'
      },
      {
        id: 'opp_02',
        title: 'Spatial Canvas 3D WebGPU Lead',
        badge: 'Co-Founder Role',
        category: 'Collaboration',
        desc: 'Technical co-builder role focusing on WebGPU shader graphs and 3D spatial rendering.',
        sponsor: 'Elena Rostova',
        url: 'index.html#opportunities'
      },
      {
        id: 'opp_03',
        title: 'Zero-Knowledge Security Audit Bounty',
        badge: 'Bounty',
        category: 'Security',
        desc: '$5,000 bounty pool for testing circuit constraints and verifying cryptographic proofs.',
        sponsor: 'ZeroTrace Labs',
        url: 'index.html#opportunities'
      }
    ]
  };

  // Recent Searches Helper
  function getRecentSearches() {
    try {
      return JSON.parse(localStorage.getItem(RECENT_SEARCHES_KEY)) || [
        'WebGPU',
        'Marcus Vance',
        'ZeroTrace',
        'Design Tokens'
      ];
    } catch {
      return ['WebGPU', 'ZeroTrace'];
    }
  }

  function saveRecentSearch(query) {
    if (!query || !query.trim()) return;
    const clean = query.trim();
    let recents = getRecentSearches().filter(q => q.toLowerCase() !== clean.toLowerCase());
    recents.unshift(clean);
    if (recents.length > 8) recents = recents.slice(0, 8);
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(recents));
  }

  function deleteRecentSearch(query) {
    let recents = getRecentSearches().filter(q => q !== query);
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(recents));
  }

  // Inject Global Search Modal Structure
  let backdropEl = null;
  let inputEl = null;
  let resultsEl = null;
  let clearBtn = null;
  let activeCategory = 'all';
  let selectedIndex = -1;
  let currentResultItems = [];

  function createSearchModal() {
    if (document.getElementById('zoqGlobalSearchModal')) return;

    backdropEl = document.createElement('div');
    backdropEl.id = 'zoqGlobalSearchModal';
    backdropEl.className = 'zoq-search-backdrop';
    backdropEl.setAttribute('role', 'dialog');
    backdropEl.setAttribute('aria-modal', 'true');
    backdropEl.setAttribute('aria-label', 'Global Ecosystem Search');

    backdropEl.innerHTML = `
      <div class="zoq-search-modal">
        <div class="zoq-search-input-wrap">
          <svg class="zoq-search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input type="text" id="zoqOmniSearchInput" class="zoq-search-input" placeholder="Search builders, projects, milestones, opportunities..." autocomplete="off" spellcheck="false">
          <button type="button" id="zoqOmniSearchClear" class="zoq-search-clear-btn" aria-label="Clear query">×</button>
          <kbd class="zoq-search-esc-hint">ESC</kbd>
        </div>

        <div class="zoq-search-chips-row">
          <button type="button" class="zoq-search-chip active" data-filter="all">All</button>
          <button type="button" class="zoq-search-chip" data-filter="builders">Builders</button>
          <button type="button" class="zoq-search-chip" data-filter="projects">Projects</button>
          <button type="button" class="zoq-search-chip" data-filter="posts">Milestones & Posts</button>
          <button type="button" class="zoq-search-chip" data-filter="opportunities">Opportunities</button>
        </div>

        <div id="zoqOmniSearchResults" class="zoq-search-results">
          <!-- Rendered dynamically -->
        </div>

        <div class="zoq-search-footer">
          <div class="zoq-search-shortcuts">
            <span><kbd>↑</kbd> <kbd>↓</kbd> navigate</span>
            <span><kbd>↵</kbd> select</span>
            <span><kbd>esc</kbd> close</span>
          </div>
          <div>
            <span>Press <kbd>/</kbd> or <kbd>⌘K</kbd> anywhere</span>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(backdropEl);

    inputEl = backdropEl.querySelector('#zoqOmniSearchInput');
    resultsEl = backdropEl.querySelector('#zoqOmniSearchResults');
    clearBtn = backdropEl.querySelector('#zoqOmniSearchClear');

    // Backdrop dismissal
    backdropEl.addEventListener('click', (e) => {
      if (e.target === backdropEl) {
        closeSearch();
      }
    });

    // Input listeners
    inputEl.addEventListener('input', () => {
      const q = inputEl.value;
      clearBtn.style.display = q ? 'block' : 'none';
      selectedIndex = -1;
      performSearch(q);
    });

    clearBtn.addEventListener('click', () => {
      inputEl.value = '';
      clearBtn.style.display = 'none';
      selectedIndex = -1;
      inputEl.focus();
      renderDefaultOrRecent();
    });

    // Filter Chips
    const chips = backdropEl.querySelectorAll('.zoq-search-chip');
    chips.forEach(chip => {
      chip.addEventListener('click', () => {
        chips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        activeCategory = chip.getAttribute('data-filter') || 'all';
        selectedIndex = -1;
        performSearch(inputEl.value);
      });
    });

    // Keyboard navigation
    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        moveSelection(1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        moveSelection(-1);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        triggerSelection();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeSearch();
      }
    });
  }

  function moveSelection(direction) {
    if (!currentResultItems.length) return;
    selectedIndex += direction;
    if (selectedIndex >= currentResultItems.length) selectedIndex = 0;
    if (selectedIndex < 0) selectedIndex = currentResultItems.length - 1;

    currentResultItems.forEach((el, idx) => {
      if (idx === selectedIndex) {
        el.classList.add('selected');
        el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      } else {
        el.classList.remove('selected');
      }
    });
  }

  function triggerSelection() {
    if (selectedIndex >= 0 && selectedIndex < currentResultItems.length) {
      const el = currentResultItems[selectedIndex];
      const url = el.getAttribute('data-url');
      const query = inputEl.value.trim();
      if (query) saveRecentSearch(query);
      if (url) {
        window.location.href = url;
      }
    } else if (inputEl.value.trim()) {
      saveRecentSearch(inputEl.value.trim());
      // Default to first match if any
      if (currentResultItems.length > 0) {
        const url = currentResultItems[0].getAttribute('data-url');
        if (url) window.location.href = url;
      }
    }
  }

  function openSearch(initialQuery = '') {
    createSearchModal();
    backdropEl.classList.add('active');
    document.body.style.overflow = 'hidden';

    if (initialQuery) {
      inputEl.value = initialQuery;
      clearBtn.style.display = 'block';
      performSearch(initialQuery);
    } else {
      inputEl.value = '';
      clearBtn.style.display = 'none';
      renderDefaultOrRecent();
    }

    setTimeout(() => inputEl.focus(), 50);
  }

  function closeSearch() {
    if (!backdropEl) return;
    backdropEl.classList.remove('active');
    document.body.style.overflow = '';
  }

  function renderDefaultOrRecent() {
    resultsEl.innerHTML = '';
    currentResultItems = [];
    selectedIndex = -1;

    const recents = getRecentSearches();

    let html = `
      <div class="zoq-search-group">
        <div class="zoq-search-group-title">
          <span>Recent Searches</span>
          <button type="button" id="zoqClearAllRecentsBtn" style="background:none; border:none; color:var(--text-muted); font-size:0.7rem; cursor:pointer;">Clear All</button>
        </div>
    `;

    if (recents.length === 0) {
      html += `<div style="padding: 0.75rem 1.25rem; font-size: 0.8rem; color: var(--text-muted);">No recent searches. Start typing to discover ecosystem builders, projects, and opportunities.</div>`;
    } else {
      recents.forEach(q => {
        html += `
          <div class="zoq-search-recent-item" data-query="${q}">
            <div class="zoq-search-recent-item-left">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
              <span>${q}</span>
            </div>
            <button type="button" class="zoq-search-recent-del" data-del="${q}" aria-label="Remove recent">×</button>
          </div>
        `;
      });
    }

    html += `</div>`;

    // Featured Discovery Quick Links
    html += `
      <div class="zoq-search-group" style="border-top: 1px solid var(--border-subtle); margin-top: 0.5rem;">
        <div class="zoq-search-group-title">
          <span>Popular Ecosystem Topics</span>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; padding: 0.5rem 1.25rem 1rem;">
          <button type="button" class="zoq-search-chip" data-quick="WebGPU">⚡ WebGPU & 3D</button>
          <button type="button" class="zoq-search-chip" data-quick="ZeroKnowledge">🔐 ZeroKnowledge & Rust</button>
          <button type="button" class="zoq-search-chip" data-quick="Design Tokens">🎨 Design Tokens</button>
          <button type="button" class="zoq-search-chip" data-quick="Fellowship">🎯 Fellowships</button>
          <button type="button" class="zoq-search-chip" data-quick="Robotics">🤖 Robotics AI</button>
        </div>
      </div>
    `;

    resultsEl.innerHTML = html;

    // Wire recent clicks
    resultsEl.querySelectorAll('.zoq-search-recent-item').forEach(item => {
      item.addEventListener('click', (e) => {
        if (e.target.closest('.zoq-search-recent-del')) return;
        const q = item.getAttribute('data-query');
        inputEl.value = q;
        clearBtn.style.display = 'block';
        performSearch(q);
      });
    });

    resultsEl.querySelectorAll('.zoq-search-recent-del').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteRecentSearch(btn.getAttribute('data-del'));
        renderDefaultOrRecent();
      });
    });

    const clearAllBtn = resultsEl.querySelector('#zoqClearAllRecentsBtn');
    if (clearAllBtn) {
      clearAllBtn.addEventListener('click', () => {
        localStorage.removeItem(RECENT_SEARCHES_KEY);
        renderDefaultOrRecent();
      });
    }

    resultsEl.querySelectorAll('[data-quick]').forEach(btn => {
      btn.addEventListener('click', () => {
        const q = btn.getAttribute('data-quick');
        inputEl.value = q;
        clearBtn.style.display = 'block';
        performSearch(q);
      });
    });
  }

  function performSearch(query) {
    const q = (query || '').toLowerCase().trim();
    if (!q) {
      renderDefaultOrRecent();
      return;
    }

    resultsEl.innerHTML = '';
    currentResultItems = [];
    selectedIndex = -1;

    let totalMatches = 0;

    // Filter Builders
    const matchingBuilders = (activeCategory === 'all' || activeCategory === 'builders')
      ? SEARCH_INDEX.builders.filter(b => 
          b.name.toLowerCase().includes(q) ||
          b.username.toLowerCase().includes(q) ||
          b.role.toLowerCase().includes(q) ||
          b.headline.toLowerCase().includes(q) ||
          b.skills.some(s => s.toLowerCase().includes(q))
        )
      : [];

    // Filter Projects
    const matchingProjects = (activeCategory === 'all' || activeCategory === 'projects')
      ? SEARCH_INDEX.projects.filter(p => 
          p.title.toLowerCase().includes(q) ||
          p.desc.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.tech.some(t => t.toLowerCase().includes(q))
        )
      : [];

    // Filter Posts
    const matchingPosts = (activeCategory === 'all' || activeCategory === 'posts')
      ? SEARCH_INDEX.posts.filter(p => 
          p.title.toLowerCase().includes(q) ||
          p.desc.toLowerCase().includes(q) ||
          p.badge.toLowerCase().includes(q) ||
          p.author.toLowerCase().includes(q)
        )
      : [];

    // Filter Opportunities
    const matchingOpportunities = (activeCategory === 'all' || activeCategory === 'opportunities')
      ? SEARCH_INDEX.opportunities.filter(o => 
          o.title.toLowerCase().includes(q) ||
          o.desc.toLowerCase().includes(q) ||
          o.category.toLowerCase().includes(q) ||
          o.badge.toLowerCase().includes(q)
        )
      : [];

    totalMatches = matchingBuilders.length + matchingProjects.length + matchingPosts.length + matchingOpportunities.length;

    if (totalMatches === 0) {
      resultsEl.innerHTML = `
        <div class="zoq-search-empty">
          <div class="zoq-search-empty-icon">🔍</div>
          <h5>No matches found for "${query}"</h5>
          <p>Try searching for "Rust", "WebGPU", "Design Tokens", or peer builder names like "Marcus".</p>
        </div>
      `;
      return;
    }

    // Render Builders Group
    if (matchingBuilders.length > 0) {
      const group = document.createElement('div');
      group.className = 'zoq-search-group';
      group.innerHTML = `
        <div class="zoq-search-group-title">
          <span>Builders & Peer Tech Minds</span>
          <span class="zoq-search-group-count">${matchingBuilders.length}</span>
        </div>
      `;
      matchingBuilders.forEach(b => {
        const item = document.createElement('a');
        item.className = 'zoq-search-item';
        item.href = b.url;
        item.setAttribute('data-url', b.url);

        const avatarHtml = b.avatarUrl
          ? `<img src="${b.avatarUrl}" alt="${b.name}">`
          : `<span>${b.avatarInitials}</span>`;

        item.innerHTML = `
          <div class="zoq-search-item-avatar ${b.avatarBg || 'avatar-bg-indigo'}">
            ${avatarHtml}
          </div>
          <div class="zoq-search-item-body">
            <div class="zoq-search-item-title-row">
              <span class="zoq-search-item-title">${b.name}</span>
              <span class="zoq-search-item-badge">${b.badge}</span>
            </div>
            <div class="zoq-search-item-desc">${b.headline}</div>
          </div>
          <span class="zoq-search-item-meta">@${b.username}</span>
        `;
        group.appendChild(item);
        currentResultItems.push(item);
      });
      resultsEl.appendChild(group);
    }

    // Render Projects Group
    if (matchingProjects.length > 0) {
      const group = document.createElement('div');
      group.className = 'zoq-search-group';
      group.innerHTML = `
        <div class="zoq-search-group-title">
          <span>Projects & Repositories</span>
          <span class="zoq-search-group-count">${matchingProjects.length}</span>
        </div>
      `;
      matchingProjects.forEach(p => {
        const item = document.createElement('a');
        item.className = 'zoq-search-item';
        item.href = p.url;
        item.setAttribute('data-url', p.url);

        item.innerHTML = `
          <div class="zoq-search-item-icon">🚀</div>
          <div class="zoq-search-item-body">
            <div class="zoq-search-item-title-row">
              <span class="zoq-search-item-title">${p.title}</span>
              <span class="zoq-search-item-badge">${p.badge}</span>
            </div>
            <div class="zoq-search-item-desc">${p.desc}</div>
          </div>
          <span class="zoq-search-item-meta">${p.tech[0]}</span>
        `;
        group.appendChild(item);
        currentResultItems.push(item);
      });
      resultsEl.appendChild(group);
    }

    // Render Posts & Milestones Group
    if (matchingPosts.length > 0) {
      const group = document.createElement('div');
      group.className = 'zoq-search-group';
      group.innerHTML = `
        <div class="zoq-search-group-title">
          <span>Milestones & Community Updates</span>
          <span class="zoq-search-group-count">${matchingPosts.length}</span>
        </div>
      `;
      matchingPosts.forEach(post => {
        const item = document.createElement('a');
        item.className = 'zoq-search-item';
        item.href = post.url;
        item.setAttribute('data-url', post.url);

        item.innerHTML = `
          <div class="zoq-search-item-icon">💬</div>
          <div class="zoq-search-item-body">
            <div class="zoq-search-item-title-row">
              <span class="zoq-search-item-title">${post.title}</span>
              <span class="zoq-search-item-badge">${post.badge}</span>
            </div>
            <div class="zoq-search-item-desc">${post.desc}</div>
          </div>
          <span class="zoq-search-item-meta">${post.author}</span>
        `;
        group.appendChild(item);
        currentResultItems.push(item);
      });
      resultsEl.appendChild(group);
    }

    // Render Opportunities Group
    if (matchingOpportunities.length > 0) {
      const group = document.createElement('div');
      group.className = 'zoq-search-group';
      group.innerHTML = `
        <div class="zoq-search-group-title">
          <span>Grants & Opportunities</span>
          <span class="zoq-search-group-count">${matchingOpportunities.length}</span>
        </div>
      `;
      matchingOpportunities.forEach(opp => {
        const item = document.createElement('a');
        item.className = 'zoq-search-item';
        item.href = opp.url;
        item.setAttribute('data-url', opp.url);

        item.innerHTML = `
          <div class="zoq-search-item-icon">🎯</div>
          <div class="zoq-search-item-body">
            <div class="zoq-search-item-title-row">
              <span class="zoq-search-item-title">${opp.title}</span>
              <span class="zoq-search-item-badge">${opp.badge}</span>
            </div>
            <div class="zoq-search-item-desc">${opp.desc}</div>
          </div>
          <span class="zoq-search-item-meta">${opp.sponsor}</span>
        `;
        group.appendChild(item);
        currentResultItems.push(item);
      });
      resultsEl.appendChild(group);
    }
  }

  // Keyboard Shortcuts Hook
  document.addEventListener('keydown', (e) => {
    const isEditing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName);

    // Cmd+K or Ctrl+K
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (backdropEl && backdropEl.classList.contains('active')) {
        closeSearch();
      } else {
        openSearch();
      }
      return;
    }

    // '/' key when not focused in another input
    if (e.key === '/' && !isEditing) {
      e.preventDefault();
      openSearch();
      return;
    }

    // Esc closes search
    if (e.key === 'Escape' && backdropEl && backdropEl.classList.contains('active')) {
      e.preventDefault();
      closeSearch();
    }
  });

  // Attach to existing search inputs on pages as triggers
  document.addEventListener('DOMContentLoaded', () => {
    const existingSearchInputs = document.querySelectorAll('#dashSearchInput, .dash-search-input, .global-search-trigger');
    existingSearchInputs.forEach(input => {
      input.addEventListener('focus', (e) => {
        e.preventDefault();
        input.blur();
        openSearch(input.value);
      });
      input.addEventListener('click', (e) => {
        e.preventDefault();
        openSearch(input.value);
      });
    });
  });

  // Expose API
  window.zoqSearch = {
    open: openSearch,
    close: closeSearch,
    getIndex: () => SEARCH_INDEX
  };
})();
