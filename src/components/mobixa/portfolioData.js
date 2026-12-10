export const BRAND = {
  name: 'Salvora',
  tagline: 'Salon management, from booking to business reporting.',
  company: 'Raxwo (Pvt) Ltd',
  icon: '',
  mark: '/salvora-mark.png',
  whatsapp: '',
  email: '',
  phone: '',
  address: 'Sri Lanka',
};

export const HERO = {
  headline: 'One system for every part of your salon.',
  sub: 'Manage appointments, beauticians, payments and branches from one place. Give customers their own space to discover services and book online.',
  builtForLabel: 'Built for',
  rotateWords: ['Appointments', 'Salon teams', 'Online booking', 'Branch reporting'],
  primaryCtaLabel: 'Book a free demo',
  primaryCtaHref: '#contact',
  secondaryCtaLabel: 'See what it does',
  secondaryCtaHref: '#features',
  highlights: ['Admin workspace', 'Customer booking', 'Beautician portal'],
};

export const BOOKING = {
  heading: 'Book a salon visit in 3 steps',
  steps: [
    ['location', 'Choose a branch', 'Pick the salon location for your visit.'],
    ['scissors', 'Select a service', 'Choose a beauty service or wedding package.'],
    ['calendar', 'Review the appointment', 'Check the time, service and payment details.'],
  ],
  kicker: 'BOOKING PREVIEW',
  title: 'Salon appointment',
  badge: 'Sample booking',
  servicesTitle: 'Choose a service',
  services: [
    { name: 'Hair styling', category: 'Styling services', duration: '45 min' },
    { name: 'Facial treatment', category: 'Skin care', duration: '60 min' },
    { name: 'Bridal consultation', category: 'Wedding packages', duration: '30 min' },
  ],
  branch: 'City salon',
  selectedService: 'Hair styling',
  duration: '45 min',
  timeLabel: 'Example time',
  time: '10:30 AM',
  statusBadge: 'Ready for review',
  bookingType: 'Online',
  paymentNote: 'Review details',
};

export const NAV = [
  ['overview', 'Overview'], ['services', 'Services'], ['features', 'Features'], ['customers', 'Customers'],
  ['videos', 'Videos'], ['pricing', 'Pricing'], ['gallery', 'Gallery'], ['stack', 'Stack'], ['about', 'About'], ['contact', 'Contact'],
];

export const SERVICES = [
  {
    id: 'hair-styling',
    name: 'Hair Styling',
    category: 'Hair & Styling',
    duration: '45 min',
    price: '',
    description: 'Cuts, blow-dries, styling, and colour appointments managed with beautician assignment and chair scheduling.',
    visible: true,
  },
  {
    id: 'facial-treatment',
    name: 'Facial Treatment',
    category: 'Skin Care',
    duration: '60 min',
    price: '',
    description: 'Rejuvenating facial and skin care sessions tracked with customer visit history and treatment notes.',
    visible: true,
  },
  {
    id: 'hair-treatments',
    name: 'Hair Treatments',
    category: 'Hair Care',
    duration: '75 min',
    price: '',
    description: 'Keratin, conditioning, scalp care, and restorative salon treatments with follow-up reminders.',
    visible: true,
  },
  {
    id: 'bridal-services',
    name: 'Bridal Services',
    category: 'Bridal & Events',
    duration: '120 min',
    price: '',
    description: 'Bridal consultations, trial bookings, dedicated beautician scheduling, and dressing timelines.',
    visible: true,
  },
  {
    id: 'wedding-packages',
    name: 'Wedding Packages',
    category: 'Packages',
    duration: 'Custom',
    price: '',
    description: 'Bundled bridal and family wedding packages configured with multi-session schedules and package billing.',
    visible: true,
  },
  {
    id: 'beauty-services',
    name: 'Beauty Services',
    category: 'Beauty & Grooming',
    duration: '45 min',
    price: '',
    description: 'Manicures, pedicures, makeup, waxing, and everyday beauty treatments with online customer booking.',
    visible: true,
  },
];

