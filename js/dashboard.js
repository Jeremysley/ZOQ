/**
 * ZOQ Logged-in Home Dashboard Controller
 * Grounded in ZOQ Team Handbook Chapters 08, 09, 10
 * Manages Navigation, Feed Stream, Post Composer, Suggested People,
 * Suggested Projects, Notifications Flyout, and Quick Actions.
 */

(function initZoqDashboard() {
  const USERS_KEY = 'zoq_users';
  const SESSION_KEY = 'zoq_session';
  const FEED_KEY = 'zoq_feed_posts';
  const NOTIFS_KEY = 'zoq_notifications';

  // Seed default community posts
  const DEFAULT_POSTS = [
    {
      id: 'post_01',
      author: {
        name: 'Marcus Vance',
        username: 'marcus_v',
        avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
        avatarInitials: 'MV',
        role: 'Developer'
      },
      type: 'Milestone',
      content: 'Just deployed ZeroTrace Auth v1.0 on testnet! 🚀\nZero-knowledge client session proofs with local state persistence and sub-50ms verification. Telemetry benchmarks look incredible — latency dropped by 64% under load.',
      image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&auto=format&fit=crop&q=80',
      attachment: {
        title: 'ZeroTrace Auth • Distributed Privacy Protocol',
        desc: 'Zero-knowledge client authentication for decentralized collaboration apps.',
        stage: 'Live'
      },
      likesCount: 24,
      liked: false,
      repostsCount: 6,
      comments: [
        {
          id: 'c_01',
          author: { name: 'Sophia Lin', username: 'sophialin', avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80', initials: 'SL' },
          text: 'Incredible work on the proof latency reduction! Are the circuit keys hosted on IPFS?',
          timestamp: '1h ago'
        },
        {
          id: 'c_02',
          author: { name: 'Elena Rostova', username: 'elena_rostova', avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80', initials: 'ER' },
          text: 'The token architecture looks super clean. Let’s integrate this into Spatial Canvas!',
          timestamp: '45m ago'
        }
      ],
      timestamp: '2h ago'
    },
    {
      id: 'post_02',
      author: {
        name: 'Elena Rostova',
        username: 'elena_rostova',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        avatarInitials: 'ER',
        role: 'Designer'
      },
      type: 'Collaboration',
      content: 'Looking for a WebGPU / Three.js developer to partner on Spatial Canvas 3D. We have the full interactive node topology and shader designs ready in Figma. Let’s build it!',
      image: null,
      attachment: {
        title: 'Spatial Canvas 3D • Graph Topology Explorer',
        desc: 'An open-source interactive 3D spatial node canvas for tech networks.',
        stage: 'In Development'
      },
      likesCount: 38,
      liked: false,
      repostsCount: 4,
      comments: [
        {
          id: 'c_03',
          author: { name: 'Devon Vance', username: 'devon_v', avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80', initials: 'DV' },
          text: 'Sent you a collaboration request! I specialize in WebGPU shaders and compute pipelines.',
          timestamp: '3h ago'
        }
      ],
      timestamp: '4h ago'
    },
    {
      id: 'post_03',
      repostedBy: {
        name: 'Devon Vance',
        username: 'devon_v'
      },
      author: {
        name: 'Sophia Lin',
        username: 'sophialin',
        avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
        avatarInitials: 'SL',
        role: 'Researcher'
      },
      type: 'Idea',
      content: 'What if multi-agent synthesis loops were applied directly to biotechnology variant scoring? Exploring a paper with open benchmarks on synthetic genomic datasets.\n\nKey premise: iterative agent debate produces higher calibration than single-model prediction.',
      image: null,
      attachment: null,
      likesCount: 42,
      liked: false,
      repostsCount: 11,
      comments: [],
      timestamp: '6h ago'
    }
  ];

  // Seed default notifications
  const DEFAULT_NOTIFICATIONS = [
    {
      id: 'notif_01',
      sender: {
        name: 'Devon Vance',
        initials: 'DV',
        avatarBg: 'avatar-bg-indigo'
      },
      text: '<strong>Devon Vance</strong> requested to collaborate on <strong>Spatial Canvas 3D</strong>.',
      time: '15m ago',
      unread: true,
      actionable: true,
      status: 'pending'
    },
    {
      id: 'notif_02',
      sender: {
        name: 'Sophia Lin',
        initials: 'SL',
        avatarBg: 'avatar-bg-emerald'
      },
      text: '<strong>Sophia Lin</strong> liked your project update on <strong>Zoq Design Tokens</strong>.',
      time: '1h ago',
      unread: true,
      actionable: false
    },
    {
      id: 'notif_03',
      sender: {
        name: 'Zoq Grants',
        initials: 'ZG',
        avatarBg: 'avatar-bg-rose'
      },
      text: 'New Grant Opportunity: <strong>$25k Open Source Builder Fellowship 2026</strong> is now open!',
      time: '3h ago',
      unread: true,
      actionable: false
    }
  ];

  // Storage Helpers
  function getSession() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY));
    } catch {
      return null;
    }
  }

  function getUsers() {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    } catch {
      return [];
    }
  }

  function getFeedPosts() {
    try {
      const stored = JSON.parse(localStorage.getItem(FEED_KEY));
      if (!stored || !stored.length) return DEFAULT_POSTS;
      return stored.map(p => {
        const seed = DEFAULT_POSTS.find(d => d.id === p.id);
        if (seed) {
          if (!p.image && seed.image) p.image = seed.image;
          if (p.repostsCount === undefined) p.repostsCount = seed.repostsCount || 0;
          if (!p.repostedBy && seed.repostedBy) p.repostedBy = seed.repostedBy;
        }
        return p;
      });
    } catch {
      return DEFAULT_POSTS;
    }
  }

  function saveFeedPosts(posts) {
    localStorage.setItem(FEED_KEY, JSON.stringify(posts));
  }

  function getNotifications() {
    try {
      const stored = JSON.parse(localStorage.getItem(NOTIFS_KEY));
      return stored && stored.length ? stored : DEFAULT_NOTIFICATIONS;
    } catch {
      return DEFAULT_NOTIFICATIONS;
    }
  }

  function saveNotifications(notifs) {
    localStorage.setItem(NOTIFS_KEY, JSON.stringify(notifs));
  }

  // Toast notification helper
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

  // Active User State
  let currentUser = null;
  let activeFilter = 'All';

  function resolveCurrentUser() {
    const session = getSession();
    if (session) {
      if (session.isOnboarded === false) {
        // Enforce ZOQ Auth Architecture: un-onboarded user must complete onboarding
        window.location.href = 'index.html?action=onboarding';
        return;
      }
      currentUser = session;
    } else {
      const users = getUsers();
      currentUser = users.length > 0 ? users[0] : {
        name: 'Elena Rostova',
        username: 'elena_rostova',
        email: 'demo@zoq.network',
        role: 'Designer',
        craft: 'Designer',
        avatarInitials: 'ER',
        avatarBg: 'avatar-bg-indigo',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        bio: 'Product architect & design systems lead. Crafting intuitive developer interfaces.',
        connectionsCount: 148,
        projectsCount: 3,
        impactScore: 98
      };
    }
  }

  // =========================================================================
  // Render Left Profile Summary
  // =========================================================================
  function renderProfileSummary() {
    if (!currentUser) return;

    const avatarWrap = document.getElementById('dashSummaryAvatar');
    const nameEl = document.getElementById('dashSummaryName');
    const handleEl = document.getElementById('dashSummaryHandle');
    const bioEl = document.getElementById('dashSummaryBio');
    const statConn = document.getElementById('dashStatConn');
    const statProj = document.getElementById('dashStatProj');
    const statCraft = document.getElementById('dashStatCraft');
    const profileLink = document.getElementById('dashSummaryProfileLink');
    const navAvatar = document.getElementById('dashNavAvatar');
    const composerAvatar = document.getElementById('dashComposerAvatar');

    const initials = currentUser.avatarInitials || (currentUser.name ? currentUser.name.split(' ').map(p => p[0]).join('').slice(0, 2) : 'Z').toUpperCase();

    // Summary Avatar
    if (avatarWrap) {
      if (currentUser.avatarUrl) {
        avatarWrap.innerHTML = `<img src="${currentUser.avatarUrl}" alt="${currentUser.name}">`;
      } else {
        avatarWrap.innerHTML = `<div class="summary-initials">${initials}</div>`;
      }
      const beacon = document.createElement('span');
      beacon.className = 'summary-status-beacon';
      beacon.title = 'Active Builder';
      avatarWrap.appendChild(beacon);
    }

    // Nav Avatar
    if (navAvatar) {
      if (currentUser.avatarUrl) {
        navAvatar.innerHTML = `<img src="${currentUser.avatarUrl}" alt="${currentUser.name}">`;
      } else {
        navAvatar.textContent = initials;
      }
    }

    // Composer Avatar
    if (composerAvatar) {
      if (currentUser.avatarUrl) {
        composerAvatar.innerHTML = `<img src="${currentUser.avatarUrl}" alt="${currentUser.name}">`;
      } else {
        composerAvatar.innerHTML = `<div class="summary-initials" style="font-size: 0.9rem;">${initials}</div>`;
      }
    }

    if (nameEl) nameEl.textContent = currentUser.name;
    if (handleEl) handleEl.textContent = `@${currentUser.username || currentUser.name.toLowerCase().replace(/\s+/g, '_')}`;
    if (bioEl) bioEl.textContent = currentUser.bio || 'Technology enthusiast building for the future.';
    if (statConn) {
      const netState = window.zoqConnections ? window.zoqConnections.getNetworkState() : null;
      statConn.textContent = netState ? (145 + netState.connections.length) : (currentUser.connectionsCount || 148);
    }
    if (statProj) statProj.textContent = (currentUser.projects && currentUser.projects.length) ? currentUser.projects.length : 3;
    if (statCraft) statCraft.textContent = currentUser.impactScore || 98;

    if (profileLink) {
      const slug = currentUser.username || currentUser.name.toLowerCase().replace(/\s+/g, '_');
      profileLink.href = `profile.html?u=${encodeURIComponent(slug)}`;
    }
  }

  // =========================================================================
  // Feed Lightbox, Skeleton, and State Handlers
  // =========================================================================
  function openLightbox(imageSrc) {
    const modal = document.getElementById('feedLightboxModal');
    const img = document.getElementById('lightboxImage');
    if (modal && img) {
      img.src = imageSrc;
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  }

  function closeLightbox() {
    const modal = document.getElementById('feedLightboxModal');
    if (modal) {
      modal.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  function renderSkeletonStream(count = 3) {
    const streamContainer = document.getElementById('feedStreamList');
    if (!streamContainer) return;
    let html = '';
    for (let i = 0; i < count; i++) {
      html += `
        <div class="feed-skeleton-card">
          <div class="skeleton-header">
            <div class="skeleton-avatar skeleton-shimmer"></div>
            <div class="skeleton-header-text">
              <div class="skeleton-line-title skeleton-shimmer"></div>
              <div class="skeleton-line-sub skeleton-shimmer"></div>
            </div>
            <div class="skeleton-badge skeleton-shimmer"></div>
          </div>
          <div class="skeleton-body">
            <div class="skeleton-line-full skeleton-shimmer"></div>
            <div class="skeleton-line-full skeleton-shimmer"></div>
            <div class="skeleton-line-partial skeleton-shimmer"></div>
          </div>
          ${i === 0 ? '<div class="skeleton-media skeleton-shimmer"></div>' : ''}
          <div class="skeleton-footer skeleton-shimmer"></div>
        </div>
      `;
    }
    streamContainer.innerHTML = html;
  }

  function renderErrorState(message, retryCallback) {
    const streamContainer = document.getElementById('feedStreamList');
    if (!streamContainer) return;
    streamContainer.innerHTML = `
      <div class="feed-error-card">
        <div class="error-state-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
        </div>
        <h4 class="error-state-title">Network Sync Failed</h4>
        <p class="error-state-desc">${message || 'Unable to sync live activity feed. Local network timed out.'}</p>
        <button type="button" id="feedRetryBtn" class="btn btn-primary btn-sm" style="margin-top: 0.4rem;">
          <span>↻ Retry Connection</span>
        </button>
      </div>
    `;

    const retryBtn = document.getElementById('feedRetryBtn');
    if (retryBtn) {
      retryBtn.addEventListener('click', () => {
        renderSkeletonStream(2);
        setTimeout(() => {
          if (typeof retryCallback === 'function') {
            retryCallback();
          } else {
            renderFeedStream();
          }
          showToast('Connection re-established!');
        }, 350);
      });
    }
  }

  function renderEmptyState(reason = 'general') {
    const streamContainer = document.getElementById('feedStreamList');
    if (!streamContainer) return;

    let title = 'No posts in this stream yet';
    let desc = 'Be the first builder to share a milestone, research breakthrough, or collaboration request!';
    let actionHtml = `<button type="button" class="btn btn-primary btn-sm" id="emptyCreatePostBtn">Create First Post</button>`;

    if (activeFilter !== 'All') {
      title = `No ${activeFilter} Found`;
      desc = `There are currently no updates categorized under "${activeFilter}". Reset your filter to see all activity.`;
      actionHtml = `
        <button type="button" class="btn btn-outline btn-sm" id="emptyResetFilterBtn">Reset Filters</button>
        <button type="button" class="btn btn-primary btn-sm" id="emptyCreatePostBtn">Post ${activeFilter.replace(/s$/, '')}</button>
      `;
    } else if (reason === 'search') {
      title = 'No Matching Results';
      desc = 'No posts or builders matched your search keywords. Try adjusting your query or tags.';
      actionHtml = `<button type="button" class="btn btn-primary btn-sm" id="emptyClearSearchBtn">Clear Search</button>`;
    }

    streamContainer.innerHTML = `
      <div class="feed-empty-state">
        <div class="empty-state-icon">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          </svg>
        </div>
        <h4 class="empty-state-title">${title}</h4>
        <p class="empty-state-desc">${desc}</p>
        <div class="empty-state-actions">${actionHtml}</div>
      </div>
    `;

    const resetBtn = document.getElementById('emptyResetFilterBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        activeFilter = 'All';
        document.querySelectorAll('.feed-filter-pill').forEach(p => {
          p.classList.toggle('active', p.getAttribute('data-filter') === 'All');
        });
        renderFeedStream();
      });
    }

    const createBtn = document.getElementById('emptyCreatePostBtn');
    if (createBtn) {
      createBtn.addEventListener('click', () => {
        const composerInput = document.getElementById('dashComposerInput');
        if (composerInput) {
          composerInput.focus();
          composerInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
    }

    const clearSearchBtn = document.getElementById('emptyClearSearchBtn');
    if (clearSearchBtn) {
      clearSearchBtn.addEventListener('click', () => {
        const searchInput = document.getElementById('dashSearchInput');
        if (searchInput) {
          searchInput.value = '';
          searchInput.dispatchEvent(new Event('input'));
        }
      });
    }
  }

  // =========================================================================
  // Render Feed Stream
  // =========================================================================
  function renderFeedStream(customPosts = null) {
    const streamContainer = document.getElementById('feedStreamList');
    if (!streamContainer) return;

    streamContainer.innerHTML = '';
    const posts = customPosts || getFeedPosts();

    // Filter posts
    const filteredPosts = customPosts ? customPosts : posts.filter(post => {
      if (activeFilter === 'All') return true;
      if (activeFilter === 'Milestones') return post.type === 'Milestone';
      if (activeFilter === 'Project Updates') return !!post.attachment;
      if (activeFilter === 'Collaboration Requests') return post.type === 'Collaboration';
      return true;
    });

    if (filteredPosts.length === 0) {
      renderEmptyState(customPosts ? 'search' : 'filter');
      return;
    }

    filteredPosts.forEach(post => {
      const card = document.createElement('div');
      card.className = 'feed-post-card';
      card.setAttribute('data-post-id', post.id);

      let tagClass = 'tag-idea';
      if (post.type === 'Milestone') tagClass = 'tag-milestone';
      if (post.type === 'Collaboration') tagClass = 'tag-collab';

      const avatarHtml = post.author.avatarUrl
        ? `<img src="${post.author.avatarUrl}" alt="${post.author.name}">`
        : (post.author.avatarInitials || 'Z');

      const repostHeaderHtml = post.repostedBy ? `
        <div class="post-repost-header">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M17 1l4 4-4 4"></path><path d="M3 11V9a4 4 0 0 1 4-4h14"></path><path d="M7 23l-4-4 4-4"></path><path d="M21 13v2a4 4 0 0 1-4 4H3"></path>
          </svg>
          <span><strong>${post.repostedBy.name}</strong> reposted</span>
        </div>
      ` : '';

      const mediaHtml = post.image ? `
        <div class="post-media-container" title="Click to enlarge image">
          <img src="${post.image}" alt="Post image attachment">
          <span class="post-media-badge">🔍 Zoom</span>
        </div>
      ` : '';

      const attachmentHtml = post.attachment ? `
        <div class="post-project-attachment">
          <div class="attach-info">
            <h4>${post.attachment.title}</h4>
            <p>${post.attachment.desc}</p>
          </div>
          <span class="badge badge-emerald">${post.attachment.stage}</span>
        </div>
      ` : '';

      const commentsHtml = (post.comments || []).map(c => {
        const cAuthor = (typeof c.author === 'object' && c.author) ? c.author : { name: typeof c.author === 'string' ? c.author : 'Builder', username: 'builder', initials: 'B' };
        const authorName = cAuthor.name || 'Builder';
        const initials = cAuthor.initials || authorName.slice(0, 2).toUpperCase();
        const avatarInside = cAuthor.avatarUrl ? `<img src="${cAuthor.avatarUrl}" alt="${authorName}">` : initials;
        return `
          <div class="comment-node-rich">
            <div class="comment-avatar-small avatar-bg-indigo">${avatarInside}</div>
            <div class="comment-content-wrap">
              <div class="comment-author-row">
                <span class="comment-author-name">${authorName}</span>
                <span class="comment-timestamp">${c.timestamp || 'Just now'}</span>
              </div>
              <p class="comment-text-body">${c.text}</p>
            </div>
          </div>
        `;
      }).join('');

      card.innerHTML = `
        ${repostHeaderHtml}

        <div class="post-header">
          <div class="post-author-cluster">
            <div class="post-avatar avatar-bg-indigo">${avatarHtml}</div>
            <div>
              <h4 class="post-author-name">${post.author.name}</h4>
              <p class="post-author-meta">@${post.author.username} • ${post.timestamp}</p>
            </div>
          </div>
          <span class="post-type-tag ${tagClass}">${post.type}</span>
        </div>

        <div class="post-body-text">${post.content}</div>

        ${mediaHtml}
        ${attachmentHtml}

        <div class="post-engagement-bar">
          <button type="button" class="engage-btn like-btn ${post.liked ? 'liked' : ''}" title="Like this post">
            <span>${post.liked ? '❤️' : '🤍'}</span>
            <span class="like-count">${post.likesCount || 0}</span>
          </button>

          <button type="button" class="engage-btn comment-btn" title="View discussion">
            <span>💬</span>
            <span class="comment-count">${(post.comments || []).length}</span>
          </button>

          <!-- Repost Dropdown Wrap -->
          <div class="post-action-dropdown-wrap">
            <button type="button" class="engage-btn repost-btn" title="Repost or Quote">
              <span>🔁</span>
              <span class="repost-count">${post.repostsCount || 0}</span>
            </button>
            <div class="post-action-dropdown-menu">
              <button type="button" class="dropdown-action-item quick-repost-action">
                <span>🔁</span>
                <span>Quick Repost</span>
              </button>
              <button type="button" class="dropdown-action-item quote-post-action">
                <span>💬</span>
                <span>Quote Post</span>
              </button>
            </div>
          </div>

          <button type="button" class="engage-btn share-btn" title="Share permalink">
            <span>🔄</span>
            <span>Share</span>
          </button>

          ${post.type === 'Collaboration' ? `
            <button type="button" class="engage-btn collaborate-action">
              <span>🤝 Apply to Collaborate</span>
            </button>
          ` : ''}
        </div>

        <!-- Expandable Comments Thread -->
        <div class="post-comments-container">
          <div class="comments-list">${commentsHtml}</div>
          <form class="comment-input-row" novalidate>
            <input type="text" placeholder="Write a constructive response...">
            <button type="submit" class="btn btn-primary btn-sm">Reply</button>
          </form>
        </div>
      `;

      // Event: Lightbox Image Click
      if (post.image) {
        const mediaWrap = card.querySelector('.post-media-container');
        if (mediaWrap) {
          mediaWrap.addEventListener('click', () => openLightbox(post.image));
        }
      }

      // Event: Like Toggle with optimistic animation
      const likeBtn = card.querySelector('.like-btn');
      if (likeBtn) {
        likeBtn.addEventListener('click', () => {
          post.liked = !post.liked;
          post.likesCount = (post.likesCount || 0) + (post.liked ? 1 : -1);
          likeBtn.classList.toggle('liked', post.liked);
          likeBtn.querySelector('span:first-child').textContent = post.liked ? '❤️' : '🤍';
          likeBtn.querySelector('.like-count').textContent = post.likesCount;
          saveFeedPosts(posts);
        });
      }

      // Event: Comment Toggle & Add
      const commentBtn = card.querySelector('.comment-btn');
      const commentsContainer = card.querySelector('.post-comments-container');
      const commentForm = card.querySelector('.comment-input-row');

      if (commentBtn && commentsContainer) {
        commentBtn.addEventListener('click', () => {
          commentsContainer.classList.toggle('open');
          if (commentsContainer.classList.contains('open')) {
            const input = commentsContainer.querySelector('input');
            if (input) input.focus();
          }
        });
      }

      if (commentForm) {
        commentForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const input = commentForm.querySelector('input');
          const val = input.value.trim();
          if (!val) return;

          if (!post.comments) post.comments = [];
          post.comments.push({
            id: 'c_' + Date.now(),
            author: {
              name: currentUser ? currentUser.name : 'Elena Rostova',
              username: currentUser ? (currentUser.username || 'builder') : 'elena_rostova',
              avatarUrl: currentUser ? currentUser.avatarUrl : null,
              initials: currentUser ? currentUser.avatarInitials : 'ER'
            },
            text: val,
            timestamp: 'Just now'
          });

          saveFeedPosts(posts);
          input.value = '';
          renderFeedStream();
          showToast('Comment published to thread!');
        });
      }

      // Event: Repost Actions
      const repostBtn = card.querySelector('.repost-btn');
      const repostMenu = card.querySelector('.post-action-dropdown-menu');
      const quickRepostAction = card.querySelector('.quick-repost-action');
      const quotePostAction = card.querySelector('.quote-post-action');

      if (repostBtn && repostMenu) {
        repostBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          // Close other open menus
          document.querySelectorAll('.post-action-dropdown-menu').forEach(m => {
            if (m !== repostMenu) m.classList.remove('active');
          });
          repostMenu.classList.toggle('active');
        });

        document.addEventListener('click', () => {
          repostMenu.classList.remove('active');
        });
      }

      if (quickRepostAction) {
        quickRepostAction.addEventListener('click', (e) => {
          e.stopPropagation();
          repostMenu.classList.remove('active');
          post.repostsCount = (post.repostsCount || 0) + 1;

          const repostedPost = {
            id: 'repost_' + Date.now(),
            repostedBy: {
              name: currentUser ? currentUser.name : 'Elena Rostova',
              username: currentUser ? (currentUser.username || 'builder') : 'elena_rostova'
            },
            author: { ...post.author },
            type: post.type,
            content: post.content,
            image: post.image || null,
            attachment: post.attachment || null,
            likesCount: 0,
            liked: false,
            repostsCount: 0,
            comments: [],
            timestamp: 'Just now'
          };

          posts.unshift(repostedPost);
          saveFeedPosts(posts);
          renderFeedStream();
          showToast(`Reposted update by ${post.author.name}!`);
        });
      }

      if (quotePostAction) {
        quotePostAction.addEventListener('click', (e) => {
          e.stopPropagation();
          repostMenu.classList.remove('active');
          const composerInput = document.getElementById('dashComposerInput');
          if (composerInput) {
            composerInput.value = `“${post.content.slice(0, 110)}...” — @${post.author.username}\n\n`;
            composerInput.focus();
            composerInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
            showToast('Quoting post in composer');
          }
        });
      }

      // Event: Share Permalink
      const shareBtn = card.querySelector('.share-btn');
      if (shareBtn) {
        shareBtn.addEventListener('click', () => {
          const permalink = `${window.location.origin}${window.location.pathname}?post=${post.id}`;
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(permalink).catch(() => {});
          }
          showToast(`Post permalink copied to clipboard!`);
        });
      }

      // Event: Collaborate
      const collabBtn = card.querySelector('.collaborate-action');
      if (collabBtn) {
        collabBtn.addEventListener('click', () => {
          showToast(`Collaboration interest submitted to ${post.author.name}!`);
        });
      }

      streamContainer.appendChild(card);
    });
  }

  // =========================================================================
  // Post Composer Controller (Text & Image Attachments)
  // =========================================================================
  let composerSelectedTag = 'Milestone';
  let composerAttachedImage = null;

  function initComposer() {
    const composerForm = document.getElementById('dashComposerForm');
    const composerInput = document.getElementById('dashComposerInput');
    const tagChips = document.querySelectorAll('.composer-tag-chip');
    const attachImgBtn = document.getElementById('composerAttachImgBtn');
    const imageInput = document.getElementById('composerImageInput');
    const previewWrap = document.getElementById('composerImagePreviewWrap');
    const previewImg = document.getElementById('composerImagePreview');
    const removeImgBtn = document.getElementById('composerRemoveImgBtn');

    tagChips.forEach(chip => {
      chip.addEventListener('click', () => {
        tagChips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        composerSelectedTag = chip.getAttribute('data-tag') || 'Milestone';
      });
    });

    // Image file attachment
    if (attachImgBtn && imageInput) {
      attachImgBtn.addEventListener('click', () => imageInput.click());

      imageInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
          composerAttachedImage = event.target.result;
          if (previewImg) previewImg.src = composerAttachedImage;
          if (previewWrap) previewWrap.classList.add('visible');
          showToast('Image attached to draft');
        };
        reader.readAsDataURL(file);
      });
    }

    // Remove image attachment
    if (removeImgBtn) {
      removeImgBtn.addEventListener('click', () => {
        composerAttachedImage = null;
        if (imageInput) imageInput.value = '';
        if (previewImg) previewImg.src = '';
        if (previewWrap) previewWrap.classList.remove('visible');
      });
    }

    if (composerForm) {
      composerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const content = composerInput.value.trim();
        if (!content && !composerAttachedImage) return;

        const posts = getFeedPosts();
        const newPost = {
          id: 'post_' + Date.now(),
          author: {
            name: currentUser ? currentUser.name : 'Elena Rostova',
            username: currentUser ? (currentUser.username || 'builder') : 'elena_rostova',
            avatarUrl: currentUser ? currentUser.avatarUrl : null,
            avatarInitials: currentUser ? currentUser.avatarInitials : 'ER',
            role: currentUser ? (currentUser.role || currentUser.craft || 'Developer') : 'Designer'
          },
          type: composerSelectedTag,
          content: content,
          image: composerAttachedImage || null,
          attachment: null,
          likesCount: 0,
          liked: false,
          repostsCount: 0,
          comments: [],
          timestamp: 'Just now'
        };

        posts.unshift(newPost);
        saveFeedPosts(posts);

        // Reset composer
        composerInput.value = '';
        composerAttachedImage = null;
        if (imageInput) imageInput.value = '';
        if (previewImg) previewImg.src = '';
        if (previewWrap) previewWrap.classList.remove('visible');

        renderFeedStream();
        showToast('Update shared to the Zoq Network!');
      });
    }
  }

  // =========================================================================
  // Render Suggested People & Projects
  // =========================================================================
  const SUGGESTED_PEOPLE = [
    {
      id: 'usr_sug_01',
      name: 'Devon Vance',
      username: 'devon_v',
      craft: 'Systems Engineer',
      reason: 'Specializes in WebGPU & Rust',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
    },
    {
      id: 'usr_sug_02',
      name: 'Sophia Lin',
      username: 'sophialin',
      craft: 'AI Researcher',
      reason: 'Building agentic benchmark models',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80'
    },
    {
      id: 'usr_sug_03',
      name: 'Alex Rivera',
      username: 'arivera_ai',
      craft: 'Founder',
      reason: 'Seeking technical co-founder',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80'
    }
  ];

  function renderSuggestedPeople() {
    const container = document.getElementById('suggestedPeopleList');
    if (!container) return;

    container.innerHTML = '';
    const netState = window.zoqConnections ? window.zoqConnections.getNetworkState() : null;
    const suggestedList = netState ? netState.suggestedBuilders.slice(0, 3) : SUGGESTED_PEOPLE;

    suggestedList.forEach(person => {
      const status = window.zoqConnections ? window.zoqConnections.getConnectionStatus(person.id) : 'none';
      const item = document.createElement('div');
      item.className = 'suggested-person-item';

      let btnLabel = '+ Connect';
      let btnClass = 'btn-primary';
      if (status === 'connected') {
        btnLabel = '✓ Connected';
        btnClass = 'btn-outline';
      } else if (status === 'outgoing') {
        btnLabel = '⏳ Requested';
        btnClass = 'btn-glass';
      }

      item.innerHTML = `
        <div class="person-info-group">
          <div class="person-avatar">
            <img src="${person.avatarUrl || person.avatar}" alt="${person.name}">
          </div>
          <div class="person-name-box">
            <h5>${person.name}</h5>
            <p>${person.craft} • ${person.reason || 'Active Builder'}</p>
          </div>
        </div>
        <button type="button" class="btn ${btnClass} btn-sm connect-suggested-btn">
          ${btnLabel}
        </button>
      `;

      const btn = item.querySelector('.connect-suggested-btn');
      btn.addEventListener('click', () => {
        if (!window.zoqConnections) return;
        if (status === 'connected') {
          window.zoqConnections.removeConnection(person.id);
        } else if (status === 'outgoing') {
          window.zoqConnections.cancelConnectionRequest(person.id);
        } else {
          window.zoqConnections.sendConnectionRequest(person, 'Saw your profile on the dashboard, let’s connect!');
        }
        renderSuggestedPeople();
        renderProfileSummary();
      });

      container.appendChild(item);
    });
  }

  const SUGGESTED_PROJECTS = [
    {
      id: 'proj_sug_01',
      title: 'NeuralCanvas',
      stage: 'Live',
      desc: 'Collaborative generative design canvas with real-time multi-agent inference.',
      roleNeeded: 'Seeking Systems Engineer'
    },
    {
      id: 'proj_sug_02',
      title: 'BioPulse Lab',
      stage: 'In Dev',
      desc: 'Decentralized biomedical literature discovery and variant prediction toolkit.',
      roleNeeded: 'Seeking ML Researcher'
    },
    {
      id: 'proj_sug_03',
      title: 'ZeroTrace Auth',
      stage: 'MVP',
      desc: 'Zero-knowledge proof authentication library for edge and web runtimes.',
      roleNeeded: 'Seeking Frontend Designer'
    }
  ];

  function renderSuggestedProjects() {
    const container = document.getElementById('suggestedProjectsList');
    if (!container) return;

    container.innerHTML = '';

    SUGGESTED_PROJECTS.forEach(proj => {
      const item = document.createElement('div');
      item.className = 'suggested-project-item';

      item.innerHTML = `
        <div class="proj-item-top">
          <h5>${proj.title}</h5>
          <span class="badge badge-sm badge-emerald">${proj.stage}</span>
        </div>
        <p class="proj-item-desc">${proj.desc}</p>
        <div class="proj-item-bottom">
          <span class="proj-role-needed">${proj.roleNeeded}</span>
          <button type="button" class="btn btn-glass btn-sm join-project-btn">
            Apply / Join
          </button>
        </div>
      `;

      const joinBtn = item.querySelector('.join-project-btn');
      joinBtn.addEventListener('click', () => {
        showToast(`Collaboration application submitted to ${proj.title}!`);
      });

      container.appendChild(item);
    });
  }

  // =========================================================================
  // Notifications Flyout Controller
  // =========================================================================
  function renderNotifications() {
    if (window.zoqNotifications) {
      const flyout = document.getElementById('notificationsFlyout');
      if (flyout) window.zoqNotifications.renderNotificationsFlyout(flyout);
      window.zoqNotifications.syncBadgeCounters();
      return;
    }
    const list = document.getElementById('notifList');
    const badge = document.getElementById('dashBellBadge');
    if (!list) return;

    list.innerHTML = '';
    const notifs = getNotifications();
    const unreadCount = notifs.filter(n => n.unread).length;

    if (badge) {
      if (unreadCount > 0) {
        badge.textContent = unreadCount;
        badge.style.display = 'flex';
      } else {
        badge.style.display = 'none';
      }
    }

    if (notifs.length === 0) {
      list.innerHTML = '<div style="padding: 2rem; text-align: center; color: var(--text-muted); font-size: 0.85rem;">You\'re all caught up. New activity will show up here.</div>';
      return;
    }

    notifs.forEach(n => {
      const item = document.createElement('div');
      item.className = `notif-item ${n.unread ? 'unread' : ''}`;

      const actionsHtml = (n.actionable && n.status === 'pending') ? `
        <div class="notif-actions">
          <button type="button" class="btn btn-primary btn-sm accept-notif-btn">Accept</button>
          <button type="button" class="btn btn-glass btn-sm decline-notif-btn">Decline</button>
        </div>
      ` : (n.status === 'accepted' ? `<span class="badge badge-emerald badge-sm" style="margin-top: 0.35rem; display: inline-block;">Accepted</span>` : '');

      item.innerHTML = `
        <div class="notif-avatar ${n.sender.avatarBg || 'avatar-bg-indigo'}">${n.sender.initials}</div>
        <div class="notif-content">
          <p class="notif-text">${n.text}</p>
          <span class="notif-time">${n.time}</span>
          ${actionsHtml}
        </div>
      `;

      const acceptBtn = item.querySelector('.accept-notif-btn');
      if (acceptBtn) {
        acceptBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          n.status = 'accepted';
          n.unread = false;
          saveNotifications(notifs);
          if (window.zoqConnections) {
            window.zoqConnections.acceptConnectionRequest('req_01');
          }
          renderNotifications();
          showToast(`Collaboration accepted with ${n.sender.name}!`);
        });
      }

      const declineBtn = item.querySelector('.decline-notif-btn');
      if (declineBtn) {
        declineBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          n.status = 'declined';
          n.unread = false;
          saveNotifications(notifs);
          renderNotifications();
          showToast(`Request dismissed.`);
        });
      }

      item.addEventListener('click', () => {
        n.unread = false;
        saveNotifications(notifs);
        renderNotifications();
      });

      list.appendChild(item);
    });
  }

  // =========================================================================
  // Quick Actions & Modals
  // =========================================================================
  function initQuickActions() {
    // 1. Launch Project Action
    const launchBtn = document.getElementById('actionLaunchProj');
    if (launchBtn) {
      launchBtn.addEventListener('click', () => {
        const modal = document.getElementById('dashAddProjectModal');
        if (modal) {
          modal.classList.add('active');
          document.body.style.overflow = 'hidden';
        }
      });
    }

    // 2. Post Idea Action
    const postIdeaBtn = document.getElementById('actionPostIdea');
    const composerInput = document.getElementById('dashComposerInput');
    if (postIdeaBtn && composerInput) {
      postIdeaBtn.addEventListener('click', () => {
        // Switch composer tag to Idea
        document.querySelectorAll('.composer-tag-chip').forEach(c => {
          c.classList.remove('active');
          if (c.getAttribute('data-tag') === 'Idea') c.classList.add('active');
        });
        composerSelectedTag = 'Idea';
        composerInput.focus();
        composerInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        showToast('Idea mode activated in composer');
      });
    }

    // 3. Request Collaborator Action
    const reqCollabBtn = document.getElementById('actionReqCollab');
    if (reqCollabBtn && composerInput) {
      reqCollabBtn.addEventListener('click', () => {
        document.querySelectorAll('.composer-tag-chip').forEach(c => {
          c.classList.remove('active');
          if (c.getAttribute('data-tag') === 'Collaboration') c.classList.add('active');
        });
        composerSelectedTag = 'Collaboration';
        composerInput.placeholder = 'Describe the role and project you need collaborators for...';
        composerInput.focus();
        composerInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        showToast('Collaboration request mode activated');
      });
    }

    // Add Project Modal Close & Form
    const modalClose = document.getElementById('dashAddProjCloseBtn');
    const modalBackdrop = document.querySelector('#dashAddProjectModal .modal-backdrop');
    const modal = document.getElementById('dashAddProjectModal');
    const projForm = document.getElementById('dashNewProjectForm');

    function closeAddProjModal() {
      if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
      }
    }

    if (modalClose) modalClose.addEventListener('click', closeAddProjModal);
    if (modalBackdrop) modalBackdrop.addEventListener('click', closeAddProjModal);

    if (projForm) {
      projForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = document.getElementById('dashProjTitle').value.trim();
        const stage = document.getElementById('dashProjStage').value;
        const desc = document.getElementById('dashProjDesc').value.trim();

        if (!title) return;

        // Automatically share as a new project update post in the feed!
        const posts = getFeedPosts();
        posts.unshift({
          id: 'post_' + Date.now(),
          author: {
            name: currentUser ? currentUser.name : 'Elena Rostova',
            username: currentUser ? (currentUser.username || 'builder') : 'elena_rostova',
            avatarUrl: currentUser ? currentUser.avatarUrl : null,
            avatarInitials: currentUser ? currentUser.avatarInitials : 'ER',
            role: currentUser ? (currentUser.role || 'Developer') : 'Designer'
          },
          type: 'Milestone',
          content: `Just registered a new initiative on Zoq: ${title}! Seeking teammates and builders to collaborate.`,
          attachment: {
            title: title,
            desc: desc,
            stage: stage
          },
          likesCount: 1,
          liked: true,
          comments: [],
          timestamp: 'Just now'
        });

        saveFeedPosts(posts);
        closeAddProjModal();
        projForm.reset();
        renderFeedStream();
        showToast(`Project "${title}" registered and published to Network feed!`);
      });
    }
  }

  // =========================================================================
  // DOM Initialization & Bindings
  // =========================================================================
  document.addEventListener('DOMContentLoaded', () => {
    resolveCurrentUser();
    renderProfileSummary();
    renderFeedStream();
    initComposer();
    renderSuggestedPeople();
    renderSuggestedProjects();
    renderNotifications();
    initQuickActions();

    // Filter pills click
    document.querySelectorAll('.feed-filter-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('.feed-filter-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        activeFilter = pill.getAttribute('data-filter') || 'All';
        renderFeedStream();
      });
    });

    // Notifications Flyout Toggle
    const bellBtn = document.getElementById('dashBellBtn');
    const notifFlyout = document.getElementById('notificationsFlyout');
    const markReadBtn = document.getElementById('notifMarkReadBtn');

    // Notifications Flyout Toggle (Fallback only if window.zoqNotifications is not loaded)
    if (!window.zoqNotifications && bellBtn && notifFlyout) {
      bellBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        notifFlyout.classList.toggle('active');
      });

      document.addEventListener('click', (e) => {
        if (!notifFlyout.contains(e.target) && !bellBtn.contains(e.target)) {
          notifFlyout.classList.remove('active');
        }
      });
    }

    if (!window.zoqNotifications && markReadBtn) {
      markReadBtn.addEventListener('click', () => {
        const notifs = getNotifications();
        notifs.forEach(n => n.unread = false);
        saveNotifications(notifs);
        renderNotifications();
        showToast('All notifications marked as read.');
      });
    }

    // Search bar shortcut & filter (Global Search handles Omnibar / shortcuts when loaded)
    const searchInput = document.getElementById('dashSearchInput');
    if (searchInput && !window.zoqSearch) {
      // Keyboard shortcut '/' fallback
      document.addEventListener('keydown', (e) => {
        if (e.key === '/' && document.activeElement !== searchInput && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
          e.preventDefault();
          searchInput.focus();
        }
      });

      // Search filtering
      searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase().trim();
        const posts = getFeedPosts();
        if (!query) {
          renderFeedStream();
          return;
        }

        const filtered = posts.filter(p =>
          p.content.toLowerCase().includes(query) ||
          p.author.name.toLowerCase().includes(query) ||
          p.type.toLowerCase().includes(query) ||
          (p.attachment && p.attachment.title.toLowerCase().includes(query))
        );

        const streamContainer = document.getElementById('feedStreamList');
        if (streamContainer) {
          if (filtered.length === 0) {
            renderEmptyState('search');
          } else {
            renderFeedStream(filtered);
          }
        }
      });
    }

    // Refresh Feed button (with skeleton state)
    const refreshBtn = document.getElementById('dashRefreshFeedBtn');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', () => {
        refreshBtn.classList.add('spinning');
        renderSkeletonStream(3);
        setTimeout(() => {
          refreshBtn.classList.remove('spinning');
          renderFeedStream();
          showToast('Your feed is up to date.');
        }, 450);
      });
    }

    // QA Test Error button (with error & recovery state)
    const simErrorBtn = document.getElementById('dashSimulateErrorBtn');
    if (simErrorBtn) {
      simErrorBtn.addEventListener('click', () => {
        renderErrorState('Simulated network timeout: Unable to sync live stream updates.', () => {
          renderFeedStream();
        });
        showToast('Simulated error state rendered.');
      });
    }

    // Lightbox modal close listeners
    const lightboxModal = document.getElementById('feedLightboxModal');
    const lightboxCloseBtn = document.getElementById('lightboxCloseBtn');
    if (lightboxModal && lightboxCloseBtn) {
      lightboxCloseBtn.addEventListener('click', closeLightbox);
      lightboxModal.addEventListener('click', (e) => {
        if (e.target === lightboxModal) closeLightbox();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightboxModal.classList.contains('active')) {
          closeLightbox();
        }
      });
    }

    // Pulse tag clicks
    document.querySelectorAll('.pulse-tag').forEach(tag => {
      tag.addEventListener('click', () => {
        const tagName = tag.textContent.trim();
        if (searchInput) {
          searchInput.value = tagName;
          searchInput.dispatchEvent(new Event('input'));
          showToast(`Filtered feed by ${tagName}`);
        }
      });
    });

    // Listen to network updates across tabs and components
    window.addEventListener('zoq:network-updated', () => {
      renderProfileSummary();
      renderSuggestedPeople();
    });

    // Dashboard Logout action
    const logoutBtn = document.getElementById('dashLogoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('zoq_session');
        showToast('Logged out of ZOQ.');
        setTimeout(() => {
          window.location.href = 'index.html';
        }, 300);
      });
    }
  });

  // Expose API globally
  window.zoqDashboard = {
    renderProfileSummary,
    renderFeedStream,
    getCurrentUser: () => currentUser
  };
})();
