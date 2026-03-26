import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { CartItem } from "@/lib/types";

type OrderPayload = {
  customer_name: string;
  customer_phone: string;
  pickup_time: string;
  notes?: string;
  items: CartItem[];
};

export async function POST(request: NextRequest) {
  const body: OrderPayload = await request.json();
  const { customer_name, customer_phone, pickup_time, notes, items } = body;

  if (!customer_name || !customer_phone || !pickup_time || !items?.length) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const total_price = items.reduce(
    (sum, i) => sum + i.menuItem.price * i.quantity,
    0
  );

  const supabase = createServiceClient();

  // Insert order
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({ customer_name, customer_phone, pickup_time, notes, total_price })
    .select()
    .single();

  if (orderError) {
    return NextResponse.json({ error: orderError.message }, { status: 500 });
  }

  // Insert order items
  const orderItems = items.map((i) => ({
    order_id: order.id,
    menu_item_id: i.menuItem.id,
    name: i.menuItem.name,
    quantity: i.quantity,
    unit_price: i.menuItem.price,
  }));

  const { error: itemsError } = await supabase
    .from("order_items")
    .insert(orderItems);

  if (itemsError) {
    // Roll back order
    await supabase.from("orders").delete().eq("id", order.id);
    return NextResponse.json({ error: itemsError.message }, { status: 500 });
  }

  return NextResponse.json({ id: order.id }, { status: 201 });
}
