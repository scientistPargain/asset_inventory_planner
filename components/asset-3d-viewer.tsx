"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Html, OrbitControls, RoundedBox, Text } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import type { Asset, DamageMarker } from "@/models/types";

interface Props { asset: Asset; onAddMarker: (position: [number, number, number]) => void; onRemoveMarker: (markerId: string) => void; selectedMarkerId?: string | null; onSelectMarker?: (id: string | null) => void; }
interface SceneProps extends Props { showLabels: boolean; resetSignal: number; }

function conditionColor(condition: Asset["condition"]) {
  return ({ Good: "#6b7c70", Fair: "#9a8860", Poor: "#a06a46", Critical: "#96524a" } as const)[condition];
}

function Label({ text, pos, visible = true }: { text: string; pos: [number, number, number]; visible?: boolean }) {
  if (!visible) return null;
  return <Text position={pos} fontSize={0.1} color="#334155" anchorX="center" anchorY="middle" outlineWidth={0.012} outlineColor="#f8fafc">{text}</Text>;
}

function Porcelain({ pos, h = 0.5, r = 0.065 }: { pos: [number, number, number]; h?: number; r?: number }) {
  return <group position={pos}>
    <mesh castShadow><cylinderGeometry args={[r, r, h, 20]} /><meshPhysicalMaterial color="#cfc8be" roughness={0.25} metalness={0.05} clearcoat={0.4} /></mesh>
    {Array.from({ length: Math.max(3, Math.floor(h / 0.1)) }).map((_, i) => <mesh key={i} position={[0, -h / 2 + 0.06 + i * (h / Math.max(3, Math.floor(h / 0.1))), 0]}><cylinderGeometry args={[r * 1.18, r * 1.18, 0.018, 20]} /><meshStandardMaterial color="#b8b0a4" roughness={0.35} /></mesh>)}
    <mesh position={[0, h / 2 + 0.02, 0]}><cylinderGeometry args={[r * 0.9, r * 1.1, 0.04, 16]} /><meshStandardMaterial color="#8b8680" metalness={0.7} roughness={0.3} /></mesh>
  </group>;
}

