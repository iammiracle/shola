import { useEffect, useState } from "react"
import { createFileRoute } from "@tanstack/react-router"

import { Separator } from "@workspace/ui/components/separator"
import { BargainSessions } from "@/features/merchant/bargains/bargain-sessions"
import { Chat } from "@/features/merchant/bargains/chat"
import notification from "@/features/merchant/components/notification"
import { useRulesStore } from "@/features/merchant/store/rules.store"
import type { BargainSession } from "@/features/merchant/store/types"
import { useStoreGuard } from "@/features/merchant/use-store-guard"
import { cn } from "@/lib/utils"

export const Route = createFileRoute("/_app/$storeid/bargains")({
  head: () => ({ meta: [{ title: "Bargain / Sessions" }] }),
  component: Bargains,
})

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
    <div className="flex h-full min-h-0 flex-1 overflow-hidden bg-background">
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
