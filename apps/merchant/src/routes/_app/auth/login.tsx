import { useEffect, useState } from "react"
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import notification from "@/features/merchant/components/notification"
import { tokenSearch } from "@/features/merchant/search"
import { useAuthStore } from "@/features/merchant/store/auth.store"
import { useRulesStore } from "@/features/merchant/store/rules.store"
import { useStoreStore } from "@/features/merchant/store/store.store"

export const Route = createFileRoute("/_app/auth/login")({
  validateSearch: tokenSearch,
  head: () => ({ meta: [{ title: "Bargain / Login" }] }),
  component: Login,
})

function Login() {
  const { token } = Route.useSearch()
  const navigate = useNavigate()

  const authenticateUser = useAuthStore((state) => state.authenticateUser)
  const activateAccount = useAuthStore((state) => state.activateAccount)
  const resetAuth = useAuthStore((state) => state.resetAuth)
  const resetStore = useStoreStore((state) => state.resetStore)
  const resetRules = useRulesStore((state) => state.resetRules)
  const subscribeToPlan = useStoreStore((state) => state.subscribeToPlan)
  const user_data = useAuthStore((state) => state.user_data)

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [rememberMe, setRememberMe] = useState(false)
  const [loading, setLoading] = useState(false)
  const [loadingChargeURL, setLoadingChargeURL] = useState(false)

  const getBillingLink = (slug: string) => {
    setLoadingChargeURL(true)
    subscribeToPlan(slug)
      .then((res) => {
        if (res?.success) {
          window.location.href = res?.data?.billing_url as string
          resetAuth()
          resetStore()
          resetRules()
          void navigate({ to: "/auth/login", replace: true })
        } else {
          notification({
            message: "Error getting billing info. Please try again.",
            status: "error",
          })
        }
      })
      .catch((error: Error) => {
        notification({
          message:
            error?.message ?? "Error getting billing info. Please try again.",
          status: "error",
        })
      })
      .finally(() => {
        setLoadingChargeURL(false)
      })
  }

  const authenticate = (ev: React.MouseEvent) => {
    ev.preventDefault()
    setLoading(true)
    authenticateUser({ email, password })
      .then((res) => {
        if (res?.success) {
          // check if res.data length is 0
          if (!res?.data) {
            notification({
              message: "No stores found.",
              status: "error",
            })
            resetAuth()
            resetStore()
            resetRules()
            void navigate({ to: "/auth/login", replace: true })
            return
          }
          // check if active
          if (!res?.data?.active) {
            notification({
              message: "Store not activated. Redirecting...",
              status: "error",
            })
            getBillingLink(res?.data?.slug)
            return
          }
          notification({
            message: "Logged in successfully.",
            status: "success",
          })
          void navigate({ to: "/" })
        } else {
          notification({
            message: "Error logging in. Please try again.",
            status: "error",
          })
        }
      })
      .catch((error: Error) => {
        notification({
          message: error?.message ?? "Error logging in. Please try again.",
          status: "error",
        })
      })
      .finally(() => {
        setLoading(false)
      })
  }

  useEffect(() => {
    if (!token) return
    activateAccount(token)
      .then((res) => {
        if (res?.success) {
          notification({
            message: "Account activated successfully. Please login.",
            status: "success",
          })
        } else {
          notification({
            message: "Error activating account. Please try again.",
            status: "error",
          })
        }
      })
      .catch((error: Error) => {
        notification({
          message:
            error?.message ?? "Error activating account. Please try again.",
          status: "error",
        })
      })
  }, [token])

  useEffect(() => {
    if (user_data && !loadingChargeURL) {
      void navigate({ to: "/", replace: true })
    }
  }, [user_data, loadingChargeURL, navigate])

  return (
    <section className="bg-background py-8 sm:py-10 lg:py-12">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-md flex-col gap-12">
          <div className="text-center">
            <img className="mx-auto h-12 w-auto" src="/bargain.png" alt="" />
            <h1 className="mt-12 font-heading text-3xl font-bold">
              Login to Bargain
            </h1>
          </div>

          <form>
            <FieldGroup>
              <Field>
                <Button type="button" variant="outline" size="lg">
                  <img data-icon="inline-start" src="/shopify.svg" alt="" />
                  Continue with Shopify
                </Button>
              </Field>
              <Field>
                <Button type="button" variant="outline" size="lg">
                  <img
                    data-icon="inline-start"
                    src="https://landingfoliocom.imgix.net/store/collection/clarity-dashboard/images/previews/sign-in/1/google-logo.svg"
                    alt=""
                  />
                  Continue with Google
                </Button>
              </Field>

              <FieldSeparator>or</FieldSeparator>

              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                  name="email"
                  id="email"
                  placeholder="Email address"
                  value={email}
                  required
                />
              </Field>

              <Field>
                <div className="flex items-center justify-between">
                  <FieldLabel htmlFor="password">Password</FieldLabel>
                  <Button
                    variant="link"
                    size="sm"
                    className="px-0"
                    nativeButton={false}
                    render={<Link to="/auth/forgot-password" />}
                  >
                    Forgot Password?
                  </Button>
                </div>
                <Input
                  onChange={(e) => setPassword(e.target.value)}
                  type="password"
                  name="password"
                  id="password"
                  minLength={8}
                  placeholder="Password (min. 8 character)"
                  value={password}
                  required
                />
              </Field>

              <Field orientation="horizontal">
                <Checkbox
                  id="remember-password"
                  name="remember-password"
                  checked={rememberMe}
                  onCheckedChange={(checked) => setRememberMe(checked)}
                />
                <FieldLabel htmlFor="remember-password" className="font-normal">
                  Remember Me
                </FieldLabel>
              </Field>

              <Field>
                {/* Click handler on the button (not form submit), like the old page. */}
                <Button
                  onClick={authenticate}
                  disabled={loading}
                  type="submit"
                  size="lg"
                >
                  {loading && <Spinner data-icon="inline-start" />}
                  Sign in
                </Button>
                <FieldDescription className="text-center">
                  Don't have an account?{" "}
                  <Link to="/auth/signup" className="font-bold">
                    Sign up
                  </Link>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </div>
      </div>
    </section>
  )
}
