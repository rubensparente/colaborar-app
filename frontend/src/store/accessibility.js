import { defineStore } from 'pinia';

export const useAccessibilityStore = defineStore('accessibility', {
  state: () => ({
    largeFont: localStorage.getItem('largeFont') === 'true',
    highContrast: localStorage.getItem('highContrast') === 'true',
    hoverSpeech: localStorage.getItem('hoverSpeech') === 'true'
  }),
  actions: {
    apply() {
      document.documentElement.classList.toggle('large-font', this.largeFont);
      document.documentElement.classList.toggle('high-contrast', this.highContrast);
      document.documentElement.classList.toggle('hover-speech-enabled', this.hoverSpeech);
    },
    toggleFont() {
      this.largeFont = !this.largeFont;
      localStorage.setItem('largeFont', String(this.largeFont));
      this.apply();
    },
    toggleContrast() {
      this.highContrast = !this.highContrast;
      localStorage.setItem('highContrast', String(this.highContrast));
      this.apply();
    },
    toggleHoverSpeech() {
      this.hoverSpeech = !this.hoverSpeech;
      localStorage.setItem('hoverSpeech', String(this.hoverSpeech));
      this.apply();
      if (!this.hoverSpeech && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    }
  }
});
