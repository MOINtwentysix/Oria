import React from 'react';
import {
  Coffee,
  Croissant,
  Wine,
  Utensils,
  Frame,
  Trees,
  Eye,
} from 'lucide-react-native';
import type { PlaceCategory } from '@/lib/db/schema';
import { Colors } from '@/constants/theme';

interface Props {
  category: PlaceCategory;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export function CategoryIcon({
  category,
  size = 16,
  color = Colors.obsidian,
  strokeWidth = 1.5,
}: Props) {
  switch (category) {
    case 'cafe':
      return <Coffee size={size} color={color} strokeWidth={strokeWidth} />;
    case 'bakery':
      return <Croissant size={size} color={color} strokeWidth={strokeWidth} />;
    case 'wine':
      return <Wine size={size} color={color} strokeWidth={strokeWidth} />;
    case 'food':
      return <Utensils size={size} color={color} strokeWidth={strokeWidth} />;
    case 'gallery':
      return <Frame size={size} color={color} strokeWidth={strokeWidth} />;
    case 'garden':
      return <Trees size={size} color={color} strokeWidth={strokeWidth} />;
    case 'view':
      return <Eye size={size} color={color} strokeWidth={strokeWidth} />;
    default:
      return <Coffee size={size} color={color} strokeWidth={strokeWidth} />;
  }
}
