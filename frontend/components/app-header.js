"use client";

import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import Logo from "@/components/logo";

// Header for logged-in pages
export default function AppHeader({ user, onLogout, children }) {
  const initials = (user?.name || user?.email || "?")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-20 border-b bg-background/80 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <div className="flex min-w-0 items-center gap-4">
          <Logo href="/dashboard" />
          {children}
        </div>
        {user && (
          <div className="flex shrink-0 items-center gap-3">
            <span className="hidden text-sm text-muted-foreground md:inline">{user.email}</span>
            <span className="grid size-9 place-items-center rounded-full bg-accent font-heading text-sm font-semibold text-accent-foreground ring-2 ring-background">
              {initials}
            </span>
            {onLogout && (
              <Button variant="ghost" size="icon" onClick={onLogout} title="Log out" aria-label="Log out">
                <LogOut />
              </Button>
            )}
          </div>
        )}
      </nav>
    </header>
  );
}
