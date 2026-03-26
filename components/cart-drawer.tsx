"use client";

import { Minus, Plus, ShoppingCart, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CartItem } from "@/lib/types";
import { formatPrice } from "@/lib/utils";

interface CartDrawerProps {
  items: CartItem[];
  open: boolean;
  onClose: () => void;
  onAdd: (id: string) => void;
  onRemove: (id: string) => void;
  onCheckout: () => void;
}

export function CartDrawer({
  items,
  open,
  onClose,
  onAdd,
  onRemove,
  onCheckout,
}: CartDrawerProps) {
  const total = items.reduce((s, i) => s + i.menuItem.price * i.quantity, 0);
  const count = items.reduce((s, i) => s + i.quantity, 0);

  if (!open) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/40 z-40"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-full max-w-sm bg-white z-50 flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            <span className="font-semibold">Your Order</span>
            <span className="text-xs bg-slate-900 text-white rounded-full px-2 py-0.5">
              {count}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-100 rounded-full transition-colors"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {items.length === 0 ? (
            <p className="text-slate-500 text-sm text-center py-8">
              Your cart is empty
            </p>
          ) : (
            items.map(({ menuItem, quantity }) => (
              <div
                key={menuItem.id}
                className="flex items-center gap-3 py-2 border-b border-slate-100 last:border-0"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{menuItem.name}</p>
                  <p className="text-xs text-slate-500">
                    {formatPrice(menuItem.price)} each
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => onRemove(menuItem.id)}
                    className="p-1 hover:bg-slate-100 rounded-full transition-colors"
                    aria-label={`Remove one ${menuItem.name}`}
                  >
                    {quantity === 1 ? (
                      <Trash2 className="h-3.5 w-3.5 text-red-500" />
                    ) : (
                      <Minus className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <span className="w-5 text-center text-sm font-semibold">
                    {quantity}
                  </span>
                  <button
                    onClick={() => onAdd(menuItem.id)}
                    className="p-1 hover:bg-slate-100 rounded-full transition-colors"
                    aria-label={`Add one ${menuItem.name}`}
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
                <span className="text-sm font-semibold w-14 text-right">
                  {formatPrice(menuItem.price * quantity)}
                </span>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="p-4 border-t space-y-3">
            <div className="flex justify-between font-semibold text-lg">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
            <Button className="w-full" size="lg" onClick={onCheckout}>
              Place Order
            </Button>
          </div>
        )}
      </div>
    </>
  );
}
