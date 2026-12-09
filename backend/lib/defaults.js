export const DEFAULT_PROJECT = {
  title: "Salvora",
  subtitle: "Salon management, from booking to business reporting.",
  eyebrow: "Salon management system",
  summary: "A salon management system with workspaces for administrators, customers and beauticians.",
  overviewHeading: "One system for every part of your salon",
  overview: "The documented product connects salon service discovery and appointment booking with staff management, finance, branch reports and loyalty tools.",
  liveUrl: "",
  facts: [
    { label: "Product", value: "Salon management system" },
    { label: "Workspaces", value: "Admin, Customer and Beautician" },
    { label: "Documentation", value: "179 source screenshots" },
    { label: "Website", value: "Responsive business portfolio" },
  ],
  features: [
    { title: "Appointment management", description: "Create and review salon bookings and customer records." },
    { title: "Services and wedding packages", description: "Browse customer-facing services and manage packages and pricing." },
    { title: "Beautician workspace", description: "View schedules, attendance, leave, services and earnings." },
    { title: "Finance and branch reporting", description: "Review income, expenses and branch activity." },
    { title: "Customer engagement", description: "Explore promotions, vouchers, events and loyalty rewards." },
  ],
  technologies: [
    { name: "Next.js and React", category: "Frontend" },
    { name: "Express and Node.js", category: "Backend" },
    { name: "MongoDB", category: "Database" },
    { name: "Cloudinary", category: "Image storage" },
  ],
  responsibilities: [],
  outcomes: [],
};

export const DEFAULT_SETTINGS = {
  ownerName: "",
  contactEmail: "",
  socialLinks: [],
  seoTitle: "Salvora — Salon Management System",
  seoDescription: "Explore the admin, customer and beautician workspaces in the Salvora salon management system.",
};

export const DEFAULT_CATEGORY_NAMES = ["Admin", "Customer", "Beautician"];
export const DEFAULT_CATEGORIES = DEFAULT_CATEGORY_NAMES.map((name, i) => ({
  id: `default-${i}`,
  name,
  slug: name.toLowerCase(),
  displayOrder: i,
  isVisible: true,
}));
