import { Package, MapPin } from "lucide-react";

interface DeliveryInfoProps {
  deliveryTime: string;
}

const DeliveryInfo = ({ deliveryTime }: DeliveryInfoProps) => {
  return (
    <div className="delivery-info-card animate-fade-in">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
          <Package className="w-4 h-4 text-primary" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium text-foreground mb-1">도시락은 12일간 관리사무소로 단체배송됩니다.</p>
          <p className="text-xs text-muted-foreground mb-2">수령 시 도시락 가방을 지참해주세요.</p>
          <div className="flex items-center gap-1 text-sm text-primary font-semibold">
            <MapPin className="w-3 h-3" />
            <span>도시락 수령시간: {deliveryTime}</span>
          </div>
          <p className="text-[10px] text-muted-foreground mb-2">*현장/기상 상황에 따라 변동될 수 있습니다.</p>
        </div>
      </div>
    </div>
  );
};

export default DeliveryInfo;
