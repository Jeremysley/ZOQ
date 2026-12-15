/**
 * ZOQ Authentication Controller (Prototype)
 * Manages Sign Up, Log In, Log Out, Password Visibility, Form Validation,
 * Forgot Password UI, and LocalStorage Session State.
 */

(function initZoqAuth() {
  const USERS_KEY = 'zoq_users';
  const SESSION_KEY = 'zoq_session';
  const REMEMBER_KEY = 'zoq_remembered_credentials';

  // Remembered Credentials Helpers
  function getRememberedLogin() {
    try {
      return JSON.parse(localStorage.getItem(REMEMBER_KEY));
    } catch {
      return null;
    }
  }

  function setRememberedLogin(emailOrUser, password) {
    localStorage.setItem(REMEMBER_KEY, JSON.stringify({ emailOrUser, password }));
  }

  function clearRememberedLogin() {
    localStorage.removeItem(REMEMBER_KEY);
  }

  // Seed default demo user if empty so immediate testing is effortless
  function seedDefaultUser() {
    const defaultElena = {
      id: 'usr_demo_01',
      name: 'Okoro Chioma',
      username: 'chichi',
      email: 'demo@zoq.network',
      password: 'password123',
      craft: 'Designer',
      role: 'Designer',
      avatarInitials: 'ER',
      avatarBg: 'avatar-bg-indigo',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      bio: 'Product architect & design systems lead. Crafting intuitive developer interfaces and spatial experiences.',
      skills: ['UI/UX Design', 'Figma', 'Design Systems', 'React', 'TailwindCSS'],
      interests: ['Artificial Intelligence & ML', 'Design Systems', 'Developer Tooling'],
      building: {
        title: 'Zoq Design Tokens & UI Kit',
        stage: 'In Development',
        description: 'A component library and token architecture for open collaboration platforms.'
      },
      lookingFor: ['🤝 Technical Collaborators', '💡 Co-Founders & Founding Team'],
      isOnboarded: true,
      createdAt: new Date().toISOString()
    };

    const existing = localStorage.getItem(USERS_KEY);
    if (!existing) {
      localStorage.setItem(USERS_KEY, JSON.stringify([defaultElena]));
    } else {
      try {
        let users = JSON.parse(existing);
        if (!Array.isArray(users) || users.length === 0) {
          users = [defaultElena];
        } else {
          const idx = users.findIndex(u => u.email === 'demo@zoq.network');
          if (idx !== -1) {
            users[idx] = { ...defaultElena, ...users[idx], password: users[idx].password || 'password123' };
          } else {
            users.unshift(defaultElena);
          }
        }
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
      } catch (err) {
        localStorage.setItem(USERS_KEY, JSON.stringify([defaultElena]));
      }
    }

    if (!localStorage.getItem(REMEMBER_KEY)) {
      setRememberedLogin('demo@zoq.network', 'password123');
    }
  }
  seedDefaultUser();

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

  function setSession(user) {
    const sessionData = {
      id: user.id,
      name: user.name,
      username: user.username || user.name.toLowerCase().replace(/\s+/g, '_'),
      email: user.email,
      craft: user.craft || user.role || 'Developer',
      role: user.role || user.craft || 'Developer',
      bio: user.bio || '',
      avatarInitials: user.avatarInitials,
      avatarBg: user.avatarBg || 'avatar-bg-indigo',
      avatarUrl: user.avatarUrl || '',
      skills: user.skills || [],
      interests: user.interests || [],
      building: user.building || null,
      lookingFor: user.lookingFor || [],
      isOnboarded: !!user.isOnboarded,
      token: 'zoq_proto_' + Math.random().toString(36).substr(2)
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
    updateNavAuthState();
    window.dispatchEvent(new CustomEvent('zoq:auth:change', { detail: sessionData }));
  }

  function clearSession() {
    localStorage.removeItem(SESSION_KEY);
    updateNavAuthState();
    window.dispatchEvent(new CustomEvent('zoq:auth:change', { detail: null }));
  }

  // Initials generator
  function getInitials(name) {
    if (!name) return 'Z';
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return parts[0].substr(0, 2).toUpperCase();
  }

  // Pick an avatar background
  const bgClasses = ['avatar-bg-indigo', 'avatar-bg-emerald', 'avatar-bg-amber', 'avatar-bg-rose'];
  function pickAvatarBg(index) {
    return bgClasses[index % bgClasses.length];
  }

  // Validation Helpers
  function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
  }

  function validatePassword(pass) {
    return pass && pass.length >= 6;
  }

  // Auth Operations
  function registerUser({ name, email, password, craft }) {
    const users = getUsers();
    const cleanEmail = email.trim().toLowerCase();

    if (!name || name.trim().length < 2) {
      return { success: false, error: 'Please provide your full name (min 2 characters).' };
    }
    if (!validateEmail(cleanEmail)) {
      return { success: false, error: 'Please enter a valid email address.' };
    }
    if (!validatePassword(password)) {
      return { success: false, error: 'Password must be at least 6 characters long.' };
    }
    if (users.some(u => u.email.toLowerCase() === cleanEmail)) {
      return { success: false, error: 'An account with this email address already exists.' };
    }

    const newUser = {
      id: 'usr_' + Date.now(),
      name: name.trim(),
      email: cleanEmail,
      password: password,
      craft: craft || 'Developer',
      avatarInitials: getInitials(name),
      avatarBg: pickAvatarBg(users.length),
      isOnboarded: false,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    saveUsers(users);
    setSession(newUser);
    return { success: true, user: newUser };
  }

  function loginUser(identifier, password) {
    const users = getUsers();
    const cleanId = (identifier || '').trim().toLowerCase().replace(/^@/, '');
    const cleanPass = (password || '').trim();

    if (!cleanId) {
      return { success: false, error: 'Please enter your email address or username.' };
    }
    if (!cleanPass) {
      return { success: false, error: 'Please enter your password.' };
    }

    // Match by email, username, or name (case-insensitive & whitespace trimmed)
    const user = users.find(u => {
      const uEmail = (u.email || '').trim().toLowerCase();
      const uName = (u.username || '').trim().toLowerCase().replace(/^@/, '');
      const uFullName = (u.name || '').trim().toLowerCase();
      const uDerived = (u.name || '').trim().toLowerCase().replace(/\s+/g, '_');
      return uEmail === cleanId || uName === cleanId || uFullName === cleanId || uDerived === cleanId;
    });

    if (!user) {
      return { success: false, error: `No registered account found for "${identifier}". Check your spelling or click a saved account above.` };
    }

    const expectedPass = (user.password || 'password123').trim();
    if (expectedPass !== cleanPass) {
      return {
        success: false,
        error: 'That password doesn’t look right. If you’re using a demo account, tap a saved account badge above to fill it in.'
      };
    }

    setSession(user);
    return { success: true, user };
  }

  function resetPassword(email) {
    const cleanEmail = email.trim().toLowerCase();
    if (!validateEmail(cleanEmail)) {
      return { success: false, error: 'Please enter a valid email address.' };
    }
    // Prototype: no real email is sent yet.
    return {
      success: true,
      message: `If an account exists for ${cleanEmail}, we’ll send reset instructions once email is connected. For now, this is just a prototype flow.`
    };
  }

  // =========================================================================
  // DOM & UI Controller
  // =========================================================================

  // Navbar Auth State Update
  function updateNavAuthState() {
    const session = getSession();
    const guestArea = document.getElementById('navGuestActions');
    const userArea = document.getElementById('navUserActions');

    if (!guestArea || !userArea) return;

    if (session) {
      guestArea.style.display = 'none';
      userArea.style.display = 'flex';

      const avatarEl = document.getElementById('navUserAvatar');
      const nameEl = document.getElementById('navUserName');
      const craftEl = document.getElementById('navUserCraft');
      const dropdownEmailEl = document.getElementById('dropdownUserEmail');
      const dropdownNameEl = document.getElementById('dropdownUserName');

      if (avatarEl) {
        if (session.avatarUrl) {
          avatarEl.innerHTML = `<img src="${session.avatarUrl}" alt="${session.name}" class="nav-avatar-img">`;
          avatarEl.className = 'avatar-initials avatar-has-img';
        } else {
          avatarEl.textContent = session.avatarInitials || 'Z';
          avatarEl.className = 'avatar-initials ' + (session.avatarBg || 'avatar-bg-indigo');
        }
      }
      if (nameEl) nameEl.textContent = session.name;
      if (craftEl) craftEl.textContent = session.role || session.craft;
      if (dropdownEmailEl) dropdownEmailEl.textContent = session.email;
      if (dropdownNameEl) dropdownNameEl.textContent = session.name;
    } else {
      guestArea.style.display = 'flex';
      userArea.style.display = 'none';
    }
  }
  window.updateNavAuthState = updateNavAuthState;

  // Populate Login View with Remembered Login and Saved Accounts
  function hydrateLoginView() {
    const emailInput = document.getElementById('loginEmail');
    const passInput = document.getElementById('loginPassword');
    const rememberCheckbox = document.getElementById('loginRememberMe');
    const tray = document.getElementById('savedAccountsList');

    // Autofill remembered credentials
    const remembered = getRememberedLogin();
    if (remembered) {
      if (emailInput && !emailInput.value) emailInput.value = remembered.emailOrUser || '';
      if (passInput && !passInput.value) passInput.value = remembered.password || '';
      if (rememberCheckbox) rememberCheckbox.checked = true;
    } else {
      if (emailInput && !emailInput.value) emailInput.value = 'demo@zoq.network';
      if (passInput && !passInput.value) passInput.value = 'password123';
      if (rememberCheckbox) rememberCheckbox.checked = true;
    }

    // Render Saved Accounts Tray
    if (tray) {
      tray.innerHTML = '';
      const users = getUsers();
      users.forEach(u => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'saved-account-pill';
        const isCurrent = (emailInput && (emailInput.value.toLowerCase() === u.email.toLowerCase() || emailInput.value.toLowerCase() === (u.username || '').toLowerCase()));
        if (isCurrent) btn.classList.add('active');

        btn.innerHTML = `
          <span class="pill-avatar ${u.avatarBg || 'avatar-bg-indigo'}">${u.avatarInitials || 'Z'}</span>
          <span class="pill-name">${u.name}</span>
          <span class="pill-role">${u.craft || u.role || 'Builder'}</span>
        `;

        btn.addEventListener('click', () => {
          if (emailInput) emailInput.value = u.email;
          if (passInput) passInput.value = u.password;
          if (rememberCheckbox) rememberCheckbox.checked = true;
          setRememberedLogin(u.email, u.password);

          // Clear any alerts
          const alertBox = document.getElementById('loginAlert');
          if (alertBox) alertBox.style.display = 'none';

          // Update active state
          tray.querySelectorAll('.saved-account-pill').forEach(p => p.classList.remove('active'));
          btn.classList.add('active');
        });

        tray.appendChild(btn);
      });
    }
  }

  // View Switcher inside Auth Modal
  function showAuthView(viewName) {
    const views = document.querySelectorAll('.auth-view');
    views.forEach(v => v.classList.remove('active'));

    const target = document.getElementById(viewName);
    if (target) {
      target.classList.add('active');
      if (viewName === 'authLoginView') {
        hydrateLoginView();
      }
    }

    // Clear previous alerts and errors
    document.querySelectorAll('.auth-alert').forEach(a => a.style.display = 'none');
    document.querySelectorAll('.field-error').forEach(e => e.textContent = '');
    document.querySelectorAll('.input-invalid').forEach(i => i.classList.remove('input-invalid'));
  }

  // Open modal with specific initial view
  window.openAuthModal = function (initialView = 'authSignupView') {
    const modal = document.getElementById('authModal');
    if (modal) {
      showAuthView(initialView);
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  };

  window.closeAuthModal = function () {
    const modal = document.getElementById('authModal');
    if (modal) {
      modal.classList.remove('active');
      document.body.style.overflow = '';
    }
  };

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

  // Setup DOM Event Listeners
  document.addEventListener('DOMContentLoaded', () => {
    updateNavAuthState();

    const authModal = document.getElementById('authModal');
    const closeBtn = document.querySelector('.auth-modal-close');

    if (closeBtn) {
      closeBtn.addEventListener('click', window.closeAuthModal);
    }

    if (authModal) {
      authModal.addEventListener('click', (e) => {
        if (e.target === authModal) window.closeAuthModal();
      });
    }

    // Escape Key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && authModal && authModal.classList.contains('active')) {
        window.closeAuthModal();
      }
    });

    // Attach open handlers to all relevant buttons
    document.querySelectorAll('.open-join-modal').forEach(btn => {
      btn.addEventListener('click', () => window.openAuthModal('authSignupView'));
    });

    document.querySelectorAll('.open-login-modal').forEach(btn => {
      btn.addEventListener('click', () => {
        const session = getSession();
        if (session) {
          window.location.href = 'dashboard.html';
          return;
        }
        window.openAuthModal('authLoginView');
      });
    });

    // View switch buttons inside the modal
    document.querySelectorAll('[data-switch-view]').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetView = link.getAttribute('data-switch-view');
        showAuthView(targetView);
      });
    });

    // Password Visibility Toggles
    document.querySelectorAll('.password-toggle-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const inputId = btn.getAttribute('data-target-input');
        const input = document.getElementById(inputId);
        if (!input) return;

        const isPass = input.type === 'password';
        input.type = isPass ? 'text' : 'password';
        btn.setAttribute('aria-label', isPass ? 'Hide password' : 'Show password');
        btn.innerHTML = isPass
          ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`
          : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`;
      });
    });

    // Craft selection pills in Signup View
    let selectedCraft = 'Developer';
    document.querySelectorAll('.auth-craft-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('.auth-craft-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        selectedCraft = pill.getAttribute('data-craft') || 'Developer';
      });
    });

    // =======================================================================
    // Form Submission: Sign Up
    // =======================================================================
    const signupForm = document.getElementById('authSignupForm');
    if (signupForm) {
      signupForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const alertBox = document.getElementById('signupAlert');
        const nameInput = document.getElementById('signupName');
        const emailInput = document.getElementById('signupEmail');
        const passInput = document.getElementById('signupPassword');
        const submitBtn = document.getElementById('signupSubmitBtn');

        alertBox.style.display = 'none';

        const result = registerUser({
          name: nameInput.value,
          email: emailInput.value,
          password: passInput.value,
          craft: selectedCraft
        });

        if (!result.success) {
          alertBox.textContent = result.error;
          alertBox.className = 'auth-alert auth-alert-error';
          alertBox.style.display = 'block';
          return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = 'Creating your account...';

        // Automatically remember new user's credentials
        setRememberedLogin(emailInput.value.trim(), passInput.value.trim());

        setTimeout(() => {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Create Account';
          signupForm.reset();
          window.closeAuthModal();
          showToast(`Welcome to Zoq, ${result.user.name.split(' ')[0]}! Let’s set up your profile.`);
          if (typeof window.startZoqOnboarding === 'function') {
            window.startZoqOnboarding(result.user);
          }
        }, 600);
      });
    }

    // =======================================================================
    // Form Submission: Log In
    // =======================================================================
    const loginForm = document.getElementById('authLoginForm');
    if (loginForm) {
      loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const alertBox = document.getElementById('loginAlert');
        const emailInput = document.getElementById('loginEmail');
        const passInput = document.getElementById('loginPassword');
        const submitBtn = document.getElementById('loginSubmitBtn');
        const rememberCheckbox = document.getElementById('loginRememberMe');

        alertBox.style.display = 'none';

        const result = loginUser(emailInput.value, passInput.value);

        if (!result.success) {
          alertBox.textContent = result.error;
          alertBox.className = 'auth-alert auth-alert-error';
          alertBox.style.display = 'block';
          return;
        }

        // Save or clear remembered credentials based on checkbox
        if (rememberCheckbox && rememberCheckbox.checked) {
          setRememberedLogin(emailInput.value.trim(), passInput.value.trim());
        } else {
          clearRememberedLogin();
        }

        // ===================================================================
        // Check Onboarding Status (ZOQ Auth Architecture)
        // If !user.isOnboarded -> ONBOARDING -> PROFILE -> DASHBOARD
        // If user.isOnboarded  -> DASHBOARD
        // ===================================================================
        if (!result.user.isOnboarded) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Signing you in...';
          setTimeout(() => {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Log In';
            loginForm.reset();
            window.closeAuthModal();
            showToast(`Welcome back, ${result.user.name}! Let’s finish setting up your profile.`);
            if (typeof window.startZoqOnboarding === 'function') {
              window.startZoqOnboarding(result.user);
            }
          }, 500);
          return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = 'Taking you to your dashboard...';

        // Immediately route straight to dashboard if already onboarded
        window.location.href = 'dashboard.html';
      });
    }

    // =======================================================================
    // Form Submission: Forgot Password
    // =======================================================================
    const forgotForm = document.getElementById('authForgotForm');
    if (forgotForm) {
      forgotForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const alertBox = document.getElementById('forgotAlert');
        const emailInput = document.getElementById('forgotEmail');
        const submitBtn = document.getElementById('forgotSubmitBtn');

        alertBox.style.display = 'none';
        const result = resetPassword(emailInput.value);

        if (!result.success) {
          alertBox.textContent = result.error;
          alertBox.className = 'auth-alert auth-alert-error';
          alertBox.style.display = 'block';
          return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';

        setTimeout(() => {
          alertBox.textContent = result.message;
          alertBox.className = 'auth-alert auth-alert-success';
          alertBox.style.display = 'block';
          submitBtn.disabled = false;
          submitBtn.textContent = 'Preview Reset Flow';
          emailInput.value = '';
        }, 600);
      });
    }

    // =======================================================================
    // Navbar User Profile Dropdown & Profile Triggers
    // =======================================================================
    const userTrigger = document.getElementById('navUserTrigger');
    const userDropdown = document.getElementById('navUserDropdown');

    if (userTrigger && userDropdown) {
      userTrigger.addEventListener('click', (e) => {
        e.stopPropagation();
        userDropdown.classList.toggle('active');
      });

      document.addEventListener('click', (e) => {
        if (!userDropdown.contains(e.target) && !userTrigger.contains(e.target)) {
          userDropdown.classList.remove('active');
        }
      });
    }

    const viewProfileBtn = document.getElementById('navViewProfileBtn');
    if (viewProfileBtn) {
      viewProfileBtn.addEventListener('click', () => {
        if (userDropdown) userDropdown.classList.remove('active');
        const session = getSession();
        const userParam = session ? (session.username || session.email) : 'demo@zoq.network';
        window.location.href = `profile.html?u=${encodeURIComponent(userParam)}`;
      });
    }

    const editProfileBtn = document.getElementById('navEditProfileBtn');
    if (editProfileBtn) {
      editProfileBtn.addEventListener('click', () => {
        if (userDropdown) userDropdown.classList.remove('active');
        if (typeof window.startZoqOnboarding === 'function') {
          window.startZoqOnboarding(getSession());
        }
      });
    }

    const logoutBtn = document.getElementById('navLogoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        const user = getSession();
        const name = user ? user.name : 'User';
        clearSession();
        if (userDropdown) userDropdown.classList.remove('active');
        showToast(`See you soon, ${name.split(' ')[0]}!`);
      });
    }

    // Handle URL Query Action routing (e.g. index.html?action=onboarding)
    const urlParams = new URLSearchParams(window.location.search);
    const action = urlParams.get('action');
    if (action === 'onboarding') {
      const session = getSession();
      if (session && !session.isOnboarded && typeof window.startZoqOnboarding === 'function') {
        window.startZoqOnboarding(session);
      } else if (!session) {
        window.openAuthModal('authSignupView');
      }
    } else if (action === 'signup') {
      window.openAuthModal('authSignupView');
    } else if (action === 'login') {
      window.openAuthModal('authLoginView');
    }
  });

  // Expose public API on window.zoqAuth
  window.zoqAuth = {
    getSession,
    getUsers,
    registerUser,
    loginUser,
    logout: clearSession,
    resetPassword
  };
})();
