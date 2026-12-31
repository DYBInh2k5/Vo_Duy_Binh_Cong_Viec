import React, { useRef, useState, useEffect, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, RoundedBox, ContactShadows, Float } from '@react-three/drei';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ErrorBoundary } from './ErrorBoundary';
import { VDBLogo } from './VDBLogo';
import { useTheme } from '../context/ThemeContext';

const DESK_TOP_Y = 0.78;
const CODE_LINES = [
  'import { Grid, Bauhaus } from "@cody/ui";',
  'const architect = "Vo Duy Binh (coDY)";',
  '',
  'export async function deploySystem() {',
  '  const stack = ["React", "TS", "Flutter"];',
  '  const pipeline = await buildRAG({',
  '    vectorDB: "Pinecone",',
  '    model: "gemini-flash",',
  '  });',
  '  return { status: "LIVE", stack, pipeline };',
  '}',
  '// Form follows function — GPA 3.2/4.0',
  'npm run build  // ✓ 0 errors',
];

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function drawMainCodeScreen(ctx: CanvasRenderingContext2D, w: number, h: number, tick: number) {
  ctx.fillStyle = '#0F1115';
  ctx.fillRect(0, 0, w, h);

  // Title bar
  ctx.fillStyle = '#1B1F27';
  ctx.fillRect(0, 0, w, 28);
  const dots = ['#D02020', '#FFD700', '#2850CE'];
  dots.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(16 + i * 16, 14, 5, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = '#E5E7EB';
  ctx.font = 'bold 12px monospace';
  ctx.fillText('portfolio-app.tsx', 72, 18);

  // Active tab accent bar
  ctx.fillStyle = '#FFD700';
  ctx.fillRect(68, 25, 132, 3);

  // Sidebar strip
  ctx.fillStyle = '#161920';
  ctx.fillRect(0, 28, 34, h - 28);
  ctx.fillStyle = '#2850CE';
  ctx.fillRect(8, 44, 18, 12);
  ctx.fillStyle = '#D02020';
  ctx.fillRect(8, 66, 18, 12);
  ctx.fillStyle = '#FFD700';
  ctx.fillRect(8, 88, 18, 12);

  // Typing progress across lines
  const totalChars = CODE_LINES.reduce((acc, line) => acc + line.length + 1, 0);
  const cursorPos = tick % (totalChars + 26);
  let consumed = 0;

  ctx.font = 'bold 13px monospace';
  CODE_LINES.forEach((line, idx) => {
    const y = 52 + idx * 18;
    // Line number
    ctx.fillStyle = '#4B5563';
    ctx.fillText(String(idx + 1).padStart(2, '0'), 42, y);

    const remaining = cursorPos - consumed;
    const shown = remaining <= 0 ? '' : line.slice(0, Math.min(line.length, remaining));
    consumed += line.length + 1;

    if (shown.length > 0) {
      if (line.trim().startsWith('//')) {
        ctx.fillStyle = '#6B7280';
      } else if (line.includes('import') || line.includes('export') || line.includes('return')) {
        ctx.fillStyle = '#60A5FA';
      } else if (line.includes('const')) {
        ctx.fillStyle = '#FFD700';
      } else if (line.includes('LIVE') || line.includes('errors')) {
        ctx.fillStyle = '#34D399';
      } else if (line.includes('React') || line.includes('Pinecone') || line.includes('gemini')) {
        ctx.fillStyle = '#F87171';
      } else {
        ctx.fillStyle = '#F3F4F6';
      }
      ctx.fillText(shown, 68, y);

      // Blinking cursor on active line
      if (remaining >= 0 && remaining <= line.length && Math.floor(tick / 4) % 2 === 0) {
        const textWidth = ctx.measureText(shown).width;
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(70 + textWidth, y - 11, 7, 14);
      }
    }
  });

  // Status bar
  ctx.fillStyle = '#2850CE';
  ctx.fillRect(0, h - 22, w, 22);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 11px monospace';
  ctx.fillText('TYPE: TS  |  BUILD: PASS  |  BAUHAUS v2.0', 12, h - 7);
}

function drawSideTerminalScreen(ctx: CanvasRenderingContext2D, w: number, h: number, tick: number) {
  ctx.fillStyle = '#111216';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#D02020';
  ctx.fillRect(0, 0, w, 30);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 14px monospace';
  ctx.fillText('TERMINAL // LIVE', 14, 20);

  const logs = [
    '> vite build',
    '✓ modules transformed',
    '✓ chunks optimized',
    '> tsc --noEmit',
    '✓ 0 type errors',
    '> ai.rag.index()',
    '✓ embeddings synced',
    '> status: READY',
  ];

  ctx.font = 'bold 13px monospace';
  const visibleCount = (Math.floor(tick / 6) % logs.length) + 1;
  logs.forEach((line, idx) => {
    const y = 62 + idx * 28;
    if (idx < visibleCount) {
      ctx.fillStyle = line.startsWith('✓') ? '#34D399' : line.startsWith('>') ? '#FFD700' : '#E5E7EB';
      ctx.fillText(line, 14, y);
    }
  });

  // Mini Bauhaus chart bars at bottom
  const barColors = ['#D02020', '#2850CE', '#FFD700', '#34D399', '#F3F4F6'];
  barColors.forEach((color, idx) => {
    const bh = 28 + Math.round(((Math.sin(tick * 0.25 + idx * 1.1) + 1) / 2) * 70);
    ctx.fillStyle = color;
    ctx.fillRect(16 + idx * 45, h - 24 - bh, 34, bh);
  });

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 11px monospace';
  ctx.fillText('CPU / RAG METRICS', 16, h - 8);
}

const StudioEnvironment: React.FC = () => {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    const prevEnv = scene.environment;
    scene.environment = envTarget.texture;
    pmrem.dispose();

    return () => {
      scene.environment = prevEnv;
      envTarget.dispose();
    };
  }, [gl, scene]);

  return null;
};

