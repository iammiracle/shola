import { createFileRoute } from "@tanstack/react-router"

import Header from "@/features/marketing/header"

export const Route = createFileRoute("/_marketing/privacy-policy")({
  component: PrivacyPolicy,
})

function PrivacyPolicy() {
  return (
    <main className="w-full">
      <Header />
      <section className="bg-background py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl">
            <div className="mx-auto max-w-3xl">
              <h1 className="mt-6 w-full text-center font-heading text-4xl font-bold sm:text-5xl">
                Privacy Policy
              </h1>
            </div>

            <div className="mt-12 sm:mt-16">
              <img
                className="size-full object-cover"
                src="https://landingfoliocom.imgix.net/store/collection/clarity-blog/images/blog-content/3/cover.png"
                alt=""
              />
            </div>

            <div className="mt-12 grid grid-cols-1 gap-y-8 sm:mt-16 lg:grid-cols-12 lg:gap-x-16">
              <article className="policy-article lg:col-span-12">
                <p>
                  Welcome to our Privacy Policy, outlining how Bargain bot
                  (&apos;Bot&apos; or &apos;we&apos;) gathers, uses, and shares
                  your Personal Information when you engage with or make
                  purchases through the Bot.
                </p>
                <h2>Collection of Personal Information</h2>
                <p>
                  Upon your Bot trigger, we currently don&apos;t gather specific
                  data regarding your device, we only gather Bot interactions,
                  and essential purchase-related details. Additionally, when you
                  reach out to us for customer support, we may collect further
                  information. In this Privacy Policy, &apos;Personal
                  Information&apos; refers to any data that can uniquely
                  identify an individual, including the details listed below.
                  Review the list to understand what Personal Information we
                  collect and the reasons behind it.&quot;
                </p>
                <h3>Collection of Personal Information</h3>
                <ul>
                  <li>
                    We get conversations between your customers and the bot,
                    which will help our customers understand their own customers
                    better regarding a product.
                  </li>
                </ul>
                <h3>Customer Support Information</h3>
                <ul>
                  <li>
                    When you contact our support, we get your personal
                    informations like name, email address, mobile number and
                    chat history
                  </li>
                </ul>

                <h2>Minors</h2>
                <p>
                  The Bot is designed for users aged 13 and above. If we have
                  knowingly gathered Personal Information from minors. If you
                  are a parent or guardian and suspect that your child has
                  shared Personal Information with us, kindly reach out to us at
                  the provided address to request its removal.
                </p>
                <h2>Sharing Personal Information</h2>
                <p>
                  We do not disclose personal information. However, under
                  specific circumstances such as complying with legal
                  obligations or responding to valid requests like subpoenas or
                  search warrants, we may share your Personal Information. This
                  is done to uphold our rights and meet legal and regulatory
                  requirements.
                </p>
                <h2>Using Personal Information</h2>
                <p>
                  We utilize your Personal Information to deliver our services,
                  encompassing price negotiation with retailers and keeping you
                  informed about new products, services, and special offers.
                </p>
                <h2>Updates</h2>
                <p>
                  This Privacy Policy may be revised periodically to accommodate
                  practice changes, operational needs, or legal and regulatory
                  requirements.
                </p>

                <h2>Get In Touch</h2>
                <p>
                  If you have questions, wish to file a complaint, or seek
                  further details about our privacy practices, reach out to us
                  at{" "}
                  <a href="mailto:hello@trybargain.co">hello@trybargain.co</a>{" "}
                  via email
                </p>
              </article>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
