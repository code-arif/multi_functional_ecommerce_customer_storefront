const fs = require('fs');
const path = require('path');
const base = path.join(__dirname, '..', 'src');

function writeFile(relPath, content) {
  fs.writeFileSync(path.join(base, relPath), content, 'utf8');
  console.log('Written:', relPath);
}

// =============================================
// 1. Update main.css - Add dark mode variables + fix duplicate @import
// =============================================
const cssPath = path.join(base, 'assets/css/main.css');
let css = fs.readFileSync(cssPath, 'utf8');

// First, remove the duplicate @import at the end
css = css.replace(/\n@import url\('.*fonts\.googleapis.*'\);\s*$/, '');

// Add dark mode overrides after the :root block (before the `*, *::before...`)
const darkVars = `
/* ═══════════════════════════════════════════════════════════════
   DARK MODE — Automatic (system) + Manual (.dark class)
   Coral accents stay vibrant; backgrounds shift to deep slate
   ═══════════════════════════════════════════════════════════════ */
@media (prefers-color-scheme: dark) {
  :root {
    --c-bg: #0F172A;
    --c-surface: #1E293B;
    --c-surface-alt: #334155;
    --c-border: #334155;
    --c-border-light: #1E293B;
    --c-text: #F1F5F9;
    --c-text-secondary: #CBD5E1;
    --c-text-muted: #64748B;
    --c-primary-pale: rgba(232,93,44,0.12);
    --c-primary-subtle: rgba(232,93,44,0.06);
    --c-accent-pale: rgba(245,158,11,0.15);
    --c-success-pale: rgba(16,185,129,0.15);
    --c-danger-pale: rgba(239,68,68,0.15);
    --c-info-pale: rgba(59,130,246,0.15);
    --shadow-xs: 0 1px 2px rgba(0,0,0,0.2);
    --shadow: 0 1px 8px rgba(0,0,0,0.25);
    --shadow-md: 0 4px 16px rgba(0,0,0,0.3);
    --shadow-lg: 0 8px 32px rgba(0,0,0,0.35);
    --shadow-xl: 0 12px 48px rgba(0,0,0,0.4);
    --shadow-coral: 0 4px 16px rgba(232,93,44,0.25);
    --shadow-coral-lg: 0 8px 30px rgba(232,93,44,0.35);
  }
  .card, .card-hover { background: var(--c-surface); }
  .btn-icon, .btn-ghost { --tw-ring-offset-color: var(--c-bg); }
  .swiper-button-next, .swiper-button-prev { background: var(--c-surface); }
  img[loading="lazy"] { opacity: 0.9; }
}

.dark {
  --c-bg: #0F172A;
  --c-surface: #1E293B;
  --c-surface-alt: #334155;
  --c-border: #334155;
  --c-border-light: #1E293B;
  --c-text: #F1F5F9;
  --c-text-secondary: #CBD5E1;
  --c-text-muted: #64748B;
  --c-primary-pale: rgba(232,93,44,0.12);
  --c-primary-subtle: rgba(232,93,44,0.06);
  --c-accent-pale: rgba(245,158,11,0.15);
  --c-success-pale: rgba(16,185,129,0.15);
  --c-danger-pale: rgba(239,68,68,0.15);
  --c-info-pale: rgba(59,130,246,0.15);
  --shadow-xs: 0 1px 2px rgba(0,0,0,0.2);
  --shadow: 0 1px 8px rgba(0,0,0,0.25);
  --shadow-md: 0 4px 16px rgba(0,0,0,0.3);
  --shadow-lg: 0 8px 32px rgba(0,0,0,0.35);
  --shadow-xl: 0 12px 48px rgba(0,0,0,0.4);
  --shadow-coral: 0 4px 16px rgba(232,93,44,0.25);
  --shadow-coral-lg: 0 8px 30px rgba(232,93,44,0.35);
}
.dark .card, .dark .card-hover { background: var(--c-surface); }
.dark .swiper-button-next, .dark .swiper-button-prev { background: var(--c-surface); }
`;

// Insert dark vars before `*, *::before` selector
css = css.replace(/\n\*, \*::before/, darkVars + '\n\n*, *::before');

// Add smooth color transitions
css = css.replace(/(html \{ scroll-behavior: smooth; \})/, '$1\n* { transition: background-color 0.25s ease, border-color 0.2s ease, box-shadow 0.2s ease; }');

