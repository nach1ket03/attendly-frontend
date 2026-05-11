import { useRef, useCallback, useState } from 'react'
import Webcam from 'react-webcam'
import { Camera, RefreshCw } from 'lucide-react'

export default function WebcamCapture({ onCapture }) {
  const webcamRef = useRef(null)
  const [captured, setCaptured] = useState(null)

  const capture = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot()
    if (!imageSrc) return
    setCaptured(imageSrc)

    // Convert base64 to Blob then File
    fetch(imageSrc)
      .then(r => r.blob())
      .then(blob => {
        const file = new File([blob], 'capture.jpg', { type: 'image/jpeg' })
        onCapture(file, imageSrc)
      })
  }, [onCapture])

  const retake = () => { setCaptured(null); onCapture(null, null) }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
      {!captured ? (
        <>
          <div style={{ borderRadius: 16, overflow: 'hidden', border: '2px solid #E2E8F0', width: '100%', maxWidth: 400 }}>
            <Webcam
              ref={webcamRef}
              screenshotFormat="image/jpeg"
              videoConstraints={{ facingMode: 'user', width: 400, height: 300 }}
              style={{ width: '100%', display: 'block' }}
            />
          </div>
          <button className="btn-primary" onClick={capture} style={{ width: '100%', maxWidth: 400 }}>
            <Camera size={16} /> Capture Photo
          </button>
        </>
      ) : (
        <>
          <div style={{ borderRadius: 16, overflow: 'hidden', border: '2px solid #37352F', width: '100%', maxWidth: 400 }}>
            <img src={captured} alt="Captured" style={{ width: '100%', display: 'block' }} />
          </div>
          <button className="btn-ghost" onClick={retake} style={{ width: '100%', maxWidth: 400 }}>
            <RefreshCw size={14} /> Retake
          </button>
        </>
      )}
    </div>
  )
}
