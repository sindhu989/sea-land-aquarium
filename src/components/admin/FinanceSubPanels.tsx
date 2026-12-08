"use client";

import React from "react";
import { Banknote, CheckCircle2, CreditCard, Wallet } from "lucide-react";

interface PayoutsExtraPanelsProps {
  codDeposited: boolean;
  onMarkDeposited: () => void;
}

export function PayoutsExtraPanels({
  codDeposited,
  onMarkDeposited,
}: PayoutsExtraPanelsProps) {

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <article className="glossy-card rounded-[13px] border border-[#E2E8F0] p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Banknote className="w-4 h-4 text-[#2864F0]" />
            <h3 className="text-[15.5px] font-semibold text-[#0F172A]">
              COD Cash Collection &amp; Remittance
            </h3>
          </div>
          {!codDeposited ? (
            <button
              type="button"
              onClick={onMarkDeposited}
              className="h-[30px] px-3 rounded-full glossy-btn-primary text-white text-[12px] font-semibold cursor-pointer"
            >
              Mark Deposited
            </button>
          ) : (
            <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#059669]">
              <CheckCircle2 className="w-3.5 h-3.5" /> Reconciled
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-[10px] bg-[#F8FAFC] border border-[#E2E8F0]">
          <div>
            <p className="font-mono text-[12.5px] font-bold text-[#0F172A]">
              #SLA-2026-4812 • Dry Goods COD
            </p>
            <p className="text-[12px] text-[#64748B]">Collected by Driver Karthik • Kochi</p>
          </div>
          <span
            className={`px-2.5 py-1 rounded-full text-[11.5px] font-semibold whitespace-nowrap ${
              codDeposited
                ? "bg-[#D1FAE5] text-[#065F46]"
                : "bg-[#FEF3C7] text-[#B45309]"
            }`}
          >
            {codDeposited ? "₹2,450 Deposited • Matched" : "₹2,450 Pending Deposit"}
          </span>
        </div>
      </article>

      <article className="glossy-card rounded-[13px] border border-[#E2E8F0] p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-[#2864F0]" />
            <h3 className="text-[15.5px] font-semibold text-[#0F172A]">
              Payments &amp; Failed Attempts
            </h3>
          </div>
          <span className="text-[11.5px] font-medium text-[#64748B]">Card Token IDs Only</span>
        </div>

        <div className="space-y-2 font-mono text-[12px]">
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-[9px] bg-[#F8FAFC] border border-[#E2E8F0]">
            <span className="text-[#0F172A]">pay_P8x91m • token_Kz21 • UPI</span>
            <span className="font-semibold text-[#E54848]">Failed (Bank Timeout)</span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-[9px] bg-[#F8FAFC] border border-[#E2E8F0]">
            <span className="text-[#0F172A]">pay_P8x94q • token_Rm88 • Card</span>
            <span className="font-semibold text-[#059669]">Captured ₹4,499</span>
          </div>
        </div>
      </article>
    </div>
  );
}

const STORE_WALLET_ENTRIES = [
  { customer: "Karthik Rao", meta: "DOA-104 Credit • Priya M.", amount: 960 },
  { customer: "Sneha Patel", meta: "Wallet Top-up • Razorpay", amount: 1500 },
  { customer: "Deepak Joshi", meta: "Equipment Return Credit", amount: 4290 },
];

export function StoreCreditWalletPanel() {
  return (
    <div className="glossy-card rounded-[13px] border border-[#E2E8F0] p-5 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Wallet className="w-4 h-4 text-[#2864F0]" />
          <h3 className="text-[16px] font-semibold text-[#0F172A]">
            Store Credit &amp; Wallet Ledger
          </h3>
        </div>
        <span className="text-[12px] font-medium text-[#64748B]">Manager &amp; Super Admin Only</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {STORE_WALLET_ENTRIES.map((entry) => (
          <div
            key={entry.customer}
            className="flex items-center justify-between gap-3 p-3.5 rounded-[10px] bg-[#F8FAFC] border border-[#E2E8F0]"
          >
            <div>
              <p className="text-[13px] font-semibold text-[#0F172A]">{entry.customer}</p>
              <p className="text-[11.5px] text-[#64748B]">{entry.meta}</p>
            </div>
            <span className="font-mono text-[14.5px] font-bold text-[#059669] tabular-nums">
              ₹{entry.amount.toLocaleString("en-IN")}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
