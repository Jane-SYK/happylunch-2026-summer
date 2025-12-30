import { Link } from "react-router-dom";
import Header from "@/components/Header";
import LocationCard from "@/components/LocationCard";

const locations = [
  { id: "haengbok-1", name: "행복마을 1단지", deliveryTime: "오전 11시 30분" },
  { id: "greenhill-2", name: "그린힐 2단지", deliveryTime: "오전 11시" },
  { id: "sunlight-3", name: "햇빛마을 3단지", deliveryTime: "오전 11시 45분" },
];

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header 
        title="LH 행복한 밥상" 
        subtitle="우리 단지 도시락 메뉴를 확인하세요"
      />
      
      <main className="container max-w-lg mx-auto px-4 py-6">
        <section className="mb-8">
          <h2 className="text-sm font-semibold text-muted-foreground mb-4">단지 선택</h2>
          <div className="space-y-3">
            {locations.map((location, index) => (
              <div
                key={location.id}
                className="animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <LocationCard {...location} />
              </div>
            ))}
          </div>
        </section>
        
        <div className="text-center py-4">
          <Link 
            to="/admin" 
            className="text-sm text-muted-foreground hover:text-primary transition-colors underline-offset-4 hover:underline"
          >
            관리자 페이지 →
          </Link>
        </div>
      </main>
      
      <footer className="py-6 text-center text-sm text-muted-foreground">
        © 2025 LH 행복한 밥상
      </footer>
    </div>
  );
};

export default Index;
