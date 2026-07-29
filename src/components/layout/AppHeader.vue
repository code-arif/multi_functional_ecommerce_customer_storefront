<template>
  <header class="sticky top-0 z-50" style="background: var(--c-bg); box-shadow: 0 1px 3px rgba(0,0,0,.08)">
    <div style="background: linear-gradient(135deg, var(--c-primary-dark), var(--c-primary))" class="text-white text-[11px] py-1.5 text-center hidden sm:block font-medium tracking-wide">
      🚚 Free shipping on orders over {{ ui.formatPrice(ui.freeShippingOver) }} &nbsp;|&nbsp; 🔥 Flash Sale — Up to 70% OFF
    </div>
    <div class="app-container">
      <div class="flex items-center h-16 gap-2 md:gap-4">
        <RouterLink to="/" class="flex items-center gap-2 shrink-0 group">
          <div class="w-8 h-8 rounded-lg flex items-center justify-center transition-colors" style="background: var(--c-primary)">
            <span class="text-white font-black text-sm leading-none">E</span>
          </div>
          <span class="font-display font-700 text-xl hidden sm:block" style="color: var(--c-text)">
            Eco<span style="color: var(--c-primary)">Shop</span>
          </span>
        </RouterLink>

        <div class="hidden lg:block relative" ref="megaMenuRef">
          <button @click="megaMenuOpen = !megaMenuOpen"
            class="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200"
            :class="megaMenuOpen ? 'bg-primary-50 text-primary-700' : 'text-gray-700 hover:bg-gray-50'">
            <Bars3Icon class="w-5 h-5" />
            Categories
            <ChevronDownIcon class="w-3.5 h-3.5 transition-transform duration-200" :class="{ 'rotate-180': megaMenuOpen }" />
          </button>
          <Transition name="fade-down">
            <div v-if="megaMenuOpen"
              class="absolute left-0 top-full mt-2 w-[700px] rounded-2xl shadow-xl border z-50 overflow-hidden animate-scale-in" style="background: var(--c-surface); border-color: var(--c-border)">
              <div class="grid grid-cols-3 gap-0">
                <div v-for="cat in categories.slice(0, 12)" :key="cat.id"
                  class="px-4 py-3 hover:bg-primary-50 transition-colors cursor-pointer border-b border-r border-gray-50 group/item">
                  <RouterLink :to="`/category/${cat.slug}`" @click="megaMenuOpen = false" class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center overflow-hidden group-hover/item:scale-110 transition-transform">
                      <img v-if="cat.image_url" :src="cat.image_url" :alt="cat.name" class="w-full h-full object-cover" />
                      <TagIcon v-else class="w-5 h-5 text-gray-400" />
                    </div>
                    <div>
                      <p class="text-sm font-semibold text-gray-800 group-hover/item:text-primary-600 transition-colors">{{ cat.name }}</p>
                      <p v-if="cat.products_count" class="text-[10px] text-gray-400">{{ cat.products_count }} items</p>
                    </div>
                  </RouterLink>
                </div>
              </div>
              <RouterLink to="/shop" @click="megaMenuOpen = false"
                class="block text-center py-3 text-sm font-semibold text-primary-600 hover:bg-primary-50 transition-colors border-t border-gray-100">
                Browse All Categories →
              </RouterLink>
            </div>
          </Transition>
        </div>

        <nav class="hidden lg:flex items-center gap-1">
          <RouterLink to="/" class="nav-item" :class="{ 'nav-item-active': $route.name === 'home' }">Home</RouterLink>
          <RouterLink to="/shop" class="nav-item" :class="{ 'nav-item-active': $route.name === 'shop' }">Shop</RouterLink>
          <RouterLink to="/search" class="nav-item" :class="{ 'text-amber-600 font-bold': true }">🔥 Deals</RouterLink>
        </nav>

        <div class="flex-1 max-w-lg hidden md:block relative" ref="searchWrapRef">
          <SearchBar @select="onSearchSelect" />
        </div>

        <div class="flex items-center gap-1 ml-auto">
          <button @click="ui.toggleSearch()" class="btn-icon md:hidden">
            <MagnifyingGlassIcon class="w-5 h-5" />
          </button>
          <button @click="ui.toggleDarkMode()" class="btn-icon relative" :title="ui.isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'">
            <SunIcon v-if="ui.isDark" class="w-5 h-5 text-amber-400" />
            <MoonIcon v-else class="w-5 h-5" />
          </button>
          <RouterLink v-if="auth.isLoggedIn" to="/account/wishlist" class="btn-icon relative hidden sm:flex hover:text-red-500">
            <HeartIcon class="w-5 h-5" />
          </RouterLink>
          <button @click="ui.toggleMiniCart()" class="btn-icon relative">
            <ShoppingCartIcon class="w-5 h-5" />
            <span v-if="cart.itemCount > 0"
              class="absolute -top-1 -right-1 flex items-center justify-center text-white text-[10px] font-bold rounded-full min-w-[18px] min-h-[18px] px-0.5"
              style="background: var(--c-primary)">
              {{ cart.itemCount > 99 ? '99+' : cart.itemCount }}
            </span>
          </button>

          <div class="relative" ref="userMenuRef">
            <button v-if="auth.isLoggedIn" @click="userMenuOpen = !userMenuOpen"
              class="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl hover:bg-gray-50 transition-colors">
              <div class="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold overflow-hidden" style="background: var(--c-primary); color: white">
                <img v-if="auth.userAvatar" :src="auth.userAvatar" class="w-full h-full object-cover" />
                <span v-else>{{ auth.userInitial }}</span>
              </div>
              <span class="text-sm font-medium text-gray-700 hidden sm:block max-w-[80px] truncate">{{ auth.userName.split(' ')[0] }}</span>
              <ChevronDownIcon class="w-3.5 h-3.5 text-gray-400 transition-transform duration-200" :class="{ 'rotate-180': userMenuOpen }" />
            </button>

            <Transition name="slide-down">
              <div v-if="auth.isLoggedIn && userMenuOpen"
                class="absolute right-0 top-full mt-2 w-52 rounded-2xl border shadow-lg z-50 overflow-hidden animate-slide-down" style="background: var(--c-surface); border-color: var(--c-border)">
                <div class="px-4 py-3 border-b border-gray-50">
                  <p class="text-sm font-semibold text-gray-900">{{ auth.userName }}</p>
                  <p class="text-xs text-gray-400">{{ auth.userEmail }}</p>
                </div>
                <RouterLink to="/account" @click="userMenuOpen = false" class="dropdown-item"><UserIcon class="w-4 h-4" /> My Profile</RouterLink>
                <RouterLink to="/account/orders" @click="userMenuOpen = false" class="dropdown-item"><ClipboardDocumentListIcon class="w-4 h-4" /> My Orders</RouterLink>
                <RouterLink to="/track-order" @click="userMenuOpen = false" class="dropdown-item"><MapPinIcon class="w-4 h-4" /> Track Order</RouterLink>
                <RouterLink to="/account/wishlist" @click="userMenuOpen = false" class="dropdown-item"><HeartIcon class="w-4 h-4" /> Wishlist</RouterLink>
                <div class="border-t border-gray-100 my-1" />
                <button @click="handleLogout" class="dropdown-item text-red-500 w-full"><ArrowRightOnRectangleIcon class="w-4 h-4" /> Logout</button>
              </div>
            </Transition>

            <div v-if="!auth.isLoggedIn" class="flex items-center gap-2">
              <RouterLink to="/login" class="btn-ghost text-sm hidden sm:inline-flex">Login</RouterLink>
              <RouterLink to="/register" class="btn-primary text-sm">Sign Up</RouterLink>
            </div>
          </div>

          <button @click="ui.toggleMobileMenu()" class="btn-icon lg:hidden ml-1">
            <Bars3Icon v-if="!ui.mobileMenuOpen" class="w-5 h-5" />
            <XMarkIcon v-else class="w-5 h-5" />
          </button>
        </div>
      </div>

      <div v-if="ui.searchOpen" class="pb-3 md:hidden animate-slide-down">
        <SearchBar @select="onSearchSelect" :autofocus="true" />
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { onClickOutside } from '@vueuse/core'
import SearchBar from '@/components/common/SearchBar.vue'
import { useAuthStore } from '@/stores/authStore'
import { useCartStore } from '@/stores/cartStore'
import { useUiStore } from '@/stores/uiStore'
import { categoryService } from '@/services/categoryService'
import {
  MagnifyingGlassIcon, ShoppingCartIcon, HeartIcon, UserIcon,
  ChevronDownIcon, Bars3Icon, XMarkIcon,
  ArrowRightOnRectangleIcon, ClipboardDocumentListIcon, MapPinIcon, TagIcon, SunIcon, MoonIcon
} from '@heroicons/vue/24/outline'

