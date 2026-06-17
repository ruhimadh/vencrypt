'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/* ── helpers ── */
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
const remap = (v: number, a: number, b: number) => clamp((v - a) / (b - a));

/* ── Device capability tier ── */
function detectTier(): 'high' | 'mid' | 'low' {
    if (typeof navigator === 'undefined') return 'mid';
    const cores = navigator.hardwareConcurrency || 2;
    const mobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
    // Try to detect GPU tier via WebGL
    try {
        const c = document.createElement('canvas');
        const gl = c.getContext('webgl') || c.getContext('experimental-webgl');
        if (gl && gl instanceof WebGLRenderingContext) {
            const dbg = gl.getExtension('WEBGL_debug_renderer_info');
            if (dbg) {
                const gpu = gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL).toLowerCase();
                // Known low-end indicators
                if (/intel(?!.*iris)|mali-4|adreno [23]\d|powervr|swiftshader|llvmpipe/.test(gpu)) return 'low';
                // Known high-end
                if (/rtx|rx 6|rx 7|radeon pro|apple m[2-9]|geforce gtx 1[6-9]|geforce gtx 20|geforce gtx 30|geforce gtx 40/i.test(gpu)) return 'high';
            }
        }
    } catch { /* ignore */ }
    if (mobile && cores <= 4) return 'low';
    if (mobile) return 'mid';
    if (cores >= 8) return 'high';
    return 'mid';
}

/* ── Rounded box via ExtrudeGeometry (segments parameterized) ── */
function createRoundedBox(w: number, h: number, d: number, r: number, seg: number): THREE.BufferGeometry {
    const shape = new THREE.Shape();
    const eps = 0.00001;
    const rv = Math.min(r, w / 2 - eps, h / 2 - eps);
    const hw = w / 2 - rv, hh = h / 2 - rv;
    shape.absarc(-hw, -hh, rv, -Math.PI / 2, -Math.PI, true);
    shape.absarc(-hw, hh, rv, Math.PI, Math.PI / 2, true);
    shape.absarc(hw, hh, rv, Math.PI / 2, 0, true);
    shape.absarc(hw, -hh, rv, 0, -Math.PI / 2, true);
    const geo = new THREE.ExtrudeGeometry(shape, {
        depth: d, bevelEnabled: true,
        bevelSegments: seg, steps: 1,
        bevelSize: rv * 0.35, bevelThickness: rv * 0.35,
        curveSegments: seg * 2,
    });
    geo.center();
    return geo;
}

interface Props {
    progressRef: React.MutableRefObject<HTMLDivElement | null>;
    hintRef: React.MutableRefObject<HTMLDivElement | null>;
}

