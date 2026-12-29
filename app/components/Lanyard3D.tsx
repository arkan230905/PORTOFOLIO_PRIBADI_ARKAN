"use client";

import { Canvas, events as defaultEvents, useFrame, useThree } from "@react-three/fiber";
import type { ThreeEvent } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import {
  BallCollider,
  CuboidCollider,
  Physics,
  RapierRigidBody,
  RigidBody,
  useRopeJoint,
  useSphericalJoint,
} from "@react-three/rapier";
import type { CSSProperties, RefObject } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  DoubleSide,
  Euler,
  LinearMipmapLinearFilter,
  PerspectiveCamera,
  Quaternion,
  RepeatWrapping,
  SRGBColorSpace,
  Vector3,
} from "three";
import type { Camera as ThreeCamera } from "three";
import QRCode from "qrcode";

const TEX_W = 800;
const TEX_H = 1125;
const TEX_SCALE = 2;
const BAND_W = 2048;
const BAND_H = 256;
const RIBBON_HALF = 0.12;
const RIBBON_SEGMENTS = 16;
const RIBBON_CLASP_INSERTION = 0.17;
const RIBBON_FRONT_OFFSET = 0.06;
const RIBBON_CLASP_FRONT_LENGTH = 0.12;
const CARD_FLIP_DURATION = 0.65;
const CARD_WIDTH = 1.6;
const CARD_HEIGHT = 2.25;
const CARD_DEPTH = 0.03;
const VIEW_MIN_H = 4.7;
const VIEW_MIN_W = 2.9;
const VIEW_TOP = 3.5;
const PALETTE = {
  paper: "#F5F5F5",
  paperLight: "#FFFFFF",
  ink: "#000000",
  accent: "#8B6F47",
  accentLight: "#A67C52",
};
const DEFAULT_SKILLS = ["K3", "Media", "Ops"];
const DEFAULT_PHOTO_URL = "/docs/images/arkan-id-photo.jpeg";

type BodyRef = RefObject<RapierRigidBody>;
type CardTextures = {
  front: CanvasTexture;
  back: CanvasTexture;
  band: CanvasTexture;
};

export interface Lanyard3DProps {
  name: string;
  role: string;
  linkedinUrl: string;
  skills?: string[];
  idCode?: string;
  photoUrl?: string;
  className?: string;
  style?: CSSProperties;
}

interface RopeBodies {
  anchor: BodyRef;
  j1: BodyRef;
  j2: BodyRef;
  j3: BodyRef;
  card: BodyRef;
}

interface DragMotion {
  previousTarget: Vector3;
  delta: Vector3;
  velocity: Vector3;
  lastTime: number;
}

function roundedRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const r = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + r, y);
  context.lineTo(x + width - r, y);
  context.arcTo(x + width, y, x + width, y + r, r);
  context.lineTo(x + width, y + height - r);
  context.arcTo(x + width, y + height, x + width - r, y + height, r);
  context.lineTo(x + r, y + height);
  context.arcTo(x, y + height, x, y + height - r, r);
  context.lineTo(x, y + r);
  context.arcTo(x, y, x + r, y, r);
  context.closePath();
}

function spacedText(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  spacing: number,
  align: CanvasTextAlign = "left",
) {
  const characters = Array.from(text);
  const width = characters.reduce((sum, character) => sum + context.measureText(character).width, 0)
    + spacing * Math.max(0, characters.length - 1);
  let cursor = align === "center" ? x - width / 2 : align === "right" ? x - width : x;

  for (const character of characters) {
    context.fillText(character, cursor, y);
    cursor += context.measureText(character).width + spacing;
  }
}

function wrapText(
  context: CanvasRenderingContext2D,
  value: string,
  maxWidth: number,
  maxLines: number,
) {
  const words = value.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && context.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);

  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = lines.slice(maxLines - 1).join(" ");
    return kept;
  }
  return lines;
}

function fittedLines(
  context: CanvasRenderingContext2D,
  value: string,
  fontFamily: string,
  weight: number,
  fontSize: number,
  maxWidth: number,
  maxLines: number,
) {
  let size = fontSize;
  let lines: string[] = [];

  for (; size >= 16; size -= 1) {
    context.font = `${weight} ${size}px "${fontFamily}"`;
    lines = wrapText(context, value, maxWidth, maxLines);
    if (lines.every((line) => context.measureText(line).width <= maxWidth)) break;
  }
  context.font = `${weight} ${size}px "${fontFamily}"`;
  return { lines, size };
}

function drawHeader(context: CanvasRenderingContext2D) {
  const gradient = context.createLinearGradient(0, 0, TEX_W, 112);
  gradient.addColorStop(0, "#7D5F3B");
  gradient.addColorStop(0.5, "#8B6F47");
  gradient.addColorStop(1, "#A67C52");
  context.fillStyle = gradient;
  context.fillRect(0, 0, TEX_W, 112);
}

