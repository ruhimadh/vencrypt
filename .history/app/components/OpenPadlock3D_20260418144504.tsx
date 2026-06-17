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

export default function OpenPadlock3D({ width = 600, height = 600, className = '' }: Props) {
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

        // Perspective camera with slight 3/4 view
        const camera = new THREE.PerspectiveCamera(
            45,
            width / height,
            0.1,
            100
        );
        camera.position.set(3.5, 2.8, 5.5);
        camera.lookAt(0, 0, 0);

        // Soft studio lighting - no harsh glare
        scene.add(new THREE.AmbientLight(0xffffff, 0.60));

        const keyLight = new THREE.DirectionalLight(0xffffff, 2.5);
        keyLight.position.set(3, 4, 6);
        scene.add(keyLight);

        const fillLight = new THREE.DirectionalLight(0xffffff, 1.5);
        fillLight.position.set(-3, 1, 2);
        scene.add(fillLight);

        const rimLight = new THREE.DirectionalLight(0xffffff, 1.6);
        rimLight.position.set(0, 2, -7);
        scene.add(rimLight);

        // All-black glossy material for entire lock
        const blackGlossy = new THREE.MeshPhysicalMaterial({
            color: 0x0a0a0a,
            roughness: 0.12,
            metalness: 0.92,
            clearcoat: 1.0,
            clearcoatRoughness: 0.05
        });

        // Completely black void material for holes
        const blackVoid = new THREE.MeshStandardMaterial({
            color: 0x000000,
            roughness: 1.0,
            metalness: 0.0
        });

        // Lock group
        const lockGroup = new THREE.Group();
        scene.add(lockGroup);

        const bodyGroup = new THREE.Group();
        lockGroup.add(bodyGroup);

        // Body dimensions - wide rounded square
        const bW = 2.8, bH = 2.6, bD = 1.05;

        // Main body - all black glossy
        const bodyMesh = new THREE.Mesh(createRoundedBox(bW, bH, bD, 0.20, seg(8)), blackGlossy);
        bodyGroup.add(bodyMesh);

        // Edge shell - black glossy for all edges
        const edgeMesh = new THREE.Mesh(createRoundedBox(bW + 0.06, bH + 0.06, bD + 0.06, 0.22, seg(6)), blackGlossy);
        bodyGroup.add(edgeMesh);

        // Face panel - black glossy
        const facePanel = new THREE.Mesh(createRoundedBox(bW - 0.20, bH - 0.20, 0.06, 0.12, seg(6)), blackGlossy);
        facePanel.position.z = bD / 2 + 0.025;
        bodyGroup.add(facePanel);

        // Keyhole circle - void black, deep opening
        const khCircle = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.30, seg(48)), blackVoid);
        khCircle.rotation.x = Math.PI / 2;
        khCircle.position.set(0, 0.15, bD / 2 + 0.08);
        bodyGroup.add(khCircle);

        // Keyhole slot - void black, deep opening
        const khSlot = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.22, 0.30), blackVoid);
        khSlot.position.set(0, -0.08, bD / 2 + 0.08);
        bodyGroup.add(khSlot);

        bodyGroup.position.y = -0.6;

        // Shackle dimensions
        const sTh = 0.22;
        const sR = 0.75;
        const sLeg = 0.95;
        const bodyTopY = bodyGroup.position.y + bH / 2;

        // Cap geometry (rounded hemisphere tip)
        const capGeo = new THREE.SphereGeometry(sTh, seg(28), seg(20), 0, Math.PI * 2, 0, Math.PI / 2);

        // Entry holes - completely black void, deep recessed cavities
        // Make holes significantly larger to completely cover openings with no white gaps
        const holeGeo = new THREE.CylinderGeometry(sTh + 0.12, sTh + 0.12, 0.40, seg(32));

        // LEFT LEG - remains vertical, fully inserted into body
        const leftLeg = new THREE.Mesh(
            new THREE.CylinderGeometry(sTh, sTh, sLeg + 0.55, seg(32)),
            blackGlossy
        );
        leftLeg.position.set(-sR, bodyTopY - (sLeg + 0.55) / 2, 0);
        lockGroup.add(leftLeg);

        // Left leg cap - black glossy
        const capL = new THREE.Mesh(capGeo.clone(), blackGlossy);
        capL.rotation.x = Math.PI;
        capL.position.set(-sR, bodyTopY - (sLeg + 0.55), 0);
        lockGroup.add(capL);

        // Entry holes - completely black void
        // Position as horizontal discs at the exact insertion point to seal all white gaps
        const holeGeo = new THREE.CylinderGeometry(sTh * 1.8, sTh * 1.8, 0.35, seg(40));

        // Left entry hole - pure black void, positioned at leg insertion point
        const holeL = new THREE.Mesh(holeGeo, blackVoid);
        holeL.position.set(-sR, bodyTopY, 0);
        holeL.rotation.x = Math.PI / 2;  // Orient as horizontal disc
        lockGroup.add(holeL);

        // RIGHT LEG + ARCH - rotating assembly that pivots at right entry hole
        const shacklePivot = new THREE.Group();
        shacklePivot.position.set(sR, bodyTopY, 0);
        shacklePivot.rotation.z = -Math.PI / 4;  // 45 degrees open
        lockGroup.add(shacklePivot);

        // Arch curve - black glossy
        const arcSegCount = seg(96);
        const arcPts: THREE.Vector3[] = [];
        const sH = 1.2;  // arch height
        for (let i = 0; i <= arcSegCount; i++) {
            const t = 2 * i / arcSegCount;
            const x = -sR * t;
            const y = sH * Math.sin(Math.PI * t / 2);
            arcPts.push(new THREE.Vector3(x, y, 0));
        }
        const arcCurve = new THREE.CatmullRomCurve3(arcPts, false);
        const arcMesh = new THREE.Mesh(new THREE.TubeGeometry(arcCurve, seg(80), sTh, seg(32), false), blackGlossy);
        shacklePivot.add(arcMesh);

        // Right leg - black glossy
        const rightLeg = new THREE.Mesh(
            new THREE.CylinderGeometry(sTh, sTh, sLeg + 0.55, seg(32)),
            blackGlossy
        );
        rightLeg.position.set(0, -(sLeg + 0.55) / 2, 0);
        shacklePivot.add(rightLeg);

        // Right leg cap - smooth rounded tip, black glossy
        const capR = new THREE.Mesh(capGeo.clone(), blackGlossy);
        capR.rotation.x = Math.PI;
        capR.position.set(0, -(sLeg + 0.55), 0);
        shacklePivot.add(capR);

        // Right entry hole - pure black void, positioned at leg insertion point
        const holeR = new THREE.Mesh(holeGeo, blackVoid);
        holeR.position.set(sR, bodyTopY, 0);
        holeR.rotation.x = Math.PI / 2;  // Orient as horizontal disc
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
