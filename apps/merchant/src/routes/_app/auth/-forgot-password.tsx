// import { useState } from "react"
// import { Link, createFileRoute, useNavigate } from "@tanstack/react-router"
// 
// import { Button } from "@workspace/ui/components/button"
// import {
//   Field,
//   FieldDescription,
//   FieldGroup,
//   FieldLabel,
// } from "@workspace/ui/components/field"
// import { Input } from "@workspace/ui/components/input"
// import { Spinner } from "@workspace/ui/components/spinner"
// import notification from "@/features/merchant/components/notification"
// import { tokenSearch } from "@/features/merchant/search"
// import { useAuthStore } from "@/features/merchant/store/auth.store"
// 
// export const Route = createFileRoute("/_app/auth/forgot-password")({
//   validateSearch: tokenSearch,
//   head: () => ({ meta: [{ title: "Shola / Forgot Password" }] }),
//   component: ResetPassword,
// })
// 
// function ResetPassword() {
//   const { token } = Route.useSearch()
//   const navigate = useNavigate()
//   const requestPasswordReset = useAuthStore(
//     (state) => state.requestPasswordReset
//   )
//   const completeResetPassword = useAuthStore(
//     (state) => state.completeResetPassword
//   )
// 
//   const [email, setEmail] = useState("")
//   const [password, setPassword] = useState("")
//   const [loading, setLoading] = useState(false)
// 
//   const requestReset = (ev: React.MouseEvent) => {
//     ev.preventDefault()
//     setLoading(true)
//     requestPasswordReset(email)
//       .then((res) => {
//         if (res?.success) {
//           notification({
//             message: "Password reset link sent successfully.",
//             status: "success",
//           })
//           void navigate({ to: "/auth/login" })
//         } else {
//           notification({
//             message: "Error requesting link. Please try again.",
//             status: "error",
//           })
//         }
//       })
//       .catch((error: Error) => {
//         console.error("error", error)
//         notification({
//           message: error?.message ?? "Error requesting link. Please try again.",
//           status: "error",
//         })
//       })
//       .finally(() => {
//         setLoading(false)
//       })
//   }
// 
//   const saveNewPass = (ev: React.MouseEvent) => {
//     ev.preventDefault()
//     setLoading(true)
//     completeResetPassword(token, password)
//       .then((res) => {
//         if (res?.success) {
//           notification({
//             message: "Password reset successfully.",
//             status: "success",
//           })
//           void navigate({ to: "/auth/login" })
//         } else {
//           notification({
//             message: "Error resetting password. Please try again.",
//             status: "error",
//           })
//         }
//       })
//       .catch((error: Error) => {
//         console.error("error", error)
//         notification({
//           message:
//             error?.message ?? "Error resetting password. Please try again.",
//           status: "error",
//         })
//       })
//       .finally(() => {
//         setLoading(false)
//       })
//   }
// 
//   return (
//     <section className="bg-background py-8 sm:py-10 lg:py-12">
//       <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
//         <div className="mx-auto flex max-w-md flex-col gap-8">
//           <div className="text-center">
//             <img className="mx-auto h-12 w-auto" src="/shola-logo.svg" alt="" />
//             <h1 className="mt-12 font-heading text-3xl font-bold">
//               Reset Password
//             </h1>
//             <p className="mt-4 text-sm font-medium text-muted-foreground">
//               {token ? "Enter your new password" : "Enter your email address"}
//             </p>
//           </div>
// 
//           <form>
//             <FieldGroup>
//               {token ? (
//                 <>
//                   <Field>
//                     <FieldLabel htmlFor="password">New Password</FieldLabel>
//                     <Input
//                       onChange={(e) => setPassword(e.target.value)}
//                       type="password"
//                       name="password"
//                       id="password"
//                       minLength={8}
//                       placeholder="New Password (min. 8 characters)"
//                       value={password}
//                     />
//                   </Field>
//                   <Field>
//                     <Button
//                       onClick={saveNewPass}
//                       disabled={loading}
//                       type="submit"
//                       size="lg"
//                     >
//                       {loading && <Spinner data-icon="inline-start" />}
//                       Save New Password
//                     </Button>
//                   </Field>
//                 </>
//               ) : (
//                 <>
//                   <Field>
//                     <FieldLabel htmlFor="email">Email</FieldLabel>
//                     <Input
//                       onChange={(e) => setEmail(e.target.value)}
//                       type="email"
//                       name="email"
//                       id="email"
//                       placeholder="Email address"
//                       value={email}
//                     />
//                   </Field>
//                   <Field>
//                     <Button
//                       onClick={requestReset}
//                       type="submit"
//                       disabled={loading}
//                       size="lg"
//                     >
//                       {loading && <Spinner data-icon="inline-start" />}
//                       Request Reset Password
//                     </Button>
//                   </Field>
//                 </>
//               )}
//               <FieldDescription className="text-center">
//                 Remember Password? <Link to="/auth/login">Login</Link>
//               </FieldDescription>
//             </FieldGroup>
//           </form>
//         </div>
//       </div>
//     </section>
//   )
// }
