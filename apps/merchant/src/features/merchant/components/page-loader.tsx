import { Spinner } from "@workspace/ui/components/spinner"

/** Logo + spinner, the fallback the old pages showed while loading. */
export function PageLoader() {
  return (
    <div className="flex h-[400px] w-full flex-col items-center justify-center gap-6">
      <img className="mx-auto h-12 w-auto" src="/shola-logo.svg" alt="" />
      <Spinner className="size-10 text-muted-foreground" />
    </div>
  )
}