function drawFront(
  canvas: HTMLCanvasElement,
  name: string,
  role: string,
  skills: string[],
  photo: HTMLImageElement | null,
) {
  const context = canvas.getContext("2d");
  if (!context) return;

  context.setTransform(TEX_SCALE, 0, 0, TEX_SCALE, 0, 0);
  context.clearRect(0, 0, TEX_W, TEX_H);
  
  context.save();
  
  // Create clipping path with BIGGER radius for perfect smooth corners
  const clipRadius = 70;
  roundedRect(context, 0, 0, TEX_W, TEX_H, clipRadius);
  context.clip();
  
  // Fill white background INSIDE clipping
  context.fillStyle = "#FFFFFF";
  context.fillRect(0, 0, TEX_W, TEX_H);
  
  // Draw THICK border frame - COKLAT TUA (makes rounded corners very visible)
  context.strokeStyle = "#8B6F47";
  context.lineWidth = 32;
  context.lineJoin = "round";
  context.lineCap = "round";
  roundedRect(context, 16, 16, TEX_W - 32, TEX_H - 32, clipRadius - 16);
  context.stroke();
  
  // Inner border for depth
  context.strokeStyle = "#A67C52";
  context.lineWidth = 8;
  roundedRect(context, 32, 32, TEX_W - 64, TEX_H - 64, clipRadius - 32);
  context.stroke();
  
  drawHeader(context);

  const photoX = 180;
  const photoY = 150;
  const photoW = 440;
  const photoH = 530;
  
  // Draw photo border - COKLAT TUA
  context.strokeStyle = "#8B6F47";
  context.lineWidth = 10;
  context.lineJoin = "round";
  context.lineCap = "round";
  roundedRect(context, photoX - 5, photoY - 5, photoW + 10, photoH + 10, 32);
  context.stroke();
  
  // Draw photo container
  roundedRect(context, photoX, photoY, photoW, photoH, 28);
  context.save();
  context.clip();
  if (photo) {
    const scale = Math.max(photoW / photo.width, photoH / photo.height);
    const sourceW = photoW / scale;
    const sourceH = photoH / scale;
    const sourceX = (photo.width - sourceW) / 2;
    const sourceY = (photo.height - sourceH) / 2;
    context.drawImage(photo, sourceX, sourceY, sourceW, sourceH, photoX, photoY, photoW, photoH);
  } else {
    context.fillStyle = "#F5F5F5";
    context.fillRect(photoX, photoY, photoW, photoH);
    context.fillStyle = "#000000";
    context.font = '700 92px "Oswald"';
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(name.replace(/\s+/g, "").slice(0, 2).toUpperCase(), TEX_W / 2, photoY + photoH / 2);
  }
  context.restore();

  // Inner photo border
  context.strokeStyle = "#A67C52";
  context.lineWidth = 3;
  roundedRect(context, photoX + 5, photoY + 5, photoW - 10, photoH - 10, 23);
  context.stroke();

  context.strokeStyle = "#8B6F47";
  context.lineWidth = 10;
  context.lineCap = "round";
  context.lineJoin = "round";
  const corner = 40;
  const inset = 15;
  for (const [x, y, sx, sy] of [
    [photoX + inset, photoY + inset, 1, 1],
    [photoX + photoW - inset, photoY + inset, -1, 1],
    [photoX + inset, photoY + photoH - inset, 1, -1],
    [photoX + photoW - inset, photoY + photoH - inset, -1, -1],
  ]) {
    context.beginPath();
    context.moveTo(x, y + sy * corner);
    context.lineTo(x, y);
    context.lineTo(x + sx * corner, y);
    context.stroke();
  }

  const nameText = fittedLines(context, name.toUpperCase(), "Oswald", 800, 56, 660, 2);
  context.fillStyle = "#000000";
  context.textAlign = "center";
  context.textBaseline = "alphabetic";
  const nameLineHeight = nameText.size + 6;
  const nameStartY = 770 - ((nameText.lines.length - 1) * nameLineHeight) / 2;
  const nameLastBaseline = nameStartY + (nameText.lines.length - 1) * nameLineHeight;
  const dividerY = nameLastBaseline + 34;
  const positionY = dividerY + 42;
  const roleY = positionY + 46;
  const skillTagY = roleY + 50;
  const progressY = skillTagY + 82;
  nameText.lines.forEach((line, index) => {
    context.fillText(line, TEX_W / 2, nameStartY + index * nameLineHeight);
  });

  const divider = context.createLinearGradient(290, 0, 510, 0);
  divider.addColorStop(0, "#7D5F3B");
  divider.addColorStop(0.5, "#8B6F47");
  divider.addColorStop(1, "#A67C52");
  context.fillStyle = divider;
  roundedRect(context, 290, dividerY, 220, 6, 3);
  context.fill();

  context.fillStyle = "#21170F";
  context.font = '700 18px "JetBrains Mono"';
  spacedText(context, "POSITION", TEX_W / 2, positionY, 2, "center");

  const roleText = fittedLines(context, role.toUpperCase(), "Oswald", 700, 40, 740, 1);
  context.fillStyle = "#000000";
  context.textAlign = "center";
  roleText.lines.forEach((line, index) => {
    context.fillText(line, TEX_W / 2, roleY + index * (roleText.size + 3));
  });

  const visibleSkills = skills.slice(0, 3);
  context.font = '700 18px "JetBrains Mono"';
  const tagWidths = visibleSkills.map((skill) => Math.min(220, context.measureText(skill.toUpperCase()).width + 26));
  const tagGap = 12;
  const totalTagWidth = tagWidths.reduce((sum, width) => sum + width, 0) + tagGap * Math.max(0, tagWidths.length - 1);
  let tagX = (TEX_W - totalTagWidth) / 2;
  visibleSkills.forEach((skill, index) => {
    const width = tagWidths[index];
    roundedRect(context, tagX, skillTagY, width, 32, 16);
    context.fillStyle = "#F5F5F5";
    context.fill();
    context.strokeStyle = "#8B6F47";
    context.lineWidth = 2;
    context.stroke();
    context.fillStyle = "#000000";
    context.font = '700 18px "JetBrains Mono"';
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(skill.toUpperCase(), tagX + width / 2, skillTagY + 16);
    tagX += width + tagGap;
  });

  const progress = context.createLinearGradient(0, 0, 160, 0);
  progress.addColorStop(0, "#7D5F3B");
  progress.addColorStop(0.5, "#8B6F47");
  progress.addColorStop(1, "#A67C52");
  roundedRect(context, 320, progressY, 160, 10, 5);
  context.fillStyle = "#E8DDCB";
  context.fill();
  roundedRect(context, 320, progressY, 128, 10, 5);
  context.fillStyle = progress;
  context.fill();
  context.restore();
}

