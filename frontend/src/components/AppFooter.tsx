import { Link } from 'react-router-dom';

export const AppFooter = () => {
  return (
    <footer className="bg-footer text-white pt-16 pb-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          {/* Brand Column */}
          <div className="flex flex-col items-start">
            <Link to="/" className="flex flex-col items-start mb-6">
              <span className="text-5xl font-serif text-white lowercase leading-tight">dezou</span>
              <span className="text-[0.6rem] text-secondary tracking-[0.3em] font-bold uppercase -mt-1 ml-1">
                MAKE
              </span>
            </Link>
            <p className="text-sm text-gray-300 leading-relaxed mb-6">
              Beleza que valoriza você todos os dias. Qualidade, cuidado e carinho em cada produto.
            </p>
            <div className="flex space-x-4">
              <Link to="https://www.instagram.com/dezou.make/" target="_blank" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" y1="6.5" x2="17.51" y2="6.5" /></svg>
              </Link>
              <Link to="https://wa.me/5513981647651" target="_blank" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></svg>
              </Link>

            </div>
          </div>

          {/* Links Column */}
          <div>
            <h3 className="text-sm font-bold tracking-widest uppercase mb-6 border-b border-white/10 pb-2 inline-block">
              Links Rápidos
            </h3>
            <ul className="space-y-3">
              <li><Link to="/" className="text-sm text-gray-300 hover:text-white transition-colors">Início</Link></li>
              <li><Link to="/produtos" className="text-sm text-gray-300 hover:text-white transition-colors">Produtos</Link></li>
              <li><Link to="/promocoes" className="text-sm text-gray-300 hover:text-white transition-colors">Promoções</Link></li>
              <li><Link to="/politicas" className="text-sm text-gray-300 hover:text-white transition-colors">Trocas e Devoluções</Link></li>
            </ul>
          </div>

          {/* Customer Service Column */}
          <div>
            <h3 className="text-sm font-bold tracking-widest uppercase mb-6 border-b border-white/10 pb-2 inline-block">
              Atendimento
            </h3>
            <ul className="space-y-4">
              <li className="flex items-center space-x-3">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-secondary"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></svg>
                <span className="text-sm text-gray-300">(13) 98164-7651</span>
              </li>
              <li className="flex items-center space-x-3">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-secondary"><rect x="2" y="2" width="20" height="20" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" y1="6.5" x2="17.51" y2="6.5" /></svg>
                <span className="text-sm text-gray-300">@dezou.make</span>
              </li>
              <li className="text-xs text-gray-400 mt-4 italic">
                Seg a Sex: 08h às 18h<br />
                Sáb: 08h às 12h
              </li>
            </ul>
          </div>

          {/* Payments Column */}
          <div>
            <h3 className="text-sm font-bold tracking-widest uppercase mb-6 border-b border-white/10 pb-2 inline-block">
              Formas de Pagamento
            </h3>
            <div className="flex flex-wrap gap-2">
              <div className="bg-white rounded p-1.5 w-12 h-8 flex items-center justify-center">
                <img src="https://upload.wikimedia.org/wikipedia/commons/2/2c/Visa_acceptance_logo_%282015_onwards%29.svg?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=original" alt="Visa" className="w-full h-auto" />
              </div>
              <div className="bg-white rounded p-1.5 w-12 h-8 flex items-center justify-center">
                <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" alt="Mastercard" className="w-full h-auto" />
              </div>
              <div className="bg-white rounded p-1.5 w-12 h-8 flex items-center justify-center">
                <img src="https://upload.wikimedia.org/wikipedia/commons/d/da/Elo_card_association_logo_-_black_text.svg?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=original" alt="Elo" className="w-full h-auto" />
              </div>
              <div className="bg-white rounded p-1.5 w-12 h-8 flex items-center justify-center">
                <img src="https://upload.wikimedia.org/wikipedia/commons/5/50/Pix_%28Brazil%29_logo.svg?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=original" alt="Pix" className="w-full h-auto" />
              </div>
              <div className="bg-white rounded p-1.5 w-12 h-8 flex items-center justify-center">
                <img src="https://logodownload.org/wp-content/uploads/2019/09/boleto-logo-0.png" alt="Boleto" className="w-full h-auto" />
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 pt-8 text-center text-[10px] text-gray-400 uppercase tracking-[0.2em]">
          © 2024 Dezou Make. Todos os direitos reservados.
        </div>
      </div>
    </footer>
  );
};
