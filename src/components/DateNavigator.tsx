import { ChevronLeft, ChevronRight } from "lucide-react";

interface DateNavigatorProps {
  date: Date;
  onPrev: () => void;
  onNext: () => void;
  canGoPrev?: boolean;
  canGoNext?: boolean;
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

const DateNavigator = ({ date, onPrev, onNext, canGoPrev = true, canGoNext = true }: DateNavigatorProps) => {
  return (
    <div className="flex items-center justify-between py-4 animate-fade-in">
      <button 
        onClick={onPrev} 
        className="date-nav-btn"
        disabled={!canGoPrev}
        style={{ opacity: canGoPrev ? 1 : 0.3, cursor: canGoPrev ? 'pointer' : 'not-allowed' }}
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <div className="text-center">
        <h2 className="text-xl font-bold text-foreground">{formatDate(date)}</h2>
        <p className="text-sm text-muted-foreground">{getDayName(date)}</p>
      </div>
      <button 
        onClick={onNext} 
        className="date-nav-btn"
        disabled={!canGoNext}
        style={{ opacity: canGoNext ? 1 : 0.3, cursor: canGoNext ? 'pointer' : 'not-allowed' }}
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
};

export default DateNavigator;
