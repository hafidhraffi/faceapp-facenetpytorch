import { StartClient } from '@tanstack/react-start/client'
import { StrictMode } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { initFaceApi } from './lib/faceApi'

async function startApp() {
    await initFaceApi()

    hydrateRoot(
        document,
        // <StrictMode>
        <StartClient />
        // </StrictMode>
    )
}

startApp()
