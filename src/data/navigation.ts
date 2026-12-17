export interface NavLinkItem {
  id: string;
  label: string;
  href: string;
  index: string;
}

export const NAV_LINKS: NavLinkItem[] = [
  { id: 'home', label: 'Home', href: '#home', index: '01' },
  { id: 'scooters', label: 'Scooters', href: '#scooters', index: '02' },
  { id: 'riders', label: 'Riders', href: '#riders', index: '03' },
  { id: 'categories', label: 'Categories', href: '#categories', index: '04' },
  { id: 'technology', label: 'Technology', href: '#technology', index: '05' },
  { id: 'stories', label: 'Stories', href: '#stories', index: '06' },
  { id: 'exchange', label: 'Exchange', href: '#exchange', index: '07' },
  { id: 'contact', label: 'Contact', href: '#contact', index: '08' },
];

export const HEADER_PRIMARY_LINKS = NAV_LINKS.slice(0, 6);
