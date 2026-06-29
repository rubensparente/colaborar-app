import { defineStore } from 'pinia';

export const useThemeStore = defineStore('theme', {
  state: () => ({ dark: localStorage.getItem('dark') === 'true' }),
  actions: {
    apply() { document.documentElement.classList.toggle('dark', this.dark); },
    toggle() { this.dark = !this.dark; localStorage.setItem('dark', String(this.dark)); this.apply(); }
  }
});
