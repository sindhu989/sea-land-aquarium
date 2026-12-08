"use client";

import React, { useMemo, useState } from "react";
import { Check, Download, FileEdit, Globe2, Search, Sparkles, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";

interface ContentCmsManagerProps {
  onAudit: (action: string) => void;
}

interface CmsPageRow {
  id: string;
  title: string;
  slug: string;
  seoTitle: string;
  teluguStatus: "Synced" | "Needs Review";
  updatedAt: string;
}

const INITIAL_CMS_ROWS: CmsPageRow[] = [
  {
    id: "cms-1",
    title: "Nitrogen Cycle Beginner Guide",
    slug: "/learn",
    seoTitle: "Freshwater Tank Nitrogen Cycle Guide — Sea Land Aquarium",
    teluguStatus: "Synced",
    updatedAt: "07 Dec 2026",
  },
  {
    id: "cms-2",
    title: "48-Hour Live-Arrival Guarantee",
    slug: "/help",
    seoTitle: "48-Hour Live-Arrival DOA Protection Policy — Sea Land",
    teluguStatus: "Synced",
    updatedAt: "06 Dec 2026",
  },
  {
    id: "cms-3",
    title: "Tank Size & Heater Calculator",
    slug: "/calculators",
    seoTitle: "Aquarium Volume & Wattage Calculator — Sea Land Aquarium",
    teluguStatus: "Needs Review",
    updatedAt: "05 Dec 2026",
  },
  {
    id: "cms-4",
    title: "Custom Tank Kit Configurator",
    slug: "/tank-builder",
    seoTitle: "1-Click Complete Planted & Reef Tank Kits — Sea Land",
    teluguStatus: "Synced",
    updatedAt: "08 Dec 2026",
  },
  {
    id: "cms-5",
    title: "Fish Disease Symptom Identifier",
    slug: "/disease-identifier",
    seoTitle: "Ich, Fin Rot & Velvets Symptom Matcher — Sea Land Care",
    teluguStatus: "Needs Review",
    updatedAt: "08 Dec 2026",
  },
];

export function ContentCmsManager({ onAudit }: ContentCmsManagerProps) {
  const { showToast } = useStore();

  const [enHeadline, setEnHeadline] = useState(
    "Healthy Freshwater & Marine Fish, Delivered With Care"
  );
  const [teHeadline, setTeHeadline] = useState(
    "ఆరోగ్యకరమైన అక్వేరియం చేపలు, సురక్షితమైన ఆక్సిజన్ డెలివరీ"
  );
  const [enSubtext, setEnSubtext] = useState(
    "Free oxygen-packed delivery across India above ₹1,499 with 48-hour Live-Arrival protection."
  );
  const [teSubtext, setTeSubtext] = useState(
    "₹1,499 పైబడిన ఆర్డర్లపై ఉచిత ఆక్సిజన్ ప్యాకింగ్ మరియు 48 గంటల లైవ్-అరైవల్ హామీ."
  );

  const [rows, setRows] = useState<CmsPageRow[]>(INITIAL_CMS_ROWS);
  const [cmsSearch, setCmsSearch] = useState("");
  const [editingRow, setEditingRow] = useState<CmsPageRow | null>(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftSeo, setDraftSeo] = useState("");
  const [draftStatus, setDraftStatus] = useState<"Synced" | "Needs Review">("Synced");

  const filteredRows = useMemo(() => {
    const q = cmsSearch.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.slug.toLowerCase().includes(q) ||
        r.seoTitle.toLowerCase().includes(q)
    );
  }, [rows, cmsSearch]);

  const syncedCount = rows.filter((r) => r.teluguStatus === "Synced").length;

  const handlePublishBanner = () => {
    onAudit(`Published bilingual Home Banner (EN: "${enHeadline.slice(0, 36)}...")`);
    showToast("Published bilingual home banner (EN + తెలుగు)");
  };

  const handleExportCsv = () => {
    const csvLines = [
      ["Title", "Slug", "SEO Title", "Telugu Status", "Updated"],
      ...rows.map((r) => [r.title, r.slug, r.seoTitle, r.teluguStatus, r.updatedAt]),
    ]
      .map((line) => line.map((c) => `"${c.replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csvLines], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sea-land-cms-seo.csv";
    a.click();
    URL.revokeObjectURL(url);
    onAudit("Exported Content & SEO CSV");
    showToast("Exported Content & SEO CSV");
  };

  const openEditRow = (row: CmsPageRow) => {
    setEditingRow(row);
    setDraftTitle(row.title);
    setDraftSeo(row.seoTitle);
    setDraftStatus(row.teluguStatus);
  };

  const handleSaveRow = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRow || !draftTitle.trim()) return;
    setRows((prev) =>
      prev.map((r) =>
        r.id === editingRow.id
          ? {
              ...r,
              title: draftTitle.trim(),
              seoTitle: draftSeo.trim() || draftTitle.trim(),
              teluguStatus: draftStatus,
              updatedAt: "08 Dec 2026",
            }
          : r
      )
    );
    onAudit(`Updated CMS page ${editingRow.slug} (${draftStatus})`);
    showToast(`Saved SEO & bilingual status for ${editingRow.slug}`);
    setEditingRow(null);
  };

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="relative overflow-hidden glossy-card rounded-[13px] border border-[#E2E8F0] p-[18px] flex items-center justify-between gap-3">
          <div>
            <p className="text-[12.5px] font-medium text-[#64748B]">Managed Guides &amp; Pages</p>
            <p className="text-[26px] font-bold text-[#0F172A] tabular-nums mt-1.5">{rows.length}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-[#EFF6FF] text-[#2864F0] flex items-center justify-center shrink-0">
            <FileEdit className="w-5 h-5" />
          </div>
          <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#2864F0]" />
        </div>

        <div className="relative overflow-hidden glossy-card rounded-[13px] border border-[#E2E8F0] p-[18px] flex items-center justify-between gap-3">
          <div>
            <p className="text-[12.5px] font-medium text-[#64748B]">Telugu Translations Synced</p>
            <p className="text-[26px] font-bold text-[#059669] tabular-nums mt-1.5">
              {syncedCount} / {rows.length}
            </p>
          </div>
          <div className="w-10 h-10 rounded-full bg-[#ECFDF5] text-[#059669] flex items-center justify-center shrink-0">
            <Globe2 className="w-5 h-5" />
          </div>
          <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#059669]" />
        </div>

        <div className="relative overflow-hidden glossy-card rounded-[13px] border border-[#E2E8F0] p-[18px] flex items-center justify-between gap-3">
          <div>
            <p className="text-[12.5px] font-medium text-[#64748B]">Active Storefront Banner</p>
            <p className="text-[15px] font-bold text-[#0F172A] mt-2">EN + తెలుగు Live</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-[#EFF6FF] text-[#2864F0] flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#0284C7]" />
        </div>
      </div>

      {/* Side-by-Side English & Telugu Home Banner Editor */}
      <div className="glossy-card rounded-[13px] border border-[#E2E8F0] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[17px] font-bold text-[#0F172A]">
              Home Banner &amp; Bilingual Editor (EN / తెలుగు)
            </h2>
            <p className="text-[12.5px] text-[#64748B] mt-0.5">
              Edit storefront hero copy and keep English and Telugu strings synchronized side by side.
            </p>
          </div>
          <button
            type="button"
            onClick={handlePublishBanner}
            className="inline-flex items-center gap-1.5 h-[36px] px-4 rounded-[9px] glossy-btn-primary text-white text-[13px] font-semibold cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>Publish Banner</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3 p-4 rounded-[11px] bg-[#F8FAFD] border border-[#E2E8F0]">
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#2864F0] text-[11px] font-bold">
              English (Primary)
            </span>
            <label className="block">
              <span className="block text-[12px] font-semibold text-[#334155] mb-1">
                English Headline
              </span>
              <input
                type="text"
                value={enHeadline}
                onChange={(e) => setEnHeadline(e.target.value)}
                className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#0F172A]"
              />
            </label>
            <label className="block">
              <span className="block text-[12px] font-semibold text-[#334155] mb-1">
                Announcement Subtext
              </span>
              <input
                type="text"
                value={enSubtext}
                onChange={(e) => setEnSubtext(e.target.value)}
                className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#0F172A]"
              />
            </label>
          </div>

          <div className="space-y-3 p-4 rounded-[11px] bg-[#F8FAFD] border border-[#E2E8F0]">
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#059669] text-[11px] font-bold">
              తెలుగు (Telugu Mirror)
            </span>
            <label className="block">
              <span className="block text-[12px] font-semibold text-[#334155] mb-1">
                Telugu Headline (తెలుగు)
              </span>
              <input
                type="text"
                value={teHeadline}
                onChange={(e) => setTeHeadline(e.target.value)}
                className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#0F172A]"
              />
            </label>
            <label className="block">
              <span className="block text-[12px] font-semibold text-[#334155] mb-1">
                Telugu Subtext
              </span>
              <input
                type="text"
                value={teSubtext}
                onChange={(e) => setTeSubtext(e.target.value)}
                className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px] text-[#0F172A]"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Guides, Pages & SEO Titles Table */}
      <div className="glossy-card rounded-[13px] border border-[#E2E8F0] overflow-hidden">
        <div className="p-5 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 bg-white">
          <div>
            <h2 className="text-[16px] font-bold text-[#0F172A]">Guides, Pages &amp; SEO Titles</h2>
            <p className="text-[12px] text-[#64748B] mt-0.5">
              Audit bilingual parity and edit SEO metadata across storefront routes.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={cmsSearch}
                onChange={(e) => setCmsSearch(e.target.value)}
                placeholder="Search pages or slugs..."
                className="h-[34px] pl-8 pr-3 rounded-[9px] border border-[#CBD5E1] bg-[#F8FAFC] text-[12.5px] text-[#0F172A]"
              />
            </div>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 h-[34px] px-3 rounded-[9px] glossy-btn-white border border-[#CBD5E1] text-[12px] font-semibold text-[#0F172A] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#2864F0]" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                <th className="py-3 px-4">Page / Guide</th>
                <th className="py-3 px-4">URL Slug</th>
                <th className="py-3 px-4">SEO Meta Title</th>
                <th className="py-3 px-4">Telugu Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9] text-[13px]">
              {filteredRows.map((row) => (
                <tr key={row.id} className="bg-white hover:bg-[#F8FAFD] transition-colors">
                  <td className="py-3.5 px-4 font-semibold text-[#0F172A]">{row.title}</td>
                  <td className="py-3.5 px-4 font-mono text-[12px] text-[#2864F0]">{row.slug}</td>
                  <td className="py-3.5 px-4 text-[12.5px] text-[#475569] max-w-xs truncate">
                    {row.seoTitle}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                        row.teluguStatus === "Synced"
                          ? "bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]"
                          : "bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]"
                      }`}
                    >
                      {row.teluguStatus}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => openEditRow(row)}
                      className="h-[30px] px-3 rounded-[8px] glossy-btn-white border border-[#CBD5E1] text-[12px] font-semibold text-[#0F172A] hover:text-[#2864F0] cursor-pointer"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit CMS Page Modal */}
      {editingRow && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-[16px] border border-[#E2E8F0] shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC]">
              <h3 className="text-[15px] font-bold text-[#0F172A]">Edit {editingRow.slug}</h3>
              <button
                type="button"
                onClick={() => setEditingRow(null)}
                aria-label="Close CMS edit modal"
                className="w-8 h-8 rounded-full border border-[#E2E8F0] bg-white flex items-center justify-center text-[#475569] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveRow} className="p-5 space-y-4">
              <label className="block">
                <span className="block text-[12px] font-semibold text-[#334155] mb-1">Page Title</span>
                <input
                  type="text"
                  required
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] px-3 text-[13px]"
                />
              </label>
              <label className="block">
                <span className="block text-[12px] font-semibold text-[#334155] mb-1">
                  SEO Meta Title
                </span>
                <input
                  type="text"
                  required
                  value={draftSeo}
                  onChange={(e) => setDraftSeo(e.target.value)}
                  className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] px-3 text-[13px]"
                />
              </label>
              <label className="block">
                <span className="block text-[12px] font-semibold text-[#334155] mb-1">
                  Telugu Sync Status
                </span>
                <select
                  value={draftStatus}
                  onChange={(e) => setDraftStatus(e.target.value as "Synced" | "Needs Review")}
                  className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] px-3 text-[13px] bg-white"
                >
                  <option value="Synced">Synced</option>
                  <option value="Needs Review">Needs Review</option>
                </select>
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingRow(null)}
                  className="h-[36px] px-4 rounded-[9px] glossy-btn-white border border-[#CBD5E1] text-[13px] font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-[36px] px-4 rounded-[9px] glossy-btn-primary text-white text-[13px] font-semibold cursor-pointer"
                >
                  Save Metadata
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
