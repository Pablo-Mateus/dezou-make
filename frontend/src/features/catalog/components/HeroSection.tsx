import { Link } from "react-router-dom";

export const HeroSection = () => {
  return (
    <section className="relative w-full h-[600px] overflow-hidden bg-accent">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0">
        <img
          src="/images/hero.png"
          alt="Hero Background"
          className="w-full h-full object-cover object-center opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-white/40 to-transparent"></div>
      </div>

      {/* Content */}
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-full flex flex-col justify-center items-center text-center">
        <span className="text-secondary font-bold tracking-[0.3em] uppercase text-sm mb-4 animate-fade-in">
          Beleza que
        </span>
        <h1 className="text-5xl md:text-7xl font-serif text-primary leading-tight mb-2">
          valoriza você
        </h1>
        <p className="text-secondary font-serif text-2xl md:text-3xl italic mb-8">
          todos os dias
        </p>

        <Link to="/produtos" className="bg-primary hover:bg-primary-hover text-white font-bold py-4 px-10 rounded-full shadow-lg transition-all transform hover:scale-105 uppercase tracking-widest text-sm">
          Comprar Agora
        </Link>
      </div>
    </section>
  );
};