function drawBack(
  canvas: HTMLCanvasElement,
  skills: string[],
  idCode: string,
  qrCanvas: HTMLCanvasElement | null,
  qrError: boolean,
) {
  const context = canvas.getContext("2d");
  if (!context) return;

  context.setTransform(TEX_SCALE, 0, 0, TEX_SCALE, 0, 0);
  context.clearRect(0, 0, TEX_W, TEX_H);
  
  context.save();
  
  // Create clipping path FIRST with BIGGER radius
  const clipRadius = 70;
  roundedRect(context, 0, 0, TEX_W, TEX_H, clipRadius);
  context.clip();
  
  // Fill black background INSIDE clipping
  context.fillStyle = "#000000";
  context.fillRect(0, 0, TEX_W, TEX_H);
  
  // Draw THICK border - COKLAT TUA
  context.strokeStyle = "#8B6F47";
  context.lineWidth = 32;
  context.lineJoin = "round";
  context.lineCap = "round";
  roundedRect(context, 16, 16, TEX_W - 32, TEX_H - 32, clipRadius - 16);
  context.stroke();
  
  // Inner border
  context.strokeStyle = "#A67C52";
  context.lineWidth = 8;
  roundedRect(context, 32, 32, TEX_W - 64, TEX_H - 64, clipRadius - 32);
  context.stroke();

  context.strokeStyle = "rgba(139, 111, 71, 0.3)";
  context.lineWidth = 2;
  for (let x = 0; x <= TEX_W; x += 50) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, TEX_H);
    context.stroke();
  }
  for (let y = 0; y <= TEX_H; y += 50) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(TEX_W, y);
    context.stroke();
  }

  drawHeader(context);

  const qrSize = 460;
  const qrX = (TEX_W - qrSize) / 2;
  const qrY = 170;
  context.fillStyle = "#FFFFFF";
  roundedRect(context, qrX - 12, qrY - 12, qrSize + 24, qrSize + 24, 12);
  context.fill();
  if (qrCanvas) {
    context.drawImage(qrCanvas, qrX, qrY, qrSize, qrSize);
  } else {
    context.fillStyle = "#000000";
    context.font = '700 15px "JetBrains Mono"';
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(qrError ? "QR ERROR" : "LOADING QR", TEX_W / 2, qrY + qrSize / 2);
  }

  context.fillStyle = "#F5D991";
  context.font = '800 22px "JetBrains Mono"';
  spacedText(context, skills.join("  •  ").toUpperCase(), TEX_W / 2, 810, 3, "center");

  context.fillStyle = "#F5D991";
  context.font = '700 16px "JetBrains Mono"';
  const qrLabel = qrError
    ? "LINKEDIN QR UNAVAILABLE"
    : qrCanvas
      ? "SCAN TO OPEN LINKEDIN"
      : "PREPARING LINKEDIN QR";
  spacedText(context, qrLabel, TEX_W / 2, 670, 2, "center");

  context.fillStyle = "#FFFFFF";
  context.font = '800 18px "JetBrains Mono"';
  spacedText(context, idCode.toUpperCase(), TEX_W / 2, 1022, 3, "center");
  context.fillStyle = "#8B6F47";
  context.fillRect(0, 1103, TEX_W, 22);
  context.restore();
}

function drawBand(canvas: HTMLCanvasElement, name: string) {
  const context = canvas.getContext("2d");
  if (!context) return;

  context.clearRect(0, 0, BAND_W, BAND_H);
  
  // Background dengan warna lebih gelap dan solid
  context.fillStyle = "#1A1A1A";
  context.fillRect(0, 0, BAND_W, BAND_H);

  // Pattern garis vertikal yang lebih kontras
  context.strokeStyle = "rgba(255,255,255,0.1)";
  context.lineWidth = 3;
  for (let x = 0; x < BAND_W; x += 8) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, BAND_H);
    context.stroke();
  }

  // Garis horizontal accent dengan warna lebih terang
  context.fillStyle = PALETTE.accent;
  context.fillRect(0, 20, BAND_W, 12);
  context.fillRect(0, BAND_H - 32, BAND_W, 12);
  
  // Garis dekoratif emas
  context.strokeStyle = "rgba(255, 215, 0, 0.9)";
  context.lineWidth = 4;
  context.setLineDash([18, 14]);
  for (const y of [50, BAND_H - 50]) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(BAND_W, y);
    context.stroke();
  }
  context.setLineDash([]);

  // Label nama dengan font lebih bold
  const label = name.toUpperCase();
  context.font = '900 110px "Oswald"';
  const spacing = 12;
  const labelWidth = Array.from(label).reduce(
    (sum, character) => sum + context.measureText(character).width,
    0,
  ) + spacing * Math.max(0, Array.from(label).length - 1);
  const labelX = (BAND_W - labelWidth) / 2;
  
  // Shadow untuk teks
  context.shadowColor = "rgba(0, 0, 0, 0.5)";
  context.shadowBlur = 8;
  context.shadowOffsetX = 0;
  context.shadowOffsetY = 4;
  
  context.fillStyle = PALETTE.paperLight;
  context.textBaseline = "middle";
  spacedText(context, label, BAND_W / 2, BAND_H / 2, spacing, "center");
  
  context.shadowColor = "transparent";

  // Accent dots dengan warna lebih terang
  context.fillStyle = "#FFD700";
  context.beginPath();
  context.arc(labelX - 45, BAND_H / 2, 18, 0, Math.PI * 2);
  context.fill();
  context.beginPath();
  context.arc(labelX + labelWidth + 45, BAND_H / 2, 18, 0, Math.PI * 2);
  context.fill();
}

function configureTexture(texture: CanvasTexture, repeat = false) {
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  texture.generateMipmaps = true;
  texture.minFilter = LinearMipmapLinearFilter;
  if (repeat) {
    texture.wrapS = RepeatWrapping;
    texture.wrapT = RepeatWrapping;
  }
  texture.needsUpdate = true;
}

function useLanyardTextures(
  name: string,
  role: string,
  skills: string[],
  idCode: string,
  photoUrl: string,
  linkedinUrl: string,
) {
  const [textures, setTextures] = useState<CardTextures | null>(null);

  useEffect(() => {
    const frontCanvas = document.createElement("canvas");
    frontCanvas.width = TEX_W * TEX_SCALE;
    frontCanvas.height = TEX_H * TEX_SCALE;
    const backCanvas = document.createElement("canvas");
    backCanvas.width = TEX_W * TEX_SCALE;
    backCanvas.height = TEX_H * TEX_SCALE;
    const bandCanvas = document.createElement("canvas");
    bandCanvas.width = BAND_W;
    bandCanvas.height = BAND_H;

    const front = new CanvasTexture(frontCanvas);
    const back = new CanvasTexture(backCanvas);
    const band = new CanvasTexture(bandCanvas);
    configureTexture(front);
    configureTexture(back);
    configureTexture(band, true);

    let disposed = false;
    const qrReady = new Promise<{ canvas: HTMLCanvasElement | null; error: Error | null }>((resolve) => {
      const qrCanvas = document.createElement("canvas");
      const safeLinkedinUrl = linkedinUrl?.trim();

      if (!safeLinkedinUrl) {
        resolve({
          canvas: null,
          error: new Error("LinkedIn URL is not configured."),
        });
        return;
      }

      QRCode.toCanvas(
        qrCanvas,
        safeLinkedinUrl,
        {
          errorCorrectionLevel: "H",
          margin: 2,
          width: 512,
          color: { dark: "#000000", light: "#FFFFFF" },
        },
        (error) => resolve({ canvas: error ? null : qrCanvas, error: error ?? null }),
      );
    });
    const photo = new Image();
    photo.crossOrigin = "anonymous";
    const photoReady = new Promise<HTMLImageElement | null>((resolve) => {
      photo.onload = () => resolve(photo);
      photo.onerror = () => {
        console.error(`Unable to load ID-card photo: ${photoUrl}`);
        resolve(null);
      };
      photo.src = photoUrl;
    });

    const fontReady = Promise.all([
      document.fonts.load('700 58px "Oswald"'),
      document.fonts.load('700 32px "Plus Jakarta Sans"'),
      document.fonts.load('500 22px "JetBrains Mono"'),
      document.fonts.load('700 30px "JetBrains Mono"'),
      document.fonts.load('700 104px "Oswald"'),
    ]).catch((error: unknown) => {
      console.error("Unable to load one or more Lanyard3D fonts.", error);
    });

    drawFront(frontCanvas, name, role, skills, null);
    drawBack(backCanvas, skills, idCode, null, false);
    drawBand(bandCanvas, name);
    void Promise.resolve().then(() => {
      if (!disposed) setTextures({ front, back, band });
    });

    void Promise.all([photoReady, fontReady, qrReady]).then(([loadedPhoto, , qr]) => {
      if (disposed) return;
      if (qr.error) console.error("Unable to generate LinkedIn QR code for ID card.", qr.error);
      drawFront(frontCanvas, name, role, skills, loadedPhoto);
      drawBack(backCanvas, skills, idCode, qr.canvas, Boolean(qr.error));
      drawBand(bandCanvas, name);
      front.needsUpdate = true;
      back.needsUpdate = true;
      band.needsUpdate = true;
      setTextures({ front, back, band });
    });

    return () => {
      disposed = true;
      photo.onload = null;
      photo.onerror = null;
      front.dispose();
      back.dispose();
      band.dispose();
    };
  }, [idCode, linkedinUrl, name, photoUrl, role, skills]);

  return textures;
}

