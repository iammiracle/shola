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
import notification from "@/features/merchant/components/notification"
import { useAuthStore } from "@/features/merchant/store/auth.store"

export const Route = createFileRoute("/_app/auth/signup")({
  head: () => ({ meta: [{ title: "Bargain / Sign up" }] }),
  component: Signup,
})

function Signup() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [acceptedTerms, setAcceptedTerms] = useState(false)

  const registerUser = useAuthStore((state) => state.registerUser)
  const user_data = useAuthStore((state) => state.user_data)
  const navigate = useNavigate()

  const createUser = (ev: React.MouseEvent) => {
    ev.preventDefault()
    if (!acceptedTerms) {
      notification({
        message: "Please accept the terms and conditions",
        status: "error",
      })
      return
    }
    const [first_name, ...rest] = name.trim().split(/\s+/)
    const body = {
      first_name,
      last_name: rest.join(" "),
      email,
      password,
    }
    registerUser(body)
      .then(() => {
        notification({
          message:
            "Account created successfully. An activation link has been sent to your email.",
          status: "success",
        })
        // reset form
        setName("")
        setEmail("")
        setPassword("")
      })
      .catch((err: Error) => {
        notification({
          message: err?.message || "Error creating account. Please try again.",
          status: "error",
        })
      })
  }

  useEffect(() => {
    if (user_data) {
      void navigate({ to: "/", replace: true })
    }
  }, [user_data, navigate])

  if (user_data) return null

  return (
    <section className="bg-background py-8 sm:py-10 lg:py-12">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-md flex-col gap-12">
          <div className="text-center">
            <img className="mx-auto h-12 w-auto" src="/bargain.png" alt="" />
            <h1 className="mt-12 font-heading text-3xl font-bold">
              Create free account
            </h1>
          </div>

          <form action="#" method="POST">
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
                <FieldLabel htmlFor="name">Name</FieldLabel>
                <Input
                  type="text"
                  name="name"
                  id="name"
                  placeholder="Full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  type="email"
                  name="email"
                  id="email"
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="password">Password</FieldLabel>
                <Input
                  type="password"
                  name="password"
                  id="password"
                  placeholder="Password (min. 8 character)"
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </Field>

              <Field orientation="horizontal">
                <Checkbox
                  id="accept-terms"
                  name="remember-password"
                  checked={acceptedTerms}
                  onCheckedChange={(checked) => setAcceptedTerms(checked)}
                />
                <FieldLabel htmlFor="accept-terms" className="font-normal">
                  <span>
                    I agree to the{" "}
                    <span className="underline-offset-4 hover:underline">
                      Terms & Conditions
                    </span>
                  </span>
                </FieldLabel>
              </Field>

              <Field>
                <Button
                  type="submit"
                  size="lg"
                  disabled={!acceptedTerms || !email || !password || !name}
                  onClick={createUser}
                >
                  Sign up
                </Button>
                <FieldDescription className="text-center">
                  Already have an account?{" "}
                  <Link to="/auth/login" className="font-bold">
                    Login now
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
