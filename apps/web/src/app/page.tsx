import { Logo } from '@/components/logo';

export default function LandingPage() {
  return (
    <main className="dotted flex min-h-dvh flex-col px-6 py-6 sm:px-10">
      <Logo />
      <section className="mx-auto flex max-w-2xl flex-1 flex-col items-center justify-center gap-5 text-center">
        <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
          Rough idea in.
          <br />
          Real project out.
        </h1>
        <p className="text-quiet text-lg text-pretty">
          Bring a Figma flow, a sketch, a screenshot or a few sentences. Get a complete web or
          mobile project that you own.
        </p>
      </section>
    </main>
  );
}