fs.writeFileSync(cssPath, css, 'utf8');
console.log('Updated: main.css with dark mode variables');

// =============================================
// 2. Update uiStore.js - Add dark mode state
// =============================================
writeFile('stores/uiStore.js', `import { defineStore } from "pinia";
import { ref, computed, watch } from "vue";
import { cmsService } from "@/services/cmsService";

export const useUiStore = defineStore("ui", () => {
  // ── Sidebar / Mobile menu ────────────────────────────────────
  const mobileMenuOpen = ref(false);
  const miniCartOpen = ref(false);
  const searchOpen = ref(false);

  function toggleMobileMenu() { mobileMenuOpen.value = !mobileMenuOpen.value; }
  function closeMobileMenu() { mobileMenuOpen.value = false; }
  function toggleMiniCart() { miniCartOpen.value = !miniCartOpen.value; }
  function closeMiniCart() { miniCartOpen.value = false; }
  function toggleSearch() { searchOpen.value = !searchOpen.value; }
  function closeSearch() { searchOpen.value = false; }

  // ── Dark Mode ────────────────────────────────────────────────
  const isDark = ref(false);

  function initDarkMode() {
    // Check localStorage first, then system preference
    const stored = localStorage.getItem("dark_mode");
    if (stored !== null) {
      isDark.value = stored === "true";
    } else {
      isDark.value = window.matchMedia("(prefers-color-scheme: dark)").matches;
    }
    applyDarkClass();

    // Listen for system preference changes (only if user hasn't manually set)
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
      if (localStorage.getItem("dark_mode") === null) {
        isDark.value = e.matches;
        applyDarkClass();
      }
    });
  }

  function toggleDarkMode() {
    isDark.value = !isDark.value;
    localStorage.setItem("dark_mode", isDark.value);
    applyDarkClass();
  }

  function applyDarkClass() {
    if (isDark.value) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }

  // ── Site Settings ────────────────────────────────────────────
  const settings = ref({});
  const settingsLoaded = ref(false);

  async function fetchSettings() {
    if (settingsLoaded.value) return;
    try {
      const res = await cmsService.settings();
      settings.value = res.data.data || {};
      settingsLoaded.value = true;
    } catch {}
  }

  const storeName = computed(() => settings.value.store_name || "EcoShop");
  const currencySymbol = computed(() => settings.value.currency_symbol || "\\u09F3");
  const storePhone = computed(() => settings.value.store_phone || "");
  const storeEmail = computed(() => settings.value.store_email || "");
  const freeShippingOver = computed(() => Number(settings.value.free_shipping_over) || 1000);
  const shippingCharge = computed(() => Number(settings.value.shipping_charge) || 60);
  const socialLinks = computed(() => ({
    facebook: settings.value.facebook_url,
    instagram: settings.value.instagram_url,
    twitter: settings.value.twitter_url,
    youtube: settings.value.youtube_url,
  }));

  function formatPrice(amount) {
    if (amount == null) return currencySymbol.value + "0";
    return currencySymbol.value + Number(amount).toLocaleString("en-BD");
  }

  const pageLoading = ref(false);

  return {
    mobileMenuOpen, miniCartOpen, searchOpen,
    toggleMobileMenu, closeMobileMenu,
    toggleMiniCart, closeMiniCart,
    toggleSearch, closeSearch,
    isDark, initDarkMode, toggleDarkMode, applyDarkClass,
    settings, settingsLoaded, fetchSettings,
    storeName, currencySymbol, storePhone, storeEmail,
    freeShippingOver, shippingCharge, socialLinks,
    formatPrice, pageLoading,
  };
});`);

// =============================================
// 3. Update App.vue - Init dark mode on mount
// =============================================
writeFile('App.vue', `<template>
  <div id="app">
    <router-view v-slot="{ Component, route }">
      <transition name="page" mode="out-in">
        <component :is="Component" :key="route.path" />
      </transition>
    </router-view>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useUiStore } from '@/stores/uiStore'

const ui = useUiStore()

onMounted(() => {
  ui.initDarkMode()
})
</script>

<style>
.page-enter-active, .page-leave-active { transition: opacity 0.18s ease, transform 0.18s ease; }
.page-enter-from { opacity: 0; transform: translateY(6px); }
.page-leave-to { opacity: 0; transform: translateY(-4px); }
</style>`);

