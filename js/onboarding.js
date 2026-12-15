/**
 * ZOQ People Profile Onboarding Controller
 * Grounded in ZOQ Team Handbook (Chapters 06, 07, 08, 09)
 * Guides new builders through crafting their complete Proof-of-Craft People Profile.
 */

(function initZoqOnboarding() {
  const USERS_KEY = 'zoq_users';
  const SESSION_KEY = 'zoq_session';

  // Preset builder avatars
  const AVATAR_PRESETS = [
    { id: 'preset_1', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80', label: 'Builder 1' },
    { id: 'preset_2', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80', label: 'Builder 2' },
    { id: 'preset_3', url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80', label: 'Builder 3' },
    { id: 'preset_4', url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80', label: 'Builder 4' }
  ];

  // Default skills suggestions
  const POPULAR_SKILLS = [
    'TypeScript', 'React', 'Python', 'Rust', 'Next.js', 'Go', 
    'PyTorch', 'UI/UX Design', 'Figma', 'Node.js', 'Docker', 
    'Solidity', 'GraphQL', 'TailwindCSS', 'PostgreSQL', 'WebGPU'
  ];

  // Default interests
  const POPULAR_INTERESTS = [
    'Artificial Intelligence & ML',
    'Open Source Software',
    'Distributed Systems',
    'Web3 & Decentralization',
    'Climate Tech & Clean Energy',
    'Biotech & Healthcare',
    'Developer Tooling',
    'Robotics & Hardware',
    'Design Systems',
    'Startups & Venture'
  ];

  // Default looking-for goals
  const POPULAR_GOALS = [
    '🤝 Technical Collaborators',
    '🚀 Projects to Join',
    '💡 Co-Founders & Founding Team',
    '💼 Job & Internship Opportunities',
    '🧪 Beta Testers & Feedback',
    '🌱 Mentorship & Knowledge',
    '💰 Grants & Hackathons'
  ];

  // Active onboarding state
  let currentStep = 1;
  const totalSteps = 4;
  let activeUser = null;

  let profileState = {
    name: '',
    username: '',
    avatarUrl: '',
    role: 'Developer',
    bio: '',
    skills: [],
    interests: [],
    building: {
      title: '',
      description: '',
      stage: 'In Development'
    },
    lookingFor: []
  };

  // Helper: Get users from storage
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
    if (typeof window.updateNavAuthState === 'function') {
      window.updateNavAuthState();
    }
  }

  // Generate username candidate from name
  function generateUsername(name) {
    if (!name) return 'builder_' + Math.floor(Math.random() * 899 + 100);
    const base = name.toLowerCase().replace(/[^a-z0-9]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '');
    return (base || 'builder') + (base.length < 3 ? '_' + Math.floor(Math.random() * 899 + 100) : '');
  }

  // Check username uniqueness
  function isUsernameAvailable(username, userId) {
    const clean = username.trim().toLowerCase().replace(/^@/, '');
    const users = getUsers();
    return !users.some(u => u.id !== userId && (u.username || '').toLowerCase() === clean);
  }

  // =========================================================================
  // DOM Elements Cache
  // =========================================================================
  let modal, backdrop, wizardContainer;
  let stepPills, stepSections, progressBar;
  let prevBtn, nextBtn, submitBtn;

  function initDOMElements() {
    modal = document.getElementById('onboardingModal');
    if (!modal) return false;

    backdrop = modal.querySelector('.onboarding-backdrop');
    wizardContainer = modal.querySelector('.onboarding-dialog');
    stepPills = modal.querySelectorAll('.step-indicator-pill');
    stepSections = modal.querySelectorAll('.onboarding-step-pane');
    progressBar = document.getElementById('onboardingProgressBar');
    
    prevBtn = document.getElementById('onboardingPrevBtn');
    nextBtn = document.getElementById('onboardingNextBtn');
    submitBtn = document.getElementById('onboardingSubmitBtn');

    return true;
  }

  // =========================================================================
  // Onboarding Wizard Initialization
  // =========================================================================
  function startOnboarding(user) {
    if (!initDOMElements()) return;

    activeUser = user || getSession();
    if (!activeUser) return;

    // Prefill profile state from existing user data or sensible defaults
    profileState = {
      name: activeUser.name || '',
      username: activeUser.username || generateUsername(activeUser.name),
      avatarUrl: activeUser.avatarUrl || '',
      role: activeUser.craft || activeUser.role || 'Developer',
      bio: activeUser.bio || '',
      skills: Array.isArray(activeUser.skills) && activeUser.skills.length ? [...activeUser.skills] : ['TypeScript', 'React', 'Node.js'],
      interests: Array.isArray(activeUser.interests) && activeUser.interests.length ? [...activeUser.interests] : ['Artificial Intelligence & ML', 'Open Source Software'],
      building: activeUser.building ? { ...activeUser.building } : {
        title: '',
        description: '',
        stage: 'In Development'
      },
      lookingFor: Array.isArray(activeUser.lookingFor) && activeUser.lookingFor.length ? [...activeUser.lookingFor] : ['🤝 Technical Collaborators', '💡 Co-Founders & Founding Team']
    };

    // Populate form fields
    populateStep1();
    populateStep2();
    populateStep3();

    // Reset to step 1
    goToStep(1);

    // Open Modal
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeOnboarding() {
    if (!modal) return;
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }

  // =========================================================================
  // Step Navigation
  // =========================================================================
  function goToStep(step) {
    if (step < 1 || step > totalSteps) return;

    // Validate current step before advancing
    if (step > currentStep) {
      const valid = validateStep(currentStep);
      if (!valid) return;
    }

    currentStep = step;

    // Update progress bar
    const progressPercent = ((currentStep - 1) / (totalSteps - 1)) * 100;
    if (progressBar) {
      progressBar.style.width = `${progressPercent}%`;
    }

    // Update step pills
    stepPills.forEach((pill, idx) => {
      const stepNum = idx + 1;
      pill.classList.remove('active', 'completed');
      if (stepNum === currentStep) {
        pill.classList.add('active');
      } else if (stepNum < currentStep) {
        pill.classList.add('completed');
      }
    });

    // Update step panes
    stepSections.forEach((pane) => {
      const paneStep = parseInt(pane.getAttribute('data-step'), 10);
      if (paneStep === currentStep) {
        pane.classList.add('active');
      } else {
        pane.classList.remove('active');
      }
    });

    // Navigation buttons state
    if (prevBtn) {
      prevBtn.style.visibility = currentStep === 1 ? 'hidden' : 'visible';
    }

    if (currentStep === totalSteps) {
      if (nextBtn) nextBtn.style.display = 'none';
      if (submitBtn) submitBtn.style.display = 'inline-flex';
      renderLiveProfilePreview();
    } else {
      if (nextBtn) nextBtn.style.display = 'inline-flex';
      if (submitBtn) submitBtn.style.display = 'none';
    }

    // Scroll dialog to top
    if (wizardContainer) {
      wizardContainer.scrollTop = 0;
    }
  }

  // =========================================================================
  // Step Validation
  // =========================================================================
  function showStepAlert(stepNum, msg) {
    const alertBox = document.getElementById(`step${stepNum}Alert`);
    if (alertBox) {
      alertBox.textContent = msg;
      alertBox.className = 'auth-alert auth-alert-error';
      alertBox.style.display = 'block';
    }
  }

  function clearStepAlert(stepNum) {
    const alertBox = document.getElementById(`step${stepNum}Alert`);
    if (alertBox) {
      alertBox.style.display = 'none';
    }
  }

  function validateStep(step) {
    clearStepAlert(step);

    if (step === 1) {
      const nameInput = document.getElementById('onboardName');
      const userInput = document.getElementById('onboardUsername');
      const bioInput = document.getElementById('onboardBio');

      const nameVal = nameInput ? nameInput.value.trim() : '';
      const rawUser = userInput ? userInput.value.trim().replace(/^@/, '') : '';
      const bioVal = bioInput ? bioInput.value.trim() : '';

      if (!nameVal || nameVal.length < 2) {
        showStepAlert(1, 'Please enter your full name (minimum 2 characters).');
        if (nameInput) nameInput.focus();
        return false;
      }

      if (!rawUser || !/^[a-zA-Z0-9_]{3,24}$/.test(rawUser)) {
        showStepAlert(1, 'Username must be 3-24 characters containing letters, numbers, and underscores.');
        if (userInput) userInput.focus();
        return false;
      }

      if (!isUsernameAvailable(rawUser, activeUser ? activeUser.id : null)) {
        showStepAlert(1, `The username @${rawUser} is already taken. Please choose another.`);
        if (userInput) userInput.focus();
        return false;
      }

      if (!profileState.role) {
        showStepAlert(1, 'Please select your primary role in the ecosystem.');
        return false;
      }

      profileState.name = nameVal;
      profileState.username = rawUser;
      profileState.bio = bioVal;
      return true;
    }

    if (step === 2) {
      if (!profileState.skills || profileState.skills.length === 0) {
        showStepAlert(2, 'Please select or add at least one core skill.');
        return false;
      }
      if (!profileState.interests || profileState.interests.length === 0) {
        showStepAlert(2, 'Please choose at least one technical interest or domain.');
        return false;
      }
      return true;
    }

    if (step === 3) {
      const projTitleInput = document.getElementById('onboardProjTitle');
      const projDescInput = document.getElementById('onboardProjDesc');
      const projStageSelect = document.getElementById('onboardProjStage');

      profileState.building = {
        title: projTitleInput ? projTitleInput.value.trim() : '',
        description: projDescInput ? projDescInput.value.trim() : '',
        stage: projStageSelect ? projStageSelect.value : 'In Development'
      };

      if (!profileState.lookingFor || profileState.lookingFor.length === 0) {
        showStepAlert(3, 'Please select at least one goal you are looking for on Zoq.');
        return false;
      }
      return true;
    }

    return true;
  }

  // =========================================================================
  // Populate Step Form Controls
  // =========================================================================
  function populateStep1() {
    const nameInput = document.getElementById('onboardName');
    const userInput = document.getElementById('onboardUsername');
    const bioInput = document.getElementById('onboardBio');
    const bioCount = document.getElementById('bioCharCount');

    if (nameInput) nameInput.value = profileState.name;
    if (userInput) userInput.value = profileState.username;
    if (bioInput) {
      bioInput.value = profileState.bio;
      if (bioCount) bioCount.textContent = `${profileState.bio.length}/160`;
    }

    // Role selection cards
    const roleCards = modal.querySelectorAll('.onboard-role-card');
    roleCards.forEach(card => {
      const r = card.getAttribute('data-role');
      if (r.toLowerCase() === (profileState.role || '').toLowerCase()) {
        card.classList.add('selected');
      } else {
        card.classList.remove('selected');
      }
    });

    // Avatar preview update
    updateAvatarPreview();
  }

  function updateAvatarPreview() {
    const previewContainer = document.getElementById('onboardAvatarPreview');
    const removeBtn = document.getElementById('onboardRemoveAvatarBtn');

    if (!previewContainer) return;

    if (profileState.avatarUrl) {
      previewContainer.innerHTML = `<img src="${profileState.avatarUrl}" alt="Profile Preview" class="onboard-avatar-img">`;
      if (removeBtn) removeBtn.style.display = 'inline-flex';
    } else {
      const initials = (profileState.name ? profileState.name.trim().split(/\s+/).map(p => p[0]).join('').slice(0, 2) : 'Z').toUpperCase();
      previewContainer.innerHTML = `<span class="onboard-avatar-initials">${initials}</span>`;
      if (removeBtn) removeBtn.style.display = 'none';
    }
  }

  function populateStep2() {
    renderSkillsTags();
    renderSuggestedSkills();
    renderInterestsPills();
  }

  function renderSkillsTags() {
    const container = document.getElementById('onboardSkillsList');
    if (!container) return;

    container.innerHTML = '';
    profileState.skills.forEach(skill => {
      const tag = document.createElement('span');
      tag.className = 'tag-chip';
      tag.innerHTML = `
        <span>${skill}</span>
        <button type="button" class="tag-chip-remove" aria-label="Remove skill ${skill}" data-skill="${skill}">×</button>
      `;
      container.appendChild(tag);
    });
  }

  function renderSuggestedSkills() {
    const container = document.getElementById('onboardPopularSkills');
    if (!container) return;

    container.innerHTML = '';
    POPULAR_SKILLS.forEach(skill => {
      const isSelected = profileState.skills.includes(skill);
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `quick-tag-chip ${isSelected ? 'selected' : ''}`;
      chip.textContent = `+ ${skill}`;
      chip.setAttribute('data-skill', skill);
      container.appendChild(chip);
    });
  }

  function renderInterestsPills() {
    const container = document.getElementById('onboardInterestsGrid');
    if (!container) return;

    container.innerHTML = '';
    POPULAR_INTERESTS.forEach(interest => {
      const isSelected = profileState.interests.includes(interest);
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = `interest-pill-btn ${isSelected ? 'selected' : ''}`;
      pill.innerHTML = `
        <span class="interest-pill-icon">${isSelected ? '✓' : '•'}</span>
        <span>${interest}</span>
      `;
      pill.setAttribute('data-interest', interest);
      container.appendChild(pill);
    });
  }

  function populateStep3() {
    const projTitleInput = document.getElementById('onboardProjTitle');
    const projDescInput = document.getElementById('onboardProjDesc');
    const projStageSelect = document.getElementById('onboardProjStage');

    if (projTitleInput) projTitleInput.value = profileState.building.title || '';
    if (projDescInput) projDescInput.value = profileState.building.description || '';
    if (projStageSelect && profileState.building.stage) {
      projStageSelect.value = profileState.building.stage;
    }

    renderGoalsGrid();
  }

  function renderGoalsGrid() {
    const container = document.getElementById('onboardGoalsGrid');
    if (!container) return;

    container.innerHTML = '';
    POPULAR_GOALS.forEach(goal => {
      const isSelected = profileState.lookingFor.includes(goal);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `goal-card-btn ${isSelected ? 'selected' : ''}`;
      btn.innerHTML = `
        <span class="goal-checkbox">${isSelected ? '✓' : ''}</span>
        <span class="goal-label">${goal}</span>
      `;
      btn.setAttribute('data-goal', goal);
      container.appendChild(btn);
    });
  }

  // =========================================================================
  // Step 4: Render Live Profile Card Preview
  // =========================================================================
  function renderLiveProfilePreview() {
    const previewBox = document.getElementById('liveProfileCardPreview');
    if (!previewBox) return;

    const initials = (profileState.name ? profileState.name.trim().split(/\s+/).map(p => p[0]).join('').slice(0, 2) : 'Z').toUpperCase();
    const avatarHtml = profileState.avatarUrl
      ? `<img src="${profileState.avatarUrl}" alt="${profileState.name}" class="profile-card-avatar-img">`
      : `<div class="profile-card-avatar-placeholder">${initials}</div>`;

    const buildingBoxHtml = profileState.building.title ? `
      <div class="profile-preview-project-box">
        <div class="project-box-header">
          <span class="project-box-eyebrow">CURRENTLY BUILDING</span>
          <span class="badge badge-emerald">${profileState.building.stage || 'In Development'}</span>
        </div>
        <h4 class="project-box-title">${profileState.building.title}</h4>
        <p class="project-box-desc">${profileState.building.description || 'Exploring and engineering technical solutions.'}</p>
      </div>
    ` : `
      <div class="profile-preview-project-box project-box-placeholder">
        <span class="project-box-eyebrow">CURRENT STATUS</span>
        <h4 class="project-box-title">Open to Collaborations & Early Ideas</h4>
        <p class="project-box-desc">Ready to contribute skills to high-impact projects on Zoq.</p>
      </div>
    `;

    const skillsHtml = profileState.skills.map(s => `<span class="profile-skill-badge">${s}</span>`).join('');
    const interestsHtml = profileState.interests.map(i => `<span class="profile-interest-badge">${i}</span>`).join('');
    const goalsHtml = profileState.lookingFor.map(g => `<span class="profile-goal-badge">${g}</span>`).join('');

    previewBox.innerHTML = `
      <div class="zoq-people-card">
        <div class="people-card-header">
          <div class="people-card-avatar-wrap">
            ${avatarHtml}
            <span class="people-status-dot" title="Active Builder"></span>
          </div>
          <div class="people-card-identity">
            <div class="people-name-row">
              <h3 class="people-name">${profileState.name}</h3>
              <span class="badge">${profileState.role}</span>
            </div>
            <p class="people-handle">@${profileState.username}</p>
          </div>
        </div>

        <p class="people-bio">${profileState.bio || 'Technology enthusiast building for the future.'}</p>

        ${buildingBoxHtml}

        <div class="people-section-block">
          <div class="people-section-title">CORE SKILLS</div>
          <div class="people-badges-row">${skillsHtml}</div>
        </div>

        <div class="people-section-block">
          <div class="people-section-title">INTERESTS & DOMAINS</div>
          <div class="people-badges-row">${interestsHtml}</div>
        </div>

        <div class="people-section-block">
          <div class="people-section-title">LOOKING FOR</div>
          <div class="people-badges-row">${goalsHtml}</div>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // Save Completed Profile
  // =========================================================================
  function completeOnboarding() {
    if (!activeUser) return;

    const users = getUsers();
    const userIndex = users.findIndex(u => u.id === activeUser.id);

    const enrichedProfile = {
      name: profileState.name,
      username: profileState.username,
      avatarUrl: profileState.avatarUrl,
      craft: profileState.role,
      role: profileState.role,
      bio: profileState.bio,
      skills: profileState.skills,
      interests: profileState.interests,
      building: profileState.building,
      lookingFor: profileState.lookingFor,
      isOnboarded: true,
      updatedAt: new Date().toISOString()
    };

    if (userIndex !== -1) {
      users[userIndex] = {
        ...users[userIndex],
        ...enrichedProfile
      };
      saveUsers(users);
    }

    // Update active session
    updateSession(enrichedProfile);

    // Close wizard and notify
    closeOnboarding();
    if (typeof window.showToast === 'function') {
      window.showToast(`Profile created! Welcome to the Zoq Network, @${profileState.username}`);
    }

    // Fire profile completed event
    window.dispatchEvent(new CustomEvent('zoq:profile:updated', { detail: enrichedProfile }));

    // In accordance with ZOQ Authentication Architecture:
    // ONBOARDING -> PROFILE -> DASHBOARD
    window.location.href = `profile.html?u=${encodeURIComponent(profileState.username)}&new=true`;
  }

  // =========================================================================
  // Profile Viewer Modal (For "View Profile" from Navbar)
  // =========================================================================
  function openProfileModal(user) {
    const targetUser = user || getSession();
    if (!targetUser) return;

    const viewerModal = document.getElementById('profileViewerModal');
    const container = document.getElementById('profileViewerContent');
    if (!viewerModal || !container) return;

    const initials = (targetUser.name ? targetUser.name.trim().split(/\s+/).map(p => p[0]).join('').slice(0, 2) : 'Z').toUpperCase();
    const avatarHtml = targetUser.avatarUrl
      ? `<img src="${targetUser.avatarUrl}" alt="${targetUser.name}" class="profile-card-avatar-img">`
      : `<div class="profile-card-avatar-placeholder">${initials}</div>`;

    const skills = Array.isArray(targetUser.skills) && targetUser.skills.length ? targetUser.skills : ['Builder'];
    const interests = Array.isArray(targetUser.interests) && targetUser.interests.length ? targetUser.interests : ['Technology'];
    const lookingFor = Array.isArray(targetUser.lookingFor) && targetUser.lookingFor.length ? targetUser.lookingFor : ['Collaborators'];

    const buildingBoxHtml = (targetUser.building && targetUser.building.title) ? `
      <div class="profile-preview-project-box">
        <div class="project-box-header">
          <span class="project-box-eyebrow">CURRENTLY BUILDING</span>
          <span class="badge badge-emerald">${targetUser.building.stage || 'In Development'}</span>
        </div>
        <h4 class="project-box-title">${targetUser.building.title}</h4>
        <p class="project-box-desc">${targetUser.building.description || 'Exploring and engineering technical solutions.'}</p>
      </div>
    ` : `
      <div class="profile-preview-project-box project-box-placeholder">
        <span class="project-box-eyebrow">CURRENT STATUS</span>
        <h4 class="project-box-title">Open to Collaborations & Projects</h4>
        <p class="project-box-desc">Ready to connect and build together.</p>
      </div>
    `;

    container.innerHTML = `
      <div class="zoq-people-card viewer-card">
        <div class="people-card-header">
          <div class="people-card-avatar-wrap">
            ${avatarHtml}
            <span class="people-status-dot" title="Active Builder"></span>
          </div>
          <div class="people-card-identity">
            <div class="people-name-row">
              <h3 class="people-name">${targetUser.name}</h3>
              <span class="badge">${targetUser.role || targetUser.craft || 'Developer'}</span>
            </div>
            <p class="people-handle">@${targetUser.username || targetUser.name.toLowerCase().replace(/\s+/g, '_')}</p>
          </div>
        </div>

        <p class="people-bio">${targetUser.bio || 'Technology enthusiast building for the future.'}</p>

        ${buildingBoxHtml}

        <div class="people-section-block">
          <div class="people-section-title">CORE SKILLS</div>
          <div class="people-badges-row">${skills.map(s => `<span class="profile-skill-badge">${s}</span>`).join('')}</div>
        </div>

        <div class="people-section-block">
          <div class="people-section-title">INTERESTS & DOMAINS</div>
          <div class="people-badges-row">${interests.map(i => `<span class="profile-interest-badge">${i}</span>`).join('')}</div>
        </div>

        <div class="people-section-block">
          <div class="people-section-title">LOOKING FOR</div>
          <div class="people-badges-row">${lookingFor.map(g => `<span class="profile-goal-badge">${g}</span>`).join('')}</div>
        </div>
      </div>
    `;

    viewerModal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeProfileModal() {
    const viewerModal = document.getElementById('profileViewerModal');
    if (viewerModal) {
      viewerModal.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  // =========================================================================
  // DOM Event Listeners Setup
  // =========================================================================
  document.addEventListener('DOMContentLoaded', () => {
    initDOMElements();

    // Backdrop / Close click
    if (backdrop) {
      backdrop.addEventListener('click', () => {
        closeOnboarding();
      });
    }

    const closeBtn = document.getElementById('onboardingCloseBtn');
    if (closeBtn) {
      closeBtn.addEventListener('click', closeOnboarding);
    }

    // Prev / Next / Submit Buttons
    if (prevBtn) {
      prevBtn.addEventListener('click', () => goToStep(currentStep - 1));
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => goToStep(currentStep + 1));
    }
    if (submitBtn) {
      submitBtn.addEventListener('click', completeOnboarding);
    }

    // Step 1: Username format auto-clean
    const userInput = document.getElementById('onboardUsername');
    if (userInput) {
      userInput.addEventListener('input', (e) => {
        const clean = e.target.value.replace(/[^a-zA-Z0-9_]/g, '').toLowerCase();
        e.target.value = clean;
      });
    }

    // Step 1: Bio character counter
    const bioInput = document.getElementById('onboardBio');
    const bioCount = document.getElementById('bioCharCount');
    if (bioInput && bioCount) {
      bioInput.addEventListener('input', (e) => {
        bioCount.textContent = `${e.target.value.length}/160`;
      });
    }

    // Step 1: Role card click
    const roleContainer = document.getElementById('onboardRoleGrid');
    if (roleContainer) {
      roleContainer.addEventListener('click', (e) => {
        const card = e.target.closest('.onboard-role-card');
        if (!card) return;
        roleContainer.querySelectorAll('.onboard-role-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        profileState.role = card.getAttribute('data-role');
      });
    }

    // Step 1: Avatar Upload File Reader
    const fileInput = document.getElementById('onboardAvatarInput');
    if (fileInput) {
      fileInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
          showStepAlert(1, 'Please select a valid image file (PNG, JPG, WebP).');
          return;
        }

        if (file.size > 2 * 1024 * 1024) {
          showStepAlert(1, 'Image file size should be less than 2MB.');
          return;
        }

        const reader = new FileReader();
        reader.onload = (loadEvt) => {
          profileState.avatarUrl = loadEvt.target.result;
          updateAvatarPreview();
        };
        reader.readAsDataURL(file);
      });
    }

    // Step 1: Remove Avatar
    const removeAvatarBtn = document.getElementById('onboardRemoveAvatarBtn');
    if (removeAvatarBtn) {
      removeAvatarBtn.addEventListener('click', () => {
        profileState.avatarUrl = '';
        if (fileInput) fileInput.value = '';
        updateAvatarPreview();
      });
    }

    // Step 1: Avatar Presets Click
    const presetsContainer = document.getElementById('onboardAvatarPresets');
    if (presetsContainer) {
      AVATAR_PRESETS.forEach(preset => {
        const imgBtn = document.createElement('button');
        imgBtn.type = 'button';
        imgBtn.className = 'avatar-preset-btn';
        imgBtn.innerHTML = `<img src="${preset.url}" alt="${preset.label}">`;
        imgBtn.addEventListener('click', () => {
          profileState.avatarUrl = preset.url;
          updateAvatarPreview();
        });
        presetsContainer.appendChild(imgBtn);
      });
    }

    // Step 2: Add Custom Skill
    const skillInput = document.getElementById('onboardCustomSkillInput');
    const addSkillBtn = document.getElementById('onboardAddSkillBtn');

    function addCustomSkill() {
      if (!skillInput) return;
      const skillName = skillInput.value.trim();
      if (!skillName) return;

      if (!profileState.skills.some(s => s.toLowerCase() === skillName.toLowerCase())) {
        profileState.skills.push(skillName);
        renderSkillsTags();
        renderSuggestedSkills();
      }
      skillInput.value = '';
    }

    if (addSkillBtn) {
      addSkillBtn.addEventListener('click', addCustomSkill);
    }
    if (skillInput) {
      skillInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          addCustomSkill();
        }
      });
    }

    // Step 2: Remove Skill Tag
    const skillsList = document.getElementById('onboardSkillsList');
    if (skillsList) {
      skillsList.addEventListener('click', (e) => {
        const removeBtn = e.target.closest('.tag-chip-remove');
        if (!removeBtn) return;
        const skillToRemove = removeBtn.getAttribute('data-skill');
        profileState.skills = profileState.skills.filter(s => s !== skillToRemove);
        renderSkillsTags();
        renderSuggestedSkills();
      });
    }

    // Step 2: Click Suggested Skill Chip
    const popularSkills = document.getElementById('onboardPopularSkills');
    if (popularSkills) {
      popularSkills.addEventListener('click', (e) => {
        const chip = e.target.closest('.quick-tag-chip');
        if (!chip) return;
        const skill = chip.getAttribute('data-skill');
        if (profileState.skills.includes(skill)) {
          profileState.skills = profileState.skills.filter(s => s !== skill);
        } else {
          profileState.skills.push(skill);
        }
        renderSkillsTags();
        renderSuggestedSkills();
      });
    }

    // Step 2: Click Interest Pill
    const interestsGrid = document.getElementById('onboardInterestsGrid');
    if (interestsGrid) {
      interestsGrid.addEventListener('click', (e) => {
        const pill = e.target.closest('.interest-pill-btn');
        if (!pill) return;
        const interest = pill.getAttribute('data-interest');
        if (profileState.interests.includes(interest)) {
          profileState.interests = profileState.interests.filter(i => i !== interest);
        } else {
          profileState.interests.push(interest);
        }
        renderInterestsPills();
      });
    }

    // Step 3: Click Looking For Goal
    const goalsGrid = document.getElementById('onboardGoalsGrid');
    if (goalsGrid) {
      goalsGrid.addEventListener('click', (e) => {
        const btn = e.target.closest('.goal-card-btn');
        if (!btn) return;
        const goal = btn.getAttribute('data-goal');
        if (profileState.lookingFor.includes(goal)) {
          profileState.lookingFor = profileState.lookingFor.filter(g => g !== goal);
        } else {
          profileState.lookingFor.push(goal);
        }
        renderGoalsGrid();
      });
    }

    // Profile Viewer Close
    const closeViewerBtn = document.getElementById('profileViewerCloseBtn');
    const viewerBackdrop = document.querySelector('#profileViewerModal .modal-backdrop');
    if (closeViewerBtn) closeViewerBtn.addEventListener('click', closeProfileModal);
    if (viewerBackdrop) viewerBackdrop.addEventListener('click', closeProfileModal);

    // Edit Profile button in profile viewer
    const editProfileBtn = document.getElementById('profileViewerEditBtn');
    if (editProfileBtn) {
      editProfileBtn.addEventListener('click', () => {
        closeProfileModal();
        startOnboarding(getSession());
      });
    }
  });

  // Expose API on window
  window.startZoqOnboarding = startOnboarding;
  window.openProfileModal = openProfileModal;
  window.closeProfileModal = closeProfileModal;
})();