function pointerOnZeroPlane(pointer: { x: number; y: number }, camera: ThreeCamera) {
  const origin = camera.position;
  const direction = new Vector3(pointer.x, pointer.y, 0.5).unproject(camera).sub(origin).normalize();
  if (Math.abs(direction.z) < 1e-6) return null;
  const distance = -origin.z / direction.z;
  if (distance < 0) return null;
  return origin.clone().addScaledVector(direction, distance);
}

function IDCard({
  bodyRef,
  textures,
  onBodyTypeChange,
  onHoverChange,
  onDragChange,
  onRelease,
  dragTargetRef,
  dragMotionRef,
}: {
  bodyRef: BodyRef;
  textures: CardTextures | null;
  onBodyTypeChange: (type: "dynamic" | "kinematicPosition") => void;
  onHoverChange: (hovered: boolean) => void;
  onDragChange: (dragging: boolean) => void;
  onRelease: (velocity: Vector3) => void;
  dragTargetRef: RefObject<Vector3 | null>;
  dragMotionRef: RefObject<DragMotion>;
}) {
  const { camera, gl, invalidate } = useThree();
  const draggingRef = useRef(false);
  const activePointerIdRef = useRef<number | null>(null);
  const dragOffset = useRef(new Vector3());
  const pointerCaptureTarget = useRef<HTMLElement | null>(null);
  const flipAnimationRef = useRef<{ from: Quaternion; to: Quaternion; elapsed: number } | null>(null);
  const showingBackRef = useRef(false);
  const flipOrientationRef = useRef(new Quaternion());

  const onDoubleClick = useCallback((event: ThreeEvent<MouseEvent>) => {
    const body = bodyRef.current;
    if (!body || draggingRef.current || flipAnimationRef.current) return;

    event.stopPropagation();
    const currentRotation = body.rotation();
    const from = new Quaternion(
      currentRotation.x,
      currentRotation.y,
      currentRotation.z,
      currentRotation.w,
    );
    const turn = new Quaternion().setFromAxisAngle(
      new Vector3(0, 1, 0),
      showingBackRef.current ? -Math.PI : Math.PI,
    );
    flipAnimationRef.current = {
      from,
      to: from.clone().multiply(turn).normalize(),
      elapsed: 0,
    };
    body.setLinvel({ x: 0, y: 0, z: 0 }, true);
    body.setAngvel({ x: 0, y: 0, z: 0 }, true);
    onRelease(new Vector3());
    onBodyTypeChange("kinematicPosition");
    invalidate();
  }, [bodyRef, invalidate, onBodyTypeChange, onRelease]);

  useFrame((_, delta) => {
    const animation = flipAnimationRef.current;
    const body = bodyRef.current;
    if (!animation || !body) return;

    animation.elapsed = Math.min(animation.elapsed + delta, CARD_FLIP_DURATION);
    const progress = animation.elapsed / CARD_FLIP_DURATION;
    const easedProgress = progress * progress * (3 - 2 * progress);
    const rotation = flipOrientationRef.current.slerpQuaternions(
      animation.from,
      animation.to,
      easedProgress,
    );
    body.setNextKinematicRotation(rotation);
    invalidate();

    if (progress === 1) {
      body.setRotation(animation.to, true);
      body.setLinvel({ x: 0, y: 0, z: 0 }, true);
      body.setAngvel({ x: 0, y: 0, z: 0 }, true);
      showingBackRef.current = !showingBackRef.current;
      flipAnimationRef.current = null;
      onBodyTypeChange("dynamic");
    }
  });

  const onPointerOver = useCallback(() => onHoverChange(true), [onHoverChange]);
  const onPointerOut = useCallback(() => {
    if (!draggingRef.current) onHoverChange(false);
  }, [onHoverChange]);

  const onPointerDown = useCallback((event: ThreeEvent<PointerEvent>) => {
    if (flipAnimationRef.current) {
      event.stopPropagation();
      return;
    }
    const point = pointerOnZeroPlane(event.pointer, camera);
    const body = bodyRef.current;
    if (!point || !body) return;

    event.stopPropagation();
    draggingRef.current = true;
    activePointerIdRef.current = event.pointerId;
    const captureTarget = event.nativeEvent.currentTarget;
    if (captureTarget instanceof HTMLElement) {
      captureTarget.setPointerCapture(event.pointerId);
      pointerCaptureTarget.current = captureTarget;
    }
    const translation = body.translation();
    dragOffset.current.set(translation.x, translation.y, translation.z).sub(point);
    const target = point.add(dragOffset.current);
    dragTargetRef.current = target;
    dragMotionRef.current.previousTarget.copy(target);
    dragMotionRef.current.delta.set(0, 0, 0);
    dragMotionRef.current.velocity.set(0, 0, 0);
    dragMotionRef.current.lastTime = performance.now();
    onBodyTypeChange("kinematicPosition");
    onDragChange(true);
    onHoverChange(true);
    invalidate();
  }, [bodyRef, camera, dragMotionRef, dragTargetRef, invalidate, onBodyTypeChange, onDragChange, onHoverChange]);

  const finishDragging = useCallback((pointerId: number) => {
    if (!draggingRef.current) return;
    const captureTarget = pointerCaptureTarget.current;
    pointerCaptureTarget.current = null;
    draggingRef.current = false;
    activePointerIdRef.current = null;
    if (captureTarget?.hasPointerCapture(pointerId)) {
      captureTarget.releasePointerCapture(pointerId);
    }
    onRelease(dragMotionRef.current.velocity.clone());
    dragTargetRef.current = null;
    onBodyTypeChange("dynamic");
    onDragChange(false);
    onHoverChange(false);
    invalidate();
  }, [dragMotionRef, dragTargetRef, invalidate, onBodyTypeChange, onDragChange, onHoverChange, onRelease]);

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      if (!draggingRef.current || event.pointerId !== activePointerIdRef.current) return;
      const rect = gl.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const point = pointerOnZeroPlane({
        x: ((event.clientX - rect.left) / rect.width) * 2 - 1,
        y: -((event.clientY - rect.top) / rect.height) * 2 + 1,
      }, camera);
      if (!point) return;

      const target = point.add(dragOffset.current);
      const motion = dragMotionRef.current;
      const now = performance.now();
      const elapsed = Math.max((now - motion.lastTime) / 1000, 1 / 240);
      motion.delta.copy(target).sub(motion.previousTarget).multiplyScalar(1 / elapsed);
      motion.velocity.lerp(motion.delta, 0.35).clampLength(0, 8);
      motion.previousTarget.copy(target);
      motion.lastTime = now;
      dragTargetRef.current = target;
      invalidate();
      event.preventDefault();
    };
    const handlePointerEnd = (event: PointerEvent) => finishDragging(event.pointerId);
    window.addEventListener("pointermove", handlePointerMove, { passive: false });
    window.addEventListener("pointerup", handlePointerEnd);
    window.addEventListener("pointercancel", handlePointerEnd);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerEnd);
      window.removeEventListener("pointercancel", handlePointerEnd);
    };
  }, [camera, dragMotionRef, dragTargetRef, finishDragging, gl, invalidate]);

  const stopDragging = useCallback((event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    finishDragging(event.pointerId);
  }, [finishDragging]);

  return (
    <group
      onPointerOver={onPointerOver}
      onPointerOut={onPointerOut}
      onDoubleClick={onDoubleClick}
      onPointerDown={onPointerDown}
      onPointerUp={stopDragging}
      onPointerCancel={stopDragging}
      onLostPointerCapture={stopDragging}
    >
      {/* 3D Card Body - Optimized */}
      <RoundedBox args={[CARD_WIDTH, CARD_HEIGHT, CARD_DEPTH]} radius={0.1} smoothness={16} creaseAngle={0.4}>
        <meshStandardMaterial color="#8B6F47" roughness={0.55} metalness={0.05} />
      </RoundedBox>

      {/* Front Texture - much smaller to show rounded edges */}
      <mesh position={[0, 0, CARD_DEPTH / 2 + 0.002]}>
        <planeGeometry args={[CARD_WIDTH - 0.08, CARD_HEIGHT - 0.08]} />
        <meshBasicMaterial
          map={textures?.front ?? null}
          transparent
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      
      {/* Back Texture - much smaller to show rounded edges */}
      <mesh position={[0, 0, -CARD_DEPTH / 2 - 0.002]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[CARD_WIDTH - 0.08, CARD_HEIGHT - 0.08]} />
        <meshBasicMaterial
          map={textures?.back ?? null}
          transparent
          depthWrite={false}
          side={DoubleSide}
          toneMapped={false}
        />
      </mesh>

      <RoundedBox args={[0.06, 0.28, 0.16]} radius={0.025} smoothness={5} position={[-0.16, 1.33, 0]}>
        <meshStandardMaterial color="#111318" roughness={0.4} metalness={0.15} />
      </RoundedBox>
      <RoundedBox args={[0.06, 0.28, 0.16]} radius={0.025} smoothness={5} position={[0.16, 1.33, 0]}>
        <meshStandardMaterial color="#111318" roughness={0.4} metalness={0.15} />
      </RoundedBox>
      <RoundedBox args={[0.38, 0.28, 0.05]} radius={0.025} smoothness={5} position={[0, 1.33, 0.075]}>
        <meshStandardMaterial color="#111318" roughness={0.4} metalness={0.15} />
      </RoundedBox>
      <RoundedBox args={[0.38, 0.28, 0.05]} radius={0.025} smoothness={5} position={[0, 1.33, -0.075]}>
        <meshStandardMaterial color="#111318" roughness={0.4} metalness={0.15} />
      </RoundedBox>
      <mesh position={[0, 1.09, 0.075]}>
        <torusGeometry args={[0.1, 0.015, 12, 40]} />
        <meshStandardMaterial color="#D9DDE1" metalness={0.9} roughness={0.18} />
      </mesh>
    </group>
  );
}

