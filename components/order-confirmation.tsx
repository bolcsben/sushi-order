"use client";

import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface OrderConfirmationProps {
  orderId: string;
  onNewOrder: () => void;
}

export function OrderConfirmation({ orderId, onNewOrder }: OrderConfirmationProps) {
  const shortId = orderId.slice(0, 8).toUpperCase();

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm p-8 text-center shadow-2xl">
        <div className="flex justify-center mb-4">
          <CheckCircle2 className="h-16 w-16 text-green-500" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Order Placed!</h2>
        <p className="text-slate-500 mb-6">
          We received your order and will confirm it shortly.
        </p>

        <div className="bg-slate-50 rounded-xl p-4 mb-6">
          <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">
            Order Reference
          </p>
          <p className="text-2xl font-mono font-bold text-slate-900">{shortId}</p>
          <p className="text-xs text-slate-400 mt-1 break-all">{orderId}</p>
        </div>

        <p className="text-sm text-slate-600 mb-6">
          We&apos;ll call you when your order is ready for pickup. Please have your
          order reference handy.
        </p>

        <Button onClick={onNewOrder} className="w-full" size="lg">
          Place Another Order
        </Button>
      </div>
    </div>
  );
}
