import { Link } from "react-router-dom";

export const PromoBanner = () => {
  return (
    <section className="relative w-full h-[300px] overflow-hidden my-16">
      <img
        src="/images/promo.png"
        alt="Promo Banner"
        className="w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
        <div className="bg-white/90 backdrop-blur-sm p-8 md:p-12 rounded-3xl shadow-2xl text-center max-w-2xl mx-4">
          <h2 className="text-3xl md:text-5xl font-serif text-primary mb-2">
            PROMOÇÕES ESPECIAIS
          </h2>
          <p className="text-xl md:text-2xl font-serif text-secondary italic mb-6">
            toda semana!
          </p>
          <Link to="/promocoes" className="bg-primary hover:bg-primary-hover text-white font-bold py-3 px-8 rounded-full shadow-md transition-all uppercase tracking-widest text-xs">
            Ver Promoções
          </Link>
        </div>
      </div>
    </section>
  );
};
