/**
 * ZOQ Builder Updates & Stories Reel Controller
 * Grounded in ZOQ Team Handbook Chapters 06, 09, 10 ("Updates / stories concept")
 */

(function initZoqStories() {
  const STORIES_KEY = 'zoq_builder_stories';

  const DEFAULT_STORIES = [
    {
      id: 'story_marcus',
      isSelf: false,
      author: 'Marcus Vance',
      username: 'marcus_v',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      avatarBg: 'avatar-bg-indigo',
      tag: 'Circuits ⚡',
      topic: 'CRYPTO PROTOCOL',
      headline: 'Testing ZeroTrace Client Circuits Under 40ms',
      details: 'Testnet benchmarks are looking phenomenal. Sub-40ms zero-knowledge verification proofs running completely client-side in the browser.',
      tech: ['Rust', 'ZK-SNARKs', 'Wasm'],
      timestamp: '2h ago',
      seen: false
    },
    {
      id: 'story_chloe',
      isSelf: false,
      author: 'Chloe Dupont',
      username: 'chloedupont',
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
      avatarBg: 'avatar-bg-violet',
      tag: '3D Canvas 🌐',
      topic: 'SPATIAL UI',
      headline: 'Spatial Node Canvas Shader Pipeline',
      details: 'Connected WebGPU compute nodes to Three.js particle systems. Interactive graph topology renders effortlessly at a locked 60fps.',
      tech: ['Three.js', 'WebGPU', 'Shaders'],
      timestamp: '4h ago',
      seen: false
    },
    {
      id: 'story_kai',
      isSelf: false,
      author: 'Kai Tanaka',
      username: 'kaitanaka',
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
      avatarBg: 'avatar-bg-cyan',
      tag: 'Robotics 🤖',
      topic: 'EDGE AI',
      headline: 'Embodied Agent Locomotion on Jetson Nano',
      details: 'Trained an end-to-end reinforcement learning policy running directly on edge hardware with zero cloud roundtrip latency.',
      tech: ['PyTorch', 'ROS', 'Edge Computing'],
      timestamp: '6h ago',
      seen: false
    },
    {
      id: 'story_sophia',
      isSelf: false,
      author: 'Sophia Lin',
      username: 'sophialin',
      avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
      avatarBg: 'avatar-bg-emerald',
      tag: 'Paper 📄',
      topic: 'SYNTHETIC BIO',
      headline: 'Synthetic Genomics Agent Debate Draft',
      details: 'Preprint draft is uploaded! Shows how multi-agent consensus loops outperform monolithic models on variant pathogenicity calibration.',
      tech: ['Genomics', 'Multi-Agent', 'BioInformatics'],
      timestamp: '8h ago',
      seen: false
    },
    {
      id: 'story_devon',
      isSelf: false,
      author: 'Devon Vance',
      username: 'devon_v',
      avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
      avatarBg: 'avatar-bg-indigo',
      tag: 'Shaders 🎮',
      topic: 'GRAPHICS ENGINE',
      headline: 'Real-Time Volumetric Lighting in WebGPU',
      details: 'Added custom raymarched volumetric fog passes to the WebGPU engine. Looking for feedback from other creative technologists!',
      tech: ['WebGPU', 'Rust', 'Graphics'],
      timestamp: '11h ago',
      seen: false
    }
  ];

  function getStories() {
    try {
      const stored = JSON.parse(localStorage.getItem(STORIES_KEY));
      return stored && Array.isArray(stored) && stored.length ? stored : DEFAULT_STORIES;
    } catch {
      return DEFAULT_STORIES;
    }
  }

  function saveStories(stories) {
    localStorage.setItem(STORIES_KEY, JSON.stringify(stories));
  }

  function getUserSession() {
    try {
      return JSON.parse(localStorage.getItem('zoq_session')) || {
        name: 'Elena Rostova',
        username: 'elena_rostova',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        avatarInitials: 'ER',
        avatarBg: 'avatar-bg-indigo'
      };
    } catch {
      return { name: 'Elena Rostova', username: 'elena_rostova', initials: 'ER' };
    }
  }

  // Toast Helper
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

  // Viewer State
  let activeStoryIndex = 0;
  let timerInterval = null;
  let timerProgress = 0;
  let isPaused = false;
  let viewerModalEl = null;

  function renderStoriesReel(containerEl) {
    if (!containerEl) return;

    containerEl.innerHTML = '';
    const user = getUserSession();
    const stories = getStories();

    // 1. Current User "Add Story" Bubble
    const selfStory = stories.find(s => s.isSelf);
    const selfBubble = document.createElement('button');
    selfBubble.type = 'button';
    selfBubble.className = `story-bubble ${selfStory ? 'has-story' : ''}`;
    selfBubble.innerHTML = `
      <div class="story-avatar-wrap">
        <div class="story-avatar ${user.avatarBg || 'avatar-bg-indigo'}">
          ${user.avatarUrl ? `<img src="${user.avatarUrl}" alt="${user.name}">` : user.avatarInitials || 'ER'}
        </div>
        <span class="story-add-badge">${selfStory ? '★' : '+'}</span>
      </div>
      <span class="story-name">Your Update</span>
      <span class="story-status-tag">${selfStory ? selfStory.tag : 'Share focus'}</span>
    `;

    selfBubble.addEventListener('click', () => {
      if (selfStory) {
        openStoryViewer(stories.indexOf(selfStory));
      } else {
        openAddStoryPrompt();
      }
    });
    containerEl.appendChild(selfBubble);

    // 2. Peer Builders Bubbles
    stories.filter(s => !s.isSelf).forEach((story) => {
      const bubble = document.createElement('button');
      bubble.type = 'button';
      bubble.className = `story-bubble has-story ${story.seen ? 'seen' : ''}`;

      bubble.innerHTML = `
        <div class="story-avatar-wrap">
          <div class="story-avatar ${story.avatarBg || 'avatar-bg-indigo'}">
            ${story.avatarUrl ? `<img src="${story.avatarUrl}" alt="${story.author}">` : story.author.slice(0, 2).toUpperCase()}
          </div>
        </div>
        <span class="story-name">${story.author.split(' ')[0]}</span>
        <span class="story-status-tag">${story.tag}</span>
      `;

      bubble.addEventListener('click', () => {
        const fullIndex = stories.findIndex(s => s.id === story.id);
        openStoryViewer(fullIndex);
      });

      containerEl.appendChild(bubble);
    });
  }

  // Create or retrieve viewer modal
  function ensureViewerModal() {
    if (viewerModalEl) return viewerModalEl;

    viewerModalEl = document.createElement('div');
    viewerModalEl.id = 'zoqStoryViewerModal';
    viewerModalEl.className = 'story-viewer-modal';
    viewerModalEl.innerHTML = `
      <div class="story-viewer-card">
        <div class="story-progress-bar-wrap" id="storyProgressWrap"></div>
        <div class="story-viewer-header">
          <div class="story-author-cluster">
            <div class="story-viewer-avatar" id="storyViewerAvatar"></div>
            <div class="story-author-meta">
              <h4 id="storyAuthorName"></h4>
              <span id="storyAuthorMeta"></span>
            </div>
          </div>
          <button type="button" class="story-close-btn" id="storyCloseBtn" aria-label="Close story">×</button>
        </div>

        <div class="story-content-body" id="storyContentBody">
          <span class="story-topic-badge" id="storyTopicBadge"></span>
          <h2 class="story-headline-text" id="storyHeadlineText"></h2>
          <p class="story-details-text" id="storyDetailsText"></p>
          <div class="story-tags-row" id="storyTagsRow"></div>

          <div class="story-nav-prev" id="storyNavPrev"></div>
          <div class="story-nav-next" id="storyNavNext"></div>
        </div>

        <div class="story-viewer-footer">
          <input type="text" class="story-reply-input" id="storyReplyInput" placeholder="Reply to update...">
          <button type="button" class="story-reply-btn" id="storyReplyBtn">Reply</button>
        </div>
      </div>
    `;

    document.body.appendChild(viewerModalEl);

    // Event listeners
    viewerModalEl.querySelector('#storyCloseBtn').addEventListener('click', closeStoryViewer);
    viewerModalEl.addEventListener('click', (e) => {
      if (e.target === viewerModalEl) closeStoryViewer();
    });

    viewerModalEl.querySelector('#storyNavPrev').addEventListener('click', (e) => {
      e.stopPropagation();
      goToPrevStory();
    });

    viewerModalEl.querySelector('#storyNavNext').addEventListener('click', (e) => {
      e.stopPropagation();
      goToNextStory();
    });

    // Hold to pause
    const contentBody = viewerModalEl.querySelector('#storyContentBody');
    contentBody.addEventListener('mousedown', () => isPaused = true);
    contentBody.addEventListener('mouseup', () => isPaused = false);
    contentBody.addEventListener('touchstart', () => isPaused = true);
    contentBody.addEventListener('touchend', () => isPaused = false);

    // Reply button
    const replyInput = viewerModalEl.querySelector('#storyReplyInput');
    const replyBtn = viewerModalEl.querySelector('#storyReplyBtn');
    function sendReply() {
      const text = replyInput.value.trim();
      const stories = getStories();
      const story = stories[activeStoryIndex];
      if (!text || !story) return;

      // Dispatches to conversations if open
      if (window.zoqMessages) {
        window.zoqMessages.sendMessageToUser(story.username || story.author, `Replying to your update "${story.headline}": ${text}`);
      }
      showToast(`Reply sent to ${story.author}!`);
      replyInput.value = '';
    }
    replyBtn.addEventListener('click', sendReply);
    replyInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') sendReply();
    });

    return viewerModalEl;
  }

  function openStoryViewer(index) {
    const modal = ensureViewerModal();
    const stories = getStories();
    if (!stories[index]) return;

    activeStoryIndex = index;
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';

    renderCurrentStory();
  }

  function renderCurrentStory() {
    const stories = getStories();
    const story = stories[activeStoryIndex];
    if (!story) {
      closeStoryViewer();
      return;
    }

    // Mark seen
    story.seen = true;
    saveStories(stories);

    // Progress bar
    const progressWrap = viewerModalEl.querySelector('#storyProgressWrap');
    progressWrap.innerHTML = '';
    stories.forEach((s, idx) => {
      const seg = document.createElement('div');
      seg.className = 'story-progress-segment';
      const fill = document.createElement('div');
      fill.className = 'story-progress-fill';
      if (idx < activeStoryIndex) fill.style.width = '100%';
      else if (idx === activeStoryIndex) fill.style.width = '0%';
      else fill.style.width = '0%';
      seg.appendChild(fill);
      progressWrap.appendChild(seg);
    });

    // Content
    const avatarEl = viewerModalEl.querySelector('#storyViewerAvatar');
    avatarEl.innerHTML = story.avatarUrl
      ? `<img src="${story.avatarUrl}" alt="${story.author}">`
      : `<div class="story-avatar ${story.avatarBg || 'avatar-bg-indigo'}">${story.author.slice(0, 2).toUpperCase()}</div>`;

    viewerModalEl.querySelector('#storyAuthorName').textContent = story.author;
    viewerModalEl.querySelector('#storyAuthorMeta').textContent = `@${story.username || 'builder'} • ${story.timestamp}`;
    viewerModalEl.querySelector('#storyTopicBadge').textContent = story.topic || 'UPDATE';
    viewerModalEl.querySelector('#storyHeadlineText').textContent = story.headline;
    viewerModalEl.querySelector('#storyDetailsText').textContent = story.details;

    const tagsRow = viewerModalEl.querySelector('#storyTagsRow');
    tagsRow.innerHTML = (story.tech || []).map(t => `<span class="story-tag-item">#${t}</span>`).join('');

    // Input placeholder
    viewerModalEl.querySelector('#storyReplyInput').placeholder = `Reply to ${story.author.split(' ')[0]}...`;

    // Start timer (5 seconds)
    startStoryTimer();
  }

  function startStoryTimer() {
    clearInterval(timerInterval);
    timerProgress = 0;
    const intervalMs = 50;
    const totalMs = 5000;

    timerInterval = setInterval(() => {
      if (isPaused) return;
      timerProgress += (intervalMs / totalMs) * 100;
      const currentFill = viewerModalEl.querySelectorAll('.story-progress-fill')[activeStoryIndex];
      if (currentFill) {
        currentFill.style.width = `${Math.min(timerProgress, 100)}%`;
      }

      if (timerProgress >= 100) {
        clearInterval(timerInterval);
        goToNextStory();
      }
    }, intervalMs);
  }

  function goToNextStory() {
    const stories = getStories();
    if (activeStoryIndex < stories.length - 1) {
      activeStoryIndex++;
      renderCurrentStory();
    } else {
      closeStoryViewer();
    }
  }

  function goToPrevStory() {
    if (activeStoryIndex > 0) {
      activeStoryIndex--;
      renderCurrentStory();
    } else {
      renderCurrentStory();
    }
  }

  function closeStoryViewer() {
    clearInterval(timerInterval);
    if (viewerModalEl) {
      viewerModalEl.classList.remove('active');
    }
    document.body.style.overflow = '';
    // Re-render reel to update seen rings
    const reel = document.querySelector('.stories-reel-container');
    if (reel) renderStoriesReel(reel);
  }

  function publishSelfStory(headline) {
    const cleanHeadline = (headline || '').trim();
    if (!cleanHeadline) return false;

    const user = getUserSession();
    const stories = getStories();
    const existingIndex = stories.findIndex(s => s.isSelf);
    const newStory = {
      id: 'story_self_' + Date.now(),
      isSelf: true,
      author: user.name,
      username: user.username || 'builder',
      avatarUrl: user.avatarUrl,
      avatarInitials: user.avatarInitials || 'ER',
      avatarBg: user.avatarBg || 'avatar-bg-indigo',
      tag: '✨ Focus',
      topic: 'CURRENT SPRINT',
      headline: cleanHeadline,
      details: 'Working actively on this sprint focus today in the ZOQ ecosystem.',
      tech: ['Sprint', 'ZoqNetwork'],
      timestamp: 'Just now',
      seen: false
    };

    if (existingIndex !== -1) {
      stories[existingIndex] = newStory;
    } else {
      stories.unshift(newStory);
    }

    saveStories(stories);
    const reel = document.querySelector('.stories-reel-container');
    if (reel) renderStoriesReel(reel);
    showToast('Your 24h Builder Update is now live!');
    return true;
  }

  function openAddStoryPrompt() {
    let overlay = document.getElementById('zoqStoryComposerModal');
    const focusInput = () => {
      const field = overlay && overlay.querySelector('textarea');
      if (field) field.focus();
    };

    if (overlay) {
      overlay.classList.add('active');
      focusInput();
      return;
    }

    overlay = document.createElement('div');
    overlay.id = 'zoqStoryComposerModal';
    overlay.className = 'modal-overlay story-composer-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'zoqStoryComposerTitle');
    overlay.innerHTML = `
      <div class="modal-backdrop" data-story-close></div>
      <div class="modal-card story-composer-card">
        <div class="modal-header">
          <h3 id="zoqStoryComposerTitle" class="modal-title">Share a Builder Update</h3>
          <button type="button" class="modal-close-btn" data-story-close aria-label="Close">&times;</button>
        </div>
        <div class="modal-body">
          <p class="story-composer-hint">What are you building or focusing on in the next 24 hours?</p>
          <textarea id="zoqStoryComposerInput" rows="3" maxlength="180" placeholder="e.g. Refactoring WebGPU compute shaders for 3D topology"></textarea>
          <div class="story-composer-meta">
            <span>Visible to your network for 24 hours</span>
            <span id="zoqStoryCharCount">0 / 180</span>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-outline btn-sm" data-story-close>Cancel</button>
          <button type="button" id="zoqStoryComposerPost" class="btn btn-primary btn-sm">Post update</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);

    const input = overlay.querySelector('#zoqStoryComposerInput');
    const counter = overlay.querySelector('#zoqStoryCharCount');

    const escHandler = (e) => {
      if (e.key === 'Escape' && overlay.classList.contains('active')) closeComposer();
    };

    function closeComposer() {
      overlay.classList.remove('active');
      document.removeEventListener('keydown', escHandler);
      if (input) input.value = '';
      if (counter) counter.textContent = '0 / 180';
    }

    function submitComposer() {
      if (!input) return;
      if (publishSelfStory(input.value)) closeComposer();
    }

    overlay.querySelectorAll('[data-story-close]').forEach(el => {
      el.addEventListener('click', closeComposer);
    });

    const postBtn = overlay.querySelector('#zoqStoryComposerPost');
    if (postBtn) postBtn.addEventListener('click', submitComposer);

    if (input) {
      input.addEventListener('input', () => {
        if (counter) counter.textContent = input.value.length + ' / 180';
      });
    }

    document.addEventListener('keydown', escHandler);
    overlay.classList.add('active');
    focusInput();
  }

  // Keyboard navigation for viewer
  document.addEventListener('keydown', (e) => {
    if (!viewerModalEl || !viewerModalEl.classList.contains('active')) return;
    if (e.key === 'ArrowRight' || e.key === ' ') {
      e.preventDefault();
      goToNextStory();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToPrevStory();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closeStoryViewer();
    }
  });

  // Auto-init on DOM ready
  document.addEventListener('DOMContentLoaded', () => {
    const reelContainer = document.querySelector('#feedStoriesTrack, .stories-reel-container');
    if (reelContainer) {
      renderStoriesReel(reelContainer);
    }
  });

  // Expose API
  window.zoqStories = {
    renderStoriesReel,
    openStoryViewer,
    openAddStoryPrompt,
    getStories
  };
})();
