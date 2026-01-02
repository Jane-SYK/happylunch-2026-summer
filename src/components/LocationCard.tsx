import { MapPin, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

interface LocationCardProps {
  id: number;
  name: string;
  deliveryTime: string;
}

const LocationCard = ({ id, name, deliveryTime }: LocationCardProps) => {
  return (
    <Link to={`/location/${id}`} className="location-card group cursor-pointer">
      <div className="location-icon">
        <MapPin className="w-5 h-5" />
      </div>
      <div className="flex-1 gap-2">
        <h3 className="text-sm font-semibold text-foreground">{name}</h3>
        <p className="text-xs text-muted-foreground">도시락도착 시간: 11시~12시</p>
      </div>
      <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
    </Link>
  );
};

export default LocationCard;
