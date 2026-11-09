import {
  CaretCircleLeftIcon,
  DotsThreeVerticalIcon,
  PaperPlaneRightIcon,
} from "@phosphor-icons/react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageHeader,
} from "@/components/ui/message"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller"
import type { BargainSession } from "@/features/dashboard/store/types"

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
    <div className="flex size-full min-w-0 flex-col">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <div className="flex items-center gap-4">
          <img
            className="hidden h-8 w-auto md:block"
            height={32}
            width={92}
            src="https://ik.imagekit.io/vpmuiyu4v/bargain.png?updatedAt=1705056165488"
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
                              src="https://ik.imagekit.io/vpmuiyu4v/android-chrome-512x512.png?updatedAt=1705051809699"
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

      <div className="border-t p-2">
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