export default function PadlockAnimation({ progressRef, hintRef }: Props) {
    const mountRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const mount = mountRef.current;
        if (!mount) return;

        /* ── Quality tier ── */
        const tier = detectTier();
        const isLow = tier === 'low';
        const isHigh = tier === 'high';

        // Adaptive quality settings
        const dpr = isLow ? Math.min(window.devicePixelRatio, 1) : isHigh ? Math.min(window.devicePixelRatio, 2) : Math.min(window.devicePixelRatio, 1.5);
        const shadowSize = isLow ? 512 : isHigh ? 2048 : 1024;
        const geoDetail = isLow ? 0.4 : isHigh ? 1.0 : 0.7; // geometry segment multiplier
        const particleCount = isLow ? 60 : isHigh ? 220 : 120;
        const useShadows = !isLow;

        /* ── renderer ── */
        const renderer = new THREE.WebGLRenderer({
            antialias: !isLow, // disable MSAA on low-end
            powerPreference: 'high-performance',
            stencil: false,
            depth: true,
        });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(dpr);
        renderer.shadowMap.enabled = useShadows;
        if (useShadows) {
            renderer.shadowMap.type = isHigh ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
        }
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.5;
        renderer.setClearColor(0xffffff, 1);
        mount.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0xffffff);
        scene.fog = new THREE.FogExp2(0xffffff, 0.018);

        const camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.1, 200);
        camera.position.set(0, 0, 14);

        /* ── lighting ── */
        scene.add(new THREE.AmbientLight(0xffffff, 0.35));

        const keyLight = new THREE.DirectionalLight(0xffffff, 4.5);
        keyLight.position.set(5, 8, 10);
        keyLight.castShadow = useShadows;
        if (useShadows) {
            keyLight.shadow.mapSize.set(shadowSize, shadowSize);
            keyLight.shadow.bias = -0.001;
        }
        scene.add(keyLight);

        const fillLight = new THREE.DirectionalLight(0xffffff, 1.2);
        fillLight.position.set(-6, -2, 4);
        scene.add(fillLight);

        const rimLight = new THREE.DirectionalLight(0xffffff, 3.5);
        rimLight.position.set(0, 3, -10);
        scene.add(rimLight);

        const topLight = new THREE.DirectionalLight(0xffffff, 1.0);
        topLight.position.set(0, 12, 0);
        scene.add(topLight);

        /* Orbiting point light — creates moving specular sweep */
        const orbitLight = new THREE.PointLight(0xffffff, 4.5, 22);
        scene.add(orbitLight);

        /* ── materials — use MeshStandardMaterial on low-end (no clearcoat) ── */
        const bodyMat = isLow
            ? new THREE.MeshStandardMaterial({ color: 0x080808, roughness: 0.12, metalness: 0.88 })
            : new THREE.MeshPhysicalMaterial({ color: 0x080808, roughness: 0.12, metalness: 0.88, clearcoat: 1.0, clearcoatRoughness: 0.04 });

        const edgeMat = isLow
            ? new THREE.MeshStandardMaterial({ color: 0x181818, roughness: 0.20, metalness: 0.82 })
            : new THREE.MeshPhysicalMaterial({ color: 0x181818, roughness: 0.20, metalness: 0.82, clearcoat: 0.7, clearcoatRoughness: 0.08 });

        const chromeMat = isLow
            ? new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.0, metalness: 1.0 })
            : new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.0, metalness: 1.0, clearcoat: 1.0, clearcoatRoughness: 0.0 });

        const voidMat = new THREE.MeshStandardMaterial({ color: 0x080808, roughness: 0.85, metalness: 0.0 });

        const accentMat = isLow
            ? new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.08, metalness: 0.92 })
            : new THREE.MeshPhysicalMaterial({ color: 0x2a2a2a, roughness: 0.08, metalness: 0.92, clearcoat: 0.9, clearcoatRoughness: 0.05 });

        /* ── lock group ── */
        const lockGroup = new THREE.Group();
        scene.add(lockGroup);

        const bodyGroup = new THREE.Group();
        lockGroup.add(bodyGroup);

        const bW = 3.0, bH = 2.6, bD = 1.1;

        // Scale geometry segments by tier
        const seg = (n: number) => Math.max(2, Math.round(n * geoDetail));

        // Main body
        const bodyMesh = new THREE.Mesh(createRoundedBox(bW, bH, bD, 0.22, seg(6)), bodyMat);
        bodyMesh.castShadow = useShadows;
        bodyMesh.receiveShadow = useShadows;
        bodyGroup.add(bodyMesh);

        // Thin edge shell (gives the body definition)
        const edgeMesh = new THREE.Mesh(createRoundedBox(bW + 0.08, bH + 0.08, bD + 0.08, 0.25, seg(5)), edgeMat);
        edgeMesh.castShadow = useShadows;
        bodyGroup.add(edgeMesh);

        // Raised face panel
        const facePanel = new THREE.Mesh(createRoundedBox(bW - 0.22, bH - 0.22, 0.08, 0.14, seg(5)), bodyMat);
        facePanel.position.z = bD / 2 + 0.028;
        bodyGroup.add(facePanel);

        // Decorative concentric rings on face (reduced segments)
        const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.90, 0.022, seg(20), seg(100)), accentMat);
        ring1.position.set(0, 0.1, bD / 2 + 0.08);
        bodyGroup.add(ring1);

        const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.60, 0.016, seg(20), seg(80)), accentMat);
        ring2.position.set(0, 0.1, bD / 2 + 0.08);
        bodyGroup.add(ring2);

        const ring3 = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.011, seg(16), seg(60)), accentMat);
        ring3.position.set(0, 0.1, bD / 2 + 0.08);
        bodyGroup.add(ring3);

        // Keyhole circle
        const khCircle = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.22, seg(40)), voidMat);
        khCircle.rotation.x = Math.PI / 2;
        khCircle.position.set(0, 0.1, bD / 2 + 0.055);
        bodyGroup.add(khCircle);

        // Keyhole slot
        const khSlot = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.28, 0.22), voidMat);
        khSlot.position.set(0, -0.11, bD / 2 + 0.055);
        bodyGroup.add(khSlot);

        // Keyhole surround ring (chrome accent)
        const khRing = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.026, seg(20), seg(60)), chromeMat);
        khRing.position.set(0, 0.1, bD / 2 + 0.09);
        bodyGroup.add(khRing);

        bodyGroup.position.y = -0.7;

        /* ── shackle ── */
        const sR = 0.82, sTh = 0.20, sLeg = 1.15;
        const bodyTopY = bodyGroup.position.y + bH / 2;
        
        // For perfect symmetry: pivot group at center (0, y) with both legs at same height
        // Leg tops should be at bodyTopY + sLeg, and arc peak above that
        const legTopY = bodyTopY + sLeg;
        const arcPeakY = legTopY + sR; // semicircle with radius sR
        const pivotY = arcPeakY; // pivot at the peak of the arc for symmetrical rotation

        // Pivot group at center for symmetric rotation
        const shacklePivot = new THREE.Group();
        shacklePivot.position.set(0, pivotY, 0);
        lockGroup.add(shacklePivot);

        // Right leg - symmetric with left
        const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(sTh, sTh, sLeg, seg(32)), chromeMat);
        rightLeg.position.set(sR, -sLeg / 2, 0);
        rightLeg.castShadow = useShadows;
        shacklePivot.add(rightLeg);

        const capGeo = new THREE.SphereGeometry(sTh, seg(24), seg(18), 0, Math.PI * 2, 0, Math.PI / 2);
        const capR = new THREE.Mesh(capGeo, chromeMat);
        capR.rotation.x = Math.PI;
        capR.position.set(sR, -sLeg, 0);
        shacklePivot.add(capR);

        // Left leg - perfectly symmetric with right
        const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(sTh, sTh, sLeg, seg(32)), chromeMat);
        leftLeg.position.set(-sR, -sLeg / 2, 0);
        leftLeg.castShadow = useShadows;
        shacklePivot.add(leftLeg);

        const capL = new THREE.Mesh(capGeo.clone(), chromeMat);
        capL.rotation.x = Math.PI;
        capL.position.set(-sR, -sLeg, 0);
        shacklePivot.add(capL);

        // Perfect semicircular arc from left to right
        const arcSegCount = seg(80);
        const arcPts: THREE.Vector3[] = [];
        for (let i = 0; i <= arcSegCount; i++) {
            const angle = (i / arcSegCount) * Math.PI;
            // Semicircle: center at (0, 0), radius sR, going from (-sR, 0) to (sR, 0)
            const x = sR * Math.cos(angle + Math.PI);
            const y = sR * Math.sin(angle + Math.PI);
            arcPts.push(new THREE.Vector3(x, y - sR, 0)); // offset down so bottom touches leg tops
        }
        const arcCurve = new THREE.CatmullRomCurve3(arcPts, false);
        const arcMesh = new THREE.Mesh(new THREE.TubeGeometry(arcCurve, seg(64), sTh, seg(28), false), chromeMat);
        arcMesh.castShadow = useShadows;
        shacklePivot.add(arcMesh);
        
        // Sphere at arc center (pivot point)
        const arcSphere = new THREE.Mesh(new THREE.SphereGeometry(sTh, seg(24), seg(24)), chromeMat);
        arcSphere.position.set(0, -sR, 0);
        shacklePivot.add(arcSphere);

        // Entry holes on body top - must align with leg entry points
        const holeMat = new THREE.MeshStandardMaterial({ color: 0x060606, roughness: 0.6, metalness: 0.8 });
        const holeGeo = new THREE.CylinderGeometry(sTh + 0.04, sTh + 0.04, 0.14, seg(28));
        const holeR = new THREE.Mesh(holeGeo, holeMat);
        holeR.position.set(sR, bodyTopY + 0.07, 0);
        lockGroup.add(holeR);
        const holeL = new THREE.Mesh(holeGeo, holeMat);
        holeL.position.set(-sR, bodyTopY + 0.07, 0);
        lockGroup.add(holeL);

        /* ── floating particle field (adaptive count) ── */
        const pPositions = new Float32Array(particleCount * 3);
        for (let i = 0; i < particleCount; i++) {
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            const r = 3.5 + Math.random() * 7;
            pPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
            pPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
            pPositions[i * 3 + 2] = r * Math.cos(phi);
        }
        const particleGeo = new THREE.BufferGeometry();
        particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
        const particleMat = new THREE.PointsMaterial({
            color: 0x000000, size: 0.038,
            transparent: true, opacity: 0.22,
            sizeAttenuation: true,
        });
        const particles = new THREE.Points(particleGeo, particleMat);
        scene.add(particles);

        /* ── ground reflection ── */
        const ground = new THREE.Mesh(
            new THREE.PlaneGeometry(40, 40),
            isLow
                ? new THREE.MeshStandardMaterial({ color: 0xf6f6f6, roughness: 0.04, metalness: 0.0, transparent: true, opacity: 0.18 })
                : new THREE.MeshPhysicalMaterial({ color: 0xf6f6f6, roughness: 0.04, metalness: 0.0, transparent: true, opacity: 0.18 })
        );
        ground.rotation.x = -Math.PI / 2;
        ground.position.y = -4.4;
        ground.receiveShadow = useShadows;
        scene.add(ground);

        /* ── scroll state ── */
        let scroll = 0, targetScroll = 0;
        const OPEN_ANGLE = -60 * (Math.PI / 180);

        let animHeight = 4 * window.innerHeight;
        let isPastAnimation = false;
        let isPageHidden = false;

        const onScroll = () => {
            targetScroll = Math.min(1, window.scrollY / animHeight);
            if (progressRef.current) progressRef.current.style.width = targetScroll * 100 + '%';
            // Fade canvas out when user scrolls into the content section below
            // Use eased fade with hysteresis to prevent flickering
            const fadeStart = animHeight;
            const fadeEnd = animHeight + (0.4 * window.innerHeight);
            const rawAlpha = Math.max(0, Math.min(1, 1 - (window.scrollY - fadeStart) / (fadeEnd - fadeStart)));
            // Apply smooth easing curve for more natural fade
            const smoothAlpha = rawAlpha * rawAlpha * (3 - 2 * rawAlpha);
            mount.style.opacity = String(smoothAlpha);
            // Use hysteresis: only mark as past animation when fully faded
            isPastAnimation = smoothAlpha < 0.05;
        };
        window.addEventListener('scroll', onScroll, { passive: true });

        // Pause rendering when tab is hidden
        const onVisibility = () => { isPageHidden = document.hidden; };
        document.addEventListener('visibilitychange', onVisibility);

        /* ── Adaptive FPS monitoring ── */
        let frameTimes: number[] = [];
        let currentDpr = dpr;
        let lastAdaptTime = 0;
        const MIN_DPR = 0.75;

        /* ── animate ── */
        const clock = new THREE.Clock();
        let animId = 0;

        function animate() {
            animId = requestAnimationFrame(animate);

            // Skip rendering when page hidden or animation scrolled out of view
            if (isPageHidden || isPastAnimation) {
                clock.getDelta(); // keep clock in sync
                return;
            }

            const t = clock.getElapsedTime();
            const delta = clock.getDelta();
            scroll += (targetScroll - scroll) * 0.06;

            /* ── Adaptive quality: downscale DPR if FPS drops ── */
            const now = performance.now();
            frameTimes.push(now);
            // Keep last 60 frame timestamps
            while (frameTimes.length > 60) frameTimes.shift();
            if (frameTimes.length >= 30 && now - lastAdaptTime > 3000) {
                const elapsed = frameTimes[frameTimes.length - 1] - frameTimes[0];
                const avgFps = (frameTimes.length - 1) / (elapsed / 1000);
                if (avgFps < 24 && currentDpr > MIN_DPR) {
                    currentDpr = Math.max(MIN_DPR, currentDpr - 0.25);
                    renderer.setPixelRatio(currentDpr);
                    lastAdaptTime = now;
                }
            }

            /* Orbiting point light — smooth elliptical path */
            orbitLight.position.set(
                Math.cos(t * 0.38) * 8,
                Math.sin(t * 0.28) * 4 + 3,
                Math.sin(t * 0.38) * 5 + 7
            );

            /* Particle field drifts and fades with scroll */
            particles.rotation.y = t * 0.035;
            particles.rotation.x = t * 0.012;
            particleMat.opacity = clamp(0.22 - scroll * 0.28);

            const idleY = Math.sin(t * 0.65) * 0.05;
            const idleRz = Math.cos(t * 0.48) * 0.008;
            const idleRY = t * 0.14; // continuous slow Y rotation in every act

            if (hintRef.current) hintRef.current.style.opacity = String(clamp(1 - scroll * 8));

            /* ── ACT 1  0.00 – 0.20  Enter + lock idle ── */
            if (scroll < 0.20) {
                const p = smooth(remap(scroll, 0, 0.20));
                lockGroup.scale.setScalar(lerp(0.75, 1.0, p));
                lockGroup.rotation.y = (1 - p) * -0.5 + idleRY;
                lockGroup.rotation.z = idleRz;
                lockGroup.position.y = idleY;
                camera.position.set(0, 0, lerp(17, 11, p));
                shacklePivot.rotation.z = 0;
                keyLight.intensity = lerp(1.0, 4.5, p);
                rimLight.intensity = lerp(0.4, 3.5, p);
                orbitLight.intensity = lerp(0.5, 4.5, p);

                /* ── ACT 2  0.20 – 0.50  Full 360° dramatic spin ── */
            } else if (scroll < 0.50) {
                const p = remap(scroll, 0.20, 0.50);
                const rotP = p < 0.5
                    ? 16 * p * p * p * p * p
                    : 1 - Math.pow(-2 * p + 2, 5) / 2;
                lockGroup.scale.setScalar(lerp(1.0, 1.05, smooth(p)));
                lockGroup.rotation.y = rotP * Math.PI * 2 + idleRY;
                lockGroup.rotation.z = idleRz;
                lockGroup.position.y = idleY + Math.sin(p * Math.PI) * 0.08;
                camera.position.set(0, -smooth(p) * 0.08, 11);
                shacklePivot.rotation.z = 0;
                keyLight.intensity = 4.5 + Math.sin(p * Math.PI) * 1.0;
                rimLight.intensity = 3.5 + smooth(p) * 1.2;

                /* ── ACT 3  0.50 – 1.00  Unlock — spring shackle pop ── */
            } else {
                const p = remap(scroll, 0.50, 1.00);
                const ep = smooth(p);
                const springT = clamp(p * 1.2);
                const spring = springT < 1
                    ? 1 - Math.pow(2, -10 * springT) * Math.cos(springT * 7 * Math.PI / 1.5)
                    : 1;

                lockGroup.scale.setScalar(lerp(1.05, 1.0, ep)); // shrink back so shackle stays on-screen
                lockGroup.rotation.y = Math.PI * 2 + idleRY;    // keep slow spin after unlock
                lockGroup.rotation.z = idleRz;
                lockGroup.position.y = idleY - lerp(0, 0.55, ep); // shift group down so open shackle clears nav
                camera.position.set(0, -lerp(0, 0.28, ep), 11);  // camera follows slightly so framing stays centered
                shacklePivot.rotation.z = spring * OPEN_ANGLE;
                keyLight.intensity = lerp(4.5, 6.0, ep);
                rimLight.intensity = lerp(3.5, 5.0, ep);
                fillLight.intensity = lerp(1.2, 2.2, ep);
                orbitLight.intensity = lerp(4.5, 6.5, ep);
            }

            /* Keyhole ring + decorative rings subtle breathe */
            const rp = 1 + Math.sin(t * 2.2) * 0.013;
            khRing.scale.set(rp, rp, 1);
            const rd = 1 + Math.sin(t * 1.1 + 0.5) * 0.006;
            ring1.scale.set(rd, rd, 1);
            ring2.scale.set(rd, rd, 1);
            ring3.scale.set(rd, rd, 1);

            renderer.render(scene, camera);
        }

        animate();

        /* ── Debounced resize ── */
        let resizeTimer: ReturnType<typeof setTimeout>;
        const onResize = () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                animHeight = 4 * window.innerHeight;
                camera.aspect = window.innerWidth / window.innerHeight;
                camera.updateProjectionMatrix();
                renderer.setSize(window.innerWidth, window.innerHeight);
            }, 150);
        };
        window.addEventListener('resize', onResize);

        return () => {
            cancelAnimationFrame(animId);
            clearTimeout(resizeTimer);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onResize);
            document.removeEventListener('visibilitychange', onVisibility);

            // Dispose all geometries and materials
            scene.traverse((obj) => {
                if (obj instanceof THREE.Mesh) {
                    obj.geometry?.dispose();
                    if (Array.isArray(obj.material)) {
                        obj.material.forEach(m => m.dispose());
                    } else {
                        obj.material?.dispose();
                    }
                }
            });
            particleGeo.dispose();
            particleMat.dispose();
            renderer.dispose();
            if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement);
        };
    }, [progressRef, hintRef]);

    return <div ref={mountRef} style={{ position: 'fixed', inset: 0, zIndex: 1, transition: 'opacity 0.2s ease-out' }} />;
}
