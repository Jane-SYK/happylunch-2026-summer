import { Calendar, Clock } from "lucide-react";

const InfoBanner = () => {
  return (
    <div className="bg-primary/10 border border-primary/20 rounded-xl p-4 mb-6">
      <div className="flex items-center gap-2 mb-3">
        <Calendar className="w-4 h-4 text-primary" />
        <h3 className="text-sm font-semibold text-foreground">운영 안내</h3>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-background rounded-lg p-3 text-center">
          <p className="text-[10px] text-muted-foreground mb-1">지원기간</p>
          <p className="text-xs font-bold text-foreground">2026.01.19 ~ 02.03</p>
        </div>
        <div className="bg-background rounded-lg p-3 text-center">
          <p className="text-[10px] text-muted-foreground mb-1">운영일수</p>
          <p className="text-xs font-bold text-primary">총 16일</p>
        </div>
      </div>
    </div>
  );
};

export default InfoBanner;
