"use client";

import Image from "next/image";
import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MenuItem } from "@/lib/types";
import { formatPrice } from "@/lib/utils";

interface MenuItemCardProps {
  item: MenuItem;
  quantity: number;
  onAdd: () => void;
  onRemove: () => void;
}

export function MenuItemCard({ item, quantity, onAdd, onRemove }: MenuItemCardProps) {
  return (
    <div className="flex gap-3 p-4 bg-white rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
      {item.image_url && (
        <div className="relative w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden">
          <Image
            src={item.image_url}
            alt={item.name}
            fill
            className="object-cover"
            sizes="80px"
          />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="font-semibold text-slate-900 text-sm leading-tight">{item.name}</h3>
            {item.description && (
              <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{item.description}</p>
            )}
          </div>
          <span className="font-bold text-slate-900 text-sm whitespace-nowrap flex-shrink-0">
            {formatPrice(item.price)}
          </span>
        </div>

        <div className="mt-3 flex items-center gap-2">
          {quantity > 0 ? (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7"
                onClick={onRemove}
                aria-label={`Remove ${item.name}`}
              >
                <Minus className="h-3 w-3" />
              </Button>
              <span className="w-5 text-center font-semibold text-sm">{quantity}</span>
              <Button
                variant="default"
                size="icon"
                className="h-7 w-7"
                onClick={onAdd}
                aria-label={`Add ${item.name}`}
              >
                <Plus className="h-3 w-3" />
              </Button>
            </div>
          ) : (
            <Button
              variant="outline"
              size="sm"
              className="h-7 text-xs"
              onClick={onAdd}
            >
              <Plus className="h-3 w-3 mr-1" />
              Add
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
