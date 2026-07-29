<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="ui.mobileMenuOpen" class="fixed inset-0 bg-black/40 z-40 lg:hidden" @click="ui.closeMobileMenu()" />
    </Transition>
    <Transition name="slide-right">
      <div v-if="ui.mobileMenuOpen" class="fixed inset-y-0 left-0 z-50 w-72 shadow-xl lg:hidden flex flex-col" style="background: var(--c-bg)">
        <div class="flex items-center justify-between px-5 py-4" style="border-bottom: 1px solid var(--c-border)">
          <RouterLink to="/" @click="ui.closeMobileMenu()" class="flex items-center gap-2">
            <div class="w-7 h-7 rounded-lg flex items-center justify-center" style="background: var(--c-primary)">
              <span class="text-white font-black text-xs">E</span>
            </div>
            <span class="font-display font-700 text-lg" style="color: var(--c-text)">Eco<span style="color: var(--c-primary)">Shop</span></span>
          </RouterLink>
          <button @click="ui.closeMobileMenu()" class="btn-icon"><XMarkIcon class="w-5 h-5" /></button>
        </div>

        <div v-if="auth.isLoggedIn" class="px-5 py-4" style="border-bottom: 1px solid var(--c-border-light); background: var(--c-primary-subtle)">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white" style="background: var(--c-primary)">
              {{ auth.userInitial }}
            </div>
            <div>
              <p class="font-semibold text-sm" style="color: var(--c-text)">{{ auth.userName }}</p>
              <p class="text-xs" style="color: var(--c-text-secondary)">{{ auth.userEmail }}</p>
            </div>
          </div>
        </div>

        <nav class="flex-1 overflow-y-auto px-4 py-4">
          <div class="space-y-1">
            <RouterLink v-for="link in mainLinks" :key="link.to" :to="link.to" @click="ui.closeMobileMenu()" class="mobile-nav-link">
              <component :is="link.icon" class="w-5 h-5" /> {{ link.label }}
            </RouterLink>
          </div>
          <div v-if="auth.isLoggedIn" class="mt-4 pt-4" style="border-top: 1px solid var(--c-border)">
            <p class="text-xs font-semibold uppercase tracking-wider px-3 mb-2" style="color: var(--c-text-muted)">My Account</p>
            <div class="space-y-1">
              <RouterLink v-for="link in accountLinks" :key="link.to" :to="link.to" @click="ui.closeMobileMenu()" class="mobile-nav-link">
                <component :is="link.icon" class="w-5 h-5" /> {{ link.label }}
              </RouterLink>
            </div>
          </div>
          <div class="mt-4 pt-4" style="border-top: 1px solid var(--c-border)">
            <div v-if="!auth.isLoggedIn" class="space-y-2">
              <RouterLink to="/login" @click="ui.closeMobileMenu()" class="btn-primary w-full justify-center">Login</RouterLink>
              <RouterLink to="/register" @click="ui.closeMobileMenu()" class="btn-outline w-full justify-center">Create Account</RouterLink>
            </div>
            <button v-else @click="handleLogout" class="flex items-center gap-3 px-3 py-2.5 w-full text-sm font-medium rounded-xl transition-colors"
              style="color: var(--c-danger)">
              <ArrowRightOnRectangleIcon class="w-5 h-5" /> Logout
            </button>
          </div>

          <!-- Dark Mode Toggle (Mobile) -->
          <div class="mt-4 pt-4" style="border-top: 1px solid var(--c-border)">
            <button @click="ui.toggleDarkMode(); ui.closeMobileMenu()" class="mobile-nav-link w-full">
              <SunIcon v-if="ui.isDark" class="w-5 h-5 text-amber-400" />
              <MoonIcon v-else class="w-5 h-5" />
              {{ ui.isDark ? 'Light Mode' : 'Dark Mode' }}
            </button>
          </div>
        </nav>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { useAuthStore } from '@/stores/authStore'
import { useUiStore } from '@/stores/uiStore'
import { useCartStore } from '@/stores/cartStore'
import {
  XMarkIcon, HomeIcon, ShoppingBagIcon, MagnifyingGlassIcon,
  ShoppingCartIcon, UserIcon, ClipboardDocumentListIcon,
  HeartIcon, MapPinIcon,  ArrowRightOnRectangleIcon, SunIcon, MoonIcon
} from '@heroicons/vue/24/outline'

const auth = useAuthStore()
const ui = useUiStore()
const cart = useCartStore()

const mainLinks = [
  { to: '/', label: 'Home', icon: HomeIcon },
  { to: '/shop', label: 'Shop', icon: ShoppingBagIcon },
  { to: '/search', label: 'Search', icon: MagnifyingGlassIcon },
  { to: '/cart', label: 'Cart (' + cart.itemCount + ')', icon: ShoppingCartIcon }
]

const accountLinks = [
  { to: '/account', label: 'My Profile', icon: UserIcon },
  { to: '/account/orders', label: 'My Orders', icon: ClipboardDocumentListIcon },
  { to: '/account/wishlist', label: 'Wishlist', icon: HeartIcon },
  { to: '/account/addresses', label: 'Addresses', icon: MapPinIcon }
]

async function handleLogout() { ui.closeMobileMenu(); await auth.logout() }
</script>

<style scoped>
.mobile-nav-link {
  @apply flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-xl transition-all duration-150;
  color: var(--c-text-secondary);
}
.mobile-nav-link:hover {
  background: var(--c-primary-pale);
  color: var(--c-primary);
}
.slide-right-enter-active, .slide-right-leave-active { transition: transform .25s ease; }
.slide-right-enter-from, .slide-right-leave-to { transform: translateX(-100%); }
.fade-enter-active, .fade-leave-active { transition: opacity .2s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>