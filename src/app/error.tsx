"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main id="content" className="mx-auto flex min-h-full max-w-lg flex-col justify-center px-4 py-16">
      <p className="text-sm font-medium text-primary">Biswajit Power Hub</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">Something went wrong</h1>
      <p className="mt-2 text-sm text-muted-foreground">This page could not be loaded. Please try again.</p>
      <button
        type="button"
        className="mt-6 inline-flex h-12 w-fit items-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground"
        onClick={reset}
      >
        Try again
      </button>
    </main>
  );
}
