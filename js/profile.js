/**
 * ZOQ People Profile Page Controller
 * Resolves user from URL (?u=...) or active session.
 * Manages Header, Bio, Skills, Interests, Projects, Experience, Connections,
 * Edit Profile, and Share Profile features.
 */

(function initZoqProfilePage() {
  const USERS_KEY = 'zoq_users';
  const SESSION_KEY = 'zoq_session';

  // Fallback demo network users for connections widget
  const NETWORK_BUILDERS = [
    { id: 'usr_net_01', name: 'Devon Vance', username: 'devon_v', craft: 'Developer', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80', initials: 'DV' },
    { id: 'usr_net_02', name: 'Sophia Lin', username: 'sophialin', craft: 'Researcher', avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80', initials: 'SL' },
    { id: 'usr_net_03', name: 'Alex Rivera', username: 'arivera_ai', craft: 'Founder', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80', initials: 'AR' },
    { id: 'usr_net_04', name: 'Priya Patel', username: 'priya_code', craft: 'Developer', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80', initials: 'PP' }
  ];

  // Storage Helpers
  function getUsers() {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function getSession() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY));
    } catch {
      return null;
    }
  }

  function updateSession(updatedUserData) {
    const session = getSession();
    if (!session) return;
    const merged = { ...session, ...updatedUserData };
    localStorage.setItem(SESSION_KEY, JSON.stringify(merged));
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

  // =========================================================================
  // User Resolution
  // =========================================================================
  let targetUser = null;
  let isOwner = false;

  function resolveProfileUser() {
    const urlParams = new URLSearchParams(window.location.search);
    const queryUser = urlParams.get('u') || urlParams.get('user');
    const session = getSession();
    const users = getUsers();

    if (queryUser) {
      const cleanQuery = queryUser.trim().toLowerCase().replace(/^@/, '');
      targetUser = users.find(u => 
        (u.username && u.username.toLowerCase() === cleanQuery) ||
        (u.email && u.email.toLowerCase() === cleanQuery) ||
        u.id === queryUser
      );
    }

    // Default to active session if target not found or not specified
    if (!targetUser && session) {
      targetUser = users.find(u => u.id === session.id) || session;
    }

    // Default fallback to first user (Elena Rostova demo user)
    if (!targetUser && users.length > 0) {
      targetUser = users[0];
    }

    // Default emergency fallback object if storage completely empty
    if (!targetUser) {
      targetUser = {
        id: 'usr_demo_01',
        name: 'Elena Rostova',
        username: 'elena_rostova',
        email: 'demo@zoq.network',
        role: 'Designer',
        craft: 'Designer',
        avatarInitials: 'ER',
        avatarBg: 'avatar-bg-indigo',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        bio: 'Product architect & design systems lead. Crafting intuitive developer interfaces and spatial experiences.',
        location: 'Berlin, Germany / Remote',
        website: 'https://github.com/elena_rostova',
        skills: ['UI/UX Design', 'Figma', 'Design Systems', 'React', 'TailwindCSS'],
        interests: ['Artificial Intelligence & ML', 'Design Systems', 'Developer Tooling'],
        lookingFor: ['🤝 Technical Collaborators', '💡 Co-Founders & Founding Team'],
        projects: [
          {
            title: 'Zoq Design Tokens & UI Kit',
            stage: 'In Development',
            description: 'A component library and token architecture for open collaboration platforms.',
            tech: ['Figma', 'TypeScript', 'TailwindCSS', 'Storybook'],
            link: 'https://github.com/zoq-network'
          },
          {
            title: 'Spatial Canvas 3D',
            stage: 'Live',
            description: 'An open-source interactive 3D spatial node canvas for exploring complex tech graphs.',
            tech: ['Three.js', 'WebGPU', 'React'],
            link: 'https://github.com/zoq-network'
          }
        ],
        experience: [
          {
            role: 'Staff Product Designer',
            company: 'NextGen Labs',
            period: '2024 — Present',
            description: 'Leading design systems and agentic user interfaces for autonomous developer workflows.'
          },
          {
            role: 'Design Systems Lead',
            company: 'Hyperion AI',
            period: '2022 — 2024',
            description: 'Architected component kits and interaction paradigms for high-throughput data tools.'
          }
        ],
        connectionsCount: 148,
        collaborationsCount: 12,
        impactScore: 98,
        createdAt: new Date().toISOString()
      };
    }

    // Determine ownership
    isOwner = session && (session.id === targetUser.id || session.email === targetUser.email);
  }

  // =========================================================================
  // DOM Rendering
  // =========================================================================
  function renderProfile() {
    if (!targetUser) return;

    // Document Title
    document.title = `${targetUser.name} (@${targetUser.username || 'builder'}) • ZOQ Profile`;

    // Welcome Banner for Newly Onboarded Builders (ONBOARDING -> PROFILE -> DASHBOARD)
    const urlParams = new URLSearchParams(window.location.search);
    const isNew = urlParams.get('new') === 'true' || urlParams.get('welcome') === 'true';
    const mainContainer = document.querySelector('.profile-main-container');

    if (isNew && isOwner && mainContainer && !document.getElementById('profileWelcomeBanner')) {
      const banner = document.createElement('div');
      banner.id = 'profileWelcomeBanner';
      banner.className = 'profile-welcome-banner';
      banner.innerHTML = `
        <div class="welcome-banner-text">
          <h3>🎉 Your Zoq Profile is Live, ${targetUser.name}!</h3>
          <p>Your Proof-of-Craft people profile has been published to the ecosystem. Review your details below, or proceed straight to your dashboard to catch up on builder milestones and active projects.</p>
        </div>
        <div class="welcome-banner-action">
          <a href="dashboard.html" class="btn btn-primary" id="welcomeProceedDashboardBtn">
            <span>Proceed to Dashboard →</span>
          </a>
        </div>
      `;
      mainContainer.insertBefore(banner, mainContainer.firstChild);
    }

    // 1. Header & Cover
    const coverBanner = document.getElementById('profileCoverBanner');
    if (coverBanner && targetUser.coverUrl) {
      coverBanner.style.backgroundImage = `url(${targetUser.coverUrl})`;
    }

    // 2. Avatar
    const avatarBox = document.getElementById('profileAvatarBox');
    if (avatarBox) {
      if (targetUser.avatarUrl) {
        avatarBox.innerHTML = `<img src="${targetUser.avatarUrl}" alt="${targetUser.name}">`;
      } else {
        const initials = targetUser.avatarInitials || (targetUser.name ? targetUser.name.split(' ').map(n => n[0]).join('').slice(0, 2) : 'Z').toUpperCase();
        avatarBox.innerHTML = `<div class="profile-avatar-fallback">${initials}</div>`;
      }
      // Re-insert online beacon
      const beacon = document.createElement('span');
      beacon.className = 'profile-online-badge';
      beacon.title = 'Active in Builder Mode';
      avatarBox.appendChild(beacon);
    }

    // 3. Name, Handle & Role
    const nameEl = document.getElementById('profileDisplayName');
    const handleEl = document.getElementById('profileHandle');
    const roleEl = document.getElementById('profileRoleBadge');

    if (nameEl) nameEl.textContent = targetUser.name;
    if (handleEl) handleEl.textContent = `@${targetUser.username || targetUser.name.toLowerCase().replace(/\s+/g, '_')}`;
    if (roleEl) roleEl.textContent = targetUser.role || targetUser.craft || 'Builder';

    // 4. Action Buttons (Owner vs Visitor)
    const actionsStrip = document.getElementById('profileActionsStrip');
    if (actionsStrip) {
      actionsStrip.innerHTML = '';

      if (isOwner) {
        // Owner actions
        actionsStrip.innerHTML = `
          <a href="dashboard.html" class="btn btn-primary btn-sm" id="profileGoDashboardBtn" style="display: inline-flex; align-items: center; gap: 0.4rem;">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
            <span>Dashboard →</span>
          </a>
          <button type="button" id="editProfileBtn" class="btn btn-glass btn-sm">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
            <span>Edit Profile</span>
          </button>
          <a href="connections.html" class="btn btn-glass btn-sm">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
            <span>Manage Network</span>
          </a>
          <button type="button" id="shareProfileHeaderBtn" class="btn btn-glass btn-sm">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>
            <span>Share</span>
          </button>
          <button type="button" id="profileLogoutBtn" class="btn btn-glass btn-sm" title="Log Out" style="color: var(--text-muted);">
            <span>Log Out</span>
          </button>
        `;
      } else {
        // Visitor actions
        const connStatus = window.zoqConnections ? window.zoqConnections.getConnectionStatus(targetUser.id || targetUser.username) : 'none';
        let btnText = '+ Connect';
        let btnClass = 'btn-primary';
        if (connStatus === 'connected') {
          btnText = '✓ Connected';
          btnClass = 'btn-outline';
        } else if (connStatus === 'outgoing') {
          btnText = '⏳ Requested';
          btnClass = 'btn-glass';
        } else if (connStatus === 'incoming') {
          btnText = 'Accept Request';
          btnClass = 'btn-primary';
        }

        actionsStrip.innerHTML = `
          <button type="button" id="connectBtn" class="btn ${btnClass} btn-sm" data-status="${connStatus}">
            ${btnText}
          </button>
          <button type="button" id="collaborateBtn" class="btn btn-glass btn-sm">
            🤝 Collaborate
          </button>
          <button type="button" id="shareProfileHeaderBtn" class="btn btn-glass btn-sm">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>
            <span>Share</span>
          </button>
        `;
      }
    }

    // 5. Metadata Row
    const locationEl = document.getElementById('profileLocation');
    const websiteEl = document.getElementById('profileWebsite');
    const joinedEl = document.getElementById('profileJoined');

    if (locationEl) locationEl.textContent = targetUser.location || 'Remote / Worldwide';
    if (websiteEl) {
      const site = targetUser.website || 'https://zoq.network';
      websiteEl.href = site;
      websiteEl.textContent = site.replace(/^https?:\/\//, '');
    }
    if (joinedEl) {
      joinedEl.textContent = 'Joined Founding Cohort 2026';
    }

    // 6. Metrics Strip
    const connMetric = document.getElementById('metricConnections');
    const projMetric = document.getElementById('metricProjects');
    const collabMetric = document.getElementById('metricCollabs');
    const impactMetric = document.getElementById('metricImpact');

    const projectList = targetUser.projects || (targetUser.building && targetUser.building.title ? [targetUser.building] : []);

    if (connMetric) {
      if (isOwner && window.zoqConnections) {
        const netState = window.zoqConnections.getNetworkState();
        connMetric.textContent = 145 + (netState.connections ? netState.connections.length : 3);
      } else {
        connMetric.textContent = targetUser.connectionsCount || 148;
      }
    }
    if (projMetric) projMetric.textContent = projectList.length || 2;
    if (collabMetric) collabMetric.textContent = targetUser.collaborationsCount || 12;
    if (impactMetric) impactMetric.textContent = targetUser.impactScore || 98;

    // 7. Sidebar: Bio
    const bioText = document.getElementById('profileBioText');
    if (bioText) {
      bioText.textContent = targetUser.bio || 'Technology enthusiast building for the future.';
    }

    // 8. Sidebar: Looking For
    const lookingForList = document.getElementById('profileLookingForList');
    if (lookingForList) {
      lookingForList.innerHTML = '';
      const goals = (Array.isArray(targetUser.lookingFor) && targetUser.lookingFor.length)
        ? targetUser.lookingFor
        : ['🤝 Technical Collaborators', '💡 Co-Founders & Founding Team'];
      
      goals.forEach(goal => {
        const badge = document.createElement('div');
        badge.className = 'looking-for-badge';
        badge.textContent = goal;
        lookingForList.appendChild(badge);
      });
    }

    // 9. Sidebar: Skills
    const skillsCluster = document.getElementById('profileSkillsCluster');
    if (skillsCluster) {
      skillsCluster.innerHTML = '';
      const skills = (Array.isArray(targetUser.skills) && targetUser.skills.length)
        ? targetUser.skills
        : ['Full-stack', 'System Architecture', 'UI/UX'];

      skills.forEach(skill => {
        const pill = document.createElement('span');
        pill.className = 'skill-tag-pill';
        pill.textContent = skill;
        skillsCluster.appendChild(pill);
      });
    }

    // 10. Sidebar: Interests
    const interestsCluster = document.getElementById('profileInterestsCluster');
    if (interestsCluster) {
      interestsCluster.innerHTML = '';
      const interests = (Array.isArray(targetUser.interests) && targetUser.interests.length)
        ? targetUser.interests
        : ['Artificial Intelligence & ML', 'Open Source Software'];

      interests.forEach(interest => {
        const pill = document.createElement('span');
        pill.className = 'interest-tag-pill';
        pill.textContent = interest;
        interestsCluster.appendChild(pill);
      });
    }

    // 11. Sidebar: Connections Widget
    const connGrid = document.getElementById('connectionsPreviewGrid');
    if (connGrid) {
      connGrid.innerHTML = '';
      const listToRender = (isOwner && window.zoqConnections) 
        ? window.zoqConnections.getNetworkState().connections 
        : NETWORK_BUILDERS;
      
      (listToRender || []).slice(0, 8).forEach(builder => {
        const item = document.createElement('div');
        item.className = 'connection-avatar-item';
        item.title = `${builder.name} (${builder.craft || builder.role || 'Builder'}) - @${builder.username}`;
        if (builder.avatarUrl || builder.avatar) {
          item.innerHTML = `<img src="${builder.avatarUrl || builder.avatar}" alt="${builder.name}">`;
        } else {
          item.innerHTML = `<div class="avatar-ph ${builder.avatarBg || 'avatar-bg-indigo'}" style="width: 100%; height: 100%; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.75rem; font-weight: 700; color: #fff;">${builder.avatarInitials || builder.name.slice(0, 2).toUpperCase()}</div>`;
        }
        item.addEventListener('click', () => {
          window.location.href = `profile.html?u=${builder.username}`;
        });
        connGrid.appendChild(item);
      });
    }

    // 12. Sidebar: Share URL Box
    const shareInput = document.getElementById('profileShareUrlInput');
    const usernameSlug = targetUser.username || targetUser.name.toLowerCase().replace(/\s+/g, '_');
    const shareUrl = `https://zoq.network/@${usernameSlug}`;
    if (shareInput) {
      shareInput.value = shareUrl;
    }

    // 13. Main Column: Projects Showcase
    renderProjectsList();

    // 14. Main Column: Experience Timeline
    renderExperienceTimeline();

    // Attach Event Handlers
    attachActionHandlers();
  }

  // =========================================================================
  // Projects Showcase Renderer
  // =========================================================================
  function renderProjectsList() {
    const listContainer = document.getElementById('projectsPortfolioList');
    if (!listContainer) return;

    listContainer.innerHTML = '';

    // Extract projects
    let projects = targetUser.projects;
    if (!projects || !projects.length) {
      if (targetUser.building && targetUser.building.title) {
        projects = [
          {
            title: targetUser.building.title,
            stage: targetUser.building.stage || 'In Development',
            description: targetUser.building.description || 'Exploring and developing high-impact engineering solutions.',
            tech: targetUser.skills ? targetUser.skills.slice(0, 4) : ['TypeScript', 'React'],
            link: 'https://zoq.network'
          }
        ];
      } else {
        projects = [
          {
            title: 'Zoq Design Tokens & UI Kit',
            stage: 'In Development',
            description: 'A component library and token architecture for open collaboration platforms.',
            tech: ['Figma', 'TypeScript', 'TailwindCSS', 'Storybook'],
            link: 'https://github.com/zoq-network'
          },
          {
            title: 'Spatial Canvas 3D',
            stage: 'Live',
            description: 'An open-source interactive 3D spatial node canvas for exploring complex tech graphs.',
            tech: ['Three.js', 'WebGPU', 'React'],
            link: 'https://github.com/zoq-network'
          }
        ];
      }
    }

    projects.forEach(project => {
      const card = document.createElement('div');
      card.className = 'portfolio-project-card';

      let stageClass = 'stage-dev';
      if ((project.stage || '').toLowerCase().includes('live')) stageClass = 'stage-live';
      if ((project.stage || '').toLowerCase().includes('concept')) stageClass = 'stage-concept';

      const techBadges = (project.tech || []).map(t => `<span class="tech-tag">${t}</span>`).join('');

      card.innerHTML = `
        <div class="project-card-top">
          <div class="project-title-cluster">
            <h3>${project.title}</h3>
          </div>
          <span class="project-stage-badge ${stageClass}">${project.stage || 'In Development'}</span>
        </div>
        <p class="project-desc-text">${project.description}</p>
        <div class="project-tags-and-links">
          <div class="project-tech-stack">${techBadges}</div>
          <div class="project-action-links">
            <a href="${project.link || '#'}" target="_blank" rel="noopener" class="project-link">
              <span>View Repository / Live</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
            </a>
          </div>
        </div>
      `;

      listContainer.appendChild(card);
    });
  }

  // =========================================================================
  // Experience Timeline Renderer
  // =========================================================================
  function renderExperienceTimeline() {
    const timeline = document.getElementById('experienceTimeline');
    if (!timeline) return;

    timeline.innerHTML = '';

    const experiences = targetUser.experience && targetUser.experience.length ? targetUser.experience : [
      {
        role: `${targetUser.role || targetUser.craft || 'Staff'} Architect`,
        company: 'NextGen Labs',
        period: '2024 — Present',
        description: 'Leading technical strategy, open collaborations, and system implementations.'
      },
      {
        role: 'Core Contributor & Specialist',
        company: 'Hyperion Systems',
        period: '2022 — 2024',
        description: 'Engineered high-throughput tools and collaborated with cross-functional builder teams.'
      }
    ];

    experiences.forEach(exp => {
      const node = document.createElement('div');
      node.className = 'experience-node';
      node.innerHTML = `
        <div class="exp-header-row">
          <div>
            <h3 class="exp-title">${exp.role}</h3>
            <span class="exp-company">${exp.company}</span>
          </div>
          <span class="exp-period">${exp.period}</span>
        </div>
        <p class="exp-description">${exp.description}</p>
      `;
      timeline.appendChild(node);
    });
  }

  // =========================================================================
  // Event Handlers Setup
  // =========================================================================
  function attachActionHandlers() {
    // 1. Copy Share URL Handlers
    const copyBtn = document.getElementById('copyShareUrlBtn');
    const shareHeaderBtn = document.getElementById('shareProfileHeaderBtn');

    function copyProfileLink() {
      const usernameSlug = targetUser.username || targetUser.name.toLowerCase().replace(/\s+/g, '_');
      const shareUrl = `${window.location.origin}${window.location.pathname}?u=${usernameSlug}`;
      
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareUrl).then(() => {
          showToast(`Profile link copied! (https://zoq.network/@${usernameSlug})`);
        }).catch(() => {
          showToast(`Profile link: https://zoq.network/@${usernameSlug}`);
        });
      } else {
        showToast(`Profile link: https://zoq.network/@${usernameSlug}`);
      }
    }

    if (copyBtn) copyBtn.addEventListener('click', copyProfileLink);
    if (shareHeaderBtn) shareHeaderBtn.addEventListener('click', copyProfileLink);

    // 2. Edit Profile Modal
    const editBtn = document.getElementById('editProfileBtn');
    if (editBtn) {
      editBtn.addEventListener('click', openEditProfileModal);
    }

    // Logout Handler for Profile Owner
    const profileLogoutBtn = document.getElementById('profileLogoutBtn');
    if (profileLogoutBtn) {
      profileLogoutBtn.addEventListener('click', () => {
        localStorage.removeItem('zoq_session');
        showToast('Logged out of ZOQ.');
        setTimeout(() => {
          window.location.href = 'index.html';
        }, 300);
      });
    }

    // 3. Connect Button Toggle
    const connectBtn = document.getElementById('connectBtn');
    if (connectBtn && window.zoqConnections) {
      connectBtn.addEventListener('click', () => {
        const currentStatus = window.zoqConnections.getConnectionStatus(targetUser.id || targetUser.username);
        if (currentStatus === 'none') {
          window.zoqConnections.sendConnectionRequest(targetUser);
        } else if (currentStatus === 'outgoing') {
          if (confirm(`Cancel pending connection request to ${targetUser.name}?`)) {
            window.zoqConnections.cancelConnectionRequest(targetUser.id || targetUser.username);
          }
        } else if (currentStatus === 'incoming') {
          const req = window.zoqConnections.getNetworkState().incomingRequests.find(
            r => r.fromUser.id === targetUser.id || r.fromUser.username === targetUser.username
          );
          if (req) {
            window.zoqConnections.acceptConnectionRequest(req.id);
          }
        } else if (currentStatus === 'connected') {
          if (confirm(`Are you sure you want to disconnect from ${targetUser.name}?`)) {
            window.zoqConnections.removeConnection(targetUser.id || targetUser.username);
          }
        }
        renderProfile();
      });
    }

    // 4. Collaborate Button
    const collabBtn = document.getElementById('collaborateBtn');
    if (collabBtn) {
      collabBtn.addEventListener('click', () => {
        if (window.zoqMessages) {
          window.zoqMessages.sendMessageToUser(targetUser.username || targetUser.name, `Hi ${targetUser.name.split(' ')[0]}! I saw your profile on Zoq and would love to collaborate.`);
        } else {
          showToast(`Collaboration invitation dispatched to ${targetUser.name}!`);
        }
      });
    }

    // 5. Add Project Trigger
    const addProjBtn = document.getElementById('addProjectBtn');
    if (addProjBtn) {
      addProjBtn.addEventListener('click', openAddProjectModal);
    }

    // 6. Add Experience Trigger
    const addExpBtn = document.getElementById('addExperienceBtn');
    if (addExpBtn) {
      addExpBtn.addEventListener('click', openAddExperienceModal);
    }

    // 7. View All Connections Modal Trigger
    const viewConnBtn = document.getElementById('viewAllConnectionsBtn');
    const connModal = document.getElementById('connectionsModal');
    const connClose = document.getElementById('connModalCloseBtn');
    const connBackdrop = document.querySelector('#connectionsModal .modal-backdrop');

    function openConnectionsModal() {
      if (!connModal) return;
      const list = document.getElementById('connectionsFullList');
      if (list) {
        list.innerHTML = '';
        const connections = (isOwner && window.zoqConnections)
          ? window.zoqConnections.getNetworkState().connections
          : NETWORK_BUILDERS;

        const titleEl = document.getElementById('connModalTitle');
        if (titleEl) {
          const totalCount = isOwner ? (145 + connections.length) : (targetUser.connectionsCount || 148);
          titleEl.textContent = `Network Connections (${totalCount})`;
        }

        if (connections.length === 0) {
          list.innerHTML = `
            <div style="text-align: center; padding: 2.5rem 1rem;">
              <p style="color: var(--text-muted); margin-bottom: 1.25rem;">No direct active connections yet.</p>
              <a href="connections.html?tab=suggested" class="btn btn-primary btn-sm">Discover Builders to Connect</a>
            </div>
          `;
        } else {
          connections.forEach(builder => {
            const item = document.createElement('div');
            item.style.display = 'flex';
            item.style.alignItems = 'center';
            item.style.justifyContent = 'space-between';
            item.style.padding = '0.75rem';
            item.style.background = 'var(--bg-surface-elevated)';
            item.style.borderRadius = 'var(--radius-md)';
            item.style.border = '1px solid var(--border-subtle)';

            const avatarHtml = (builder.avatarUrl || builder.avatar)
              ? `<img src="${builder.avatarUrl || builder.avatar}" alt="${builder.name}" style="width: 44px; height: 44px; border-radius: 50%; object-fit: cover;">`
              : `<div class="avatar-ph ${builder.avatarBg || 'avatar-bg-indigo'}" style="width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.85rem; font-weight: 700; color: #fff;">${builder.avatarInitials || builder.name.slice(0, 2).toUpperCase()}</div>`;

            item.innerHTML = `
              <div style="display: flex; align-items: center; gap: 0.85rem;">
                ${avatarHtml}
                <div>
                  <h4 style="margin: 0; font-size: 0.95rem; font-weight: 700; color: var(--text-main);">${builder.name}</h4>
                  <span style="font-size: 0.78rem; color: var(--text-muted); font-family: var(--font-mono);">@${builder.username} • ${builder.craft || builder.role || 'Builder'}</span>
                </div>
              </div>
              <a href="profile.html?u=${builder.username}" class="btn btn-glass btn-sm">View Profile</a>
            `;
            list.appendChild(item);
          });
        }
      }
      connModal.classList.add('active');
      document.body.style.overflow = 'hidden';
    }

    function closeConnectionsModal() {
      if (connModal) {
        connModal.classList.remove('active');
        document.body.style.overflow = '';
      }
    }

    if (viewConnBtn) viewConnBtn.addEventListener('click', openConnectionsModal);
    if (connClose) connClose.addEventListener('click', closeConnectionsModal);
    if (connBackdrop) connBackdrop.addEventListener('click', closeConnectionsModal);
  }

  // =========================================================================
  // Edit Profile Modal Logic
  // =========================================================================
  function openEditProfileModal() {
    const modal = document.getElementById('editProfileModal');
    if (!modal) return;

    // Pre-populate inputs
    document.getElementById('editNameInput').value = targetUser.name || '';
    document.getElementById('editUsernameInput').value = targetUser.username || '';
    document.getElementById('editRoleSelect').value = targetUser.role || targetUser.craft || 'Developer';
    document.getElementById('editBioInput').value = targetUser.bio || '';
    document.getElementById('editLocationInput').value = targetUser.location || '';
    document.getElementById('editWebsiteInput').value = targetUser.website || '';
    document.getElementById('editSkillsInput').value = (targetUser.skills || []).join(', ');
    document.getElementById('editInterestsInput').value = (targetUser.interests || []).join(', ');

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeEditProfileModal() {
    const modal = document.getElementById('editProfileModal');
    if (modal) {
      modal.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  function handleSaveProfile(e) {
    e.preventDefault();

    const nameVal = document.getElementById('editNameInput').value.trim();
    const userVal = document.getElementById('editUsernameInput').value.trim().toLowerCase().replace(/^@/, '');
    const roleVal = document.getElementById('editRoleSelect').value;
    const bioVal = document.getElementById('editBioInput').value.trim();
    const locVal = document.getElementById('editLocationInput').value.trim();
    const webVal = document.getElementById('editWebsiteInput').value.trim();
    const skillsVal = document.getElementById('editSkillsInput').value.split(',').map(s => s.trim()).filter(Boolean);
    const interestsVal = document.getElementById('editInterestsInput').value.split(',').map(i => i.trim()).filter(Boolean);

    if (!nameVal || nameVal.length < 2) {
      alert('Please enter your full name (minimum 2 characters).');
      return;
    }

    // Update targetUser object
    targetUser.name = nameVal;
    if (userVal) targetUser.username = userVal;
    targetUser.role = roleVal;
    targetUser.craft = roleVal;
    targetUser.bio = bioVal;
    targetUser.location = locVal;
    targetUser.website = webVal;
    targetUser.skills = skillsVal;
    targetUser.interests = interestsVal;
    targetUser.updatedAt = new Date().toISOString();

    // Commit to localStorage['zoq_users']
    const users = getUsers();
    const idx = users.findIndex(u => u.id === targetUser.id);
    if (idx !== -1) {
      users[idx] = { ...users[idx], ...targetUser };
      saveUsers(users);
    }

    // Commit to session if owner
    if (isOwner) {
      updateSession(targetUser);
    }

    closeEditProfileModal();
    renderProfile();
    showToast('Profile changes saved successfully!');
  }

  // =========================================================================
  // Add Project Modal Logic
  // =========================================================================
  function openAddProjectModal() {
    const modal = document.getElementById('addProjectModal');
    if (!modal) return;
    document.getElementById('newProjectForm').reset();
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeAddProjectModal() {
    const modal = document.getElementById('addProjectModal');
    if (modal) {
      modal.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  function handleSaveProject(e) {
    e.preventDefault();

    const title = document.getElementById('newProjTitle').value.trim();
    const stage = document.getElementById('newProjStage').value;
    const desc = document.getElementById('newProjDesc').value.trim();
    const tech = document.getElementById('newProjTech').value.split(',').map(t => t.trim()).filter(Boolean);
    const link = document.getElementById('newProjLink').value.trim();

    if (!title) return;

    if (!targetUser.projects) targetUser.projects = [];
    targetUser.projects.unshift({
      title,
      stage,
      description: desc,
      tech,
      link: link || '#'
    });

    // Save
    const users = getUsers();
    const idx = users.findIndex(u => u.id === targetUser.id);
    if (idx !== -1) {
      users[idx] = { ...users[idx], ...targetUser };
      saveUsers(users);
    }

    closeAddProjectModal();
    renderProjectsList();
    showToast(`Project "${title}" added to your showcase!`);
  }

  // =========================================================================
  // Add Experience Modal Logic
  // =========================================================================
  function openAddExperienceModal() {
    const modal = document.getElementById('addExperienceModal');
    if (!modal) return;
    document.getElementById('newExperienceForm').reset();
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeAddExperienceModal() {
    const modal = document.getElementById('addExperienceModal');
    if (modal) {
      modal.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  function handleSaveExperience(e) {
    e.preventDefault();

    const role = document.getElementById('newExpRole').value.trim();
    const company = document.getElementById('newExpCompany').value.trim();
    const period = document.getElementById('newExpPeriod').value.trim();
    const desc = document.getElementById('newExpDesc').value.trim();

    if (!role || !company) return;

    if (!targetUser.experience) targetUser.experience = [];
    targetUser.experience.unshift({
      role,
      company,
      period: period || '2025 — Present',
      description: desc
    });

    // Save
    const users = getUsers();
    const idx = users.findIndex(u => u.id === targetUser.id);
    if (idx !== -1) {
      users[idx] = { ...users[idx], ...targetUser };
      saveUsers(users);
    }

    closeAddExperienceModal();
    renderExperienceTimeline();
    showToast(`Experience at "${company}" added!`);
  }

  // =========================================================================
  // Initialization
  // =========================================================================
  document.addEventListener('DOMContentLoaded', () => {
    resolveProfileUser();
    renderProfile();

    // Modal close listeners
    const editClose = document.getElementById('editProfileCloseBtn');
    const editBackdrop = document.querySelector('#editProfileModal .modal-backdrop');
    if (editClose) editClose.addEventListener('click', closeEditProfileModal);
    if (editBackdrop) editBackdrop.addEventListener('click', closeEditProfileModal);

    const editForm = document.getElementById('editProfileForm');
    if (editForm) editForm.addEventListener('submit', handleSaveProfile);

    // Add Project modal listeners
    const addProjClose = document.getElementById('addProjCloseBtn');
    const addProjBackdrop = document.querySelector('#addProjectModal .modal-backdrop');
    if (addProjClose) addProjClose.addEventListener('click', closeAddProjectModal);
    if (addProjBackdrop) addProjBackdrop.addEventListener('click', closeAddProjectModal);

    const addProjForm = document.getElementById('newProjectForm');
    if (addProjForm) addProjForm.addEventListener('submit', handleSaveProject);

    // Add Experience modal listeners
    const addExpClose = document.getElementById('addExpCloseBtn');
    const addExpBackdrop = document.querySelector('#addExperienceModal .modal-backdrop');
    if (addExpClose) addExpClose.addEventListener('click', closeAddExperienceModal);
    if (addExpBackdrop) addExpBackdrop.addEventListener('click', closeAddExperienceModal);

    const addExpForm = document.getElementById('newExperienceForm');
    if (addExpForm) addExpForm.addEventListener('submit', handleSaveExperience);

    // Cover Photo Upload trigger
    const coverInput = document.getElementById('coverPhotoInput');
    const coverBtn = document.getElementById('editCoverBtn');
    if (coverBtn && coverInput) {
      coverBtn.addEventListener('click', () => coverInput.click());
      coverInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = (evt) => {
            targetUser.coverUrl = evt.target.result;
            const coverBanner = document.getElementById('profileCoverBanner');
            if (coverBanner) coverBanner.style.backgroundImage = `url(${targetUser.coverUrl})`;
            
            // Save
            const users = getUsers();
            const idx = users.findIndex(u => u.id === targetUser.id);
            if (idx !== -1) {
              users[idx] = { ...users[idx], ...targetUser };
              saveUsers(users);
            }
            showToast('Cover photo updated!');
          };
          reader.readAsDataURL(file);
        }
      });
    }
  });

  // Reactive Network Synchronization
  window.addEventListener('zoq:network-updated', () => {
    renderProfile();
  });
  window.addEventListener('storage', (e) => {
    if (e.key === 'zoq_network_state' || e.key === 'zoq_session') {
      renderProfile();
    }
  });

  // Expose API globally
  window.zoqProfile = {
    renderProfile,
    getTargetUser: () => targetUser,
    isOwner: () => isOwner
  };
})();
