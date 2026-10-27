import React, { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface RubikColors {
  up: string;    // +Y (Top face)
  down: string;  // -Y (Bottom face)
  left: string;  // -X (Left face)
  right: string; // +X (Right face)
  front: string; // +Z (Front face)
  back: string;  // -Z (Back face)
  internal: string; // Internal core chassis
}

export const DEFAULT_BAUHAUS_COLORS: RubikColors = {
  up: '#FFFFFF',      // White
  down: '#FFFF00',    // Bauhaus Yellow
  left: '#FF6600',    // Bauhaus Orange
  right: '#FF0000',   // Bauhaus Red
  front: '#0000FF',   // Bauhaus Blue
  back: '#00A859',    // Bauhaus Green
  internal: '#121212' // Black Chassis
};

export const COLOR_PALETTES: { id: string; nameEn: string; nameVi: string; colors: RubikColors }[] = [
  {
    id: 'bauhaus',
    nameEn: 'Bauhaus Primary',
    nameVi: 'Chuẩn Bauhaus',
    colors: {
      up: '#FFFFFF',
      down: '#FFFF00',
      left: '#FF6600',
      right: '#FF0000',
      front: '#0000FF',
      back: '#00A859',
      internal: '#121212',
    },
  },
  {
    id: 'wca',
    nameEn: 'Classic WCA',
    nameVi: 'Thi đấu WCA',
    colors: {
      up: '#FFFFFF',
      down: '#FFD500',
      left: '#FF5800',
      right: '#B71234',
      front: '#0046AD',
      back: '#009B48',
      internal: '#1A1A1A',
    },
  },
  {
    id: 'monochrome',
    nameEn: 'Noir Minimal',
    nameVi: 'Đơn sắc Noir',
    colors: {
      up: '#FFFFFF',
      down: '#27272A',
      left: '#52525B',
      right: '#FF0000',
      front: '#A1A1AA',
      back: '#E4E4E7',
      internal: '#09090B',
    },
  },
  {
    id: 'cyberpunk',
    nameEn: 'Cyber Neon',
    nameVi: 'Điện toán Neon',
    colors: {
      up: '#00F0FF',
      down: '#FFE600',
      left: '#FF5E00',
      right: '#9D00FF',
      front: '#39FF14',
      back: '#FF0055',
      internal: '#0A0A0A',
    },
  },
  {
    id: 'pastel',
    nameEn: 'Pastel Studio',
    nameVi: 'Phấn màu Pastel',
    colors: {
      up: '#F8FAFC',
      down: '#FEF08A',
      left: '#FB923C',
      right: '#F87171',
      front: '#60A5FA',
      back: '#34D399',
      internal: '#1E293B',
    },
  },
];

interface CubieProps {
  initialPos: [number, number, number];
  size: number;
  colors: RubikColors;
  roughness: number;
  metalness: number;
  cubeStyle?: 'speedcube' | 'borderless';
}

const Cubie = ({
  initialPos,
  size,
  colors,
  roughness,
  metalness,
  cubeStyle = 'speedcube',
}: CubieProps) => {
  const maxCoord = (size - 1) / 2;
  const isRight = initialPos[0] > maxCoord - 0.1;
  const isLeft = initialPos[0] < -maxCoord + 0.1;
  const isUp = initialPos[1] > maxCoord - 0.1;
  const isDown = initialPos[1] < -maxCoord + 0.1;
  const isFront = initialPos[2] > maxCoord - 0.1;
  const isBack = initialPos[2] < -maxCoord + 0.1;

  // Tile dimensions
  const tileSize = cubeStyle === 'borderless' ? 0.95 : 0.86;
  const tileThickness = 0.025;
  const tileOffset = 0.48 + tileThickness / 2;

  return (
    <group
      ref={(node) => {
        if (node && !node.userData.initialized) {
          node.position.set(...initialPos);
          node.userData.initialized = true;
        }
      }}
    >
      {/* Base black chassis / core body */}
      <mesh>
        <boxGeometry args={[0.96, 0.96, 0.96]} />
        <meshStandardMaterial
          color={colors.internal || '#121212'}
          roughness={0.4}
          metalness={0.05}
        />
      </mesh>

      {/* Up face (+Y) */}
      {isUp && (
        <mesh position={[0, tileOffset, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <boxGeometry args={[tileSize, tileSize, tileThickness]} />
          <meshStandardMaterial
            color={colors.up}
            roughness={roughness}
            metalness={metalness}
          />
        </mesh>
      )}

      {/* Down face (-Y) */}
      {isDown && (
        <mesh position={[0, -tileOffset, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <boxGeometry args={[tileSize, tileSize, tileThickness]} />
          <meshStandardMaterial
            color={colors.down}
            roughness={roughness}
            metalness={metalness}
          />
        </mesh>
      )}

      {/* Right face (+X) */}
      {isRight && (
        <mesh position={[tileOffset, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <boxGeometry args={[tileSize, tileSize, tileThickness]} />
          <meshStandardMaterial
            color={colors.right}
            roughness={roughness}
            metalness={metalness}
          />
        </mesh>
      )}

      {/* Left face (-X) */}
      {isLeft && (
        <mesh position={[-tileOffset, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <boxGeometry args={[tileSize, tileSize, tileThickness]} />
          <meshStandardMaterial
            color={colors.left}
            roughness={roughness}
            metalness={metalness}
          />
        </mesh>
      )}

      {/* Front face (+Z) */}
      {isFront && (
        <mesh position={[0, 0, tileOffset]} rotation={[0, 0, 0]}>
          <boxGeometry args={[tileSize, tileSize, tileThickness]} />
          <meshStandardMaterial
            color={colors.front}
            roughness={roughness}
            metalness={metalness}
          />
        </mesh>
      )}

      {/* Back face (-Z) */}
      {isBack && (
        <mesh position={[0, 0, -tileOffset]} rotation={[0, Math.PI, 0]}>
          <boxGeometry args={[tileSize, tileSize, tileThickness]} />
          <meshStandardMaterial
            color={colors.back}
            roughness={roughness}
            metalness={metalness}
          />
        </mesh>
      )}
    </group>
  );
};

export interface RubikCubeProps {
  size: number;
  rotationQueue: { axis: 'x' | 'y' | 'z'; layer: number; direction: number }[];
  onRotationEnd: () => void;
  colors?: RubikColors;
  roughness?: number;
  metalness?: number;
  cubeStyle?: 'speedcube' | 'borderless';
}

export const RubikCube = ({
  size,
  rotationQueue,
  onRotationEnd,
  colors = DEFAULT_BAUHAUS_COLORS,
  roughness = 0.25,
  metalness = 0.08,
  cubeStyle = 'speedcube',
}: RubikCubeProps) => {
  const groupRef = useRef<THREE.Group>(null);
  const [cubies, setCubies] = useState<[number, number, number][]>([]);
  const rotating = useRef(false);

  useEffect(() => {
    const newCubies: [number, number, number][] = [];
    const offset = (size - 1) / 2;
    for (let x = 0; x < size; x++) {
      for (let y = 0; y < size; y++) {
        for (let z = 0; z < size; z++) {
          newCubies.push([x - offset, y - offset, z - offset]);
        }
      }
    }
    setCubies(newCubies);
  }, [size]);

  useFrame(() => {
    if (rotationQueue.length > 0 && !rotating.current && groupRef.current) {
      const move = rotationQueue[0];
      rotating.current = true;

      const layerCubies: THREE.Object3D[] = [];

      groupRef.current.children.forEach((child) => {
        if (Math.abs(child.position[move.axis] - move.layer) < 0.1) {
          layerCubies.push(child);
        }
      });

      const pivot = new THREE.Group();
      groupRef.current.add(pivot);
      layerCubies.forEach((c) => pivot.add(c));

      const startTime = performance.now();
      const duration = 200;
      const targetRotation = (Math.PI / 2) * move.direction;

      const animate = (time: number) => {
        const elapsed = time - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 3); // easeOutCubic

        pivot.rotation[move.axis] = ease * targetRotation;

        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          pivot.updateMatrixWorld();
          layerCubies.forEach((c) => {
            const worldPos = new THREE.Vector3();
            const worldQuat = new THREE.Quaternion();
            c.getWorldPosition(worldPos);
            c.getWorldQuaternion(worldQuat);

            groupRef.current!.add(c);
            c.position.copy(worldPos);
            c.quaternion.copy(worldQuat);

            // Fix numerical precision
            c.position.x = Math.round(c.position.x * 2) / 2;
            c.position.y = Math.round(c.position.y * 2) / 2;
            c.position.z = Math.round(c.position.z * 2) / 2;
          });
          groupRef.current!.remove(pivot);
          rotating.current = false;
          onRotationEnd();
        }
      };

      requestAnimationFrame(animate);
    }
  });

  return (
    <group ref={groupRef}>
      {cubies.map((pos, i) => (
        <Cubie
          key={`${size}-${i}`}
          initialPos={pos}
          size={size}
          colors={colors}
          roughness={roughness}
          metalness={metalness}
          cubeStyle={cubeStyle}
        />
      ))}
    </group>
  );
};
