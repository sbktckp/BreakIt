import Image from "next/image";

export default function Home() {
  return (
    <main className="hero">
      <h1>
        <Image
          src="/brand/breakit-logo-dark.svg"
          alt="BreakIt, by Examlytics Group"
          width={502}
          height={140}
          priority
          unoptimized
        />
      </h1>
      <p>We test your tests, before contestants do.</p>
      <footer>© 2026 Examlytics Group of Companies</footer>
    </main>
  );
}
