import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export type BuddyId = 'lumi' | 'pip' | 'nova';
export type MascotMood =
  | 'idle'
  | 'email'
  | 'password'
  | 'password-peek'
  | 'error'
  | 'success';

export interface StudyBuddyMascotProps {
  buddy: BuddyId;
  mood: MascotMood;
  lookX?: number; // -1 to 1
  lookY?: number; // -1 to 1
  powerLevel?: number; // 0 to 4
  speech?: string;
  reduceMotion?: boolean;
  emailValid?: boolean;
  glbUrl?: string;
}

const BUDDY_PALETTE: Record<
  BuddyId,
  { body: number; belly: number; earInner: number; accent: number; hexBody: string; hexBelly: string }
> = {
  // Iconic round pink body, pale belly, pointed ears, big glossy eyes, small hands
  lumi: { body: 0xf472b6, belly: 0xfdf2f8, earInner: 0xfbcfe8, accent: 0x67e8f9, hexBody: '#F472B6', hexBelly: '#FDF2F8' },
  pip: { body: 0xf17bc4, belly: 0xfce7f3, earInner: 0xf9a8d4, accent: 0xa78bfa, hexBody: '#F17BC4', hexBelly: '#FCE7F3' },
  nova: { body: 0xec4899, belly: 0xfff1f2, earInner: 0xfbcfe8, accent: 0x67e8f9, hexBody: '#EC4899', hexBelly: '#FFF1F2' },
};

