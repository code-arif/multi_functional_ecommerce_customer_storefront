<template>
  <div class="card-hover group relative flex flex-col overflow-hidden">
    <div class="absolute top-2.5 left-2.5 z-10 flex flex-col gap-1.5">
      <span v-if="isOnSale" class="badge-sale">-{{ discountPct }}%</span>
      <span v-if="product.is_new" class="badge-new">NEW</span>
      <span v-if="product.is_bestseller" class="badge-hot">HOT</span>
    </div>

    <button @click.prevent="handleWishlist"
      class="absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 hover:scale-110"
      :class="isWishlisted ? 'text-red-500' : 'text-gray-400'"
      :title="isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'">
      <HeartIcon v-if="!isWishlisted" class="w-4 h-4" />
      <HeartSolidIcon v-else class="w-4 h-4" />
    </button>

    <RouterLink :to="'/product/' + product.slug" class="block relative overflow-hidden bg-gray-50 aspect-product">
      <img v-if="imageUrl" :src="imageUrl" :alt="product.name"
        class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
      <div v-else class="w-full h-full flex items-center justify-center">
        <PhotoIcon class="w-16 h-16" style="color: var(--c-text-muted)" />
      </div>
      <div v-if="!product.is_in_stock" class="absolute inset-0 bg-white/70 flex items-center justify-center">
        <span class="text-xs font-semibold border px-3 py-1 rounded-full bg-white"
          style="color: var(--c-text-secondary); border-color: var(--c-border)">Out of Stock</span>
      </div>
    </RouterLink>

    <div class="p-3.5 flex flex-col flex-1 gap-2">
      <div class="flex items-center justify-between">
        <p v-if="product.category?.name" class="text-[11px] uppercase tracking-wider font-medium"
          style="color: var(--c-text-muted)">{{ product.category.name }}</p>
        <span v-if="product.type === 'affiliate'" class="text-[10px] font-semibold px-1.5 py-0.5 rounded"
          style="background: var(--c-accent-pale); color: var(--c-accent-dark)">Affiliate</span>
      </div>

      <RouterLink :to="'/product/' + product.slug" class="block">
        <h3 class="text-sm font-semibold leading-snug line-clamp-2 transition-colors hover:text-primary-600"
          style="color: var(--c-text)">{{ product.name }}</h3>
      </RouterLink>

      <div v-if="product.total_reviews > 0" class="flex items-center gap-1.5">
        <StarRating :rating="product.average_rating" size="xs" />
        <span class="text-[11px]" style="color: var(--c-text-muted)">({{ product.total_reviews }})</span>
      </div>

      <div class="flex items-baseline gap-2 mt-auto">
        <span class="text-base font-bold" style="color: var(--c-primary)">{{ formatPrice(product.current_price) }}</span>
        <span v-if="isOnSale" class="text-xs line-through" style="color: var(--c-text-muted)">{{ formatPrice(product.price) }}</span>
      </div>

      <template v-if="product.type !== 'affiliate'">
        <button @click="handleAddToCart" :disabled="!product.is_in_stock || isAdding"
          class="w-full py-2 rounded-xl text-xs font-semibold transition-all duration-200 mt-1 active:scale-[0.97]"
          :class="product.is_in_stock
            ? 'text-white hover:opacity-90 hover:shadow-md'
            : 'cursor-not-allowed'"
          :style="product.is_in_stock
            ? { background: 'var(--c-primary)' }
            : { background: 'var(--c-surface-alt)', color: 'var(--c-text-muted)' }">
          <span v-if="isAdding" class="flex items-center justify-center gap-1.5">
            <svg class="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Adding...
          </span>
          <span v-else-if="product.type === 'variable'">Select Options</span>
          <span v-else-if="product.is_in_stock">Add to Cart</span>
          <span v-else>Out of Stock</span>
        </button>
      </template>

      <template v-else>
        <a :href="product.affiliate_link" target="_blank" rel="noopener noreferrer"
          class="w-full py-2 rounded-xl text-xs font-semibold text-center block mt-1 transition-all duration-200"
          style="background: var(--c-accent-pale); color: var(--c-accent-dark)">
          Buy on {{ product.source_platform || 'External' }} &rarr;
        </a>
      </template>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cartStore'
import { useWishlistStore } from '@/stores/wishlistStore'
import { useUiStore } from '@/stores/uiStore'
import { discountPercent } from '@/utils/currency'
import StarRating from '@/components/common/StarRating.vue'
import { HeartIcon, PhotoIcon } from '@heroicons/vue/24/outline'
import { HeartIcon as HeartSolidIcon } from '@heroicons/vue/24/solid'

const props = defineProps({ product: { type: Object, required: true } })
const router = useRouter()
const cart = useCartStore()
const wishlist = useWishlistStore()
const ui = useUiStore()

const formatPrice = (p) => ui.formatPrice(p)
const isAdding = computed(() => cart.addingId === props.product.id || cart.addingId === props.product.slug)
const isWishlisted = computed(() => wishlist.isWishlisted(props.product.id))
const isOnSale = computed(() => props.product.is_on_sale || (props.product.sale_price && Number(props.product.sale_price) < Number(props.product.price)))
const discountPct = computed(() => props.product.discount_percentage || discountPercent(props.product.price, props.product.sale_price))

const imageUrl = computed(() => {
  return props.product.primary_image?.url || props.product.thumbnail_url || props.product.images?.[0]?.url || null
})

async function handleAddToCart() {
  if (props.product.type === 'variable') { router.push('/product/' + props.product.slug); return }
  await cart.addItem(props.product.id, null, 1)
}

async function handleWishlist() { await wishlist.toggle(props.product.id) }
</script>