import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Lock, LogOut, Trash2, Edit, Plus, X, Check } from "lucide-react";

interface Location {
  id: string;
  name: string;
  delivery_time: string | null;
}

interface Store {
  id: string;
  name: string;
}

interface Menu {
  id: string;
  menu_date: string;
  main_dish: string;
  side_dish: string | null;
  price: number;
  location_id: string;
  store_id: string;
}

const Admin = () => {
  const { toast } = useToast();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const [locations, setLocations] = useState<Location[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [menus, setMenus] = useState<Menu[]>([]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<Record<string, string>>({});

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
    const [locationsRes, storesRes, menusRes] = await Promise.all([
      supabase.from("locations").select("*").order("name"),
      supabase.from("stores").select("*").order("name"),
      supabase.from("menus").select("*").order("menu_date", { ascending: false }),
    ]);

    if (locationsRes.data) setLocations(locationsRes.data);
    if (storesRes.data) setStores(storesRes.data);
    if (menusRes.data) setMenus(menusRes.data);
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

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-card border border-border rounded-xl p-6 space-y-4">
          <div className="text-center">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
              <Lock className="w-6 h-6 text-primary" />
            </div>
            <h1 className="text-lg font-bold text-foreground">관리자 로그인</h1>
            <p className="text-xs text-muted-foreground">비밀번호를 입력하세요</p>
          </div>
          <Input
            type="password"
            placeholder="비밀번호"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleLogin()}
            className="text-sm"
          />
          <Button onClick={handleLogin} disabled={loading} className="w-full text-sm">
            {loading ? "확인 중..." : "로그인"}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b border-border py-3 px-4">
        <div className="container max-w-4xl mx-auto flex items-center justify-between">
          <h1 className="text-sm font-bold text-foreground">🔧 관리자</h1>
          <Button variant="ghost" size="sm" onClick={handleLogout} className="text-xs">
            <LogOut className="w-3 h-3 mr-1" /> 로그아웃
          </Button>
        </div>
      </header>

      <main className="container max-w-4xl mx-auto px-4 py-6">
        <Tabs defaultValue="menus" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="menus" className="text-xs">메뉴</TabsTrigger>
            <TabsTrigger value="locations" className="text-xs">단지</TabsTrigger>
            <TabsTrigger value="stores" className="text-xs">업체</TabsTrigger>
          </TabsList>

          <TabsContent value="menus" className="space-y-3">
            <div className="text-xs text-muted-foreground">총 {menus.length}개의 메뉴</div>
            <div className="space-y-2">
              {menus.map((menu) => (
                <div key={menu.id} className="bg-card border border-border rounded-lg p-3">
                  {editingId === menu.id ? (
                    <div className="space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        <Input
                          placeholder="날짜 (YYYY-MM-DD)"
                          value={editData.menu_date || ""}
                          onChange={(e) => setEditData({ ...editData, menu_date: e.target.value })}
                          className="text-xs"
                        />
                        <Input
                          placeholder="가격"
                          type="number"
                          value={editData.price || ""}
                          onChange={(e) => setEditData({ ...editData, price: e.target.value })}
                          className="text-xs"
                        />
                      </div>
                      <Input
                        placeholder="메인 메뉴"
                        value={editData.main_dish || ""}
                        onChange={(e) => setEditData({ ...editData, main_dish: e.target.value })}
                        className="text-xs"
                      />
                      <Input
                        placeholder="사이드 메뉴"
                        value={editData.side_dish || ""}
                        onChange={(e) => setEditData({ ...editData, side_dish: e.target.value })}
                        className="text-xs"
                      />
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          className="text-xs"
                          onClick={async () => {
                            await supabase
                              .from("menus")
                              .update({
                                menu_date: editData.menu_date,
                                main_dish: editData.main_dish,
                                side_dish: editData.side_dish || null,
                                price: parseInt(editData.price),
                              })
                              .eq("id", menu.id);
                            cancelEdit();
                            fetchData();
                            toast({ title: "수정 완료" });
                          }}
                        >
                          <Check className="w-3 h-3 mr-1" /> 저장
                        </Button>
                        <Button size="sm" variant="ghost" className="text-xs" onClick={cancelEdit}>
                          <X className="w-3 h-3 mr-1" /> 취소
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground">{menu.menu_date}</p>
                        <p className="text-sm font-medium text-foreground">{menu.main_dish}</p>
                        {menu.side_dish && <p className="text-xs text-muted-foreground">{menu.side_dish}</p>}
                        <p className="text-xs text-primary font-semibold">₩{menu.price.toLocaleString()}</p>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7"
                          onClick={() =>
                            startEdit(menu.id, {
                              menu_date: menu.menu_date,
                              main_dish: menu.main_dish,
                              side_dish: menu.side_dish || "",
                              price: menu.price.toString(),
                            })
                          }
                        >
                          <Edit className="w-3 h-3" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7 text-destructive"
                          onClick={async () => {
                            await supabase.from("menus").delete().eq("id", menu.id);
                            fetchData();
                            toast({ title: "삭제 완료" });
                          }}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="locations" className="space-y-3">
            <div className="text-xs text-muted-foreground">총 {locations.length}개의 단지</div>
            <div className="space-y-2">
              {locations.map((location) => (
                <div key={location.id} className="bg-card border border-border rounded-lg p-3">
                  {editingId === location.id ? (
                    <div className="space-y-2">
                      <Input
                        placeholder="단지명"
                        value={editData.name || ""}
                        onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                        className="text-xs"
                      />
                      <Input
                        placeholder="배송 시간"
                        value={editData.delivery_time || ""}
                        onChange={(e) => setEditData({ ...editData, delivery_time: e.target.value })}
                        className="text-xs"
                      />
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          className="text-xs"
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
                          <Check className="w-3 h-3 mr-1" /> 저장
                        </Button>
                        <Button size="sm" variant="ghost" className="text-xs" onClick={cancelEdit}>
                          <X className="w-3 h-3 mr-1" /> 취소
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-foreground">{location.name}</p>
                        <p className="text-xs text-muted-foreground">{location.delivery_time || "배송 시간 미정"}</p>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7"
                          onClick={() =>
                            startEdit(location.id, {
                              name: location.name,
                              delivery_time: location.delivery_time || "",
                            })
                          }
                        >
                          <Edit className="w-3 h-3" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7 text-destructive"
                          onClick={async () => {
                            await supabase.from("locations").delete().eq("id", location.id);
                            fetchData();
                            toast({ title: "삭제 완료" });
                          }}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="stores" className="space-y-3">
            <div className="text-xs text-muted-foreground">총 {stores.length}개의 업체</div>
            <div className="space-y-2">
              {stores.map((store) => (
                <div key={store.id} className="bg-card border border-border rounded-lg p-3">
                  {editingId === store.id ? (
                    <div className="space-y-2">
                      <Input
                        placeholder="업체명"
                        value={editData.name || ""}
                        onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                        className="text-xs"
                      />
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          className="text-xs"
                          onClick={async () => {
                            await supabase.from("stores").update({ name: editData.name }).eq("id", store.id);
                            cancelEdit();
                            fetchData();
                            toast({ title: "수정 완료" });
                          }}
                        >
                          <Check className="w-3 h-3 mr-1" /> 저장
                        </Button>
                        <Button size="sm" variant="ghost" className="text-xs" onClick={cancelEdit}>
                          <X className="w-3 h-3 mr-1" /> 취소
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-foreground">{store.name}</p>
                      <div className="flex gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7"
                          onClick={() => startEdit(store.id, { name: store.name })}
                        >
                          <Edit className="w-3 h-3" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7 text-destructive"
                          onClick={async () => {
                            await supabase.from("stores").delete().eq("id", store.id);
                            fetchData();
                            toast({ title: "삭제 완료" });
                          }}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Admin;