function createVelvetTextures(): { bumpMap: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture } {
  const size = 128;
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;
  const bImg = bCtx.createImageData(size, size);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;
  const rImg = rCtx.createImageData(size, size);

  for (let i = 0; i < size * size; i++) {
    const n = Math.floor(110 + Math.random() * 55);
    const idx = i * 4;
    bImg.data[idx] = n;
    bImg.data[idx + 1] = n;
    bImg.data[idx + 2] = n;
    bImg.data[idx + 3] = 255;

    const r = Math.floor(185 + Math.random() * 45);
    rImg.data[idx] = r;
    rImg.data[idx + 1] = r;
    rImg.data[idx + 2] = r;
    rImg.data[idx + 3] = 255;
  }
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(4, 4);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(4, 4);

  return { bumpMap, roughnessMap };
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  grad.addColorStop(0, 'rgba(3, 6, 18, 0.62)');
  grad.addColorStop(0.55, 'rgba(3, 6, 18, 0.28)');
  grad.addColorStop(1, 'rgba(3, 6, 18, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

export const StudyBuddyMascot: React.FC<StudyBuddyMascotProps> = ({
  buddy,
  mood,
  lookX = 0,
  lookY = 0,
  powerLevel = 0,
  speech,
  reduceMotion = false,
  emailValid = false,
  glbUrl,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [autoSpeech, setAutoSpeech] = useState<string>('Hey there! Ready to learn? ✨');

  const stateRef = useRef({
    buddy,
    mood,
    lookX,
    lookY,
    powerLevel,
    reduceMotion,
    emailValid,
    lastActivity: performance.now(),
    nodUntil: 0,
    prevEmailValid: emailValid,
  });

  useEffect(() => {
    const prev = stateRef.current;
    if (emailValid && !prev.prevEmailValid) {
      prev.nodUntil = performance.now() + 900;
      setAutoSpeech('Nice! That email looks valid ✓');
    }
    prev.buddy = buddy;
    prev.mood = mood;
    prev.lookX = lookX;
    prev.lookY = lookY;
    prev.powerLevel = powerLevel;
    prev.reduceMotion = reduceMotion;
    prev.emailValid = emailValid;
    prev.prevEmailValid = emailValid;
    prev.lastActivity = performance.now();
  }, [buddy, mood, lookX, lookY, powerLevel, reduceMotion, emailValid]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = 220;
    const height = 185;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 30);
    camera.position.set(0, 0.32, 4.35);

    // Soft Pixar-like 3-point + hemisphere lighting
    const hemiLight = new THREE.HemisphereLight(0xf8fafc, 0x1e1b4b, 1.15);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1f2, 1.75);
    keyLight.position.set(2.4, 3.2, 3.4);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x67e8f9, 0.72);
    fillLight.position.set(-2.8, 1.2, 2.2);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xa78bfa, 0.95);
    rimLight.position.set(0.2, 2.5, -3.2);
    scene.add(rimLight);

    const { bumpMap, roughnessMap } = createVelvetTextures();
    const shadowTex = createContactShadowTexture();
    const pal = BUDDY_PALETTE[stateRef.current.buddy];

    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: pal.body,
      roughness: 0.78,
      metalness: 0.0,
      sheen: 0.85,
      sheenRoughness: 0.55,
      sheenColor: new THREE.Color(0xfbcfe8),
      bumpMap,
      bumpScale: 0.015,
      roughnessMap,
    });

    const bellyMat = new THREE.MeshPhysicalMaterial({
      color: pal.belly,
      roughness: 0.82,
      sheen: 0.7,
      sheenRoughness: 0.6,
      sheenColor: new THREE.Color(0xffffff),
      bumpMap,
      bumpScale: 0.01,
    });

    const earInnerMat = new THREE.MeshStandardMaterial({
      color: pal.earInner,
      roughness: 0.7,
    });

    const scleraMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    });

    const irisMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      roughness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
    });

    const catchlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const blushMat = new THREE.MeshBasicMaterial({
      color: 0xfb7185,
      transparent: true,
      opacity: 0.42,
    });

    // Contact shadow
    const shadowMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.75, 1.75),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
    );
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.set(0, -0.92, 0);
    scene.add(shadowMesh);

    const root = new THREE.Group();
    scene.add(root);

    // Optional rigged .glb loader
    let customGlbRoot: THREE.Object3D | null = null;
    if (glbUrl) {
      const loader = new GLTFLoader();
      loader.load(
        glbUrl,
        (gltf) => {
          customGlbRoot = gltf.scene;
          customGlbRoot.scale.setScalar(1.0);
          root.clear();
          root.add(customGlbRoot);
        },
        undefined,
        () => {
          // Keep procedural buddy on failure
        }
      );
    }

    // Procedural Pixar-like plush buddy
    const buddyGroup = new THREE.Group();
    root.add(buddyGroup);

    // Round pink body
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.84, 36, 32), bodyMat);
    torso.scale.set(1.04, 0.98, 0.96);
    buddyGroup.add(torso);

    // Pale belly patch
    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.62, 32, 24), bellyMat);
    belly.position.set(0, -0.15, 0.42);
    belly.scale.set(0.92, 0.88, 0.62);
    buddyGroup.add(belly);

    // Head group (tracks cursor/touch)
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.14, 0);
    buddyGroup.add(headGroup);

    // Pointed ears
    const makeEar = (side: -1 | 1) => {
      const earPivot = new THREE.Group();
      earPivot.position.set(side * 0.56, 0.62, -0.02);
      earPivot.rotation.z = side * -0.42;

      const outer = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.58, 24), bodyMat);
      outer.position.y = 0.24;
      earPivot.add(outer);

      const inner = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.36, 18), earInnerMat);
      inner.position.set(0, 0.2, 0.08);
      earPivot.add(inner);

      return earPivot;
    };
    const leftEar = makeEar(-1);
    const rightEar = makeEar(1);
    headGroup.add(leftEar, rightEar);

    // Big glossy eyes with highlights & eyelids
    const makeEye = (side: -1 | 1) => {
      const eyeGroup = new THREE.Group();
      eyeGroup.position.set(side * 0.29, 0.14, 0.72);

      const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 24), scleraMat);
      sclera.scale.set(0.95, 1.05, 0.55);
      eyeGroup.add(sclera);

      const pupilGroup = new THREE.Group();
      pupilGroup.position.z = 0.085;
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.115, 20, 20), irisMat);
      iris.scale.set(1, 1.05, 0.5);
      const spec1 = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 12), catchlightMat);
      spec1.position.set(0.04, 0.045, 0.055);
      const spec2 = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), catchlightMat);
      spec2.position.set(-0.035, -0.03, 0.052);
      pupilGroup.add(iris, spec1, spec2);
      eyeGroup.add(pupilGroup);

      // Eyelid cap for blinking & sleepy eyes
      const lid = new THREE.Mesh(
        new THREE.SphereGeometry(0.212, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.52),
        bodyMat
      );
      lid.scale.set(0.98, 1.06, 0.6);
      lid.rotation.x = -Math.PI * 0.48;
      eyeGroup.add(lid);

      return { eyeGroup, pupilGroup, lid };
    };
    const leftEye = makeEye(-1);
    const rightEye = makeEye(1);
    headGroup.add(leftEye.eyeGroup, rightEye.eyeGroup);

    // Rosy cheeks
    const leftCheek = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 16), blushMat);
    leftCheek.position.set(-0.48, -0.04, 0.68);
    leftCheek.scale.set(1.2, 0.72, 0.35);
    const rightCheek = leftCheek.clone();
    rightCheek.position.x = 0.48;
    headGroup.add(leftCheek, rightCheek);

    // Cute smile
    const smile = new THREE.Mesh(
      new THREE.TorusGeometry(0.095, 0.022, 12, 24, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0x3b0764, roughness: 0.4 })
    );
    smile.position.set(0, -0.04, 0.79);
    smile.rotation.z = Math.PI;
    headGroup.add(smile);

    // Small plush hands
    const makeHand = (side: -1 | 1) => {
      const handPivot = new THREE.Group();
      handPivot.position.set(side * 0.84, -0.14, 0.22);
      const paw = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 20), bellyMat);
      paw.scale.set(0.92, 1.05, 0.88);
      handPivot.add(paw);
      return handPivot;
    };
    const leftHand = makeHand(-1);
    const rightHand = makeHand(1);
    buddyGroup.add(leftHand, rightHand);

    // Tiny 3D open book for the "read" idle behavior
    const tinyBook = new THREE.Group();
    const coverMat = new THREE.MeshStandardMaterial({ color: 0x67e8f9, roughness: 0.45 });
    const pageMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.8 });
    const pageL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.42), pageMat);
    pageL.position.set(-0.15, 0.015, 0);
    pageL.rotation.z = 0.24;
    const pageR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.42), pageMat);
    pageR.position.set(0.15, 0.015, 0);
    pageR.rotation.z = -0.24;
    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.025, 0.45), coverMat);
    tinyBook.add(spine, pageL, pageR);
    tinyBook.position.set(0, -0.34, 0.88);
    tinyBook.rotation.x = 0.45;
    tinyBook.visible = false;
    buddyGroup.add(tinyBook);

    // Behaviour state machine
    type IdleAction = 'none' | 'greet' | 'look' | 'wave' | 'stretch' | 'read' | 'hop';
    let currentAction: IdleAction = 'greet';
    let actionEnd = performance.now() + 2600;
    let nextActionAt = performance.now() + 5800;
    let nextBlinkAt = performance.now() + 2400;
    let blinkProgress = 0;
    let nextTwitchAt = performance.now() + 3100;
    let twitchEnd = 0;
    let twitchSide: -1 | 1 = 1;
    let isSleepy = false;

    const markActivity = () => {
      stateRef.current.lastActivity = performance.now();
      if (isSleepy) {
        isSleepy = false;
        setAutoSpeech("I'm awake! Let's keep going ✨");
      }
    };

    window.addEventListener('pointermove', markActivity, { passive: true });
    window.addEventListener('touchstart', markActivity, { passive: true });
    window.addEventListener('keydown', markActivity, { passive: true });

    let rafId = 0;
    let hidden = document.hidden;
    const onVisibility = () => {
      hidden = document.hidden;
      if (!hidden && !rafId) {
        rafId = requestAnimationFrame(animate);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    const animate = (now: number) => {
      if (hidden) {
        rafId = 0;
        return;
      }

      const s = stateRef.current;
      const p = BUDDY_PALETTE[s.buddy];
      bodyMat.color.setHex(p.body);
      bellyMat.color.setHex(p.belly);
      earInnerMat.color.setHex(p.earInner);

      const motionScale = s.reduceMotion ? 0.25 : 1.0;
      const t = now * 0.001;

      // Check 30s inactivity -> sleepy
      if (!isSleepy && s.mood === 'idle' && now - s.lastActivity > 30000) {
        isSleepy = true;
        currentAction = 'none';
        setAutoSpeech('Yawn... getting a bit sleepy here. Move or tap if you need me!');
      }

      // Random idle action scheduler
      if (!isSleepy && s.mood === 'idle' && now > actionEnd) {
        if (currentAction !== 'none') {
          currentAction = 'none';
          tinyBook.visible = false;
        }
        if (now > nextActionAt && !s.reduceMotion) {
          const choices: IdleAction[] = ['look', 'wave', 'stretch', 'read', 'hop'];
          currentAction = choices[Math.floor(Math.random() * choices.length)];
          actionEnd = now + (currentAction === 'hop' ? 1200 : 3200);
          nextActionAt = now + 5200 + Math.random() * 4200;
          tinyBook.visible = currentAction === 'read';
          if (currentAction === 'wave') setAutoSpeech('Hey! Take your time — I am right here with you.');
          else if (currentAction === 'read') setAutoSpeech('Ooh, I was just reading ahead in your notes — looks fun!');
          else if (currentAction === 'stretch') setAutoSpeech('Quick stretch! Sitting too long is tough on the shoulders.');
          else if (currentAction === 'hop') setAutoSpeech('By the way, what are we learning today? Let us dive in!');
          else setAutoSpeech('Just looking around... let me know when you are ready!');
        }
      } else if (s.mood !== 'idle') {
        tinyBook.visible = false;
      }

      // Talking mouth animation when speaking
      if (currentAction !== 'none' && !s.reduceMotion) {
        smile.scale.y = 0.7 + Math.abs(Math.sin(t * 14)) * 0.9;
      } else {
        smile.scale.y = THREE.MathUtils.lerp(smile.scale.y, 1, 0.2);
      }

      // Breathing
      const breath = Math.sin(t * 2.2) * 0.028 * motionScale;
      buddyGroup.scale.set(1 + breath * 0.6, 1 - breath * 0.5, 1 + breath * 0.6);

      // Hop / Dance / Stretch vertical motion
      let hopY = 0;
      if (s.mood === 'success') {
        hopY = Math.abs(Math.sin(t * 7.5)) * 0.24 * motionScale;
        buddyGroup.rotation.z = Math.sin(t * 7.5) * 0.14 * motionScale;
      } else if (currentAction === 'hop') {
        hopY = Math.abs(Math.sin(t * 6.5)) * 0.18 * motionScale;
        buddyGroup.rotation.z = 0;
      } else if (currentAction === 'stretch') {
        buddyGroup.scale.y = 1.09;
        buddyGroup.scale.x = 0.94;
        buddyGroup.rotation.z = 0;
      } else {
        buddyGroup.rotation.z = THREE.MathUtils.lerp(buddyGroup.rotation.z, 0, 0.1);
      }
      buddyGroup.position.y = hopY;
      shadowMesh.scale.setScalar(1 - hopY * 0.9);

      // Head & eye cursor tracking
      let targetYaw = THREE.MathUtils.clamp(s.lookX, -1, 1) * 0.38;
      let targetPitch = THREE.MathUtils.clamp(s.lookY, -1, 1) * 0.24;
      if (currentAction === 'look' && s.mood === 'idle') {
        targetYaw = Math.sin(t * 2.0) * 0.38;
      } else if (currentAction === 'read') {
        targetPitch = 0.28;
      } else if (isSleepy) {
        targetPitch = 0.22 + Math.sin(t * 1.1) * 0.05;
      }
      if (now < s.nodUntil) {
        targetPitch += Math.sin(t * 14) * 0.18;
      }

      const targetRoll = s.mood === 'error' ? 0.22 : 0;
      headGroup.rotation.y = THREE.MathUtils.lerp(headGroup.rotation.y, targetYaw, 0.12);
      headGroup.rotation.x = THREE.MathUtils.lerp(headGroup.rotation.x, targetPitch, 0.12);
      headGroup.rotation.z = THREE.MathUtils.lerp(headGroup.rotation.z, targetRoll, 0.12);

      leftEye.pupilGroup.position.x = THREE.MathUtils.lerp(leftEye.pupilGroup.position.x, targetYaw * 0.09, 0.18);
      leftEye.pupilGroup.position.y = THREE.MathUtils.lerp(leftEye.pupilGroup.position.y, -targetPitch * 0.08, 0.18);
      rightEye.pupilGroup.position.x = leftEye.pupilGroup.position.x;
      rightEye.pupilGroup.position.y = leftEye.pupilGroup.position.y;

      // Random blinking
      if (now > nextBlinkAt) {
        blinkProgress = 1;
        nextBlinkAt = now + 2600 + Math.random() * 3200;
      }
      if (blinkProgress > 0) {
        blinkProgress = Math.max(0, blinkProgress - 0.14);
      }
      const blinkClosed = Math.sin(blinkProgress * Math.PI);
      const lidTarget = isSleepy ? 0.12 : -Math.PI * 0.48 + blinkClosed * 1.45;
      leftEye.lid.rotation.x = THREE.MathUtils.lerp(leftEye.lid.rotation.x, lidTarget, 0.35);
      rightEye.lid.rotation.x = THREE.MathUtils.lerp(
        rightEye.lid.rotation.x,
        s.mood === 'password-peek' ? -Math.PI * 0.48 : lidTarget,
        0.35
      );

      // Random ear twitch
      if (now > nextTwitchAt) {
        twitchSide = Math.random() > 0.5 ? 1 : -1;
        twitchEnd = now + 240;
        nextTwitchAt = now + 2800 + Math.random() * 3800;
      }
      const twitchOffset = now < twitchEnd ? Math.sin(t * 40) * 0.16 * motionScale : 0;
      leftEar.rotation.z = 0.42 + (twitchSide === -1 ? twitchOffset : 0);
      rightEar.rotation.z = -0.42 + (twitchSide === 1 ? twitchOffset : 0);

      // Hands reactions: password cover / peek / wave / read / stretch / dance
      let lx = -0.84, ly = -0.14, lz = 0.22;
      let rx = 0.84, ry = -0.14, rz = 0.22;

      if (s.mood === 'password') {
        lx = -0.3; ly = 0.26; lz = 0.84;
        rx = 0.3; ry = 0.26; rz = 0.84;
      } else if (s.mood === 'password-peek') {
        lx = -0.3; ly = 0.26; lz = 0.84;
        rx = 0.58; ry = 0.02; rz = 0.64; // lowers right hand to peek!
      } else if (s.mood === 'success') {
        ly = 0.28 + Math.sin(t * 10) * 0.2;
        ry = 0.28 - Math.sin(t * 10) * 0.2;
      } else if (currentAction === 'greet' || currentAction === 'wave') {
        rx = 0.92;
        ry = 0.38 + Math.sin(t * 9) * 0.16 * motionScale;
      } else if (currentAction === 'stretch') {
        lx = -0.62; ly = 0.55;
        rx = 0.62; ry = 0.55;
      } else if (currentAction === 'read') {
        lx = -0.34; ly = -0.32; lz = 0.8;
        rx = 0.34; ry = -0.32; lz = 0.8;
      }

      leftHand.position.set(
        THREE.MathUtils.lerp(leftHand.position.x, lx, 0.16),
        THREE.MathUtils.lerp(leftHand.position.y, ly, 0.16),
        THREE.MathUtils.lerp(leftHand.position.z, lz, 0.16)
      );
      rightHand.position.set(
        THREE.MathUtils.lerp(rightHand.position.x, rx, 0.16),
        THREE.MathUtils.lerp(rightHand.position.y, ry, 0.16),
        THREE.MathUtils.lerp(rightHand.position.z, rz, 0.16)
      );

      if (customGlbRoot) {
        customGlbRoot.rotation.y = headGroup.rotation.y;
        customGlbRoot.position.y = hopY;
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', markActivity);
      window.removeEventListener('touchstart', markActivity);
      window.removeEventListener('keydown', markActivity);
      document.removeEventListener('visibilitychange', onVisibility);
      bumpMap.dispose();
      roughnessMap.dispose();
      shadowTex.dispose();
      bodyMat.dispose();
      bellyMat.dispose();
      earInnerMat.dispose();
      scleraMat.dispose();
      irisMat.dispose();
      catchlightMat.dispose();
      blushMat.dispose();
      renderer.dispose();
    };
  }, [glbUrl]);

  const pal = BUDDY_PALETTE[buddy];
  const activeSpeech = speech || autoSpeech;
  const bubbleColor =
    mood === 'error'
      ? 'border-[#FB7185]/60 bg-[#FB7185]/15 text-[#FFE4E6]'
      : mood === 'success'
      ? 'border-[#4ADE80]/60 bg-[#4ADE80]/15 text-[#DCFCE7]'
      : 'border-[#67E8F9]/35 bg-[#111827]/90 text-[#F8FAFC]';

  return (
    <div className="flex flex-col items-center select-none" aria-live="polite">
      <div
        className={`mb-1.5 max-w-md rounded-2xl border px-4 py-2 text-center text-sm font-medium shadow-lg backdrop-blur-md transition-all duration-300 ${bubbleColor}`}
      >
        {activeSpeech}
      </div>

      {webglFailed ? (
        <svg width="160" height="140" viewBox="0 0 160 140" role="img" aria-label="Eduverse Study Buddy">
          <ellipse cx="80" cy="126" rx="40" ry="8" fill="rgba(0,0,0,0.45)" />
          <path d="M44 42 L34 16 L60 32 Z" fill={pal.hexBody} stroke="#080B16" strokeWidth="3" />
          <path d="M116 42 L126 16 L100 32 Z" fill={pal.hexBody} stroke="#080B16" strokeWidth="3" />
          <circle cx="80" cy="76" r="44" fill={pal.hexBody} stroke="#080B16" strokeWidth="3.5" />
          <ellipse cx="80" cy="90" rx="26" ry="22" fill={pal.hexBelly} />
          <circle cx="63" cy="64" r="11" fill="#FFF" />
          <circle cx="97" cy="64" r="11" fill="#FFF" />
          <circle cx="63" cy="64" r="5.5" fill="#0F172A" />
          <circle cx="97" cy="64" r="5.5" fill="#0F172A" />
          <circle cx="65" cy="62" r="2" fill="#FFF" />
          <circle cx="99" cy="62" r="2" fill="#FFF" />
        </svg>
      ) : (
        <div
          ref={mountRef}
          className="h-[185px] w-[220px] pointer-events-none"
          aria-label="Interactive 3D Eduverse Study Buddy"
        />
      )}
    </div>
  );
};