function LanyardCamera() {
  const { camera, size } = useThree();

  useEffect(() => {
    const perspective = camera as PerspectiveCamera;
    const fovRadians = (perspective.fov * Math.PI) / 180;
    const k = 2 * Math.tan(fovRadians / 2);
    const aspect = Math.max(size.width / Math.max(size.height, 1), 0.01);
    const zByH = VIEW_MIN_H / k;
    const zByW = VIEW_MIN_W / (k * aspect);
    const z = Math.max(zByH, zByW);
    const visibleHeight = z * k;
    const visibleWidth = visibleHeight * aspect;
    const cameraY = VIEW_TOP - visibleHeight / 2;
    const anchorFrac = aspect > 1.2 ? 0.82 : 0.5;
    const cameraX = visibleWidth * (0.5 - anchorFrac);

    perspective.position.set(cameraX, cameraY, z);
    perspective.lookAt(cameraX, cameraY, 0);
    perspective.updateProjectionMatrix();
  }, [camera, size.height, size.width]);

  return null;
}

function LanyardRibbon({ bodies, texture }: { bodies: RopeBodies; texture: CanvasTexture | null }) {
  const controlPoints = useMemo(
    () => [new Vector3(), new Vector3(), new Vector3(), new Vector3()],
    [],
  );
  const curve = useMemo(() => new CatmullRomCurve3(controlPoints, false, "chordal"), [controlPoints]);
  const twistAngleRef = useRef(0);
  const geometry = useMemo(() => {
    const result = new BufferGeometry();
    const positions = new Float32Array((RIBBON_SEGMENTS + 1) * 2 * 3);
    const uvs = new Float32Array((RIBBON_SEGMENTS + 1) * 2 * 2);
    const indices: number[] = [];

    for (let index = 0; index <= RIBBON_SEGMENTS; index += 1) {
      const vertex = index * 2;
      const uv = vertex * 2;
      uvs[uv] = index / RIBBON_SEGMENTS;
      uvs[uv + 1] = 0;
      uvs[uv + 2] = index / RIBBON_SEGMENTS;
      uvs[uv + 3] = 1;
      if (index < RIBBON_SEGMENTS) {
        indices.push(vertex, vertex + 1, vertex + 2, vertex + 1, vertex + 3, vertex + 2);
      }
    }

    result.setAttribute("position", new BufferAttribute(positions, 3));
    result.setAttribute("uv", new BufferAttribute(uvs, 2));
    result.setIndex(indices);
    return result;
  }, []);

  const temporaries = useMemo(() => ({
    side: new Vector3(),
    baseSide: new Vector3(),
    worldX: new Vector3(1, 0, 0),
    worldZ: new Vector3(0, 0, 1),
    cardX: new Vector3(1, 0, 0),
    targetSide: new Vector3(),
    cross: new Vector3(),
    tangent: new Vector3(),
    previousTangent: new Vector3(),
    previousBaseSide: new Vector3(),
    point: new Vector3(),
    offset: new Vector3(),
    ribbonEnd: new Vector3(),
    quaternion: new Quaternion(),
    frameRotation: new Quaternion(),
  }), []);

  useFrame(() => {
    const anchorBody = bodies.anchor.current;
    const j1Body = bodies.j1.current;
    const j2Body = bodies.j2.current;
    const j3Body = bodies.j3.current;
    const cardBody = bodies.card.current;
    if (!anchorBody || !j1Body || !j2Body || !j3Body || !cardBody) return;

    const anchor = anchorBody.translation();
    const j1 = j1Body.translation();
    const j2 = j2Body.translation();
    const j3 = j3Body.translation();
    const cardRotation = cardBody.rotation();
    controlPoints[1].set(j2.x, j2.y, j2.z);
    controlPoints[2].set(j1.x, j1.y, j1.z);
    controlPoints[3].set(anchor.x, anchor.y, anchor.z);
    temporaries.quaternion.set(cardRotation.x, cardRotation.y, cardRotation.z, cardRotation.w);
    temporaries.cardX.set(1, 0, 0).applyQuaternion(temporaries.quaternion);
    temporaries.ribbonEnd
      .set(0, -RIBBON_CLASP_INSERTION, 0)
      .applyQuaternion(temporaries.quaternion)
      .add(temporaries.point.set(j3.x, j3.y, j3.z));
    controlPoints[0].copy(temporaries.ribbonEnd);
    curve.updateArcLengths();

    for (let index = 0; index <= RIBBON_SEGMENTS; index += 1) {
      const t = index / RIBBON_SEGMENTS;
      temporaries.tangent.copy(curve.getTangentAt(t)).normalize();
      if (index === 0) {
        temporaries.baseSide.copy(temporaries.cardX)
          .addScaledVector(temporaries.tangent, -temporaries.cardX.dot(temporaries.tangent))
          .normalize();
        if (temporaries.baseSide.lengthSq() < 1e-8) {
          temporaries.baseSide.copy(temporaries.worldX)
            .addScaledVector(temporaries.tangent, -temporaries.worldX.dot(temporaries.tangent))
            .normalize();
        }
        if (temporaries.baseSide.lengthSq() < 1e-8) {
          temporaries.baseSide.copy(temporaries.worldZ)
            .addScaledVector(temporaries.tangent, -temporaries.worldZ.dot(temporaries.tangent))
            .normalize();
        }
      } else {
        temporaries.frameRotation.setFromUnitVectors(temporaries.previousTangent, temporaries.tangent);
        temporaries.baseSide.copy(temporaries.previousBaseSide).applyQuaternion(temporaries.frameRotation);
        temporaries.baseSide
          .addScaledVector(temporaries.tangent, -temporaries.baseSide.dot(temporaries.tangent))
          .normalize();
      }
      temporaries.previousTangent.copy(temporaries.tangent);
      temporaries.previousBaseSide.copy(temporaries.baseSide);
    }

    temporaries.targetSide.copy(temporaries.worldX)
      .addScaledVector(temporaries.previousTangent, -temporaries.worldX.dot(temporaries.previousTangent))
      .normalize();
    if (temporaries.targetSide.lengthSq() < 1e-8) {
      temporaries.targetSide.copy(temporaries.worldZ)
        .addScaledVector(temporaries.previousTangent, -temporaries.worldZ.dot(temporaries.previousTangent))
        .normalize();
    }
    temporaries.cross.copy(temporaries.previousBaseSide).cross(temporaries.targetSide);
    const rawTwistAngle = Math.atan2(
      temporaries.previousTangent.dot(temporaries.cross),
      temporaries.previousBaseSide.dot(temporaries.targetSide),
    );
    const twistDelta = rawTwistAngle - twistAngleRef.current;
    const twistAngle = twistAngleRef.current + (
      twistDelta > Math.PI
        ? twistDelta - 2 * Math.PI
        : twistDelta < -Math.PI
          ? twistDelta + 2 * Math.PI
          : twistDelta
    );
    twistAngleRef.current = twistAngle;

    const positionAttribute = geometry.getAttribute("position") as BufferAttribute;
    for (let index = 0; index <= RIBBON_SEGMENTS; index += 1) {
      const t = index / RIBBON_SEGMENTS;
      temporaries.point.copy(curve.getPointAt(t));
      temporaries.tangent.copy(curve.getTangentAt(t)).normalize();
      const claspBlend = Math.max(0, 1 - t / RIBBON_CLASP_FRONT_LENGTH);
      const depthOffset = RIBBON_FRONT_OFFSET * (1 - claspBlend);
      if (index === 0) {
        temporaries.baseSide.copy(temporaries.cardX)
          .addScaledVector(temporaries.tangent, -temporaries.cardX.dot(temporaries.tangent))
          .normalize();
        if (temporaries.baseSide.lengthSq() < 1e-8) {
          temporaries.baseSide.copy(temporaries.worldX)
            .addScaledVector(temporaries.tangent, -temporaries.worldX.dot(temporaries.tangent))
            .normalize();
        }
        if (temporaries.baseSide.lengthSq() < 1e-8) {
          temporaries.baseSide.copy(temporaries.worldZ)
            .addScaledVector(temporaries.tangent, -temporaries.worldZ.dot(temporaries.tangent))
            .normalize();
        }
      } else {
        temporaries.frameRotation.setFromUnitVectors(temporaries.previousTangent, temporaries.tangent);
        temporaries.baseSide.copy(temporaries.previousBaseSide).applyQuaternion(temporaries.frameRotation);
        temporaries.baseSide
          .addScaledVector(temporaries.tangent, -temporaries.baseSide.dot(temporaries.tangent))
          .normalize();
        if (temporaries.baseSide.lengthSq() < 1e-8) {
          temporaries.baseSide.copy(temporaries.worldX)
            .addScaledVector(temporaries.tangent, -temporaries.worldX.dot(temporaries.tangent))
            .normalize();
          if (temporaries.baseSide.lengthSq() < 1e-8) {
            temporaries.baseSide.copy(temporaries.worldZ)
              .addScaledVector(temporaries.tangent, -temporaries.worldZ.dot(temporaries.tangent))
              .normalize();
          }
        }
      }
      temporaries.previousTangent.copy(temporaries.tangent);
      temporaries.previousBaseSide.copy(temporaries.baseSide);
      const smoothTwist = t * t * (3 - 2 * t);
      temporaries.frameRotation.setFromAxisAngle(temporaries.tangent, twistAngle * smoothTwist);
      temporaries.side.copy(temporaries.baseSide).applyQuaternion(temporaries.frameRotation);

      const vertex = index * 2;
      for (const [sideIndex, direction] of [[0, -1], [1, 1]] as const) {
        const vertexIndex = vertex + sideIndex;
        temporaries.offset.copy(temporaries.side).multiplyScalar(direction * RIBBON_HALF);
        positionAttribute.setXYZ(
          vertexIndex,
          temporaries.point.x + temporaries.offset.x,
          temporaries.point.y + temporaries.offset.y,
          temporaries.point.z + temporaries.offset.z + depthOffset,
        );
      }
    }
    positionAttribute.needsUpdate = true;
    geometry.computeVertexNormals();
  });

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry} renderOrder={2}>
      <meshStandardMaterial
        map={texture}
        color="#f0f0f0"
        roughness={0.7}
        side={DoubleSide}
        metalness={0.05}
        emissive="#101010"
        emissiveIntensity={0.1}
      />
    </mesh>
  );
}

