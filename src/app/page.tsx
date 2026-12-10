import SmoothScroll from '@/components/SmoothScroll';
import Nav from '@/components/Nav';
import Hero from '@/components/Hero';
import Tentang from '@/components/Tentang';
import Arsip from '@/components/Arsip';
import Laci from '@/components/Laci';
import Kebun from '@/components/Kebun';
import Kontak from '@/components/Kontak';

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <Nav />
      <main>
        <Hero />
        <Tentang />
        <Arsip />
        <Laci />
        <Kebun />
      </main>
      <Kontak />
    </>
  );
}
