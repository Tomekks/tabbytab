"use client";

import { Button } from "@/components/ui";

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="h-dvh flex flex-col items-center justify-center gap-4 p-8 text-center bg-background text-foreground">
      <h1 className="text-2xl font-semibold">This page isn&apos;t loading</h1>
      <p className="text-foreground/60">Try again in a moment.</p>
      <Button variant="primary" onClick={() => retry()}>
        Try again
      </Button>
    </main>
  );
}