function LanyardScene({
  textures,
  onHoverChange,
  onDragChange,
}: {
  textures: CardTextures | null;
  onHoverChange: (hovered: boolean) => void;
  onDragChange: (dragging: boolean) => void;
}) {
  const invalidate = useThree((state) => state.invalidate);
  const anchorRef = useRef<RapierRigidBody>(null!);
  const j1Ref = useRef<RapierRigidBody>(null!);
  const j2Ref = useRef<RapierRigidBody>(null!);
  const j3Ref = useRef<RapierRigidBody>(null!);
  const cardRef = useRef<RapierRigidBody>(null!);
  const dragTargetRef = useRef<Vector3 | null>(null);
  const dragMotionRef = useRef<DragMotion>({
    previousTarget: new Vector3(),
    delta: new Vector3(),
    velocity: new Vector3(),
    lastTime: 0,
  });
  const pendingReleaseVelocityRef = useRef<Vector3 | null>(null);
  const quietTimeRef = useRef(0);
  const [cardType, setCardType] = useState<"dynamic" | "kinematicPosition">("dynamic");
  const resetBodies = useMemo(() => [
    { ref: anchorRef, position: { x: 0, y: 4, z: 0 } },
    { ref: j1Ref, position: { x: 0, y: 3.4, z: 0 } },
    { ref: j2Ref, position: { x: 0, y: 2.8, z: 0 } },
    { ref: j3Ref, position: { x: 0, y: 2.2, z: 0 } },
    { ref: cardRef, position: { x: 0, y: 0.8, z: 0 } },
  ], []);
  const orientation = useMemo(() => ({
    euler: new Euler(),
    quaternion: new Quaternion(),
  }), []);
  const bodies: RopeBodies = {
    anchor: anchorRef,
    j1: j1Ref,
    j2: j2Ref,
    j3: j3Ref,
    card: cardRef,
  };
  const handleRelease = useCallback((velocity: Vector3) => {
    pendingReleaseVelocityRef.current = velocity;
  }, []);

  useRopeJoint(anchorRef, j1Ref, [[0, 0, 0], [0, 0, 0], 0.6]);
  useRopeJoint(j1Ref, j2Ref, [[0, 0, 0], [0, 0, 0], 0.6]);
  useRopeJoint(j2Ref, j3Ref, [[0, 0, 0], [0, 0, 0], 0.6]);
  useSphericalJoint(j3Ref, cardRef, [[0, 0, 0], [0, 1.4, 0]]);

  useEffect(() => {
    const releaseVelocity = pendingReleaseVelocityRef.current;
    if (cardType !== "dynamic" || !releaseVelocity) return;

    const velocity = releaseVelocity.clone().multiplyScalar(0.85).clampLength(0, 8);
    pendingReleaseVelocityRef.current = null;
    const frame = window.requestAnimationFrame(() => {
      const card = cardRef.current;
      if (!card) return;
      card.setLinvel({ x: velocity.x, y: velocity.y, z: velocity.z }, true);
      card.setAngvel({
        x: -velocity.y * 0.15,
        y: -velocity.x * 0.18,
        z: velocity.x * 0.12,
      }, true);
      invalidate();
    });

    return () => window.cancelAnimationFrame(frame);
  }, [cardType, invalidate]);

  useFrame((_, delta) => {
    if (resetBodies.some(({ ref }) => !ref.current)) {
      invalidate();
      return;
    }

    const unsafe = resetBodies.some(({ ref }) => {
      const position = ref.current.translation();
      return [position.x, position.y, position.z].some((value) => !Number.isFinite(value) || Math.abs(value) > 30);
    });

    if (unsafe) {
      for (const { ref, position } of resetBodies) {
        ref.current.setTranslation(position, true);
        ref.current.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
        ref.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
        ref.current.setAngvel({ x: 0, y: 0, z: 0 }, true);
      }
      dragTargetRef.current = null;
      pendingReleaseVelocityRef.current = null;
      quietTimeRef.current = 0;
      setCardType("dynamic");
      onDragChange(false);
      onHoverChange(false);
      invalidate();
      return;
    }

    const card = cardRef.current;
    if (cardType === "kinematicPosition" && dragTargetRef.current) {
      quietTimeRef.current = 0;
      const target = dragTargetRef.current;
      card.setNextKinematicTranslation({ x: target.x, y: target.y, z: target.z });
    } else if (cardType === "dynamic") {
      const q = card.rotation();
      const rotationY = orientation.euler.setFromQuaternion(
        orientation.quaternion.set(q.x, q.y, q.z, q.w),
        "YXZ",
      ).y;
      const linearVelocity = card.linvel();
      const angularVelocity = card.angvel();
      if (Math.hypot(linearVelocity.x, linearVelocity.y, linearVelocity.z) < 0.2
        && Math.hypot(angularVelocity.x, angularVelocity.y, angularVelocity.z) < 0.3) {
        quietTimeRef.current += delta;
      } else {
        quietTimeRef.current = 0;
      }
      const rotationYTarget = Math.round(rotationY / Math.PI) * Math.PI;
      const rotationYError = rotationY - rotationYTarget;
      if (quietTimeRef.current > 1.2 && !card.isSleeping() && Math.abs(rotationYError) > 0.015) {
        card.setAngvel({
          x: angularVelocity.x,
          y: -rotationYError * 0.08,
          z: angularVelocity.z,
        }, true);
      }
    }

    if (cardType === "kinematicPosition"
      || resetBodies.slice(1).some(({ ref }) => !ref.current.isSleeping())) {
      invalidate();
    }
  });

  return (
    <>
      <RigidBody ref={anchorRef} type="fixed" colliders={false} position={[0, 4, 0]} />
      <RigidBody ref={j1Ref} type="dynamic" colliders={false} position={[0, 3.4, 0]} canSleep={true} angularDamping={0.8} linearDamping={0.7} gravityScale={1}>
        <BallCollider args={[0.055]} density={8} restitution={0.05} friction={0.6} />
      </RigidBody>
      <RigidBody ref={j2Ref} type="dynamic" colliders={false} position={[0, 2.8, 0]} canSleep={true} angularDamping={0.8} linearDamping={0.7} gravityScale={1}>
        <BallCollider args={[0.055]} density={8} restitution={0.05} friction={0.6} />
      </RigidBody>
      <RigidBody ref={j3Ref} type="dynamic" colliders={false} position={[0, 2.2, 0]} canSleep={true} angularDamping={0.8} linearDamping={0.7} gravityScale={1}>
        <BallCollider args={[0.055]} density={8} restitution={0.05} friction={0.6} />
      </RigidBody>
      <RigidBody
        ref={cardRef}
        type={cardType}
        colliders={false}
        position={[0, 0.8, 0]}
        canSleep={true}
        angularDamping={0.9}
        linearDamping={0.8}
        gravityScale={1}
        restitution={0.05}
        friction={0.6}
      >
        <CuboidCollider args={[CARD_WIDTH / 2, CARD_HEIGHT / 2, CARD_DEPTH / 2]} />
        <IDCard
          bodyRef={cardRef}
          textures={textures}
          onBodyTypeChange={setCardType}
          onHoverChange={onHoverChange}
          onDragChange={onDragChange}
          onRelease={handleRelease}
          dragTargetRef={dragTargetRef}
          dragMotionRef={dragMotionRef}
        />
      </RigidBody>
      <LanyardRibbon bodies={bodies} texture={textures?.band ?? null} />
      <LanyardCamera />
      <ambientLight intensity={1.2} />
      <directionalLight position={[5, 5, 5]} intensity={0.8} />
      <directionalLight position={[-5, 5, 5]} intensity={0.5} />
    </>
  );
}

