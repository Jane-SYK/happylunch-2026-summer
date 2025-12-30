import { ChevronLeft, ChevronRight } from "lucide-react";

interface DateNavigatorProps {
  date: Date;
  onPrev: () => void;
  onNext: () => void;
}

const getDayName = (date: Date): string => {
  const days = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];
  return days[date.getDay()];
};

const formatDate = (date: Date): string => {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return `${month}월 ${day}일`;
};

const DateNavigator = ({ date, onPrev, onNext }: DateNavigatorProps) => {
  return (
    <div className="flex items-center justify-between py-4 animate-fade-in">
      <button onClick={onPrev} className="date-nav-btn">
        <ChevronLeft className="w-5 h-5" />
      </button>
      <div className="text-center">
        <h2 className="text-xl font-bold text-foreground">{formatDate(date)}</h2>
        <p className="text-sm text-muted-foreground">{getDayName(date)}</p>
      </div>
      <button onClick={onNext} className="date-nav-btn">
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
};

export default DateNavigator;
