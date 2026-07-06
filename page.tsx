import HeroSection from "@/components/hero/HeroSection";
import UploadScanner from "@/components/upload/UploadScanner";

// Server Component: no "use client" here. The hero's canvas and the
// uploader's state machine are client islands nested inside this streamed,
// server-rendered shell.
export default function Home() {
  return (
    <main>
      <HeroSection />
      <UploadScanner />
    </main>
  );
}