export default function Lanyard3D({
  name,
  role,
  linkedinUrl,
  skills = DEFAULT_SKILLS,
  idCode = "TFN-2026",
  photoUrl = DEFAULT_PHOTO_URL,
  className,
  style,
}: Lanyard3DProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(true);
  const [coarsePointer, setCoarsePointer] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [dragged, setDragged] = useState(false);
  const previousBodyStyles = useRef({ cursor: "", userSelect: "" });
  const safeSkills = useMemo(() => skills.slice(0, 3), [skills]);

  const textures = useLanyardTextures(name, role, safeSkills, idCode, photoUrl, linkedinUrl);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(([entry]) => {
      setActive(entry.isIntersecting);
    }, { threshold: 0.01 });
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(pointer: coarse)");
    const updatePointerMode = () => setCoarsePointer(media.matches);
    updatePointerMode();
    media.addEventListener("change", updatePointerMode);
    return () => media.removeEventListener("change", updatePointerMode);
  }, []);

  useEffect(() => {
    previousBodyStyles.current = {
      cursor: document.body.style.cursor,
      userSelect: document.body.style.userSelect,
    };
    return () => {
      document.body.style.cursor = previousBodyStyles.current.cursor;
      document.body.style.userSelect = previousBodyStyles.current.userSelect;
    };
  }, []);

  useEffect(() => {
    document.body.style.cursor = hovered ? (dragged ? "grabbing" : "grab") : "auto";
    document.body.style.userSelect = dragged ? "none" : previousBodyStyles.current.userSelect;
  }, [dragged, hovered]);

  const desktopEvents = useMemo(() => {
    return (state: Parameters<typeof defaultEvents>[0]) => {
      const manager = defaultEvents(state);
      manager.compute = (event, root) => {
        const rect = root.gl.domElement.getBoundingClientRect();
        root.pointer.set(
          ((event.clientX - rect.left) / rect.width) * 2 - 1,
          -((event.clientY - rect.top) / rect.height) * 2 + 1,
        );
        root.raycaster.setFromCamera(root.pointer, root.camera);
      };
      return manager;
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height: "min(78vh, 720px)",
        minHeight: 460,
        touchAction: "pan-y",
        ...style,
      }}
      aria-label={`Kartu identitas 3D ${name}`}
    >
      <Canvas
        camera={{ position: [0, 0, 13], fov: 25 }}
        dpr={2}
        frameloop={active ? "demand" : "never"}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        eventSource={coarsePointer ? undefined : typeof document === "undefined" ? undefined : document.body}
        events={coarsePointer ? undefined : desktopEvents}
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: coarsePointer ? "auto" : "none",
          touchAction: "pan-y",
        }}
        onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
        fallback={<p>Pratinjau 3D tidak tersedia pada perangkat ini.</p>}
      >
        <Physics gravity={[0, -30, 0]}>
          <LanyardScene
            textures={textures}
            onHoverChange={setHovered}
            onDragChange={setDragged}
          />
        </Physics>
      </Canvas>
    </div>
  );
}
