/**
 * All copy, colours and settings live here, so the site can be re-worded or
 * re-themed without touching a component.
 */
import brain from '../assets/renders/brain.webp'
import automation from '../assets/renders/automation.webp'
import ugc from '../assets/renders/ugc.webp'
import studio from '../assets/renders/studio.webp'
import business from '../assets/renders/business.webp'

export const BRAND = { name: 'AIVORA', tagline: 'Learn AI. Create More. Grow Faster.' }

/** Put your form endpoint here (Formspree, your API, …). Empty = nothing is sent. */
export const SIGNUP_ENDPOINT = ''

export const CONTACT_EMAIL = 'hello@aivora.example'

export const SOCIALS = [
  { label: 'Instagram', href: '' },
  { label: 'YouTube', href: '' },
  { label: 'LinkedIn', href: '' },
  { label: 'X', href: '' },
]

export const NAV = [
  { label: 'Home', target: 'home' },
  { label: 'Courses', target: 'courses' },
  { label: 'About', target: 'about' },
  { label: 'Pricing', target: 'pricing' },
  { label: 'Contact', target: 'contact' },
]

export const AUTOPLAY_MS = 6000
export const HOLD_AFTER_CLICK_MS = 9000

export const INTRO = {
  id: 'intro',
  name: 'Overview',
  back: 'Master AI.',
  front: 'Build Your Future.',
  frontMobile: ['Build Your', 'Future.'],
  description:
    'Learn the AI skills that are transforming businesses, content creation, marketing, and the digital world.',
  image: brain,
  alt: 'A glossy black AI brain with folds glowing orange, violet, blue and green',
  theme: { bg: '#07070f', glow: '#2b2370', glow2: '#4a1f5e', accent: '#d9d2ff', ink: '#0d0b1c' },
}

export const COURSES = [
  {
    id: 'automation',
    number: '01',
    name: 'AI Automation',
    short: 'Automation',
    back: 'AI Automation',
    front: '& Smart Workflows',
    frontMobile: ['& Smart', 'Workflows'],
    headline: 'AI Automation & Smart Workflows',
    description:
      'Learn to automate repetitive tasks, connect powerful AI tools, build intelligent workflows, and save hours of manual work.',
    summary: 'Connect AI tools into workflows that handle the repetitive work for you.',
    level: 'Intermediate',
    topics: [
      'Spot the repetitive tasks worth automating',
      'Connect AI tools to the apps you already use',
      'Build multi-step workflows that run on their own',
      'Test, monitor and improve what you have built',
    ],
    image: automation,
    alt: 'A 3D automation network of glowing app tiles joined to a central AI chip',
    theme: { bg: '#020817', glow: '#0c44c4', glow2: '#06246a', accent: '#6fb0ff', ink: '#03102b' },
  },
  {
    id: 'ugc',
    number: '02',
    name: 'AI UGC Ads',
    short: 'UGC Ads',
    back: 'AI UGC Ads',
    front: '& Video Creation',
    frontMobile: ['& Video', 'Creation'],
    headline: 'AI UGC Ads & Video Creation',
    description:
      'Create realistic AI-powered UGC advertisements, product videos, promotional content, and high-converting video creatives.',
    summary: 'Produce creator-style ads and product videos from a brief and a product shot.',
    level: 'Beginner',
    topics: [
      'Write hooks and scripts that earn the first three seconds',
      'Generate product shots and scenes with AI',
      'Turn stills into short promotional videos',
      'Cut versions for every placement and test them',
    ],
    image: ugc,
    alt: 'A smartphone playing a product advert for an amber serum bottle, with floating video frames',
    theme: { bg: '#0a0401', glow: '#b9480a', glow2: '#5c2102', accent: '#ffab3d', ink: '#1f0c00' },
  },
  {
    id: 'content',
    number: '03',
    name: 'AI Content Creation',
    short: 'Content',
    back: 'AI Content',
    front: '& Creative Studio',
    frontMobile: ['& Creative', 'Studio'],
    headline: 'AI Content & Creative Studio',
    description:
      'Master AI-powered content creation for social media, blogs, Instagram, YouTube, branding, and digital marketing.',
    summary: 'Plan, write and design content for social, video, blogs and your brand.',
    level: 'Beginner',
    topics: [
      'Develop a brand voice your AI tools can follow',
      'Create images for posts, thumbnails and campaigns',
      'Draft blogs, captions and video scripts',
      'Plan a month of content in one sitting',
    ],
    image: studio,
    alt: 'A floating creative workspace of AI artworks, colour swatches and liquid chrome shapes',
    theme: { bg: '#0d0916', glow: '#5520b8', glow2: '#2b1160', accent: '#c29bff', ink: '#160a30' },
  },
  {
    id: 'business',
    number: '04',
    name: 'AI Business & Productivity',
    short: 'Business',
    back: 'AI Business',
    front: '& Productivity',
    frontMobile: ['& Productivity'],
    headline: 'AI Business & Productivity',
    description:
      'Use AI to improve productivity, develop business ideas, create digital products, and build smarter online businesses.',
    summary: 'Test ideas, build digital products and run a leaner online business.',
    level: 'Beginner to intermediate',
    topics: [
      'Set up an AI assistant for your daily work',
      'Research and pressure-test business ideas',
      'Create a digital product from outline to launch',
      'Track what is working and decide what to do next',
    ],
    image: business,
    alt: 'A glass business dashboard with rising 3D charts and a glowing AI assistant orb',
    theme: { bg: '#010a07', glow: '#08794c', glow2: '#033a27', accent: '#3be3a3', ink: '#02150e' },
  },
]

