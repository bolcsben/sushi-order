"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Bell, LogOut, RefreshCw } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { OrderCard } from "@/components/admin/order-card";
import { Order, OrderStatus, ORDER_STATUS_LABELS } from "@/lib/types";

const STATUS_TABS: (OrderStatus | "all")[] = [
  "all",
  "pending",
  "confirmed",
  "in_preparation",
  "ready_for_pickup",
  "completed",
  "cancelled",
];

const TAB_LABELS: Record<OrderStatus | "all", string> = {
  all: "All",
  ...ORDER_STATUS_LABELS,
};

interface AdminDashboardProps {
  initialOrders: Order[];
  userEmail: string;
}

export function AdminDashboard({ initialOrders, userEmail }: AdminDashboardProps) {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [activeTab, setActiveTab] = useState<OrderStatus | "all">("all");
  const [newOrderAlert, setNewOrderAlert] = useState(false);
  const prevOrderIds = useRef<Set<string>>(new Set(initialOrders.map((o) => o.id)));
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Play a short beep when new orders arrive
  function playBeep() {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioContext();
      }
      const ctx = audioCtxRef.current;
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(880, ctx.currentTime);
      gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + 0.5);
    } catch {
      // Audio not available
    }
  }

  // Fetch orders from API (keeps items populated)
  const fetchOrders = useCallback(async () => {
    const res = await fetch("/api/admin/orders");
    if (res.ok) {
      const data: Order[] = await res.json();
      setOrders(data);
      return data;
    }
    return null;
  }, []);

  // Realtime subscription via Supabase anon key
  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel("orders-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders" },
        async (payload: { eventType: string; new: unknown }) => {
          // Re-fetch full list with order_items
          const updated = await fetchOrders();
          if (!updated) return;

          // Detect new orders
          if (payload.eventType === "INSERT") {
            const newId = (payload.new as Order).id;
            if (!prevOrderIds.current.has(newId)) {
              prevOrderIds.current.add(newId);
              setNewOrderAlert(true);
              playBeep();
              // Auto-clear alert after 5s
              setTimeout(() => setNewOrderAlert(false), 5000);
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchOrders]);

  async function handleStatusChange(orderId: string, status: OrderStatus) {
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });

    if (!res.ok) {
      const body = await res.json();
      alert(`Failed to update status: ${body.error}`);
      return;
    }

    const updated: Order = await res.json();
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...updated, order_items: o.order_items } : o
      )
    );
  }

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  const filteredOrders =
    activeTab === "all" ? orders : orders.filter((o) => o.status === activeTab);

  const countByStatus = (status: OrderStatus | "all") =>
    status === "all" ? orders.length : orders.filter((o) => o.status === status).length;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white border-b shadow-sm">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-xl">🍣</span>
            <div>
              <h1 className="font-bold text-slate-900 leading-tight">Sakura Sushi</h1>
              <p className="text-xs text-slate-500">Admin Dashboard</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 hidden sm:block">{userEmail}</span>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => fetchOrders()}
              aria-label="Refresh orders"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-1.5" />
              <span className="hidden sm:inline">Sign out</span>
            </Button>
          </div>
        </div>
      </header>

      {/* New order alert banner */}
      {newOrderAlert && (
        <div className="bg-yellow-400 text-yellow-900 text-sm font-semibold px-4 py-2 flex items-center justify-center gap-2 animate-pulse">
          <Bell className="h-4 w-4" />
          New order received!
        </div>
      )}

      {/* Status filter tabs */}
      <div className="bg-white border-b sticky top-16 z-20">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex overflow-x-auto gap-0 scrollbar-none">
            {STATUS_TABS.map((tab) => {
              const count = countByStatus(tab);
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`
                    flex-shrink-0 px-4 py-3 text-sm font-medium border-b-2 transition-colors
                    ${
                      activeTab === tab
                        ? "border-slate-900 text-slate-900"
                        : "border-transparent text-slate-500 hover:text-slate-700"
                    }
                  `}
                >
                  {TAB_LABELS[tab]}
                  {count > 0 && (
                    <span
                      className={`
                        ml-1.5 text-xs rounded-full px-1.5 py-0.5
                        ${activeTab === tab ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600"}
                      `}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Orders grid */}
      <main className="max-w-6xl mx-auto px-4 py-6">
        {filteredOrders.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <p className="text-lg font-medium">No orders</p>
            <p className="text-sm mt-1">
              {activeTab === "all"
                ? "Orders will appear here in real-time."
                : `No orders with status "${TAB_LABELS[activeTab]}".`}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredOrders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                onStatusChange={handleStatusChange}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