function TransformerModel({ color, showLabels }: { color: string; showLabels: boolean }) {
  const tank = "#556066";
  return <group>
    <mesh position={[0, 0.04, 0]} receiveShadow><boxGeometry args={[3.4, 0.08, 2.3]} /><meshStandardMaterial color="#4a4d50" roughness={0.8} metalness={0.2} /></mesh>
    <RoundedBox args={[2.5, 1.25, 1.55]} radius={0.06} position={[0, 0.75, 0]} castShadow receiveShadow><meshPhysicalMaterial color={tank} metalness={0.35} roughness={0.45} clearcoat={0.15} /></RoundedBox>
    <RoundedBox args={[2.55, 0.08, 1.6]} radius={0.03} position={[0, 1.42, 0]} castShadow><meshStandardMaterial color="#616970" metalness={0.45} roughness={0.35} /></RoundedBox>
    <mesh position={[0, 1.62, -0.35]} castShadow><cylinderGeometry args={[0.28, 0.28, 0.32, 24]} /><meshPhysicalMaterial color="#66727a" metalness={0.35} roughness={0.4} /></mesh>
    <mesh position={[0, 1.82, -0.35]} castShadow><sphereGeometry args={[0.2, 20, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshPhysicalMaterial color="#66727a" metalness={0.35} roughness={0.4} /></mesh>
    {[-0.82, 0, 0.82].map((x) => <group key={x}><Porcelain pos={[x, 1.72, 0.35]} h={0.58} r={0.055} /><mesh position={[x, 2.06, 0.35]} castShadow><cylinderGeometry args={[0.02, 0.02, 0.12, 10]} /><meshStandardMaterial color="#9b8b63" metalness={0.8} roughness={0.25} /></mesh></group>)}
    {[-1.35, 1.35].map((x) => <group key={x} position={[x, 0.72, 0]}>
      <RoundedBox args={[0.22, 1.1, 1.2]} radius={0.02} castShadow receiveShadow><meshStandardMaterial color="#707981" metalness={0.3} roughness={0.55} /></RoundedBox>
      {Array.from({ length: 9 }).map((_, i) => <mesh key={i} position={[x > 0 ? 0.12 : -0.12, -0.42 + i * 0.105, 0]} castShadow><boxGeometry args={[0.015, 0.08, 1.12]} /><meshStandardMaterial color="#596169" roughness={0.6} /></mesh>)}
      <mesh position={[x > 0 ? 0.12 : -0.12, 0, 0.58]} castShadow><boxGeometry args={[0.03, 1.02, 0.03]} /><meshStandardMaterial color="#596169" /></mesh>
      <mesh position={[x > 0 ? 0.12 : -0.12, 0, -0.58]} castShadow><boxGeometry args={[0.03, 1.02, 0.03]} /><meshStandardMaterial color="#596169" /></mesh>
    </group>)}
    <RoundedBox args={[0.45, 0.35, 0.25]} radius={0.02} position={[0.95, 0.35, 0.9]} castShadow><meshStandardMaterial color="#6d747b" metalness={0.25} roughness={0.5} /></RoundedBox>
    <mesh position={[0.95, 0.52, 0.9]} castShadow><cylinderGeometry args={[0.05, 0.05, 0.05, 12]} /><meshStandardMaterial color="#3f4448" /></mesh>
    <RoundedBox args={[0.5, 0.28, 0.08]} radius={0.01} position={[-0.9, 0.45, 0.79]} castShadow><meshStandardMaterial color="#d9d2c3" roughness={0.7} /></RoundedBox>
    <Label visible={showLabels} text="HV bushings" pos={[0, 2.3, 0.35]} /><Label visible={showLabels} text="Radiators" pos={[1.85, 0.9, 0]} /><Label visible={showLabels} text="Conservator" pos={[0, 2.0, -0.35]} />
  </group>;
}

function BreakerModel({ color, showLabels }: { color: string; showLabels: boolean }) {
  return <group>
    <mesh position={[0, 0.04, 0]} receiveShadow><boxGeometry args={[2.8, 0.08, 1.8]} /><meshStandardMaterial color="#4a4d50" roughness={0.8} metalness={0.2} /></mesh>
    <RoundedBox args={[1.2, 1.1, 0.9]} radius={0.04} position={[0, 0.65, 0]} castShadow receiveShadow><meshPhysicalMaterial color="#66727a" metalness={0.35} roughness={0.45} /></RoundedBox>
    <RoundedBox args={[1.5, 1.35, 0.55]} radius={0.03} position={[0.95, 0.78, 0]} castShadow receiveShadow><meshStandardMaterial color={color} metalness={0.2} roughness={0.55} /></RoundedBox>
    <mesh position={[0.95, 0.95, 0.285]} castShadow><boxGeometry args={[0.9, 0.55, 0.02]} /><meshStandardMaterial color="#2a3138" roughness={0.4} /></mesh>
    {[-0.25, 0, 0.25].map((x) => <mesh key={x} position={[0.95 + x, 0.72, 0.3]}><circleGeometry args={[0.035, 16]} /><meshStandardMaterial color={x === 0 ? "#5fa36a" : "#c7a44b"} emissive={x === 0 ? "#5fa36a" : "#c7a44b"} emissiveIntensity={0.35} /></mesh>)}
    {[-0.45, 0.45].map((x) => <group key={x} position={[x - 0.15, 1.2, 0]}>
      <Porcelain pos={[0, 0.55, 0]} h={0.9} r={0.085} />
      <mesh position={[0, 1.05, 0]} castShadow><sphereGeometry args={[0.08, 16, 16]} /><meshStandardMaterial color="#8e8a84" metalness={0.7} roughness={0.3} /></mesh>
      <mesh position={[0, 1.18, 0]} castShadow><cylinderGeometry args={[0.015, 0.015, 0.2, 10]} /><meshStandardMaterial color="#9b8b63" metalness={0.8} roughness={0.25} /></mesh>
    </group>)}
    <mesh position={[-0.15, 1.18, 0.25]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.04, 0.04, 0.95, 14]} /><meshStandardMaterial color="#8b9096" metalness={0.5} roughness={0.35} /></mesh>
    <Label visible={showLabels} text="Porcelain interrupters" pos={[-0.15, 2.55, 0]} /><Label visible={showLabels} text="Mechanism cabinet" pos={[0.95, 1.65, 0]} />
  </group>;
}

function RelayModel({ color, showLabels }: { color: string; showLabels: boolean }) {
  return <group>
    <mesh position={[0, 0.04, 0]} receiveShadow><boxGeometry args={[1.8, 0.08, 1.2]} /><meshStandardMaterial color="#4a4d50" roughness={0.8} metalness={0.2} /></mesh>
    <RoundedBox args={[0.95, 1.9, 0.45]} radius={0.03} position={[0, 1.03, 0]} castShadow receiveShadow><meshPhysicalMaterial color="#6b747c" metalness={0.25} roughness={0.5} /></RoundedBox>
    <RoundedBox args={[0.78, 1.55, 0.06]} radius={0.02} position={[0, 1.03, 0.22]} castShadow><meshStandardMaterial color={color} metalness={0.15} roughness={0.55} /></RoundedBox>
    <mesh position={[0, 1.28, 0.26]} castShadow><boxGeometry args={[0.58, 0.35, 0.015]} /><meshStandardMaterial color="#1e2a33" roughness={0.3} /></mesh>
    <mesh position={[0, 0.98, 0.255]}><planeGeometry args={[0.5, 0.18]} /><meshStandardMaterial color="#9fd3ff" emissive="#4d87b8" emissiveIntensity={0.35} /></mesh>
    {[-0.18, 0, 0.18].map((x, i) => <mesh key={x} position={[x, 0.72, 0.265]}><circleGeometry args={[0.022, 14]} /><meshStandardMaterial color={["#6bc07a", "#d0b24f", "#cc6a5a"][i]} emissive={["#6bc07a", "#d0b24f", "#cc6a5a"][i]} emissiveIntensity={0.5} /></mesh>)}
    {Array.from({ length: 6 }).map((_, i) => <RoundedBox key={i} args={[0.1, 0.035, 0.02]} radius={0.008} position={[-0.2 + (i % 3) * 0.2, 0.48 - Math.floor(i / 3) * 0.08, 0.255]}><meshStandardMaterial color="#8d98a1" metalness={0.3} roughness={0.45} /></RoundedBox>)}
    <Label visible={showLabels} text="Protection relay" pos={[0, 2.15, 0]} />
  </group>;
}

function SwitchModel({ color, showLabels }: { color: string; showLabels: boolean }) {
  return <group>
    <mesh position={[0, 0.04, 0]} receiveShadow><boxGeometry args={[3.1, 0.08, 1.5]} /><meshStandardMaterial color="#4a4d50" roughness={0.8} metalness={0.2} /></mesh>
    <mesh position={[0, 0.22, 0]} castShadow receiveShadow><boxGeometry args={[2.5, 0.1, 0.22]} /><meshStandardMaterial color="#707981" metalness={0.45} roughness={0.4} /></mesh>
    {[-0.95, 0, 0.95].map((x) => <group key={x}>
      <Porcelain pos={[x, 0.62, 0]} h={0.7} r={0.07} />
      <mesh position={[x, 1.02, 0]} castShadow><boxGeometry args={[0.22, 0.08, 0.16]} /><meshStandardMaterial color="#808891" metalness={0.5} roughness={0.35} /></mesh>
      <mesh position={[x, 1.22, 0.18]} rotation={[0.55, 0, 0]} castShadow><cylinderGeometry args={[0.018, 0.018, 0.95, 10]} /><meshStandardMaterial color="#bfc5cb" metalness={0.7} roughness={0.25} /></mesh>
      <mesh position={[x, 1.62, 0.52]} castShadow><boxGeometry args={[0.16, 0.04, 0.12]} /><meshStandardMaterial color="#808891" metalness={0.5} roughness={0.35} /></mesh>
    </group>)}
    <mesh position={[0, 0.18, -0.45]} castShadow><boxGeometry args={[1.4, 0.12, 0.18]} /><meshStandardMaterial color={color} roughness={0.55} /></mesh>
    <Label visible={showLabels} text="Disconnect switch" pos={[0, 1.9, 0.2]} />
  </group>;
}

function CapacitorModel({ color, showLabels }: { color: string; showLabels: boolean }) {
  return <group>
    <mesh position={[0, 0.04, 0]} receiveShadow><boxGeometry args={[2.6, 0.08, 1.6]} /><meshStandardMaterial color="#4a4d50" roughness={0.8} metalness={0.2} /></mesh>
    <RoundedBox args={[2.1, 0.08, 1.2]} radius={0.02} position={[0, 0.28, 0]} castShadow><meshStandardMaterial color="#737b83" metalness={0.35} roughness={0.45} /></RoundedBox>
    <RoundedBox args={[2.1, 0.08, 1.2]} radius={0.02} position={[0, 1.38, 0]} castShadow><meshStandardMaterial color="#737b83" metalness={0.35} roughness={0.45} /></RoundedBox>
    {[-0.72, 0, 0.72].map((x) => [-0.32, 0.32].map((z) => <group key={`${x}-${z}`} position={[x, 0.83, z]}>
      <mesh castShadow receiveShadow><cylinderGeometry args={[0.2, 0.2, 1.02, 24]} /><meshPhysicalMaterial color={color} metalness={0.25} roughness={0.45} clearcoat={0.1} /></mesh>
      <mesh position={[0, 0.54, 0]} castShadow><cylinderGeometry args={[0.17, 0.2, 0.04, 20]} /><meshStandardMaterial color="#8a9198" metalness={0.4} roughness={0.35} /></mesh>
      <mesh position={[0, -0.54, 0]} castShadow><cylinderGeometry args={[0.2, 0.17, 0.04, 20]} /><meshStandardMaterial color="#8a9198" metalness={0.4} roughness={0.35} /></mesh>
    </group>))}
    {[-0.9, 0.9].map((x) => <mesh key={x} position={[x, 0.83, 0.62]} castShadow><boxGeometry args={[0.05, 1.15, 0.05]} /><meshStandardMaterial color="#656d75" /></mesh>)}
    <Label visible={showLabels} text="Capacitor bank" pos={[0, 1.72, 0]} />
  </group>;
}

function AssetModel({ asset, showLabels }: { asset: Asset; showLabels: boolean }) {
  const color = conditionColor(asset.condition);
  if (asset.assetType === "Transformer") return <TransformerModel color={color} showLabels={showLabels} />;
  if (asset.assetType === "Circuit Breaker") return <BreakerModel color={color} showLabels={showLabels} />;
  if (asset.assetType === "Protective Relay") return <RelayModel color={color} showLabels={showLabels} />;
  if (asset.assetType === "Disconnect Switch") return <SwitchModel color={color} showLabels={showLabels} />;
  if (asset.assetType === "Capacitor Bank") return <CapacitorModel color={color} showLabels={showLabels} />;
  return <TransformerModel color={color} showLabels={showLabels} />;
}

function Marker({ marker, selected, onSelect, onClose, onRemove }: { marker: DamageMarker; selected: boolean; onSelect: () => void; onClose: () => void; onRemove: () => void }) {
  const severityColor = marker.severity === "High" ? "#ef4444" : marker.severity === "Medium" ? "#f59e0b" : "#eab308";
  const photos = (marker.photoUrls?.length ? marker.photoUrls : marker.photoUrl ? [marker.photoUrl] : []).filter(Boolean);
  return <group position={marker.position}>
    <mesh onClick={(e)=>{e.stopPropagation(); onSelect();}}><sphereGeometry args={[selected ? 0.09 : 0.075,20,20]} /><meshStandardMaterial color={severityColor} emissive={severityColor} emissiveIntensity={selected ? 0.9 : 0.55} /></mesh>
    <mesh position={[0,-0.12,0]}><cylinderGeometry args={[0.01,0.01,0.16,8]} /><meshStandardMaterial color={severityColor} /></mesh>
    {selected && (
      <Html distanceFactor={8} position={[0, 0.28, 0]}>
        <div className="w-64 rounded-md border border-border bg-card/95 p-3 text-xs shadow-lg backdrop-blur">
          <div className="flex items-start justify-between gap-2"><div className="font-medium text-foreground">{marker.severity} severity · {marker.status}</div><button onClick={onClose} className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground" aria-label="Close"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6 6 18M6 6l12 12"/></svg></button></div>
          <div className="mt-1 text-muted-foreground">{marker.note}</div>
          {photos.length > 0 && <div className="mt-2 grid grid-cols-3 gap-1.5">{photos.map((url, i) => <a key={url + i} href={url} target="_blank" rel="noreferrer"><img src={url} alt={`Damage ${i + 1}`} className="h-16 w-full rounded object-cover border border-border/60" /></a>)}</div>}
          <button onClick={onRemove} className="mt-2 text-[11px] font-medium text-critical hover:underline">Remove marker</button>
        </div>
      </Html>
    )}
  </group>;
}

function Scene({ asset, onAddMarker, onRemoveMarker, selectedMarkerId, onSelectMarker, showLabels, resetSignal }: SceneProps) {
  const controls = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const focus = useRef<{ target: THREE.Vector3; cam: THREE.Vector3 } | null>(null);

  useEffect(() => {
    const m = asset.damageMarkers.find((x) => x.id === selectedMarkerId);
    if (!m) { focus.current = null; return; }
    const target = new THREE.Vector3(m.position[0], m.position[1], m.position[2]);
    const dir = camera.position.clone().sub(controls.current?.target ?? new THREE.Vector3(0, 0.9, 0)).normalize();
    const cam = target.clone().add(dir.multiplyScalar(3.2));
    cam.y = Math.max(cam.y, target.y + 0.6);
    focus.current = { target, cam };
  }, [selectedMarkerId, asset.damageMarkers, camera]);

  useFrame(() => {
    if (!focus.current || !controls.current) return;
    controls.current.target.lerp(focus.current.target, 0.12);
    camera.position.lerp(focus.current.cam, 0.12);
    controls.current.update();
    if (controls.current.target.distanceTo(focus.current.target) < 0.01) focus.current = null;
  });

  useEffect(() => {
    if (!resetSignal) return;
    focus.current = null;
    controls.current?.target.set(0, 0.9, 0);
    camera.position.set(3.8, 2.8, 3.8);
    controls.current?.update();
  }, [resetSignal, camera]);

  const handleClick = (e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); const p = e.point; onAddMarker([Number(p.x.toFixed(3)), Number(p.y.toFixed(3)), Number(p.z.toFixed(3))]); onSelectMarker?.(null); };
  return <>
    <color attach="background" args={["#e8edf2"]} />
    <fog attach="fog" args={["#e8edf2", 10, 22]} />
    <ambientLight intensity={0.6} />
    <hemisphereLight args={["#e2e8f0", "#94a3b8", 0.35]} />
    <directionalLight position={[6, 8, 5]} intensity={1.7} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-far={20} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} />
    <directionalLight position={[-5, 4, -4]} intensity={0.45} color="#dbeafe" />
    <Environment preset="city" />
    <group onClick={handleClick}><AssetModel asset={asset} showLabels={showLabels} /></group>
    {asset.damageMarkers.map((m) => <Marker key={m.id} marker={m} selected={selectedMarkerId === m.id} onSelect={() => onSelectMarker?.(selectedMarkerId === m.id ? null : m.id)} onClose={() => onSelectMarker?.(null)} onRemove={() => { onSelectMarker?.(null); requestAnimationFrame(() => onRemoveMarker(m.id)); }} />)}
    <ContactShadows position={[0, 0, 0]} opacity={0.35} scale={10} blur={2.6} far={4} color="#1e293b" />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.015, 0]} receiveShadow>
      <planeGeometry args={[24, 24]} />
      <meshStandardMaterial color="#dbe3ea" roughness={0.96} metalness={0.02} />
    </mesh>
    <gridHelper args={[24, 24, "#94a3b8", "#cbd5e1"]} position={[0, -0.01, 0]} />
    <OrbitControls ref={controls} makeDefault minDistance={2.2} maxDistance={10} target={[0, 0.9, 0]} maxPolarAngle={Math.PI / 2.02} />
  </>;
}

