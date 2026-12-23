import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="shell flex min-h-[100svh] flex-col justify-center">
      <div className="inner">
        <h1 className="text-[2.75rem] font-semibold leading-tight tracking-[-0.03em]">This page doesn&apos;t exist</h1>
        <p className="mt-4 max-w-[32rem] text-subtle">The link may be old. Everything on this site is on one page.</p>
        <Link href="/" className="btn btn-solid mt-8">
          Go to the portfolio
        </Link>
      </div>
    </main>
  );
}
