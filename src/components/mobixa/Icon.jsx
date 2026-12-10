const paths = {
  scissors: 'M6 6m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M6 18m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M8 8l12 12 M8 16l12-12',
  users: 'M14 17v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M16 12a4 4 0 0 1 4 4v2 M8 8m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M15 5a3 3 0 0 1 0 6',
  dashboard: 'M3 3h18v18H3z M3 9h18 M9 9v12',
  calendar: 'M3 5h18v16H3z M7 3v4 M17 3v4 M3 10h18 M7 14h3 M14 14h3 M7 17h3',
  wallet: 'M20 8V5H4a2 2 0 0 0-2 2v12h18v-3 M2 8h20v8h-7a4 4 0 0 1 0-8 M16 12h1',
  location: 'M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0z M12 10m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
  gift: 'M3 9h18v4H3z M5 13v8h14v-8 M12 9v12 M12 9C4 9 5 3 8 3c2 0 4 6 4 6s2-6 4-6c3 0 4 6-4 6',
  clock: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18 M12 7v5l3 2',
  pc: 'M2 4h20v13H2z M8 21h8 M12 17v4',
  tab: 'M5 2h14v20H5z M11 18h2',
  mobile: 'M7 2h10v20H7z M11 18h2',
  check: 'M5 12l4 4L19 6',
  mail: 'M3 5h18v14H3z M3 6l9 7 9-7',
  menu: 'M4 6h16 M4 12h16 M4 18h16',
  close: 'M6 6l12 12 M18 6L6 18',
  arrow: 'M4 12h15 M13 6l6 6-6 6',
  up: 'M12 20V4 M6 10l6-6 6 6',
  external: 'M13 4h7v7 M20 4l-9 9 M9 5H4v15h15v-5',
  play: 'M8 4l12 8-12 8z',
  star: 'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
  sparkle: 'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z',
  image: 'M3 3h18v18H3z M3 17l5-5 4 4 3-3 6 6 M16 8h.01',
  phone: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z',
  globe: 'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20z M2 12h20 M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z',
};

export const ICON_OPTIONS = [
  ['scissors', 'Scissors (Salon / Services)'],
  ['calendar', 'Calendar (Appointments / Booking)'],
  ['location', 'Location (Branch / Map)'],
  ['clock', 'Clock (Time / Attendance)'],
  ['users', 'Users (Customers / Team)'],
  ['dashboard', 'Dashboard (Overview / Reports)'],
  ['wallet', 'Wallet (Payments / Earnings)'],
  ['gift', 'Gift (Offers / Rewards)'],
  ['star', 'Star (Popular / Featured)'],
  ['sparkle', 'Sparkle (Highlight)'],
  ['check', 'Check (Verified / Included)'],
  ['mail', 'Mail (Contact / Enquiry)'],
  ['pc', 'PC / Desktop'],
  ['tab', 'Tablet'],
  ['mobile', 'Mobile'],
  ['image', 'Image / Gallery'],
  ['play', 'Play / Video'],
  ['arrow', 'Arrow'],
  ['external', 'External link'],
  ['phone', 'Phone / Telephone'],
  ['globe', 'Website / Global'],
];

export function Icon({ name, className = 'h-5 w-5' }) {
  return (
    <svg aria-hidden="true" className={`inline-block shrink-0 align-middle ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name] || paths.sparkle} />
    </svg>
  );
}
