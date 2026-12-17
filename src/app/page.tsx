import Preloader from "@/components/Preloader";
import Hero from "@/components/Hero";
import Doors from "@/components/Doors";
import Journey from "@/components/Journey";
import AboutSkills from "@/components/AboutSkills";
import ContactFooter from "@/components/ContactFooter";

export default function Home() {
  return (
    <>
      <Preloader />
      <main id="main">
        <Hero />
        <Doors />
        <Journey />
        <AboutSkills />
      </main>
      <ContactFooter />
    </>
  );
}
