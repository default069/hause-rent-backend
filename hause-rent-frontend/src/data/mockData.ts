import { Hause, BlogPost } from '../types/models';

export const INITIAL_PROPERTIES: Hause[] = [
  {
    id: 1,
    title: 'Modern One-Bedroom Suite in West London',
    description: 'Bright furnished apartment with open-plan living area, dedicated workspace, and fast fiber internet.',
    city: 'London',
    address: 'Kensington High St, West London',
    price_per_month: 2990,
    utilities_price: 250.7,
    cleaning_fee: 225,
    deposit: 400,
    bedrooms: 1,
    bathrooms: 1,
    guests: 2,
    floor: 3,
    wifi: true,
    elevator: true,
    parking: true,
    available_from: '28 Nov 2026',
    image_url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 2,
    title: 'Spacious Two-Bedroom Loft with City View',
    description: 'Corner residence featuring floor-to-ceiling windows, modern kitchen appliances, and underground parking.',
    city: 'London',
    address: 'Canary Wharf, East London',
    price_per_month: 3990,
    utilities_price: 290,
    cleaning_fee: 250,
    deposit: 500,
    bedrooms: 2,
    bathrooms: 2,
    guests: 4,
    floor: 5,
    wifi: true,
    elevator: true,
    parking: true,
    available_from: '30 Nov 2026',
    image_url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 3,
    title: 'Minimalist Studio Near Soho Square',
    description: 'Quiet contemporary residence steps from transit links, ideal for remote professionals and extended stays.',
    city: 'London',
    address: 'Dean Street, Soho, London',
    price_per_month: 2490,
    utilities_price: 210,
    cleaning_fee: 180,
    deposit: 350,
    bedrooms: 1,
    bathrooms: 1,
    guests: 2,
    floor: 2,
    wifi: true,
    elevator: false,
    parking: false,
    available_from: '26 Nov 2026',
    image_url: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 4,
    title: 'Executive Two-Bedroom Residence in Chelsea',
    description: 'Designer interior with acoustic glazing, full kitchen setup, and flexible monthly lease options.',
    city: 'London',
    address: 'King\'s Road, Chelsea, London',
    price_per_month: 3700,
    utilities_price: 260,
    cleaning_fee: 225,
    deposit: 400,
    bedrooms: 2,
    bathrooms: 1,
    guests: 3,
    floor: 4,
    wifi: true,
    elevator: true,
    parking: true,
    available_from: '31 Dec 2026',
    image_url: 'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=900&q=80'
  }
];

export const BLOG_POSTS: BlogPost[] = [
  {
    id: 1,
    title: 'How to Choose the Best Neighborhood for Remote Work',
    excerpt: 'Evaluate transit connections, coworking proximity, and quiet residential pockets before signing a flexible lease.',
    category: 'Remote working',
    readTime: '4 min read',
    image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80',
    featured: true
  },
  {
    id: 2,
    title: 'Maximizing Yield on Furnished Urban Apartments',
    excerpt: 'Key interior upgrades and flexible lease structures that keep occupancy high across every season.',
    category: 'Property investing',
    readTime: '5 min read',
    image: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=800&q=80',
    featured: true
  },
  {
    id: 3,
    title: 'Relocating to London: 30-Day Settlement Checklist',
    excerpt: 'From utilities and broadband setup to local council registration, everything to handle in your first month.',
    category: 'Destination guide',
    readTime: '3 min read',
    image: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80',
    featured: true
  },
  {
    id: 4,
    title: 'Why Flexible Monthly Stays Are Replacing Fixed Contracts',
    excerpt: 'Modern professionals value mobility without sacrificing home comfort or transparent all-inclusive billing.',
    category: 'Property insights',
    readTime: '6 min read',
    image: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 5,
    title: 'Designing Ergonomic Home Offices in Compact Spaces',
    excerpt: 'Practical lighting, desk placement, and acoustic tips for productive days inside serviced apartments.',
    category: 'Remote working',
    readTime: '3 min read',
    image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 6,
    title: 'Understanding All-Inclusive Utility Pricing for Tenants',
    excerpt: 'A transparent breakdown of heating, electricity, high-speed Wi-Fi, and maintenance coverage.',
    category: 'Property insights',
    readTime: '2 min read',
    image: 'https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=800&q=80'
  }
];

export const FAQ_ITEMS = [
  {
    q: 'Are utilities and high-speed Wi-Fi included in the monthly rent?',
    a: 'All apartments come with pre-installed fiber internet and utility packages clearly itemized during checkout before you confirm.'
  },
  {
    q: 'How fast is the security deposit refunded after move-out?',
    a: 'Security deposits are processed automatically and returned to your original payment method within 30 days after final inspection.'
  },
  {
    q: 'Can I book an apartment on behalf of a colleague or employee?',
    a: 'Yes. Select the corporate or third-party guest option during checkout and provide the guest name and email address.'
  },
  {
    q: 'Can landlords create and update property listings directly?',
    a: 'Yes, the Landlords portal connects directly to /hause-create, /hause-update/:id, and /hause/:id endpoints.'
  }
];
