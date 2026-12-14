import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Float, Lightformer } from '@react-three/drei'
import * as THREE from 'three'

/* ───────── procedural textures (no network, no image files) ───────── */
function makeFace(label) {
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const g = c.getContext('2d')
  const bg = g.createRadialGradient(256, 190, 30, 256, 256, 310)
  bg.addColorStop(0, '#3a2a8f')
  bg.addColorStop(1, '#070b1d')
  g.fillStyle = bg
  g.fillRect(0, 0, 512, 512)

  g.strokeStyle = 'rgba(20,241,149,.85)'
  g.lineWidth = 7
  g.beginPath()
  g.arc(256, 256, 228, 0, Math.PI * 2)
  g.stroke()
  g.lineWidth = 2
  g.setLineDash([6, 10])
  g.beginPath()
  g.arc(256, 256, 196, 0, Math.PI * 2)
  g.stroke()
  g.setLineDash([])

  const size = label.length > 2 ? 170 : label.length === 2 ? 230 : 290
  g.fillStyle = '#14f195'
  g.shadowColor = '#14f195'
  g.shadowBlur = 28
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = `700 ${size}px "Barlow Condensed", Arial, sans-serif`
  g.fillText(label, 256, 272)

  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  // cylinder caps are UV-mapped on their side once rotated to face the camera
  t.center.set(0.5, 0.5)
  t.rotation = Math.PI / 2
  return t
}

function makeBack() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')
  const bg = g.createRadialGradient(128, 128, 10, 128, 128, 160)
  bg.addColorStop(0, '#2c2275')
  bg.addColorStop(1, '#070b1d')
  g.fillStyle = bg
  g.fillRect(0, 0, 256, 256)
  g.strokeStyle = 'rgba(20,241,149,.7)'
  for (const r of [112, 84, 56, 28]) {
    g.lineWidth = r === 112 ? 4 : 2
    g.beginPath()
    g.arc(128, 128, r, 0, Math.PI * 2)
    g.stroke()
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

/* ───────── 3D pieces ───────── */
function Coin({ label = 'LP', scale = 1, spin = false }) {
  const group = useRef()
  const front = useMemo(() => makeFace(label), [label])
  const back = useMemo(() => makeBack(), [])

  useEffect(() => () => front.dispose(), [front])
  useEffect(() => () => back.dispose(), [back])

  useFrame((state, dt) => {
    const g = group.current
    const t = state.clock.elapsedTime
    if (spin) {
      g.rotation.y += dt * 0.9
      return
    }
    const ty = Math.sin(t * 0.7) * 0.55 + state.pointer.x * 0.5
    const tx = -state.pointer.y * 0.3 + Math.sin(t * 0.5) * 0.08
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, ty, 0.06)
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, tx, 0.06)
  })

  return (
    <Float speed={1.6} rotationIntensity={0.12} floatIntensity={0.9}>
      <group ref={group} scale={scale}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1, 1, 0.16, 96]} />
          <meshStandardMaterial attach="material-0" color="#8a5cff" metalness={0.9} roughness={0.25} />
          <meshStandardMaterial attach="material-1" map={front} metalness={0.5} roughness={0.35} />
          <meshStandardMaterial attach="material-2" map={back} metalness={0.5} roughness={0.35} />
        </mesh>
        {[0.085, -0.085].map((z) => (
          <mesh key={z} position={[0, 0, z]}>
            <torusGeometry args={[0.94, 0.05, 24, 96]} />
            <meshStandardMaterial color="#14f195" metalness={1} roughness={0.18} emissive="#0b6b45" emissiveIntensity={0.6} />
          </mesh>
        ))}
      </group>
    </Float>
  )
}

function Orbit() {
  const rings = useRef([])
  const dots = useRef([])
  const tilts = [
    [1.1, 0.2, 0],
    [0.4, 1.0, 0.5],
    [-0.6, 0.3, 1.2],
  ]

  useFrame((state) => {
    const t = state.clock.elapsedTime
    rings.current.forEach((r, i) => r && (r.rotation.z = t * (0.35 + i * 0.15) * (i % 2 ? -1 : 1)))
  })

  return (
    <group>
      <Coin label="LP" scale={0.62} spin />
      {tilts.map((rot, i) => (
        <group key={i} rotation={rot}>
          <group ref={(el) => (rings.current[i] = el)}>
            <mesh>
              <torusGeometry args={[1.5 + i * 0.4, 0.012, 12, 128]} />
              <meshStandardMaterial color="#14f195" emissive="#14f195" emissiveIntensity={0.7} metalness={0.4} roughness={0.3} />
            </mesh>
            <mesh position={[1.5 + i * 0.4, 0, 0]} ref={(el) => (dots.current[i] = el)}>
              <sphereGeometry args={[0.1 + i * 0.02, 32, 32]} />
              <meshStandardMaterial color={['#14f195', '#ffffff', '#9945ff'][i]} metalness={0.7} roughness={0.15} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  )
}

function Gems() {
  const gems = [
    { p: [-1.6, 0.9, 0], s: 0.55, g: 'ico', c: '#9945ff' },
    { p: [1.5, 1.1, -0.5], s: 0.42, g: 'oct', c: '#14f195' },
    { p: [0.1, -0.2, 0.6], s: 0.8, g: 'ico', c: '#3b82f6' },
    { p: [-1.1, -1.3, -0.3], s: 0.4, g: 'oct', c: '#ffffff' },
    { p: [1.7, -1.0, 0.2], s: 0.5, g: 'ico', c: '#ff4d8d' },
  ]
  return (
    <group>
      {gems.map((m, i) => (
        <Float key={i} speed={1.2 + i * 0.25} rotationIntensity={1.4} floatIntensity={1.2}>
          <mesh position={m.p} scale={m.s}>
            {m.g === 'ico' ? <icosahedronGeometry args={[1, 0]} /> : <octahedronGeometry args={[1, 0]} />}
            <meshPhysicalMaterial color={m.c} metalness={0.35} roughness={0.12} clearcoat={1} flatShading />
          </mesh>
        </Float>
      ))}
    </group>
  )
}

/* ───────── canvas ───────── */
export default function Scene3D({ variant = 'coin', label = 'LP' }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 5], fov: 38 }}
      gl={{ alpha: true, antialias: true }}
      eventSource={document.getElementById('root')}
      eventPrefix="client"
    >
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 4, 5]} intensity={2.2} />
      {/* built-in studio lighting: nothing is downloaded */}
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={3} position={[0, 4, -4]} scale={[10, 6, 1]} />
        <Lightformer form="rect" intensity={2} position={[-5, 0, 2]} rotation-y={Math.PI / 2} scale={[8, 4, 1]} />
        <Lightformer form="circle" intensity={2.4} position={[5, 1, 3]} scale={4} />
        <Lightformer form="rect" intensity={1.2} position={[0, -4, 3]} scale={[10, 2, 1]} />
      </Environment>

      {variant === 'coin' && <Coin label={label} />}
      {variant === 'orbit' && <Orbit />}
      {variant === 'gems' && <Gems />}
    </Canvas>
  )
}
