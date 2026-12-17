"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageCircle, ArrowRight } from "lucide-react";
import { useShopStore } from "@/store/useShopStore";
import { formatMoney } from "@/lib/currency";
import { useEffect, useState } from "react";

export function FloatingCartBar() {
  const pathname = usePathname();
  const items = useShopStore((s) => s.items);
  const currency = useShopStore((s) => s.currency);

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  if (
    !mounted ||
    items.length === 0 ||
    pathname?.startsWith("/bag") ||
    pathname?.startsWith("/checkout") ||
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/product/")
  ) {
    return null;
  }

  const totalQty = items.reduce((acc, i) => acc + i.quantity, 0);
  const subtotalCents = items.reduce(
    (acc, i) => acc + i.unitCents * i.quantity,
    0
  );

  return (
    <div className="fixed bottom-16 md:bottom-5 inset-x-3 z-30 max-w-lg mx-auto pointer-events-none">
      <Link
        href="/bag"
        className="pointer-events-auto w-full h-13 px-3.5 rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white shadow-xl flex items-center justify-between gap-3 active:scale-[0.99] transition"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex items-center -space-x-2 shrink-0">
            {items.slice(0, 3).map((it) => (
              <img
                key={it.variantId}
                src={it.image}
                alt={it.productName}
                className="w-8 h-8 rounded-lg object-cover border-2 border-[#16A34A] bg-white"
              />
            ))}
          </div>

          <div className="text-left leading-tight">
            <div className="text-xs sm:text-sm font-extrabold">
              {totalQty} {totalQty === 1 ? "Item" : "Items"} •{" "}
              {formatMoney(subtotalCents, currency)}
            </div>
            <div className="text-[10px] text-[#DCFCE7] font-semibold">
              Free Delivery • Ready for WhatsApp Order
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 font-extrabold text-xs sm:text-sm shrink-0 bg-black/15 px-3 py-1.5 rounded-xl">
          <MessageCircle className="w-3.5 h-3.5 fill-white text-[#16A34A]" />
          <span>View Bag</span>
          <ArrowRight className="w-4 h-4" />
        </div>
      </Link>
    </div>
  );
}
