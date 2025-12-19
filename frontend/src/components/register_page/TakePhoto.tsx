import { TrashIcon } from "@heroicons/react/20/solid"
import { useEffect, useRef, useState } from "react"
import { faceapi } from "~/lib/faceApi"
import { startCamera, stopCamera } from "~/utils/cameraUtils"
import { startInterval, stopInterval } from "~/utils/intervalUtils"
import { clearCanvas, syncCanvasSize } from "~/utils/videoCanvasUtils"
import Label from "../Label"
import VideoWithCanvas from "../VideoWithCanvas"

function TakePhoto({
    capturedImages,
    setCapturedImages,
    handleSubmit,
    submitting
}: {
    capturedImages: string[]
    setCapturedImages: React.Dispatch<React.SetStateAction<string[]>>
    handleSubmit: () => void
    submitting: boolean
}) {
    const videoRef = useRef<HTMLVideoElement>(null)
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const intervalRef = useRef<boolean>(false)
    const streamRef = useRef<MediaStream>(null)
    const [currentStream, setCurrentStream] = useState<MediaStream | null>(null)
    const [takingPhoto, setTakingPhoto] = useState<boolean>(false)
    const [buttonDisabled, setButtonDisabled] = useState<boolean>(true)
    const [noFaceDetected, setNoFaceDetected] = useState<boolean>(false)
    const handleResize = () => {
        syncCanvasSize(videoRef, canvasRef)
        updateBoxThresholds()
    }
    const closestWidthRef = useRef<number>(0);
    const farthestWidthRef = useRef<number>(0);

    useEffect(() => {
        window.addEventListener("resize", handleResize)
        startCamera(videoRef, streamRef, canvasRef, setCurrentStream).then(() => {
            updateBoxThresholds()
            startInterval(intervalRef, intervalFn)
        })

        return () => {
            stopInterval(intervalRef)
            stopCamera(videoRef, canvasRef, streamRef, setCurrentStream)
            window.removeEventListener("resize", handleResize)
        }
    }, [])

    useEffect(() => {
        if (currentStream) {
            startInterval(intervalRef, intervalFn)
        } else {
            stopInterval(intervalRef)
        }
    }, [currentStream])

    function updateBoxThresholds() {
        if (!canvasRef.current) return;
        const canvasWidth = canvasRef.current.width;
        closestWidthRef.current = canvasWidth * 0.5;
        farthestWidthRef.current = canvasWidth * 0.3;
    };

    async function intervalFn() {
        const face = await faceapi.detectSingleFace(videoRef.current!)
        const closestWidth = closestWidthRef.current;
        const farthestWidth = farthestWidthRef.current;

        clearCanvas(canvasRef)

        if (face) {
            setNoFaceDetected(false)
            const box = face.box
            const drawBox = new faceapi.draw.DrawBox(
                box, box.width > closestWidth ?
                {
                    label: 'Terlalu dekat',
                    boxColor: '#fa1302',
                    drawLabelOptions: { fontSize: 20 },
                    lineWidth: 2
                }
                :
                box.width < farthestWidth ?
                    {
                        label: 'Terlalu jauh',
                        boxColor: '#fa1302',
                        drawLabelOptions: { fontSize: 20 },
                        lineWidth: 2
                    }
                    :
                    {
                        boxColor: '#9ca3af',
                        lineWidth: 2
                    }
            )
            drawBox.draw(canvasRef.current!)
            if (closestWidth >= box.width && box.width >= farthestWidth) {
                setButtonDisabled(false)
            } else {
                setButtonDisabled(true)
            }
        } else {
            setNoFaceDetected(true)
            setButtonDisabled(true)
        }
    }

    async function takePhoto() {
        setTakingPhoto(true)
        const canvas = document.createElement("canvas")
        canvas.width = videoRef.current!.videoWidth
        canvas.height = videoRef.current!.videoHeight
        const ctx = canvas.getContext("2d", { willReadFrequently: true })

        ctx!.drawImage(videoRef.current!, 0, 0, canvas.width, canvas.height)

        const face = await faceapi.detectSingleFace(canvas)

        const imageData = canvas.toDataURL("image/png")

        if (face) {
            setCapturedImages(prev => [...(prev ?? []), imageData])
        }
        setTakingPhoto(false)
    }

    return (
        <>
            <div className='mx-10 flex flex-col items-center'>
                <div className='flex flex-col gap-2 w-fit my-5'>
                    <Label type={"info"} text={"Ambil dua gambar wajah dengan ekspresi berbeda."} />
                    <Label type={"info"} text={"Pastikan untuk melepas kacamata, masker, dan topi untuk memudahkan pendeteksian wajah."} />
                </div>
                <div className='flex max-sm:flex-col max-sm:items-center justify-center max-sm:gap-5'>
                    <div className="flex justify-center items-center">
                        <VideoWithCanvas videoRef={videoRef} canvasRef={canvasRef} streamRef={streamRef} currentStream={currentStream} setCurrentStream={setCurrentStream} />
                        <div className="absolute" hidden={!noFaceDetected}>
                            <Label type={"danger"} text={"Tidak ada wajah yang terdeteksi."} />
                        </div>
                    </div>
                    <div className='flex sm:flex-col gap-5 flex-shrink-0'>
                        {
                            capturedImages &&
                            capturedImages.map((_, index) => (
                                <div key={index} className='relative flex gap-1 sm:ml-5'>
                                    <img key={index} src={capturedImages[index]} className='h-20 max-sm:h-16 rounded w-fit object-contain' />
                                    {
                                        capturedImages?.[index] &&
                                        <TrashIcon onClick={() => {
                                            setCapturedImages((prev) => prev ? prev.filter((_, i) => i !== index) : prev)
                                        }} className='absolute right-0 h-6 text-red-500 cursor-pointer active:scale-95 bg-white rounded-bl' />
                                    }
                                </div>
                            ))
                        }
                    </div>
                </div>
                <div className='flex justify-center mt-5'>
                    {
                        capturedImages.length < 2 ?
                            <button disabled={buttonDisabled || takingPhoto} onClick={takePhoto} className='bg-black hover:bg-gray-700 px-3 text-white w-fit h-10 flex items-center rounded cursor-pointer active:scale-95 disabled:bg-gray-400 disabled:cursor-not-allowed'>
                                {takingPhoto ? <span className="loader h-6"></span> : 'Ambil gambar'}
                            </button>
                            :
                            <button
                                onClick={handleSubmit}
                                className='bg-black hover:bg-gray-700 px-3 text-white w-fit h-10 flex items-center rounded cursor-pointer active:scale-95 disabled:bg-gray-400 disabled:cursor-not-allowed'
                                disabled={submitting}>
                                {submitting ? <span className="loader h-6"></span> : 'Simpan'}
                            </button>
                    }
                </div>
            </div>
        </>
    )
}

export default TakePhoto