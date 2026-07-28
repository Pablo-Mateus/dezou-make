import { useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useCartStore, selectTotalItems } from '../features/cart/store/useCartStore';
import { CartSidebar } from '../features/cart/components/CartSidebar';

export const AppHeader = () => {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const totalItems = useCartStore(selectTotalItems);
  const location = useLocation();

  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white border-b border-gray-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex flex-col items-start cursor-pointer hover:opacity-80 transition-opacity">
            {/* <span className="text-4xl font-serif text-primary lowercase leading-tight">dezou</span>
            <span className="text-[0.6rem] text-secondary tracking-[0.3em] font-bold uppercase -mt-1 ml-1">
              MAKE
            </span> */}
            <img src="/Dezou SVG.svg" alt="Logo" width={128} height={128} />
          </Link>

          {/* Desktop Navigation */}
          {!isAdminRoute && (
            <nav className="hidden md:flex items-center space-x-8">
              <Link to="/" className="text-[0.75rem] font-bold tracking-widest text-gray-800 hover:text-primary transition-colors uppercase">Início</Link>
              <Link to="/produtos" className="text-[0.75rem] font-bold tracking-widest text-gray-800 hover:text-primary transition-colors uppercase">Produtos</Link>
              <Link to="/promocoes" className="text-[0.75rem] font-bold tracking-widest text-gray-800 hover:text-primary transition-colors uppercase">Promoções</Link>
              <Link to="/politicas" className="text-[0.75rem] font-bold tracking-widest text-gray-800 hover:text-primary transition-colors uppercase">Trocas e Devoluções</Link>
            </nav>
          )}

          {/* Icons */}
          <div className="flex items-center space-x-5">
            {!isAdminRoute && (
              <>
                {/* <button className="text-gray-600 hover:text-primary transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
                </button>
                <button className="text-gray-600 hover:text-primary transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
                </button> */}
                <button
                  onClick={() => setIsCartOpen(true)}
                  className="relative text-gray-600 hover:text-primary transition-colors cursor-pointer"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></svg>
                  {totalItems > 0 && (
                    <span className="absolute -top-1.5 -right-2 inline-flex items-center justify-center w-5 h-5 text-[10px] font-bold text-white bg-primary rounded-full border-2 border-white">
                      {totalItems}
                    </span>
                  )}
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {!isAdminRoute && <CartSidebar isOpen={isCartOpen} setOpen={setIsCartOpen} />}
    </>
  );
};
