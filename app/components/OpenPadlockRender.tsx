'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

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
    width?: number;
    height?: number;
    className?: string;
}

export default function OpenPadlockRender({ width = 400, height = 400, className = '' }: Props) {
    const mountRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const mount = mountRef.current;
        if (!mount) return;

        const seg = (n: number) => Math.max(2, Math.round(n * 0.85));

        // Renderer
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setClearColor(0xffffff, 1);
        mount.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0xffffff);

        // Orthographic camera for flat front-facing view
        const orthoWidth = 6.5;
        const orthoHeight = (height / width) * orthoWidth;
        const camera = new THREE.OrthographicCamera(
            -orthoWidth / 2, orthoWidth / 2, orthoHeight / 2, -orthoHeight / 2, 0.1, 100
        );
        camera.position.z = 5;

        // Soft studio lighting - no harsh glare
        scene.add(new THREE.AmbientLight(0xffffff, 0.65));

        const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
        keyLight.position.set(2, 3, 5);
        scene.add(keyLight);

        const fillLight = new THREE.DirectionalLight(0xffffff, 1.4);
        fillLight.position.set(-3, 0, 3);
        scene.add(fillLight);

        const rimLight = new THREE.DirectionalLight(0xffffff, 1.8);
        rimLight.position.set(0, 1, -6);
        scene.add(rimLight);

        // Materials
        const bodyMat = new THREE.MeshPhysicalMaterial({
            color: 0x0a0a0a,
            roughness: 0.14,
            metalness: 0.90,
            clearcoat: 1.0,
            clearcoatRoughness: 0.05
        });

        const edgeMat = new THREE.MeshPhysicalMaterial({
            color: 0x1a1a1a,
            roughness: 0.22,
            metalness: 0.85,
            clearcoat: 0.7,
            clearcoatRoughness: 0.08
        });

        const chromeMat = new THREE.MeshPhysicalMaterial({
            color: 0xfafafa,
            roughness: 0.02,
            metalness: 0.98,
            clearcoat: 1.0,
            clearcoatRoughness: 0.01
        });

        const voidMat = new THREE.MeshStandardMaterial({
            color: 0x050505,
            roughness: 0.85,
            metalness: 0.1
        });

        // Lock group
        const lockGroup = new THREE.Group();
        scene.add(lockGroup);

        const bodyGroup = new THREE.Group();
        lockGroup.add(bodyGroup);

        // Body dimensions - wide rounded square
        const bW = 2.8, bH = 2.6, bD = 1.05;

        // Main body
        const bodyMesh = new THREE.Mesh(createRoundedBox(bW, bH, bD, 0.20, seg(8)), bodyMat);
        bodyGroup.add(bodyMesh);

        // Edge shell
        const edgeMesh = new THREE.Mesh(createRoundedBox(bW + 0.06, bH + 0.06, bD + 0.06, 0.22, seg(6)), edgeMat);
        bodyGroup.add(edgeMesh);

        // Face panel
        const facePanel = new THREE.Mesh(createRoundedBox(bW - 0.20, bH - 0.20, 0.06, 0.12, seg(6)), bodyMat);
        facePanel.position.z = bD / 2 + 0.025;
        bodyGroup.add(facePanel);

        // Keyhole circle
        const khCircle = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.20, seg(48)), voidMat);
        khCircle.rotation.x = Math.PI / 2;
        khCircle.position.set(0, 0.15, bD / 2 + 0.05);
        bodyGroup.add(khCircle);

        // Keyhole slot
        const khSlot = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.22, 0.20), voidMat);
        khSlot.position.set(0, -0.08, bD / 2 + 0.05);
        bodyGroup.add(khSlot);

        // Keyhole surround ring
        const khRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.022, seg(24), seg(64)), chromeMat);
        khRing.position.set(0, 0.15, bD / 2 + 0.08);
        bodyGroup.add(khRing);

        bodyGroup.position.y = -0.6;

        // Shackle dimensions
        const sTh = 0.22;
        const sR = 0.75;           // horizontal radius (spacing from center)
        const sH = 1.2;            // arch height above body
        const sLeg = 0.95;         // leg length below arch
        const bodyTopY = bodyGroup.position.y + bH / 2;
        const archPeakY = bodyTopY + sH;

        // Cap geometry (rounded hemisphere tip)
        const capGeo = new THREE.SphereGeometry(sTh, seg(28), seg(20), 0, Math.PI * 2, 0, Math.PI / 2);

        // Entry holes material - completely black, no reflectivity
        const holeMat = new THREE.MeshStandardMaterial({
            color: 0x000000,
            roughness: 1.0,
            metalness: 0.0
        });
        const holeGeo = new THREE.CylinderGeometry(sTh + 0.03, sTh + 0.03, 0.18, seg(32));

        // LEFT LEG - remains vertical, fully inserted into body
        const leftLeg = new THREE.Mesh(
            new THREE.CylinderGeometry(sTh, sTh, sLeg + 0.55, seg(32)),
            chromeMat
        );
        leftLeg.position.set(-sR, bodyTopY - (sLeg + 0.55) / 2, 0);
        lockGroup.add(leftLeg);

        // Left leg cap
        const capL = new THREE.Mesh(capGeo.clone(), chromeMat);
        capL.rotation.x = Math.PI;
        capL.position.set(-sR, bodyTopY - (sLeg + 0.55), 0);
        lockGroup.add(capL);

        // Left entry hole
        const holeL = new THREE.Mesh(holeGeo, holeMat);
        holeL.position.set(-sR, bodyTopY + 0.04, 0);
        lockGroup.add(holeL);

        // RIGHT LEG + ARCH - rotating assembly that pivots at right entry hole
        const shacklePivot = new THREE.Group();
        shacklePivot.position.set(sR, bodyTopY, 0);  // Pivot at right insertion point
        shacklePivot.rotation.z = -Math.PI / 4;      // 45 degrees open
        lockGroup.add(shacklePivot);

        // Arch curve within pivot group
        const arcSegCount = seg(96);
        const arcPts: THREE.Vector3[] = [];
        for (let i = 0; i <= arcSegCount; i++) {
            const t = 2 * i / arcSegCount;  // 0 to 2, for x-span of 2*sR
            const x = -sR * t;              // x from 0 to -2*sR
            const y = sH * Math.sin(Math.PI * t / 2);  // y peaks at sH when t=1
            arcPts.push(new THREE.Vector3(x, y, 0));
        }
        const arcCurve = new THREE.CatmullRomCurve3(arcPts, false);
        const arcMesh = new THREE.Mesh(new THREE.TubeGeometry(arcCurve, seg(80), sTh, seg(32), false), chromeMat);
        shacklePivot.add(arcMesh);

        // Right leg within pivot group - extends downward from pivot point (0, 0, 0)
        const rightLeg = new THREE.Mesh(
            new THREE.CylinderGeometry(sTh, sTh, sLeg + 0.55, seg(32)),
            chromeMat
        );
        rightLeg.position.set(0, -(sLeg + 0.55) / 2, 0);
        shacklePivot.add(rightLeg);

        // Right leg cap - smooth hemispherical tip at free end
        const capR = new THREE.Mesh(capGeo.clone(), chromeMat);
        capR.rotation.x = Math.PI;
        capR.position.set(0, -(sLeg + 0.55), 0);
        shacklePivot.add(capR);

        // Right entry hole (fixed on body)
        const holeR = new THREE.Mesh(holeGeo, holeMat);
        holeR.position.set(sR, bodyTopY + 0.04, 0);
        lockGroup.add(holeR);

        // Render
        renderer.render(scene, camera);

        // Cleanup
        return () => {
            renderer.dispose();
            if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement);
        };
    }, [width, height]);

    return <div ref={mountRef} className={className} />;
}
