"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";

import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DecalGeometry } from "three/examples/jsm/geometries/DecalGeometry.js";
import { MeshoptDecoder } from "meshoptimizer";

import { motion } from "framer-motion";

import {
  ArrowUpRight,
  ArrowRight,
  RotateCcw,
  Play,
  Pause,
  Image as ImageIcon,
  Type,
  Eye,
  EyeOff,
} from "lucide-react";

const colors = [
  { name: "Sage Green", hex: "#53795D", textHex: "#F5F7F5" },
  { name: "Obsidian Black", hex: "#1B1D22", textHex: "#FFFFFF" },
  { name: "Crisp White", hex: "#F3F1EC", textHex: "#141417" },
  { name: "Crimson Red", hex: "#9E2A2B", textHex: "#FFF9F7" },
  { name: "Navy Slate", hex: "#23364D", textHex: "#F8FAFC" },
  { name: "Dusty Blue", hex: "#7895A8", textHex: "#FFFFFF" },
  { name: "Soft Pink", hex: "#D99AA5", textHex: "#242126" },
];

const materials = [
  { id: "cotton", label: "Cotton", roughness: 0.94 },
  { id: "terry", label: "French Terry", roughness: 0.82 },
  { id: "jersey", label: "Sport Knit", roughness: 0.68 },
];

type ColorOption = (typeof colors)[number];
type MaterialOption = (typeof materials)[number];
type ViewAngle = "front" | "side" | "back";

// ---------------------------------------------------------------------------
// Print artwork
// ---------------------------------------------------------------------------

const PRINT_FONT = '"Anton", Impact, "Arial Black", sans-serif';

// Tweak these two to resize / move the print on the shirt.
const PRINT_WIDTH_RATIO = 0.4; // fraction of full shirt width (incl. sleeves)
const PRINT_CENTER_Y = 0.54; // 0 = hem, 1 = top of shoulders
const DECAL_DEPTH_RATIO = 0.9; // deep on purpose; back-facing triangles are filtered out

// Small seeded random generator so the dry-brush streaks don't flicker.
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Tries every way of splitting the words into <= 4 lines and keeps the one
// that allows the biggest font size.
function bestLayout(
  ctx: CanvasRenderingContext2D,
  words: string[],
  maxW: number,
  maxH: number,
  gap: number
) {
  ctx.font = `100px ${PRINT_FONT}`;
  const n = words.length;
  let best = { size: 0, lines: [words.join(" ")] };
  for (let mask = 0; mask < 1 << (n - 1); mask++) {
    const lines: string[] = [];
    let cur = words[0];
    for (let i = 1; i < n; i++) {
      if (mask & (1 << (i - 1))) {
        lines.push(cur);
        cur = words[i];
      } else {
        cur += " " + words[i];
      }
    }
    lines.push(cur);
    if (lines.length > 4) continue;
    const w = Math.max(...lines.map((l) => ctx.measureText(l).width));
    const size = Math.min((maxW / w) * 100, maxH / (lines.length * gap), 700);
    if (size > best.size) best = { size, lines };
  }
  return best;
}

function createPrintTexture(text: string, textColor: string, visible: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 2048; // square: matches the square decal box
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not create artwork canvas");
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (visible && text.trim()) {
    const words = text.trim().toUpperCase().replace(/\s+/g, " ").split(" ").slice(0, 12);
    const gap = 0.98;
    const { size, lines } = bestLayout(ctx, words, canvas.width * 0.84, canvas.height * 0.84, gap);

    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.transform(1, 0, -0.1, 1, 0, 0); // brush-style slant
    ctx.rotate(-0.025);
    ctx.font = `${size}px ${PRINT_FONT}`;
    ctx.fillStyle = textColor;
    ctx.strokeStyle = textColor;
    ctx.lineWidth = size * 0.03; // heavier, brushed strokes
    ctx.lineJoin = "round";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const lh = size * gap;
    const startY = -((lines.length - 1) * lh) / 2;
    lines.forEach((line, i) => {
      ctx.strokeText(line, 0, startY + i * lh);
      ctx.fillText(line, 0, startY + i * lh);
    });
    ctx.restore();

    // Dry-brush streaks
    const rand = mulberry32(text.length * 7919 + 13);
    const top = canvas.height / 2 - (lines.length * lh) / 2;
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 320; i++) {
      ctx.globalAlpha = 0.25 + rand() * 0.55;
      ctx.fillRect(
        rand() * canvas.width,
        top + rand() * lines.length * lh,
        60 + rand() * 360,
        1 + rand() * 3
      );
    }
    ctx.restore();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 16;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  return texture;
}

