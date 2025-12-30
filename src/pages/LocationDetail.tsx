import { useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import LocationHeader from "@/components/LocationHeader";
import DateNavigator from "@/components/DateNavigator";
import MenuCard from "@/components/MenuCard";
import DeliveryInfo from "@/components/DeliveryInfo";
import ReviewSection from "@/components/ReviewSection";

const locationData: Record<string, { name: string; deliveryTime: string }> = {
  "haengbok-1": { name: "행복마을 1단지", deliveryTime: "오전 11시 30분" },
  "greenhill-2": { name: "그린힐 2단지", deliveryTime: "오전 11시" },
  "sunlight-3": { name: "햇빛마을 3단지", deliveryTime: "오전 11시 45분" },
};

const menuData: Record<string, { restaurant: string; description: string; menuItems: string[]; allergens: string[] }> = {
  "0": { restaurant: "에그김밥", description: "매콤한 떡볶이와 바삭한 튀김", menuItems: ["모듬떡볶이", "모듬튀김"], allergens: ["밀", "계란"] },
  "1": { restaurant: "찌개공방", description: "깊은 맛 참치찌개 정식", menuItems: ["참치찌개", "계란후라이+밥"], allergens: ["계란", "대두"] },
  "2": { restaurant: "한솥도시락", description: "푸짐한 돈까스 도시락", menuItems: ["등심돈까스", "샐러드+밥"], allergens: ["밀", "돼지고기"] },
  "3": { restaurant: "김밥천국", description: "정갈한 비빔밥 세트", menuItems: ["돌솥비빔밥", "된장국"], allergens: ["대두", "계란"] },
  "4": { restaurant: "맘스터치", description: "바삭한 치킨버거 세트", menuItems: ["싸이버거", "감자튀김"], allergens: ["밀", "계란", "닭고기"] },
  "5": { restaurant: "본죽", description: "든든한 전복죽 정식", menuItems: ["전복죽", "계란찜"], allergens: ["계란", "조개류"] },
  "6": { restaurant: "놀부", description: "담백한 부대찌개 정식", menuItems: ["부대찌개", "공기밥"], allergens: ["밀", "돼지고기", "대두"] },
};

const reviewData: Record<string, { id: string; content: string; time: string }[]> = {
  "0": [{ id: "1", content: "국물이 시원하네요", time: "오후 09:45" }],
  "1": [],
  "2": [{ id: "1", content: "돈까스가 바삭해요!", time: "오후 12:30" }],
  "3": [],
  "4": [{ id: "1", content: "버거 맛있어요", time: "오후 01:15" }],
  "5": [],
  "6": [{ id: "1", content: "양이 푸짐해요", time: "오후 12:00" }],
};

const LocationDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [reviews, setReviews] = useState(reviewData);

  const location = locationData[id || ""] || { name: "알 수 없는 단지", deliveryTime: "미정" };

  const dayIndex = currentDate.getDay().toString();
  const menu = menuData[dayIndex] || menuData["0"];
  const currentReviews = reviews[dayIndex] || [];

  const handlePrevDate = () => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev);
      newDate.setDate(newDate.getDate() - 1);
      return newDate;
    });
  };

  const handleNextDate = () => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev);
      newDate.setDate(newDate.getDate() + 1);
      return newDate;
    });
  };

  const handleReviewSubmit = (content: string) => {
    const newReview = {
      id: Date.now().toString(),
      content,
      time: new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" }),
    };
    setReviews((prev) => ({
      ...prev,
      [dayIndex]: [...(prev[dayIndex] || []), newReview],
    }));
  };

  return (
    <div className="min-h-screen bg-background">
      <LocationHeader name={location.name} />
      
      <main className="container max-w-lg mx-auto px-4 pb-8">
        <DateNavigator 
          date={currentDate} 
          onPrev={handlePrevDate} 
          onNext={handleNextDate} 
        />
        
        <div className="space-y-6">
          <MenuCard {...menu} />
          
          <DeliveryInfo deliveryTime={location.deliveryTime} />
          
          <ReviewSection 
            reviews={currentReviews} 
            onSubmit={handleReviewSubmit}
          />
        </div>
      </main>
      
      <footer className="py-6 text-center text-sm text-muted-foreground">
        LH 행복한 밥상 🍱
      </footer>
    </div>
  );
};

export default LocationDetail;
