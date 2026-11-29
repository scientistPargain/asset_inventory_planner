"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Float, Html, OrbitControls, RoundedBox, Text } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import type { Asset, DamageMarker } from "@/models/types";

interface Props { asset: Asset; onAddMarker: (position: [number, number, number]) => void; onRemoveMarker: (markerId: string) => void; selectedMarkerId?: string | null; onSelectMarker?: (id: string | null) => void; }

function conditionColor(condition: Asset["condition"]) {
  return ({ Good: "#4f8a6b", Fair: "#b8872f", Poor: "#c96a2b", Critical: "#b84a3a" } as const)[condition];
}

function Label({ text, pos }: { text: string; pos: [number, number, number] }) {
  return <Text position={pos} fontSize={0.12} color="#3f3a36" anchorX="center" anchorY="middle" outlineWidth={0.012} outlineColor="#f5f1eb">{text}</Text>;
}

function TransformerModel({ color }: { color: string }) {
  return <group>
    <RoundedBox args={[2.4,1.3,1.5]} radius={0.05} position={[0,0.72,0]}><meshStandardMaterial color={color} metalness={0.25} roughness={0.5} /></RoundedBox>
    <RoundedBox args={[2.7,0.12,1.8]} radius={0.03} position={[0,1.43,0]}><meshStandardMaterial color="#5b5b57" metalness={0.4} roughness={0.35} /></RoundedBox>
    {[-0.75,0,0.75].map((x)=><group key={x} position={[x,1.75,0]}><mesh><cylinderGeometry args={[0.07,0.07,0.55,20]} /><meshStandardMaterial color="#9a948a" metalness={0.3} roughness={0.45} /></mesh><mesh position={[0,0.35,0]}><cylinderGeometry args={[0.14,0.14,0.14,20]} /><meshStandardMaterial color="#ddd6cb" /></mesh><mesh position={[0,-0.35,0]}><torusGeometry args={[0.1,0.02,12,24]} /><meshStandardMaterial color="#6b6760" /></mesh></group>)}
    {[-1.35,1.35].map((x)=><group key={x} position={[x,0.62,0]}><mesh><boxGeometry args={[0.18,1,1.15]} /><meshStandardMaterial color="#7a756d" roughness={0.65} /></mesh>{[-0.3,0,0.3].map((y)=><mesh key={y} position={[x>0?0.1:-0.1,y,0]}><boxGeometry args={[0.02,0.08,1]} /><meshStandardMaterial color="#5f5b55" /></mesh>)}</group>)}
    <mesh position={[0,0.05,0]}><boxGeometry args={[3,0.12,2.1]} /><meshStandardMaterial color="#4a4742" /></mesh>
    <Label text="HV Bushings" pos={[0,2.25,0]} /><Label text="Radiator" pos={[1.7,0.9,0]} />
  </group>;
}

function BreakerModel({ color }: { color: string }) {
  return <group>
    <RoundedBox args={[1.9,2,1.1]} radius={0.05} position={[0,1.05,0]}><meshStandardMaterial color={color} metalness={0.2} roughness={0.55} /></RoundedBox>
    {[-0.5,0.5].map((x)=><group key={x} position={[x,2.25,0]}><mesh><cylinderGeometry args={[0.08,0.08,0.45,18]} /><meshStandardMaterial color="#d2cbc0" /></mesh><mesh position={[0,0.3,0]}><sphereGeometry args={[0.1,16,16]} /><meshStandardMaterial color="#b8b1a6" metalness={0.3} /></mesh></group>)}
    <mesh position={[0,1.2,0.56]}><boxGeometry args={[1.2,0.7,0.02]} /><meshStandardMaterial color="#2f2d2a" /></mesh>
    {[-0.3,0,0.3].map((x)=><mesh key={x} position={[x,1.2,0.58]}><circleGeometry args={[0.06,16]} /><meshStandardMaterial color="#d9b44a" emissive="#d9b44a" emissiveIntensity={0.2} /></mesh>)}
    <mesh position={[0,0.05,0]}><boxGeometry args={[2.3,0.1,1.5]} /><meshStandardMaterial color="#4a4742" /></mesh>
    <Label text="Interrupter" pos={[0,2.65,0]} /><Label text="Control panel" pos={[0,1.2,0.9]} />
  </group>;
}

