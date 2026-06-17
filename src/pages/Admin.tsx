import { useState, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useToast } from "@/hooks/use-toast";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  Lock, LogOut, Trash2, Edit, X, Check,
  MapPin, Store, Utensils, MessageCircle, Menu as MenuIcon, Filter, Plus, FileSpreadsheet
} from "lucide-react";
import ExcelUpload from "@/components/admin/ExcelUpload";
import { cn } from "@/lib/utils";

interface Location {
  id: number;
  name: string;
  delivery_time: string | null;
}

interface Store {
  id: string;
  name: string;
}

interface MenuData {
  id: string;
  menu_date: string;
  main_dish: string;
  side_dish: string | null;
  price: number;
  location_id: number;
  store_id: string;
  allergy_info: string | null;
  comment: string | null;
  locations?: { name: string };
  stores?: { name: string };
}

interface Review {
  id: string;
  content: string;
  author: string | null;
  created_at: string;
  menu_id: string;
  menus?: {
    menu_date: string;
    main_dish: string;
    location_id?: number;
    store_id?: string;
    locations?: { name: string };
    stores?: { name: string };
  };
}

type TabType = "menus" | "locations" | "stores" | "reviews" | "excel";

const navItems = [
  { id: "menus" as TabType, label: "메뉴 관리", icon: Utensils },
  { id: "locations" as TabType, label: "단지 관리", icon: MapPin },
  { id: "stores" as TabType, label: "업체 관리", icon: Store },
  { id: "reviews" as TabType, label: "리뷰 관리", icon: MessageCircle },
  { id: "excel" as TabType, label: "엑셀 업로드", icon: FileSpreadsheet },
];

