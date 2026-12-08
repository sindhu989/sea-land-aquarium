"use client";

import React, { useMemo, useState } from "react";
import { Download, Plus, Receipt, Trash2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";

interface ExpensesPnlPanelProps {
  onAudit: (action: string) => void;
}

interface ExpenseEntry {
  id: string;
  date: string;
  category: string;
  note: string;
  amount: number;
}

const INITIAL_EXPENSES: ExpenseEntry[] = [
  {
    id: "exp-1",
    date: "07 Dec 2026",
    category: "Inventory Damage / Wastage",
    note: "SLA-LGT-009 cracked diffuser (from Inventory Ledger)",
    amount: 3890,
  },
  {
    id: "exp-2",
    date: "06 Dec 2026",
    category: "Courier & Freight",
    note: "BlueDart Live-Express air cargo batch",
    amount: 18400,
  },
  {
    id: "exp-3",
    date: "04 Dec 2026",
    category: "Packaging & Oxygen",
    note: "Insulated thermo-boxes & breather bags",
    amount: 9600,
  },
  {
    id: "exp-4",
    date: "01 Dec 2026",
    category: "Utilities & Facility",
    note: "Chiller & sump room power tariff",
    amount: 12360,
  },
];

export function ExpensesPnlPanel({ onAudit }: ExpensesPnlPanelProps) {
  const { showToast } = useStore();

  const [expenses, setExpenses] = useState<ExpenseEntry[]>(INITIAL_EXPENSES);
  const [category, setCategory] = useState("Packaging & Oxygen");
  const [amount, setAmount] = useState(1850);
  const [note, setNote] = useState("Medical oxygen cylinder refill");

  const grossExGst = 445140;
  const cogs = 218400;
  const totalOpex = useMemo(
    () => expenses.reduce((sum, item) => sum + item.amount, 0),
    [expenses]
  );
  const netProfit = grossExGst - cogs - totalOpex;

  const handleLogExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!Number.isFinite(amount) || amount <= 0) {
      showToast("Enter a positive expense amount");
      return;
    }
    const newEntry: ExpenseEntry = {
      id: `exp-${Date.now()}`,
      date: "08 Dec 2026",
      category,
      note: note.trim() || `${category} charge`,
      amount: Math.round(amount),
    };
    setExpenses((prev) => [newEntry, ...prev]);
    onAudit(`Logged ₹${newEntry.amount.toLocaleString("en-IN")} expense under ${category}`);
    showToast(`Logged ₹${newEntry.amount.toLocaleString("en-IN")} under ${category}`);
  };

  const handleDeleteExpense = (entry: ExpenseEntry) => {
    setExpenses((prev) => prev.filter((x) => x.id !== entry.id));
    onAudit(`Deleted expense entry "${entry.note}" (₹${entry.amount})`);
    showToast("Expense entry deleted");
  };

  const handleExportExpensesCsv = () => {
    const csvLines = [
      ["Date", "Category", "Description", "Amount (INR)"],
      ...expenses.map((e) => [e.date, e.category, e.note, String(e.amount)]),
    ]
      .map((line) => line.map((c) => `"${c.replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csvLines], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sea-land-expenses-pnl.csv";
    a.click();
    URL.revokeObjectURL(url);
    onAudit("Exported Expenses & P&L CSV");
    showToast("Exported Expenses CSV");
  };

  return (
    <div className="space-y-6">
      {/* P&L Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glossy-card rounded-[13px] border border-[#E2E8F0] p-4 space-y-1">
          <p className="text-[12.5px] font-medium text-[#64748B]">Gross Sales (Ex-GST)</p>
          <p className="text-[22px] font-bold text-[#0F172A] font-mono tabular-nums">
            ₹{grossExGst.toLocaleString("en-IN")}
          </p>
        </div>

        <div className="glossy-card rounded-[13px] border border-[#E2E8F0] p-4 space-y-1">
          <p className="text-[12.5px] font-medium text-[#64748B]">COGS &amp; Purchases</p>
          <p className="text-[22px] font-bold text-[#0F172A] font-mono tabular-nums">
            ₹{cogs.toLocaleString("en-IN")}
          </p>
        </div>

        <div className="glossy-card rounded-[13px] border border-[#E2E8F0] p-4 space-y-1">
          <p className="text-[12.5px] font-medium text-[#64748B]">OpEx &amp; Wastage Loss</p>
          <p className="text-[22px] font-bold text-[#DC2626] font-mono tabular-nums">
            ₹{totalOpex.toLocaleString("en-IN")}
          </p>
        </div>

        <div className="glossy-card rounded-[13px] border border-[#E2E8F0] p-4 space-y-1">
          <p className="text-[12.5px] font-medium text-[#64748B]">Net Profit (Dec)</p>
          <p className="text-[22px] font-bold text-[#059669] font-mono tabular-nums">
            ₹{netProfit.toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      {/* Record Expense or Inventory Loss Form */}
      <div className="glossy-card rounded-[13px] border border-[#E2E8F0] p-5 space-y-4">
        <h3 className="text-[16px] font-bold text-[#0F172A] flex items-center gap-2">
          <Receipt className="w-4 h-4 text-[#2864F0]" />
          <span>Record Expense or Inventory Loss</span>
        </h3>

        <form onSubmit={handleLogExpense} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-4">
            <label className="block text-[12px] font-semibold text-[#334155] mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px]"
            >
              <option value="Packaging & Oxygen">Packaging &amp; Oxygen</option>
              <option value="Courier & Freight">Courier &amp; Freight</option>
              <option value="Inventory Damage / Wastage">Inventory Damage / Wastage</option>
              <option value="Livestock Quarantine Meds">Livestock Quarantine Meds</option>
              <option value="Utilities & Facility">Utilities &amp; Facility</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-[12px] font-semibold text-[#334155] mb-1">
              Amount (₹)
            </label>
            <input
              type="number"
              min={1}
              required
              value={amount}
              onChange={(e) => setAmount(parseInt(e.target.value, 10) || 0)}
              className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 font-mono text-[13px]"
            />
          </div>

          <div className="md:col-span-4">
            <label className="block text-[12px] font-semibold text-[#334155] mb-1">
              Note / Vendor
            </label>
            <input
              type="text"
              required
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full h-[38px] rounded-[9px] border border-[#CBD5E1] bg-white px-3 text-[13px]"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 h-[38px] px-4 rounded-[9px] glossy-btn-primary text-white text-[13px] font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Log Expense</span>
            </button>
          </div>
        </form>
      </div>

      {/* Expense Ledger Table */}
      <div className="glossy-card rounded-[13px] border border-[#E2E8F0] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 bg-white">
          <h3 className="text-[16px] font-bold text-[#0F172A]">
            Operating Expenses &amp; Loss Ledger ({expenses.length})
          </h3>
          <button
            type="button"
            onClick={handleExportExpensesCsv}
            className="inline-flex items-center gap-1.5 h-[34px] px-3 rounded-[9px] glossy-btn-white border border-[#CBD5E1] text-[12px] font-semibold text-[#0F172A] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#2864F0]" />
            Export CSV
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9] text-[13px]">
              {expenses.map((item) => (
                <tr key={item.id} className="bg-white hover:bg-[#F8FAFD] transition-colors">
                  <td className="py-3.5 px-4 font-mono text-[12px] text-[#64748B] whitespace-nowrap">
                    {item.date}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#2864F0] text-[11px] font-semibold">
                      {item.category}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-[#0F172A]">{item.note}</td>
                  <td className="py-3.5 px-4 font-mono font-bold text-[#DC2626] text-right tabular-nums whitespace-nowrap">
                    ₹{item.amount.toLocaleString("en-IN")}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleDeleteExpense(item)}
                      aria-label={`Delete expense ${item.note}`}
                      className="w-8 h-8 rounded-[8px] border border-[#E2E8F0] hover:bg-[#FEE2E2] text-[#E54848] inline-flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