function RelayModel({ color }: { color: string }) {
  return <group>
    <RoundedBox args={[1.2,1.6,0.7]} radius={0.04} position={[0,0.85,0]}><meshStandardMaterial color={color} metalness={0.15} roughness={0.6} /></RoundedBox>
    <mesh position={[0,1.05,0.36]}><boxGeometry args={[0.8,0.5,0.02]} /><meshStandardMaterial color="#1f2428" /></mesh>
    <mesh position={[0,0.55,0.36]}><boxGeometry args={[0.7,0.2,0.02]} /><meshStandardMaterial color="#304050" /></mesh>
    {[-0.25,0,0.25].map((x)=><mesh key={x} position={[x,0.2,0.36]}><boxGeometry args={[0.12,0.06,0.02]} /><meshStandardMaterial color="#8b9aa8" /></mesh>)}
    <mesh position={[0,0.05,0]}><boxGeometry args={[1.6,0.1,1.1]} /><meshStandardMaterial color="#4a4742" /></mesh>
    <Label text="Display / LEDs" pos={[0,1.55,0.5]} />
  </group>;
}

function SwitchModel({ color }: { color: string }) {
  return <group>
    <mesh position={[0,0.55,0]}><boxGeometry args={[2.2,0.12,0.5]} /><meshStandardMaterial color={color} roughness={0.55} /></mesh>
    {[-0.8,0,0.8].map((x)=><group key={x}><mesh position={[x,0.2,0]}><cylinderGeometry args={[0.05,0.05,0.4,12]} /><meshStandardMaterial color="#7a756d" /></mesh><mesh position={[x,0.85,0]} rotation={[0,0,x===0?0.3:-0.15]}><cylinderGeometry args={[0.03,0.03,1.2,12]} /><meshStandardMaterial color="#cfc8bc" /></mesh></group>)}
    <mesh position={[0,0.05,0]}><boxGeometry args={[2.6,0.1,1.2]} /><meshStandardMaterial color="#4a4742" /></mesh>
    <Label text="Isolator blades" pos={[0,1.6,0]} />
  </group>;
}

function CapacitorModel({ color }: { color: string }) {
  return <group>
    {[-0.55,0,0.55].map((x)=>[-0.25,0.25].map((z)=><mesh key={`${x}-${z}`} position={[x,0.7,z]}><cylinderGeometry args={[0.22,0.22,1.2,24]} /><meshStandardMaterial color={color} metalness={0.2} roughness={0.5} /></mesh>))}
    <mesh position={[0,1.35,0]}><boxGeometry args={[1.7,0.08,0.9]} /><meshStandardMaterial color="#6b6760" /></mesh>
    <mesh position={[0,0.05,0]}><boxGeometry args={[2.1,0.1,1.3]} /><meshStandardMaterial color="#4a4742" /></mesh>
    <Label text="Capacitor cans" pos={[0,1.6,0]} />
  </group>;
}

function AssetModel({ asset }: { asset: Asset }) {
  const color = conditionColor(asset.condition);
  if (asset.assetType === "Transformer") return <TransformerModel color={color} />;
  if (asset.assetType === "Circuit Breaker") return <BreakerModel color={color} />;
  if (asset.assetType === "Protective Relay") return <RelayModel color={color} />;
  if (asset.assetType === "Disconnect Switch") return <SwitchModel color={color} />;
  if (asset.assetType === "Capacitor Bank") return <CapacitorModel color={color} />;
  return <TransformerModel color={color} />;
}

