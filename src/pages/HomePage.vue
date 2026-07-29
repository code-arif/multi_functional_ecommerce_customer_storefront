<template>
  <DefaultLayout>
    <!-- Hero Slider -->
    <section class="relative overflow-hidden">
      <div v-if="sliders.length" class="relative">
        <div class="overflow-hidden">
          <div class="flex transition-transform duration-700 ease-in-out" :style="{ transform: 'translateX(-' + activeSlide * 100 + '%)' }">
            <div v-for="slide in sliders" :key="slide.id" class="min-w-full">
              <div class="flex flex-col md:flex-row items-center gap-10" :class="slide.bg_color ? '' : 'bg-gradient-to-br from-primary-50 via-white to-white'"
                :style="slide.bg_color ? { background: slide.bg_color } : {}">
                <div class="app-container py-14 md:py-20 w-full">
                  <div class="flex flex-col md:flex-row items-center gap-10">
                    <div class="flex-1 animate-fade-up">
                      <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6 text-xs font-bold uppercase tracking-wider"
                        style="background: var(--c-primary-pale); color: var(--c-primary)">
                        ✦ Best Online Store
                      </div>
                      <h1 class="font-display text-4xl md:text-6xl font-800 leading-tight tracking-tight mb-5" style="color: var(--c-text)">
                        {{ slide.title }}
                      </h1>
                      <p v-if="slide.subtitle" class="text-lg mb-8 max-w-md" style="color: var(--c-text-secondary)">{{ slide.subtitle }}</p>
                      <div class="flex flex-wrap gap-3">
                        <a v-if="slide.link" :href="slide.link" class="btn-primary-lg">{{ slide.button_text || 'Shop Now' }} →</a>
                        <RouterLink to="/search" class="btn-outline text-base px-7 py-3.5">View Deals</RouterLink>
                      </div>
                    </div>
                    <div class="flex-1 flex justify-center">
                      <img :src="slide.image_url" :alt="slide.title" class="max-h-80 object-contain drop-shadow-2xl rounded-2xl" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2">
          <button v-for="(_, i) in sliders" :key="i" @click="activeSlide = i"
            class="rounded-full transition-all duration-300"
            :class="i === activeSlide ? 'w-6 h-2.5' : 'w-2.5 h-2.5'"
            :style="i === activeSlide ? { background: 'var(--c-primary)' } : { background: 'var(--c-border)' }" />
        </div>
        <button @click="prevSlide"
          class="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full shadow-md flex items-center justify-center transition-colors"
          style="color: var(--c-text-secondary)">
          <ChevronLeftIcon class="w-5 h-5" />
        </button>
        <button @click="nextSlide"
          class="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full shadow-md flex items-center justify-center transition-colors"
          style="color: var(--c-text-secondary)">
          <ChevronRightIcon class="w-5 h-5" />
        </button>
      </div>

      <div v-else class="py-16 md:py-24 text-center" style="background: linear-gradient(135deg, var(--c-primary-subtle), white)">
        <div class="app-container">
          <div class="max-w-2xl mx-auto">
            <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6 text-xs font-bold uppercase tracking-wider"
              style="background: var(--c-primary-pale); color: var(--c-primary)">
              ✦ New Arrivals Every Week</div>
            <h1 class="font-display text-5xl md:text-7xl font-800 leading-none tracking-tight mb-6" style="color: var(--c-text)">
              Shop the Best<br><span class="gradient-text">Products Online</span>
            </h1>
            <p class="text-xl mb-10" style="color: var(--c-text-secondary)">Fast delivery across Bangladesh. Trusted by thousands of happy customers.</p>
            <div class="flex flex-col sm:flex-row gap-4 justify-center">
              <RouterLink to="/shop" class="btn-primary-lg">Shop Now →</RouterLink>
              <RouterLink to="/search" class="btn-outline text-base px-7 py-3.5">View Deals</RouterLink>
            </div>
            <div class="flex justify-center gap-8 mt-12">
              <div v-for="s in stats" :key="s.label" class="text-center">
                <p class="font-display font-800 text-2xl gradient-text">{{ s.value }}</p>
                <p class="text-xs mt-1" style="color: var(--c-text-muted)">{{ s.label }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Top Banners -->
    <section v-if="topBanners.length" class="app-container py-4">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <a v-for="banner in topBanners" :key="banner.id" :href="banner.link || '/shop'"
          class="relative block overflow-hidden rounded-2xl group" style="border-radius: var(--radius-lg)">
          <img :src="banner.image_url" :alt="banner.title" class="w-full h-36 object-cover group-hover:scale-105 transition-transform duration-700" />
          <div class="absolute inset-0 flex items-center px-6" style="background: linear-gradient(to right, rgba(30,41,59,0.7), transparent)">
            <div>
              <h3 class="font-display text-white text-lg font-800">{{ banner.title }}</h3>
              <p v-if="banner.subtitle" class="text-white/80 text-sm mt-1">{{ banner.subtitle }}</p>
            </div>
          </div>
        </a>
      </div>
    </section>

    <!-- Feature bar -->
    <div class="border-y" style="border-color: var(--c-border-light); background: var(--c-surface)">
      <div class="app-container">
        <div class="grid grid-cols-2 lg:grid-cols-4">
          <div v-for="(f, i) in features" :key="f.label" class="flex items-center gap-3 px-5 py-4"
            :style="i < 3 ? { borderRight: '1px solid var(--c-border-light)' } : {}">
            <div class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style="background: var(--c-primary-pale)">
              <component :is="f.icon" class="w-5 h-5" style="color: var(--c-primary)" />
            </div>
            <div>
              <p class="text-xs font-bold" style="color: var(--c-text)">{{ f.label }}</p>
              <p class="text-[11px]" style="color: var(--c-text-muted)">{{ f.sub }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Flash Sale Section -->
    <section class="app-container py-10">
      <div class="rounded-2xl overflow-hidden" style="background: linear-gradient(135deg, var(--c-primary-dark), var(--c-primary));">
        <div class="p-6 md:p-8">
          <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <div class="flex items-center gap-4">
              <div class="flex items-center gap-2">
                <span class="text-2xl">⚡</span>
                <h2 class="font-display text-xl md:text-2xl font-800 text-white">Flash Sale</h2>
              </div>
              <span class="px-3 py-1 rounded-full text-xs font-bold text-white" style="background: rgba(255,255,255,0.2)">Ends in</span>
              <div class="flex gap-2">
                <div class="countdown-item"><span class="num">{{ flashHours }}</span><span class="label">Hours</span></div>
                <div class="countdown-item"><span class="num">{{ flashMinutes }}</span><span class="label">Mins</span></div>
                <div class="countdown-item"><span class="num">{{ flashSeconds }}</span><span class="label">Secs</span></div>
              </div>
            </div>
            <RouterLink to="/search?sale=1" class="text-sm font-semibold text-white hover:underline" style="opacity: 0.9">
              View All →
            </RouterLink>
          </div>
          <ProductGrid :products="productStore.bestsellers.slice(0, 6)" :loading="productStore.loading" :cols="6" />
        </div>
      </div>
    </section>

    <!-- Categories -->
    <section class="app-container py-8">
      <div class="flex items-center justify-between mb-7">
        <div>
          <h2 class="section-title">Shop by Category</h2>
          <p class="text-sm mt-1" style="color: var(--c-text-secondary)">Browse our curated collection</p>
        </div>
        <RouterLink to="/shop" class="text-sm font-semibold hover:underline hidden sm:block" style="color: var(--c-primary)">
          View All →</RouterLink>
      </div>
      <div v-if="catsLoading" class="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
        <div v-for="i in 6" :key="i" class="skeleton h-28 rounded-2xl" />
      </div>
      <div v-else class="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
        <CategoryCard v-for="cat in categories.slice(0, 12)" :key="cat.id" :category="cat" />
      </div>
    </section>

    <!-- Promotional Banners -->
    <section v-if="promotionalBanners.length" class="app-container py-6">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <a v-for="banner in promotionalBanners" :key="banner.id" :href="banner.link || '/shop'"
          class="relative block overflow-hidden rounded-2xl group cursor-pointer" style="border-radius: var(--radius-lg)">
          <img :src="banner.image_url" :alt="banner.title" class="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-700" />
          <div class="absolute inset-0 flex items-end p-5" style="background: linear-gradient(to top, rgba(0,0,0,0.6), transparent)">
            <div>
              <h3 class="font-bold text-white text-base">{{ banner.title }}</h3>
              <span v-if="banner.button_text" class="inline-block mt-2 text-xs font-bold px-4 py-1.5 rounded-lg"
                style="background: var(--c-primary); color: white">
                {{ banner.button_text }} →
              </span>
            </div>
          </div>
        </a>
      </div>
    </section>

    <!-- Featured Products -->
    <section class="app-container py-8">
      <div class="flex items-center justify-between mb-7">
        <div>
          <h2 class="section-title">Featured Products</h2>
          <p class="text-sm mt-1" style="color: var(--c-text-secondary)">Hand-picked just for you</p>
        </div>
        <RouterLink to="/shop?featured=1" class="text-sm font-semibold hover:underline hidden sm:block" style="color: var(--c-primary)">
          See All →</RouterLink>
      </div>
      <ProductGrid :products="productStore.featured" :loading="productStore.loading" />
    </section>

    <!-- Mid-page banner -->
    <section v-if="midBanners.length" class="app-container py-4">
      <a :href="midBanners[0].link || '/shop'"
        class="relative block overflow-hidden rounded-2xl group cursor-pointer" style="border-radius: var(--radius-lg)">
        <img :src="midBanners[0].image_url" :alt="midBanners[0].title" class="w-full h-48 md:h-72 object-cover group-hover:scale-105 transition-transform duration-700" />
        <div class="absolute inset-0 flex items-center px-8 md:px-16" style="background: linear-gradient(to right, rgba(30,41,59,0.8), transparent)">
          <div>
            <h2 class="font-display text-white text-2xl md:text-4xl font-800 mb-3">{{ midBanners[0].title }}</h2>
            <p v-if="midBanners[0].subtitle" class="text-white/80 mb-6 text-base">{{ midBanners[0].subtitle }}</p>
            <span class="inline-flex items-center gap-2 font-bold px-6 py-2.5 rounded-xl text-sm transition-colors"
              style="background: var(--c-primary); color: white">
              {{ midBanners[0].button_text || 'Shop Now' }} →
            </span>
          </div>
        </div>
      </a>
    </section>

    <!-- New Arrivals -->
    <section class="app-container py-8">
      <div class="flex items-center justify-between mb-7">
        <div>
          <h2 class="section-title">New Arrivals</h2>
          <p class="text-sm mt-1" style="color: var(--c-text-secondary)">Fresh products just landed</p>
        </div>
        <RouterLink to="/shop?new=1" class="text-sm font-semibold hover:underline hidden sm:block" style="color: var(--c-primary)">
          See All →</RouterLink>
      </div>
      <ProductGrid :products="productStore.newArrivals" :loading="productStore.loading" />
    </section>

    <!-- Bestsellers -->
    <section style="background: var(--c-surface); padding: 2.5rem 0">
      <div class="app-container">
        <div class="flex items-center justify-between mb-7">
          <div>
            <h2 class="section-title">🔥 Bestsellers</h2>
            <p class="text-sm mt-1" style="color: var(--c-text-secondary)">Loved by thousands of customers</p>
          </div>
          <RouterLink to="/shop?sort=popularity" class="text-sm font-semibold hover:underline hidden sm:block" style="color: var(--c-primary)">
            See All →</RouterLink>
        </div>
        <ProductGrid :products="productStore.bestsellers" :loading="productStore.loading" />
      </div>
    </section>

    <!-- Bottom Banners -->
    <section v-if="bottomBanners.length" class="app-container py-4">
      <a :href="bottomBanners[0].link || '/shop'" class="relative block overflow-hidden rounded-2xl group" style="border-radius: var(--radius-lg)">
        <img :src="bottomBanners[0].image_url" :alt="bottomBanners[0].title" class="w-full h-40 md:h-56 object-cover group-hover:scale-105 transition-transform duration-700" />
        <div class="absolute inset-0 flex items-center px-8 md:px-16" style="background: linear-gradient(to right, rgba(30,41,59,0.7), transparent)">
          <div>
            <h2 class="font-display text-white text-xl md:text-3xl font-800 mb-2">{{ bottomBanners[0].title }}</h2>
            <p v-if="bottomBanners[0].subtitle" class="text-white/80 text-sm mb-4">{{ bottomBanners[0].subtitle }}</p>
            <span class="inline-flex items-center gap-2 font-bold px-5 py-2 rounded-xl text-sm"
              style="background: var(--c-primary); color: white">
              {{ bottomBanners[0].button_text || 'Shop Now' }} →
            </span>
          </div>
        </div>
      </a>
    </section>

    <!-- Why choose us -->
    <section class="app-container py-14">
      <h2 class="section-title text-center mb-10">Why Shop With Us?</h2>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div v-for="item in whyUs" :key="item.title"
          class="card p-6 text-center transition-shadow duration-300"
          style="border-radius: var(--radius-lg)">
          <div class="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-4" style="background: var(--c-primary-pale)">
            <component :is="item.icon" class="w-6 h-6" style="color: var(--c-primary)" />
          </div>
          <h3 class="font-bold mb-2" style="color: var(--c-text)">{{ item.title }}</h3>
          <p class="text-sm" style="color: var(--c-text-secondary)">{{ item.desc }}</p>
        </div>
      </div>
    </section>
  </DefaultLayout>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import DefaultLayout from '@/layouts/DefaultLayout.vue'
import ProductGrid from '@/components/product/ProductGrid.vue'
import CategoryCard from '@/components/product/CategoryCard.vue'
import { useProductStore } from '@/stores/productStore'
import { cmsService } from '@/services/cmsService'
import { categoryService } from '@/services/categoryService'
import {
  TruckIcon, ShieldCheckIcon, CreditCardIcon, ChatBubbleLeftRightIcon,
  ChevronLeftIcon, ChevronRightIcon
} from '@heroicons/vue/24/outline'

const productStore = useProductStore()
const sliders = ref([])
const midBanners = ref([])
const topBanners = ref([])
const bottomBanners = ref([])
const promotionalBanners = ref([])
const categories = ref([])
const catsLoading = ref(true)
const activeSlide = ref(0)
let sliderTimer = null

// Flash Sale Countdown
const flashHours = ref(5)
const flashMinutes = ref(30)
const flashSeconds = ref(0)
let countdownTimer = null

function startCountdown() {
  let total = 5 * 3600 + 30 * 60 // 5h 30m
  countdownTimer = setInterval(() => {
    total--
    if (total <= 0) total = 5 * 3600 + 30 * 60 // reset
    flashHours.value = Math.floor(total / 3600)
    flashMinutes.value = Math.floor((total % 3600) / 60)
    flashSeconds.value = total % 60
  }, 1000)
}

const stats = [
  { value: '50K+', label: 'Happy Customers' },
  { value: '2K+', label: 'Products' },
  { value: '4.9★', label: 'Avg Rating' }
]

const features = [
  { icon: TruckIcon, label: 'Free Shipping', sub: 'On orders over ৳1000' },
  { icon: ShieldCheckIcon, label: 'Secure Payment', sub: '100% safe checkout' },
  { icon: CreditCardIcon, label: 'Easy Returns', sub: '7-day return policy' },
  { icon: ChatBubbleLeftRightIcon, label: '24/7 Support', sub: 'Always here for you' }
]

const whyUs = [
  { icon: TruckIcon, title: 'Fast Delivery', desc: 'Delivered to your doorstep across Bangladesh within days.' },
  { icon: ShieldCheckIcon, title: 'Secure Shopping', desc: '100% secure payments & buyer protection guaranteed.' },
  { icon: CreditCardIcon, title: 'Easy Payments', desc: 'bKash, Nagad, COD & more payment options available.' },
  { icon: ChatBubbleLeftRightIcon, title: '24/7 Support', desc: 'Our support team is always ready to help you.' }
]

function nextSlide() { activeSlide.value = (activeSlide.value + 1) % Math.max(sliders.value.length, 1) }
function prevSlide() { activeSlide.value = (activeSlide.value - 1 + Math.max(sliders.value.length, 1)) % Math.max(sliders.value.length, 1) }

onMounted(async () => {
  await productStore.loadHomepageProducts()
  startCountdown()

  const [bannerRes, topBannerRes, midBannerRes, bottomBannerRes, promoRes, catRes] =
    await Promise.allSettled([
      cmsService.banners('hero_slider'),
      cmsService.banners('homepage_top'),
      cmsService.banners('homepage_middle'),
      cmsService.banners('homepage_bottom'),
      cmsService.banners('promotional'),
      categoryService.tree()
    ])

  if (bannerRes.status === 'fulfilled') sliders.value = bannerRes.value.data.data || []
  if (topBannerRes.status === 'fulfilled') topBanners.value = topBannerRes.value.data.data || []
  if (midBannerRes.status === 'fulfilled') midBanners.value = midBannerRes.value.data.data || []
  if (bottomBannerRes.status === 'fulfilled') bottomBanners.value = bottomBannerRes.value.data.data || []
  if (promoRes.status === 'fulfilled') promotionalBanners.value = promoRes.value.data.data || []
  if (catRes.status === 'fulfilled') { categories.value = catRes.value.data.data || []; catsLoading.value = false }

  if (sliders.value.length > 1) sliderTimer = setInterval(nextSlide, 5000)
})

onUnmounted(() => {
  if (sliderTimer) clearInterval(sliderTimer)
  if (countdownTimer) clearInterval(countdownTimer)
})
</script>