export const STATS = [
  ['users', '3', 'Role-based workspaces'],
  ['dashboard', '138', 'Admin screens documented'],
  ['calendar', '20', 'Customer screens documented'],
  ['scissors', '21', 'Beautician screens documented'],
];

const module = (shot, emoji, title, desc, subtopics, steps) => ({ shot, emoji, title, desc, subtopics, steps });

export const ROLES = [
  {
    id: 'admin', emoji: 'dashboard', name: 'Admin',
    intro: 'Run the salon day to day and see how each branch is performing.',
    modules: [
      module('admin-dashboard', 'dashboard', 'Business dashboard', 'Review appointments, revenue trends and service performance in the executive workspace.', ['Business KPIs', 'Appointment activity', 'Revenue trends'], ['Open the executive dashboard.', 'Review appointment activity and service performance.', 'Open the relevant report for more detail.']),
      module('admin-booking', 'calendar', 'Scheduling and customer records', 'Create appointments, look up customer records and coordinate services across branches.', ['Appointment creation', 'Customer history', 'Branch scheduling'], ['Find or create the customer record.', 'Choose the branch and service.', 'Review the booking summary.']),
      module('admin-team', 'users', 'Staff and agreements', 'Manage beautician profiles, temporary assignments, attendance, leave and agreements.', ['Temporary assignments', 'Attendance and leave', 'Policies and agreements'], ['Open the staff record.', 'Review the branch assignment and attendance.', 'Manage applicable policies and agreements.']),
      module('admin-services', 'scissors', 'Services and wedding packages', 'Configure services, packages and pricing for the salon.', ['Service catalogue', 'Package setup', 'Pricing'], ['Open the services and packages area.', 'Choose a salon service or a wedding package.', 'Review the package details and pricing.']),
      module('admin-finance', 'wallet', 'Finance and branch reporting', 'Review income, expenses, petty cash, supplier payments and inter-branch cash movements.', ['Cash and expenses', 'Bank and supplier records', 'Branch reports'], ['Open the finance workspace.', 'Choose a transaction or report.', 'Review the branch-level totals.']),
      module('admin-marketing', 'gift', 'Marketing and system settings', 'Manage offers, vouchers, loyalty, events, messaging, branch settings and branding.', ['Promotions and loyalty', 'Branch settings', 'Branding and logs'], ['Open marketing or configuration.', 'Choose the promotion or setting to manage.', 'Review the details before saving.']),
    ],
  },
  {
    id: 'customer', emoji: 'users', name: 'Customer',
    intro: 'Discover services, choose a salon branch and manage your appointments.',
    modules: [
      module('customer-discover', 'scissors', 'Discover salon services', 'Browse beauty services, wedding packages, beautician profiles and branch locations.', ['Service catalogue', 'Wedding packages', 'Beautician profiles', 'Branch locations'], ['Browse services and packages.', 'Look through beautician profiles.', 'Find a convenient salon branch.']),
      module('customer-booking', 'calendar', 'Book an appointment', 'Work through the branch, service, appointment and payment steps in the customer portal.', ['Branch selection', 'Service selection', 'Appointment and payment details'], ['Select a branch.', 'Choose a service or package.', 'Review appointment and payment details.']),
      module('customer-rewards', 'gift', 'Appointments, payments and rewards', 'See appointments and payments, find promotions and events, and check loyalty rewards.', ['My appointments', 'Payments', 'Vouchers and loyalty'], ['Open the customer account.', 'Review appointments or payment records.', 'Check available promotions and loyalty rewards.']),
    ],
  },
  {
    id: 'beautician', emoji: 'scissors', name: 'Beautician',
    intro: 'See the day’s bookings and manage the work that goes with them.',
    modules: [
      module('beautician-schedule', 'calendar', 'Schedule and appointments', 'Use the workspace to see the daily schedule, create customer appointments and review booking details.', ['Daily dashboard', 'Assigned appointments', 'Booking summary'], ['Open the beautician dashboard.', 'Review the day’s appointments.', 'Open a booking for its details.']),
      module('beautician-attendance', 'clock', 'Attendance and leave', 'Check in or out, review attendance history and submit leave requests.', ['Check-in and check-out', 'Attendance history', 'Leave requests'], ['Open the attendance workspace.', 'Record attendance or view its history.', 'Use the leave area to submit a request.']),
      module('beautician-earnings', 'wallet', 'Earnings, services and agreements', 'Review monthly earnings, assigned services and agreements alongside customer history and offers.', ['Earnings breakdown', 'Assigned services', 'Agreements'], ['Open the earnings or services area.', 'Review the breakdown for the selected month.', 'Check assigned services and agreements in the workspace.']),
    ],
  },
];

