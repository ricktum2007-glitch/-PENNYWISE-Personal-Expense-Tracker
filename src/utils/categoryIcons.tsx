import React from 'react';
import {
  Utensils,
  Car,
  GraduationCap,
  ShoppingBag,
  Film,
  HeartPulse,
  Receipt,
  Sparkles,
  Plane,
  MoreHorizontal,
  Briefcase,
  Wallet,
  Laptop,
  Award,
  Gift,
  Coins,
  Coffee,
  Home,
  BookOpen,
  Music,
  Smartphone,
  Dumbbell,
  PawPrint,
  Wrench,
  CreditCard,
  Tag,
  type LucideIcon,
} from 'lucide-react';
import { Category } from '../types';

export const ICON_MAP: Record<string, LucideIcon> = {
  Utensils,
  Car,
  GraduationCap,
  ShoppingBag,
  Film,
  HeartPulse,
  Receipt,
  Sparkles,
  Plane,
  MoreHorizontal,
  Briefcase,
  Wallet,
  Laptop,
  Award,
  Gift,
  Coins,
  Coffee,
  Home,
  BookOpen,
  Music,
  Smartphone,
  Dumbbell,
  PawPrint,
  Wrench,
  CreditCard,
  Tag,
};

export const CUSTOM_ICON_OPTIONS = [
  'Tag',
  'Coffee',
  'Home',
  'BookOpen',
  'Music',
  'Smartphone',
  'Dumbbell',
  'PawPrint',
  'Wrench',
  'CreditCard',
  'ShoppingBag',
  'Utensils',
  'Car',
  'Plane',
  'HeartPulse',
  'GraduationCap',
];

export const CUSTOM_COLOR_OPTIONS = [
  '#0D9488',
  '#2563EB',
  '#7C3AED',
  '#DB2777',
  '#EA580C',
  '#CA8A04',
  '#16A36A',
  '#0284C7',
  '#4F46E5',
  '#DC2626',
  '#65A30D',
  '#475569',
];

export const DEFAULT_EXPENSE_CATEGORIES: Category[] = [
  {
    id: 'exp-food',
    name: 'Food & Dining',
    type: 'expense',
    color: '#EA580C',
    icon: 'Utensils',
    isCustom: false,
  },
  {
    id: 'exp-transport',
    name: 'Transportation',
    type: 'expense',
    color: '#2563EB',
    icon: 'Car',
    isCustom: false,
  },
  {
    id: 'exp-education',
    name: 'Education',
    type: 'expense',
    color: '#4F46E5',
    icon: 'GraduationCap',
    isCustom: false,
  },
  {
    id: 'exp-shopping',
    name: 'Shopping',
    type: 'expense',
    color: '#DB2777',
    icon: 'ShoppingBag',
    isCustom: false,
  },
  {
    id: 'exp-entertainment',
    name: 'Entertainment',
    type: 'expense',
    color: '#7C3AED',
    icon: 'Film',
    isCustom: false,
  },
  {
    id: 'exp-health',
    name: 'Health',
    type: 'expense',
    color: '#DC2626',
    icon: 'HeartPulse',
    isCustom: false,
  },
  {
    id: 'exp-bills',
    name: 'Bills & Utilities',
    type: 'expense',
    color: '#0284C7',
    icon: 'Receipt',
    isCustom: false,
  },
  {
    id: 'exp-personal-care',
    name: 'Personal Care',
    type: 'expense',
    color: '#0D9488',
    icon: 'Sparkles',
    isCustom: false,
  },
  {
    id: 'exp-travel',
    name: 'Travel',
    type: 'expense',
    color: '#D97706',
    icon: 'Plane',
    isCustom: false,
  },
  {
    id: 'exp-other',
    name: 'Other',
    type: 'expense',
    color: '#64748B',
    icon: 'MoreHorizontal',
    isCustom: false,
  },
];

export const DEFAULT_INCOME_CATEGORIES: Category[] = [
  {
    id: 'inc-salary',
    name: 'Salary',
    type: 'income',
    color: '#16A36A',
    icon: 'Briefcase',
    isCustom: false,
  },
  {
    id: 'inc-pocket-money',
    name: 'Pocket Money',
    type: 'income',
    color: '#0D9488',
    icon: 'Wallet',
    isCustom: false,
  },
  {
    id: 'inc-freelance',
    name: 'Freelance',
    type: 'income',
    color: '#2563EB',
    icon: 'Laptop',
    isCustom: false,
  },
  {
    id: 'inc-scholarship',
    name: 'Scholarship',
    type: 'income',
    color: '#4F46E5',
    icon: 'Award',
    isCustom: false,
  },
  {
    id: 'inc-gifts',
    name: 'Gifts',
    type: 'income',
    color: '#D97706',
    icon: 'Gift',
    isCustom: false,
  },
  {
    id: 'inc-other',
    name: 'Other Income',
    type: 'income',
    color: '#64748B',
    icon: 'Coins',
    isCustom: false,
  },
];

export const DEFAULT_CATEGORIES: Category[] = [
  ...DEFAULT_EXPENSE_CATEGORIES,
  ...DEFAULT_INCOME_CATEGORIES,
];

interface CategoryIconProps {
  name: string;
  className?: string;
  color?: string;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({
  name,
  className = 'w-4 h-4',
  color,
}) => {
  const IconComp = ICON_MAP[name] || Tag;
  return <IconComp className={className} style={color ? { color } : undefined} />;
};
