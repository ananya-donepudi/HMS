import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { TopNav } from './TopNav';
import { MobileNav } from './MobileNav';
import { cn } from '@/src/lib/utils';
import { LucideIcon, ShoppingCart } from 'lucide-react';
import { useCart } from '@/src/contexts/CartContext';
import { CartDrawer } from '@/src/components/cart/CartDrawer';

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
}

interface AppLayoutProps {
  navItems: NavItem[];
  roleName: string;
  hideDesktopNav?: boolean;
}

function CartTabButton() {
  const { totalItems } = useCart();
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="flex items-center px-4 py-3 text-sm font-medium text-slate-600 hover:text-purple-700 hover:bg-slate-50 transition-colors relative"
      >
        <ShoppingCart className="w-4 h-4 mr-2" />
        Cart
        {totalItems > 0 && (
          <span className="ml-2 bg-purple-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
            {totalItems}
          </span>
        )}
      </button>
      <CartDrawer isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}

export function AppLayout({ navItems, roleName, hideDesktopNav }: AppLayoutProps) {
  return (
    <div className="h-screen w-screen overflow-hidden bg-slate-50 flex flex-col text-slate-900 font-sans">
      <TopNav roleName={roleName} />
      
      {/* Desktop Tab Navigation */}
      {!hideDesktopNav && (
        <div className="hidden md:flex bg-white border-b border-slate-200 px-4 shrink-0 justify-between items-center">
          <div className="flex space-x-2 overflow-x-auto">
            {navItems.map((item) => {
              // Use exact matching for root paths (e.g. /doctor) so they don't stay active on sub-routes
              const isRoot = item.href.split('/').length === 2;
              return (
                <NavLink
                  key={item.href + item.title}
                  to={item.href}
                  end={isRoot}
                  className={({ isActive }) => cn(
                    "flex items-center px-4 py-3 text-sm font-medium transition-colors relative whitespace-nowrap",
                    isActive 
                      ? "text-teal-600" 
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-t-lg"
                  )}
                >
                  {({ isActive }) => (
                    <>
                      <item.icon className="w-4 h-4 mr-2" />
                      {item.title}
                      {isActive && (
                        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-teal-600" />
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
          
          {roleName === 'Patient' && (
            <CartTabButton />
          )}
        </div>
      )}
      
      <main className="flex-1 overflow-hidden relative">
        <Outlet />
      </main>
      
      {!hideDesktopNav && <MobileNav items={navItems} />}
    </div>
  );
}

