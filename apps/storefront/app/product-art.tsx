import {
  Archive,
  CircleDot,
  Croissant,
  Cylinder,
  type LucideIcon,
  ShoppingBag,
  ShoppingBasket,
  Target,
  WalletMinimal,
} from "lucide-react";

// The shop is illustrative and has no product photos, so each product gets a line icon.
const ICONS: Record<string, LucideIcon> = {
  "market-basket": ShoppingBasket,
  "woven-tote": ShoppingBag,
  "coaster-set": CircleDot,
  "floor-basket": Archive,
  "laundry-hamper": Cylinder,
  "bread-basket": Croissant,
  "clutch-bag": WalletMinimal,
  "wall-plate": Target,
};

export function ProductArt({ productId }: { productId: string }) {
  const Icon = ICONS[productId] ?? ShoppingBasket;
  return (
    <span aria-hidden="true" className="cs-product__art">
      <Icon />
    </span>
  );
}