const Admin = () => {
  const { toast } = useToast();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>("menus");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isMobile = useIsMobile();

  const [locations, setLocations] = useState<Location[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [menus, setMenus] = useState<MenuData[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<Record<string, string>>({});

  // Create mode
  const [isCreating, setIsCreating] = useState(false);
  const [newData, setNewData] = useState<Record<string, string>>({});

  // Filters
  const [menuLocationFilter, setMenuLocationFilter] = useState<string>("all");
  const [menuStoreFilter, setMenuStoreFilter] = useState<string>("all");
  const [reviewLocationFilter, setReviewLocationFilter] = useState<string>("all");
  const [reviewStoreFilter, setReviewStoreFilter] = useState<string>("all");

  const handleLogin = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("verify-admin", {
        body: { password },
      });

      if (error) throw error;

      if (data.success) {
        setIsAuthenticated(true);
        sessionStorage.setItem("admin_authenticated", "true");
        toast({ title: "로그인 성공", description: "관리자 페이지에 접속했습니다." });
      } else {
        toast({ title: "로그인 실패", description: "비밀번호가 올바르지 않습니다.", variant: "destructive" });
      }
    } catch (error) {
      console.error("Login error:", error);
      toast({ title: "오류", description: "로그인 중 오류가 발생했습니다.", variant: "destructive" });
    }
    setLoading(false);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem("admin_authenticated");
    setPassword("");
  };

  const fetchData = async () => {
    const [locationsRes, storesRes, menusRes, reviewsRes] = await Promise.all([
      supabase.from("locations").select("*").order("name"),
      supabase.from("stores").select("*").order("name"),
      supabase.from("menus").select("*, locations(name), stores(name)").order("menu_date", { ascending: false }),
      supabase.from("reviews").select("*, menus(menu_date, main_dish, location_id, store_id, locations(name), stores(name))").order("created_at", { ascending: false }),
    ]);

    if (locationsRes.data) setLocations(locationsRes.data);
    if (storesRes.data) setStores(storesRes.data);
    if (menusRes.data) setMenus(menusRes.data);
    if (reviewsRes.data) setReviews(reviewsRes.data as Review[]);
  };

  useEffect(() => {
    const stored = sessionStorage.getItem("admin_authenticated");
    if (stored === "true") {
      setIsAuthenticated(true);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchData();
    }
  }, [isAuthenticated]);

  const startEdit = (id: string, data: Record<string, string>) => {
    setEditingId(id);
    setEditData(data);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditData({});
  };

  const startCreate = () => {
    setIsCreating(true);
    setNewData({});
    setEditingId(null);
  };

  const cancelCreate = () => {
    setIsCreating(false);
    setNewData({});
  };

  const handleCreateMenu = async () => {
    if (!newData.menu_date || !newData.main_dish || !newData.price || !newData.location_id || !newData.store_id) {
      toast({ title: "오류", description: "필수 항목을 모두 입력해주세요.", variant: "destructive" });
      return;
    }
    const { error } = await supabase.from("menus").insert({
      menu_date: newData.menu_date,
      main_dish: newData.main_dish,
      side_dish: newData.side_dish || null,
      price: parseInt(newData.price),
      location_id: parseInt(newData.location_id),
      store_id: newData.store_id,
      allergy_info: newData.allergy_info || null,
      comment: newData.comment || null,
    });
    if (error) {
      toast({ title: "오류", description: error.message, variant: "destructive" });
    } else {
      cancelCreate();
      fetchData();
      toast({ title: "메뉴 추가 완료" });
    }
  };

  const handleCreateLocation = async () => {
    if (!newData.name) {
      toast({ title: "오류", description: "단지명을 입력해주세요.", variant: "destructive" });
      return;
    }
    const { error } = await supabase.from("locations").insert({
      name: newData.name,
      delivery_time: newData.delivery_time || null,
    } as any);
    if (error) {
      toast({ title: "오류", description: error.message, variant: "destructive" });
    } else {
      cancelCreate();
      fetchData();
      toast({ title: "단지 추가 완료" });
    }
  };

  const handleCreateStore = async () => {
    if (!newData.name) {
      toast({ title: "오류", description: "업체명을 입력해주세요.", variant: "destructive" });
      return;
    }
    const { error } = await supabase.from("stores").insert({
      name: newData.name,
    });
    if (error) {
      toast({ title: "오류", description: error.message, variant: "destructive" });
    } else {
      cancelCreate();
      fetchData();
      toast({ title: "업체 추가 완료" });
    }
  };

  // Filtered data
  const filteredMenus = useMemo(() => {
    return menus.filter((menu) => {
      const matchLocation = menuLocationFilter === "all" || menu.location_id === parseInt(menuLocationFilter);
      const matchStore = menuStoreFilter === "all" || menu.store_id === menuStoreFilter;
      return matchLocation && matchStore;
    });
  }, [menus, menuLocationFilter, menuStoreFilter]);

  const filteredReviews = useMemo(() => {
    return reviews.filter((review) => {
      const matchLocation = reviewLocationFilter === "all" || review.menus?.location_id === parseInt(reviewLocationFilter);
      const matchStore = reviewStoreFilter === "all" || review.menus?.store_id === reviewStoreFilter;
      return matchLocation && matchStore;
    });
  }, [reviews, reviewLocationFilter, reviewStoreFilter]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-card border border-border rounded-xl p-8 space-y-6 shadow-lg">
          <div className="text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Lock className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-xl font-bold text-foreground">관리자 로그인</h1>
            <p className="text-sm text-muted-foreground mt-1">비밀번호를 입력하세요</p>
          </div>
          <Input
            type="password"
            placeholder="비밀번호"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleLogin()}
          />
          <Button onClick={handleLogin} disabled={loading} className="w-full">
            {loading ? "확인 중..." : "로그인"}
          </Button>
        </div>
      </div>
    );
  }

  const SidebarContent = ({ onNavigate }: { onNavigate?: () => void }) => (
    <>
      <nav className="flex-1 p-2 space-y-1">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => {
              setActiveTab(item.id);
              onNavigate?.();
            }}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-left",
              activeTab === item.id 
                ? "bg-primary text-primary-foreground" 
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <item.icon className="w-5 h-5 flex-shrink-0" />
            <span className="text-sm font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-2 border-t border-border">
        <button
          onClick={handleLogout}
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-left",
            "text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
          )}
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm font-medium">로그아웃</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop Sidebar */}
      {!isMobile && (
        <aside className={cn(
          "bg-card border-r border-border flex flex-col transition-all duration-300",
          sidebarCollapsed ? "w-16" : "w-64"
        )}>
          <div className="p-4 border-b border-border flex items-center justify-between">
            {!sidebarCollapsed && <h1 className="font-bold text-foreground">🔧 관리자</h1>}
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="h-8 w-8"
            >
              <MenuIcon className="w-4 h-4" />
            </Button>
          </div>

          <nav className="flex-1 p-2 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-left",
                  activeTab === item.id 
                    ? "bg-primary text-primary-foreground" 
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <item.icon className="w-5 h-5 flex-shrink-0" />
                {!sidebarCollapsed && <span className="text-sm font-medium">{item.label}</span>}
              </button>
            ))}
          </nav>

          <div className="p-2 border-t border-border">
            <button
              onClick={handleLogout}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-left",
                "text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
              )}
            >
              <LogOut className="w-5 h-5 flex-shrink-0" />
              {!sidebarCollapsed && <span className="text-sm font-medium">로그아웃</span>}
            </button>
          </div>
        </aside>
      )}

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {/* Mobile Header */}
        {isMobile && (
          <header className="sticky top-0 z-10 bg-card border-b border-border p-3 flex items-center justify-between">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="h-9 w-9">
                  <MenuIcon className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 p-0 flex flex-col">
                <div className="p-4 border-b border-border">
                  <h1 className="font-bold text-foreground">🔧 관리자</h1>
                </div>
                <SidebarContent onNavigate={() => setMobileMenuOpen(false)} />
              </SheetContent>
            </Sheet>
            <h1 className="font-bold text-foreground text-sm">
              {navItems.find(n => n.id === activeTab)?.label}
            </h1>
            <div className="w-9" /> {/* Spacer for centering */}
          </header>
        )}

        <div className={cn("p-4", !isMobile && "p-6")}>
          {!isMobile && (
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-foreground">
                {navItems.find(n => n.id === activeTab)?.label}
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                {activeTab === "menus" && `총 ${filteredMenus.length}개의 메뉴`}
                {activeTab === "locations" && `총 ${locations.length}개의 단지`}
                {activeTab === "stores" && `총 ${stores.length}개의 업체`}
                {activeTab === "reviews" && `총 ${filteredReviews.length}개의 리뷰`}
              </p>
            </div>
          )}

          {isMobile && (
            <p className="text-xs text-muted-foreground mb-4">
              {activeTab === "menus" && `총 ${filteredMenus.length}개의 메뉴`}
              {activeTab === "locations" && `총 ${locations.length}개의 단지`}
              {activeTab === "stores" && `총 ${stores.length}개의 업체`}
              {activeTab === "reviews" && `총 ${filteredReviews.length}개의 리뷰`}
            </p>
          )}

          {/* Menus Tab */}
          {activeTab === "menus" && (
            <div className="space-y-4">
              {/* Filters */}
              <div className={cn(
                "flex items-center gap-2 p-3 bg-muted/50 rounded-lg",
                isMobile ? "flex-col items-stretch" : "flex-row flex-wrap"
              )}>
                {!isMobile && <Filter className="w-4 h-4 text-muted-foreground flex-shrink-0" />}
                <div className={cn("flex gap-2", isMobile ? "flex-col" : "flex-row")}>
                  <Select value={menuLocationFilter} onValueChange={setMenuLocationFilter}>
                    <SelectTrigger className={cn(isMobile ? "w-full" : "w-[160px]")}>
                      <SelectValue placeholder="단지 선택" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">모든 단지</SelectItem>
                      {locations.map((loc) => (
                        <SelectItem key={loc.id} value={String(loc.id)}>{loc.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={menuStoreFilter} onValueChange={setMenuStoreFilter}>
                    <SelectTrigger className={cn(isMobile ? "w-full" : "w-[160px]")}>
                      <SelectValue placeholder="업체 선택" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">모든 업체</SelectItem>
                      {stores.map((store) => (
                        <SelectItem key={store.id} value={store.id}>{store.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {(menuLocationFilter !== "all" || menuStoreFilter !== "all") && (
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className={cn(isMobile && "w-full")}
                    onClick={() => { setMenuLocationFilter("all"); setMenuStoreFilter("all"); }}
                  >
                    필터 초기화
                  </Button>
                )}
                <Button 
                  size="sm"
                  onClick={startCreate}
                  className={cn(isMobile && "w-full")}
                >
                  <Plus className="w-4 h-4 mr-1" /> 메뉴 추가
                </Button>
              </div>

              {/* Create Form */}
              {isCreating && (
                <div className="bg-card border-2 border-primary/50 rounded-lg p-4 space-y-3">
                  <p className="text-sm font-semibold text-primary">새 메뉴 추가</p>
                  <div className={cn("grid gap-3", isMobile ? "grid-cols-1" : "grid-cols-2")}>
                    <Select value={newData.location_id || ""} onValueChange={(v) => setNewData({ ...newData, location_id: v })}>
                      <SelectTrigger>
                        <SelectValue placeholder="단지 선택 *" />
                      </SelectTrigger>
                      <SelectContent>
                        {locations.map((loc) => (
                          <SelectItem key={loc.id} value={String(loc.id)}>{loc.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Select value={newData.store_id || ""} onValueChange={(v) => setNewData({ ...newData, store_id: v })}>
                      <SelectTrigger>
                        <SelectValue placeholder="업체 선택 *" />
                      </SelectTrigger>
                      <SelectContent>
                        {stores.map((store) => (
                          <SelectItem key={store.id} value={store.id}>{store.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className={cn("grid gap-3", isMobile ? "grid-cols-1" : "grid-cols-2")}>
                    <Input
                      placeholder="날짜 (YYYY-MM-DD) *"
                      value={newData.menu_date || ""}
                      onChange={(e) => setNewData({ ...newData, menu_date: e.target.value })}
                    />
                    <Input
                      placeholder="가격 *"
                      type="number"
                      value={newData.price || ""}
                      onChange={(e) => setNewData({ ...newData, price: e.target.value })}
                    />
                  </div>
                  <Input
                    placeholder="메인 메뉴 *"
                    value={newData.main_dish || ""}
                    onChange={(e) => setNewData({ ...newData, main_dish: e.target.value })}
                  />
                  <Input
                    placeholder="사이드 메뉴 (선택)"
                    value={newData.side_dish || ""}
                    onChange={(e) => setNewData({ ...newData, side_dish: e.target.value })}
                  />
                  <Input
                    placeholder="알레르기 정보 (선택, 예: 돼지고기, 대두)"
                    value={newData.allergy_info || ""}
                    onChange={(e) => setNewData({ ...newData, allergy_info: e.target.value })}
                  />
                  <Input
                    placeholder="한줄 코멘트 (선택)"
                    value={newData.comment || ""}
                    onChange={(e) => setNewData({ ...newData, comment: e.target.value })}
                  />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={handleCreateMenu}>
                      <Check className="w-4 h-4 mr-1" /> 저장
                    </Button>
                    <Button size="sm" variant="ghost" onClick={cancelCreate}>
                      <X className="w-4 h-4 mr-1" /> 취소
                    </Button>
                  </div>
                </div>
              )}
              {/* Menu List */}
              <div className="grid gap-4">
              {filteredMenus.map((menu) => (
                <div key={menu.id} className="bg-card border border-border rounded-lg p-4">
                  {editingId === menu.id ? (
                    <div className="space-y-3">
                      <div className={cn("grid gap-3", isMobile ? "grid-cols-1" : "grid-cols-3")}>
                        <Input
                          placeholder="날짜 (YYYY-MM-DD)"
                          value={editData.menu_date || ""}
                          onChange={(e) => setEditData({ ...editData, menu_date: e.target.value })}
                        />
                        <Input
                          placeholder="가격"
                          type="number"
                          value={editData.price || ""}
                          onChange={(e) => setEditData({ ...editData, price: e.target.value })}
                        />
                        {!isMobile && <div />}
                      </div>
                      <div className={cn("grid gap-3", isMobile ? "grid-cols-1" : "grid-cols-2")}>
                        <Input
                          placeholder="메인 메뉴"
                          value={editData.main_dish || ""}
                          onChange={(e) => setEditData({ ...editData, main_dish: e.target.value })}
                        />
                        <Input
                          placeholder="사이드 메뉴"
                          value={editData.side_dish || ""}
                          onChange={(e) => setEditData({ ...editData, side_dish: e.target.value })}
                        />
                      </div>
                      <Input
                        placeholder="알레르기 정보 (예: 돼지고기, 대두)"
                        value={editData.allergy_info || ""}
                        onChange={(e) => setEditData({ ...editData, allergy_info: e.target.value })}
                      />
                      <Input
                        placeholder="한줄 코멘트"
                        value={editData.comment || ""}
                        onChange={(e) => setEditData({ ...editData, comment: e.target.value })}
                      />
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={async () => {
                            await supabase
                              .from("menus")
                              .update({
                                menu_date: editData.menu_date,
                                main_dish: editData.main_dish,
                                side_dish: editData.side_dish || null,
                                price: parseInt(editData.price),
                                allergy_info: editData.allergy_info || null,
                                comment: editData.comment || null,
                              })
                              .eq("id", menu.id);
                            cancelEdit();
                            fetchData();
                            toast({ title: "수정 완료" });
                          }}
                        >
                          <Check className="w-4 h-4 mr-1" /> 저장
                        </Button>
                        <Button size="sm" variant="ghost" onClick={cancelEdit}>
                          <X className="w-4 h-4 mr-1" /> 취소
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-primary">{menu.menu_date}</span>
                          <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">
                            {menu.locations?.name}
                          </span>
                          <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">
                            {menu.stores?.name}
                          </span>
                        </div>
                        <p className="font-semibold text-foreground">{menu.main_dish}</p>
                        {menu.side_dish && <p className="text-sm text-muted-foreground">{menu.side_dish}</p>}
                        <p className="text-sm font-bold text-primary">₩{menu.price.toLocaleString()}</p>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() =>
                            startEdit(menu.id, {
                              menu_date: menu.menu_date,
                              main_dish: menu.main_dish,
                              side_dish: menu.side_dish || "",
                              price: menu.price.toString(),
                              allergy_info: menu.allergy_info || "",
                              comment: menu.comment || "",
                            })
                          }
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="text-destructive hover:text-destructive"
                          onClick={async () => {
                            await supabase.from("menus").delete().eq("id", menu.id);
                            fetchData();
                            toast({ title: "삭제 완료" });
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
              </div>
            </div>
          )}

          {/* Locations Tab */}
          {activeTab === "locations" && (
            <div className="space-y-4">
              {/* Add Button */}
              <div className="flex justify-end">
                <Button size="sm" onClick={startCreate}>
                  <Plus className="w-4 h-4 mr-1" /> 단지 추가
                </Button>
              </div>

              {/* Create Form */}
              {isCreating && (
                <div className="bg-card border-2 border-primary/50 rounded-lg p-4 space-y-3">
                  <p className="text-sm font-semibold text-primary">새 단지 추가</p>
                  <Input
                    placeholder="단지명 *"
                    value={newData.name || ""}
                    onChange={(e) => setNewData({ ...newData, name: e.target.value })}
                  />
                  <Input
                    placeholder="배송 시간 (선택)"
                    value={newData.delivery_time || ""}
                    onChange={(e) => setNewData({ ...newData, delivery_time: e.target.value })}
                  />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={handleCreateLocation}>
                      <Check className="w-4 h-4 mr-1" /> 저장
                    </Button>
                    <Button size="sm" variant="ghost" onClick={cancelCreate}>
                      <X className="w-4 h-4 mr-1" /> 취소
                    </Button>
                  </div>
                </div>
              )}

              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {locations.map((location) => (
                  <div key={location.id} className="bg-card border border-border rounded-lg p-4">
                    {editingId === String(location.id) ? (
                      <div className="space-y-3">
                        <Input
                          placeholder="단지명"
                          value={editData.name || ""}
                          onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                        />
                        <Input
                          placeholder="배송 시간"
                          value={editData.delivery_time || ""}
                          onChange={(e) => setEditData({ ...editData, delivery_time: e.target.value })}
                        />
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={async () => {
                              await supabase
                                .from("locations")
                                .update({
                                  name: editData.name,
                                  delivery_time: editData.delivery_time || null,
                                })
                                .eq("id", location.id);
                              cancelEdit();
                              fetchData();
                              toast({ title: "수정 완료" });
                            }}
                          >
                            <Check className="w-4 h-4 mr-1" /> 저장
                          </Button>
                          <Button size="sm" variant="ghost" onClick={cancelEdit}>
                            <X className="w-4 h-4 mr-1" /> 취소
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-semibold text-foreground">{location.name}</p>
                          <p className="text-sm text-muted-foreground">{location.delivery_time || "배송 시간 미정"}</p>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() =>
                              startEdit(String(location.id), {
                                name: location.name,
                                delivery_time: location.delivery_time || "",
                              })
                            }
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="text-destructive hover:text-destructive"
                            onClick={async () => {
                              await supabase.from("locations").delete().eq("id", location.id);
                              fetchData();
                              toast({ title: "삭제 완료" });
                            }}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Stores Tab */}
          {activeTab === "stores" && (
            <div className="space-y-4">
              {/* Add Button */}
              <div className="flex justify-end">
                <Button size="sm" onClick={startCreate}>
                  <Plus className="w-4 h-4 mr-1" /> 업체 추가
                </Button>
              </div>

              {/* Create Form */}
              {isCreating && (
                <div className="bg-card border-2 border-primary/50 rounded-lg p-4 space-y-3">
                  <p className="text-sm font-semibold text-primary">새 업체 추가</p>
                  <Input
                    placeholder="업체명 *"
                    value={newData.name || ""}
                    onChange={(e) => setNewData({ ...newData, name: e.target.value })}
                  />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={handleCreateStore}>
                      <Check className="w-4 h-4 mr-1" /> 저장
                    </Button>
                    <Button size="sm" variant="ghost" onClick={cancelCreate}>
                      <X className="w-4 h-4 mr-1" /> 취소
                    </Button>
                  </div>
                </div>
              )}

              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {stores.map((store) => (
                  <div key={store.id} className="bg-card border border-border rounded-lg p-4">
                    {editingId === store.id ? (
                      <div className="space-y-3">
                        <Input
                          placeholder="업체명"
                          value={editData.name || ""}
                          onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                        />
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={async () => {
                              await supabase.from("stores").update({ name: editData.name }).eq("id", store.id);
                              cancelEdit();
                              fetchData();
                              toast({ title: "수정 완료" });
                            }}
                          >
                            <Check className="w-4 h-4 mr-1" /> 저장
                          </Button>
                          <Button size="sm" variant="ghost" onClick={cancelEdit}>
                            <X className="w-4 h-4 mr-1" /> 취소
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <p className="font-semibold text-foreground">{store.name}</p>
                        <div className="flex gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => startEdit(store.id, { name: store.name })}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="text-destructive hover:text-destructive"
                            onClick={async () => {
                              await supabase.from("stores").delete().eq("id", store.id);
                              fetchData();
                              toast({ title: "삭제 완료" });
                            }}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reviews Tab */}
          {activeTab === "reviews" && (
            <div className="space-y-4">
              {/* Filters */}
              <div className={cn(
                "flex items-center gap-2 p-3 bg-muted/50 rounded-lg",
                isMobile ? "flex-col items-stretch" : "flex-row flex-wrap"
              )}>
                {!isMobile && <Filter className="w-4 h-4 text-muted-foreground flex-shrink-0" />}
                <div className={cn("flex gap-2", isMobile ? "flex-col" : "flex-row")}>
                  <Select value={reviewLocationFilter} onValueChange={setReviewLocationFilter}>
                    <SelectTrigger className={cn(isMobile ? "w-full" : "w-[160px]")}>
                      <SelectValue placeholder="단지 선택" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">모든 단지</SelectItem>
                      {locations.map((loc) => (
                        <SelectItem key={loc.id} value={String(loc.id)}>{loc.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={reviewStoreFilter} onValueChange={setReviewStoreFilter}>
                    <SelectTrigger className={cn(isMobile ? "w-full" : "w-[160px]")}>
                      <SelectValue placeholder="업체 선택" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">모든 업체</SelectItem>
                      {stores.map((store) => (
                        <SelectItem key={store.id} value={store.id}>{store.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {(reviewLocationFilter !== "all" || reviewStoreFilter !== "all") && (
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className={cn(isMobile && "w-full")}
                    onClick={() => { setReviewLocationFilter("all"); setReviewStoreFilter("all"); }}
                  >
                    필터 초기화
                  </Button>
                )}
              </div>

              {/* Review List */}
              <div className="grid gap-4">
                {filteredReviews.map((review) => (
                  <div key={review.id} className="bg-card border border-border rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">
                            {review.menus?.menu_date}
                          </span>
                          <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">
                            {review.menus?.locations?.name}
                          </span>
                          <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">
                            {review.menus?.stores?.name}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {new Date(review.created_at).toLocaleString("ko-KR")}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">{review.menus?.main_dish}</p>
                        <p className="font-medium text-foreground mt-2">{review.content}</p>
                        {review.author && (
                          <p className="text-xs text-muted-foreground">작성자: {review.author}</p>
                        )}
                      </div>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="text-destructive hover:text-destructive flex-shrink-0"
                        onClick={async () => {
                          await supabase.from("reviews").delete().eq("id", review.id);
                          fetchData();
                          toast({ title: "삭제 완료" });
                        }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
                {filteredReviews.length === 0 && (
                  <div className="text-center py-12 text-muted-foreground">
                    리뷰가 없습니다.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Excel Upload Tab */}
          {activeTab === "excel" && (
            <ExcelUpload locations={locations} onUploadComplete={fetchData} />
          )}
        </div>
      </main>
    </div>
  );
};

export default Admin;
