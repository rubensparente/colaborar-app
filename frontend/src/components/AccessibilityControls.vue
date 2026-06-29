<template>
  <div class="accessibility-controls icon-only-controls">
    <button
      class="toolbar-btn compact-toolbar icon-only-btn"
      @click="access.toggleFont()"
      :title="access.largeFont ? 'Desativar fonte ampliada' : 'Ativar fonte ampliada'"
      :aria-label="access.largeFont ? 'Desativar fonte ampliada' : 'Ativar fonte ampliada'"
      :class="{ active: access.largeFont }"
      data-speak="Fonte ampliada"
    >
      <span class="nav-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path d="M4 20 10 4" />
          <path d="M8 14h8" />
          <path d="M14 20 20 4" />
          <path d="M16.5 14H21" />
        </svg>
      </span>
    </button>

    <button
      class="toolbar-btn compact-toolbar icon-only-btn"
      @click="access.toggleContrast()"
      :title="access.highContrast ? 'Desativar alto contraste' : 'Ativar alto contraste'"
      :aria-label="access.highContrast ? 'Desativar alto contraste' : 'Ativar alto contraste'"
      :class="{ active: access.highContrast }"
      data-speak="Contraste"
    >
      <span class="nav-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <circle cx="12" cy="12" r="8" />
          <path d="M12 4a8 8 0 0 1 0 16Z" />
        </svg>
      </span>
    </button>

    <button
      class="toolbar-btn compact-toolbar icon-only-btn"
      @click="access.toggleHoverSpeech()"
      :title="access.hoverSpeech ? 'Desativar leitura ao passar o mouse' : 'Ativar leitura ao passar o mouse'"
      :aria-label="access.hoverSpeech ? 'Desativar leitura ao passar o mouse' : 'Ativar leitura ao passar o mouse'"
      :class="{ active: access.hoverSpeech }"
      data-speak="Leitura por voz"
    >
      <span class="nav-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path d="M11 5 6 9H3v6h3l5 4V5Z" />
          <path d="M15.5 9.5a4 4 0 0 1 0 5" />
          <path d="M18 7a7 7 0 0 1 0 10" />
        </svg>
      </span>
    </button>
  </div>
</template>

<script setup>
import { useAccessibilityStore } from '../store/accessibility';
const access = useAccessibilityStore();
</script>
