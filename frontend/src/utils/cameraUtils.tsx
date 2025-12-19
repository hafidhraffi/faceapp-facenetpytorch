import toast from "react-hot-toast";
import { clearCanvas, clearSourceObject, syncCanvasSize } from "./videoCanvasUtils";

export async function getCameraList() {
  const devices = await navigator.mediaDevices.enumerateDevices();
  const videoDevices = devices.filter((device) => device.kind === "videoinput");
  return videoDevices;
}

export async function startCamera(
  videoRef: React.RefObject<HTMLVideoElement | null>,
  streamRef: React.RefObject<MediaStream | null>,
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  setCurrentStream: React.Dispatch<React.SetStateAction<MediaStream | null>>,
  deviceId?: string,
) {
  try {
    streamRef.current = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: "user",
        deviceId: {
          exact: deviceId
        }
      },
      audio: false,
    });

    if (videoRef.current) {
      videoRef.current.srcObject = streamRef.current;
      await videoRef.current.play();
    }

    syncCanvasSize(videoRef, canvasRef);
    setCurrentStream(streamRef.current);

    streamRef.current?.getVideoTracks().forEach((track) => {
      track.onended = () => {
        stopCamera(videoRef, canvasRef, streamRef, setCurrentStream)
      };
    });

  } catch (error: any) {
    if (error.name === "NotReadableError") {
      toast((t) => (
        <div className="flex flex-col gap-5">
          <p className="text-red-600"><span className="font-bold">Error name:</span> {error.name}</p>
          <p>Kamera tidak dapat digunakan.</p>
          <div>
            <p className="font-bold">Troubleshoot:</p>
            <ul className="list-disc pl-5">
              <li>Tutup aplikasi lain yang mungkin menggunakan kamera.</li>
              <li>Gunakan source kamera yang lainnya (jika ada).</li>
            </ul>
          </div>
          <div className="flex gap-2 justify-end">
            <button
              onClick={() => {
                toast.dismiss(t.id)
                startCamera(videoRef, streamRef, canvasRef, setCurrentStream, deviceId)
              }}
              className="bg-white border-2 border-gray-300 py-1 px-2 rounded active:scale-95">Coba lagi
            </button>
            <button onClick={() => toast.dismiss(t.id)} className="bg-black text-white py-1 px-2 rounded active:scale-95">Tutup</button>
          </div>
        </div>
      ),
        {
          duration: Infinity,
          id: 'notReadableError'
        });
    }
  }
}

export function stopCamera(
  videoRef: React.RefObject<HTMLVideoElement | null>,
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  streamRef: React.RefObject<MediaStream | null>,
  setCurrentStream: React.Dispatch<React.SetStateAction<MediaStream | null>>
) {
  if (streamRef.current) {
    streamRef.current.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCurrentStream(streamRef.current);
  }
  clearCanvas(canvasRef)
  clearSourceObject(videoRef)
}

export function changeCamera(
  videoRef: React.RefObject<HTMLVideoElement | null>,
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  streamRef: React.RefObject<MediaStream | null>,
  setCurrentStream: React.Dispatch<React.SetStateAction<MediaStream | null>>,
  deviceId: string
) {
  stopCamera(videoRef, canvasRef, streamRef, setCurrentStream)
  startCamera(videoRef, streamRef, canvasRef, setCurrentStream, deviceId)
}