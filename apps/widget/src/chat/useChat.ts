import { useEffect, useState } from 'preact/hooks';
import type { ChatController, ChatState } from './controller';

/** Subscribe a component to a ChatController's state. */
export function useChat(controller: ChatController): ChatState {
    const [state, setState] = useState(controller.state);
    useEffect(() => {
        setState(controller.state);
        return controller.subscribe(setState);
    }, [controller]);
    return state;
}
