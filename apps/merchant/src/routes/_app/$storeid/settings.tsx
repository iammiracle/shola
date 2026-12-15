import { useEffect, useState } from "react"
import { createFileRoute, useNavigate } from "@tanstack/react-router"

import { Button } from "@workspace/ui/components/button"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@workspace/ui/components/input-group"
import { Spinner } from "@workspace/ui/components/spinner"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@workspace/ui/components/tabs"
import notification from "@/features/merchant/components/notification"
import { useAuthStore } from "@/features/merchant/store/auth.store"
import { useStoreStore } from "@/features/merchant/store/store.store"
import { useStoreGuard } from "@/features/merchant/use-store-guard"

const TABS = ["profile", "store", "password", "team", "plan"] as const
type SettingsTab = (typeof TABS)[number]

export const Route = createFileRoute("/_app/$storeid/settings")({
  validateSearch: (search: Record<string, unknown>): { tab?: SettingsTab } =>
    TABS.includes(search.tab as SettingsTab)
      ? { tab: search.tab as SettingsTab }
      : {},
  head: () => ({ meta: [{ title: "Bargain / Settings" }] }),
  component: Settings,
})

function Settings() {
  const { storeid } = Route.useParams()
  const { tab: activeTab } = Route.useSearch()
  const navigate = useNavigate({ from: Route.fullPath })
  useStoreGuard(storeid, { strict: true })

  const storeDetails = useStoreStore((state) => state.storeDetails)
  const updateStoreName = useStoreStore((state) => state.updateStoreName)
  const user_data = useAuthStore((state) => state.user_data)
  const editProfile = useAuthStore((state) => state.editProfile)

  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [emailAddress, setEmailAddress] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user_data) {
      setFirstName(user_data?.data?.data?.first_name ?? "")
      setLastName(user_data?.data?.data?.last_name ?? "")
      setEmailAddress(user_data?.data?.data?.email ?? "")
    }
  }, [user_data])

  const updateProfile = (e: React.MouseEvent) => {
    e.preventDefault()
    setLoading(true)
    editProfile({
      first_name: firstName,
      last_name: lastName,
      email: emailAddress,
    })
      .then(() => {
        notification({
          message: "Profile updated successfully.",
          status: "success",
        })
      })
      .catch((error: Error) => {
        console.error(error)
        notification({
          message:
            error?.message ?? "Error updating profile. Please try again.",
          status: "error",
        })
      })
      .finally(() => {
        setLoading(false)
      })
  }

  const updateStore = (e: React.MouseEvent) => {
    e.preventDefault()
    if (!storeDetails) return
    setLoading(true)
    updateStoreName(storeDetails[0]?.slug, storeDetails[0]?.name)
      .then(() => {
        notification({
          message: "Store updated successfully.",
          status: "success",
        })
      })
      .catch((error: Error) => {
        console.error(error)
        notification({
          message: error?.message ?? "Error updating store. Please try again.",
          status: "error",
        })
      })
      .finally(() => {
        setLoading(false)
      })
  }

  return (
    <div className="py-6">
      <div className="mx-auto px-4 sm:px-6 md:px-8">
        <h1 className="font-heading text-2xl font-bold">Settings</h1>
      </div>

      <div className="mx-auto mt-8 px-4 sm:px-6 md:px-8">
        {/* No tab in the URL = no panel, as before. */}
        <Tabs
          value={activeTab ?? null}
          onValueChange={(value) =>
            void navigate({ search: { tab: value as SettingsTab } })
          }
        >
          <TabsList variant="line">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="store">Store</TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="max-w-3xl pt-6">
            <form action="#" method="POST">
              <FieldSet>
                <FieldLegend>Profile</FieldLegend>
                <FieldDescription>
                  Manage your personal details and settings here.
                </FieldDescription>
                <FieldGroup className="mt-6">
                  <Field className="sm:grid sm:grid-cols-3 sm:items-start sm:gap-5">
                    <FieldContent>
                      <FieldLabel htmlFor="first_name">
                        First & Last Name
                      </FieldLabel>
                    </FieldContent>
                    <div className="grid w-full grid-cols-1 gap-4 sm:col-span-2 sm:grid-cols-2">
                      <Input
                        type="text"
                        name="first_name"
                        id="first_name"
                        aria-label="First name"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                      />
                      <Input
                        type="text"
                        name="last_name"
                        id="last_name"
                        aria-label="Last name"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                      />
                    </div>
                  </Field>
                  <Field className="sm:grid sm:grid-cols-3 sm:items-start sm:gap-5">
                    <FieldContent>
                      <FieldLabel htmlFor="email">Email Address</FieldLabel>
                    </FieldContent>
                    <Input
                      className="sm:col-span-2"
                      type="email"
                      name="email"
                      id="email"
                      value={emailAddress}
                      readOnly
                      onChange={(e) => setEmailAddress(e.target.value)}
                    />
                  </Field>
                  <Field orientation="horizontal">
                    <Button
                      type="submit"
                      size="lg"
                      onClick={updateProfile}
                      disabled={loading}
                    >
                      {loading && <Spinner data-icon="inline-start" />}
                      Update
                    </Button>
                  </Field>
                </FieldGroup>
              </FieldSet>
            </form>
          </TabsContent>

          <TabsContent value="store" className="max-w-3xl pt-6">
            <FieldSet>
              <FieldLegend>Store</FieldLegend>
              <FieldDescription>
                Manage your store details and settings here.
              </FieldDescription>
              {storeDetails && (
                <form action="#" method="POST" className="mt-6">
                  <FieldGroup>
                    <Field
                      className="sm:grid sm:grid-cols-3 sm:items-start sm:gap-5"
                      data-disabled
                    >
                      <FieldContent>
                        <FieldLabel htmlFor="store-name">Store Name</FieldLabel>
                      </FieldContent>
                      <Input
                        className="sm:col-span-2"
                        type="text"
                        name="store-name"
                        id="store-name"
                        value={storeDetails[0]?.name ?? ""}
                        readOnly
                        disabled
                      />
                    </Field>
                    <Field
                      className="sm:grid sm:grid-cols-3 sm:items-start sm:gap-5"
                      data-disabled
                    >
                      <FieldContent>
                        <FieldLabel htmlFor="store-type">Store Type</FieldLabel>
                      </FieldContent>
                      <Input
                        className="sm:col-span-2"
                        type="text"
                        name="store-type"
                        id="store-type"
                        readOnly
                        disabled
                        value={storeDetails[0]?.type ?? ""}
                      />
                    </Field>
                    <Field
                      className="sm:grid sm:grid-cols-3 sm:items-start sm:gap-5"
                      data-disabled
                    >
                      <FieldContent>
                        <FieldLabel htmlFor="website">Website</FieldLabel>
                      </FieldContent>
                      <InputGroup className="sm:col-span-2">
                        <InputGroupAddon>
                          <InputGroupText>https://</InputGroupText>
                        </InputGroupAddon>
                        <InputGroupInput
                          type="url"
                          name="website"
                          id="website"
                          readOnly
                          disabled
                          value={storeDetails[0]?.url ?? ""}
                        />
                      </InputGroup>
                    </Field>
                    <Field orientation="horizontal">
                      <Button
                        type="submit"
                        size="lg"
                        onClick={updateStore}
                        disabled
                      >
                        Update
                      </Button>
                    </Field>
                  </FieldGroup>
                </form>
              )}
            </FieldSet>
          </TabsContent>

          <TabsContent value="password" />
          <TabsContent value="team" />
          <TabsContent value="plan" />
        </Tabs>
      </div>
    </div>
  )
}
