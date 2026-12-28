"use client";

import { MessageCircle } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { siteConfig } from "@/lib/config";
import { cn } from "@/lib/utils/cn";

export function ShareOrderButton({
  code,
  className,
  size = "md",
}: {
  code: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  function share() {
    const url = `${window.location.origin}/pedido/${code}`;
    const text = `Mi pedido ${code} en ${siteConfig.name}: ${url}`;

    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  return (
    <button
      type="button"
      onClick={share}
      className={cn(buttonStyles("outline", size), className)}
    >
      <MessageCircle className="size-4" aria-hidden />
      Compartir por WhatsApp
    </button>
  );
}