// =============================================
// 4. Update AppHeader.vue - Add dark mode toggle
// =============================================
const headerPath = path.join(base, 'components/layout/AppHeader.vue');
let header = fs.readFileSync(headerPath, 'utf8');

// Add dark mode toggle button to the right actions section (before user menu)
const darkBtnHtml = `          <!-- Dark mode toggle -->
          <button @click="ui.toggleDarkMode()" class="btn-icon relative hidden sm:flex"
            :title="ui.isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'">
            <SunIcon v-if="ui.isDark" class="w-5 h-5 text-amber-400" />
            <MoonIcon v-else class="w-5 h-5" />
          </button>

          <!-- Wishlist -->`;

header = header.replace(
  '<!-- Wishlist -->',
  darkBtnHtml
);

// Add SunIcon and MoonIcon to imports
header = header.replace(
  "ArrowRightOnRectangleIcon, ClipboardDocumentListIcon, MapPinIcon, TagIcon",
  "ArrowRightOnRectangleIcon, ClipboardDocumentListIcon, MapPinIcon, TagIcon, SunIcon, MoonIcon"
);

// Add dark mode aware header background class
header = header.replace(
  'class="sticky top-0 z-50 bg-white"',
  'class="sticky top-0 z-50" style="background: var(--c-bg); box-shadow: 0 1px 3px rgba(0,0,0,.08)"'
);

// Change top bar from hardcoded bg-primary to use variable-compatible gradient
header = header.replace(
  'bg-gradient-to-r from-primary-600 to-primary-700',
  'style="background: linear-gradient(135deg, var(--c-primary-dark), var(--c-primary))"'
);

// Update mega menu dropdown background
header = header.replace(
  'class="absolute left-0 top-full mt-2 w-[700px] bg-white rounded-2xl shadow-xl border border-gray-100 z-50 overflow-hidden animate-scale-in"',
  'class="absolute left-0 top-full mt-2 w-[700px] rounded-2xl shadow-xl border z-50 overflow-hidden animate-scale-in" style="background: var(--c-surface); border-color: var(--c-border)"'
);

// Update user dropdown background
header = header.replace(
  'class="absolute right-0 top-full mt-2 w-52 bg-white rounded-2xl border border-gray-100 shadow-lg z-50 overflow-hidden animate-slide-down"',
  'class="absolute right-0 top-full mt-2 w-52 rounded-2xl border shadow-lg z-50 overflow-hidden animate-slide-down" style="background: var(--c-surface); border-color: var(--c-border)"'
);

fs.writeFileSync(headerPath, header, 'utf8');
console.log('Updated: AppHeader.vue with dark mode toggle + dark-aware backgrounds');

// =============================================
// 5. Update MobileMenu.vue - Dark-aware backgrounds
// =============================================
const mobilePath = path.join(base, 'components/layout/MobileMenu.vue');
let mobile = fs.readFileSync(mobilePath, 'utf8');

mobile = mobile.replace(
  'class="fixed inset-y-0 left-0 z-50 w-72 bg-white shadow-xl lg:hidden flex flex-col"',
  'class="fixed inset-y-0 left-0 z-50 w-72 shadow-xl lg:hidden flex flex-col" style="background: var(--c-bg)"'
);

fs.writeFileSync(mobilePath, mobile, 'utf8');
console.log('Updated: MobileMenu.vue with dark-aware background');

// =============================================
// 6. Update main.js - Init dark mode early
// =============================================
const mainPath = path.join(base, '..', 'main.js');
let main = fs.readFileSync(mainPath, 'utf8');

// Add dark mode initialization before mounting
main = main.replace(
  "Promise.all([auth.fetchMe(), cart.fetchCart(), settings.fetchSettings()]).then(\r\n  () => {\r\n    app.mount(\"#app\");\r\n  },\r\n);",
  `// ─── Initialize dark mode from localStorage (before mount to avoid flash)
const stored = localStorage.getItem("dark_mode");
if (stored === "true" || (stored === null && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
  document.documentElement.classList.add("dark");
}

Promise.all([auth.fetchMe(), cart.fetchCart(), settings.fetchSettings()]).then(
  () => {
    app.mount("#app");
  },
);`
);

fs.writeFileSync(mainPath, main, 'utf8');
console.log('Updated: main.js with early dark mode init');

console.log('\\n✅ Dark mode implementation complete!');
