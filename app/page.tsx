import { Suspense } from "react";
import { createServiceClient } from "@/lib/supabase/server";
import { MenuItem } from "@/lib/types";
import { OrderingPage } from "@/components/ordering-page";

export const dynamic = "force-dynamic";

async function getMenu(): Promise<MenuItem[]> {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("menu_items")
    .select("*")
    .eq("available", true)
    .order("category")
    .order("sort_order");

  if (error) {
    console.error("Failed to fetch menu:", error);
    return [];
  }
  return data ?? [];
}

export default async function Home() {
  const menu = await getMenu();

  return (
    <Suspense>
      <OrderingPage initialMenu={menu} />
    </Suspense>
  );
}
