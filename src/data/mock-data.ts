import { Product, Vendor, Category, BlogPost, TeamMember } from '@/types';

export const MOCK_VENDORS: Vendor[] = [
  {
    id: 'v1',
    name: 'TechGalaxy Direct',
    slug: 'techgalaxy-direct',
    logo: '/images/brand/br1.png',
    banner: '/images/banner/home3_static8.jpg',
    rating: 4.8,
    reviewCount: 342,
    verified: true,
    email: 'contact@techgalaxy.com',
    phone: '+1 (555) 234-5678',
    address: 'San Jose, CA, USA',
    description: 'Premier supplier of high-end consumer electronics, drones, and smart audio peripherals.',
  },
  {
    id: 'v2',
    name: 'AudioPro Hub',
    slug: 'audiopro-hub',
    logo: '/images/brand/br2.png',
    banner: '/images/banner/banner_static1.jpg',
    rating: 4.9,
    reviewCount: 215,
    verified: true,
    email: 'sales@audiopro.com',
    phone: '+1 (555) 987-6543',
    address: 'Austin, TX, USA',
    description: 'Specialists in studio monitors, wireless over-ear headphones, and high-fidelity sound gear.',
  },
  {
    id: 'v3',
    name: 'SmartLife Tech',
    slug: 'smartlife-tech',
    logo: '/images/brand/br3.png',
    banner: '/images/banner/banner_static2.jpg',
    rating: 4.6,
    reviewCount: 189,
    verified: false,
    email: 'support@smartlife.com',
    phone: '+1 (555) 345-6789',
    address: 'Seattle, WA, USA',
    description: 'Smart watches, IoT home gadgets, and daily connected accessories for modern living.',
  },
  {
    id: 'v4',
    name: 'Zenith Camera Works',
    slug: 'zenith-camera',
    logo: '/images/brand/br4.png',
    banner: '/images/banner/banner_static3.jpg',
    rating: 4.9,
    reviewCount: 410,
    verified: true,
    email: 'info@zenithcamera.com',
    phone: '+1 (555) 876-5432',
    address: 'Denver, CO, USA',
    description: 'Professional DSLR, mirrorless cameras, optical lenses, and cinematography equipment.',
  },
];

export const MOCK_CATEGORIES: Category[] = [
  {
    id: 'c1',
    name: 'Computer & Laptops',
    slug: 'computer-laptops',
    icon: 'desktop',
    subCategories: [
      { id: 'sc1', name: 'Gaming Laptops', slug: 'gaming-laptops' },
      { id: 'sc2', name: 'Ultrabooks', slug: 'ultrabooks' },
      { id: 'sc3', name: 'PC Components', slug: 'pc-components' },
      { id: 'sc4', name: 'Monitors', slug: 'monitors' },
    ],
  },
  {
    id: 'c2',
    name: 'Smartphones & Tablets',
    slug: 'smartphones-tablets',
    icon: 'smartphone',
    subCategories: [
      { id: 'sc5', name: 'Flagship Phones', slug: 'flagship-phones' },
      { id: 'sc6', name: 'Budget Phones', slug: 'budget-phones' },
      { id: 'sc7', name: 'Tablets & iPads', slug: 'tablets-ipads' },
      { id: 'sc8', name: 'Phone Cases & Film', slug: 'phone-cases' },
    ],
  },
  {
    id: 'c3',
    name: 'Cameras & Photography',
    slug: 'cameras-photography',
    icon: 'camera',
    subCategories: [
      { id: 'sc9', name: 'DSLR Cameras', slug: 'dslr-cameras' },
      { id: 'sc10', name: 'Action Cameras & Drones', slug: 'action-cameras-drones' },
      { id: 'sc11', name: 'Lenses & Tripods', slug: 'lenses-tripods' },
    ],
  },
  {
    id: 'c4',
    name: 'Headphones & Audio',
    slug: 'headphones-audio',
    icon: 'headphones',
    subCategories: [
      { id: 'sc12', name: 'Wireless Headsets', slug: 'wireless-headsets' },
      { id: 'sc13', name: 'Noise Cancelling', slug: 'noise-cancelling' },
      { id: 'sc14', name: 'Bluetooth Speakers', slug: 'bluetooth-speakers' },
    ],
  },
  {
    id: 'c5',
    name: 'Smartwatches & Wearables',
    slug: 'smartwatches',
    icon: 'watch',
    subCategories: [
      { id: 'sc15', name: 'Fitness Trackers', slug: 'fitness-trackers' },
      { id: 'sc16', name: 'Luxury Smartwatches', slug: 'luxury-smartwatches' },
    ],
  },
  {
    id: 'c6',
    name: 'Gadgets & Accessories',
    slug: 'accessories',
    icon: 'plug',
    subCategories: [
      { id: 'sc17', name: 'Power Banks', slug: 'power-banks' },
      { id: 'sc18', name: 'Fast Chargers', slug: 'fast-chargers' },
      { id: 'sc19', name: 'Cables & Adapters', slug: 'cables-adapters' },
    ],
  },
];

