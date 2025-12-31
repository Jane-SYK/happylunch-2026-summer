import { useState } from "react";
import { MessageCircle, Send } from "lucide-react";

interface Review {
  id: string;
  content: string;
  time: string;
}

interface ReviewSectionProps {
  reviews: Review[];
  onSubmit?: (content: string) => void;
}

const ReviewSection = ({ reviews, onSubmit }: ReviewSectionProps) => {
  const [inputValue, setInputValue] = useState("");
  const [isComposing, setIsComposing] = useState(false);

  const handleSubmit = () => {
    if (inputValue.trim() && onSubmit) {
      onSubmit(inputValue.trim());
      setInputValue("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey && !isComposing) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="flex items-center gap-2 mb-4">
        <MessageCircle className="w-4 h-4 text-primary" />
        <h3 className="text-sm font-semibold text-foreground">한 줄 리뷰</h3>
        <span className="text-xs text-muted-foreground">({reviews.length})</span>
      </div>

      <div className="relative mb-4">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value.slice(0, 50))}
          onKeyDown={handleKeyDown}
          onCompositionStart={() => setIsComposing(true)}
          onCompositionEnd={() => setIsComposing(false)}
          placeholder="오늘 도시락 어떠셨나요? (50자 이내)"
          className="review-input"
          maxLength={50}
        />
        <button onClick={handleSubmit} className="review-submit-btn">
          <Send className="w-4 h-4" />
        </button>
      </div>

      {reviews.length > 0 ? (
        <div className="space-y-3">
          {reviews.map((review) => (
            <div key={review.id} className="bg-card rounded-xl p-3 border border-border">
              <p className="text-sm text-foreground font-medium mb-1">{review.content}</p>
              <p className="text-xs text-muted-foreground">{review.time}</p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-center text-sm text-muted-foreground py-6">
          아직 리뷰가 없어요. 첫 리뷰를 남겨보세요! ✨
        </p>
      )}
    </div>
  );
};

export default ReviewSection;
