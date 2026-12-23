import {
  LayoutDashboard,
  ScanSearch,
  History,
  ShieldAlert,
  Info,
  Settings,
} from 'lucide-react';

export const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/analyzer', label: 'Analyze Message', icon: ScanSearch, badge: 'Core' },
  { to: '/history', label: 'Detection History', icon: History },
  { to: '/threats', label: 'Threat Intelligence', icon: ShieldAlert },
  { to: '/about', label: 'About', icon: Info },
  { to: '/settings', label: 'Settings', icon: Settings },
];
