import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Loader } from "@/components/Loader";

export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <a href="#main" className="skip-link">Aller au contenu</a>
      <Loader />
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
