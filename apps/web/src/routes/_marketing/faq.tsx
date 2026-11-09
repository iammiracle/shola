import { createFileRoute } from "@tanstack/react-router"

import Header from "@/features/marketing/header"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

export const Route = createFileRoute("/_marketing/faq")({
  component: FAQs,
})

const faqs = [
  {
    question: "01. What is Bargain & How does it negotiate?",
    answer: (
      <>
        Bargain is a negotiation chatbot. It uses a smart AI algorithm to engage
        users in a one-on-one discussion about price on the product page. The
        quickest way to see what bargain is capable of is negotiating on our{" "}
        <span className="font-medium">demo</span> page for yourself.
      </>
    ),
  },
  {
    question: "02. How much does Bargain cost?",
    answer:
      "Bargain is not free, and we have created a one time plan which is cheap for you to try it out and it is non-refundable.",
  },
  {
    question: "03. Why would I use Bargain?",
    answer:
      "Bargain is a personalised negotiation, a back-and-forth between customers and the user. As well as users getting a personalised deal in a fun and creative way.",
  },
  {
    question: "04. Does Bargain have to appear on all of my products?",
    answer:
      "No, it only shows on the product which has a rule defined and the rule is active.",
  },
  {
    question: "05. Is there any risk when using Bargain?",
    answer: "No risk all",
  },
]

function FAQs() {
  return (
    <main>
      <Header />
      <section className="bg-muted py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="font-heading text-3xl font-bold sm:text-4xl xl:text-5xl">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="mx-auto mt-10 max-w-5xl sm:mt-20">
            {/* Every answer starts open, like the old static list. */}
            <Accordion multiple defaultValue={faqs.map((faq) => faq.question)}>
              {faqs.map((faq) => (
                <AccordionItem key={faq.question} value={faq.question}>
                  <AccordionTrigger className="py-6 font-heading text-2xl font-bold">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-lg text-muted-foreground">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>
    </main>
  )
}
