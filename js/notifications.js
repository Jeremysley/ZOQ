/**
 * ZOQ Universal Notifications System
 * Grounded in ZOQ Team Handbook Chapters 06, 09, 10
 * Centralized state store, reactive cross-page badge updates,
 * category filtering, actionable connection invitations, and toast alerts.
 */

(function initZoqNotifications() {
  const NOTIFS_KEY = 'zoq_notifications';

  // Seed default notifications
  const DEFAULT_NOTIFICATIONS = [
    {
      id: 'notif_conn_01',
      category: 'connections',
      type: 'connection_request',
      sender: {
        id: 'usr_devon',
        name: 'Devon Vance',
        username: 'devon_v',
        initials: 'DV',
        avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
        avatarBg: 'avatar-bg-indigo'
      },
      icon: '🤝',
      text: '<strong>Devon Vance</strong> requested to connect and collaborate on <strong>Spatial Canvas 3D</strong>.',
      note: 'Loved your 3D spatial node canvas update! Would love to build out the shader pipeline together.',
      time: '12m ago',
      timestamp: Date.now() - 1000 * 60 * 12,
      unread: true,
      actionable: true,
      requestId: 'req_01',
      status: 'pending'
    },
    {
      id: 'notif_like_02',
      category: 'mentions',
      type: 'post_like',
      sender: {
        id: 'usr_sophia',
        name: 'Sophia Lin',
        username: 'sophialin',
        initials: 'SL',
        avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
        avatarBg: 'avatar-bg-emerald'
      },
      icon: '❤️',
      text: '<strong>Sophia Lin</strong> and <strong>14 others</strong> liked your project update on <strong>Zoq Design Tokens & UI Kit</strong>.',
      time: '45m ago',
      timestamp: Date.now() - 1000 * 60 * 45,
      unread: true,
      actionable: false
    },
    {
      id: 'notif_comment_03',
      category: 'mentions',
      type: 'comment',
      sender: {
        id: 'usr_marcus',
        name: 'Marcus Vance',
        username: 'marcus_v',
        initials: 'MV',
        avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
        avatarBg: 'avatar-bg-indigo'
      },
      icon: '💬',
      text: '<strong>Marcus Vance</strong> commented: <em>"Zero-knowledge proof verification circuits are ready for integration!"</em>',
      time: '2h ago',
      timestamp: Date.now() - 1000 * 60 * 120,
      unread: true,
      actionable: false
    },
    {
      id: 'notif_opp_04',
      category: 'opportunities',
      type: 'opportunity',
      sender: {
        id: 'zoq_ecosystem',
        name: 'Zoq Ecosystem Grants',
        username: 'zoqgrants',
        initials: 'ZG',
        avatarUrl: null,
        avatarBg: 'avatar-bg-rose'
      },
      icon: '🎯',
      text: 'New Fellowship Open: <strong>$25k Open-Source Builder Fellowship 2026</strong> applications are now live!',
      time: '5h ago',
      timestamp: Date.now() - 1000 * 60 * 300,
      unread: false,
      actionable: false
    },
    {
      id: 'notif_conn_05',
      category: 'connections',
      type: 'connection_accepted',
      sender: {
        id: 'usr_chloe',
        name: 'Chloe Dupont',
        username: 'chloedupont',
        initials: 'CD',
        avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
        avatarBg: 'avatar-bg-violet'
      },
      icon: '✓',
      text: '<strong>Chloe Dupont</strong> accepted your connection invitation. You can now collaborate directly.',
      time: '1d ago',
      timestamp: Date.now() - 1000 * 60 * 1440,
      unread: false,
      actionable: false
    }
  ];

  // Storage Get/Save
  function getNotifications() {
    try {
      let stored = JSON.parse(localStorage.getItem(NOTIFS_KEY));
      if (!stored || !Array.isArray(stored) || stored.length === 0) {
        saveNotifications(DEFAULT_NOTIFICATIONS);
        return DEFAULT_NOTIFICATIONS;
      }
      // Ensure essential default notifications are merged if list was created with fewer items
      let updated = false;
      DEFAULT_NOTIFICATIONS.forEach(def => {
        if (!stored.some(s => s.id === def.id)) {
          stored.push(def);
          updated = true;
        }
      });
      if (updated) {
        localStorage.setItem(NOTIFS_KEY, JSON.stringify(stored));
      }
      return stored;
    } catch {
      return DEFAULT_NOTIFICATIONS;
    }
  }

  function saveNotifications(notifs) {
    localStorage.setItem(NOTIFS_KEY, JSON.stringify(notifs));
    syncBadgeCounters();
    window.dispatchEvent(new CustomEvent('zoq:notifications-updated', { detail: notifs }));
  }

  function getUnreadCount() {
    const list = getNotifications();
    return list.filter(n => n.unread).length;
  }

  function markAsRead(id) {
    const notifs = getNotifications();
    const item = notifs.find(n => n.id === id);
    if (item && item.unread) {
      item.unread = false;
      saveNotifications(notifs);
    }
  }

  function markAllAsRead() {
    const notifs = getNotifications();
    let updated = false;
    notifs.forEach(n => {
      if (n.unread) {
        n.unread = false;
        updated = true;
      }
    });
    if (updated) {
      saveNotifications(notifs);
      showToast('All notifications marked as read.');
    }
  }

  function deleteNotification(id) {
    const notifs = getNotifications();
    const filtered = notifs.filter(n => n.id !== id);
    saveNotifications(filtered);
    showToast('Notification removed.');
  }

  function addNotification(notif) {
    const notifs = getNotifications();
    const newEntry = {
      id: notif.id || 'notif_' + Date.now(),
      category: notif.category || 'all',
      type: notif.type || 'system',
      sender: notif.sender || {
        name: 'Zoq System',
        username: 'zoq',
        initials: 'ZQ',
        avatarBg: 'avatar-bg-indigo'
      },
      icon: notif.icon || '🔔',
      text: notif.text || '',
      note: notif.note || null,
      time: 'Just now',
      timestamp: Date.now(),
      unread: true,
      actionable: notif.actionable || false,
      requestId: notif.requestId || null,
      status: notif.status || 'pending'
    };
    notifs.unshift(newEntry);
    saveNotifications(notifs);
    return newEntry;
  }

  function acceptNotificationAction(id) {
    const notifs = getNotifications();
    const notif = notifs.find(n => n.id === id);
    if (!notif) return;

    notif.status = 'accepted';
    notif.unread = false;

    // Trigger central network acceptance if actionable connection request
    if (notif.requestId && window.zoqConnections) {
      window.zoqConnections.acceptConnectionRequest(notif.requestId);
    } else if (notif.sender && window.zoqConnections) {
      window.zoqConnections.sendConnectionRequest({
        id: notif.sender.id,
        name: notif.sender.name,
        username: notif.sender.username,
        avatarUrl: notif.sender.avatarUrl,
        avatarInitials: notif.sender.initials,
        avatarBg: notif.sender.avatarBg
      });
    }

    saveNotifications(notifs);
    showToast(`Connected with ${notif.sender.name}!`);
  }

  function declineNotificationAction(id) {
    const notifs = getNotifications();
    const notif = notifs.find(n => n.id === id);
    if (!notif) return;

    notif.status = 'declined';
    notif.unread = false;

    if (notif.requestId && window.zoqConnections) {
      window.zoqConnections.rejectConnectionRequest(notif.requestId);
    }

    saveNotifications(notifs);
    showToast('Invitation declined.');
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

  // Synchronize All Bell Badges in DOM
  function syncBadgeCounters() {
    const unread = getUnreadCount();
    const badges = document.querySelectorAll('#dashBellBadge, .zoq-bell-badge');
    badges.forEach(b => {
      if (unread > 0) {
        b.textContent = unread > 9 ? '9+' : unread;
        b.style.display = 'flex';
      } else {
        b.style.display = 'none';
      }
    });

    const countPills = document.querySelectorAll('.notif-count-pill');
    countPills.forEach(p => {
      p.textContent = `${unread} unread`;
    });
  }

  // Render Flyout Content
  let currentCategory = 'all';

  function renderNotificationsFlyout(flyoutEl) {
    if (!flyoutEl) return;

    let listEl = flyoutEl.querySelector('.notif-list');
    if (!listEl) {
      flyoutEl.innerHTML = `
        <div class="notif-header">
          <div class="notif-header-left">
            <h4>Notifications</h4>
            <span class="notif-count-pill">${getUnreadCount()} unread</span>
          </div>
          <div class="notif-header-actions">
            <button type="button" class="notif-mark-read-btn" id="notifMarkAllReadBtn">Mark all read</button>
          </div>
        </div>
        <div class="notif-category-tabs">
          <button type="button" class="notif-tab-btn active" data-cat="all">All</button>
          <button type="button" class="notif-tab-btn" data-cat="unread">Unread</button>
          <button type="button" class="notif-tab-btn" data-cat="connections">Connections</button>
          <button type="button" class="notif-tab-btn" data-cat="mentions">Mentions</button>
          <button type="button" class="notif-tab-btn" data-cat="opportunities">Grants</button>
        </div>
        <div class="notif-list" id="notifList"></div>
        <div class="notif-footer">
          <a href="connections.html?tab=pending">View All Invitations →</a>
          <a href="dashboard.html">Activity Feed</a>
        </div>
      `;
      listEl = flyoutEl.querySelector('.notif-list');

      // Wire Tab Clicks
      const tabBtns = flyoutEl.querySelectorAll('.notif-tab-btn');
      tabBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          tabBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          currentCategory = btn.getAttribute('data-cat') || 'all';
          renderNotificationsFlyout(flyoutEl);
        });
      });

      // Wire Mark All Read
      const markAllBtn = flyoutEl.querySelector('#notifMarkAllReadBtn');
      if (markAllBtn) {
        markAllBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          markAllAsRead();
          renderNotificationsFlyout(flyoutEl);
        });
      }
    }

    const notifs = getNotifications();
    let filtered = notifs;

    if (currentCategory === 'unread') {
      filtered = notifs.filter(n => n.unread);
    } else if (currentCategory === 'connections') {
      filtered = notifs.filter(n => n.category === 'connections');
    } else if (currentCategory === 'mentions') {
      filtered = notifs.filter(n => n.category === 'mentions');
    } else if (currentCategory === 'opportunities') {
      filtered = notifs.filter(n => n.category === 'opportunities');
    }

    listEl.innerHTML = '';

    if (filtered.length === 0) {
      listEl.innerHTML = `
        <div class="notif-empty">
          <div class="notif-empty-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
          </div>
          <h5>No notifications here</h5>
          <p>You're completely caught up with ecosystem alerts!</p>
        </div>
      `;
      return;
    }

    filtered.forEach(n => {
      const item = document.createElement('div');
      item.className = `notif-item ${n.unread ? 'unread' : ''}`;
      item.setAttribute('data-id', n.id);

      const avatarHtml = n.sender.avatarUrl
        ? `<img src="${n.sender.avatarUrl}" alt="${n.sender.name}">`
        : `<span>${n.sender.initials || 'ZQ'}</span>`;

      const noteHtml = n.note ? `<div class="notif-note-quote">"${n.note}"</div>` : '';

      let actionsHtml = '';
      if (n.actionable && n.status === 'pending') {
        actionsHtml = `
          <div class="notif-actions">
            <button type="button" class="btn btn-primary btn-sm notif-accept-action">Accept</button>
            <button type="button" class="btn btn-glass btn-sm notif-decline-action">Decline</button>
          </div>
        `;
      } else if (n.status === 'accepted') {
        actionsHtml = `<span class="badge badge-emerald badge-sm" style="margin-top: 0.35rem; display: inline-block;">✓ Connected</span>`;
      } else if (n.status === 'declined') {
        actionsHtml = `<span class="badge badge-rose badge-sm" style="margin-top: 0.35rem; display: inline-block;">Declined</span>`;
      }

      item.innerHTML = `
        <div class="notif-avatar-wrap">
          <div class="notif-avatar ${n.sender.avatarBg || 'avatar-bg-indigo'}">
            ${avatarHtml}
          </div>
          <span class="notif-type-icon">${n.icon || '🔔'}</span>
        </div>
        <div class="notif-content">
          <p class="notif-text">${n.text}</p>
          ${noteHtml}
          <div class="notif-footer-meta">
            <span class="notif-time">${n.time}</span>
          </div>
          ${actionsHtml}
        </div>
        <button type="button" class="notif-dismiss-btn" title="Dismiss" aria-label="Dismiss notification">×</button>
      `;

      // Item click marks read
      item.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        markAsRead(n.id);
        item.classList.remove('unread');
      });

      // Dismiss click
      const dismissBtn = item.querySelector('.notif-dismiss-btn');
      if (dismissBtn) {
        dismissBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          deleteNotification(n.id);
          renderNotificationsFlyout(flyoutEl);
        });
      }

      // Accept click
      const acceptBtn = item.querySelector('.notif-accept-action');
      if (acceptBtn) {
        acceptBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          acceptNotificationAction(n.id);
          renderNotificationsFlyout(flyoutEl);
        });
      }

      // Decline click
      const declineBtn = item.querySelector('.notif-decline-action');
      if (declineBtn) {
        declineBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          declineNotificationAction(n.id);
          renderNotificationsFlyout(flyoutEl);
        });
      }

      listEl.appendChild(item);
    });
  }

  // Setup Bell Button Listeners
  function attachBellTriggers() {
    const bellButtons = document.querySelectorAll('#dashBellBtn, .zoq-bell-btn');
    bellButtons.forEach(btn => {
      // Find or create sibling flyout
      let flyout = btn.parentElement.querySelector('.notifications-flyout');
      if (!flyout) {
        flyout = document.createElement('div');
        flyout.className = 'notifications-flyout';
        btn.parentElement.style.position = 'relative';
        btn.parentElement.appendChild(flyout);
      }

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = flyout.classList.contains('active');
        // Close other open flyouts
        document.querySelectorAll('.notifications-flyout.active').forEach(f => f.classList.remove('active'));
        if (!isOpen) {
          renderNotificationsFlyout(flyout);
          flyout.classList.add('active');
        }
      });
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.notifications-flyout') && !e.target.closest('#dashBellBtn') && !e.target.closest('.zoq-bell-btn')) {
        document.querySelectorAll('.notifications-flyout.active').forEach(f => f.classList.remove('active'));
      }
    });
  }

  // Reactive Listeners
  window.addEventListener('zoq:notifications-updated', () => {
    syncBadgeCounters();
    document.querySelectorAll('.notifications-flyout.active').forEach(f => renderNotificationsFlyout(f));
  });

  window.addEventListener('storage', (e) => {
    if (e.key === NOTIFS_KEY) {
      syncBadgeCounters();
      document.querySelectorAll('.notifications-flyout.active').forEach(f => renderNotificationsFlyout(f));
    }
  });

  // Auto-init on DOM ready
  document.addEventListener('DOMContentLoaded', () => {
    getNotifications();
    syncBadgeCounters();
    attachBellTriggers();
  });

  // Expose Global Notifications API
  window.zoqNotifications = {
    getNotifications,
    saveNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    addNotification,
    acceptNotificationAction,
    declineNotificationAction,
    syncBadgeCounters,
    renderNotificationsFlyout,
    attachBellTriggers
  };
})();
