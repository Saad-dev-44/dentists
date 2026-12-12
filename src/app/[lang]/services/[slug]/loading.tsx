export default function Loading() {
  return (
    <section className="container-x pt-40 pb-24">
      <div className="h-4 w-24 animate-pulse rounded-full bg-ink/5" />
      <div className="mt-10 grid gap-12 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="size-16 animate-pulse rounded-3xl bg-ink/5" />
          <div className="h-16 w-3/4 animate-pulse rounded-2xl bg-ink/5" />
          <div className="h-6 w-full animate-pulse rounded-xl bg-ink/5" />
          <div className="h-6 w-5/6 animate-pulse rounded-xl bg-ink/5" />
        </div>
        <div className="h-72 animate-pulse rounded-4xl bg-ink/5 lg:col-span-5" />
      </div>
    </section>
  );
}