export const MOCK_PRODUCTS: Product[] = [
  {
    id: 'p1',
    title: 'Aquet High-Precision 4K Aerial Drone D420',
    slug: 'aquet-drone-d420',
    sku: 'DRONE-420',
    price: 275.0,
    oldPrice: 320.0,
    discountPercentage: 14,
    rating: 4.8,
    reviewCount: 38,
    inStock: true,
    stockQuantity: 15,
    featured: true,
    hotDeal: true,
    dealEndTime: '2027-12-31T23:59:59Z',
    description: 'High performance quadcopter drone with 4K stabilized camera, 35-minute flight time, and obstacle avoidance sensors.',
    shortDescription: 'Professional aerial camera drone with GPS return-to-home and gimbal stabilization.',
    category: 'Cameras & Photography',
    subCategory: 'Action Cameras & Drones',
    images: [
      '/images/product/product-img1.jpg',
      '/images/product/product-img2.jpg',
      '/images/product/product-details-img1.jpg',
      '/images/product/product-details-img2.jpg',
    ],
    vendor: MOCK_VENDORS[0],
    specifications: {
      Resolution: '4K Ultra HD @ 60fps',
      BatteryLife: '35 Minutes',
      Range: '10 Kilometers',
      Weight: '249g',
    },
  },
  {
    id: 'p2',
    title: 'K2 Pro Wireless Active Noise Cancelling Headphone',
    slug: 'k2-pro-wireless-headphone',
    sku: 'AUDIO-K2',
    price: 195.0,
    oldPrice: 245.0,
    discountPercentage: 20,
    rating: 4.9,
    reviewCount: 84,
    inStock: true,
    stockQuantity: 28,
    featured: true,
    isNew: true,
    description: 'Industry-leading noise cancelling over-ear headphone with 40mm neodymium drivers and 40h playtime.',
    category: 'Headphones & Audio',
    subCategory: 'Noise Cancelling',
    images: [
      '/images/product/product-img3.jpg',
      '/images/product/product-img4.jpg',
      '/images/product/product-details-img3.jpg',
    ],
    vendor: MOCK_VENDORS[1],
  },
  {
    id: 'p3',
    title: 'Zenith Reflex 24.2 MP Digital SLR Camera',
    slug: 'zenith-reflex-dslr-camera',
    sku: 'CAM-Z24',
    price: 650.0,
    oldPrice: 720.0,
    discountPercentage: 10,
    rating: 4.7,
    reviewCount: 19,
    inStock: true,
    stockQuantity: 8,
    featured: true,
    description: 'Capture cinematic stills and 1080p Full HD video with rapid autofocus and high dynamic range.',
    category: 'Cameras & Photography',
    subCategory: 'DSLR Cameras',
    images: [
      '/images/product/product-img5.jpg',
      '/images/product/product-img6.jpg',
    ],
    vendor: MOCK_VENDORS[3],
  },
  {
    id: 'p4',
    title: 'SmartLife Ultra OLED Fitness Smart Watch Series 5',
    slug: 'smartlife-ultra-smartwatch',
    sku: 'WATCH-U5',
    price: 129.0,
    oldPrice: 169.0,
    discountPercentage: 24,
    rating: 4.5,
    reviewCount: 52,
    inStock: true,
    stockQuantity: 40,
    featured: true,
    onSale: true,
    description: 'Always-on AMOLED retina display, ECG and blood oxygen monitoring, 5ATM water resistance, 7-day battery life.',
    category: 'Smartwatches & Wearables',
    subCategory: 'Fitness Trackers',
    images: [
      '/images/product/product-img7.jpg',
      '/images/product/product-img8.jpg',
    ],
    vendor: MOCK_VENDORS[2],
  },
  {
    id: 'p5',
    title: 'Apex Gaming Ultrabook 15.6" Intel i7 16GB',
    slug: 'apex-gaming-ultrabook',
    sku: 'LAP-APEX15',
    price: 1199.0,
    oldPrice: 1399.0,
    discountPercentage: 14,
    rating: 4.9,
    reviewCount: 61,
    inStock: true,
    stockQuantity: 12,
    featured: true,
    description: 'Slim aluminum chassis packing an Intel Core i7 processor, dedicated RTX graphics, and 144Hz IPS display.',
    category: 'Computer & Laptops',
    subCategory: 'Gaming Laptops',
    images: [
      '/images/product/product-img9.jpg',
      '/images/product/product-img10.jpg',
    ],
    vendor: MOCK_VENDORS[0],
  },
  {
    id: 'p6',
    title: 'SoundPulse Waterproof Portable Bluetooth Speaker',
    slug: 'soundpulse-bluetooth-speaker',
    sku: 'SPK-PULSE',
    price: 59.0,
    oldPrice: 79.0,
    discountPercentage: 25,
    rating: 4.6,
    reviewCount: 97,
    inStock: true,
    stockQuantity: 65,
    isNew: true,
    onSale: true,
    description: '360-degree immersive stereo sound with IPX7 waterproofing, durable rugged silicone body, and 24h battery.',
    category: 'Headphones & Audio',
    subCategory: 'Bluetooth Speakers',
    images: [
      '/images/product/product-img11.jpg',
      '/images/product/product-img12.jpg',
    ],
    vendor: MOCK_VENDORS[1],
  },
  {
    id: 'p7',
    title: 'MagCharge 20000mAh 65W PD Fast Power Bank',
    slug: 'magcharge-20000mah-powerbank',
    sku: 'ACC-PB20',
    price: 49.0,
    oldPrice: 65.0,
    discountPercentage: 25,
    rating: 4.8,
    reviewCount: 120,
    inStock: true,
    stockQuantity: 100,
    onSale: true,
    description: 'Fast-charge laptops, tablets, and phones simultaneously with dual USB-C Power Delivery ports and LED indicator.',
    category: 'Gadgets & Accessories',
    subCategory: 'Power Banks',
    images: [
      '/images/product/product-img13.jpg',
      '/images/product/product-img14.jpg',
    ],
    vendor: MOCK_VENDORS[2],
  },
  {
    id: 'p8',
    title: 'Horizon Pro Curved 34-Inch UltraWide Monitor',
    slug: 'horizon-pro-curved-monitor',
    sku: 'MON-H34',
    price: 489.0,
    oldPrice: 550.0,
    discountPercentage: 11,
    rating: 4.8,
    reviewCount: 44,
    inStock: true,
    stockQuantity: 10,
    featured: true,
    description: '1500R curvature, 3440x1440 WQHD resolution, sRGB 99% color gamut for immersive gaming and productivity.',
    category: 'Computer & Laptops',
    subCategory: 'Monitors',
    images: [
      '/images/product/product-img15.jpg',
      '/images/product/product-img16.jpg',
    ],
    vendor: MOCK_VENDORS[0],
  },
];

