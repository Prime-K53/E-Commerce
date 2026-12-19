export default function Loading() {
  return (
    <div className="grid min-h-[50vh] place-items-center px-4">
      <div className="flex items-center gap-3 text-sm text-zinc-500">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-900 dark:border-zinc-700 dark:border-t-white" />
        Loading…
      </div>
    </div>
  );
}