export const SLIDES = [INTRO, ...COURSES]

export const OUTCOMES = [
  { title: 'Build AI-powered workflows', course: 'automation', icon: 'Workflow' },
  { title: 'Create professional UGC advertisements', course: 'ugc', icon: 'Clapperboard' },
  { title: 'Generate high-quality AI images and videos', course: 'content', icon: 'Images' },
  { title: 'Automate business processes', course: 'automation', icon: 'Repeat' },
  { title: 'Create social media content', course: 'content', icon: 'PenLine' },
  { title: 'Use AI tools for productivity', course: 'business', icon: 'Gauge' },
]

export const REASONS = [
  {
    title: 'Practical, project-based learning',
    body: 'Each course is built around things you make: a workflow, an ad, a content set, a digital product.',
  },
  {
    title: 'Beginner-friendly tutorials',
    body: 'No technical background needed. Every tool is introduced from the first click.',
  },
  {
    title: 'Real-world AI applications',
    body: 'You practise on the jobs that businesses and creators need done.',
  },
  {
    title: 'Step-by-step guidance',
    body: 'Follow each build in order, with the reasoning behind every choice.',
  },
  {
    title: 'Updated tools and techniques',
    body: 'Lessons are revised as the tools change, so what you learn stays usable.',
  },
]

export const STEPS = [
  { title: 'Choose your course', body: 'Pick the skill that moves your work forward first.' },
  { title: 'Learn the tools', body: 'Follow guided lessons on the AI tools behind that skill.' },
  { title: 'Build real projects', body: 'Turn each lesson into something you can show.' },
  { title: 'Create and grow', body: 'Put your projects to work and keep building on them.' },
]

/** Sample prices. Replace before launch. */
export const PLANS = [
  {
    id: 'single',
    name: 'One course',
    price: '₹4,999',
    note: 'Pay once',
    features: ['Any one of the four courses', 'Project-based lessons', 'Step-by-step guidance'],
  },
  {
    id: 'all',
    name: 'All access',
    price: '₹12,999',
    note: 'Pay once',
    featured: true,
    features: ['All four courses', 'Project-based lessons', 'Step-by-step guidance', 'Updates as tools change'],
  },
]
