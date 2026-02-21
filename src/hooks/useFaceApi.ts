'use client';

import { useState, useCallback } from 'react';

// Cargamos la librería dinámicamente para evitar errores de evaluación de módulos en Next.js
let faceapi: any = null;

export function useFaceApi() {
  const [modelsLoaded, setModelsLoaded] = useState(false);

  const initFaceApi = async () => {
    if (!faceapi) {
        faceapi = await import('@vladmandic/face-api');
    }
    return faceapi;
  };

  const loadModels = useCallback(async () => {
    try {
      const api = await initFaceApi();
      const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/';
      
      // Solo cargamos si no están cargados (o dejamos que face-api maneje el cache)
      await Promise.all([
        api.nets.ssdMobilenetv1.loadFromUri(MODEL_URL),
        api.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        api.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
      ]);
      setModelsLoaded(true);
      console.log('Modelos de Face-API cargados con éxito');
    } catch (err) {
      console.error('Error al cargar modelos de Face-API:', err);
    }
  }, []);

  const getFaceDescriptor = async (imageElement: HTMLImageElement | HTMLVideoElement) => {
    const api = await initFaceApi();
    const detection = await api
      .detectSingleFace(imageElement)
      .withFaceLandmarks()
      .withFaceDescriptor();
    
    return detection?.descriptor;
  };

  const compareFaces = (descriptor1: Float32Array, descriptor2: Float32Array) => {
    if (!faceapi) return false;
    const distance = faceapi.euclideanDistance(descriptor1, descriptor2);
    return distance < 0.6; // Threshold típico
  };

  return { loadModels, modelsLoaded, getFaceDescriptor, compareFaces };
}
