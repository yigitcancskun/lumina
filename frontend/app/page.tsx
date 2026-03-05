import Hero from "./components/Hero";

export default function Home() {
  return (
    <main>
      <Hero />

      {/* Scroll space sections */}
      <section className="relative z-10 h-screen flex items-center justify-center">
        <div className="max-w-2xl text-center px-6">
          <h2 className="text-4xl md:text-5xl font-medium text-foreground mb-6 [text-shadow:_0_2px_10px_rgb(0_0_0_/_80%)]">
            Onun elleri yaptı. Senin eline geçene kadar.
          </h2>
        </div>
      </section>

      <section className="relative z-10 h-screen flex items-center justify-center">
        <div className="max-w-2xl text-center px-6">
          <h2 className="text-4xl md:text-5xl font-medium text-foreground mb-6 [text-shadow:_0_2px_10px_rgb(0_0_0_/_80%)]">
            Yapım günlüğünü gör, hikayeye ortak ol.
          </h2>
        </div>
      </section>

      {/* Final CTA — transition to main site */}
      <section className="relative z-10 h-screen flex flex-col items-center justify-center px-6 gap-10">
        <h2 className="text-5xl md:text-6xl lg:text-7xl font-semibold text-foreground text-center leading-[1.1] max-w-3xl [text-shadow:_0_4px_16px_rgb(0_0_0_/_80%)]">
          Hikayeni keşfetmeye başla.
        </h2>
        <a
          href="/onboarding"
          className="inline-flex items-center justify-center w-[480px] h-[70px] text-3xl font-medium rounded-full bg-white text-black drop-shadow-lg hover:brightness-110 transition-all duration-300 hover:scale-105"
        >
          hikayeye atılmaya hazır mısın?
        </a>
      </section>
    </main>
  );
}