export const PRICING_PLAN_COUNT = 4;

export const PLANS = [
  {
    id: 'single',
    emoji: 'scissors',
    name: 'Single location',
    price: null,
    currency: 'LKR',
    billingPeriod: 'per month',
    description: 'For salons operating from one location.',
    for: 'For salons operating from one location.',
    lkr: null,
    usd: null,
    features: [
      'Appointment and service management',
      'Customer and beautician workspaces',
      'Salon reporting',
    ],
    popular: false,
  },
  {
    id: 'growth',
    emoji: 'sparkle',
    name: 'Growing salon',
    price: null,
    currency: 'LKR',
    billingPeriod: 'per month',
    description: 'For busy teams managing larger service menus and promotions.',
    for: 'For busy teams managing larger service menus and promotions.',
    lkr: null,
    usd: null,
    features: [
      'Everything in Single location',
      'Wedding packages and loyalty vouchers',
      'Staff attendance and commission tracking',
    ],
    popular: true,
  },
  {
    id: 'multi',
    emoji: 'location',
    name: 'Multiple locations',
    price: null,
    currency: 'LKR',
    billingPeriod: 'per month',
    description: 'For teams coordinating more than one branch.',
    for: 'For teams coordinating more than one branch.',
    lkr: null,
    usd: null,
    features: [
      'Branch scheduling',
      'Staff coordination across branches',
      'Branch-level finance and reporting',
    ],
    popular: false,
  },
  {
    id: 'enterprise',
    emoji: 'dashboard',
    name: 'Salon group',
    price: null,
    currency: 'LKR',
    billingPeriod: 'per month',
    description: 'For established salon groups with custom workflows and onboarding.',
    for: 'For established salon groups with custom workflows and onboarding.',
    lkr: null,
    usd: null,
    features: [
      'Multi-branch executive oversight',
      'Custom onboarding and data migration',
      'Priority support and tailored workflows',
    ],
    popular: false,
  },
];

export function normalizePlan(plan = {}, index = 0) {
  const fallback = PLANS[index] ?? {
    id: `plan-${index + 1}`,
    emoji: 'scissors',
    name: '',
    price: null,
    currency: 'LKR',
    billingPeriod: 'per month',
    description: '',
    features: [],
    popular: false,
  };
  const rawPrice =
    plan.price !== undefined && plan.price !== null && plan.price !== ''
      ? Number(plan.price)
      : plan.lkr != null
        ? Number(plan.lkr)
        : plan.usd != null
          ? Number(plan.usd)
          : null;
  const price = Number.isFinite(rawPrice) && rawPrice >= 0 ? rawPrice : null;
  const currency =
    typeof plan.currency === 'string' && plan.currency.trim()
      ? plan.currency.trim()
      : plan.lkr != null
        ? 'LKR'
        : plan.usd != null
          ? 'USDT'
          : fallback.currency || 'LKR';
  const billingPeriod =
    typeof plan.billingPeriod === 'string' && plan.billingPeriod.trim()
      ? plan.billingPeriod.trim()
      : fallback.billingPeriod || 'per month';
  const description =
    typeof plan.description === 'string'
      ? plan.description
      : typeof plan.for === 'string'
        ? plan.for
        : fallback.description || '';
  const features = Array.isArray(plan.features)
    ? plan.features.map((f) => String(f ?? ''))
    : [];
  return {
    id: typeof plan.id === 'string' && plan.id.trim() ? plan.id.trim() : fallback.id,
    emoji: typeof plan.emoji === 'string' && plan.emoji.trim() ? plan.emoji.trim() : fallback.emoji,
    name: typeof plan.name === 'string' ? plan.name : fallback.name,
    price,
    currency,
    billingPeriod,
    description,
    for: description,
    features,
    popular: Boolean(plan.popular),
    visible: plan.visible !== false,
  };
}

