export default function Loading() {
  return (
    <div className="space-y-4">
      <div className="h-9 w-64 animate-pulse rounded-xl bg-ink/5" />
      <div className="h-4 w-96 max-w-full animate-pulse rounded-lg bg-ink/5" />
      <div className="mt-8 h-[28rem] animate-pulse rounded-3xl bg-white" />
    </div>
  );
}
