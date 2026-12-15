/**
 * ZOQ Network & Connections Controller
 * Grounded in ZOQ Team Handbook Chapters 06, 08, 09
 * Manages Connection Requests, Accept/Reject, Removing Connections,
 * Suggested Connections, and Synchronized Network State.
 */

(function initZoqConnections() {
  const NETWORK_KEY = 'zoq_network_state';
  const SESSION_KEY = 'zoq_session';

  // Seed default network state
  const DEFAULT_NETWORK_STATE = {
    connections: [
      {
        id: 'usr_marcus',
        name: 'Marcus Vance',
        username: 'marcus_v',
        craft: 'Developer',
        roleBadge: 'Developer',
        headline: 'Lead Architect @ ZeroTrace • Rust & Cryptography',
        avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
        avatarInitials: 'MV',
        avatarBg: 'avatar-bg-indigo',
        mutualsCount: 12,
        location: 'Berlin / Remote',
        skills: ['Rust', 'ZeroKnowledge', 'Distributed Systems'],
        connectedSince: 'Jan 2026'
      },
      {
        id: 'usr_chloe',
        name: 'Chloe Dupont',
        username: 'chloedupont',
        craft: 'Designer',
        roleBadge: 'Designer',
        headline: 'Staff Design Systems Architect • WebGPU / Spatial UI',
        avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
        avatarInitials: 'CD',
        avatarBg: 'avatar-bg-violet',
        mutualsCount: 8,
        location: 'Paris / Remote',
        skills: ['Figma', 'UI/UX', 'Design Tokens', 'Three.js'],
        connectedSince: 'Feb 2026'
      },
      {
        id: 'usr_kai',
        name: 'Kai Tanaka',
        username: 'kaitanaka',
        craft: 'Researcher',
        roleBadge: 'Researcher',
        headline: 'Robotics & Embodied AI Lead • Edge Computing',
        avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
        avatarInitials: 'KT',
        avatarBg: 'avatar-bg-cyan',
        mutualsCount: 5,
        location: 'Tokyo / Remote',
        skills: ['PyTorch', 'ROS', 'Reinforcement Learning'],
        connectedSince: 'Mar 2026'
      }
    ],
    incomingRequests: [
      {
        id: 'req_01',
        fromUser: {
          id: 'usr_devon',
          name: 'Devon Vance',
          username: 'devon_v',
          craft: 'Systems Engineer',
          roleBadge: 'Developer',
          headline: 'High-performance graphics & WebGPU shaders engine builder',
          avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
          avatarInitials: 'DV',
          avatarBg: 'avatar-bg-indigo',
          mutualsCount: 6,
          skills: ['WebGPU', 'Rust', 'Three.js', 'Wasm']
        },
        note: 'Loved your Spatial Canvas 3D project update! Would love to connect and help build out the shader pipeline.',
        timestamp: '2h ago'
      },
      {
        id: 'req_02',
        fromUser: {
          id: 'usr_sophia',
          name: 'Sophia Lin',
          username: 'sophialin',
          craft: 'AI Researcher',
          roleBadge: 'Researcher',
          headline: 'Agentic synthesis loops & genomic variant calibration benchmarks',
          avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
          avatarInitials: 'SL',
          avatarBg: 'avatar-bg-emerald',
          mutualsCount: 14,
          skills: ['Genomics', 'Multi-Agent', 'BioInformatics', 'Python']
        },
        note: 'Hi Elena, your design tokens architecture is super impressive. Looking forward to connecting in the ecosystem!',
        timestamp: '1d ago'
      }
    ],
    outgoingRequests: [
      {
        id: 'out_01',
        toUser: {
          id: 'usr_liam',
          name: 'Liam Sterling',
          username: 'liam_s',
          craft: 'Founder',
          roleBadge: 'Founder',
          headline: 'Founder @ HyperGraph • Building open decentralized compute nodes',
          avatarUrl: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
          avatarInitials: 'LS',
          avatarBg: 'avatar-bg-amber',
          mutualsCount: 9,
          skills: ['Distributed Nodes', 'Go', 'Decentralized AI']
        },
        note: 'Hey Liam, interested in your compute node architecture for community projects.',
        timestamp: '3d ago'
      }
    ],
    suggestedBuilders: [
      {
        id: 'usr_sug_03',
        name: 'Alex Rivera',
        username: 'arivera_ai',
        craft: 'Founder',
        roleBadge: 'Founder',
        headline: 'Co-founder @ PromptFlow • Seeking technical frontend collaborator',
        avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
        avatarInitials: 'AR',
        avatarBg: 'avatar-bg-rose',
        mutualsCount: 7,
        location: 'San Francisco, CA',
        skills: ['Product Strategy', 'Venture', 'AI Tooling'],
        reason: 'Matches your interest in Developer Tooling'
      },
      {
        id: 'usr_sug_04',
        name: 'Zara Ahmed',
        username: 'zara_systems',
        craft: 'Developer',
        roleBadge: 'Developer',
        headline: 'Systems & Protocol Engineer • Zero-knowledge proofs & Libp2p',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        avatarInitials: 'ZA',
        avatarBg: 'avatar-bg-violet',
        mutualsCount: 11,
        location: 'London, UK',
        skills: ['Rust', 'Libp2p', 'ZeroKnowledge', 'Cryptography'],
        reason: 'Active contributor on ZeroTrace Auth'
      },
      {
        id: 'usr_sug_05',
        name: 'Maya Patel',
        username: 'mayapatel',
        craft: 'Designer',
        roleBadge: 'Designer',
        headline: 'Creative technologist & generative design experimenter',
        avatarUrl: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&auto=format&fit=crop&q=80',
        avatarInitials: 'MP',
        avatarBg: 'avatar-bg-cyan',
        mutualsCount: 4,
        location: 'Toronto, Canada',
        skills: ['Three.js', 'Generative Art', 'WebGL', 'Figma'],
        reason: 'Shared interest in Spatial Interfaces'
      },
      {
        id: 'usr_sug_06',
        name: 'Tariq Al-Mansoor',
        username: 'tariq_m',
        craft: 'Researcher',
        roleBadge: 'Researcher',
        headline: 'Postdoctoral Fellow @ OpenBio • Computational protein folding',
        avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
        avatarInitials: 'TM',
        avatarBg: 'avatar-bg-emerald',
        mutualsCount: 3,
        location: 'Cambridge, MA',
        skills: ['AlphaFold', 'BioInformatics', 'Python', 'PyMOL'],
        reason: 'Recommended for BioTech domain'
      }
    ]
  };

  // Helper: Get stored network state or default
  function getNetworkState() {
    try {
      const stored = JSON.parse(localStorage.getItem(NETWORK_KEY));
      if (!stored) {
        saveNetworkState(DEFAULT_NETWORK_STATE);
        return DEFAULT_NETWORK_STATE;
      }
      return stored;
    } catch {
      return DEFAULT_NETWORK_STATE;
    }
  }

  // Helper: Save network state and dispatch global update event
  function saveNetworkState(state) {
    localStorage.setItem(NETWORK_KEY, JSON.stringify(state));
    window.dispatchEvent(new CustomEvent('zoq:network-updated', { detail: state }));
    updateSessionConnectionsCount(state.connections.length);
  }

  // Helper: Keep active session connections count in sync
  function updateSessionConnectionsCount(count) {
    try {
      const session = JSON.parse(localStorage.getItem(SESSION_KEY));
      if (session) {
        session.connectionsCount = 145 + count; // Baseline simulated platform count + active list
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      }
    } catch {
      // Ignore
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

  // API 1: Get Connection Status for any user
  function getConnectionStatus(userId) {
    const state = getNetworkState();
    if (state.connections.some(c => c.id === userId || c.username === userId)) {
      return 'connected';
    }
    if (state.incomingRequests.some(r => r.fromUser.id === userId || r.fromUser.username === userId)) {
      return 'incoming';
    }
    if (state.outgoingRequests.some(r => r.toUser.id === userId || r.toUser.username === userId)) {
      return 'outgoing';
    }
    return 'none';
  }

  // API 2: Send Connection Request
  function sendConnectionRequest(targetUser, note = '') {
    if (!targetUser) return false;
    const user = typeof targetUser === 'string'
      ? { id: targetUser, name: targetUser, username: targetUser }
      : targetUser;

    const state = getNetworkState();
    const existingStatus = getConnectionStatus(user.id || user.username);

    if (existingStatus === 'connected') {
      showToast(`You are already connected with ${user.name}.`);
      return false;
    }
    if (existingStatus === 'outgoing') {
      showToast(`Connection request already sent to ${user.name}.`);
      return false;
    }

    const newRequest = {
      id: 'out_' + Date.now(),
      toUser: {
        id: user.id || 'usr_' + Date.now(),
        name: user.name || user.username || 'Builder',
        username: user.username || user.name || 'builder',
        craft: user.craft || user.role || 'Developer',
        roleBadge: user.roleBadge || user.craft || 'Developer',
        headline: user.headline || user.bio || 'Technology enthusiast building for the future.',
        avatarUrl: user.avatarUrl || user.avatar || null,
        avatarInitials: user.avatarInitials || user.initials || (user.name ? user.name.slice(0, 2).toUpperCase() : 'ZQ'),
        avatarBg: user.avatarBg || 'avatar-bg-indigo',
        mutualsCount: user.mutualsCount || 3,
        skills: user.skills || []
      },
      note: (note || '').trim(),
      timestamp: 'Just now'
    };

    state.outgoingRequests.unshift(newRequest);
    saveNetworkState(state);
    showToast(`Connection request sent to ${user.name}!`);
    return true;
  }

  // API 3: Cancel Outgoing Request
  function cancelConnectionRequest(userId) {
    const state = getNetworkState();
    const initialLen = state.outgoingRequests.length;
    state.outgoingRequests = state.outgoingRequests.filter(
      r => r.toUser.id !== userId && r.toUser.username !== userId
    );

    if (state.outgoingRequests.length < initialLen) {
      saveNetworkState(state);
      showToast('Connection invitation canceled.');
      return true;
    }
    return false;
  }

  // API 4: Accept Connection Request
  function acceptConnectionRequest(requestId) {
    const state = getNetworkState();
    const reqIndex = state.incomingRequests.findIndex(r => r.id === requestId);
    if (reqIndex === -1) return false;

    const request = state.incomingRequests[reqIndex];
    state.incomingRequests.splice(reqIndex, 1);

    // Add to active connections
    const newConnection = {
      id: request.fromUser.id,
      name: request.fromUser.name,
      username: request.fromUser.username,
      craft: request.fromUser.craft,
      roleBadge: request.fromUser.roleBadge,
      headline: request.fromUser.headline,
      avatarUrl: request.fromUser.avatarUrl,
      avatarInitials: request.fromUser.avatarInitials,
      avatarBg: request.fromUser.avatarBg,
      mutualsCount: request.fromUser.mutualsCount,
      location: 'Remote / Worldwide',
      skills: request.fromUser.skills || [],
      connectedSince: 'Just now'
    };

    state.connections.unshift(newConnection);
    saveNetworkState(state);

    // Add celebration notification
    addCelebrationNotification(newConnection);

    showToast(`You are now connected with ${newConnection.name}!`);
    return true;
  }

  // API 5: Reject / Decline Connection Request
  function rejectConnectionRequest(requestId) {
    const state = getNetworkState();
    const reqIndex = state.incomingRequests.findIndex(r => r.id === requestId);
    if (reqIndex === -1) return false;

    const request = state.incomingRequests[reqIndex];
    state.incomingRequests.splice(reqIndex, 1);
    saveNetworkState(state);

    showToast(`Connection request from ${request.fromUser.name} dismissed.`);
    return true;
  }

  // API 6: Remove Connection
  function removeConnection(userId) {
    const state = getNetworkState();
    const connIndex = state.connections.findIndex(
      c => c.id === userId || c.username === userId
    );

    if (connIndex === -1) return false;

    const removed = state.connections[connIndex];
    state.connections.splice(connIndex, 1);
    saveNetworkState(state);

    showToast(`Disconnected from ${removed.name}.`);
    return true;
  }

  // Helper: Push connection celebration to notifications
  function addCelebrationNotification(user) {
    if (window.zoqNotifications && typeof window.zoqNotifications.addNotification === 'function') {
      window.zoqNotifications.addNotification({
        category: 'connections',
        sender: {
          name: user.name,
          initials: user.avatarInitials || (user.name ? user.name.slice(0, 2).toUpperCase() : 'ZQ'),
          avatarBg: user.avatarBg || 'avatar-bg-emerald',
          avatarUrl: user.avatarUrl || null
        },
        icon: '🤝',
        text: `🤝 You are now connected with <strong>${user.name}</strong>. Start collaborating!`,
        time: 'Just now',
        unread: true,
        actionable: false
      });
      return;
    }

    try {
      const NOTIFS_KEY = 'zoq_notifications';
      let notifs = [];
      try {
        notifs = JSON.parse(localStorage.getItem(NOTIFS_KEY)) || [];
      } catch {
        notifs = [];
      }
      notifs.unshift({
        id: 'notif_' + Date.now(),
        category: 'connections',
        sender: {
          name: user.name,
          initials: user.avatarInitials || (user.name ? user.name.slice(0, 2).toUpperCase() : 'ZQ'),
          avatarBg: user.avatarBg || 'avatar-bg-emerald',
          avatarUrl: user.avatarUrl || null
        },
        icon: '🤝',
        text: `🤝 You are now connected with <strong>${user.name}</strong>. Start collaborating!`,
        time: 'Just now',
        unread: true,
        actionable: false
      });
      localStorage.setItem(NOTIFS_KEY, JSON.stringify(notifs));
    } catch {
      // Ignore
    }
  }

  // Initialize state in storage if not already there
  getNetworkState();

  // Expose Global Connections API
  window.zoqConnections = {
    getNetworkState,
    saveNetworkState,
    getConnectionStatus,
    sendConnectionRequest,
    cancelConnectionRequest,
    acceptConnectionRequest,
    rejectConnectionRequest,
    removeConnection,
    showToast
  };
})();
