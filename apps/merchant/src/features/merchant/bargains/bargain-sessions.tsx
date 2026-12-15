import { useEffect } from "react"
import { ChatsIcon, MagnifyingGlassIcon } from "@phosphor-icons/react"

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
} from "@workspace/ui/components/empty"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@workspace/ui/components/input-group"
import { Skeleton } from "@workspace/ui/components/skeleton"
import type { BargainSession } from "@/features/merchant/store/types"
import { formatDuration } from "@/features/merchant/utils/format-duration"
import { cn } from "@/lib/utils"

export function BargainSessions({
  sessions,
  setActiveSession,
  activeSessionId,
}: {
  sessions: Array<BargainSession> | null
  setActiveSession: (session: BargainSession) => void
  activeSessionId?: number
}) {
  useEffect(() => {
    if (sessions && sessions.length > 0 && window.innerWidth > 768) {
      setActiveSession(sessions[0])
    }
  }, [sessions])

  return (
    <aside
      className={cn(
        "flex w-full flex-col bg-muted/40 md:w-[300px] md:shrink-0",
        activeSessionId && "hidden md:flex"
      )}
    >
      <div className="no-scrollbar flex w-full flex-col overflow-y-auto pt-5">
        <h1 className="px-4 font-heading text-2xl font-semibold">Bargains</h1>

        <div className="mt-6 flex flex-col gap-4">
          <div className="hidden px-4 lg:block">
            <InputGroup>
              <InputGroupInput
                type="search"
                placeholder="Search here"
                aria-label="Search"
              />
              <InputGroupAddon>
                <MagnifyingGlassIcon />
              </InputGroupAddon>
            </InputGroup>
          </div>

          <nav className="flex w-full flex-col pb-6">
            {sessions?.map((session) => (
              <OneSession
                key={session?.id}
                session={session}
                onSelect={() => setActiveSession(session)}
                isActive={session?.id === activeSessionId}
              />
            ))}
            {sessions === null && (
              <div className="flex flex-col gap-3 px-4" aria-label="Loading...">
                <span className="sr-only">Loading...</span>
                {Array.from({ length: 5 }, (_, i) => (
                  <div key={i} className="flex flex-col gap-2 py-3">
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-4 w-3/4" />
                  </div>
                ))}
              </div>
            )}
            {sessions?.length === 0 && (
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <ChatsIcon />
                  </EmptyMedia>
                  <EmptyDescription>No sessions yet</EmptyDescription>
                </EmptyHeader>
              </Empty>
            )}
          </nav>
        </div>
      </div>
    </aside>
  )
}

function OneSession({
  session,
  onSelect,
  isActive,
}: {
  session: BargainSession
  onSelect: () => void
  isActive: boolean
}) {
  const { slug, chats, date_created } = session
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-current={isActive || undefined}
      className={cn(
        "flex w-full items-center justify-between gap-5 border-b px-4 py-6 text-start text-sm transition-colors hover:bg-muted",
        isActive && "bg-accent text-accent-foreground"
      )}
    >
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold">{slug}</p>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
          {chats?.length > 0 ? chats[0]?.message : ""}
        </p>
      </div>
      <p className="shrink-0 text-xs font-medium">
        {formatDuration(date_created ?? new Date())}
      </p>
    </button>
  )
}
