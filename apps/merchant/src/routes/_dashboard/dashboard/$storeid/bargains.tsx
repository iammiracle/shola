import { useEffect, useState } from "react"
import { createFileRoute } from "@tanstack/react-router"

import { Separator } from "@/components/ui/separator"
import { BargainSessions } from "@/features/dashboard/bargains/bargain-sessions"
import { Chat } from "@/features/dashboard/bargains/chat"
import notification from "@/features/dashboard/components/notification"
import { useRulesStore } from "@/features/dashboard/store/rules.store"
import type { BargainSession } from "@/features/dashboard/store/types"
import { useStoreGuard } from "@/features/dashboard/use-store-guard"
import { cn } from "@/lib/utils"

export const Route = createFileRoute("/_dashboard/dashboard/$storeid/bargains")(
  {
    head: () => ({ meta: [{ title: "Bargain / Sessions" }] }),
    component: Bargains,
  }
)

function Bargains() {
  const { storeid } = Route.useParams()
  useStoreGuard(storeid, { strict: true })

  const [sessions, setSessions] = useState<Array<BargainSession> | null>(null)
  const [activeSession, setActiveSession] = useState<BargainSession | null>(
    null
  )
  const getStoreSessions = useRulesStore((state) => state.getStoreSessions)

  useEffect(() => {
    getStoreSessions(storeid)
      .then((res) => {
        const ses = res?.data?.filter((x) => !!x?.chats)
        // sort sessions with field "date_created"
        const sorted = ses?.sort((a, b) => {
          const dateA = new Date(a.date_created as string)
          const dateB = new Date(b.date_created as string)
          return dateB.getTime() - dateA.getTime()
        })
        setSessions(sorted)
      })
      .catch((err: Error) => {
        console.error(err)
        notification({
          status: "error",
          message: err?.message ?? "Error fetching sessions",
        })
      })
  }, [])

  return (
    <div className="flex h-[calc(100svh-4rem)] min-h-0 flex-1 bg-background">
      <BargainSessions
        setActiveSession={(val) => setActiveSession(val)}
        sessions={sessions}
        activeSessionId={activeSession?.id}
      />
      <Separator orientation="vertical" className="hidden md:block" />
      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col",
          !activeSession && "hidden md:flex"
        )}
      >
        <Chat
          session={activeSession}
          removeCurrent={() => setActiveSession(null)}
        />
      </div>
    </div>
  )
}
