import { useState, useRef, useCallback } from 'react'

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001'

const PART_MARKERS = {
  PARTE_1_COMPLETA: 1,
  PARTE_2_COMPLETA: 2,
  ENTREVISTA_FINALIZADA: 3
}

function detectsEndMarker(text) {
  if (!text) return false
  const t = text.toLowerCase().replace(/[^a-z_]/g, '')
  return t.includes('entrevista_finalizada') ||
         t.includes('entrevistafinalizada') ||
         text.includes('ENTREVISTA_FINALIZADA')
}

function detectsPart1(text) {
  if (!text) return false
  const t = text.toLowerCase().replace(/[^a-z_]/g, '')
  return t.includes('parte_1_completa') || t.includes('parte1completa')
}

function detectsPart2(text) {
  if (!text) return false
  const t = text.toLowerCase().replace(/[^a-z_]/g, '')
  return t.includes('parte_2_completa') || t.includes('parte2completa')
}

function isFillerResponse(text) {
  if (!text) return true
  const trimmed = text.trim()
  if (trimmed.length < 10) return true
  const fillerPatterns = [
    /^(thank you|thanks|okay|ok|sure|yeah|yes|got it|i see|understood|right|great|alright|of course|absolutely|certainly|i understand|gracias|vale|sí|claro|entendido|de acuerdo|perfecto|muy bien)[.!,]?$/i,
    /^[\W\s]*$/,
  ]
  return fillerPatterns.some(function(p) { return p.test(trimmed) })
}

