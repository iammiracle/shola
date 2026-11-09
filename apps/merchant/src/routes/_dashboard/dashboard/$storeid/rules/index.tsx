import { useEffect, useState } from "react"
import { Link, createFileRoute } from "@tanstack/react-router"
import { CursorClickIcon } from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
} from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import notification from "@/features/dashboard/components/notification"
import { DeleteRuleDialog } from "@/features/dashboard/rules/delete-rule-dialog"
import {
  getNameFromScope,
  getTextFromObjective,
} from "@/features/dashboard/rules/labels"
import { QuickCreateDialog } from "@/features/dashboard/rules/quick-create-dialog"
import { useRulesStore } from "@/features/dashboard/store/rules.store"
import type { Rule } from "@/features/dashboard/store/types"
import { useStoreGuard } from "@/features/dashboard/use-store-guard"

export const Route = createFileRoute("/_dashboard/dashboard/$storeid/rules/")({
  head: () => ({ meta: [{ title: "Bargain / Rules" }] }),
  component: Rules,
})

function Rules() {
  const { storeid } = Route.useParams()
  useStoreGuard(storeid, { strict: true })

  const storeRules = useRulesStore((state) => state.storeRules)
  const getRules = useRulesStore((state) => state.getRules)

  const [hasNoRules, setHasNoRules] = useState(false)
  const [loading, setLoading] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const fetchRules = () => {
    setLoading(true)
    getRules()
      .then((res) => {
        setHasNoRules(res?.data?.length === 0)
      })
      .catch((error: Error) => {
        console.error(error)
        notification({
          message: error?.message ?? "Error fetching rules. Please try again.",
          status: "error",
        })
      })
      .finally(() => {
        setLoading(false)
      })
  }

  useEffect(() => {
    fetchRules()
  }, [])

  return (
    <section className="py-12 sm:py-16 lg:py-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <h1 className="font-heading text-lg font-bold">Bargin Rules</h1>
          <QuickCreateDialog storeid={storeid} onClose={fetchRules} />
        </div>

        {storeRules?.length === 0 && hasNoRules ? (
          <Empty className="mt-16 border">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <CursorClickIcon />
              </EmptyMedia>
              <EmptyDescription>
                No rules yet. Click Quick Create to get started.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Rule Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Truce</TableHead>
                <TableHead>Objective</TableHead>
                <TableHead>Active</TableHead>
                <TableHead className="text-end">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {storeRules?.map((rule) => (
                <RuleRow
                  key={rule.id}
                  rule={rule}
                  storeid={storeid}
                  refresh={() => fetchRules()}
                  deleteMe={() => setDeleteId(rule.slug)}
                />
              ))}
              {loading &&
                storeRules?.length === 0 &&
                Array.from({ length: 4 }, (_, i) => <ShimmerRow key={i} />)}
            </TableBody>
          </Table>
        )}
      </div>

      <DeleteRuleDialog
        id={deleteId}
        onDone={(deleted) => {
          if (deleted) {
            fetchRules()
          }
          setDeleteId(null)
        }}
      />
    </section>
  )
}

function RuleRow({
  rule: { name, scope, slug, threshold, id, objective, active },
  storeid,
  refresh,
  deleteMe,
}: {
  rule: Rule
  storeid: string
  refresh: () => void
  deleteMe: () => void
}) {
  const updateRule = useRulesStore((state) => state.updateRule)
  const [isLoading, setIsLoading] = useState(false)
  const [isActive, setIsActive] = useState(active)

  useEffect(() => {
    setIsActive(active)
  }, [active])

  const toggleActive = (val: boolean) => {
    setIsLoading(true)
    updateRule(slug, { active: val })
      .then(() => {
        notification({
          status: "success",
          message: "Rule updated successfully",
        })
        setIsActive(val)
        refresh()
      })
      .catch(() => {
        setIsActive(!val)
        notification({
          status: "error",
          message: "Something went wrong",
        })
      })
      .finally(() => {
        setIsLoading(false)
      })
  }

  return (
    <TableRow>
      <TableCell className="font-bold">{name}</TableCell>
      <TableCell>{getNameFromScope(scope)}</TableCell>
      <TableCell>{threshold}%</TableCell>
      <TableCell>
        <div className="flex items-center gap-3">
          <img
            className="size-10 rounded object-cover"
            src="https://cdn.rareblocks.xyz/collection/clarity-ecommerce/images/order-details/2/logo-1.png"
            alt=""
          />
          <div className="flex flex-col">
            <span className="font-bold">
              {getTextFromObjective(objective.toUpperCase())}
            </span>
            <span className="text-muted-foreground">
              {getNameFromScope(scope)}
            </span>
          </div>
        </div>
      </TableCell>
      <TableCell>
        <Switch
          id={`${id}toggle`}
          name={`${id}toggle`}
          title="Toggle Active"
          aria-label="Toggle Active"
          checked={isActive}
          disabled={isLoading}
          onCheckedChange={(checked) => toggleActive(checked)}
        />
      </TableCell>
      <TableCell>
        <div className="flex justify-end gap-2">
          <Button variant="destructive" onClick={() => deleteMe()}>
            Delete
          </Button>
          <Button
            variant="outline"
            nativeButton={false}
            render={
              <Link
                to="/dashboard/$storeid/rules/$slug"
                params={{ storeid, slug }}
              />
            }
          >
            View
          </Button>
        </div>
      </TableCell>
    </TableRow>
  )
}

function ShimmerRow() {
  return (
    <TableRow>
      <TableCell>
        <Skeleton className="h-5 w-24" />
      </TableCell>
      <TableCell>
        <Skeleton className="h-5 w-28" />
      </TableCell>
      <TableCell>
        <Skeleton className="h-5 w-12" />
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-3">
          <Skeleton className="size-10" />
          <div className="flex flex-col gap-1">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-20" />
          </div>
        </div>
      </TableCell>
      <TableCell>
        <Skeleton className="h-5 w-9" />
      </TableCell>
      <TableCell>
        <div className="flex justify-end gap-2">
          <Skeleton className="h-8 w-16" />
          <Skeleton className="h-8 w-14" />
        </div>
      </TableCell>
    </TableRow>
  )
}
