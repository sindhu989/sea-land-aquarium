"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ShieldCheck,
  PackageCheck,
  HelpCircle,
  ChevronDown,
  MessageCircle,
  Send,
  Plus,
  Bell,
} from "lucide-react";
import { FAQ_ITEMS, PACKING_STEPS, POLICIES_SUMMARY } from "@/data/guides";
import { useStore } from "@/context/StoreContext";

type HelpTab = "chat" | "notifications";

interface ChatMsg {
  id: string;
  sender: "aquarist" | "user";
  text: string;
  time: string;
}

interface SupportTicket {
  id: string;
  title: string;
  status: "Open" | "Resolved";
  updated: string;
}

interface AlertItem {
  id: string;
  title: string;
  body: string;
  time: string;
  unread: boolean;
}

function HelpPageInner({ initialTab }: { initialTab: HelpTab }) {
  const { profile, orders, myAquariums, showToast } = useStore();
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [activeTab, setActiveTab] = useState<HelpTab>(initialTab);

  const firstName = profile.name.split(" ")[0] || "Aquarist";
  const latestTank = myAquariums[0]?.name ?? "Community Tank";
  const latestOrderId = orders[0]?.id ?? "SLA-1041";

  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: "m1",
      sender: "aquarist",
      text: `Hi ${firstName}! How are your fish settling into ${latestTank}?`,
      time: "10:12 AM",
    },
    {
      id: "m2",
      sender: "user",
      text: "They are active and swimming well! Should I feed tonight or wait until tomorrow?",
      time: "10:14 AM",
    },
    {
      id: "m3",
      sender: "aquarist",
      text: "Wait until tomorrow morning and keep tank lights dimmed for the first 12 hours.",
      time: "10:15 AM",
    },
  ]);
  const [chatInput, setChatInput] = useState("");

  const [tickets, setTickets] = useState<SupportTicket[]>([
    { id: "TKT-1042", title: `Acclimation tips for #${latestOrderId}`, status: "Open", updated: "15 mins ago" },
    { id: "TKT-1038", title: "Canister filter impeller spare inquiry", status: "Resolved", updated: "Yesterday" },
  ]);
  const [newTicketTitle, setNewTicketTitle] = useState("");

  const [alerts, setAlerts] = useState<AlertItem[]>([
    {
      id: "a1",
      title: `Order #${latestOrderId} Oxygen Packed & Tracking Live`,
      body: "Insulated box sealed with pure oxygen — check live 4-step milestone updates in My Orders.",
      time: "2h ago",
      unread: true,
    },
    {
      id: "a2",
      title: `Water Change Reminder: ${latestTank}`,
      body: "7 days since your last 25% dechlorinated water change in MyAquariums.",
      time: "5h ago",
      unread: true,
    },
    {
      id: "a3",
      title: "Back in Stock: Fire Red Cherry Shrimp (Batch Quarantined)",
      body: "14-day quarantine cleared batch is now ready for pan-India dispatch.",
      time: "1d ago",
      unread: true,
    },
  ]);

  const [channels, setChannels] = useState({
    inApp: true,
    webPush: true,
    whatsapp: true,
    sms: false,
    email: true,
  });

  const unreadCount = alerts.filter((a) => a.unread).length;

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed) return;
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: "user", text: trimmed, time: "Just now" },
    ]);
    setChatInput("");
    showToast("Message sent to aquarist");
  };

  const handleCreateTicket = (e?: React.FormEvent) => {
    e?.preventDefault();
    const id = `TKT-${1043 + tickets.length}`;
    const title = newTicketTitle.trim() || `Live delivery assistance for #${latestOrderId}`;
    setTickets((prev) => [{ id, title, status: "Open", updated: "Just now" }, ...prev]);
    setNewTicketTitle("");
    showToast(`Created support ticket ${id}`);
  };

  const handleMarkAllRead = () => {
    setAlerts((prev) => prev.map((a) => ({ ...a, unread: false })));
    showToast("All notifications marked as read");
  };

  return (
    <div>
      {/* Stitch Page Header Banner */}
      <section className="bg-[#F0F6F5] border-b border-[#BEC9C6] py-8 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C9E6E0] text-[#123E46] font-label text-xs font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 text-[#17675F]" />
                <span>Aquarist Help Desk &amp; 100% Live Arrival Protection</span>
              </span>
              <h1 className="font-headline font-bold text-2xl sm:text-[34px] text-[#191C1C] leading-tight">
                Support Chat, Notification Centre &amp; Help
              </h1>
              <p className="font-body text-sm sm:text-base text-[#3F4947] max-w-2xl">
                Chat live with our aquarists, manage support tickets, configure alert channels, or review our 4-step packing protocol and 2-hour DOA policies.
              </p>
            </div>

            <button
              type="button"
              onClick={() => showToast("Opening WhatsApp Support (+91 98470 55100)")}
              className="self-start sm:self-center inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#17675F] hover:bg-[#123E46] text-white font-label text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer shrink-0"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Aquarist</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Link
              href="/learn"
              className="px-4 py-2 rounded-full bg-white border border-[#BEC9C6] text-[#191C1C] hover:bg-[#C9E6E0] text-xs font-semibold"
            >
              Beginner Guides
            </Link>
            <Link
              href="/calculators"
              className="px-4 py-2 rounded-full bg-white border border-[#BEC9C6] text-[#191C1C] hover:bg-[#C9E6E0] text-xs font-semibold"
            >
              Tank Calculators
            </Link>
            <Link
              href="/tank-builder"
              className="px-4 py-2 rounded-full bg-white border border-[#BEC9C6] text-[#191C1C] hover:bg-[#C9E6E0] text-xs font-semibold"
            >
              Tank Builder
            </Link>
            <Link
              href="/disease-identifier"
              className="px-4 py-2 rounded-full bg-white border border-[#BEC9C6] text-[#191C1C] hover:bg-[#C9E6E0] text-xs font-semibold"
            >
              Disease Identifier
            </Link>
            <span className="px-4 py-2 rounded-full bg-[#004E47] text-white text-xs font-semibold">
              Support &amp; Alerts
            </span>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-10 space-y-12">
        {/* Stitch Support Chat & Notification Centre Tabs */}
        <section id="support-tabs" className="space-y-6">
          <div role="tablist" aria-label="Support and notifications" className="flex flex-wrap gap-2.5 border-b border-[#BEC9C6] pb-4">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "chat"}
              onClick={() => setActiveTab("chat")}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-label text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === "chat"
                  ? "bg-[#004E47] text-white"
                  : "bg-white text-[#191C1C] border border-[#BEC9C6] hover:bg-[#F0F6F5]"
              }`}
            >
              <MessageCircle className="w-4 h-4" />
              <span>Live Chat &amp; Tickets</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "notifications"}
              onClick={() => setActiveTab("notifications")}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-label text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === "notifications"
                  ? "bg-[#004E47] text-white"
                  : "bg-white text-[#191C1C] border border-[#BEC9C6] hover:bg-[#F0F6F5]"
              }`}
            >
              <Bell className="w-4 h-4" />
              <span>Notification Centre ({unreadCount})</span>
            </button>
          </div>

          {activeTab === "chat" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Live Chat Box */}
              <article className="lg:col-span-7 bg-white border border-[#BEC9C6] rounded-2xl p-6 space-y-4 shadow-xs">
                <div className="flex items-center justify-between border-b border-[#E8F1EF] pb-3">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#B5DED7] text-[#123E46] font-headline font-bold text-sm shrink-0">
                      KD
                    </span>
                    <div>
                      <h2 className="font-headline font-bold text-base text-[#191C1C]">
                        Karthik Das • Senior Aquarist
                      </h2>
                      <span className="font-label text-xs font-semibold text-[#17675F]">
                        Online now • Avg reply 3 min
                      </span>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#C9E6E0] text-[#123E46] font-label text-xs font-bold whitespace-nowrap">
                    Live Chat
                  </span>
                </div>

                <div className="flex flex-col gap-3 max-h-80 overflow-y-auto pr-1">
                  {messages.map((m) => (
                    <div
                      key={m.id}
                      className={`max-w-md p-3.5 rounded-xl space-y-1 ${
                        m.sender === "user"
                          ? "self-end bg-[#123E46] text-white"
                          : "self-start bg-[#F0F6F5] text-[#191C1C]"
                      }`}
                    >
                      <p className="font-body text-sm leading-relaxed">{m.text}</p>
                      <span
                        className={`font-mono text-[11px] block ${
                          m.sender === "user" ? "text-[#B5DED7]" : "text-[#3F4947]"
                        }`}
                      >
                        {m.time}
                      </span>
                    </div>
                  ))}
                </div>

                <form
                  onSubmit={handleSendChat}
                  className="flex items-center gap-2.5 pt-3 border-t border-[#E8F1EF]"
                >
                  <input
                    type="text"
                    required
                    aria-label="Type your aquarium question"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Type your aquarium question..."
                    className="flex-1 rounded-full border border-[#BEC9C6] bg-[#F0F6F5] px-4 py-2 text-sm text-[#191C1C] focus:bg-white focus:border-[#004E47] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#004E47] hover:bg-[#17675F] text-white font-label text-xs font-semibold whitespace-nowrap cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send</span>
                  </button>
                </form>
              </article>

              {/* Support Tickets */}
              <aside className="lg:col-span-5 bg-white border border-[#BEC9C6] rounded-2xl p-6 space-y-4 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-headline font-bold text-lg text-[#191C1C]">Support Tickets</h2>
                  <button
                    type="button"
                    onClick={() => handleCreateTicket()}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#C9E6E0] hover:bg-[#B5DED7] text-[#123E46] font-label text-xs font-bold whitespace-nowrap cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>New Ticket</span>
                  </button>
                </div>

                <form onSubmit={handleCreateTicket} className="flex gap-2">
                  <input
                    type="text"
                    aria-label="New ticket subject"
                    value={newTicketTitle}
                    onChange={(e) => setNewTicketTitle(e.target.value)}
                    placeholder="Optional ticket subject..."
                    className="flex-1 rounded-xl border border-[#BEC9C6] bg-[#F7FBFA] px-3 py-1.5 text-xs text-[#191C1C]"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 rounded-xl bg-[#123E46] text-white text-xs font-semibold cursor-pointer"
                  >
                    Create
                  </button>
                </form>

                <div className="space-y-2.5">
                  {tickets.map((t) => (
                    <div
                      key={t.id}
                      className="p-3.5 rounded-xl border border-[#BEC9C6] bg-[#F0F6F5] space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-[#123E46]">{t.id}</span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-label text-[11px] font-bold whitespace-nowrap ${
                            t.status === "Open"
                              ? "bg-[#FFDBCF] text-[#52220F]"
                              : "bg-[#C9E6E0] text-[#123E46]"
                          }`}
                        >
                          {t.status}
                        </span>
                      </div>
                      <p className="font-label text-xs font-semibold text-[#191C1C]">{t.title}</p>
                      <span className="font-body text-[11px] text-[#3F4947] block">
                        Updated {t.updated}
                      </span>
                    </div>
                  ))}
                </div>
              </aside>
            </div>
          )}

          {activeTab === "notifications" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 bg-white border border-[#BEC9C6] rounded-2xl p-6 space-y-4 shadow-xs">
                <div className="flex items-center justify-between">
                  <h2 className="font-headline font-bold text-lg text-[#191C1C]">Recent Alerts</h2>
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="font-label text-xs font-bold text-[#004E47] hover:underline cursor-pointer"
                  >
                    Mark All Read
                  </button>
                </div>

                <div className="space-y-3">
                  {alerts.map((al) => (
                    <div
                      key={al.id}
                      className={`p-4 rounded-xl border flex items-start justify-between gap-4 ${
                        al.unread
                          ? "border-[#004E47] bg-[#F0F6F5]"
                          : "border-[#BEC9C6] bg-white"
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-label font-bold text-sm text-[#191C1C]">
                            {al.title}
                          </span>
                          {al.unread && (
                            <span className="w-2 h-2 rounded-full bg-[#17675F]" aria-label="Unread" />
                          )}
                        </div>
                        <p className="font-body text-xs sm:text-sm text-[#3F4947]">{al.body}</p>
                      </div>
                      <span className="font-mono text-xs text-[#3F4947] whitespace-nowrap">
                        {al.time}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <aside className="lg:col-span-4 bg-white border border-[#BEC9C6] rounded-2xl p-6 space-y-4 shadow-xs">
                <div>
                  <h2 className="font-headline font-bold text-lg text-[#191C1C]">Delivery Channels</h2>
                  <p className="font-body text-xs text-[#3F4947] mt-1">
                    Choose where you receive order, water-change, and restock alerts.
                  </p>
                </div>
                <div className="space-y-2.5">
                  {(
                    [
                      ["inApp", "In-App Alerts"],
                      ["webPush", "Web Push"],
                      ["whatsapp", "WhatsApp Updates"],
                      ["sms", "SMS Dispatch Alerts"],
                      ["email", "Email Digests"],
                    ] as [keyof typeof channels, string][]
                  ).map(([key, label]) => (
                    <label
                      key={key}
                      className="flex items-center justify-between p-3 rounded-xl bg-[#F0F6F5] cursor-pointer"
                    >
                      <span className="font-label text-xs font-semibold text-[#191C1C]">
                        {label}
                      </span>
                      <input
                        type="checkbox"
                        checked={channels[key]}
                        onChange={(e) => {
                          setChannels((prev) => ({ ...prev, [key]: e.target.checked }));
                          showToast(`${label} preference saved`);
                        }}
                        className="rounded accent-[#004E47]"
                      />
                    </label>
                  ))}
                </div>
              </aside>
            </div>
          )}
        </section>

        {/* How We Pack Live Fish */}
        <section className="space-y-5">
          <div className="flex items-center gap-2">
            <PackageCheck className="w-6 h-6 text-[#004E47]" />
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#123E46]">
              4-Step Live Fish Packing Protocol
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PACKING_STEPS.map((step, idx) => (
              <div key={step.title} className="bg-white rounded-2xl border border-[#BEC9C6] p-5 space-y-2">
                <span className="inline-flex w-8 h-8 rounded-xl bg-[#123E46] text-[#B5DED7] font-extrabold text-sm items-center justify-center">
                  {idx + 1}
                </span>
                <h3 className="font-bold text-sm text-[#123E46]">{step.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{step.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-6 h-6 text-[#004E47]" />
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#123E46]">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-2.5">
            {FAQ_ITEMS.map((item, idx) => {
              const open = openFaqIdx === idx;
              return (
                <div key={item.q} className="bg-white rounded-2xl border border-[#BEC9C6] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(open ? null : idx)}
                    className="w-full text-left px-5 py-4 flex items-center justify-between gap-3 font-bold text-sm sm:text-base text-[#123E46] cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown className={`w-4 h-4 shrink-0 transition ${open ? "rotate-180" : ""}`} />
                  </button>
                  {open && (
                    <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed border-t border-[#E8F1EF] pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Store Policies (Tab A3) */}
        <section id="policies" className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#123E46]">
            Store Policies &amp; Compliance
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            {POLICIES_SUMMARY.map((pol) => (
              <div key={pol.title} className="bg-white rounded-2xl border border-[#BEC9C6] p-5 space-y-1.5">
                <h3 className="font-bold text-base text-[#123E46]">{pol.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{pol.body}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function HelpPageWithQuery() {
  const sp = useSearchParams();
  const tabParam: HelpTab = sp.get("tab") === "notifications" ? "notifications" : "chat";
  return <HelpPageInner key={tabParam} initialTab={tabParam} />;
}

export default function HelpPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-4 py-12 text-sm text-[#3F4947]">Loading Support &amp; Help Desk...</div>}>
      <HelpPageWithQuery />
    </Suspense>
  );
}
