"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useShopStore } from "@/store/useShopStore";

export function Footer() {
  const pathname = usePathname();
  const setActiveStore = useShopStore((s) => s.setActiveStore);

  if (pathname?.startsWith("/admin") || pathname === "/categories") return null;

  return (
    <footer className="bg-[#131C33] text-[#E8E1D5] mt-12 pb-24 md:pb-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-2 sm:grid-cols-4 gap-8 text-sm">
        <div className="col-span-2 sm:col-span-1">
          <Link href="/" className="inline-block mb-3">
            <img
              src="/logos/doilyco-main-light.png"
              alt="doilyco"
              className="h-10 w-auto object-contain"
            />
          </Link>
          <p className="text-xs text-[#A3AEC2] leading-relaxed">
            Browse chef-grade kitchen utensils on{" "}
            <strong className="text-white">doilyco home</strong> and order
            instantly via WhatsApp—no account or login required.
          </p>
        </div>

        <div>
          <h4 className="font-semibold text-[#D8C7B3] text-xs uppercase tracking-wider mb-3">
            doilyco home
          </h4>
          <ul className="space-y-2 text-xs text-[#D5DCE8]">
            <li>
              <Link
                href="/category/utensil-sets-holders"
                onClick={() => setActiveStore("homes")}
                className="hover:text-[#D8C7B3]"
              >
                Utensil Sets &amp; Holders
              </Link>
            </li>
            <li>
              <Link
                href="/category/spatulas-turners"
                onClick={() => setActiveStore("homes")}
                className="hover:text-[#D8C7B3]"
              >
                Spatulas &amp; Turners
              </Link>
            </li>
            <li>
              <Link
                href="/category/knives-chopping"
                onClick={() => setActiveStore("homes")}
                className="hover:text-[#D8C7B3]"
              >
                Knives &amp; Chopping
              </Link>
            </li>
            <li>
              <Link
                href="/category/tongs-grabbers"
                onClick={() => setActiveStore("homes")}
                className="hover:text-[#D8C7B3]"
              >
                Tongs &amp; Grabbers
              </Link>
            </li>
            <li>
              <Link
                href="/category/ladles-serving-spoons"
                onClick={() => setActiveStore("homes")}
                className="hover:text-[#D8C7B3]"
              >
                Ladles &amp; Serving Spoons
              </Link>
            </li>
            <li>
              <Link
                href="/category/measuring-prep-tools"
                onClick={() => setActiveStore("homes")}
                className="hover:text-[#D8C7B3]"
              >
                Measuring &amp; Prep Tools
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-[#D8C7B3] text-xs uppercase tracking-wider mb-3">
            doilyco daily
          </h4>
          <ul className="space-y-2 text-xs text-[#D5DCE8]">
            <li>
              <Link
                href="/store/daily"
                onClick={() => setActiveStore("daily")}
                className="inline-flex items-center gap-1.5 text-white hover:text-[#D8C7B3]"
              >
                <span>Coming Soon Preview</span>
                <span className="px-1.5 py-0.5 rounded bg-[#D8C7B3] text-[#131C33] text-[9px] font-extrabold uppercase">
                  Soon
                </span>
              </Link>
            </li>
            <li className="text-[#A3AEC2]">Everyday Personal Care</li>
            <li className="text-[#A3AEC2]">Daily Routine Essentials</li>
          </ul>
        </div>

        <div className="col-span-2 sm:col-span-1">
          <h4 className="font-semibold text-[#D8C7B3] text-xs uppercase tracking-wider mb-3">
            Delivery &amp; Ordering
          </h4>
          <ul className="space-y-2 text-xs text-[#A3AEC2]">
            <li className="text-white font-semibold">
              ✓ FREE Delivery on all orders
            </li>
            <li>✓ UPI / Prepaid: ₹0 extra charge</li>
            <li>✓ Cash on Delivery (COD): +₹39 extra</li>
            <li>✓ Direct WhatsApp order with product photo &amp; link</li>
          </ul>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-2 text-[11px] text-[#A3AEC2]">
        <span>
          © {new Date().getFullYear()} doilyco — doilyco home &amp; doilyco
          daily.
        </span>
        <span>Direct WhatsApp Ordering • No Login Required.</span>
      </div>
    </footer>
  );
}
