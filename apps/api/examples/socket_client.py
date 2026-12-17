"""Command-line bargaining chat over Socket.IO (chat contract v1).

Needs the client extra:
    pip install "python-socketio[asyncio_client]"

    python examples/socket_client.py --url http://localhost:8000 --store <store_slug> --product <product_id> \
        "Hi, can you do 70?" "How about 80?" "OK, 85 then"

Each argument is sent as a shopper message. When the server asks for confirmation the client confirms
(or rejects with --reject). --resume <session_slug> prints the stored conversation instead.
"""
import argparse
import asyncio
import sys

import socketio


async def main(args) -> int:
    sio = socketio.AsyncClient()
    events: asyncio.Queue = asyncio.Queue()

    for name in (
        "session_started",
        "session_state",
        "message_received",
        "ai_response_complete",
        "deal_confirmation_required",
        "session_ended",
        "error",
    ):
        sio.on(
            f"bargain:{name}",
            (lambda n: (lambda data: events.put_nowait((n, data))))(name),
        )
    sio.on("bargain:ai_chunk", lambda data: print(data["chunk"], end="", flush=True))

    async def wait_for(*names):
        while True:
            name, data = await asyncio.wait_for(events.get(), timeout=args.timeout)
            if name == "error":
                raise RuntimeError(data.get("error"))
            if name in names:
                return name, data

    await sio.connect(args.url, transports=["websocket"])
    try:
        if args.resume:
            await sio.emit(
                "bargain:resume", {"storeSlug": args.store, "sessionId": args.resume}
            )
            _, state = await wait_for("session_state")
            for m in state["messages"]:
                print(f"{m['role']:>9}: {m['content']}")
            print(
                f"status={state['status']} currentOffer={state['currentOffer']} finalPrice={state.get('finalPrice')}"
            )
            return 0

        await sio.emit(
            "bargain:start",
            {
                "storeSlug": args.store,
                "productId": args.product,
                "variantId": args.variant,
            },
        )
        _, started = await wait_for("session_started")
        session_id = started["sessionId"]
        product = started["product"]
        print(
            f"session {session_id}: {product['title']} at {product['listPrice']} {product['currency']}"
        )
        print(f"    Shola: {started['welcomeMessage']}")

        for message in args.messages:
            print(f"  shopper: {message}")
            await sio.emit(
                "bargain:message", {"sessionId": session_id, "message": message}
            )
            print("    Shola: ", end="")
            _, done = await wait_for("ai_response_complete")
            print(
                f"\n           [status={done['status']} offer={done['currentOffer']}]"
            )
            if done["status"] == "pending_confirmation":
                await wait_for("deal_confirmation_required")
                event = "bargain:reject_deal" if args.reject else "bargain:confirm_deal"
                print(f"  shopper presses {'No deal' if args.reject else 'Deal'}")
                await sio.emit(event, {"sessionId": session_id})
                print("    Shola: ", end="")
                _, done = await wait_for("ai_response_complete")
                print()
            if done["status"] in ("agreed", "failed", "cancelled"):
                _, ended = await wait_for("session_ended")
                print(f"session ended: {ended}")
                return 0
        await sio.emit("bargain:cancel", {"sessionId": session_id})
        _, ended = await wait_for("session_ended")
        print(f"session ended: {ended}")
        return 0
    finally:
        await sio.disconnect()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    parser.add_argument("--url", default="http://localhost:8000")
    parser.add_argument("--store", required=True, help="store slug")
    parser.add_argument("--product", help="product id (from the store's pricing rule)")
    parser.add_argument("--variant", help="variant id")
    parser.add_argument(
        "--resume", metavar="SESSION", help="print an existing session instead"
    )
    parser.add_argument(
        "--reject", action="store_true", help="press 'No deal' instead of 'Deal'"
    )
    parser.add_argument("--timeout", type=float, default=60)
    parser.add_argument("messages", nargs="*")
    parsed = parser.parse_args()
    if not parsed.resume and not parsed.product:
        parser.error("--product is required unless --resume is given")
    sys.exit(asyncio.run(main(parsed)))