function Marker({ marker, selected, onSelect, onClose, onRemove }: { marker: DamageMarker; selected: boolean; onSelect: () => void; onClose: () => void; onRemove: () => void }) {
  const severityColor = marker.severity === "High" ? "#b84a3a" : marker.severity === "Medium" ? "#c96a2b" : "#b8872f";
  const photos = (marker.photoUrls?.length ? marker.photoUrls : marker.photoUrl ? [marker.photoUrl] : []).filter(Boolean);
  return <group position={marker.position}>
    <mesh onClick={(e)=>{e.stopPropagation(); onSelect();}}><sphereGeometry args={[selected ? 0.09 : 0.075,20,20]} /><meshStandardMaterial color={severityColor} emissive={severityColor} emissiveIntensity={selected ? 0.9 : 0.55} /></mesh>
    <mesh position={[0,-0.12,0]}><cylinderGeometry args={[0.01,0.01,0.16,8]} /><meshStandardMaterial color={severityColor} /></mesh>
    <Html distanceFactor={8} position={[0,0.28,0]} style={{ display: selected ? "block" : "none", pointerEvents: selected ? "auto" : "none" }}>
      <div className="w-64 rounded-md border border-border bg-card/95 p-3 text-xs shadow-lg backdrop-blur">
        <div className="flex items-start justify-between gap-2"><div className="font-medium text-foreground">{marker.severity} severity · {marker.status}</div><button onClick={onClose} className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground" aria-label="Close"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6 6 18M6 6l12 12"/></svg></button></div>
        <div className="mt-1 text-muted-foreground">{marker.note}</div>
        {photos.length > 0 && <div className="mt-2 grid grid-cols-3 gap-1.5">{photos.map((url, i) => <a key={url + i} href={url} target="_blank" rel="noreferrer"><img src={url} alt={`Damage ${i + 1}`} className="h-16 w-full rounded object-cover border border-border/60" /></a>)}</div>}
        <button onClick={onRemove} className="mt-2 text-[11px] font-medium text-critical hover:underline">Remove marker</button>
      </div>
    </Html>
  </group>;
}

function Scene({ asset, onAddMarker, onRemoveMarker, selectedMarkerId, onSelectMarker }: Props) {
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

  const handleClick = (e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); const p = e.point; onAddMarker([Number(p.x.toFixed(3)), Number(p.y.toFixed(3)), Number(p.z.toFixed(3))]); onSelectMarker?.(null); };
  return <>
    <ambientLight intensity={0.65} />
    <directionalLight position={[5,7,4]} intensity={1.3} castShadow />
    <directionalLight position={[-4,3,-3]} intensity={0.35} />
    <Environment preset="city" />
    <Float floatIntensity={0.15} rotationIntensity={0.08}><group onClick={handleClick}><AssetModel asset={asset} /></group></Float>
    {asset.damageMarkers.map((m) => <Marker key={m.id} marker={m} selected={selectedMarkerId === m.id} onSelect={() => onSelectMarker?.(selectedMarkerId === m.id ? null : m.id)} onClose={() => onSelectMarker?.(null)} onRemove={() => onRemoveMarker(m.id)} />)}
    <ContactShadows position={[0,0,0]} opacity={0.35} scale={8} blur={2.4} far={3} />
    <OrbitControls ref={controls} makeDefault minDistance={2.5} maxDistance={9} target={[0,0.9,0]} />
    <gridHelper args={[10,10,"#cfc8bc","#e6e0d6"]} position={[0,-0.01,0]} />
  </>;
}

export function Asset3DViewer({ asset, onAddMarker, onRemoveMarker, selectedMarkerId, onSelectMarker }: Props) {
  return <div className="relative h-[520px] w-full overflow-hidden rounded-lg border border-border/70 bg-gradient-to-b from-[#f3efe8] to-[#e2dbd0]">
    <Canvas camera={{ position: [3.8,2.8,3.8], fov: 45 }}>
      <Scene asset={asset} onAddMarker={onAddMarker} onRemoveMarker={onRemoveMarker} selectedMarkerId={selectedMarkerId} onSelectMarker={onSelectMarker} />
    </Canvas>
    <div className="pointer-events-none absolute left-3 top-3 rounded-md bg-card/90 px-3 py-2 text-[11px] text-muted-foreground shadow-sm backdrop-blur">Drag rotate · Scroll zoom · Click model to place marker · Click marker or list to inspect</div>
    <div className="pointer-events-none absolute right-3 top-3 rounded-md bg-card/90 px-3 py-2 text-[11px] text-muted-foreground shadow-sm backdrop-blur"><span className="font-medium text-foreground">Condition:</span> {asset.condition}</div>
  </div>;
}