/**
 * Ensures the public pricing section always renders exactly 4 cards.
 * Preserves existing saved plans and pads with default templates (without inventing prices) if fewer than 4.
 */
export function normalizePublicPlans(saved) {
  const source = Array.isArray(saved) && saved.length > 0 ? saved : PLANS;
  const normalized = source.slice(0, PRICING_PLAN_COUNT).map((plan, index) => normalizePlan(plan, index));
  const usedIds = new Set(normalized.map((p) => p.id));
  while (normalized.length < PRICING_PLAN_COUNT) {
    const nextFallback = PLANS.find((p) => !usedIds.has(p.id)) ?? PLANS[normalized.length] ?? PLANS[0];
    const pad = normalizePlan(nextFallback, normalized.length);
    if (usedIds.has(pad.id)) pad.id = `plan-${normalized.length + 1}`;
    usedIds.add(pad.id);
    normalized.push(pad);
  }
  return normalized;
}

export function formatPlanPrice(plan) {
  if (plan?.price == null || !Number.isFinite(Number(plan.price))) return 'Contact for Pricing';
  const amount = Number(plan.price).toLocaleString();
  const currency = (plan.currency || '').trim();
  if (!currency) return amount;
  if (/^[$€£¥₹]$/.test(currency)) return `${currency}${amount}`;
  return `${currency} ${amount}`;
}

export const COMPARE = [
  ['Appointment management', true, true, true, true],
  ['Customer and beautician workspaces', true, true, true, true],
  ['Promotions, vouchers and loyalty', false, true, true, true],
  ['Operating locations', 'One branch', 'One branch', 'Multiple branches', 'Salon group'],
];

export const WHY_US = [
  ['calendar', 'Coordinated bookings', 'Give customers and salon teams a shared appointment workflow.'],
  ['users', 'Dedicated workspaces', 'Show owners, customers and beauticians what they need for their role.'],
  ['location', 'Branch visibility', 'Review branch-level operations and staff assignments.'],
  ['wallet', 'Connected records', 'Keep appointment, service and payment information easy to find.'],
];

export const GALLERY = [];

export const STACK = [
  { group: 'Salon Product Backend', items: [['', 'PHP']] },
  { group: 'Portfolio Frontend', items: [['', 'React'], ['', 'Next.js'], ['', 'Tailwind CSS']] },
  { group: 'Portfolio Backend & Media', items: [['', 'Node.js'], ['', 'MongoDB'], ['', 'Cloudinary']] },
  { group: 'Hosting & Deployment', items: [['', 'Hosting'], ['', 'Deployment'], ['', 'Netlify'], ['', 'Vercel']] },
];

export const RAXWO = {
  about: 'This portfolio introduces Salvora, a salon management system with dedicated workspaces for administrators, customers and beauticians.',
  values: [
    ['scissors', 'Salon operations', 'Connect services, staffing, appointments and finance in one system.'],
    ['users', 'Customer experience', 'Make it easy to discover services and book at the right branch.'],
    ['dashboard', 'Business oversight', 'Give operators a wider view of their branches and daily activity.'],
  ],
  websites: [
    { id: 'raxwo-lk', name: 'Sri Lankan Company Website – Raxwo .lk', url: '', visible: true },
    { id: 'raxwo-net', name: 'Global Company Website – Raxwo .net', url: '', visible: true },
  ],
};