// Triangles whose normal points more sideways than this are dropped. Near the
// sides of the shirt they are almost parallel to the projection direction, so the
// artwork gets stretched into thin white streaks on them.
const MIN_FRONT_FACING = 0.2; // 0 = keep everything, 0.5 = stricter

// Keeps only the triangles that face the camera (+Z). This lets the decal box be
// very deep, so it still reaches the sides of the chest that curve away, without
// the print also landing on the back panel.
function keepFrontFaces(source: THREE.BufferGeometry) {
  const pos = source.getAttribute("position");
  const nor = source.getAttribute("normal");
  const uv = source.getAttribute("uv");
  const p: number[] = [];
  const n: number[] = [];
  const t: number[] = [];
  for (let i = 0; i + 2 < pos.count; i += 3) {
    const nz = (nor.getZ(i) + nor.getZ(i + 1) + nor.getZ(i + 2)) / 3;
    if (nz < MIN_FRONT_FACING) continue;
    for (let k = 0; k < 3; k++) {
      p.push(pos.getX(i + k), pos.getY(i + k), pos.getZ(i + k));
      n.push(nor.getX(i + k), nor.getY(i + k), nor.getZ(i + k));
      t.push(uv.getX(i + k), uv.getY(i + k));
    }
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  out.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3));
  out.setAttribute("uv", new THREE.Float32BufferAttribute(t, 2));
  return out;
}

