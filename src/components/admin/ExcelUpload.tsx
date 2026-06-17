import { useState, useRef } from "react";
import * as XLSX from "xlsx";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Upload, CheckCircle, AlertCircle } from "lucide-react";

interface Location {
  id: number;
  name: string;
}

interface ParsedRow {
  menu_date: string;
  main_dish: string;
  side_dish: string | null;
  store_name: string;
  allergy_info: string | null;
  comment: string | null;
}

interface ExcelUploadProps {
  locations: Location[];
  onUploadComplete: () => void;
}

function excelDateToString(value: unknown): string {
  if (typeof value === "number") {
    const date = XLSX.SSF.parse_date_code(value);
    const mm = String(date.m).padStart(2, "0");
    const dd = String(date.d).padStart(2, "0");
    return `${date.y}-${mm}-${dd}`;
  }
  if (typeof value === "string") {
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
    const d = new Date(value);
    if (!isNaN(d.getTime())) {
      return d.toISOString().split("T")[0];
    }
  }
  return String(value ?? "");
}

const ExcelUpload = ({ locations, onUploadComplete }: ExcelUploadProps) => {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedLocationId, setSelectedLocationId] = useState<string>("");
  const [parsedRows, setParsedRows] = useState<ParsedRow[]>([]);
  const [uploading, setUploading] = useState(false);
  const [fileName, setFileName] = useState<string>("");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (evt) => {
      const data = evt.target?.result;
      if (!data) return;

      const workbook = XLSX.read(data, { type: "array" });
      if (!workbook.SheetNames.length) {
        toast({ title: "오류", description: "엑셀 파일에 시트가 없습니다.", variant: "destructive" });
        return;
      }
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const rows: unknown[][] = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "" });

      const dataRows = rows.slice(1).filter((row) => row[0] !== "" && row[0] != null);

      const parsed: ParsedRow[] = dataRows.map((row) => ({
        menu_date: excelDateToString(row[0]),
        main_dish: String(row[1] ?? "").trim(),
        side_dish: String(row[2] ?? "").trim() || null,
        store_name: String(row[3] ?? "").trim(),
        allergy_info: String(row[4] ?? "").trim() || null,
        comment: String(row[5] ?? "").trim() || null,
      }));

      setParsedRows(parsed);
    };
    reader.readAsArrayBuffer(file);
  };

  const handleUpload = async () => {
    if (!selectedLocationId) {
      toast({ title: "오류", description: "단지를 선택해주세요.", variant: "destructive" });
      return;
    }
    if (parsedRows.length === 0) {
      toast({ title: "오류", description: "업로드할 데이터가 없습니다.", variant: "destructive" });
      return;
    }

    setUploading(true);

    try {
      const uniqueStoreNames = [...new Set(parsedRows.map((r) => r.store_name).filter(Boolean))];

      const { error: storeError } = await supabase
        .from("stores")
        .upsert(
          uniqueStoreNames.map((name) => ({ name })),
          { onConflict: "name", ignoreDuplicates: true }
        );
      if (storeError) throw storeError;

      const { data: storesData, error: storesFetchError } = await supabase
        .from("stores")
        .select("id, name")
        .in("name", uniqueStoreNames);
      if (storesFetchError) throw storesFetchError;

      const storeMap: Record<string, string> = {};
      (storesData || []).forEach((s) => { storeMap[s.name] = s.id; });

      const menuInserts = parsedRows
        .filter((r) => r.main_dish && r.store_name && storeMap[r.store_name])
        .map((r) => ({
          location_id: parseInt(selectedLocationId),
          store_id: storeMap[r.store_name],
          menu_date: r.menu_date,
          main_dish: r.main_dish,
          side_dish: r.side_dish,
          price: 12000,
          allergy_info: r.allergy_info,
          comment: r.comment,
        }));

      const { error: menuError } = await supabase.from("menus").insert(menuInserts);
      if (menuError) throw menuError;

      const skipped = parsedRows.length - menuInserts.length;
      if (skipped > 0) {
        toast({
          title: "업로드 완료 (일부 제외)",
          description: `${menuInserts.length}개 등록, ${skipped}개 제외됨 (메뉴명 또는 식당명 없는 행)`,
          variant: "destructive",
        });
      } else {
        toast({ title: "업로드 완료", description: `${menuInserts.length}개 메뉴가 등록되었습니다.` });
      }
      setParsedRows([]);
      setFileName("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      onUploadComplete();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "알 수 없는 오류";
      toast({ title: "업로드 실패", description: message, variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const handleReset = () => {
    setParsedRows([]);
    setFileName("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-lg p-5 space-y-4">
        <p className="text-sm font-semibold text-foreground">1. 단지 선택</p>
        <Select value={selectedLocationId} onValueChange={setSelectedLocationId}>
          <SelectTrigger className="w-full max-w-xs">
            <SelectValue placeholder="단지를 선택하세요" />
          </SelectTrigger>
          <SelectContent>
            {locations.map((loc) => (
              <SelectItem key={loc.id} value={String(loc.id)}>{loc.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <p className="text-sm font-semibold text-foreground">2. 엑셀 파일 선택</p>
        <p className="text-xs text-muted-foreground">
          웹용 식단표 양식: 날짜 | 메뉴 | 서브 | 식당명 | 알레르기 주의 | 비고 (1행 헤더 포함)
        </p>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            className="gap-2"
          >
            <Upload className="w-4 h-4" />
            파일 선택
          </Button>
          {fileName && (
            <span className="text-sm text-muted-foreground flex items-center gap-1">
              <CheckCircle className="w-4 h-4 text-green-500" />
              {fileName}
            </span>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>
      </div>

      {parsedRows.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-foreground">
              미리보기 ({parsedRows.length}행)
            </p>
            <Button variant="ghost" size="sm" onClick={handleReset}>초기화</Button>
          </div>
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-xs">
              <thead className="bg-muted">
                <tr>
                  {["날짜", "메뉴", "서브", "식당명", "알레르기", "비고"].map((h) => (
                    <th key={h} className="px-3 py-2 text-left font-medium text-muted-foreground">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {parsedRows.map((row, i) => (
                  <tr key={i} className="border-t border-border">
                    <td className="px-3 py-2 font-medium">{row.menu_date}</td>
                    <td className="px-3 py-2">{row.main_dish}</td>
                    <td className="px-3 py-2 text-muted-foreground">{row.side_dish ?? "-"}</td>
                    <td className="px-3 py-2">{row.store_name}</td>
                    <td className="px-3 py-2 text-amber-600">{row.allergy_info ?? "-"}</td>
                    <td className="px-3 py-2 text-muted-foreground">{row.comment ?? "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!selectedLocationId && (
            <div className="flex items-center gap-2 text-amber-600 text-sm">
              <AlertCircle className="w-4 h-4" />
              단지를 선택해야 업로드할 수 있습니다.
            </div>
          )}

          <Button
            onClick={handleUpload}
            disabled={uploading || !selectedLocationId}
            className="w-full"
          >
            {uploading ? "업로드 중..." : `${parsedRows.length}개 메뉴 Supabase에 저장`}
          </Button>
        </div>
      )}
    </div>
  );
};

export default ExcelUpload;
