"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CartItem } from "@/lib/types";
import { formatPrice } from "@/lib/utils";

interface OrderFormProps {
  items: CartItem[];
  onSubmit: (data: {
    customer_name: string;
    customer_phone: string;
    pickup_time: string;
    notes: string;
  }) => Promise<void>;
  onCancel: () => void;
}

export function OrderForm({ items, onSubmit, onCancel }: OrderFormProps) {
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [pickupTime, setPickupTime] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const total = items.reduce((s, i) => s + i.menuItem.price * i.quantity, 0);

  // Minimum pickup time: 15 min from now
  const minPickupTime = new Date(Date.now() + 15 * 60 * 1000)
    .toISOString()
    .slice(0, 16);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await onSubmit({ customer_name: customerName, customer_phone: customerPhone, pickup_time: pickupTime, notes });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b sticky top-0 bg-white rounded-t-2xl sm:rounded-t-2xl">
          <h2 className="font-bold text-lg">Complete Your Order</h2>
          <button
            onClick={onCancel}
            className="p-1 hover:bg-slate-100 rounded-full transition-colors"
            aria-label="Cancel"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Order summary */}
          <div className="bg-slate-50 rounded-lg p-3 space-y-1.5">
            {items.map(({ menuItem, quantity }) => (
              <div key={menuItem.id} className="flex justify-between text-sm">
                <span className="text-slate-700">
                  {quantity}× {menuItem.name}
                </span>
                <span className="font-medium">
                  {formatPrice(menuItem.price * quantity)}
                </span>
              </div>
            ))}
            <div className="border-t pt-1.5 flex justify-between font-semibold">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>

          {/* Customer details */}
          <div className="space-y-1.5">
            <Label htmlFor="name">Your Name</Label>
            <Input
              id="name"
              placeholder="Jane Smith"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="phone">Phone Number</Label>
            <Input
              id="phone"
              type="tel"
              placeholder="+1 555 000 0000"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pickup">Pickup Time</Label>
            <Input
              id="pickup"
              type="datetime-local"
              min={minPickupTime}
              value={pickupTime}
              onChange={(e) => setPickupTime(e.target.value)}
              required
            />
            <p className="text-xs text-slate-500">Minimum 15 minutes from now</p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="notes">Special Instructions (optional)</Label>
            <Textarea
              id="notes"
              placeholder="Allergies, preferences…"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
            />
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{error}</p>
          )}

          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading ? "Placing order…" : `Place Order · ${formatPrice(total)}`}
          </Button>
        </form>
      </div>
    </div>
  );
}
