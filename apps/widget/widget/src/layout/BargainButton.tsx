import { h, Ref } from 'preact';

export const BARGAIN_ICON =
    'https://ik.imagekit.io/vpmuiyu4v/android-chrome-512x512.png?updatedAt=1705051809699';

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
