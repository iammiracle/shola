import { toast } from "@workspace/ui/components/toast"

/**
 * Same call signature as the old react-hot-toast wrapper. Errors show as
 * error toasts, everything else as success toasts, for 5s unless `autoClose`
 * (ms) says otherwise.
 */
export default function notification({
  status,
  message,
  autoClose,
}: {
  status?: "success" | "error" | "info" | "warning"
  message: string
  autoClose?: number
}) {
  toast.add({
    title: message,
    type: status === "error" ? "error" : "success",
    timeout: autoClose || 5000,
  })
}