export const MOCK_TEAM_MEMBERS: TeamMember[] = [
  {
    id: 't1',
    name: 'Jonathan Scott',
    role: 'Founder & CEO',
    image: '/images/team/team_member_1.jpg',
    bio: 'Passionate about redefining modern digital commerce through decentralized vendor storefronts and seamless shopping experiences.',
    socials: {
      facebook: '#',
      twitter: '#',
      linkedin: '#',
    },
  },
  {
    id: 't2',
    name: 'Oliver Bastin',
    role: 'Head of Product & UX',
    image: '/images/team/team_member_2.jpg',
    bio: 'Championing 1:1 visual fidelity, accessible design tokens, and ultra-responsive customer interactions across all devices.',
    socials: {
      facebook: '#',
      twitter: '#',
      linkedin: '#',
    },
  },
  {
    id: 't3',
    name: 'Erik Jonson',
    role: 'Principal Software Architect',
    image: '/images/team/team_member_3.jpg',
    bio: 'Specializing in Next.js App Router performance, state synchronization, and scalable multi-vendor checkout pipelines.',
    socials: {
      facebook: '#',
      twitter: '#',
      linkedin: '#',
    },
  },
  {
    id: 't4',
    name: 'Maria Mandy',
    role: 'VP of Vendor Relations',
    image: '/images/team/team_member_4.jpg',
    bio: 'Empowering independent brands and tech merchants worldwide with verified marketplace storefronts and growth tools.',
    socials: {
      facebook: '#',
      twitter: '#',
      linkedin: '#',
    },
  },
];

