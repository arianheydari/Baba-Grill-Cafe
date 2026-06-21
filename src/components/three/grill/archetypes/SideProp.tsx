'use client';

import { GRILL_COLORS } from '../constants';

export type SidePropVariant =
  | 'pot'
  | 'plate'
  | 'pan'
  | 'breakfast-pan'
  | 'bowl'
  | 'samovar'
  | 'garnish';

export default function SideProp({ variant }: { variant: SidePropVariant }) {
  switch (variant) {
    case 'pot':
      return <StewPot />;
    case 'plate':
      return <ColdPlate />;
    case 'pan':
      return <FlatPlate />;
    case 'breakfast-pan':
      return <BreakfastPan />;
    case 'bowl':
      return <DessertBowl />;
    case 'samovar':
      return <SamovarProp />;
    case 'garnish':
      return <GarnishProp />;
    default:
      return null;
  }
}

function StewPot() {
  return (
    <group position={[0.58, 0.15, 0.14]} rotation={[0, -0.35, 0]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.09, 0.075, 0.11, 16]} />
        <meshStandardMaterial color="#8B5E3C" roughness={0.82} metalness={0.05} />
      </mesh>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.07, 0.09, 0.025, 16]} />
        <meshStandardMaterial color="#6B4A32" roughness={0.78} metalness={0.08} />
      </mesh>
      <mesh position={[0, 0.14, 0]}>
        <sphereGeometry args={[0.012, 6, 6]} />
        <meshStandardMaterial
          color={GRILL_COLORS.smoke}
          transparent
          opacity={0.35}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function ColdPlate() {
  return (
    <group position={[0, 0.16, 0.05]} rotation={[0.04, 0.1, 0]}>
      <mesh>
        <cylinderGeometry args={[0.14, 0.14, 0.012, 24]} />
        <meshStandardMaterial color="#E8E0D0" roughness={0.55} metalness={0.1} />
      </mesh>
      <mesh position={[-0.03, 0.02, 0]}>
        <boxGeometry args={[0.06, 0.025, 0.04]} />
        <meshStandardMaterial color="#27AE60" roughness={0.7} />
      </mesh>
      <mesh position={[0.04, 0.018, 0.02]}>
        <boxGeometry args={[0.05, 0.02, 0.035]} />
        <meshStandardMaterial color="#2ECC71" roughness={0.72} />
      </mesh>
    </group>
  );
}

function FlatPlate() {
  return (
    <group position={[0, 0.17, 0]} rotation={[0.02, 0, 0]}>
      <mesh>
        <boxGeometry args={[0.22, 0.015, 0.16]} />
        <meshStandardMaterial color="#3A3530" roughness={0.65} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.012, 0]}>
        <boxGeometry args={[0.16, 0.008, 0.1]} />
        <meshStandardMaterial color="#8B6914" roughness={0.75} emissive="#6B5010" emissiveIntensity={0.05} />
      </mesh>
    </group>
  );
}

function BreakfastPan() {
  return (
    <group position={[0, 0.17, 0.02]} rotation={[0.03, -0.08, 0]}>
      <mesh>
        <cylinderGeometry args={[0.11, 0.11, 0.018, 20]} />
        <meshStandardMaterial color="#2A2228" roughness={0.55} metalness={0.4} />
      </mesh>
      <mesh position={[-0.03, 0.015, 0]}>
        <sphereGeometry args={[0.035, 10, 10]} />
        <meshStandardMaterial color="#F5E6C8" roughness={0.6} />
      </mesh>
      <mesh position={[0.04, 0.012, 0.02]} rotation={[0, 0.5, Math.PI / 2]}>
        <capsuleGeometry args={[0.012, 0.07, 4, 8]} />
        <meshStandardMaterial color="#8B4513" roughness={0.78} />
      </mesh>
    </group>
  );
}

function DessertBowl() {
  return (
    <group position={[0.56, 0.14, -0.1]} rotation={[0, 0.25, 0]}>
      <mesh>
        <sphereGeometry args={[0.07, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial
          color={GRILL_COLORS.rimLight}
          roughness={0.42}
          metalness={0.55}
        />
      </mesh>
      <mesh position={[0, 0.04, 0]}>
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshStandardMaterial color="#5C3D2E" roughness={0.8} />
      </mesh>
    </group>
  );
}

function SamovarProp() {
  return (
    <group position={[-0.58, 0.14, 0.1]} rotation={[0, 0.4, 0]}>
      <mesh>
        <cylinderGeometry args={[0.055, 0.07, 0.16, 12]} />
        <meshStandardMaterial
          color={GRILL_COLORS.rimLight}
          roughness={0.38}
          metalness={0.7}
        />
      </mesh>
      <mesh position={[0.07, 0.04, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.012, 0.012, 0.06, 8]} />
        <meshStandardMaterial color={GRILL_COLORS.rimLight} metalness={0.75} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <torusGeometry args={[0.04, 0.008, 8, 16]} />
        <meshStandardMaterial color={GRILL_COLORS.rimLight} metalness={0.8} roughness={0.3} />
      </mesh>
    </group>
  );
}

function GarnishProp() {
  return (
    <group position={[0, 0.16, 0.04]}>
      <mesh position={[-0.12, 0, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.01, 20]} />
        <meshStandardMaterial color="#D8D0C0" roughness={0.6} />
      </mesh>
      <mesh position={[-0.12, 0.015, 0]} rotation={[0.2, 0, 0.3]}>
        <boxGeometry args={[0.08, 0.008, 0.025]} />
        <meshStandardMaterial color="#2ECC71" roughness={0.75} />
      </mesh>
      <mesh position={[0.08, 0.01, 0]} rotation={[0.5, 0, -0.4]}>
        <cylinderGeometry args={[0.004, 0.004, 0.14, 6]} />
        <meshStandardMaterial color="#6A6A6A" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0.08, 0.04, 0]} rotation={[0.5, 0, -0.4]}>
        <boxGeometry args={[0.025, 0.008, 0.04]} />
        <meshStandardMaterial color="#27AE60" roughness={0.7} />
      </mesh>
    </group>
  );
}
