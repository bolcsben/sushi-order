"use client";

import { useState } from "react";
import { Clock, Phone, User, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Order,
  OrderStatus,
  ORDER_STATUS_COLORS,
  ORDER_STATUS_FLOW,
  ORDER_STATUS_LABELS,
} from "@/lib/types";
import { cn, formatDateTime, formatPrice } from "@/lib/utils";

interface OrderCardProps {
  order: Order;
  onStatusChange: (orderId: string, status: OrderStatus) => Promise<void>;
}

export function OrderCard({ order, onStatusChange }: OrderCardProps) {
  const [loading, setLoading] = useState(false);

  const currentIndex = ORDER_STATUS_FLOW.indexOf(order.status as OrderStatus);
  const nextStatus =
    currentIndex >= 0 && currentIndex < ORDER_STATUS_FLOW.length - 1
      ? ORDER_STATUS_FLOW[currentIndex + 1]
      : null;
  const isCancelled = order.status === "cancelled";
  const isCompleted = order.status === "completed";

  async function handleAdvance() {
    if (!nextStatus) return;
    setLoading(true);
    try {
      await onStatusChange(order.id, nextStatus);
    } finally {
      setLoading(false);
    }
  }

  async function handleCancel() {
    setLoading(true);
    try {
      await onStatusChange(order.id, "cancelled");
    } finally {
      setLoading(false);
    }
  }

  const shortId = order.id.slice(0, 8).toUpperCase();

  return (
    <Card
      className={cn(
        "transition-all",
        order.status === "pending" && "ring-2 ring-yellow-400"
      )}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-mono text-xs text-slate-400"># {shortId}</p>
            <p className="font-bold text-slate-900 mt-0.5">{order.customer_name}</p>
          </div>
          <Badge className={cn("text-xs border", ORDER_STATUS_COLORS[order.status as OrderStatus])}>
            {ORDER_STATUS_LABELS[order.status as OrderStatus]}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* Customer info */}
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="flex items-center gap-1.5 text-slate-600">
            <Phone className="h-3.5 w-3.5 flex-shrink-0" />
            <span className="truncate">{order.customer_phone}</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-600">
            <Clock className="h-3.5 w-3.5 flex-shrink-0" />
            <span className="truncate">{formatDateTime(order.pickup_time)}</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-400 col-span-2">
            <User className="h-3.5 w-3.5 flex-shrink-0" />
            <span className="text-xs">Placed {formatDateTime(order.created_at)}</span>
          </div>
        </div>

        {/* Items */}
        {order.order_items && order.order_items.length > 0 && (
          <div className="bg-slate-50 rounded-lg p-3 space-y-1">
            {order.order_items.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="text-slate-700">
                  {item.quantity}× {item.name}
                </span>
                <span className="text-slate-500 text-xs">
                  {formatPrice(item.unit_price * item.quantity)}
                </span>
              </div>
            ))}
            <div className="border-t pt-1.5 flex justify-between font-semibold text-sm">
              <span>Total</span>
              <span>{formatPrice(order.total_price)}</span>
            </div>
          </div>
        )}

        {order.notes && (
          <p className="text-xs italic text-slate-500 bg-amber-50 p-2 rounded">
            Note: {order.notes}
          </p>
        )}

        {/* Actions */}
        {!isCancelled && !isCompleted && (
          <div className="flex gap-2 pt-1">
            {nextStatus && (
              <Button
                size="sm"
                className="flex-1 gap-1.5"
                onClick={handleAdvance}
                disabled={loading}
              >
                {ORDER_STATUS_LABELS[nextStatus]}
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            )}
            <Button
              size="sm"
              variant="outline"
              className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
              onClick={handleCancel}
              disabled={loading}
            >
              Cancel
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
