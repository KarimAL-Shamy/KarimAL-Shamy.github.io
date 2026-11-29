/**
 * @file clipboard.js
 * @description Reliable clipboard copy service with tactile button confirmation.
 */

export function initClipboardButtons(root = document, sound = null) {
  root.addEventListener('click', async (event) => {
    const btn = event.target.closest('[data-copy]');
    if (!btn) return;

    event.preventDefault();
    const text = btn.getAttribute('data-copy');
    if (!text) return;

    let copied = false;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch {
        copied = fallbackCopy(text);
      }
    } else {
      copied = fallbackCopy(text);
    }

    if (copied) {
      if (sound) sound.play('tick');
      showConfirmation(btn);
    }
  });
}

function fallbackCopy(text) {
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  area.remove();
  return ok;
}

function showConfirmation(btn) {
  const label = btn.querySelector('[data-copy-label]');
  if (btn._copyTimer) clearTimeout(btn._copyTimer);

  btn.dataset.copied = 'true';
  if (label) {
    if (!label.dataset.defaultText) label.dataset.defaultText = label.textContent;
    label.textContent = 'Copied';
  }

  btn._copyTimer = setTimeout(() => {
    delete btn.dataset.copied;
    if (label && label.dataset.defaultText) {
      label.textContent = label.dataset.defaultText;
    }
  }, 1800);
}
