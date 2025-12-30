import { Package, MapPin } from "lucide-react";

interface DeliveryInfoProps {
  deliveryTime: string;
}

const DeliveryInfo = ({ deliveryTime }: DeliveryInfoProps) => {
  return (
    <div className="delivery-info-card animate-fade-in">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
          <Package className="w-5 h-5 text-primary" />
        </div>
        <div className="flex-1">
          <p className="font-medium text-foreground mb-1">
            도시락은 12일간 관리사무소로 단체배송됩니다.
          </p>
          <p className="text-sm text-muted-foreground mb-2">
            수령 시 가방을 들고 나와주세요. 🛍️
          </p>
          <div className="flex items-center gap-1 text-primary font-semibold">
            <MapPin className="w-4 h-4" />
            <span>배송시간: {deliveryTime}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeliveryInfo;
