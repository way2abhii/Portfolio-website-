import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { CustomEase } from 'gsap/CustomEase'
import { Flip } from 'gsap/Flip'
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, Flip, ScrambleTextPlugin, useGSAP)

CustomEase.create('expo', '0.16, 1, 0.3, 1')
CustomEase.create('silk', '0.65, 0.05, 0.36, 1')
CustomEase.create('snap', '0.87, 0, 0.13, 1')
CustomEase.create('drift', '0.33, 0, 0, 1')

gsap.defaults({ ease: 'expo', duration: 1.2 })
ScrollTrigger.config({ ignoreMobileResize: true })
if (import.meta.env.DEV) Object.assign(window, { gsap, ScrollTrigger })

export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
export const isTouch = () => window.matchMedia('(hover: none)').matches

export { gsap, ScrollTrigger, SplitText, Flip, useGSAP }
