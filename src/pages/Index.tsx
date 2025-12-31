import { useEffect, useState } from "react";
import Header from "@/components/Header";
import LocationCard from "@/components/LocationCard";
import InfoBanner from "@/components/InfoBanner";
import { supabase } from "@/integrations/supabase/client";

interface Location {
  id: string;
  name: string;
  delivery_time: string | null;
}

const Index = () => {
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLocations = async () => {
      const { data, error } = await supabase
        .from("locations")
        .select("*")
        .order("name");

      if (error) {
        console.error("Error fetching locations:", error);
      } else {
        setLocations(data || []);
      }
      setLoading(false);
    };

    fetchLocations();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header title="LH 행복한 밥상" subtitle="우리 단지 도시락 메뉴를 확인하세요" />

      <main className="container max-w-lg mx-auto px-4 py-6">
        <InfoBanner />
        
        <section className="mb-8">
          <h2 className="text-sm font-semibold text-muted-foreground mb-4">단지 선택</h2>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-20 bg-muted rounded-xl animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {locations.map((location, index) => (
                <div key={location.id} className="animate-fade-in" style={{ animationDelay: `${index * 100}ms` }}>
                  <LocationCard 
                    id={location.id} 
                    name={location.name} 
                    deliveryTime={location.delivery_time || "미정"} 
                  />
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="py-6 text-center text-sm text-muted-foreground">© 2025 LH 행복한 밥상</footer>
    </div>
  );
};

export default Index;
