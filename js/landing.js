/**
 * ZOQ Landing Page Interactions
 */
document.addEventListener('DOMContentLoaded', () => {
  // Mobile Navigation Toggle
  const mobileToggle = document.querySelector('.mobile-nav-toggle');
  const navLinks = document.querySelector('.nav-links');

  if (mobileToggle && navLinks) {
    mobileToggle.addEventListener('click', () => {
      navLinks.classList.toggle('active');
    });

    // Close mobile menu on clicking any navigation anchor
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('active');
      });
    });
  }

  // Live Collaboration Request Mockup Button
  const collabBtn = document.getElementById('heroCollabBtn');
  if (collabBtn) {
    collabBtn.addEventListener('click', () => {
      const isRequested = collabBtn.getAttribute('data-status') === 'requested';
      if (isRequested) {
        collabBtn.textContent = 'Request to Collaborate';
        collabBtn.className = 'btn btn-primary btn-sm';
        collabBtn.setAttribute('data-status', 'default');
      } else {
        collabBtn.textContent = '✓ Request Sent';
        collabBtn.className = 'btn btn-secondary btn-sm';
        collabBtn.setAttribute('data-status', 'requested');
        showToast('Collaboration request sent to the OmniAgent team!');
      }
    });
  }


  // Toast Notification Helper (Uses CSS classes instead of inline styles)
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

    setTimeout(() => {
      toast.classList.remove('visible');
    }, 3200);
  }

  // Newsletter Form Submission Handler
  const newsletterForm = document.getElementById('newsletterForm');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = newsletterForm.querySelector('.newsletter-input');
      const submitBtn = newsletterForm.querySelector('button[type="submit"]');
      if (input && input.value) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Subscribing...';
        setTimeout(() => {
          showToast(`Subscribed ${input.value} to the Zoq Dispatch!`);
          input.value = '';
          submitBtn.disabled = false;
          submitBtn.textContent = 'Subscribed ✓';
          setTimeout(() => {
            submitBtn.textContent = 'Subscribe';
          }, 2500);
        }, 600);
      }
    });
  }

  // Back to Top Button
  const backToTopBtn = document.getElementById('backToTopBtn');
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
});
