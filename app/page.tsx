import Hero from "./components/Hero";
import Stats from "./components/Stats";
import ChefPick from "./components/ChefPick";
import MenuShowcase from "./components/MenuShowcase";
import Experiences from "./components/Experiences";
import ChefStory from "./components/ChefStory";
import Gallery from "./components/Gallery";
import Testimonials from "./components/Testimonials";
import Loyalty from "./components/Loyalty";

export default function Home() {
  return (
    <main className="relative">
      <Hero />
      <Stats />
      <ChefPick />
      <MenuShowcase />
      <Experiences />
      <ChefStory />
      <Gallery />
      <Testimonials />
      <Loyalty />
    </main>
  );
}
