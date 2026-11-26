"use client";

import { useMemo, useRef, useState } from "react";
import { Canvas, ThreeEvent } from "@react-three/fiber";
import { Environment, Html, OrbitControls, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import type { Asset, DamageMarker } from "@/lib/types";

interface Props {
  asset: Asset;
  onAddMarker: (position: [number, number, number]) => void;
  onRemoveMarker: (markerId: string) => void;
}

function conditionColor(condition: Asset["condition"]) {
  switch (condition) {
    case "Good":
      return "#4f8a6b";
    case "Fair":
      return "#b8872f";
    case "Poor":
      return "#c96a2b";
    case "Critical":
      return "#b84a3a";
  }
}

function TransformerModel({ color }: { color: string }) {
  return (
    <group>
      <RoundedBox args={[2.2, 1.2, 1.4]} radius={0.05} position={[0, 0.6, 0]}>
        <meshStandardMaterial color={color} metalness={0.25} roughness={0.55} />
      </RoundedBox>
      <RoundedBox args={[2.5, 0.15, 1.7]} radius={0.03} position={[0, 1.27, 0]}>
        <meshStandardMaterial color="#5b5b57" metalness={0.4} roughness={0.4} />
      </RoundedBox>
      {[-0.7, 0, 0.7].map((x) => (
        <group key={x} position={[x, 1.55, 0]}>
          <mesh>
            <cylinderGeometry args={[0.08, 0.08, 0.5, 20]} />
            <meshStandardMaterial color="#8a8378" metalness={0.3} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.32, 0]}>
            <cylinderGeometry args={[0.13, 0.13, 0.12, 20]} />
            <meshStandardMaterial color="#d8d2c8" metalness={0.2} roughness={0.4} />
          </mesh>
        </group>
      ))}
      {[-1.25, 1.25].map((x) => (
        <mesh key={x} position={[x, 0.55, 0]}>
          <boxGeometry args={[0.15, 0.9, 1.1]} />
          <meshStandardMaterial color="#7a756d" metalness={0.2} roughness={0.6} />
        </mesh>
      ))}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[2.8, 0.15, 2]} />
        <meshStandardMaterial color="#4a4742" metalness={0.2} roughness={0.7} />
      </mesh>
    </group>
  );
}

function BreakerModel({ color }: { color: string }) {
  return (
    <group>
      <RoundedBox args={[1.8, 1.8, 1]} radius={0.05} position={[0, 0.95, 0]}>
        <meshStandardMaterial color={color} metalness={0.2} roughness={0.55} />
      </RoundedBox>
      {[-0.45, 0.45].map((x) => (
        <mesh key={x} position={[x, 2.05, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 0.5, 18]} />
          <meshStandardMaterial color="#cfc8bc" metalness={0.3} roughness={0.4} />
        </mesh>
      ))}
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[2.2, 0.1, 1.4]} />
        <meshStandardMaterial color="#4a4742" />
      </mesh>
    </group>
  );
}

function GenericModel({ color }: { color: string }) {
  return (
    <group>
      <RoundedBox args={[1.6, 1.2, 1.2]} radius={0.05} position={[0, 0.65, 0]}>
        <meshStandardMaterial color={color} metalness={0.2} roughness={0.55} />
      </RoundedBox>
      <mesh position={[0, 1.4, 0]}>
        <cylinderGeometry args={[0.25, 0.25, 0.3, 20]} />
        <meshStandardMaterial color="#8a8378" />
      </mesh>
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[2, 0.1, 1.6]} />
        <meshStandardMaterial color="#4a4742" />
      </mesh>
    </group>
  );
}

function AssetModel({ asset }: { asset: Asset }) {
  const color = conditionColor(asset.condition);
  if (asset.assetType === "Transformer") return <TransformerModel color={color} />;
  if (asset.assetType === "Circuit Breaker") return <BreakerModel color={color} />;
  return <GenericModel color={color} />;
}

function Marker({ marker, onRemove }: { marker: DamageMarker; onRemove: () => void }) {
  const [open, setOpen] = useState(false);
  const severityColor = marker.severity === "High" ? "#b84a3a" : marker.severity === "Medium" ? "#c96a2b" : "#b8872f";
  return (
    <group position={marker.position}>
      <mesh onClick={(e) => { e.stopPropagation(); setOpen((v) => !v); }}>
        <sphereGeometry args={[0.07, 20, 20]} />
        <meshStandardMaterial color={severityColor} emissive={severityColor} emissiveIntensity={0.4} />
      </mesh>
      {open && (
        <Html distanceFactor={8} position={[0, 0.25, 0]}>
          <div className="w-52 rounded-md border border-border bg-card/95 p-3 text-xs shadow-lg backdrop-blur">
            <div className="font-medium text-foreground">{marker.severity} severity</div>
            <div className="mt-1 text-muted-foreground">{marker.note}</div>
            <button onClick={onRemove} className="mt-2 text-[11px] font-medium text-critical hover:underline">Remove marker</button>
          </div>
        </Html>
      )}
    </group>
  );
}

function Scene({ asset, onAddMarker, onRemoveMarker }: Props) {
  const groupRef = useRef<THREE.Group>(null);

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const p = e.point;
    onAddMarker([Number(p.x.toFixed(3)), Number(p.y.toFixed(3)), Number(p.z.toFixed(3))]);
  };

  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight position={[4, 6, 4]} intensity={1.2} castShadow />
      <directionalLight position={[-3, 3, -2]} intensity={0.4} />
      <Environment preset="city" />
      <group ref={groupRef} onClick={handleClick}>
        <AssetModel asset={asset} />
      </group>
      {asset.damageMarkers.map((m) => (
        <Marker key={m.id} marker={m} onRemove={() => onRemoveMarker(m.id)} />
      ))}
      <OrbitControls makeDefault minDistance={2.5} maxDistance={8} target={[0, 0.8, 0]} />
      <gridHelper args={[10, 10, "#cfc8bc", "#e6e0d6"]} position={[0, -0.01, 0]} />
    </>
  );
}

export function Asset3DViewer({ asset, onAddMarker, onRemoveMarker }: Props) {
  return (
    <div className="relative h-[420px] w-full overflow-hidden rounded-lg border border-border/70 bg-gradient-to-b from-[#f3efe8] to-[#e8e1d6]">
      <Canvas camera={{ position: [3.5, 2.6, 3.5], fov: 45 }}>
        <Scene asset={asset} onAddMarker={onAddMarker} onRemoveMarker={onRemoveMarker} />
      </Canvas>
      <div className="pointer-events-none absolute left-3 top-3 rounded-md bg-card/90 px-3 py-2 text-[11px] text-muted-foreground shadow-sm backdrop-blur">
        Drag to rotate · Scroll to zoom · Click model to place damage marker
      </div>
    </div>
  );
}
