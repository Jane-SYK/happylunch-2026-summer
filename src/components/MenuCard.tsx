import { Utensils, Store, AlertTriangle } from "lucide-react";

interface MenuCardProps {
  restaurant: string;
  description: string;
  menuItems: string[];
  allergens: string[];
}

const MenuCard = ({ restaurant, description, menuItems, allergens }: MenuCardProps) => {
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
        <div className="flex items-center gap-3 mb-4">
          <div className="w-1 h-6 bg-primary rounded-full" />
          <p className="text-muted-foreground">{description}</p>
        </div>
        
        <ul className="space-y-2 mb-4">
          {menuItems.map((item, index) => (
            <li key={index} className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary" />
              <span className="font-medium">{item}</span>
            </li>
          ))}
        </ul>
        
        <div className="border-t border-border my-4" />
        
        {allergens.length > 0 && (
          <div className="warning-badge">
            <AlertTriangle className="w-4 h-4" />
            <span>
              <strong>알레르기 주의:</strong> {allergens.join(", ")}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default MenuCard;