interface WorkstationProps {
  mode: string;
}

const DeveloperWorkstation: React.FC<WorkstationProps> = ({ mode }) => {
  const isDark = mode === 'bauhaus-dark';
  const headRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftHandRef = useRef<THREE.Group>(null);
  const rightHandRef = useRef<THREE.Group>(null);
  const fan1Ref = useRef<THREE.Group>(null);
  const fan2Ref = useRef<THREE.Group>(null);
  const steam1Ref = useRef<THREE.Mesh>(null);
  const steam2Ref = useRef<THREE.Mesh>(null);
  const lastDrawRef = useRef(0);
  const tickRef = useRef(0);

  const { mainTex, mainCtx, sideTex, sideCtx } = useMemo(() => {
    const mCanvas = document.createElement('canvas');
    mCanvas.width = 512;
    mCanvas.height = 288;
    const mCtx = mCanvas.getContext('2d')!;
    drawMainCodeScreen(mCtx, mCanvas.width, mCanvas.height, 45);
    const mTex = new THREE.CanvasTexture(mCanvas);
    mTex.colorSpace = THREE.SRGBColorSpace;
    mTex.anisotropy = 4;

    const sCanvas = document.createElement('canvas');
    sCanvas.width = 256;
    sCanvas.height = 420;
    const sCtx = sCanvas.getContext('2d')!;
    drawSideTerminalScreen(sCtx, sCanvas.width, sCanvas.height, 12);
    const sTex = new THREE.CanvasTexture(sCanvas);
    sTex.colorSpace = THREE.SRGBColorSpace;
    sTex.anisotropy = 4;

    return { mainTex: mTex, mainCtx: mCtx, sideTex: sTex, sideCtx: sCtx };
  }, []);

  useEffect(() => {
    return () => {
      mainTex.dispose();
      sideTex.dispose();
    };
  }, [mainTex, sideTex]);

  const keycapLayout = useMemo(() => {
    const caps: Array<{ x: number; z: number; w: number; color: string }> = [];
    const rows = 4;
    for (let r = 0; r < rows; r++) {
      const z = -0.095 + r * 0.062;
      const count = r === 3 ? 7 : 11;
      for (let c = 0; c < count; c++) {
        let x = -0.25 + c * 0.05;
        let w = 0.04;
        let color = r === 0 && c === 0 ? '#D02020' : r === 2 && c === 10 ? '#FFD700' : '#F3F4F6';
        if (r === 3) {
          if (c === 3) {
            w = 0.19;
            x = 0.0;
            color = '#2850CE';
          } else if (c < 3) {
            x = -0.25 + c * 0.05;
          } else {
            x = 0.14 + (c - 4) * 0.05;
          }
        }
        caps.push({ x, z, w, color });
      }
    }
    return caps;
  }, []);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.getElapsedTime();

    // Update live code screens ~10 FPS
    if (t - lastDrawRef.current > 0.11) {
      lastDrawRef.current = t;
      tickRef.current += 1;
      drawMainCodeScreen(mainCtx, 512, 288, tickRef.current);
      mainTex.needsUpdate = true;
      drawSideTerminalScreen(sideCtx, 256, 420, tickRef.current);
      sideTex.needsUpdate = true;
    }

    // Subtle breathing on torso
    if (torsoRef.current) {
      torsoRef.current.position.y = 0.94 + Math.sin(t * 2.1) * 0.008;
    }

    // Head glances between main screen and vertical terminal
    if (headRef.current) {
      headRef.current.rotation.y = Math.sin(t * 0.75) * 0.14 - 0.05;
      headRef.current.rotation.x = 0.08 + Math.sin(t * 1.4) * 0.035;
      headRef.current.rotation.z = Math.sin(t * 0.6) * 0.02;
    }

    // Active typing motion on left and right arms & hands (small natural pivot so hands stay flush above keys)
    if (leftArmRef.current) {
      leftArmRef.current.rotation.x = Math.sin(t * 14.5) * 0.022;
      leftArmRef.current.rotation.z = Math.sin(t * 4.2) * 0.015;
    }
    if (rightArmRef.current) {
      rightArmRef.current.rotation.x = Math.cos(t * 16.2) * 0.024;
      rightArmRef.current.rotation.z = Math.cos(t * 3.8) * 0.015;
    }
    if (leftHandRef.current) {
      leftHandRef.current.position.y = -0.255 + Math.sin(t * 21) * 0.016;
      leftHandRef.current.position.x = 0.15 + Math.sin(t * 3.1) * 0.025;
      leftHandRef.current.rotation.x = 0.12 + Math.sin(t * 21) * 0.12;
    }
    if (rightHandRef.current) {
      rightHandRef.current.position.y = -0.255 + Math.cos(t * 23) * 0.016;
      rightHandRef.current.position.x = -0.15 + Math.cos(t * 2.7) * 0.025;
      rightHandRef.current.rotation.x = 0.12 + Math.cos(t * 23) * 0.12;
    }

    // Spin PC front case fans cleanly around Z axis
    if (fan1Ref.current) fan1Ref.current.rotation.z += delta * 7.5;
    if (fan2Ref.current) fan2Ref.current.rotation.z += delta * 8.2;

    // Gentle rising coffee steam
    if (steam1Ref.current) {
      const p1 = (t * 0.55) % 1;
      steam1Ref.current.position.y = 0.17 + p1 * 0.18;
      steam1Ref.current.scale.setScalar(0.6 + p1 * 0.8);
      (steam1Ref.current.material as THREE.MeshStandardMaterial).opacity = (1 - p1) * 0.35;
    }
    if (steam2Ref.current) {
      const p2 = ((t * 0.55) + 0.5) % 1;
      steam2Ref.current.position.y = 0.17 + p2 * 0.18;
      steam2Ref.current.scale.setScalar(0.6 + p2 * 0.8);
      (steam2Ref.current.material as THREE.MeshStandardMaterial).opacity = (1 - p2) * 0.35;
    }
  });

  const deskColor = isDark ? '#2B2B30' : '#F3EFEA';
  const deskTrim = isDark ? '#FFD700' : '#1C1B1B';
  const floorBase = isDark ? '#222124' : '#ECEAE6';

  return (
    <group position={[0, -0.78, 0]}>
      {/* Grounded Bauhaus Floor Platform */}
      <RoundedBox args={[4.4, 0.12, 3.6]} radius={0.03} position={[0, -0.06, 0.08]} receiveShadow>
        <meshStandardMaterial color={floorBase} roughness={0.92} metalness={0.04} />
      </RoundedBox>
      <gridHelper
        args={[
          4.2,
          12,
          isDark ? 0xffd700 : 0x1c1b1b,
          isDark ? 0x3b3b42 : 0xd4d0ca,
        ]}
        position={[0, 0.004, 0.08]}
      />

      {/* Accent corner tile strip on platform */}
      <mesh position={[-1.95, 0.005, 1.55]} receiveShadow>
        <boxGeometry args={[0.38, 0.01, 0.38]} />
        <meshStandardMaterial color="#D02020" roughness={0.6} polygonOffset polygonOffsetFactor={-1} />
      </mesh>
      <mesh position={[-1.52, 0.005, 1.55]} receiveShadow>
        <boxGeometry args={[0.38, 0.01, 0.38]} />
        <meshStandardMaterial color="#FFD700" roughness={0.6} polygonOffset polygonOffsetFactor={-1} />
      </mesh>
      <mesh position={[-1.09, 0.005, 1.55]} receiveShadow>
        <boxGeometry args={[0.38, 0.01, 0.38]} />
        <meshStandardMaterial color="#2850CE" roughness={0.6} polygonOffset polygonOffsetFactor={-1} />
      </mesh>

      {/* ================= DESK ================= */}
      <group position={[0, 0, -0.35]}>
        {/* Tabletop */}
        <RoundedBox args={[2.85, 0.07, 1.25]} radius={0.02} position={[0, DESK_TOP_Y - 0.035, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={deskColor} roughness={0.65} metalness={0.05} />
        </RoundedBox>
        {/* Front Bauhaus accent edge strip */}
        <mesh position={[0, DESK_TOP_Y - 0.035, 0.628]}>
          <boxGeometry args={[2.76, 0.022, 0.012]} />
          <meshStandardMaterial color={deskTrim} roughness={0.4} metalness={0.5} />
        </mesh>

        {/* Left & Right industrial steel frame legs */}
        {[-1.24, 1.24].map((xPos, i) => (
          <group key={i} position={[xPos, 0, 0]}>
            <mesh position={[0, 0.36, -0.45]} castShadow receiveShadow>
              <boxGeometry args={[0.07, 0.72, 0.07]} />
              <meshStandardMaterial color="#1C1B1B" roughness={0.35} metalness={0.75} />
            </mesh>
            <mesh position={[0, 0.36, 0.45]} castShadow receiveShadow>
              <boxGeometry args={[0.07, 0.72, 0.07]} />
              <meshStandardMaterial color="#1C1B1B" roughness={0.35} metalness={0.75} />
            </mesh>
            {/* Horizontal foot bar */}
            <mesh position={[0, 0.035, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.08, 0.05, 1.04]} />
              <meshStandardMaterial color="#1C1B1B" roughness={0.3} metalness={0.8} />
            </mesh>
            {/* Yellow leveling feet */}
            <mesh position={[0, 0.008, -0.45]}>
              <cylinderGeometry args={[0.045, 0.045, 0.016, 12]} />
              <meshStandardMaterial color="#FFD700" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.008, 0.45]}>
              <cylinderGeometry args={[0.045, 0.045, 0.016, 12]} />
              <meshStandardMaterial color="#FFD700" roughness={0.5} />
            </mesh>
          </group>
        ))}

        {/* Rear crossbar */}
        <mesh position={[0, 0.45, -0.45]} castShadow>
          <boxGeometry args={[2.45, 0.055, 0.055]} />
          <meshStandardMaterial color="#1C1B1B" roughness={0.35} metalness={0.75} />
        </mesh>

        {/* Extended Desk Mat */}
        <RoundedBox args={[1.38, 0.014, 0.56]} radius={0.006} position={[0.02, DESK_TOP_Y + 0.007, 0.28]} receiveShadow>
          <meshStandardMaterial color="#18181B" roughness={0.95} metalness={0.02} />
        </RoundedBox>
        <mesh position={[0.02, DESK_TOP_Y + 0.015, 0.555]}>
          <boxGeometry args={[1.34, 0.003, 0.012]} />
          <meshStandardMaterial color="#D02020" roughness={0.6} />
        </mesh>

        {/* ================= MAIN WIDE MONITOR ================= */}
        <group position={[-0.08, DESK_TOP_Y, -0.22]} rotation={[0, 0.04, 0]}>
          {/* Base plate */}
          <RoundedBox args={[0.42, 0.022, 0.24]} radius={0.008} position={[0, 0.011, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#27272A" roughness={0.35} metalness={0.75} />
          </RoundedBox>
          {/* Stand pillar */}
          <mesh position={[0, 0.25, -0.06]} castShadow>
            <boxGeometry args={[0.075, 0.48, 0.055]} />
            <meshStandardMaterial color="#3F3F46" roughness={0.3} metalness={0.85} />
          </mesh>
          {/* Monitor chassis */}
          <group position={[0, 0.48, 0.02]}>
            <RoundedBox args={[1.28, 0.72, 0.055]} radius={0.018} castShadow>
              <meshStandardMaterial color="#18181B" roughness={0.35} metalness={0.6} />
            </RoundedBox>
            {/* Glowing animated code canvas */}
            <mesh position={[0, 0.01, 0.03]}>
              <planeGeometry args={[1.2, 0.64]} />
              <meshStandardMaterial
                map={mainTex}
                emissiveMap={mainTex}
                emissive="#ffffff"
                emissiveIntensity={0.65}
                roughness={0.22}
                metalness={0.05}
              />
            </mesh>
            {/* Webcam dot */}
            <mesh position={[0, 0.34, 0.03]}>
              <sphereGeometry args={[0.01, 10, 10]} />
              <meshStandardMaterial color="#3F3F46" roughness={0.2} metalness={0.8} />
            </mesh>
            {/* Power LED */}
            <mesh position={[0.56, -0.34, 0.03]}>
              <boxGeometry args={[0.03, 0.008, 0.008]} />
              <meshStandardMaterial color="#FFD700" emissive="#FFD700" emissiveIntensity={1.6} />
            </mesh>
          </group>
        </group>

        {/* ================= SECONDARY VERTICAL MONITOR ================= */}
        <group position={[0.88, DESK_TOP_Y, -0.14]} rotation={[0, -0.44, 0]}>
          <RoundedBox args={[0.3, 0.02, 0.2]} radius={0.008} position={[0, 0.01, 0]} castShadow>
            <meshStandardMaterial color="#27272A" roughness={0.35} metalness={0.75} />
          </RoundedBox>
          <mesh position={[0, 0.27, -0.05]} castShadow>
            <boxGeometry args={[0.055, 0.52, 0.045]} />
            <meshStandardMaterial color="#3F3F46" roughness={0.3} metalness={0.85} />
          </mesh>
          <group position={[0, 0.49, 0.02]}>
            <RoundedBox args={[0.52, 0.82, 0.05]} radius={0.015} castShadow>
              <meshStandardMaterial color="#18181B" roughness={0.35} metalness={0.6} />
            </RoundedBox>
            <mesh position={[0, 0, 0.028]}>
              <planeGeometry args={[0.45, 0.74]} />
              <meshStandardMaterial
                map={sideTex}
                emissiveMap={sideTex}
                emissive="#ffffff"
                emissiveIntensity={0.6}
                roughness={0.22}
              />
            </mesh>
          </group>
        </group>

        {/* ================= MECHANICAL KEYBOARD ================= */}
        <group position={[-0.08, DESK_TOP_Y + 0.025, 0.34]} rotation={[0.06, 0, 0]}>
          <RoundedBox args={[0.62, 0.032, 0.26]} radius={0.008} castShadow receiveShadow>
            <meshStandardMaterial color="#18181B" roughness={0.35} metalness={0.6} />
          </RoundedBox>
          {keycapLayout.map((cap, idx) => (
            <mesh key={idx} position={[cap.x, 0.023, cap.z]} castShadow>
              <boxGeometry args={[cap.w, 0.02, 0.044]} />
              <meshStandardMaterial color={cap.color} roughness={0.55} metalness={0.05} />
            </mesh>
          ))}
        </group>

        {/* ================= MOUSE ================= */}
        <group position={[0.42, DESK_TOP_Y + 0.03, 0.35]}>
          <RoundedBox args={[0.11, 0.044, 0.17]} radius={0.02} castShadow>
            <meshStandardMaterial color="#F3F4F6" roughness={0.3} metalness={0.1} />
          </RoundedBox>
          <mesh position={[0, 0.023, -0.035]}>
            <boxGeometry args={[0.015, 0.012, 0.04]} />
            <meshStandardMaterial color="#D02020" roughness={0.4} />
          </mesh>
        </group>

        {/* ================= GLASS-PANEL BAUHAUS PC TOWER ================= */}
        <group position={[-1.08, DESK_TOP_Y, -0.08]} rotation={[0, 0.22, 0]}>
          {/* Solid structural back/bottom/top chassis */}
          <RoundedBox args={[0.42, 0.68, 0.68]} radius={0.015} position={[0, 0.34, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#1C1B1B" roughness={0.35} metalness={0.75} />
          </RoundedBox>
          {/* Tempered glass right side recess */}
          <mesh position={[0.213, 0.36, 0.02]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[0.56, 0.52]} />
            <meshStandardMaterial
              color="#93C5FD"
              transparent
              opacity={0.18}
              roughness={0.1}
              metalness={0.9}
              depthWrite={false}
            />
          </mesh>
          {/* Visible GPU bar inside */}
          <mesh position={[0.12, 0.32, 0.02]}>
            <boxGeometry args={[0.15, 0.065, 0.42]} />
            <meshStandardMaterial color="#27272A" roughness={0.3} metalness={0.85} />
          </mesh>
          <mesh position={[0.2, 0.32, 0.02]}>
            <boxGeometry args={[0.01, 0.018, 0.36]} />
            <meshStandardMaterial color="#FFD700" emissive="#FFD700" emissiveIntensity={1.6} />
          </mesh>
          {/* Internal CPU cooler ring visible through tempered glass */}
          <mesh position={[0.19, 0.48, -0.04]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.055, 0.01, 8, 20]} />
            <meshStandardMaterial color="#2850CE" emissive="#2850CE" emissiveIntensity={1.6} />
          </mesh>
          {/* Dual glowing front fans */}
          {[0.24, 0.48].map((fy, i) => (
            <group key={i} position={[0.04, fy, 0.346]}>
              <mesh>
                <torusGeometry args={[0.088, 0.012, 10, 24]} />
                <meshStandardMaterial
                  color={i === 0 ? '#D02020' : '#2850CE'}
                  emissive={i === 0 ? '#D02020' : '#2850CE'}
                  emissiveIntensity={1.8}
                />
              </mesh>
              <group ref={i === 0 ? fan1Ref : fan2Ref}>
                <mesh>
                  <boxGeometry args={[0.15, 0.02, 0.008]} />
                  <meshStandardMaterial color="#E5E7EB" roughness={0.4} />
                </mesh>
                <mesh rotation={[0, 0, Math.PI / 2]}>
                  <boxGeometry args={[0.15, 0.02, 0.008]} />
                  <meshStandardMaterial color="#E5E7EB" roughness={0.4} />
                </mesh>
              </group>
            </group>
          ))}
          {/* Front Bauhaus vertical accent stripe */}
          <mesh position={[-0.14, 0.34, 0.342]}>
            <boxGeometry args={[0.055, 0.62, 0.01]} />
            <meshStandardMaterial color="#2850CE" roughness={0.4} />
          </mesh>
          {/* Power LED button */}
          <mesh position={[0, 0.682, 0.25]}>
            <cylinderGeometry args={[0.018, 0.018, 0.012, 16]} />
            <meshStandardMaterial color="#FFD700" emissive="#FFD700" emissiveIntensity={1.5} />
          </mesh>
        </group>

        {/* ================= BAUHAUS DESK LAMP ================= */}
        <group position={[-0.76, DESK_TOP_Y, -0.44]}>
          <mesh position={[0, 0.018, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.14, 0.036, 20]} />
            <meshStandardMaterial color="#FFD700" roughness={0.35} metalness={0.3} />
          </mesh>
          <mesh position={[0, 0.28, -0.05]} rotation={[-0.22, 0, 0]} castShadow>
            <cylinderGeometry args={[0.014, 0.014, 0.56, 12]} />
            <meshStandardMaterial color="#1C1B1B" roughness={0.3} metalness={0.85} />
          </mesh>
          <mesh position={[0, 0.66, 0.05]} rotation={[0.42, 0, 0]} castShadow>
            <cylinderGeometry args={[0.014, 0.014, 0.38, 12]} />
            <meshStandardMaterial color="#1C1B1B" roughness={0.3} metalness={0.85} />
          </mesh>
          {/* Cone lampshade */}
          <group position={[0.02, 0.72, 0.2]} rotation={[0.6, 0, -0.15]}>
            <mesh castShadow>
              <coneGeometry args={[0.13, 0.16, 20, 1, false]} />
              <meshStandardMaterial color="#FFD700" roughness={0.35} metalness={0.25} />
            </mesh>
            <mesh position={[0, -0.075, 0]}>
              <sphereGeometry args={[0.045, 16, 16]} />
              <meshStandardMaterial color="#FFFBEB" emissive="#FEF08A" emissiveIntensity={2.0} />
            </mesh>
          </group>
        </group>

        {/* ================= COFFEE MUG + STEAM ================= */}
        <group position={[-0.64, DESK_TOP_Y, 0.32]}>
          <mesh position={[0, 0.075, 0]} castShadow>
            <cylinderGeometry args={[0.068, 0.06, 0.15, 20]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.25} metalness={0.05} />
          </mesh>
          <mesh position={[0, 0.145, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.058, 18]} />
            <meshStandardMaterial color="#3E2723" roughness={0.2} />
          </mesh>
          {/* Handle */}
          <mesh position={[-0.07, 0.075, 0]} rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.036, 0.011, 10, 16, Math.PI]} />
            <meshStandardMaterial color="#D02020" roughness={0.35} />
          </mesh>
          <mesh ref={steam1Ref} position={[0, 0.19, 0]}>
            <sphereGeometry args={[0.026, 10, 10]} />
            <meshStandardMaterial color="#FFFFFF" transparent opacity={0.3} depthWrite={false} />
          </mesh>
          <mesh ref={steam2Ref} position={[0.02, 0.25, -0.01]}>
            <sphereGeometry args={[0.022, 10, 10]} />
            <meshStandardMaterial color="#FFFFFF" transparent opacity={0.25} depthWrite={false} />
          </mesh>
        </group>

        {/* ================= MINI BAUHAUS PLANT ================= */}
        <group position={[1.18, DESK_TOP_Y, 0.32]}>
          <mesh position={[0, 0.09, 0]} castShadow>
            <cylinderGeometry args={[0.088, 0.07, 0.18, 18]} />
            <meshStandardMaterial color="#D02020" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.175, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.08, 16]} />
            <meshStandardMaterial color="#3F2E21" roughness={0.95} />
          </mesh>
          {[0, 1.2, 2.4, 3.6, 4.8].map((ang, i) => (
            <mesh
              key={i}
              position={[Math.cos(ang) * 0.042, 0.25 + (i % 2) * 0.03, Math.sin(ang) * 0.042]}
              rotation={[0.45 * Math.sin(ang), ang, -0.45 * Math.cos(ang)]}
              castShadow
            >
              <coneGeometry args={[0.036, 0.18, 8]} />
              <meshStandardMaterial color={i % 2 === 0 ? '#15803D' : '#16A34A'} roughness={0.7} />
            </mesh>
          ))}
        </group>
      </group>

      {/* ================= DEVELOPER & SWIVEL CHAIR ================= */}
      <group position={[-0.08, 0, 0.62]}>
        {/* Chair Base (5 spokes + casters grounded at y=0) */}
        <group position={[0, 0, 0.08]}>
          {[0, 1, 2, 3, 4].map((i) => {
            const ang = (i * Math.PI * 2) / 5;
            return (
              <group key={i} rotation={[0, ang, 0]}>
                <mesh position={[0, 0.08, 0.19]} rotation={[0.14, 0, 0]} castShadow>
                  <boxGeometry args={[0.045, 0.032, 0.36]} />
                  <meshStandardMaterial color="#27272A" roughness={0.35} metalness={0.8} />
                </mesh>
                <mesh position={[0, 0.03, 0.35]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.03, 0.03, 0.025, 12]} />
                  <meshStandardMaterial color="#111111" roughness={0.7} />
                </mesh>
              </group>
            );
          })}
          {/* Pneumatic center cylinder */}
          <mesh position={[0, 0.28, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.048, 0.42, 16]} />
            <meshStandardMaterial color="#A1A1AA" roughness={0.2} metalness={0.92} />
          </mesh>
          {/* Seat cushion */}
          <RoundedBox args={[0.66, 0.11, 0.6]} radius={0.035} position={[0, 0.5, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#1C1B1B" roughness={0.85} />
          </RoundedBox>
          {/* Chair Backrest + Red Bauhaus lumbar stripe */}
          <group position={[0, 0.88, 0.28]} rotation={[0.1, 0, 0]}>
            <RoundedBox args={[0.6, 0.68, 0.09]} radius={0.035} castShadow>
              <meshStandardMaterial color="#1C1B1B" roughness={0.85} />
            </RoundedBox>
            <mesh position={[0, -0.1, -0.05]}>
              <boxGeometry args={[0.42, 0.08, 0.02]} />
              <meshStandardMaterial color="#D02020" roughness={0.6} />
            </mesh>
          </group>
          {/* Chair Armrests */}
          {[-0.36, 0.36].map((ax, i) => (
            <group key={i} position={[ax, 0.68, 0.04]}>
              <mesh position={[0, -0.1, 0]}>
                <boxGeometry args={[0.04, 0.2, 0.04]} />
                <meshStandardMaterial color="#27272A" roughness={0.35} metalness={0.8} />
              </mesh>
              <RoundedBox args={[0.075, 0.04, 0.34]} radius={0.015}>
                <meshStandardMaterial color="#18181B" roughness={0.7} />
              </RoundedBox>
            </group>
          ))}
        </group>

        {/* Character Legs & Sneakers grounded on floor */}
        {[-0.15, 0.15].map((lx, i) => (
          <group key={i} position={[lx, 0, 0]}>
            {/* Thigh */}
            <mesh position={[0, 0.59, -0.12]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <capsuleGeometry args={[0.095, 0.32, 8, 14]} />
              <meshStandardMaterial color="#1E293B" roughness={0.88} />
            </mesh>
            {/* Calf */}
            <mesh position={[0, 0.34, -0.32]} castShadow>
              <capsuleGeometry args={[0.078, 0.34, 8, 14]} />
              <meshStandardMaterial color="#1E293B" roughness={0.88} />
            </mesh>
            {/* Sneaker */}
            <RoundedBox args={[0.14, 0.09, 0.25]} radius={0.025} position={[0, 0.045, -0.4]} castShadow>
              <meshStandardMaterial color="#FFFFFF" roughness={0.55} />
            </RoundedBox>
            <mesh position={[0, 0.025, -0.4]}>
              <boxGeometry args={[0.144, 0.022, 0.254]} />
              <meshStandardMaterial color={i === 0 ? '#D02020' : '#2850CE'} roughness={0.5} />
            </mesh>
          </group>
        ))}

        {/* Character Torso (Bauhaus Hoodie) */}
        <group ref={torsoRef} position={[0, 0.94, 0.02]}>
          <RoundedBox args={[0.56, 0.62, 0.32]} radius={0.09} castShadow>
            <meshStandardMaterial color="#2850CE" roughness={0.8} metalness={0.05} />
          </RoundedBox>
          {/* Hood collar */}
          <mesh position={[0, 0.3, 0.06]} rotation={[0.4, 0, 0]} castShadow>
            <torusGeometry args={[0.17, 0.055, 10, 20]} />
            <meshStandardMaterial color="#1E3A8A" roughness={0.85} />
          </mesh>
          {/* Yellow hoodie accent pocket bar */}
          <mesh position={[0, -0.14, -0.165]}>
            <boxGeometry args={[0.3, 0.04, 0.015]} />
            <meshStandardMaterial color="#FFD700" roughness={0.6} />
          </mesh>

          {/* Neck */}
          <mesh position={[0, 0.36, -0.02]}>
            <cylinderGeometry args={[0.075, 0.085, 0.14, 14]} />
            <meshStandardMaterial color="#E6B88A" roughness={0.65} />
          </mesh>

          {/* Head + Hair + Glasses + Studio Headphones */}
          <group ref={headRef} position={[0, 0.61, -0.03]}>
            {/* Head */}
            <mesh castShadow>
              <sphereGeometry args={[0.23, 28, 28]} />
              <meshStandardMaterial color="#E6B88A" roughness={0.65} metalness={0.02} />
            </mesh>
            {/* Sculpted Dark Hair Cap */}
            <mesh position={[0, 0.065, 0.035]} scale={[1.04, 0.92, 1.06]} castShadow>
              <sphereGeometry args={[0.228, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
              <meshStandardMaterial color="#18181B" roughness={0.9} />
            </mesh>
            {/* Front hair fringe */}
            <mesh position={[0, 0.14, -0.17]} rotation={[0.35, 0, 0]} castShadow>
              <boxGeometry args={[0.32, 0.09, 0.09]} />
              <meshStandardMaterial color="#18181B" roughness={0.9} />
            </mesh>
            {/* Glasses (facing -Z towards screens) */}
            <group position={[0, 0.01, -0.225]}>
              <mesh position={[-0.085, 0, 0]}>
                <torusGeometry args={[0.056, 0.01, 8, 20]} />
                <meshStandardMaterial color="#111111" roughness={0.3} metalness={0.6} />
              </mesh>
              <mesh position={[0.085, 0, 0]}>
                <torusGeometry args={[0.056, 0.01, 8, 20]} />
                <meshStandardMaterial color="#111111" roughness={0.3} metalness={0.6} />
              </mesh>
              <mesh position={[0, 0.008, 0]}>
                <boxGeometry args={[0.06, 0.014, 0.014]} />
                <meshStandardMaterial color="#111111" roughness={0.3} metalness={0.6} />
              </mesh>
            </group>
            {/* Over-Ear Studio Headphones */}
            <mesh position={[0, 0.04, 0]} rotation={[0, 0, 0]}>
              <torusGeometry args={[0.255, 0.022, 10, 28, Math.PI]} />
              <meshStandardMaterial color="#111111" roughness={0.4} metalness={0.4} />
            </mesh>
            {[-0.245, 0.245].map((hx, i) => (
              <group key={i} position={[hx, 0.0, 0]}>
                <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
                  <cylinderGeometry args={[0.085, 0.085, 0.06, 20]} />
                  <meshStandardMaterial color="#1C1B1B" roughness={0.4} metalness={0.4} />
                </mesh>
                <mesh position={[hx > 0 ? 0.032 : -0.032, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.055, 0.055, 0.012, 18]} />
                  <meshStandardMaterial color={i === 0 ? '#D02020' : '#FFD700'} roughness={0.4} />
                </mesh>
              </group>
            ))}
          </group>

          {/* Left Arm & Actively Typing Hand (aligned directly above mechanical keyboard) */}
          <group ref={leftArmRef} position={[-0.3, 0.19, -0.04]}>
            {/* Upper sleeve: shoulder (0,0,0) -> elbow (0.04, -0.23, -0.14) */}
            <mesh position={[0.02, -0.115, -0.07]} rotation={[0.54, 0, 0.14]} castShadow>
              <capsuleGeometry args={[0.072, 0.22, 8, 12]} />
              <meshStandardMaterial color="#2850CE" roughness={0.8} />
            </mesh>
            {/* Elbow joint */}
            <mesh position={[0.04, -0.24, -0.14]} castShadow>
              <sphereGeometry args={[0.068, 12, 12]} />
              <meshStandardMaterial color="#1E3A8A" roughness={0.82} />
            </mesh>
            {/* Forearm: elbow (0.04, -0.24, -0.14) -> wrist (0.14, -0.25, -0.54) */}
            <mesh position={[0.09, -0.245, -0.34]} rotation={[1.53, 0, -0.24]} castShadow>
              <capsuleGeometry args={[0.06, 0.34, 8, 12]} />
              <meshStandardMaterial color="#2850CE" roughness={0.8} />
            </mesh>
            {/* Hand & fingers hovering right above left keyboard keys */}
            <group ref={leftHandRef} position={[0.15, -0.255, -0.57]}>
              <RoundedBox args={[0.095, 0.04, 0.105]} radius={0.015} castShadow>
                <meshStandardMaterial color="#E6B88A" roughness={0.65} />
              </RoundedBox>
              <mesh position={[0, -0.012, -0.055]} rotation={[0.35, 0, 0]}>
                <boxGeometry args={[0.082, 0.022, 0.045]} />
                <meshStandardMaterial color="#E6B88A" roughness={0.65} />
              </mesh>
            </group>
          </group>

          {/* Right Arm & Actively Typing Hand (aligned directly above mechanical keyboard) */}
          <group ref={rightArmRef} position={[0.3, 0.19, -0.04]}>
            <mesh position={[-0.02, -0.115, -0.07]} rotation={[0.54, 0, -0.14]} castShadow>
              <capsuleGeometry args={[0.072, 0.22, 8, 12]} />
              <meshStandardMaterial color="#2850CE" roughness={0.8} />
            </mesh>
            <mesh position={[-0.04, -0.24, -0.14]} castShadow>
              <sphereGeometry args={[0.068, 12, 12]} />
              <meshStandardMaterial color="#1E3A8A" roughness={0.82} />
            </mesh>
            <mesh position={[-0.09, -0.245, -0.34]} rotation={[1.53, 0, 0.24]} castShadow>
              <capsuleGeometry args={[0.06, 0.34, 8, 12]} />
              <meshStandardMaterial color="#2850CE" roughness={0.8} />
            </mesh>
            <group ref={rightHandRef} position={[-0.15, -0.255, -0.57]}>
              <RoundedBox args={[0.095, 0.04, 0.105]} radius={0.015} castShadow>
                <meshStandardMaterial color="#E6B88A" roughness={0.65} />
              </RoundedBox>
              <mesh position={[0, -0.012, -0.055]} rotation={[0.35, 0, 0]}>
                <boxGeometry args={[0.082, 0.022, 0.045]} />
                <meshStandardMaterial color="#E6B88A" roughness={0.65} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};

const Bauhaus2DFallback = () => {
  const { mode } = useTheme();
  return (
    <div
      className={`w-full h-full flex flex-col items-center justify-center p-8 select-none text-left relative overflow-hidden transition-colors duration-300 ${
        mode === 'bauhaus-dark' ? 'bg-stone-900 text-white' : 'bg-stone-50 text-black'
      }`}
    >
      <div
        className={`absolute top-0 left-0 w-full h-full grid grid-cols-4 grid-rows-4 pointer-events-none border ${
          mode === 'bauhaus-dark' ? 'border-stone-800' : 'border-stone-200/50'
        }`}
      >
        <div className={`border-r border-b ${mode === 'bauhaus-dark' ? 'border-stone-700/50' : 'border-stone-200/40'}`} />
        <div className={`border-r border-b ${mode === 'bauhaus-dark' ? 'border-stone-700/50' : 'border-stone-200/40'}`} />
        <div className={`border-r border-b ${mode === 'bauhaus-dark' ? 'border-stone-700/50' : 'border-stone-200/40'}`} />
        <div className={`border-r border-b ${mode === 'bauhaus-dark' ? 'border-stone-700/50' : 'border-stone-200/40'}`} />
      </div>

      <div className="relative z-10 flex flex-col items-center gap-6">
        <VDBLogo
          size="lg"
          className="hover:rotate-6 transition-transform duration-300 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]"
        />
        <div className="text-center font-mono space-y-1">
          <div className="font-black text-black tracking-widest text-xs uppercase bg-bauhaus-yellow px-2 py-0.5 border border-black inline-block">
            VDB PROTOCOL ACTIVE
          </div>
          <p
            className={`text-[10px] font-black uppercase tracking-wider block mt-1 ${
              mode === 'bauhaus-dark' ? 'text-stone-400' : 'text-stone-500'
            }`}
          >
            FORM FOLLOWS FUNCTION
          </p>
        </div>
      </div>

      <div className="absolute bottom-4 right-4 w-12 h-12 rounded-full bg-bauhaus-red opacity-15 border border-black dark:border-white" />
      <div className="absolute top-4 right-4 w-8 h-8 bg-bauhaus-blue opacity-15 border border-black dark:border-white" />
    </div>
  );
};

export const ThreeScene = () => {
  const [webglSupported, setWebglSupported] = useState<boolean>(true);
  const [isSoftwareGl, setIsSoftwareGl] = useState<boolean>(false);
  const { mode } = useTheme();
  const isDark = mode === 'bauhaus-dark';

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const supported = !!(
        window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
      );
      setWebglSupported(supported);
      if (supported) {
        setIsSoftwareGl(detectSoftwareWebGL());
      }
    } catch {
      setWebglSupported(false);
    }
  }, []);

  if (!webglSupported) {
    return <Bauhaus2DFallback />;
  }

  return (
    <div className="w-full h-full cursor-grab active:cursor-grabbing bg-transparent">
      <ErrorBoundary fallback={<Bauhaus2DFallback />}>
        <Canvas
          shadows={!isSoftwareGl}
          dpr={isSoftwareGl ? 1 : [1, 2]}
          camera={{ position: [3.6, 2.55, 3.4], fov: 38 }}
          gl={{
            alpha: true,
            antialias: !isSoftwareGl,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
        >
          <React.Suspense fallback={null}>
            <StudioEnvironment />

            {/* Warm/Cool Studio 3-Point Lighting Rig */}
            <hemisphereLight
              args={[isDark ? '#93C5FD' : '#E0F2FE', isDark ? '#27272A' : '#D6D3D1', isDark ? 0.65 : 0.9]}
            />
            <directionalLight
              position={[4.5, 6.5, 4.0]}
              intensity={isDark ? 1.5 : 1.9}
              color="#FFF4E0"
              castShadow={!isSoftwareGl}
              shadow-mapSize={[1024, 1024]}
              shadow-bias={-0.0005}
              shadow-normalBias={0.02}
              shadow-camera-left={-3}
              shadow-camera-right={3}
              shadow-camera-top={3}
              shadow-camera-bottom={-3}
            />
            {/* Rim Light for crisp silhouette separation */}
            <directionalLight
              position={[-4, 3.5, -3.5]}
              intensity={isDark ? 0.9 : 0.6}
              color="#60A5FA"
            />
            {/* Desk lamp warm local pool */}
            <pointLight
              position={[-0.74, 0.72, -0.58]}
              intensity={isDark ? 1.6 : 0.9}
              distance={2.6}
              decay={2}
              color="#FDE68A"
            />
            {/* Subtle monitor bounce light onto developer face */}
            <pointLight
              position={[-0.08, 0.52, -0.25]}
              intensity={isDark ? 1.1 : 0.5}
              distance={2.2}
              decay={2}
              color="#93C5FD"
            />

            <Float speed={1.4} rotationIntensity={0.08} floatIntensity={0.28}>
              <DeveloperWorkstation mode={mode} />
            </Float>

            {!isSoftwareGl && (
              <ContactShadows
                position={[0, -0.96, 0.08]}
                opacity={isDark ? 0.45 : 0.28}
                scale={6.2}
                blur={2.6}
                far={3.2}
              />
            )}

            <OrbitControls
              target={[0, 0.12, 0.05]}
              enableDamping={!isSoftwareGl}
              dampingFactor={0.07}
              enableZoom={false}
              enablePan={false}
              minPolarAngle={Math.PI / 5}
              maxPolarAngle={Math.PI / 2.15}
              autoRotate={!isSoftwareGl}
              autoRotateSpeed={0.45}
            />
          </React.Suspense>
        </Canvas>
      </ErrorBoundary>
    </div>
  );
};