export function useRealtimeInterview({ onTranscriptUpdate, onPartComplete, onInterviewEnd }) {
  const [status, setStatus] = useState('idle')
  // status: 'idle' | 'connecting' | 'active' | 'ana_speaking' | 'user_speaking' | 'ended' | 'error'

  const pcRef = useRef(null)        // RTCPeerConnection
  const dcRef = useRef(null)        // RTCDataChannel
  const audioRef = useRef(null)     // <audio> element for Ana's voice
  const streamRef = useRef(null)    // user microphone stream
  const transcriptRef = useRef([])  // full transcript array
  const currentPartRef = useRef(0)  // 0=not started, 1=part1, 2=part2, 3=ended
  const speakingWatchdogRef = useRef(null)
  const endFiredRef = useRef(false)

  function fireInterviewEnd() {
    if (endFiredRef.current) return
    endFiredRef.current = true
    setTimeout(() => {
      onInterviewEnd?.([...transcriptRef.current])
    }, 3000)
  }

  const keepAnaSpeaking = useCallback(() => {
    if (speakingWatchdogRef.current) clearTimeout(speakingWatchdogRef.current)
    setStatus('ana_speaking')
    speakingWatchdogRef.current = setTimeout(() => {
      setStatus('active')
    }, 2000)
  }, [])

  const addToTranscript = useCallback((role, text) => {
    // Strip marker phrases from displayed text
    let cleanText = text
    Object.keys(PART_MARKERS).forEach(marker => {
      cleanText = cleanText.replace(marker, '').trim()
    })
    if (!cleanText || isFillerResponse(cleanText)) return null

    // Prevent duplicate entries (same role + similar text, tolerant of Whisper variance)
    const last = transcriptRef.current[transcriptRef.current.length - 1]
    if (last && last.role === role && (
      last.text.substring(0, 40) === cleanText.substring(0, 40) ||
      (cleanText.length > 20 && last.text.includes(cleanText.substring(0, 20)))
    )) {
      return null
    }

    const turn = { role, text: cleanText, originalText: text, timestamp: Date.now() }
    transcriptRef.current = [...transcriptRef.current, turn]
    onTranscriptUpdate?.(transcriptRef.current)

    // Check for part markers using helper functions
    if (detectsEndMarker(text) && currentPartRef.current < 3) {
      currentPartRef.current = 3
      fireInterviewEnd()
    } else if (detectsPart2(text) && currentPartRef.current < 2) {
      currentPartRef.current = 2
      onPartComplete?.(2, [...transcriptRef.current])
    } else if (detectsPart1(text) && currentPartRef.current < 1) {
      currentPartRef.current = 1
      onPartComplete?.(1, [...transcriptRef.current])
    }

    return turn
  }, [onTranscriptUpdate, onPartComplete, onInterviewEnd])

  // Handle realtime events from OpenAI
  const handleRealtimeEvent = useCallback((event) => {
    switch (event.type) {
      case 'response.output_audio_transcript.delta':
        // Streaming transcript delta — update live display
        break

      case 'response.output_audio_transcript.done':
        if (event.transcript && event.transcript.trim() && !isFillerResponse(event.transcript)) {
          addToTranscript('ana', event.transcript.trim())
        }
        if (speakingWatchdogRef.current) clearTimeout(speakingWatchdogRef.current)
        speakingWatchdogRef.current = setTimeout(() => setStatus('active'), 500)
        break

      case 'conversation.item.input_audio_transcription.completed':
        console.log('USER SAID:', event.transcript)
        if (event.transcript && event.transcript.trim() && !isFillerResponse(event.transcript)) {
          addToTranscript('user', event.transcript.trim())
        }
        break

      case 'conversation.item.added':
        // Only use for fallback — primary capture is via specific events above
        break

      case 'response.created':
      case 'response.output_item.added':
        keepAnaSpeaking()
        break

      case 'response.output_audio.delta':
        keepAnaSpeaking()
        break

      case 'response.output_audio.done':
        if (speakingWatchdogRef.current) clearTimeout(speakingWatchdogRef.current)
        speakingWatchdogRef.current = setTimeout(() => setStatus('active'), 800)
        break

      case 'conversation.item.done':
        if (speakingWatchdogRef.current) clearTimeout(speakingWatchdogRef.current)
        speakingWatchdogRef.current = setTimeout(() => setStatus('active'), 500)
        break

      case 'input_audio_buffer.speech_started':
        if (speakingWatchdogRef.current) clearTimeout(speakingWatchdogRef.current)
        setStatus('user_speaking')
        break

      case 'input_audio_buffer.speech_stopped':
        setStatus('active')
        break

      case 'response.output_item.done':
        if (event.item?.content) {
          const fullText = event.item.content
            .map(c => c.text || c.transcript || '')
            .join(' ')
          if (detectsEndMarker(fullText) && currentPartRef.current < 3) {
            currentPartRef.current = 3
            fireInterviewEnd()
          } else if (detectsPart2(fullText) && currentPartRef.current < 2) {
            currentPartRef.current = 2
            onPartComplete?.(2, [...transcriptRef.current])
          } else if (detectsPart1(fullText) && currentPartRef.current < 1) {
            currentPartRef.current = 1
            onPartComplete?.(1, [...transcriptRef.current])
          }
        }
        break

      case 'error':
        console.error('OpenAI Realtime error:', event.error)
        setStatus('error')
        break

      default:
        break
    }
  }, [addToTranscript, keepAnaSpeaking])

  const cleanup = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop())
      streamRef.current = null
    }
    if (pcRef.current) {
      pcRef.current.close()
      pcRef.current = null
    }
    if (audioRef.current) {
      audioRef.current.srcObject = null
      audioRef.current.remove()
      audioRef.current = null
    }
    dcRef.current = null
  }, [])

  const connect = useCallback(async (jobConfig, anaDefaults) => {
    try {
      setStatus('connecting')
      transcriptRef.current = []
      currentPartRef.current = 0
      endFiredRef.current = false

      // 1. Get ephemeral token from our backend
      const sessionRes = await fetch(`${BACKEND_URL}/api/session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobConfig, anaDefaults })
      })

      if (!sessionRes.ok) {
        const err = await sessionRes.json()
        throw new Error(err.error || 'Failed to get session token')
      }

      const { clientSecret, sessionConfig } = await sessionRes.json()
      if (!clientSecret?.value) throw new Error('Invalid session token received')
      if (!sessionConfig) throw new Error('Invalid session config received')

      // 2. Get user microphone
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream

      // 3. Create WebRTC peer connection
      const pc = new RTCPeerConnection()
      pcRef.current = pc

      // 4. Set up audio output for Ana
      const audioEl = document.createElement('audio')
      audioEl.autoplay = true
      audioEl.playsInline = true
      document.body.appendChild(audioEl)
      audioRef.current = audioEl

      pc.ontrack = (event) => {
        audioEl.srcObject = event.streams[0]
        audioEl.play().catch(err => console.warn('Audio play failed:', err))
      }

      // 5. Add microphone track
      stream.getTracks().forEach(track => pc.addTrack(track, stream))

      // 6. Create data channel for events
      const dc = pc.createDataChannel('oai-events')
      dcRef.current = dc

      dc.onopen = () => {
        setStatus('active')
        console.log('OpenAI Realtime connected')
        setTimeout(() => {
          if (dcRef.current && dcRef.current.readyState === 'open') {
            dcRef.current.send(JSON.stringify({
              type: 'response.create',
              response: {
                instructions: 'Empieza la entrevista ahora mismo en español. Preséntate y haz la primera pregunta inmediatamente. No esperes a que el candidato hable primero.'
              }
            }))
          }
        }, 800)
      }

      dc.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data)
          handleRealtimeEvent(msg)
        } catch (e) {
          console.warn('Could not parse realtime event:', e)
        }
      }

      pc.onconnectionstatechange = () => {
        console.log('WebRTC state:', pc.connectionState)
        if (pc.connectionState === 'failed' || pc.connectionState === 'disconnected') {
          setStatus('error')
        }
      }

      // 7. Create SDP offer
      const offer = await pc.createOffer()
      await pc.setLocalDescription(offer)

      // 7b. Wait for ICE gathering to complete (required for bidirectional audio)
      if (pc.iceGatheringState !== 'complete') {
        await new Promise((resolve) => {
          const checkState = () => {
            if (pc.iceGatheringState === 'complete') {
              pc.removeEventListener('icegatheringstatechange', checkState)
              resolve()
            }
          }
          pc.addEventListener('icegatheringstatechange', checkState)
          setTimeout(() => {
            pc.removeEventListener('icegatheringstatechange', checkState)
            resolve()
          }, 5000)
        })
      }

      // 8. Send offer to OpenAI (GA Realtime calls endpoint — FormData with sdp + session)
      const callBody = new FormData()
      callBody.set('sdp', pc.localDescription.sdp)
      callBody.set('session', JSON.stringify(sessionConfig))

      const sdpRes = await fetch('https://api.openai.com/v1/realtime/calls', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${clientSecret.value}`
        },
        body: callBody
      })

      if (!sdpRes.ok) {
        const detail = await sdpRes.text().catch(() => '')
        throw new Error(`SDP exchange failed: ${sdpRes.status} ${detail}`)
      }

      const answerSdp = await sdpRes.text()
      await pc.setRemoteDescription({ type: 'answer', sdp: answerSdp })

    } catch (err) {
      console.error('Connection error:', err)
      setStatus('error')
      cleanup()
      throw err
    }
  }, [handleRealtimeEvent, cleanup])

  const disconnect = useCallback(() => {
    if (speakingWatchdogRef.current) clearTimeout(speakingWatchdogRef.current)
    cleanup()
    setStatus('ended')
  }, [cleanup])

  const getTranscript = useCallback(() => transcriptRef.current, [])

  return { status, connect, disconnect, getTranscript, transcript: transcriptRef.current }
}
