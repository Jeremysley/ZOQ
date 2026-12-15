/**
 * ZOQ Connections Page Controller (connections.html)
 * Drives Tab switching, My Connections rendering, Pending Requests,
 * Suggested Builders, Search Filtering, and Action Modals.
 */

(function initConnectionsPage() {
  let activeTab = 'my-connections';
  let activeFilter = 'All';
  let searchQuery = '';
  let pendingTargetUser = null;
  let removeTargetUserId = null;

  function renderMetrics() {
    const state = window.zoqConnections.getNetworkState();
    const totalConnEl = document.getElementById('statTotalConnections');
    const pendingReqEl = document.getElementById('statPendingInvitations');
    const sentReqEl = document.getElementById('statSentRequests');
    const suggestedEl = document.getElementById('statSuggestedBuilders');

    const badgeMyConn = document.getElementById('tabBadgeMyConn');
    const badgePending = document.getElementById('tabBadgePending');
    const badgeSuggested = document.getElementById('tabBadgeSuggested');

    const totalCount = 145 + state.connections.length;
    if (totalConnEl) totalConnEl.textContent = totalCount;
    if (pendingReqEl) pendingReqEl.textContent = state.incomingRequests.length;
    if (sentReqEl) sentReqEl.textContent = state.outgoingRequests.length;
    if (suggestedEl) suggestedEl.textContent = state.suggestedBuilders.length;

    if (badgeMyConn) badgeMyConn.textContent = state.connections.length;
    if (badgePending) badgePending.textContent = state.incomingRequests.length;
    if (badgeSuggested) badgeSuggested.textContent = state.suggestedBuilders.length;
  }

  // =========================================================================
  // Tab 1: Render My Connections
  // =========================================================================
  function renderMyConnections() {
    const grid = document.getElementById('myConnectionsGrid');
    const emptyState = document.getElementById('myConnectionsEmpty');
    if (!grid) return;

    grid.innerHTML = '';
    const state = window.zoqConnections.getNetworkState();
    let connections = state.connections;

    // Filter by Role Chip
    if (activeFilter !== 'All') {
      connections = connections.filter(c => 
        (c.craft && c.craft.toLowerCase() === activeFilter.toLowerCase()) ||
        (c.roleBadge && c.roleBadge.toLowerCase() === activeFilter.toLowerCase())
      );
    }

    // Filter by Search Query
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      connections = connections.filter(c => 
        c.name.toLowerCase().includes(q) ||
        c.username.toLowerCase().includes(q) ||
        (c.headline && c.headline.toLowerCase().includes(q)) ||
        (c.skills && c.skills.some(s => s.toLowerCase().includes(q)))
      );
    }

    if (connections.length === 0) {
      if (emptyState) emptyState.style.display = 'flex';
      grid.style.display = 'none';
      return;
    }

    if (emptyState) emptyState.style.display = 'none';
    grid.style.display = 'grid';

    connections.forEach(conn => {
      const card = document.createElement('div');
      card.className = 'connection-card';

      const avatarHtml = conn.avatarUrl 
        ? `<img src="${conn.avatarUrl}" alt="${conn.name}">` 
        : conn.avatarInitials;

      const skillsHtml = (conn.skills || []).map(s => `<span class="conn-skill-tag">${s}</span>`).join('');

      card.innerHTML = `
        <div class="conn-card-top">
          <div class="conn-avatar-wrap">
            ${avatarHtml}
            <span class="conn-status-dot" title="Active in ecosystem"></span>
          </div>
          <div class="conn-meta-block">
            <div class="conn-name-row">
              <h4>${conn.name}</h4>
              <span class="conn-role-pill">${conn.roleBadge || conn.craft}</span>
            </div>
            <p class="conn-handle">@${conn.username}</p>
            <p class="conn-headline">${conn.headline || 'Building innovative systems on Zoq.'}</p>
          </div>
        </div>

        <div class="conn-card-middle">
          <span class="conn-mutuals-chip">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
            ${conn.mutualsCount || 6} mutual connections
          </span>
          <div class="conn-skills-cluster">${skillsHtml}</div>
        </div>

        <div class="conn-card-bottom">
          <a href="profile.html?u=${encodeURIComponent(conn.username)}" class="btn btn-glass btn-sm">
            View Profile
          </a>

          <div class="conn-menu-wrap">
            <button type="button" class="conn-menu-btn" aria-label="Connection options">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1"></circle><circle cx="19" cy="12" r="1"></circle><circle cx="5" cy="12" r="1"></circle></svg>
            </button>
            <div class="conn-dropdown">
              <button type="button" class="conn-dropdown-item message-action">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                <span>Message</span>
              </button>
              <button type="button" class="conn-dropdown-item text-danger remove-action">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                <span>Remove Connection</span>
              </button>
            </div>
          </div>
        </div>
      `;

      // Event: Dropdown toggle
      const menuBtn = card.querySelector('.conn-menu-btn');
      const dropdown = card.querySelector('.conn-dropdown');
      if (menuBtn && dropdown) {
        menuBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          document.querySelectorAll('.conn-dropdown').forEach(d => {
            if (d !== dropdown) d.classList.remove('active');
          });
          dropdown.classList.toggle('active');
        });
      }

      // Event: Message
      const messageBtn = card.querySelector('.message-action');
      if (messageBtn) {
        messageBtn.addEventListener('click', () => {
          dropdown.classList.remove('active');
          if (window.zoqMessages) {
            window.zoqMessages.sendMessageToUser(conn.username || conn.name);
          } else {
            window.zoqConnections.showToast(`Message thread opened with ${conn.name}.`);
          }
        });
      }

      // Event: Remove Connection Confirmation
      const removeBtn = card.querySelector('.remove-action');
      if (removeBtn) {
        removeBtn.addEventListener('click', () => {
          dropdown.classList.remove('active');
          openRemoveModal(conn);
        });
      }

      grid.appendChild(card);
    });
  }

  // =========================================================================
  // Tab 2: Render Pending Requests
  // =========================================================================
  function renderPendingRequests() {
    const incomingList = document.getElementById('incomingRequestsList');
    const outgoingList = document.getElementById('outgoingRequestsList');
    const emptyIncoming = document.getElementById('emptyIncomingMsg');
    const emptyOutgoing = document.getElementById('emptyOutgoingMsg');

    const state = window.zoqConnections.getNetworkState();

    // 1. Incoming
    if (incomingList) {
      incomingList.innerHTML = '';
      if (state.incomingRequests.length === 0) {
        if (emptyIncoming) emptyIncoming.style.display = 'block';
      } else {
        if (emptyIncoming) emptyIncoming.style.display = 'none';
        state.incomingRequests.forEach(req => {
          const card = document.createElement('div');
          card.className = 'invitation-card';

          const avatarHtml = req.fromUser.avatarUrl 
            ? `<img src="${req.fromUser.avatarUrl}" alt="${req.fromUser.name}">` 
            : req.fromUser.avatarInitials;

          card.innerHTML = `
            <div class="invitation-top-row">
              <div class="invitation-user-cluster">
                <div class="conn-avatar-wrap">
                  ${avatarHtml}
                </div>
                <div>
                  <div class="conn-name-row">
                    <h4>${req.fromUser.name}</h4>
                    <span class="conn-role-pill">${req.fromUser.roleBadge || req.fromUser.craft}</span>
                  </div>
                  <p class="conn-handle">@${req.fromUser.username} • Received ${req.timestamp}</p>
                  <p class="conn-headline">${req.fromUser.headline}</p>
                </div>
              </div>
              <span class="conn-mutuals-chip">👥 ${req.fromUser.mutualsCount || 4} mutuals</span>
            </div>

            ${req.note ? `
              <div class="invitation-note-bubble">
                “${req.note}”
              </div>
            ` : ''}

            <div class="invitation-actions-strip">
              <button type="button" class="btn btn-glass btn-sm decline-req-btn">Decline</button>
              <button type="button" class="btn btn-primary btn-sm accept-req-btn">Accept Invitation</button>
            </div>
          `;

          const acceptBtn = card.querySelector('.accept-req-btn');
          const declineBtn = card.querySelector('.decline-req-btn');

          if (acceptBtn) {
            acceptBtn.addEventListener('click', () => {
              window.zoqConnections.acceptConnectionRequest(req.id);
              renderMetrics();
              renderPendingRequests();
              renderMyConnections();
            });
          }

          if (declineBtn) {
            declineBtn.addEventListener('click', () => {
              window.zoqConnections.rejectConnectionRequest(req.id);
              renderMetrics();
              renderPendingRequests();
            });
          }

          incomingList.appendChild(card);
        });
      }
    }

    // 2. Outgoing
    if (outgoingList) {
      outgoingList.innerHTML = '';
      if (state.outgoingRequests.length === 0) {
        if (emptyOutgoing) emptyOutgoing.style.display = 'block';
      } else {
        if (emptyOutgoing) emptyOutgoing.style.display = 'none';
        state.outgoingRequests.forEach(req => {
          const card = document.createElement('div');
          card.className = 'invitation-card';

          const avatarHtml = req.toUser.avatarUrl 
            ? `<img src="${req.toUser.avatarUrl}" alt="${req.toUser.name}">` 
            : req.toUser.avatarInitials;

          card.innerHTML = `
            <div class="invitation-top-row">
              <div class="invitation-user-cluster">
                <div class="conn-avatar-wrap">
                  ${avatarHtml}
                </div>
                <div>
                  <div class="conn-name-row">
                    <h4>${req.toUser.name}</h4>
                    <span class="conn-role-pill">${req.toUser.roleBadge || req.toUser.craft}</span>
                  </div>
                  <p class="conn-handle">@${req.toUser.username} • Sent ${req.timestamp}</p>
                  <p class="conn-headline">${req.toUser.headline}</p>
                </div>
              </div>
              <span class="badge badge-amber badge-sm">Pending Response</span>
            </div>

            <div class="invitation-actions-strip">
              <button type="button" class="btn btn-outline btn-sm withdraw-req-btn">Withdraw Request</button>
            </div>
          `;

          const withdrawBtn = card.querySelector('.withdraw-req-btn');
          if (withdrawBtn) {
            withdrawBtn.addEventListener('click', () => {
              window.zoqConnections.cancelConnectionRequest(req.toUser.id);
              renderMetrics();
              renderPendingRequests();
            });
          }

          outgoingList.appendChild(card);
        });
      }
    }
  }

  // =========================================================================
  // Tab 3: Render Suggested Builders
  // =========================================================================
  function renderSuggestedBuilders() {
    const grid = document.getElementById('suggestedBuildersGrid');
    if (!grid) return;

    grid.innerHTML = '';
    const state = window.zoqConnections.getNetworkState();

    state.suggestedBuilders.forEach(builder => {
      const status = window.zoqConnections.getConnectionStatus(builder.id);
      const card = document.createElement('div');
      card.className = 'connection-card';

      const avatarHtml = builder.avatarUrl 
        ? `<img src="${builder.avatarUrl}" alt="${builder.name}">` 
        : builder.avatarInitials;

      const skillsHtml = (builder.skills || []).map(s => `<span class="conn-skill-tag">${s}</span>`).join('');

      let actionBtnHtml = `<button type="button" class="btn btn-primary btn-sm connect-suggested-btn">+ Connect</button>`;
      if (status === 'connected') {
        actionBtnHtml = `<button type="button" class="btn btn-outline btn-sm" disabled>✓ Connected</button>`;
      } else if (status === 'outgoing') {
        actionBtnHtml = `<button type="button" class="btn btn-glass btn-sm cancel-outgoing-btn">⏳ Requested (Cancel)</button>`;
      }

      card.innerHTML = `
        <div class="conn-card-top">
          <div class="conn-avatar-wrap">
            ${avatarHtml}
          </div>
          <div class="conn-meta-block">
            <div class="conn-name-row">
              <h4>${builder.name}</h4>
              <span class="conn-role-pill">${builder.roleBadge || builder.craft}</span>
            </div>
            <p class="conn-handle">@${builder.username}</p>
            <p class="conn-headline">${builder.headline}</p>
          </div>
        </div>

        <div class="conn-card-middle">
          <span class="conn-mutuals-chip">
            💡 ${builder.reason}
          </span>
          <div class="conn-skills-cluster">${skillsHtml}</div>
        </div>

        <div class="conn-card-bottom">
          <a href="profile.html?u=${encodeURIComponent(builder.username)}" class="btn btn-glass btn-sm">Profile</a>
          ${actionBtnHtml}
        </div>
      `;

      const connectBtn = card.querySelector('.connect-suggested-btn');
      if (connectBtn) {
        connectBtn.addEventListener('click', () => {
          openSendRequestModal(builder);
        });
      }

      const cancelBtn = card.querySelector('.cancel-outgoing-btn');
      if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
          window.zoqConnections.cancelConnectionRequest(builder.id);
          renderMetrics();
          renderSuggestedBuilders();
        });
      }

      grid.appendChild(card);
    });
  }

  // =========================================================================
  // Send Request Modal
  // =========================================================================
  function openSendRequestModal(builder) {
    pendingTargetUser = builder;
    const modal = document.getElementById('sendRequestModal');
    const nameEl = document.getElementById('sendReqTargetName');
    const noteInput = document.getElementById('sendReqNoteInput');

    if (nameEl) nameEl.textContent = builder.name;
    if (noteInput) noteInput.value = '';

    if (modal) {
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  }

  function closeSendRequestModal() {
    const modal = document.getElementById('sendRequestModal');
    if (modal) {
      modal.classList.remove('active');
      document.body.style.overflow = '';
    }
    pendingTargetUser = null;
  }

  // =========================================================================
  // Remove Connection Modal
  // =========================================================================
  function openRemoveModal(builder) {
    removeTargetUserId = builder.id;
    const modal = document.getElementById('removeConnModal');
    const nameEl = document.getElementById('removeTargetName');

    if (nameEl) nameEl.textContent = builder.name;

    if (modal) {
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  }

  function closeRemoveModal() {
    const modal = document.getElementById('removeConnModal');
    if (modal) {
      modal.classList.remove('active');
      document.body.style.overflow = '';
    }
    removeTargetUserId = null;
  }

  // =========================================================================
  // DOM Initialization & Event Listeners
  // =========================================================================
  document.addEventListener('DOMContentLoaded', () => {
    renderMetrics();
    renderMyConnections();
    renderPendingRequests();
    renderSuggestedBuilders();

    // Tab Switching
    document.querySelectorAll('.network-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.network-tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeTab = btn.getAttribute('data-tab');

        document.querySelectorAll('.network-tab-panel').forEach(panel => {
          panel.style.display = panel.id === `tabPanel_${activeTab}` ? 'block' : 'none';
        });
      });
    });

    // Role Filter Chips
    document.querySelectorAll('.network-filter-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('.network-filter-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        activeFilter = chip.getAttribute('data-role') || 'All';
        renderMyConnections();
      });
    });

    // Search Input
    const searchInput = document.getElementById('connSearchInput');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.trim();
        renderMyConnections();
      });
    }

    // Modal Events: Send Request
    const sendReqForm = document.getElementById('sendRequestForm');
    const cancelSendBtn = document.getElementById('cancelSendReqBtn');
    const closeSendModalBtn = document.getElementById('closeSendReqModalBtn');

    if (sendReqForm) {
      sendReqForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!pendingTargetUser) return;
        const note = document.getElementById('sendReqNoteInput').value;
        window.zoqConnections.sendConnectionRequest(pendingTargetUser, note);
        closeSendRequestModal();
        renderMetrics();
        renderSuggestedBuilders();
        renderPendingRequests();
      });
    }

    if (cancelSendBtn) cancelSendBtn.addEventListener('click', closeSendRequestModal);
    if (closeSendModalBtn) closeSendModalBtn.addEventListener('click', closeSendRequestModal);

    // Modal Events: Remove Connection
    const confirmRemoveBtn = document.getElementById('confirmRemoveBtn');
    const cancelRemoveBtn = document.getElementById('cancelRemoveBtn');
    const closeRemoveModalBtn = document.getElementById('closeRemoveModalBtn');

    if (confirmRemoveBtn) {
      confirmRemoveBtn.addEventListener('click', () => {
        if (removeTargetUserId) {
          window.zoqConnections.removeConnection(removeTargetUserId);
          closeRemoveModal();
          renderMetrics();
          renderMyConnections();
          renderSuggestedBuilders();
        }
      });
    }

    if (cancelRemoveBtn) cancelRemoveBtn.addEventListener('click', closeRemoveModal);
    if (closeRemoveModalBtn) closeRemoveModalBtn.addEventListener('click', closeRemoveModal);

    // Global document click to close open dropdown menus
    document.addEventListener('click', () => {
      document.querySelectorAll('.conn-dropdown').forEach(d => d.classList.remove('active'));
    });

    // Listen to network updates from other components
    window.addEventListener('zoq:network-updated', () => {
      renderMetrics();
      renderMyConnections();
      renderPendingRequests();
      renderSuggestedBuilders();
    });
  });
})();
