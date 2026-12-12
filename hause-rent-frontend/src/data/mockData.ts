import { BlogPost } from '../types/models';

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
    q: 'How do I rent an apartment?',
    a: 'Open a listing, create a guest profile, then contact us. Online booking and payment are not available yet.'
  },
  {
    q: 'Can landlords create and update listings directly?',
    a: 'Yes. Use the Landlords page to publish a new listing or edit an existing one.'
  },
  {
    q: 'How do I find a particular listing?',
    a: 'Search by title or description, or enter the listing ID and press Open.'
  }
];
