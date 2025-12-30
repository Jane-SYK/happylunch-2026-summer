import { MapPin } from "lucide-react";
import { Link } from "react-router-dom";

interface LocationHeaderProps {
  name: string;
}

const LocationHeader = ({ name }: LocationHeaderProps) => {
  return (
    <header className="bg-card border-b border-primary py-4 px-4">
      <div className="container max-w-lg mx-auto">
        <Link to="/" className="flex items-center gap-2 text-primary font-semibold">
          <MapPin className="w-5 h-5" />
          <span>{name}</span>
        </Link>
      </div>
    </header>
  );
};

export default LocationHeader;
