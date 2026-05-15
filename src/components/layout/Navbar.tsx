"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Leaf, User, Briefcase, ShieldCheck, Menu, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export function Navbar() {
  const pathname = usePathname();

  const navLinks = [
    { href: '/', label: 'Home', icon: Leaf },
    { href: '/customer', label: 'Customer', icon: User },
    { href: '/provider', label: 'Provider', icon: Briefcase },
    { href: '/admin', label: 'Admin', icon: ShieldCheck },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60 px-4 md:px-0">
      <div className="container mx-auto flex h-20 items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="bg-primary p-2 rounded-2xl transition-transform group-hover:rotate-6 shadow-lg shadow-primary/20">
              <Leaf className="h-6 w-6 text-primary-foreground" />
            </div>
            <span className="font-headline font-black text-2xl tracking-tighter text-foreground">LawnLogic</span>
          </Link>
        </div>

        <nav className="hidden md:flex items-center gap-8 bg-muted/50 px-6 py-2 rounded-full border">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm font-bold transition-all hover:text-primary relative group",
                pathname === link.href ? "text-primary" : "text-muted-foreground"
              )}
            >
              {link.label}
              {pathname === link.href && (
                <span className="absolute -bottom-1 left-0 w-full h-0.5 bg-primary rounded-full" />
              )}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="hidden sm:flex font-bold gap-2 hover:bg-muted rounded-xl">
                <Sparkles className="h-4 w-4 text-primary" /> Switch Context
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 p-2 rounded-2xl border-none shadow-2xl">
              <DropdownMenuLabel className="px-3 py-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">Portals</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild className="rounded-xl p-3 focus:bg-primary/5 cursor-pointer">
                <Link href="/customer" className="flex items-center gap-3 w-full">
                  <User className="h-4 w-4" /> Customer Dashboard
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="rounded-xl p-3 focus:bg-primary/5 cursor-pointer">
                <Link href="/provider" className="flex items-center gap-3 w-full">
                  <Briefcase className="h-4 w-4" /> Provider Feed
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild className="rounded-xl p-3 focus:bg-primary/5 cursor-pointer">
                <Link href="/admin" className="flex items-center gap-3 w-full">
                  <ShieldCheck className="h-4 w-4" /> Management Console
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button variant="ghost" size="icon" className="md:hidden rounded-xl">
            <Menu className="h-6 w-6" />
          </Button>
          
          <div className="flex items-center gap-3 ml-2 group cursor-pointer">
             <div className="h-10 w-10 rounded-2xl bg-primary flex items-center justify-center text-primary-foreground font-black shadow-lg shadow-primary/20 transition-transform group-hover:scale-105">
               JW
             </div>
          </div>
        </div>
      </div>
    </header>
  );
}