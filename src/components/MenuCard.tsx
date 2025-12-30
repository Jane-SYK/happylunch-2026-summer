import { Utensils, Store } from "lucide-react";

interface MenuCardProps {
  restaurant: string;
  mainDish: string;
  sideDish: string | null;
  price: number;
}

const MenuCard = ({ restaurant, mainDish, sideDish, price }: MenuCardProps) => {
  return (
    <div className="menu-card animate-fade-in">
      <div className="p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Utensils className="w-5 h-5" />
            <span className="font-semibold">오늘의 도시락</span>
          </div>
          <div className="flex items-center gap-2 text-sm opacity-90">
            <Store className="w-4 h-4" />
            <span>{restaurant}</span>
          </div>
        </div>
      </div>

      <div className="bg-card text-card-foreground rounded-t-2xl p-5">
        <ul className="space-y-2 mb-4">
          <li className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span className="font-medium text-lg">{mainDish}</span>
          </li>
          {sideDish && (
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary/60" />
              <span className="text-muted-foreground">{sideDish}</span>
            </li>
          )}
        </ul>

        <div className="border-t border-border my-4" />

        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">가격</span>
          <span className="text-xl font-bold text-primary">
            ₩ {price.toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
};

export default MenuCard;
