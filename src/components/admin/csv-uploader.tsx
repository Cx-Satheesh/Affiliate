"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { importProducts } from "@/actions/import.actions";
import { Loader2, Upload, FileSpreadsheet, CheckCircle2, AlertTriangle, Play, HelpCircle } from "lucide-react";
import Papa from "papaparse";
import * as XLSX from "xlsx";

export function CSVUploader() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [previewRows, setPreviewRows] = useState<any[]>([]);
  const [allRows, setAllRows] = useState<any[]>([]);
  const [importResult, setImportResult] = useState<{
    imported: number;
    skipped: number;
    errors: string[];
  } | null>(null);

  // Import options config state
  const [skipDuplicates, setSkipDuplicates] = useState(true);
  const [defaultStatus, setDefaultStatus] = useState<"DRAFT" | "PENDING_REVIEW" | "APPROVED" | "PUBLISHED">("DRAFT");
  const [createMissingCategories, setCreateMissingCategories] = useState(true);
  const [createMissingBrands, setCreateMissingBrands] = useState(true);

  // Handle file drop / select
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setImportResult(null);
    setPreviewRows([]);
    setAllRows([]);
    parseFile(selectedFile);
  };

  // Parse the CSV/Excel file on the client
  const parseFile = (file: File) => {
    setParsing(true);
    const fileExtension = file.name.split(".").pop()?.toLowerCase();

    if (fileExtension === "csv") {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          setAllRows(results.data);
          setPreviewRows(results.data.slice(0, 5));
          setParsing(false);
          toast.success(`Successfully parsed ${results.data.length} rows!`);
        },
        error: (error) => {
          console.error("CSV parse error:", error);
          setParsing(false);
          toast.error("Failed to parse CSV file");
        },
      });
    } else if (fileExtension === "xlsx" || fileExtension === "xls") {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: "array" });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet);

          setAllRows(jsonData);
          setPreviewRows(jsonData.slice(0, 5));
          setParsing(false);
          toast.success(`Successfully parsed ${jsonData.length} rows!`);
        } catch (err) {
          console.error("Excel parse error:", err);
          setParsing(false);
          toast.error("Failed to parse Excel file");
        }
      };
      reader.readAsArrayBuffer(file);
    } else {
      setParsing(false);
      toast.error("Unsupported file format. Please upload CSV or Excel (.xlsx/.xls)");
    }
  };

  // Perform bulk import server action call
  const handleImport = async () => {
    if (allRows.length === 0) return;

    setLoading(true);
    try {
      const res = await importProducts(allRows, {
        skipDuplicates,
        defaultStatus,
        createMissingCategories,
        createMissingBrands,
      });

      if (res.success && res.data) {
        setImportResult(res.data);
        toast.success(`Import complete! ${res.data.imported} products imported.`);
        router.refresh();
      } else {
        toast.error(res.error || "An error occurred during import");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to complete import process");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* File Upload Zone */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider mb-4 border-b border-zinc-100 dark:border-zinc-850 pb-2">
              Select Data File
            </h3>

            <div className="border-2 border-dashed border-zinc-200 dark:border-zinc-800 hover:border-indigo-500 rounded-xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-colors relative">
              <input
                type="file"
                accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div className="h-12 w-12 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-650 dark:text-indigo-400 flex items-center justify-center mb-3">
                {parsing ? <Loader2 className="h-6 w-6 animate-spin" /> : <Upload className="h-6 w-6" />}
              </div>
              <p className="text-sm font-bold text-zinc-700 dark:text-zinc-300">
                {file ? file.name : "Click to upload CSV or Excel"}
              </p>
              <p className="text-xs text-zinc-400 mt-1">
                Drag and drop your file here, or click to browse. Max size 10MB.
              </p>
            </div>

            {/* Parsing info */}
            {allRows.length > 0 && (
              <div className="flex items-center gap-2 mt-4 text-xs font-semibold text-zinc-550 dark:text-zinc-400">
                <FileSpreadsheet className="h-4 w-4 text-emerald-500" />
                <span>Found {allRows.length} rows to import. Preview of first 5 rows:</span>
              </div>
            )}
          </div>

          {/* Preview Panel */}
          {previewRows.length > 0 && (
            <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm overflow-hidden">
              <div className="p-6 border-b border-zinc-100 dark:border-zinc-850">
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
                  Data File Preview
                </h3>
              </div>
              <Table>
                <TableHeader className="bg-zinc-50 dark:bg-zinc-900/60">
                  <TableRow>
                    <TableHead className="font-bold pl-5">Product Name</TableHead>
                    <TableHead className="font-bold">Category</TableHead>
                    <TableHead className="font-bold">Brand</TableHead>
                    <TableHead className="font-bold">Price</TableHead>
                    <TableHead className="font-bold">Affiliate Source</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {previewRows.map((row, idx) => (
                    <TableRow key={idx}>
                      <TableCell className="pl-5 text-sm font-bold text-zinc-850 dark:text-zinc-200">
                        {row.name}
                      </TableCell>
                      <TableCell className="text-xs text-zinc-550 dark:text-zinc-400">{row.category}</TableCell>
                      <TableCell className="text-xs text-zinc-550 dark:text-zinc-400">
                        {row.brand || <span className="text-zinc-400 italic">None</span>}
                      </TableCell>
                      <TableCell className="text-xs font-mono text-zinc-700 dark:text-zinc-300">
                        {row.basePrice ? `₹${row.basePrice}` : "-"}
                      </TableCell>
                      <TableCell className="text-xs text-zinc-550 dark:text-zinc-400">
                        {row.affiliateSource || <span className="text-zinc-400 italic">None</span>}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>

        {/* Configuration Panel */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider border-b border-zinc-100 dark:border-zinc-850 pb-2 flex items-center gap-1.5">
              Import Config
            </h3>

            {/* Skip Duplicates */}
            <div className="flex items-start gap-2 pt-2">
              <input
                id="skipDuplicates"
                type="checkbox"
                checked={skipDuplicates}
                onChange={(e) => setSkipDuplicates(e.target.checked)}
                className="h-4.5 w-4.5 rounded border-zinc-200 dark:border-zinc-800 accent-indigo-650 cursor-pointer mt-0.5"
              />
              <div>
                <Label htmlFor="skipDuplicates" className="text-xs font-bold text-zinc-700 dark:text-zinc-300 cursor-pointer">
                  Skip Duplicates
                </Label>
                <p className="text-[10px] text-zinc-400 mt-0.5">Skip rows where the URL slug matches an existing product</p>
              </div>
            </div>

            {/* Create categories */}
            <div className="flex items-start gap-2 pt-1">
              <input
                id="createMissingCategories"
                type="checkbox"
                checked={createMissingCategories}
                onChange={(e) => setCreateMissingCategories(e.target.checked)}
                className="h-4.5 w-4.5 rounded border-zinc-200 dark:border-zinc-800 accent-indigo-650 cursor-pointer mt-0.5"
              />
              <div>
                <Label htmlFor="createMissingCategories" className="text-xs font-bold text-zinc-700 dark:text-zinc-300 cursor-pointer">
                  Auto-create Categories
                </Label>
                <p className="text-[10px] text-zinc-400 mt-0.5">Create missing categories listed in imports automatically</p>
              </div>
            </div>

            {/* Create brands */}
            <div className="flex items-start gap-2 pt-1">
              <input
                id="createMissingBrands"
                type="checkbox"
                checked={createMissingBrands}
                onChange={(e) => setCreateMissingBrands(e.target.checked)}
                className="h-4.5 w-4.5 rounded border-zinc-200 dark:border-zinc-800 accent-indigo-650 cursor-pointer mt-0.5"
              />
              <div>
                <Label htmlFor="createMissingBrands" className="text-xs font-bold text-zinc-700 dark:text-zinc-300 cursor-pointer">
                  Auto-create Brands
                </Label>
                <p className="text-[10px] text-zinc-400 mt-0.5">Create missing brands listed in imports automatically</p>
              </div>
            </div>

            {/* Default Status */}
            <div className="space-y-1.5 pt-2">
              <Label htmlFor="defaultStatus" className="text-xs font-bold text-zinc-650 dark:text-zinc-300">
                Default Import Status
              </Label>
              <select
                id="defaultStatus"
                value={defaultStatus}
                onChange={(e: any) => setDefaultStatus(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
              >
                <option value="DRAFT">Draft</option>
                <option value="PENDING_REVIEW">Pending Review</option>
                <option value="APPROVED">Approved</option>
                <option value="PUBLISHED">Published (Visible)</option>
              </select>
            </div>

            {/* Run Button */}
            <Button
              onClick={handleImport}
              disabled={loading || allRows.length === 0}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg h-10 font-bold flex items-center justify-center gap-1.5 shadow-md mt-4"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Importing products...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-white" /> Start Import ({allRows.length} items)
                </>
              )}
            </Button>
          </div>

          {/* Guidelines */}
          <div className="bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-850 p-6 rounded-2xl space-y-3">
            <h4 className="text-xs font-extrabold text-zinc-850 dark:text-zinc-200 flex items-center gap-1">
              <HelpCircle className="h-4 w-4 text-indigo-500" /> FILE TEMPLATE HELP
            </h4>
            <div className="text-[10px] text-zinc-550 dark:text-zinc-400 space-y-2 leading-relaxed">
              <p>Your import spreadsheet should have the following headers:</p>
              <ul className="list-disc pl-4 space-y-1">
                <li><code className="text-indigo-650 dark:text-indigo-400 font-bold">name</code> (required) - Product name</li>
                <li><code className="text-indigo-650 dark:text-indigo-400 font-bold">category</code> (required) - Category name</li>
                <li><code className="text-indigo-650 dark:text-indigo-400 font-bold">brand</code> - Brand name</li>
                <li><code className="text-indigo-650 dark:text-indigo-400 font-bold">basePrice</code> - Numeric price (₹)</li>
                <li><code className="text-indigo-650 dark:text-indigo-400 font-bold">description</code> - Markdown or HTML string</li>
                <li><code className="text-indigo-650 dark:text-indigo-400 font-bold">imageUrl</code> - Product picture URL</li>
                <li><code className="text-indigo-650 dark:text-indigo-400 font-bold">affiliateSource</code> - Affiliate (e.g. Amazon)</li>
                <li><code className="text-indigo-650 dark:text-indigo-400 font-bold">affiliateUrl</code> - Direct referral link</li>
                <li><code className="text-indigo-650 dark:text-indigo-400 font-bold">affiliatePrice</code> - Price on source network</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Result Report Panel */}
      {importResult && (
        <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm space-y-4 animate-in fade-in duration-300">
          <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider pb-2 border-b border-zinc-100 dark:border-zinc-850 flex items-center gap-1.5">
            <CheckCircle2 className="h-5 w-5 text-emerald-500" /> Import Result Summary
          </h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 text-center border border-emerald-100 dark:border-emerald-900/40">
              <div className="text-xl font-black text-emerald-650 dark:text-emerald-400">{importResult.imported}</div>
              <div className="text-[10px] uppercase font-bold text-emerald-800 dark:text-emerald-500 tracking-wider mt-1">Imported</div>
            </div>
            <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900 text-center border border-zinc-150 dark:border-zinc-800">
              <div className="text-xl font-black text-zinc-600 dark:text-zinc-400">{importResult.skipped}</div>
              <div className="text-[10px] uppercase font-bold text-zinc-500 dark:text-zinc-400 tracking-wider mt-1">Skipped (Duplicate)</div>
            </div>
            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/20 text-center border border-amber-100 dark:border-amber-900/40">
              <div className="text-xl font-black text-amber-650 dark:text-amber-400">{importResult.errors.length}</div>
              <div className="text-[10px] uppercase font-bold text-amber-800 dark:text-amber-500 tracking-wider mt-1">Errors</div>
            </div>
          </div>

          {/* Import errors list */}
          {importResult.errors.length > 0 && (
            <div className="space-y-2 mt-4">
              <div className="text-xs font-bold text-amber-850 dark:text-amber-300 flex items-center gap-1">
                <AlertTriangle className="h-4 w-4 text-amber-500" /> Processing Warnings & Errors:
              </div>
              <div className="max-h-40 overflow-y-auto border border-amber-100 dark:border-amber-900/40 bg-amber-50/50 dark:bg-amber-950/5 p-3 rounded-lg font-mono text-[10px] text-amber-800 dark:text-amber-400 space-y-1">
                {importResult.errors.map((err, idx) => (
                  <div key={idx} className="border-b border-amber-100/50 dark:border-amber-900/20 pb-1 last:border-b-0">{err}</div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
