import { useEffect, useRef, useState } from 'react'
import { Mic, Square } from 'lucide-react'

export function AudioIntro({
  value,
  change,
  notify,
}: {
  value: string
  change: (v: string) => void
  notify: (v: string) => void
}) {
  const [recording, setRecording] = useState(false)
  const recorder = useRef<MediaRecorder | null>(null),
    limit = useRef<ReturnType<typeof setTimeout> | null>(null),
    alive = useRef(false)
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
      if (limit.current) clearTimeout(limit.current)
      if (recorder.current?.state === 'recording') recorder.current.stop()
      recorder.current?.stream.getTracks().forEach((t) => t.stop())
    }
  }, [])
  async function record() {
    if (recorder.current?.state === 'recording') {
      recorder.current.stop()
      return
    }
    let stream
    try {
      if (typeof MediaRecorder === 'undefined')
        throw Error('Use an audio URL in this browser.')
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (!alive.current) {
        stream.getTracks().forEach((t) => t.stop())
        return
      }
      const mime = [
        'audio/webm;codecs=opus',
        'audio/mp4',
        'audio/webm',
        'audio/ogg',
      ].find((m) => MediaRecorder.isTypeSupported(m))
      if (!mime) throw Error('Use an audio URL in this browser.')
      const device = new MediaRecorder(stream, {
          mimeType: mime,
          audioBitsPerSecond: 48000,
        }),
        chunks: Blob[] = []
      recorder.current = device
      device.ondataavailable = (e) => chunks.push(e.data)
      device.onstop = () => {
        device.stream.getTracks().forEach((t) => t.stop())
        if (limit.current) clearTimeout(limit.current)
        if (!alive.current) return
        setRecording(false)
        const blob = new Blob(chunks, { type: mime.split(';')[0] })
        if (blob.size > 750000) return notify('Try a shorter recording.')
        const reader = new FileReader()
        reader.onload = () => {
          if (alive.current) change(String(reader.result))
        }
        reader.readAsDataURL(blob)
      }
      device.start()
      setRecording(true)
      limit.current = setTimeout(() => {
        if (device.state === 'recording') device.stop()
      }, 30000)
    } catch {
      stream?.getTracks().forEach((t) => t.stop())
      notify('Microphone unavailable. You can paste an audio URL instead.')
    }
  }
  return (
    <section>
      <h3>Audio introduction</h3>
      <button type="button" onClick={record}>
        {recording ? <Square /> : <Mic />}
        {recording ? 'Stop recording' : 'Record up to 30 seconds'}
      </button>
      {value && (
        <>
          <audio controls src={value} />
          <button type="button" onClick={() => change('')}>
            Remove recording
          </button>
        </>
      )}
      {!value?.startsWith('data:') && (
        <label>
          Or use an audio URL
          <input
            type="url"
            value={value || ''}
            onChange={(e) => change(e.target.value)}
          />
        </label>
      )}
    </section>
  )
}