function makeStudioBackground() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not create background canvas");
  const gradient = ctx.createRadialGradient(500, 430, 100, 500, 500, 750);
  gradient.addColorStop(0, "#91a995");
  gradient.addColorStop(0.55, "#617b68");
  gradient.addColorStop(1, "#354b3d");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1024, 1024);
  ctx.filter = "blur(28px)";
  ctx.fillStyle = "rgba(28,48,34,0.24)";
  [
    [120, 160, 100, 34, -0.5],
    [820, 180, 120, 38, 0.4],
    [180, 700, 130, 42, 0.3],
    [850, 760, 110, 35, -0.6],
    [520, 90, 90, 30, 0.2],
  ].forEach(([x, y, rx, ry, rotation]) => {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
    ctx.fill();
  });
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function HeroWorkspace() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const groupRef = useRef<THREE.Group | null>(null);
  const shirtMaterialsRef = useRef<THREE.MeshStandardMaterial[]>([]);
  const printMeshRef = useRef<THREE.Mesh | null>(null);
  const printTextureRef = useRef<THREE.CanvasTexture | null>(null);
  const autoRotateRef = useRef(true);
  const angleRef = useRef<ViewAngle>("front");
  const yawRef = useRef(0.15);

  const [modelReady, setModelReady] = useState(false);
  const [modelError, setModelError] = useState<string | null>(null);
  const [fontReady, setFontReady] = useState(false);

  const [selectedColor, setSelectedColor] = useState<ColorOption>(colors[0]);
  const [selectedMaterial, setSelectedMaterial] = useState<MaterialOption>(materials[0]);
  const [printText, setPrintText] = useState("Hello World");
  const [showPrint, setShowPrint] = useState(true);
  const [wrinkles, setWrinkles] = useState(0.55);
  const [textureLevel, setTextureLevel] = useState(0.55);
  const [autoRotate, setAutoRotate] = useState(true);
  const [cameraAngle, setCameraAngle] = useState<ViewAngle>("front");
  const [unit, setUnit] = useState<"mm" | "cm" | "in">("cm");

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    angleRef.current = cameraAngle;
  }, [cameraAngle]);

  // Load the print font, then re-render the print texture once it is ready.
  useEffect(() => {
    const id = "nexora-print-font";
    const done = () => {
      document.fonts
        .load('100px "Anton"')
        .catch(() => undefined)
        .finally(() => setFontReady(true));
    };
    let link = document.getElementById(id) as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href = "https://fonts.googleapis.com/css2?family=Anton&display=swap";
      link.onload = done;
      link.onerror = () => setFontReady(true);
      document.head.appendChild(link);
    } else {
      done();
    }
  }, []);

  // Create the Three.js scene once. React state updates textures/materials separately.
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const backgroundTexture = makeStudioBackground();
    scene.background = backgroundTexture;

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0.25, 0.12, 5.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xf3fff4, 0x344638, 1.65));
    const key = new THREE.DirectionalLight(0xfff5e8, 2.6);
    key.position.set(3.5, 4.5, 4.5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xd9efdf, 1.25);
    fill.position.set(-4, 1.5, 3);
    scene.add(fill);
    const rim = new THREE.DirectionalLight(0xffffff, 1.8);
    rim.position.set(0, 3, -4);
    scene.add(rim);

    const garment = new THREE.Group();
    garment.position.y = -0.12;
    garment.rotation.y = yawRef.current;
    scene.add(garment);
    groupRef.current = garment;

    const loader = new GLTFLoader();
    // This GLB uses EXT_meshopt_compression. Register the decoder before load().
    loader.setMeshoptDecoder(MeshoptDecoder);
    let disposed = false;

    loader.load(
      "/models/tshirt.glb",
      (gltf) => {
        if (disposed) return;

        const model = gltf.scene;
        model.name = "NexoraTShirtModel";

        // Normalize the downloaded model so it fits the existing preview camera.
        const initialBounds = new THREE.Box3().setFromObject(model);
        const initialSize = initialBounds.getSize(new THREE.Vector3());
        const initialCenter = initialBounds.getCenter(new THREE.Vector3());
        const largestDimension = Math.max(initialSize.x, initialSize.y, initialSize.z) || 1;
        const scale = 2.75 / largestDimension;
        model.scale.setScalar(scale);
        model.position.copy(initialCenter).multiplyScalar(-scale);

        const shirtMaterials: THREE.MeshStandardMaterial[] = [];
        const shirtParts: THREE.Mesh[] = [];

        model.traverse((object) => {
          if (!(object instanceof THREE.Mesh)) return;
          object.castShadow = true;
          object.receiveShadow = true;

          if (object.name.toLowerCase().includes("shirt")) {
            shirtParts.push(object);
            const sourceMaterials = Array.isArray(object.material) ? object.material : [object.material];
            const clonedMaterials = sourceMaterials.map((source) => {
              const material = source.clone() as THREE.MeshStandardMaterial;
              material.color.set(colors[0].hex);
              material.roughness = materials[0].roughness;
              material.side = THREE.DoubleSide;
              shirtMaterials.push(material);
              return material;
            });
            object.material = Array.isArray(object.material) ? clonedMaterials : clonedMaterials[0];
          }
        });

        garment.add(model);
        shirtMaterialsRef.current = shirtMaterials;

        // IMPORTANT: the bounds and the decal projection below need fresh matrices,
        // and the garment must be un-rotated while we compute them (auto-spin may
        // already have turned it while the GLB was downloading).
        const savedYaw = garment.rotation.y;
        garment.rotation.y = 0;
        garment.updateMatrixWorld(true);

        if (shirtParts.length) {
          const shirtBounds = new THREE.Box3();
          shirtParts.forEach((part) => shirtBounds.expandByObject(part));
          const size = shirtBounds.getSize(new THREE.Vector3());
          const center = shirtBounds.getCenter(new THREE.Vector3());

          const decalWidth = size.x * PRINT_WIDTH_RATIO;
          const decalY = shirtBounds.min.y + size.y * PRINT_CENTER_Y;

          // Shoot a ray at the chest to find where the front surface really is.
          const raycaster = new THREE.Raycaster(
            new THREE.Vector3(center.x, decalY, shirtBounds.max.z + 1),
            new THREE.Vector3(0, 0, -1)
          );
          const hit = raycaster.intersectObjects(shirtParts, false)[0];
          const frontZ = hit ? hit.point.z : shirtBounds.max.z - size.z * 0.1;

          const decalPosition = new THREE.Vector3(center.x, decalY, frontZ);
          // Depth is centred on the real surface so fabric bumps stay inside the
          // box while the back panel stays outside it.
          const decalSize = new THREE.Vector3(decalWidth, decalWidth, Math.max(size.z * DECAL_DEPTH_RATIO, 0.2));

          const initialPrint = createPrintTexture("BUILD IT. NOT GENERATE IT.", colors[0].textHex, true);
          const printMaterial = new THREE.MeshStandardMaterial({
            map: initialPrint,
            transparent: true,
            alphaTest: 0.015,
            roughness: 0.82,
            metalness: 0,
            depthTest: true,
            depthWrite: false,
            polygonOffset: true,
            polygonOffsetFactor: -4,
            polygonOffsetUnits: -4,
            side: THREE.DoubleSide,
          });

          const inverseGarmentWorld = garment.matrixWorld.clone().invert();

          // One decal per shirt mesh, all sharing the same material.
          shirtParts.forEach((part) => {
            const rawGeometry = new DecalGeometry(part, decalPosition, new THREE.Euler(0, 0, 0), decalSize);
            if (!rawGeometry.attributes.position || rawGeometry.attributes.position.count === 0) {
              rawGeometry.dispose();
              return;
            }
            const geometry = keepFrontFaces(rawGeometry);
            rawGeometry.dispose();
            if (geometry.getAttribute("position").count === 0) {
              geometry.dispose();
              return;
            }
            // DecalGeometry outputs world-space vertices; convert to garment-local.
            geometry.applyMatrix4(inverseGarmentWorld);
            const print = new THREE.Mesh(geometry, printMaterial);
            print.renderOrder = 3;
            garment.add(print);
            if (!printMeshRef.current) printMeshRef.current = print;
          });

          printTextureRef.current = initialPrint;
        }

        garment.rotation.y = savedYaw;
        garment.updateMatrixWorld(true);

        setModelReady(true);
        setModelError(null);
      },
      undefined,
      (error) => {
        console.error("Could not load /models/tshirt.glb. Check the file path and GLB compression.", error);
        if (!disposed) setModelError("The 3D shirt could not be loaded. Check the browser console and public/models/tshirt.glb.");
      }
    );

    // Simple studio floor catches a soft shadow beneath the garment.
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: 0.12 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.48;
    floor.receiveShadow = true;
    scene.add(floor);

    let dragging = false;
    let previousX = 0;
    const onPointerDown = (event: PointerEvent) => {
      dragging = true;
      previousX = event.clientX;
      renderer.domElement.setPointerCapture?.(event.pointerId);
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!dragging) return;
      yawRef.current += (event.clientX - previousX) * 0.009;
      previousX = event.clientX;
      garment.rotation.y = yawRef.current;
    };
    const onPointerUp = () => {
      dragging = false;
    };
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    const resizeObserver = new ResizeObserver(() => {
      const width = Math.max(container.clientWidth, 1);
      const height = Math.max(container.clientHeight, 1);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    });
    resizeObserver.observe(container);

    const clock = new THREE.Clock();
    let frame = 0;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      if (autoRotateRef.current && !dragging) {
        yawRef.current += 0.0028;
      }
      garment.rotation.y = yawRef.current;

      const targetX = angleRef.current === "side" ? 4.7 : 0.25;
      const targetZ = angleRef.current === "back" ? -5.2 : angleRef.current === "side" ? 2.2 : 5.2;
      camera.position.x += (targetX - camera.position.x) * 0.055;
      camera.position.z += (targetZ - camera.position.z) * 0.055;
      camera.position.y += (0.12 + Math.sin(elapsed * 0.7) * 0.012 - camera.position.y) * 0.04;
      camera.lookAt(0, 0.12, 0);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      disposed = true;

      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const material = object.material;
          if (Array.isArray(material)) material.forEach((item) => item.dispose());
          else material.dispose();
        }
      });

      printTextureRef.current?.dispose();
      backgroundTexture.dispose();
      renderer.dispose();
      renderer.domElement.remove();

      groupRef.current = null;
      shirtMaterialsRef.current = [];
      printMeshRef.current = null;
      printTextureRef.current = null;
    };
  }, []);

  // Apply color/material/print choices to the actual GLB shirt meshes.
  useEffect(() => {
    if (!modelReady) return;

    shirtMaterialsRef.current.forEach((material) => {
      material.color.set(selectedColor.hex);
      material.roughness = Math.min(1, selectedMaterial.roughness + (0.94 - wrinkles) * 0.08 + (1 - textureLevel) * 0.025);
      material.needsUpdate = true;
    });

    const printMesh = printMeshRef.current;
    if (printMesh) {
      const nextPrint = createPrintTexture(printText, selectedColor.textHex, showPrint);
      const printMaterial = printMesh.material as THREE.MeshStandardMaterial;
      const oldPrint = printMaterial.map;
      printMaterial.map = nextPrint;
      printMaterial.needsUpdate = true;
      printTextureRef.current = nextPrint;
      oldPrint?.dispose();
    }
  }, [modelReady, fontReady, selectedColor, selectedMaterial, printText, showPrint, wrinkles, textureLevel]);

  const dimensions = unit === "cm" ? "53 × 73 cm" : unit === "mm" ? "530 × 730 mm" : "20.9 × 28.7 in";

  const resetView = () => {
    setCameraAngle("front");
    setAutoRotate(true);
    yawRef.current = 0.15;
    if (groupRef.current) groupRef.current.rotation.y = 0.15;
  };

  return (
    <section id="top" className="relative overflow-hidden bg-hero-editorial pb-16 pt-24 sm:pb-24 sm:pt-28 lg:pb-28 lg:pt-32">
      <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6">
        <div className="grid items-end gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }} className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-[#2DD4BF]" />
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#2DD4BF]">Nexora 3D Apparel Workspace</span>
            </motion.div>
            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, delay: 0.08 }} className="text-3xl font-semibold leading-[1.05] tracking-[-0.03em] text-white sm:text-5xl lg:text-[54px]">
              Design apparel that feels real <span className="text-zinc-400">before it ships.</span>
            </motion.h1>
          </div>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, delay: 0.16 }} className="space-y-4 lg:col-span-5">
            <p className="text-sm leading-relaxed text-zinc-400 sm:text-base">Place artwork on your garment, inspect it in a live 3D preview, and explore colors and fabric finishes before opening the full studio.</p>
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/editor" className="inline-flex items-center gap-2 rounded-xl bg-[#A78BFA] px-5 py-3 text-sm font-semibold text-[#111114] transition-all hover:bg-[#b89fff]">Start designing free <ArrowUpRight className="h-4 w-4" /></Link>
              <Link href="#pricing" className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-5 py-3 text-sm font-medium text-white transition-all hover:bg-white/[0.08]">See plans <ArrowRight className="h-4 w-4 text-zinc-400" /></Link>
            </div>
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.22 }} className="overflow-hidden rounded-2xl border border-white/15 bg-[#141716] shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#191d1b] px-4 py-2.5 text-xs">
            <div className="flex items-center gap-2.5"><span className="font-semibold tracking-tight text-white">nexora</span><span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-zinc-300">v1.0</span><span className="hidden text-zinc-400 sm:inline">T-SHIRT FLAT · Men&apos;s Crew Neck</span></div>
            <div className="flex items-center gap-2"><span className="font-mono text-[11px] text-[#2DD4BF]">● Live 3D</span><Link href="/editor" className="rounded-md bg-[#547A5E] px-3 py-1 font-medium text-white transition-colors hover:bg-[#628d6d]">Open Full Editor</Link></div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="flex min-h-[340px] flex-col justify-between border-b border-white/10 bg-[#181c1a] p-4 sm:min-h-[430px] lg:col-span-4 lg:border-b-0 lg:border-r">
              <div className="flex items-center justify-between gap-2 text-xs"><span className="font-medium text-zinc-200">Sewing pattern <span className="font-mono text-zinc-500">4 pieces</span></span><div className="flex items-center gap-1 rounded-md border border-white/10 bg-black/30 p-0.5">{(["mm", "cm", "in"] as const).map((value) => <button key={value} onClick={() => setUnit(value)} className={`rounded px-2 py-0.5 font-mono text-[11px] ${unit === value ? "bg-[#547A5E] text-white" : "text-zinc-400 hover:text-white"}`}>{value}</button>)}</div></div>
              <div className="my-auto grid grid-cols-2 gap-3 py-4 text-center">
                {(["Right sleeve", "Left sleeve"] as const).map((label) => <div key={label} className="rounded-lg border border-white/10 bg-black/25 p-2.5"><div className="mx-auto h-10 w-14 rounded-t-full border border-white/25" style={{ backgroundColor: selectedColor.hex }} /><p className="mt-1.5 text-[11px] text-zinc-300">{label}</p><p className="font-mono text-[10px] text-zinc-500">{unit === "cm" ? "37 × 22 cm" : unit === "mm" ? "370 × 220 mm" : "14.5 × 8.6 in"}</p></div>)}
                <div className="flex flex-col items-center justify-center rounded-lg border border-white/10 bg-black/25 p-3"><div className="flex h-20 w-16 items-center justify-center rounded-md border border-white/25 px-1 text-center" style={{ backgroundColor: selectedColor.hex }}><span className="break-words text-[8px] font-extrabold uppercase leading-tight" style={{ color: selectedColor.textHex, opacity: showPrint ? 1 : 0.2, fontFamily: PRINT_FONT }}>{printText}</span></div><p className="mt-1.5 text-[11px] text-zinc-300">Front</p><p className="font-mono text-[10px] text-zinc-500">{dimensions}</p></div>
                <div className="flex flex-col items-center justify-center rounded-lg border border-white/10 bg-black/25 p-3"><div className="h-20 w-16 rounded-md border border-white/25" style={{ backgroundColor: selectedColor.hex }} /><p className="mt-1.5 text-[11px] text-zinc-300">Back</p><p className="font-mono text-[10px] text-zinc-500">{dimensions}</p></div>
              </div>
              <div className="flex items-center justify-between border-t border-white/10 pt-2.5 font-mono text-[11px] text-zinc-400"><span>3D fabric preview</span><span>Drag shirt to turn</span></div>
            </div>

            <div className="relative flex min-h-[390px] flex-col justify-between bg-[#526d59] sm:min-h-[480px] lg:col-span-5">
              <div className="relative z-10 flex items-center justify-between px-4 pt-3"><span className="rounded-md bg-black/25 px-2.5 py-1 text-xs font-medium text-white/90 backdrop-blur-sm">3D Preview</span><div className="flex items-center gap-1 rounded-lg border border-white/15 bg-black/30 p-0.5 text-[11px] backdrop-blur-sm">{(["front", "side", "back"] as const).map((view) => <button key={view} onClick={() => setCameraAngle(view)} className={`rounded px-2 py-0.5 capitalize ${cameraAngle === view ? "bg-white font-semibold text-[#111114]" : "text-white/80 hover:text-white"}`}>{view}</button>)}</div></div>
              <div ref={mountRef} className="absolute inset-0 h-full w-full cursor-grab touch-pan-y active:cursor-grabbing" />
              {!modelReady && !modelError && <div className="pointer-events-none absolute inset-0 z-[5] flex items-center justify-center"><span className="rounded-lg bg-black/45 px-3 py-2 text-xs text-white/90 backdrop-blur">Loading 3D T-shirt…</span></div>}
              {modelError && <div className="pointer-events-none absolute inset-x-4 top-1/2 z-[5] -translate-y-1/2 rounded-lg bg-black/65 px-3 py-2 text-center text-xs text-white">{modelError}</div>}
              <div className="relative z-10 flex items-center justify-between px-4 pb-3 pt-12"><button onClick={() => setAutoRotate((value) => !value)} className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-black/40 px-2.5 py-1 text-xs text-white backdrop-blur-sm hover:bg-black/60">{autoRotate ? <><Pause className="h-3.5 w-3.5 text-[#2DD4BF]" /> Pause Spin</> : <><Play className="h-3.5 w-3.5 text-[#A78BFA]" /> Auto Spin</>}</button><button onClick={resetView} className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-black/40 px-2.5 py-1 text-xs text-white backdrop-blur-sm hover:bg-black/60"><RotateCcw className="h-3.5 w-3.5" /> Reset view</button></div>
            </div>

            <div className="space-y-4 border-t border-white/10 bg-[#161918] p-4 text-xs lg:col-span-3 lg:border-l lg:border-t-0">
              <div className="flex items-center justify-between border-b border-white/10 pb-2.5"><span className="font-semibold text-white">Design</span><span className="font-mono text-[10px] text-zinc-400">T-SHIRT FLAT</span></div>
              <div className="space-y-2">
                <div className="flex items-center justify-between"><span className="flex items-center gap-1 text-zinc-400"><Type className="h-3.5 w-3.5" /> Print Text</span><button onClick={() => setShowPrint((value) => !value)} className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-white">{showPrint ? <><Eye className="h-3.5 w-3.5 text-[#2DD4BF]" /> Visible</> : <><EyeOff className="h-3.5 w-3.5" /> Hidden</>}</button></div>
                <input type="text" value={printText} onChange={(event) => setPrintText(event.target.value)} maxLength={48} className="w-full rounded-lg border border-white/15 bg-black/40 px-2.5 py-1.5 text-xs text-white focus:border-[#A78BFA] focus:outline-none" placeholder="Enter print text..." />
                <div className="grid grid-cols-2 gap-1.5 pt-1"><Link href="/editor" className="inline-flex items-center justify-center gap-1 rounded-lg border border-white/10 bg-white/[0.05] py-1.5 text-zinc-200 hover:bg-white/10"><ImageIcon className="h-3.5 w-3.5" /> Add artwork</Link><button onClick={() => setPrintText("NEXORA ORIGINALS")} className="rounded-lg border border-white/10 bg-white/[0.05] py-1.5 text-zinc-200 hover:bg-white/10">Preset</button></div>
              </div>
              <div className="space-y-2 border-t border-white/10 pt-3"><span className="block text-zinc-400">Fabric Color · <strong className="font-medium text-zinc-200">{selectedColor.name}</strong></span><div className="flex flex-wrap items-center gap-2">{colors.map((color) => <button key={color.name} onClick={() => setSelectedColor(color)} title={color.name} aria-label={`Choose ${color.name}`} className={`h-6 w-6 rounded-full border transition-transform ${selectedColor.name === color.name ? "scale-110 border-white ring-2 ring-[#A78BFA]" : "border-white/20 opacity-85 hover:opacity-100"}`} style={{ backgroundColor: color.hex }} />)}</div></div>
              <div className="space-y-2.5 border-t border-white/10 pt-3"><div className="flex items-center justify-between"><span className="text-zinc-400">Material</span><select value={selectedMaterial.id} onChange={(event) => { const found = materials.find((item) => item.id === event.target.value); if (found) setSelectedMaterial(found); }} className="rounded-md border border-white/15 bg-black/40 px-2 py-1 text-[11px] text-white">{materials.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></div>
                <label className="block space-y-1"><div className="flex justify-between text-[11px] text-zinc-400"><span>Wrinkle shading</span><span>{wrinkles.toFixed(1)}</span></div><input type="range" min="0.1" max="1" step="0.1" value={wrinkles} onChange={(event) => setWrinkles(Number(event.target.value))} className="w-full accent-[#547A5E]" /></label>
                <label className="block space-y-1"><div className="flex justify-between text-[11px] text-zinc-400"><span>Fabric grain</span><span>{textureLevel.toFixed(1)}</span></div><input type="range" min="0.1" max="1" step="0.1" value={textureLevel} onChange={(event) => setTextureLevel(Number(event.target.value))} className="w-full accent-[#547A5E]" /></label>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}