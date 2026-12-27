"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { X, ArrowRight } from "lucide-react";

export default function YatraBannerModal() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setIsOpen(true);
  }, []);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="रनेह से वृंदावन तक भव्य धार्मिक यात्रा"
    >
      <div className="relative w-full max-w-4xl bg-gradient-to-b from-amber-50 to-white rounded-2xl shadow-2xl border-2 border-amber-400 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Close Button */}
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          aria-label="Close banner"
          className="absolute top-3 right-3 z-20 flex items-center justify-center w-9 h-9 rounded-full bg-black/70 text-white hover:bg-red-600 transition-colors shadow-lg"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Banner Image */}
        <Link href="/yatra-registration" className="block group">
          <img
            src="/images/yatra-banner.jpg"
            alt="स्वर्गीय श्री वृंदावन तिवारी जी की पावन स्मृति में रनेह से वृंदावन तक भव्य धार्मिक यात्रा"
            className="w-full h-auto max-h-[72vh] object-contain bg-amber-100"
          />
        </Link>

        {/* Bottom Action Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4 bg-gradient-to-r from-[#5b120e] via-[#7a1b14] to-[#5b120e] text-white">
          <div className="text-center sm:text-left">
            <p className="text-sm sm:text-base font-bold text-amber-300">
              रनेह से वृंदावन तक भव्य धार्मिक यात्रा (निःशुल्क पंजीयन)
            </p>
            <p className="text-xs sm:text-sm text-amber-100">
              Raneh to Vrindavan Bhavya Dharmik Yatra — Online Registration Open
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-white/15 hover:bg-white/25 text-white transition"
            >
              Close / बंद करें
            </button>
            <Link
              href="/yatra-registration"
              onClick={() => setIsOpen(false)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm sm:text-base font-bold bg-amber-400 hover:bg-amber-300 text-[#4a0e0a] shadow-md transition"
            >
              पंजीयन करें / Register Now
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
