export function syncCanvasSize(
  videoRef: React.RefObject<HTMLVideoElement | null>,
  canvasRef: React.RefObject<HTMLCanvasElement | null>
) {
  if (videoRef.current && canvasRef.current) {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    canvas.style.width = video.clientWidth + "px";
    canvas.style.height = video.clientHeight + "px";
  }
}

export function clearCanvas(
  canvasRef: React.RefObject<HTMLCanvasElement | null>
) {
  if (canvasRef.current) {
    const ctx = canvasRef.current.getContext("2d");
    if (ctx) {
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  }
}

export function clearSourceObject(
  videoRef: React.RefObject<HTMLVideoElement | null>
) {
  if (videoRef.current) {
    videoRef.current.srcObject = null;
  }
}
