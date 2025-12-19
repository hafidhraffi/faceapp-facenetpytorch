import * as faceapi from "face-api.js";

let initialized = false;

export async function initFaceApi() {
  if (initialized) return;
  await faceapi.nets.ssdMobilenetv1.loadFromUri("/weights");
  await faceapi.nets.faceRecognitionNet.loadFromUri("/weights");
  await faceapi.nets.faceLandmark68Net.loadFromUri("/weights");
  initialized = true;
  console.log("FaceAPI models loaded");
}

export { faceapi };
