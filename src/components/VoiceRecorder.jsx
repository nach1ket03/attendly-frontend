import { useState, useRef } from 'react'
import { Mic, Square, Trash2 } from 'lucide-react'

export default function VoiceRecorder({ onRecorded, label = 'Record audio' }) {
  const [recording, setRecording] = useState(false)
  const [audioURL, setAudioURL] = useState(null)
  const mediaRef = useRef(null)
  const chunksRef = useRef([])

  const start = async () => {
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      alert('Your browser does not support audio recording.')
      return
    }
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true },
    })
    const recorder = new MediaRecorder(stream)
    mediaRef.current = recorder
    chunksRef.current = []
    recorder.ondataavailable = e => chunksRef.current.push(e.data)
    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
      const url = URL.createObjectURL(blob)
      setAudioURL(url)
      const file = new File([blob], 'voice.webm', { type: 'audio/webm' })
      onRecorded(file)
      stream.getTracks().forEach(t => t.stop())
    }
    recorder.start()
    setRecording(true)
  }

  const stop = () => {
    mediaRef.current?.stop()
    setRecording(false)
  }

  const clear = () => {
    setAudioURL(null)
    onRecorded(null)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <p style={{ color: '#64748B', fontSize: '0.85rem', margin: 0 }}>{label}</p>

      {!audioURL ? (
        <button
          type="button"
          className={recording ? 'btn-danger' : 'btn-ghost'}
          onClick={recording ? stop : start}
          style={{ alignSelf: 'flex-start' }}
        >
          {recording ? <><Square size={14} /> Stop Recording</> : <><Mic size={14} /> Start Recording</>}
        </button>
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <audio src={audioURL} controls style={{ height: 36, flex: 1 }} />
          <button type="button" className="btn-danger" onClick={clear} style={{ padding: '6px 12px' }}>
            <Trash2 size={14} />
          </button>
        </div>
      )}

      {recording && (
        <p style={{ color: '#EF4444', fontSize: '0.8rem', margin: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#EF4444', display: 'inline-block', animation: 'pulse 1s infinite' }} />
          Recording…
        </p>
      )}
    </div>
  )
}
