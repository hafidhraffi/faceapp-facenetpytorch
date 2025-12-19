import { ChevronDownIcon, ChevronUpIcon, VideoCameraIcon, VideoCameraSlashIcon } from "@heroicons/react/24/outline";
import React, { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { getCameraPermission } from "~/context/CameraPermissionContext";
import { changeCamera, getCameraList, startCamera } from "~/utils/cameraUtils";

function VideoWithCanvas({
    videoRef,
    canvasRef,
    streamRef,
    currentStream,
    setCurrentStream
}: {
    videoRef: React.RefObject<HTMLVideoElement | null>;
    canvasRef: React.RefObject<HTMLCanvasElement | null>;
    streamRef: React.RefObject<MediaStream | null>;
    currentStream: MediaStream | null;
    setCurrentStream: React.Dispatch<React.SetStateAction<MediaStream | null>>;
}) {

    const [showCameraOptions, setShowCameraOptions] = useState<boolean>(false)
    const [cameraOptions, setCameraOptions] = useState<MediaDeviceInfo[]>()
    const cameraPermission = getCameraPermission()
    const menuRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setShowCameraOptions(false)
            }
        }

        document.addEventListener("mousedown", handleClickOutside)
        return () => {
            document.removeEventListener("mousedown", handleClickOutside)
        }
    }, [])

    async function onCameraOptionsClicked() {
        if (cameraPermission === "prompt") {
            startCamera(videoRef, streamRef, canvasRef, setCurrentStream)
        } else if (cameraPermission === "denied") {
            toast.error("Kamera tidak dapat diakses. Silakan klik ikon di sebelah URL untuk mengizinkan akses kamera.")
        } else {
            if (!showCameraOptions) {
                const options = await getCameraList()
                setCameraOptions(options)
            }
            setShowCameraOptions(!showCameraOptions)
        }
    }

    return (
        <div className='flex flex-col gap-2'>
            <div className='relative'>
                <div className='flex-shrink w-full max-w-[500px] max-lg:max-w-[400px] bg-gray-400 rounded -z-10 flex justify-center h-full absolute items-center'>
                    <VideoCameraSlashIcon className='h-20 text-white' />
                </div>
                <video ref={videoRef} className='w-[500px] max-lg:w-[400px] rounded' />
                <canvas
                    ref={canvasRef}
                    className="absolute rounded top-0 right-0"
                />
            </div>
            <div ref={menuRef} className='relative text-sm w-fit'>
                <div onClick={onCameraOptionsClicked} className={`${streamRef.current ? 'bg-gray-200' : 'bg-red-100 border border-red-600'} p-2 rounded cursor-pointer flex items-center gap-2`}>
                    {streamRef.current ?
                        <VideoCameraIcon className='h-7 max-md:h-5' /> :
                        <VideoCameraSlashIcon className='h-7 max-md:h-5' />
                    }
                    {currentStream &&
                        <p>{currentStream.getVideoTracks()[0].label}</p>
                    }
                    {
                        showCameraOptions ?
                            <ChevronUpIcon className='h-5 max-md:h-3' />
                            :
                            <ChevronDownIcon className='h-5 max-md:h-3' />
                    }
                </div>
                {
                    showCameraOptions && cameraOptions &&
                    <ul className='bg-white w-full min-w-[165px] py-1 border absolute rounded max-md:top-10 top-12 overflow-hidden z-20'>
                        {
                            cameraOptions.length < 1 || (cameraOptions.length === 1 && !cameraOptions[0].deviceId) ?
                                <li className='px-2 py-1'>Perangkat kamera tidak ditemukan.</li>
                                :
                                cameraOptions.map((option, index) => {
                                    return (
                                        <li
                                            onClick={() => {
                                                changeCamera(videoRef, canvasRef, streamRef, setCurrentStream, option.deviceId)
                                                setShowCameraOptions(false)
                                            }}
                                            key={index}
                                            className='px-2 py-1 hover:bg-gray-200 cursor-pointer'>
                                            {option.label}
                                        </li>
                                    )
                                })
                        }
                    </ul>
                }
            </div>
        </div>
    )
}

export default VideoWithCanvas