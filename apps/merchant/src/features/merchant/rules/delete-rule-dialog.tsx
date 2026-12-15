import { useState } from "react"
import { TrashIcon } from "@phosphor-icons/react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@workspace/ui/components/alert-dialog"
import { Spinner } from "@workspace/ui/components/spinner"
import notification from "@/features/merchant/components/notification"
import { useRulesStore } from "@/features/merchant/store/rules.store"

/** Confirm + delete a rule. `onDone(true)` after a successful delete. */
export function DeleteRuleDialog({
  id,
  onDone,
}: {
  id: string | null
  onDone: (deleted: boolean) => void
}) {
  const deleteRule = useRulesStore((state) => state.deleteRule)
  const [loading, setLoading] = useState(false)

  const deleteHandler = () => {
    if (!id) return
    setLoading(true)
    deleteRule(id)
      .then(() => {
        notification({
          status: "success",
          message: "Rule deleted successfully",
        })
        onDone(true)
      })
      .catch((error: Error) => {
        notification({
          status: "error",
          message:
            error?.message ?? "Error deleting rule. Something went wrong",
        })
      })
      .finally(() => {
        setLoading(false)
      })
  }

  return (
    <AlertDialog
      open={!!id}
      onOpenChange={(open) => {
        if (!open && !loading) onDone(false)
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia>
            <TrashIcon />
          </AlertDialogMedia>
          <AlertDialogTitle>Delete Rule?</AlertDialogTitle>
          <AlertDialogDescription>
            Please confirm if you would like to delete this rule. This action
            cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={loading}
            onClick={deleteHandler}
          >
            {loading && <Spinner data-icon="inline-start" />}
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
