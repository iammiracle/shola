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
import notification from "@/features/dashboard/components/notification"
import { useAuthStore } from "@/features/dashboard/store/auth.store"

export const Route = createFileRoute("/_dashboard/auth/signup")({
  head: () => ({ meta: [{ title: "Bargain / Sign up" }] }),
  component: Signup,
})

function Signup() {
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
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
    const body = {
      first_name: firstName,
      last_name: lastName,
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
        setFirstName("")
        setLastName("")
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
      void navigate({ to: "/dashboard", replace: true })
    }
  }, [user_data, navigate])

  if (user_data) return null

  return (
    <section className="bg-background py-8 sm:py-10 lg:py-12">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-md flex-col gap-12">
          <div className="text-center">
            <img
              className="mx-auto h-12 w-auto"
              src="https://landingfoliocom.imgix.net/store/collection/clarity-dashboard/images/logo-symbol.svg"
              alt=""
            />
            <h1 className="mt-12 font-heading text-3xl font-bold">
              Create free account
            </h1>
            <p className="mt-4 text-sm font-medium text-muted-foreground">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Turpis
              morbi pulvinar venenatis non.
            </p>
          </div>

          <form action="#" method="POST">
            <FieldGroup>
              <Field>
                <Button type="button" variant="outline" size="lg">
                  <img
                    data-icon="inline-start"
                    src="https://landingfoliocom.imgix.net/store/collection/clarity-dashboard/images/previews/sign-in/1/google-logo.svg"
                    alt=""
                  />
                  Sign up with Google
                </Button>
              </Field>

              <FieldSeparator>or</FieldSeparator>

              <Field>
                <FieldLabel htmlFor="first_name">First Name</FieldLabel>
                <Input
                  type="text"
                  name="first_name"
                  id="first_name"
                  placeholder="First Name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="last_name">Last Name</FieldLabel>
                <Input
                  type="text"
                  name="last_name"
                  id="last_name"
                  placeholder="Last Name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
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
                  disabled={
                    !acceptedTerms ||
                    !email ||
                    !password ||
                    !firstName ||
                    !lastName
                  }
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
