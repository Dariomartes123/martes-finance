import { Header } from "@/components/inicio/Header";
import { Assistant, Benefits, Features, Footer, Hero } from "@/components/inicio/Sections";

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Benefits />
        <Features />
        <Assistant />
      </main>
      <Footer />
    </>
  );
}
