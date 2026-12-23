import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="shell solo flex min-h-[100svh] flex-col justify-center">
      <div className="inner">
        <h1 className="pixel text-[3.25rem] sm:text-[5rem]">This page doesn&apos;t exist</h1>
        <p className="mt-4 max-w-[32rem] text-subtle">The link may be old. The workbench has everything.</p>
        <Link href="/" className="btn btn-solid mt-8">
          Go to the workbench
        </Link>
      </div>
    </main>
  );
}
