"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { Swords, LogOut, LayoutDashboard, Trophy, Flame, ShieldAlert, Menu, X } from "lucide-react";

export default function DashboardHeader() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Leaderboards", href: "/leaderboards", icon: Trophy },
    { label: "Hot Takes", href: "/hot-takes", icon: Flame },
  ];

  const isAdmin = session?.user?.role === "admin";

  return (
    <header className="sticky top-0 z-50 glass border-b border-zinc-900 px-4 py-3 sm:px-8 flex items-center justify-between">
      <div className="flex items-center gap-6">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="bg-gradient-to-br from-emerald-400 to-emerald-600 p-1.5 rounded-lg shadow-lg shadow-emerald-500/20">
            <Swords className="w-5 h-5 text-zinc-950" />
          </div>
          <span className="font-display font-black text-xl tracking-tight text-white">
            FAN<span className="text-emerald-400">WARS</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-4 text-sm font-semibold">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                  isActive ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
          {isAdmin && (
            <Link
              href="/admin"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                pathname === "/admin" ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" : "text-zinc-400 hover:text-amber-400"
              }`}
            >
              <ShieldAlert className="w-4 h-4" />
              Admin
            </Link>
          )}
        </nav>
      </div>

      {/* Right Actions Menu */}
      <div className="flex items-center gap-2 sm:gap-4">
        {session?.user && (
          <>
            {/* Desktop User Info & Sign Out */}
            <div className="hidden md:flex items-center gap-3">
              <div className="flex flex-col items-end text-xs">
                <span className="font-bold text-zinc-200">{session.user.name}</span>
                <span className="text-zinc-500">{session.user.favoriteTeam} Fan • {session.user.state}</span>
              </div>
              <div className="w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center font-display font-black text-sm text-emerald-400">
                {session.user.name?.slice(0, 2).toUpperCase()}
              </div>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="text-zinc-500 hover:text-red-400 p-2 hover:bg-zinc-900 rounded-lg transition-colors"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>

            {/* Mobile Hamburger Toggle Button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="md:hidden p-2 text-zinc-400 hover:text-white hover:bg-zinc-900 rounded-xl transition-all"
              aria-label="Toggle Menu"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </>
        )}
      </div>

      {/* Mobile Drawer Menu */}
      {isOpen && (
        <div className="md:hidden fixed top-[57px] left-0 right-0 bg-zinc-950/95 backdrop-blur-md border-b border-zinc-900 p-6 space-y-6 z-50 animate-in slide-in-from-top duration-200">
          <nav className="flex flex-col gap-3">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all border ${
                    isActive
                      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                      : "bg-zinc-900/10 border-transparent text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <Icon className="w-4.5 h-4.5" />
                  {item.label}
                </Link>
              );
            })}
            {isAdmin && (
              <Link
                href="/admin"
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all border ${
                  pathname === "/admin"
                    ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                    : "bg-zinc-900/10 border-transparent text-zinc-400 hover:text-amber-400"
                }`}
              >
                <ShieldAlert className="w-4.5 h-4.5" />
                Admin Panel
              </Link>
            )}
          </nav>

          {session?.user && (
            <div className="border-t border-zinc-900 pt-5 space-y-4">
              <div className="flex items-center gap-3 bg-zinc-900/20 border border-zinc-900 p-3.5 rounded-2xl">
                <div className="w-9 h-9 rounded-xl bg-zinc-800 border border-zinc-700 flex items-center justify-center font-display font-black text-sm text-emerald-400 shrink-0">
                  {session.user.name?.slice(0, 2).toUpperCase()}
                </div>
                <div className="flex flex-col text-xs min-w-0">
                  <span className="font-bold text-zinc-200 truncate">@{session.user.name}</span>
                  <span className="text-zinc-500 text-[10px] truncate">{session.user.favoriteTeam} Fan • {session.user.state}</span>
                </div>
              </div>

              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="w-full bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 text-red-400 font-bold py-3 rounded-xl text-xs transition-all flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