const auth = useAuthStore()
const cart = useCartStore()
const ui = useUiStore()
const router = useRouter()

const userMenuOpen = ref(false)
const megaMenuOpen = ref(false)
const userMenuRef = ref(null)
const searchWrapRef = ref(null)
const megaMenuRef = ref(null)
const categories = ref([])

onClickOutside(userMenuRef, () => { userMenuOpen.value = false })
onClickOutside(megaMenuRef, () => { megaMenuOpen.value = false })

onMounted(async () => {
  try {
    const res = await categoryService.tree()
    categories.value = res.data?.data || []
  } catch {}
})

async function handleLogout() {
  userMenuOpen.value = false
  await auth.logout()
}

function onSearchSelect(slug) {
  ui.closeSearch()
  router.push({ name: 'product', params: { slug } })
}
</script>

<style scoped>
.nav-item { @apply px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150; color: var(--c-text-secondary); }
.nav-item:hover { color: var(--c-primary); background: var(--c-primary-pale); }
.nav-item-active { color: var(--c-primary); background: var(--c-primary-pale); font-weight: 600; }
.dropdown-item { @apply flex items-center gap-3 px-4 py-2.5 text-sm transition-colors cursor-pointer w-full text-left; color: var(--c-text-secondary); }
.dropdown-item:hover { background: var(--c-primary-pale); color: var(--c-primary); }
.slide-down-enter-active, .slide-down-leave-active { transition: opacity .15s ease, transform .15s ease; }
.slide-down-enter-from, .slide-down-leave-to { opacity: 0; transform: translateY(-6px); }
.fade-down-enter-active, .fade-down-leave-active { transition: opacity .15s ease, transform .15s ease; }
.fade-down-enter-from, .fade-down-leave-to { opacity: 0; transform: translateY(-8px); }
</style>