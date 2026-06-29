<template><RouterView /></template>
<script setup>
import { onMounted, onBeforeUnmount } from 'vue';
import { useThemeStore } from './store/theme';
import { useAccessibilityStore } from './store/accessibility';
import { speak } from './utils/speak';

const theme = useThemeStore();
const access = useAccessibilityStore();

let lastElement = null;
let lastText = '';
let lastSpokenAt = 0;

function getSpeakTarget(event) {
  const selector = [
    'button',
    'a',
    'input',
    'textarea',
    'select',
    'label',
    '[role="button"]',
    '.menu-item',
    '.nav-pill',
    '.icon-btn',
    '.post-content',
    '.comment-item',
    '.premium-comment-item',
    '.profile-bio',
    '.profile-main-copy',
    '.profile-section-head',
    '.create-pro-section',
    '.create-pro-author',
    '.story-item',
    '.mini-user-row',
    '.user-chip',
    '.brand-copy',
    'h1',
    'h2',
    'h3',
    'p',
    'small',
    'strong',
    'span'
  ].join(', ');
  return event.target?.closest?.(selector) || null;
}

function getElementText(el) {
  if (!el) return '';

  const text = (
    el.getAttribute('data-speak') ||
    el.getAttribute('aria-label') ||
    el.getAttribute('title') ||
    el.getAttribute('placeholder') ||
    el.innerText ||
    el.textContent ||
    ''
  ).replace(/\s+/g, ' ').trim();

  if (!text) return '';

  // Evita leituras muito longas em cards grandes.
  return text.length > 220 ? `${text.slice(0, 220)}...` : text;
}

function handleSpeak(event) {
  if (!access.hoverSpeech) return;

  const el = getSpeakTarget(event);
  if (!el) return;

  const text = getElementText(el);
  if (!text) return;

  const now = Date.now();
  if (el === lastElement && text === lastText && now - lastSpokenAt < 1200) return;

  lastElement = el;
  lastText = text;
  lastSpokenAt = now;
  speak(text);
}

function stopSpeech() {
  if (access.hoverSpeech && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

onMounted(() => {
  theme.apply();
  access.apply();
  document.addEventListener('mouseover', handleSpeak, true);
  document.addEventListener('focusin', handleSpeak, true);
  document.addEventListener('mousedown', stopSpeech, true);
});

onBeforeUnmount(() => {
  document.removeEventListener('mouseover', handleSpeak, true);
  document.removeEventListener('focusin', handleSpeak, true);
  document.removeEventListener('mousedown', stopSpeech, true);
});
</script>
