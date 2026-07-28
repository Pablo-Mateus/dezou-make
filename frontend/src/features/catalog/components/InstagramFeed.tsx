export const InstagramFeed = () => {
  return (
    <section className="py-16 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-xl font-bold tracking-[0.3em] text-gray-800 uppercase mb-2">
          Siga a @dezou.make
        </h2>
        <p className="text-sm text-gray-500 uppercase tracking-widest mb-10">
          E fique por dentro das novidades!
        </p>
        
        <div className="rounded-3xl overflow-hidden shadow-xl border-8 border-white">
          <img 
            src="/images/insta_grid.png" 
            alt="Instagram Feed" 
            className="w-full h-auto object-cover hover:scale-105 transition-transform duration-700"
          />
        </div>
      </div>
    </section>
  );
};
