'use client'

// A looping, muted preview video that never shows a blank frame: its poster is a
// real image underneath (it loads first and fast), and the video fades in on top
// only once it is actually playing.
import { forwardRef, useState } from 'react'

type Props = { src: string; poster?: string; autoPlay?: boolean; className?: string; priority?: boolean }

const PosterVideo = forwardRef<HTMLVideoElement, Props>(function PosterVideo({ src, poster, autoPlay, className, priority }, ref) {
  const [on, setOn] = useState(false)
  return (
    <>
      {poster && <img className={`pv-poster${className ? ' ' + className : ''}`} src={poster} alt="" decoding="async" fetchPriority={priority ? 'high' : 'auto'} draggable={false} />}
      <video ref={ref} className={`pv-video${on ? ' on' : ''}${className ? ' ' + className : ''}`} src={src} muted loop playsInline autoPlay={autoPlay}
        preload={priority ? 'auto' : 'metadata'} onPlaying={() => setOn(true)} />
    </>
  )
})
export default PosterVideo
