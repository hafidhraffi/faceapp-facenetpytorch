import { createFileRoute } from '@tanstack/react-router'
import { FaceSmileIcon } from '@heroicons/react/24/outline'
import { useEffect, useRef, useState } from 'react'
import { faceapi } from '~/lib/faceApi'
import { useMutation } from '@tanstack/react-query'
import { startCamera, stopCamera } from '~/utils/cameraUtils'
import { startInterval, stopInterval } from '~/utils/intervalUtils'
import { syncCanvasSize, clearCanvas } from '~/utils/videoCanvasUtils'
import { MatchResultStateType, MatchResultType } from '~/types/matchType'
import Label from '~/components/Label'
import VideoWithCanvas from '~/components/VideoWithCanvas'
import api from '~/utils/api'

export const Route = createFileRoute('/_layout/')({
  component: HomePage,
})

function HomePage() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const intervalRef = useRef<boolean>(false)
  const streamRef = useRef<MediaStream>(null)
  const [currentStream, setCurrentStream] = useState<MediaStream | null>(null)
  const [matchResult, setmatchResult] = useState<MatchResultStateType>()
  const [takingPhoto, setTakingPhoto] = useState<boolean>(false)
  const [buttonDisabled, setButtonDisabled] = useState<boolean>(true)
  const [noFaceDetected, setNoFaceDetected] = useState<boolean>(false)
  const [capturedImage, setCapturedImage] = useState<string | null>(null)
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

  // async function intervalFn() {
  //   const face = await faceapi.detectSingleFace(videoRef.current!).withFaceLandmarks().withFaceDescriptor()

  //   clearCanvas(canvasRef)

  //   if (face) {
  //     const box = face.detection.box
  //     const drawBox = new faceapi.draw.DrawBox(box, { boxColor: '#9ca3af', lineWidth: 2 })
  //     drawBox.draw(canvasRef.current!)

  //     const matchData = await matchDescriptor.mutateAsync(Array.from(face.descriptor))
  //     if (matchData.result.length > 0) {
  //       const user = matchData.result[0];

  //       const lastAttendance = user.lastAttendanceTime ? new Date(user.lastAttendanceTime) : null;
  //       const matchTime = new Date(matchData.time)

  //       if (lastAttendance && lastAttendance.toLocaleDateString("id-ID") === matchTime.toLocaleDateString("id-ID")) {
  //         setmatchResult({
  //           result: matchData.result,
  //           time: lastAttendance,
  //           status: "marked"
  //         });
  //       } else {
  //         await markAttendance.mutateAsync(user.userId);
  //         setmatchResult({
  //           ...matchData,
  //           status: "new"
  //         });
  //       }
  //     }

  //   }
  // }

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
      setCapturedImage(imageData)
      stopInterval(intervalRef)
      stopCamera(videoRef, canvasRef, streamRef, setCurrentStream)
      window.removeEventListener("resize", handleResize)
    }
    setTakingPhoto(false)
  }

  function clearPhoto() {
    if (matchResult) {
      setmatchResult(undefined)
    }
    setCapturedImage(null)
    window.addEventListener("resize", handleResize)
    startCamera(videoRef, streamRef, canvasRef, setCurrentStream).then(() => {
      updateBoxThresholds()
      startInterval(intervalRef, intervalFn)
    })
  }

  const matchImage = useMutation({
    mutationFn: async (data: { image: string }) => {
      const res = await api.post('/api/best-match', data)
      console.log(res)
      return res.data
    },
    onError: (error) => {
      console.error(error)
    },
    onSuccess: async (data: MatchResultType) => {
      console.log(data)
      if (data.result) {
        const user = data.result;

        const lastAttendance = user.last_attendance_time ? new Date(user.last_attendance_time) : null;
        const matchTime = new Date(data.time)

        if (lastAttendance && lastAttendance.toLocaleDateString("id-ID") === matchTime.toLocaleDateString("id-ID")) {
          setmatchResult({
            result: data.result,
            time: lastAttendance,
            crop_img: data.crop_img,
            status: "marked"
          });
        } else {
          console.log("YTEAHAH")
          await markAttendance.mutateAsync({ userId: user.user_id });
          setmatchResult({
            ...data,
            status: "new"
          });
        }
      } else {
        setmatchResult({
          ...data,
          status: "noMatch"
        })
      }
    },
  })

  const markAttendance = useMutation({
    mutationFn: async (data: { userId: number }) => {
      const res = await api.patch('/api/mark-attendance', data)
      console.log(res)
      return res.data
    },
    onError: (error) => {
      console.error(error)
    }
  })

  return (
    <>
      <div className='flex items-center gap-1 h-6 absolute left-0 top-0 mt-10 ml-10'>
        <FaceSmileIcon className='h-6' />
        <label className='text-lg'>Pengenalan wajah</label>
      </div>
      <div className='mx-10 my-5 flex flex-col gap-5 items-center'>
        <Label type={"info"} text='Pastikan untuk melepas kacamata, masker, dan topi untuk memudahkan pendeteksian dan pengenalan wajah.' />
        <div className='flex max-lg:flex-col max-lg:gap-5 justify-evenly items-center h-full w-full'>
          {
            capturedImage &&
            <div>
              <img className='w-[500px] max-lg:w-[400px] rounded' src={capturedImage} />
            </div>
          }
          <div className={`${capturedImage ? "hidden" : "flex"} justify-center items-center`}>
            <VideoWithCanvas videoRef={videoRef} canvasRef={canvasRef} streamRef={streamRef} currentStream={currentStream} setCurrentStream={setCurrentStream} />
            <div className="absolute" hidden={!noFaceDetected}>
              <Label type={"danger"} text={"Tidak ada wajah yang terdeteksi."} />
            </div>
          </div>
          {
            matchResult &&
            (
              matchResult.status === "new" ?
                <div className='flex flex-col max-md:gap-1 gap-3 border-green-500 border-2 max-lg:p-3 p-5 rounded bg-green-50 w-full max-w-[400px]'>
                  <p className='text-3xl max-lg:text-xl max-md:text-lg max-sm:text-base font-bold'>Selamat datang,</p>
                  <p className='text-3xl max-lg:text-xl max-md:text-lg max-sm:text-base font-bold'>{matchResult.result.name}</p>
                  <p className='text-xl max-lg:text-lg max-md:text-base max-sm:text-sm font-bold max-md:mb-3 mb-5'>{matchResult.result.email}</p>
                  <p className='text-xl max-lg:text-lg max-md:text-base max-sm:text-sm'>Waktu kedatangan: {matchResult.time.toLocaleString("id-ID", { hour12: false })}</p>
                </div>
                : matchResult.status === "marked" ?
                  <>
                    <div className='flex flex-col max-md:gap-1 gap-3 border-sky-500 border-2 max-lg:p-3 p-5 rounded bg-sky-50 w-full max-w-[400px]'>
                      <p className='text-3xl max-lg:text-xl max-md:text-lg max-sm:text-base font-bold'>{matchResult.result.name}</p>
                      <p className='text-xl max-lg:text-lg max-md:text-base max-sm:text-sm font-bold max-md:mb-3 mb-5'>{matchResult.result.email}</p>
                      <p className='text-xl max-lg:text-lg max-md:text-base max-sm:text-sm'>Anda sudah hadir hari ini pada: {matchResult.time.toLocaleString("id-ID", { hour12: false })}</p>
                    </div>
                    {/* <img src={matchResult.crop_img} /> */}
                  </>
                  :
                  <div className='flex flex-col max-md:gap-1 gap-3 border-red-500 border-2 max-lg:p-3 p-5 rounded bg-red-50 w-full max-w-[400px]'>
                    <p className='text-3xl max-lg:text-xl max-md:text-lg max-sm:text-base font-bold'>Tidak ada kecocokan yang ditemukan.</p>
                    <p className='text-xl max-lg:text-lg max-md:text-base max-sm:text-sm font-bold max-md:mb-3 mb-5'>...</p>
                    <p className='text-xl max-lg:text-lg max-md:text-base max-sm:text-sm'>Waktu kedatangan: ...</p>
                  </div>
            )
          }
          {
            !matchResult &&
            <div className='flex flex-col max-md:gap-1 gap-3 border-gray-400 border-2 max-lg:p-3 p-5 rounded bg-gray-100 w-full max-w-[400px]'>
              <p className='text-3xl max-lg:text-xl max-md:text-lg max-sm:text-base font-bold'>...</p>
              <p className='text-xl max-lg:text-lg max-md:text-base max-sm:text-sm font-bold max-md:mb-3 mb-5'>...</p>
              <p className='text-xl max-lg:text-lg max-md:text-base max-sm:text-sm'>Waktu kedatangan: ...</p>
            </div>
          }
        </div>
        <div className='flex justify-center mt-5'>
          {
            !capturedImage ?
              <button disabled={buttonDisabled || takingPhoto} onClick={takePhoto} className='bg-black hover:bg-gray-700 px-3 text-white w-fit h-10 flex items-center rounded cursor-pointer active:scale-95 disabled:bg-gray-400 disabled:cursor-not-allowed'>
                {takingPhoto ? <span className="loader h-6"></span> : 'Ambil gambar'}
              </button>
              :
              <div className='flex gap-5'>
                <button
                  onClick={clearPhoto}
                  className='bg-white py-6 hover:bg-gray-100 px-3 text-red-500 border-2 border-red-500 w-fit h-10 flex items-center rounded cursor-pointer active:scale-95 disabled:bg-gray-400 disabled:cursor-not-allowed'
                  disabled={matchImage.isPending}>
                  {matchImage.isPending ? <span className="loader h-6"></span> : 'Hapus gambar'}
                </button>
                <button
                  onClick={() => matchImage.mutate({ image: capturedImage })}
                  className='bg-black py-6 border-black border-2 hover:bg-gray-700 px-3 text-white w-fit h-10 flex items-center rounded cursor-pointer active:scale-95 disabled:bg-gray-400 disabled:cursor-not-allowed'
                  disabled={matchImage.isPending}>
                  {matchImage.isPending ? <span className="loader h-6"></span> : 'Pengenalan wajah'}
                </button>
              </div>
          }
        </div>
      </div>
    </>
  )
}
