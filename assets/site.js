window.DevkiSite = (() => {
  'use strict';

  const CRM_WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbyFwHIKslsetuHajHHLOgRVb4OxWCLulvJrydfL7_1UAi1p8JTpYn28GWoELlOJsCiiWA/exec';
  const WHATSAPP_NUMBER = '918910988797';
  const OFFICIAL_EMAIL = 'info@devkiinternational.co.in';
  const TELEGRAM_URL = 'https://t.me/devki_international_bot';

  const esc = (value) => String(value).replace(/[&<>"]/g, (ch) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]
  ));

  const debounce = (fn, wait = 180) => {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), wait);
    };
  };

  function initImageSkeletons(root = document) {
    const imgs = root.querySelectorAll('img.cimg, img.pkg-img, img.ph');
    imgs.forEach((img) => {
      if (img.complete && img.naturalWidth > 0) return;
      img.classList.add('is-loading');
      const done = () => img.classList.remove('is-loading');
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
    });
  }

  function formatIsoDate(isoValue, fallback, monthStyle) {
    if (!isoValue) return fallback;
    const parts = isoValue.split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return fallback;
    const localDate = new Date(parts[0], parts[1] - 1, parts[2]);
    return localDate.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: monthStyle || 'long',
      year: 'numeric'
    });
  }

  function logToCRM(payload) {
    if (!CRM_WEBHOOK_URL) return;
    const body = JSON.stringify(payload);
    try {
      fetch(CRM_WEBHOOK_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body,
        keepalive: true
      }).catch(() => {});
    } catch (_) {
      try {
        navigator.sendBeacon(CRM_WEBHOOK_URL, body);
      } catch (__) {}
    }
  }

  function openWhatsApp(message, statusEl) {
    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    if (statusEl) {
      statusEl.hidden = false;
      statusEl.textContent = 'Brief logged & opening WhatsApp. If blocked by your browser, ';
      const link = document.createElement('a');
      link.href = waUrl;
      link.target = '_blank';
      link.rel = 'noopener';
      link.style.color = '#fff';
      link.style.textDecoration = 'underline';
      link.textContent = 'tap here to send on WhatsApp';
      statusEl.appendChild(link);
      statusEl.appendChild(document.createTextNode('.'));
    }
    window.open(waUrl, '_blank', 'noopener');
  }

  async function copyText(text) {
    if (!navigator.clipboard || !navigator.clipboard.writeText) return false;
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_) {
      return false;
    }
  }

  async function dispatchEmail({ form, statusEl, payload, subject, body, copiedText, fallbackText }) {
    if (!form.reportValidity()) return;
    statusEl.hidden = false;
    statusEl.textContent = 'Logging brief & preparing email draft...';
    logToCRM(payload);
    const copied = await copyText(body);
    const anchor = document.createElement('a');
    anchor.href = `mailto:${OFFICIAL_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    statusEl.textContent = copied ? copiedText : fallbackText;
  }

  async function dispatchTelegram({ form, statusEl, payload, body, copiedText, fallbackText }) {
    if (!form.reportValidity()) return;
    statusEl.hidden = false;
    statusEl.textContent = 'Logging brief & opening Telegram...';
    logToCRM(payload);
    const copyPromise = copyText(body);
    // Open synchronously inside the click handler so popup blockers do not block it.
    window.open(TELEGRAM_URL, '_blank', 'noopener');
    const copied = await copyPromise;
    statusEl.textContent = copied ? copiedText : fallbackText;
  }

  function initBurgerMenu(burgerId, linksId) {
    const burger = document.getElementById(burgerId);
    const links = document.getElementById(linksId);
    if (!burger || !links) return;

    const closeMenu = (restoreFocus) => {
      if (!links.classList.contains('open')) return;
      links.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
      if (restoreFocus) burger.focus();
    };

    burger.addEventListener('click', () => {
      const isOpen = links.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(isOpen));
    });

    links.addEventListener('click', (event) => {
      if (event.target.closest('a')) closeMenu(false);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu(true);
    });

    document.addEventListener('click', (event) => {
      if (!links.contains(event.target) && !burger.contains(event.target)) {
        closeMenu(false);
      }
    });
  }

  return {
    esc,
    debounce,
    initImageSkeletons,
    formatIsoDate,
    logToCRM,
    openWhatsApp,
    copyText,
    dispatchEmail,
    dispatchTelegram,
    initBurgerMenu
  };
})();
