import { InformationCircleIcon, XCircleIcon } from "@heroicons/react/24/outline";

function Label({
    type,
    text
}: {
    type: "info" | "danger";
    text: string
}) {
    if (type === "info") {
        return (
            <>
                <div className='text-sm max-md:text-xs flex gap-3 items-center bg-sky-100 w-fit py-1 px-3 rounded border border-sky-600 text-sky-600'>
                    <InformationCircleIcon className='h-5 flex-shrink-0' />
                    <p>{text}</p>
                </div>
            </>
        )
    }
    return (
        <>
            <div className='text-sm max-md:text-xs flex gap-3 items-center bg-red-100 w-fit py-1 px-3 rounded border border-red-600 text-red-600'>
                <XCircleIcon className='h-5 flex-shrink-0' />
                <p>{text}</p>
            </div>
        </>
    )
}

export default Label