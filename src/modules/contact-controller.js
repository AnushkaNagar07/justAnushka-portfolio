import { getIcon } from './icons.js';

/**
 * Handles accessible Copy Email behavior on desktop & mobile,
 * with graceful fallback when `navigator.clipboard` is restricted.
 */
export class ContactController {
  constructor(email) {
    this.email = email;
    this.resetTimer = null;
    this.init();
  }

  init() {
    const copyBtn = document.getElementById('copy-email-btn');
    if (!copyBtn) return;

    copyBtn.addEventListener('click', () => this.copyEmail(copyBtn));
  }

  async copyEmail(button) {
    const labelEl = button.querySelector('[data-copy-label]');
    const iconEl = button.querySelector('[data-copy-icon]');
    const feedbackEl = document.getElementById('copy-email-feedback');

    let copied = false;

    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(this.email);
        copied = true;
      } catch {
        copied = this.fallbackCopy(this.email);
      }
    } else {
      copied = this.fallbackCopy(this.email);
    }

    clearTimeout(this.resetTimer);

    if (copied) {
      button.classList.add('copied');
      if (labelEl) labelEl.textContent = 'Copied';
      if (iconEl) iconEl.innerHTML = getIcon('check');
      if (feedbackEl) {
        feedbackEl.textContent = `Copied ${this.email} to clipboard.`;
        feedbackEl.dataset.state = 'success';
      }
    } else {
      if (labelEl) labelEl.textContent = 'Select Email';
      if (feedbackEl) {
        feedbackEl.textContent = `Could not copy automatically. Email: ${this.email}`;
        feedbackEl.dataset.state = 'warning';
      }
    }

    this.resetTimer = setTimeout(() => {
      button.classList.remove('copied');
      if (labelEl) labelEl.textContent = 'Copy Email';
      if (iconEl) iconEl.innerHTML = getIcon('copy');
      if (feedbackEl) {
        feedbackEl.textContent = '';
        delete feedbackEl.dataset.state;
      }
    }, 2800);
  }

  fallbackCopy(text) {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.top = '-9999px';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      textarea.setSelectionRange(0, text.length);
      const ok = document.execCommand('copy');
      textarea.remove();
      return Boolean(ok);
    } catch {
      return false;
    }
  }
}
