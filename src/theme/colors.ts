export const Colors = {
  // Primary palette
  primary: '#1B3A5C',
  primaryDark: '#0F2440',
  primaryLight: '#2A5A8C',
  
  // Accent colors
  accent: '#3B82F6',
  accentLight: '#60A5FA',
  accentDark: '#1D4ED8',
  
  // Status colors
  success: '#10B981',
  successLight: '#D1FAE5',
  warning: '#F59E0B',
  warningLight: '#FEF3C7',
  danger: '#EF4444',
  dangerLight: '#FEE2E2',
  info: '#6366F1',
  infoLight: '#E0E7FF',
  
  // Neutral colors
  white: '#FFFFFF',
  background: '#F0F4F8',
  surface: '#FFFFFF',
  surfaceVariant: '#F8FAFC',
  border: '#E2E8F0',
  borderLight: '#F1F5F9',
  
  // Text colors
  textPrimary: '#1E293B',
  textSecondary: '#64748B',
  textTertiary: '#94A3B8',
  textInverse: '#FFFFFF',
  textAccent: '#3B82F6',
  
  // Sidebar
  sidebarBg: '#1B3A5C',
  sidebarText: '#CBD5E1',
  sidebarActive: '#EF4444',
  sidebarActiveText: '#FFFFFF',
  
  // Gradient
  gradientStart: '#1B3A5C',
  gradientEnd: '#2A5A8C',
  
  // Shadow
  shadow: 'rgba(0, 0, 0, 0.08)',
  shadowDark: 'rgba(0, 0, 0, 0.15)',
  
  // Overlay
  overlay: 'rgba(0, 0, 0, 0.5)',
};

export const Gradients = {
  primary: ['#1B3A5C', '#2A5A8C'] as const,
  accent: ['#3B82F6', '#6366F1'] as const,
  success: ['#10B981', '#059669'] as const,
  warning: ['#F59E0B', '#D97706'] as const,
  danger: ['#EF4444', '#DC2626'] as const,
  card: ['#FFFFFF', '#F8FAFC'] as const,
};