export const MOCK_BLOG_CATEGORIES = [
  { name: 'Gadgets & Hardware', count: 14, slug: 'gadgets-hardware' },
  { name: 'Marketplace News', count: 8, slug: 'marketplace-news' },
  { name: 'Audio & Acoustics', count: 7, slug: 'audio-acoustics' },
  { name: 'Display Technology', count: 5, slug: 'display-technology' },
  { name: 'Smart Living & IoT', count: 10, slug: 'smart-living' },
];

export const MOCK_BLOG_TAGS = [
  'E-Commerce',
  'Audio',
  'Gaming',
  'Monitors',
  'Gadgets',
  'Multi-Vendor',
  'Tech Trends',
  'Next.js',
  'Reviews',
];

export const MOCK_BLOG_POSTS: BlogPost[] = [
  {
    id: 'b1',
    title: 'The Ultimate Guide to Selecting Premium Wireless Audio in 2024',
    slug: 'guide-to-premium-wireless-audio',
    excerpt: 'Explore active noise cancellation benchmarks, lossless Bluetooth codecs, and battery endurance across top high-fidelity sound gear.',
    content: `When searching for the ultimate wireless listening experience, today's consumer faces an exhilarating landscape of audiophile codecs, advanced hybrid Active Noise Cancellation (ANC), and bespoke spatial audio tuning. 

Whether commuting across noisy metropolises or tuning into focused remote work sessions, having high-grade 40mm beryllium drivers paired with LDAC or aptX Adaptive makes all the difference. 

### Why Frequency Response Matters
A neutral acoustic baseline ensures you hear music exactly as sound engineers intended in studio mastering rooms. Low-distortion dynamic drivers reproduce tight sub-bass without muddying critical mid-range vocal clarity.

> "Acoustic fidelity is not just about raw volume; it is the nuanced reproduction of dynamic range, harmonic balance, and spatial depth."

### Key Checklist Before Purchasing:
1. **Codec Compatibility**: Confirm your source smartphone or laptop supports AAC, aptX Adaptive, or LDAC.
2. **ANC Efficacy**: Multi-microphone arrays with forward and backward feedback loops cancel unwanted lower rumble frequencies.
3. **Ergonomic Seal**: Memory foam acoustic earcups prevent sound leakage and pressure points over 8+ hour sessions.`,
    format: 'standard',
    featuredImage: '/images/blog/img_blog1.jpg',
    author: {
      name: 'Jonathan Scott',
      role: 'CEO & Tech Reviewer',
      avatar: '/images/testimonial/team_member1.jpg',
      bio: 'Consumer electronics enthusiast with over a decade of testing acoustic audio and mobile computing gear.',
    },
    publishedAt: 'Oct 28, 2024',
    category: 'Audio & Acoustics',
    tags: ['Audio', 'Gadgets', 'Tech Trends'],
    commentsCount: 3,
    readTime: '5 min read',
    comments: [
      {
        id: 'c1',
        author: 'Alex Rivera',
        date: 'Oct 29, 2024 at 10:15 AM',
        content: 'Fantastic breakdown! The explanation of LDAC vs aptX Adaptive was especially helpful.',
        avatar: '/images/testimonial/team_member2.jpg',
      },
      {
        id: 'c2',
        author: 'Sarah Chen',
        date: 'Oct 30, 2024 at 2:40 PM',
        content: 'I upgraded to the Pro ANC model highlighted here and the battery endurance easily lasts my weekly commute.',
        avatar: '/images/testimonial/team_member3.jpg',
      },
    ],
  },
  {
    id: 'b2',
    title: 'Inside Galio Mega Shop: How Multi-Vendor Architecture Powers Tomorrow’s Marketplace',
    slug: 'inside-galio-mega-shop-multi-vendor-architecture',
    excerpt: 'Take an exclusive deep-dive behind the scenes into our distributed vendor management, multi-cart calculation, and real-time storefront synchronizations.',
    content: `Galio Mega Shop was engineered from day one to shatter the limitations of monolithic, single-brand ecommerce storefronts. Modern commerce requires high-velocity agility where independent creators, certified refurbishers, and direct-to-consumer manufacturers thrive together under a unified customer checkout experience.

### Decentralized Catalogs, Centralized Checkout
By architecting atomic Zustand stores for multi-vendor grouping, shoppers can effortlessly discover products across different stores while maintaining grouped cart items, unified coupon reductions, and clear seller accountability.

Each merchant gains their own verified profile badge, specialized storefront banner, transparent rating metrics, and direct fulfillment pipeline.`,
    format: 'gallery',
    featuredImage: '/images/blog/img_blog2.jpg',
    galleryImages: [
      '/images/blog/img_blog2.jpg',
      '/images/blog/img_blog3.jpg',
      '/images/blog/img_blog4.jpg',
    ],
    author: {
      name: 'Erik Jonson',
      role: 'Principal Software Architect',
      avatar: '/images/testimonial/team_member2.jpg',
      bio: 'Leading the technical evolution of decentralized commerce and distributed shopping carts.',
    },
    publishedAt: 'Nov 02, 2024',
    category: 'Marketplace News',
    tags: ['Multi-Vendor', 'Next.js', 'E-Commerce'],
    commentsCount: 2,
    readTime: '6 min read',
    comments: [
      {
        id: 'c3',
        author: 'Marcus Vance',
        date: 'Nov 03, 2024 at 11:20 AM',
        content: 'The multi-vendor grouped cart is one of the smoothest checkout experiences I have tested.',
        avatar: '/images/testimonial/team_member1.jpg',
      },
    ],
  },
  {
    id: 'b3',
    title: 'Audio Tech Talk: Studio Master Acoustic Fidelity & Lossless Streaming',
    slug: 'audio-tech-talk-studio-master-acoustic-fidelity',
    excerpt: 'Listen to our audio podcast episode discussing 24-bit 192kHz studio masters, DAC amplifiers, and planar magnetic drivers.',
    content: `In this audio masterclass session, we sit down with leading acoustic engineers to dissect why high-resolution lossless audio has finally reached the consumer mainstream.

Tune in to the embedded session below to hear acoustic frequency samples, distortion waterfall graphs explained, and advice on balancing impedance matching with portable headphone amps.

### Key Topics Covered in this Episode:
- Digital-to-Analog Converter (DAC) architectures: Delta-Sigma vs R-2R ladder DACs.
- Total Harmonic Distortion (THD+N) measurements below 0.0003%.
- Open-back versus closed-back acoustic chamber resonance.`,
    format: 'audio',
    featuredImage: '/images/blog/img_blog3.jpg',
    audioEmbedUrl: 'https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/tracks/501298839&color=%23d8373e&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false',
    author: {
      name: 'Oliver Bastin',
      role: 'Head of Product & UX',
      avatar: '/images/testimonial/team_member3.jpg',
      bio: 'Audiophile, industrial designer, and sound stage enthusiast.',
    },
    publishedAt: 'Nov 06, 2024',
    category: 'Audio & Acoustics',
    tags: ['Audio', 'Tech Trends', 'Reviews'],
    commentsCount: 1,
    readTime: '4 min read',
    comments: [],
  },
  {
    id: 'b4',
    title: 'Next-Gen Gaming Displays & 4K Refresh Rates: Hands-on Review',
    slug: 'next-gen-gaming-displays-4k-refresh-rates',
    excerpt: 'Watch our comprehensive video walkthrough comparing 165Hz vs 240Hz refresh rates, OLED response times, and immersive 1500R curved panels.',
    content: `High refresh rate displays are no longer just for competitive esports athletes. As current-gen GPUs deliver high-framerate 4K and 1440p gaming with ray-tracing, display response times have become crucial to eliminating ghosting and motion blur.

Watch our video breakdown below demonstrating 0.03ms grey-to-grey OLED pixel transition times compared to traditional IPS and VA panels.

### Video Highlights:
- Side-by-side slow-motion ghosting test at 1000 FPS.
- HDR1000 peak brightness vs true black contrast ratios.
- Color calibration accuracy: Delta E < 1 out of the box for hybrid video editing and gaming setups.`,
    format: 'video',
    featuredImage: '/images/blog/img_blog4.jpg',
    videoEmbedUrl: 'https://www.youtube.com/embed/DR2c266yWEA',
    author: {
      name: 'Maria Mandy',
      role: 'VP of Vendor Relations',
      avatar: '/images/testimonial/team_member1.jpg',
      bio: 'Tech enthusiast focusing on gaming gear, display hardware, and vendor partnerships.',
    },
    publishedAt: 'Nov 10, 2024',
    category: 'Display Technology',
    tags: ['Gaming', 'Monitors', 'Tech Trends'],
    commentsCount: 4,
    readTime: '7 min read',
    comments: [
      {
        id: 'c4',
        author: 'Derrick Wong',
        date: 'Nov 11, 2024 at 4:10 PM',
        content: 'The comparison video answered every question I had about upgrading to a 1500R curved monitor!',
        avatar: '/images/testimonial/team_member2.jpg',
      },
    ],
  },
  {
    id: 'b5',
    title: 'Smart Home Automation: The Connected Ecosystem of 2025',
    slug: 'smart-home-automation-connected-ecosystem',
    excerpt: 'Matter protocol interoperability, local thread networks, and AI-assisted ambient energy conservation explored.',
    content: `The promise of a truly connected home is finally maturing into an intuitive, friction-free reality. Thanks to widespread adoption of the Matter protocol and Thread mesh networks, smart lighting, thermostats, and security locks can seamlessly communicate across Apple Home, Google Home, and Home Assistant simultaneously.

### The Power of Local Network Processing
Cloud latency is becoming a relic of the past. Modern smart hubs execute automation rules locally with sub-millisecond trigger speeds, maintaining full functionality even during unexpected broadband outages.

### Security and Privacy Protections
End-to-end encrypted device authentication ensures your private sensor data, camera feeds, and usage logs remain strictly inside your domestic boundary.`,
    format: 'standard',
    featuredImage: '/images/blog/img_blog2.jpg',
    author: {
      name: 'Jonathan Scott',
      role: 'Founder & CEO',
      avatar: '/images/testimonial/team_member1.jpg',
      bio: 'Consumer electronics enthusiast with over a decade of testing acoustic audio and mobile computing gear.',
    },
    publishedAt: 'Nov 12, 2024',
    category: 'Smart Living & IoT',
    tags: ['Gadgets', 'Tech Trends'],
    commentsCount: 0,
    readTime: '5 min read',
    comments: [],
  },
  {
    id: 'b6',
    title: 'Sustainable Tech & Green Logistics: Z-SHOP’s Vendor Pledge',
    slug: 'sustainable-tech-green-logistics-pledge',
    excerpt: 'How our certified sellers are eliminating single-use plastics, optimizing parcel consolidation, and supporting certified e-waste recycling.',
    content: `E-commerce packaging and parcel emissions represent a significant environmental footprint. At Z-SHOP, we believe marketplace leadership requires rigorous accountability.

Starting this quarter, all verified marketplace sellers commit to 100% recyclable outer boxes, soy-based inks, and automated parcel consolidation that eliminates split-shipping waste.

### Customer Trade-In & Refurbishment Program
Through our certified refurbished pipeline, customers can safely recycle older electronics for instant store credit, extending component lifespans and reducing harmful landfill deposits.`,
    format: 'standard',
    featuredImage: '/images/blog/img_blog1.jpg',
    author: {
      name: 'Maria Mandy',
      role: 'VP of Vendor Relations',
      avatar: '/images/testimonial/team_member4.jpg',
      bio: 'Empowering independent brands and tech merchants worldwide with verified marketplace storefronts and growth tools.',
    },
    publishedAt: 'Nov 14, 2024',
    category: 'Marketplace News',
    tags: ['Multi-Vendor', 'E-Commerce'],
    commentsCount: 2,
    readTime: '4 min read',
    comments: [
      {
        id: 'c5',
        author: 'Elena Rostova',
        date: 'Nov 15, 2024 at 9:05 AM',
        content: 'Thrilled to see a multi-vendor platform take real responsibility for logistics sustainability!',
        avatar: '/images/testimonial/team_member3.jpg',
      },
    ],
  },
];

