import { useState, useEffect } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { format } from "date-fns";
import LocationHeader from "@/components/LocationHeader";
import DateNavigator from "@/components/DateNavigator";
import MenuCard from "@/components/MenuCard";
import DeliveryInfo from "@/components/DeliveryInfo";
import ReviewSection from "@/components/ReviewSection";
import { supabase } from "@/integrations/supabase/client";

interface Location {
  id: number;
  name: string;
  delivery_time: string | null;
}

interface MenuWithStore {
  id: string;
  main_dish: string;
  side_dish: string | null;
  price: number;
  menu_date: string;
  allergy_info: string | null;
  comment: string | null;
  stores: {
    name: string;
  };
}

interface Review {
  id: string;
  content: string;
  created_at: string;
}

// 운영 기간 상수
const START_DATE = new Date("2026-07-27");
const END_DATE = new Date("2026-08-11");

const LocationDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  // URL에서 날짜 파라미터 가져오기
  const getInitialDate = () => {
    const dateParam = searchParams.get("date");
    if (dateParam) {
      const parsedDate = new Date(dateParam);
      if (!isNaN(parsedDate.getTime()) && parsedDate >= START_DATE && parsedDate <= END_DATE) {
        return parsedDate;
      }
    }
    
    // URL 파라미터가 없으면 오늘 날짜 기준으로 설정
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (today < START_DATE) {
      return START_DATE;
    } else if (today > END_DATE) {
      return END_DATE;
    }
    return today;
  };
  
  const [currentDate, setCurrentDate] = useState(getInitialDate);
  const [location, setLocation] = useState<Location | null>(null);
  const [menu, setMenu] = useState<MenuWithStore | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [menuLoading, setMenuLoading] = useState(true);
  const [reviewsLoading, setReviewsLoading] = useState(false);

  // Fetch location data
  useEffect(() => {
    const fetchLocation = async () => {
      if (!id) return;
      
      const { data, error } = await supabase
        .from("locations")
        .select("*")
        .eq("id", Number(id))
        .maybeSingle();

      if (error) {
        console.error("Error fetching location:", error);
      } else {
        setLocation(data);
      }
    };

    fetchLocation();
  }, [id]);

  // 초기 접근 시 URL에 날짜 파라미터 추가
  useEffect(() => {
    const dateParam = searchParams.get("date");
    if (!dateParam && id) {
      const dateStr = format(currentDate, "yyyy-MM-dd");
      navigate(`/location/${id}?date=${dateStr}`, { replace: true });
    }
  }, [id, searchParams, currentDate, navigate]);

  // Fetch menu for current date
  useEffect(() => {
    const fetchMenu = async () => {
      if (!id) return;
      setMenuLoading(true);
      setReviewsLoading(true);

      const dateStr = format(currentDate, "yyyy-MM-dd");

      const { data, error } = await supabase
        .from("menus")
        .select(`
          id,
          main_dish,
          side_dish,
          price,
          menu_date,
          allergy_info,
          comment,
          stores (name)
        `)
        .eq("location_id", Number(id))
        .eq("menu_date", dateStr)
        .maybeSingle();

      if (error) {
        console.error("Error fetching menu:", error);
        setMenu(null);
        setReviewsLoading(false);
      } else {
        setMenu(data as MenuWithStore | null);
        if (!data) {
          setReviewsLoading(false);
        }
      }
      setMenuLoading(false);
    };

    fetchMenu();
  }, [id, currentDate]);

  // Fetch reviews for current menu
  useEffect(() => {
    const fetchReviews = async () => {
      if (!menu?.id) {
        setReviews([]);
        return;
      }

      const { data, error } = await supabase
        .from("reviews")
        .select("*")
        .eq("menu_id", menu.id)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching reviews:", error);
      } else {
        setReviews(data || []);
      }
      setReviewsLoading(false);
    };

    fetchReviews();
  }, [menu?.id]);

  const canGoPrev = currentDate > START_DATE;
  const canGoNext = currentDate < END_DATE;

  const updateDateInUrl = (date: Date) => {
    const dateStr = format(date, "yyyy-MM-dd");
    navigate(`/location/${id}?date=${dateStr}`, { replace: true });
  };

  const handlePrevDate = () => {
    if (!canGoPrev) return;
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() - 1);
    setCurrentDate(newDate);
    updateDateInUrl(newDate);
  };

  const handleNextDate = () => {
    if (!canGoNext) return;
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + 1);
    setCurrentDate(newDate);
    updateDateInUrl(newDate);
  };

  const handleReviewSubmit = async (content: string) => {
    if (!menu?.id) return;

    const { data, error } = await supabase
      .from("reviews")
      .insert({
        menu_id: menu.id,
        content,
      })
      .select()
      .single();

    if (error) {
      console.error("Error submitting review:", error);
    } else {
      setReviews((prev) => [data, ...prev]);
    }
  };

  const formattedReviews = reviews.map((r) => ({
    id: r.id,
    content: r.content,
    time: new Date(r.created_at).toLocaleString("ko-KR", {
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }),
  }));

  return (
    <div className="min-h-screen bg-background">
      <LocationHeader name={(!reviewsLoading && !menuLoading) ? (location?.name || "알 수 없음") : "로딩 중..."} />

      <main className="container max-w-lg mx-auto px-4 pb-8">
        <DateNavigator
          date={currentDate}
          onPrev={handlePrevDate}
          onNext={handleNextDate}
          canGoPrev={canGoPrev}
          canGoNext={canGoNext}
        />

        <div className="space-y-6">
          {menuLoading || reviewsLoading ? (
            <>
              <div className="h-48 bg-muted rounded-xl animate-pulse" />
              <div className="h-16 bg-muted rounded-xl animate-pulse" />
              <div className="h-32 bg-muted rounded-xl animate-pulse" />
            </>
          ) : menu ? (
            <>
              <MenuCard
                restaurant={menu.stores?.name || "알 수 없음"}
                mainDish={menu.main_dish}
                sideDish={menu.side_dish}
                allergyInfo={menu.allergy_info}
                comment={menu.comment}
              />
              <DeliveryInfo deliveryTime={location?.delivery_time || "미정"} />
              <ReviewSection
                reviews={formattedReviews}
                onSubmit={handleReviewSubmit}
              />
            </>
          ) : (
            <div className="bg-card rounded-xl p-8 text-center border border-border">
              <p className="text-sm text-muted-foreground">
                이 날짜에는 메뉴가 없습니다.
              </p>
            </div>
          )}
        </div>
      </main>

      <footer className="py-6 text-center text-xs text-muted-foreground">
        LH 행복한 밥상 🍱
      </footer>
    </div>
  );
};

export default LocationDetail;