export function Asset3DViewer({ asset, onAddMarker, onRemoveMarker, selectedMarkerId, onSelectMarker }: Props) {
  const [showLabels, setShowLabels] = useState(true);
  const [resetSignal, setResetSignal] = useState(0);
  return <div className="relative h-[520px] w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
    <Canvas shadows camera={{ position: [3.8, 2.8, 3.8], fov: 42 }}>
      <Scene asset={asset} onAddMarker={onAddMarker} onRemoveMarker={onRemoveMarker} selectedMarkerId={selectedMarkerId} onSelectMarker={onSelectMarker} showLabels={showLabels} resetSignal={resetSignal} />
    </Canvas>
    <div className="pointer-events-none absolute bottom-14 left-1/2 -translate-x-1/2 rounded-md border border-slate-200 bg-white/95 px-3 py-2 text-center text-[11px] text-slate-600 shadow-sm backdrop-blur sm:bottom-3">
      <div className="font-medium text-slate-800">Inspection controls</div>
      <div className="mt-0.5">Drag rotate · Scroll zoom · Click model to place marker</div>
    </div>
    <div className="absolute right-3 top-3 flex gap-2">
      <button onClick={() => setResetSignal((n) => n + 1)} className="rounded-md border border-slate-200 bg-white/95 px-3 py-1.5 text-[11px] font-medium text-slate-700 shadow-sm hover:bg-slate-50">Reset Camera</button>
      <button onClick={() => setShowLabels((v) => !v)} className="rounded-md border border-slate-200 bg-white/95 px-3 py-1.5 text-[11px] font-medium text-slate-700 shadow-sm hover:bg-slate-50">{showLabels ? "Hide Labels" : "Show Labels"}</button>
    </div>
    <div className="pointer-events-none absolute bottom-3 left-3 rounded-md border border-slate-200 bg-white/95 px-3 py-2 text-[11px] shadow-sm backdrop-blur">
      <div className="font-medium text-slate-800 mb-1.5">Damage markers</div>
      <div className="flex items-center gap-3 text-slate-600">
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-red-500" />High</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-amber-500" />Medium</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-yellow-500" />Low</span>
      </div>
    </div>
    <div className="pointer-events-none absolute bottom-3 right-3 rounded-md border border-slate-200 bg-white/95 px-3 py-2 text-[11px] text-slate-600 shadow-sm backdrop-blur"><span className="font-medium text-slate-800">Condition:</span> {asset.condition}</div>
  </div>;
}

