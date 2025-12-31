import { MapPin, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

interface LocationCardProps {
  id: string;
  name: string;
  deliveryTime: string;
}

const LocationCard = ({ id, name, deliveryTime }: LocationCardProps) => {
  return (
    <Link to={`/location/${id}`} className="location-card group cursor-pointer">
      <div className="location-icon">
        <MapPin className="w-5 h-5" />
      </div>
      <div className="flex-1">
        <h3 className="text-sm font-semibold text-foreground">{name}</h3>
        <p className="text-xs text-muted-foreground">예상 배송시간: {deliveryTime}</p>
      </div>
      <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
    </Link>
  );
};

export default LocationCard;
