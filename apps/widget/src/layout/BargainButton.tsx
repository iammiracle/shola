import { h, Ref } from 'preact';

export const BARGAIN_ICON =
    'data:image/svg+xml,' +
    encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0f766e"/><path d="M17 19h17c7 0 12 4 12 10 0 4-2 7-6 8 5 2 8 5 8 10 0 6-5 10-13 10H17V19Zm8 7v8h8c3 0 5-1 5-4s-2-4-5-4h-8Zm0 15v9h9c4 0 6-2 6-5s-2-4-6-4h-9Z" fill="#fff"/></svg>'
    );

interface Props {
    onClick: () => void;
    expanded: boolean;
    controlsId: string;
    text?: string;
    subtitle?: string;
    buttonRef?: Ref<HTMLButtonElement>;
}

/** The "Try Bargain" call to action placed on the product page. */
export default function BargainButton({
    onClick,
    expanded,
    controlsId,
    text = 'Try Bargain',
    subtitle = 'Instant Chatbot - No Login Needed',
    buttonRef,
}: Props) {
    return (
        <div className="w-full">
            <button
                ref={buttonRef}
                type="button"
                onClick={(e) => {
                    // the button often sits inside the product <form>
                    e.preventDefault();
                    onClick();
                }}
                aria-haspopup="dialog"
                aria-expanded={expanded}
                aria-controls={controlsId}
                className="inline-flex items-center justify-center w-full px-[40px] h-[46px] text-[18px] font-bold text-white transition-all duration-300 bg-brand hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-strong cursor-pointer border-0 rounded-[3px]"
            >
                <img src={BARGAIN_ICON} alt="" className="mr-2 h-[20px] w-auto" />
                {text}
            </button>
            {subtitle && (
                <p className="mt-2 text-[16px] text-brand-strong font-semibold text-center">
                    {subtitle}
                </p>
            )}
        </div>
    );
}
