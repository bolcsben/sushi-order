"use client";

import { useState, useMemo } from "react";
import { ShoppingCart } from "lucide-react";
import { MenuItem, CartItem } from "@/lib/types";
import { MenuItemCard } from "@/components/menu-item-card";
import { CartDrawer } from "@/components/cart-drawer";
import { OrderForm } from "@/components/order-form";
import { OrderConfirmation } from "@/components/order-confirmation";
import { Button } from "@/components/ui/button";

interface OrderingPageProps {
  initialMenu: MenuItem[];
}

type PageState = "menu" | "form" | "confirmed";

export function OrderingPage({ initialMenu }: OrderingPageProps) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [pageState, setPageState] = useState<PageState>("menu");
  const [orderId, setOrderId] = useState<string | null>(null);

  const categories = useMemo(() => {
    const cats = [...new Set(initialMenu.map((i) => i.category))];
    return cats;
  }, [initialMenu]);

  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);

  function addToCart(item: MenuItem) {
    setCart((prev) => {
      const existing = prev.find((i) => i.menuItem.id === item.id);
      if (existing) {
        return prev.map((i) =>
          i.menuItem.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { menuItem: item, quantity: 1 }];
    });
  }

  function removeFromCart(itemId: string) {
    setCart((prev) => {
      const existing = prev.find((i) => i.menuItem.id === itemId);
      if (!existing) return prev;
      if (existing.quantity === 1) {
        return prev.filter((i) => i.menuItem.id !== itemId);
      }
      return prev.map((i) =>
        i.menuItem.id === itemId ? { ...i, quantity: i.quantity - 1 } : i
      );
    });
  }

  function getQuantity(itemId: string): number {
    return cart.find((i) => i.menuItem.id === itemId)?.quantity ?? 0;
  }

  async function handleOrderSubmit(data: {
    customer_name: string;
    customer_phone: string;
    pickup_time: string;
    notes: string;
  }) {
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, items: cart }),
    });

    if (!response.ok) {
      const body = await response.json();
      throw new Error(body.error ?? "Failed to place order");
    }

    const { id } = await response.json();
    setOrderId(id);
    setPageState("confirmed");
    setCartOpen(false);
  }

  function resetOrder() {
    setCart([]);
    setOrderId(null);
    setPageState("menu");
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white border-b shadow-sm">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center justify-between">
          <div>
            <h1 className="font-bold text-lg text-slate-900">🍣 Sakura Sushi</h1>
            <p className="text-xs text-slate-500">Click & Collect</p>
          </div>
          <Button
            variant="outline"
            className="relative gap-2"
            onClick={() => setCartOpen(true)}
            aria-label={`Open cart, ${cartCount} items`}
          >
            <ShoppingCart className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-slate-900 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-semibold">
                {cartCount}
              </span>
            )}
          </Button>
        </div>
      </header>

      {/* Hero */}
      <div className="bg-slate-900 text-white py-10 px-4 text-center">
        <h2 className="text-2xl sm:text-3xl font-bold mb-2">
          Fresh Sushi, Ready for Pickup
        </h2>
        <p className="text-slate-300 text-sm">
          Order online · Pick up in store · No waiting
        </p>
      </div>

      {/* Menu */}
      <main className="max-w-3xl mx-auto px-4 py-8 space-y-10">
        {initialMenu.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <p className="text-lg font-medium">Menu not available</p>
            <p className="text-sm mt-1">Please check back soon.</p>
          </div>
        ) : (
          categories.map((category) => (
            <section key={category}>
              <h2 className="text-xl font-bold text-slate-900 mb-4 pb-2 border-b">
                {category}
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {initialMenu
                  .filter((item) => item.category === category)
                  .map((item) => (
                    <MenuItemCard
                      key={item.id}
                      item={item}
                      quantity={getQuantity(item.id)}
                      onAdd={() => addToCart(item)}
                      onRemove={() => removeFromCart(item.id)}
                    />
                  ))}
              </div>
            </section>
          ))
        )}
      </main>

      {/* Sticky checkout bar on mobile */}
      {cartCount > 0 && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t shadow-xl sm:hidden z-20">
          <Button
            className="w-full"
            size="lg"
            onClick={() => setCartOpen(true)}
          >
            <ShoppingCart className="h-4 w-4 mr-2" />
            View Order ({cartCount} item{cartCount !== 1 ? "s" : ""})
          </Button>
        </div>
      )}

      {/* Cart drawer */}
      <CartDrawer
        items={cart}
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onAdd={(id) => {
          const item = initialMenu.find((m) => m.id === id);
          if (item) addToCart(item);
        }}
        onRemove={removeFromCart}
        onCheckout={() => {
          setCartOpen(false);
          setPageState("form");
        }}
      />

      {/* Order form modal */}
      {pageState === "form" && (
        <OrderForm
          items={cart}
          onSubmit={handleOrderSubmit}
          onCancel={() => setPageState("menu")}
        />
      )}

      {/* Confirmation */}
      {pageState === "confirmed" && orderId && (
        <OrderConfirmation orderId={orderId} onNewOrder={resetOrder} />
      )}
    </div>
  );
}
