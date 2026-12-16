import {
  CaretCircleLeftIcon,
  DotsThreeVerticalIcon,
  PaperPlaneRightIcon,
} from "@phosphor-icons/react"

import { Avatar, AvatarFallback, AvatarImage } from "@workspace/ui/components/avatar"
import { Bubble, BubbleContent } from "@workspace/ui/components/bubble"
import { Button } from "@workspace/ui/components/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@workspace/ui/components/input-group"
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageHeader,
} from "@workspace/ui/components/message"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@workspace/ui/components/message-scroller"
import type { BargainSession } from "@/features/merchant/store/types"

/** Read-only transcript of one bargain session. */
export function Chat({
  session,
  removeCurrent,
}: {
  session: BargainSession | null
  removeCurrent: () => void
}) {
  if (!session) return <div className="flex size-full flex-col" />

  return (
    <div className="flex size-full min-h-0 min-w-0 flex-col overflow-hidden">
      <div className="flex shrink-0 items-center justify-between border-b px-4 py-3">
        <div className="flex items-center gap-4">
          <img
            className="hidden h-8 w-auto md:block"
            height={32}
            width={92}
            src="/shola-logo.svg"
            alt=""
          />
          <Button
            variant="ghost"
            size="icon-lg"
            className="md:hidden"
            onClick={() => removeCurrent()}
            aria-label="Back to sessions"
          >
            <CaretCircleLeftIcon className="rtl:rotate-180" />
          </Button>
        </div>
        <Button variant="outline" size="icon-lg" aria-label="More">
          <DotsThreeVerticalIcon />
        </Button>
      </div>

      {/* Keyed so each session opens at its latest message. */}
      <MessageScrollerProvider key={session.id} defaultScrollPosition="end">
        <MessageScroller className="min-h-0 flex-1">
          <MessageScrollerViewport>
            <MessageScrollerContent className="p-3 py-8">
              {session?.chats.slice(3)?.map((message, i) => {
                const isVisitor = message?.role === "user"
                return (
                  <MessageScrollerItem key={i} messageId={String(i)}>
                    <Message align={isVisitor ? "end" : "start"}>
                      {!isVisitor && (
                        <MessageAvatar>
                          <Avatar>
                            <AvatarImage
                              src="/icon-b.png"
                              alt=""
                            />
                            <AvatarFallback>B</AvatarFallback>
                          </Avatar>
                        </MessageAvatar>
                      )}
                      <MessageContent className="max-w-[500px]">
                        <MessageHeader className="capitalize">
                          {isVisitor ? "Visitor" : message?.role}
                        </MessageHeader>
                        <Bubble
                          variant={isVisitor ? "default" : "outline"}
                          align={isVisitor ? "end" : "start"}
                        >
                          <BubbleContent>{message?.content}</BubbleContent>
                        </Bubble>
                      </MessageContent>
                    </Message>
                  </MessageScrollerItem>
                )
              })}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton />
        </MessageScroller>
      </MessageScrollerProvider>

      <div className="shrink-0 border-t p-2">
        <InputGroup>
          <InputGroupInput
            placeholder={`Negotiation between Visitor and Bot based on ${
              session?.rule?.name ?? ""
            } Rule`}
            readOnly
            disabled
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton disabled size="icon-sm" aria-label="Send">
              <PaperPlaneRightIcon className="rtl:rotate-180" />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </div>
    </div>
  )
}
