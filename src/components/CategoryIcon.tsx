import {
  ArrowLeftRight,
  Banknote,
  Car,
  HeartPulse,
  Home,
  Landmark,
  Laptop,
  ShoppingCart,
  Sparkles,
  Tag as TagIcon,
  Target,
  Utensils,
  Wallet,
  Zap,
} from 'lucide-react';

export function CategoryIcon({
  name,
  className = 'w-[18px] h-[18px]',
}: {
  name?: string | null;
  className?: string;
}) {
  switch (name) {
    case 'cart':
      return <ShoppingCart className={className} strokeWidth={1.9} />;
    case 'bolt':
      return <Zap className={className} strokeWidth={1.9} />;
    case 'car':
      return <Car className={className} strokeWidth={1.9} />;
    case 'laptop':
      return <Laptop className={className} strokeWidth={1.9} />;
    case 'home':
      return <Home className={className} strokeWidth={1.9} />;
    case 'utensils':
      return <Utensils className={className} strokeWidth={1.9} />;
    case 'heart':
      return <HeartPulse className={className} strokeWidth={1.9} />;
    case 'cash':
      return <Banknote className={className} strokeWidth={1.9} />;
    case 'bank':
      return <Landmark className={className} strokeWidth={1.9} />;
    case 'wallet':
      return <Wallet className={className} strokeWidth={1.9} />;
    case 'transfer':
      return <ArrowLeftRight className={className} strokeWidth={1.9} />;
    case 'sparkles':
      return <Sparkles className={className} strokeWidth={1.9} />;
    case 'target':
      return <Target className={className} strokeWidth={1.9} />;
    default:
      return <TagIcon className={className} strokeWidth={1.9} />;
  }
}
