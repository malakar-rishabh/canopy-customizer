
import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";

import {
    OrbitControls,
    Bounds,
    Html,
} from "@react-three/drei";

import CanopyModel from "./CanopyModel";

interface Props {
    zoom: number;
    rotation: number;
    camera: string;
    resetKey: number;
}

const cameraPositions: Record<
    string,
    [number, number, number]
> = {
    "Front View": [0, 2.5, 7],
    "Back View": [0, 2.5, -7],
    "Left View": [-7, 2.5, 0],
    "Right View": [7, 2.5, 0],
    "Top View": [0, 8, 0.01],
};

function ModelLoader() {
    return (
        <Html center>
            <div className="model-loading">
                Loading 3D Canopy...
            </div>
        </Html>
    );
}

export default function Preview3D({
    zoom,
    rotation,
    camera,
    resetKey,
}: Props) {
    const cameraPosition =
        cameraPositions[camera] ??
        cameraPositions["Front View"];

    return (
        <div className="preview-3d-stage">
            <Canvas
                key={`${camera}-${resetKey}`}
                shadows
                dpr={[1, 2]}
                camera={{
                    position: cameraPosition,
                    fov: 40,
                    near: 0.1,
                    far: 1000,
                }}
                gl={{
                    antialias: true,
                    alpha: true,
                    preserveDrawingBuffer: true,
                }}
            >
                {/* LIGHTING */}
                <ambientLight intensity={1.2} />

                <hemisphereLight
                    intensity={1.5}
                    groundColor="#b5b5b5"
                />

                <directionalLight
                    position={[5, 10, 7]}
                    intensity={2}
                    castShadow
                />

                <directionalLight
                    position={[-5, 5, -5]}
                    intensity={0.8}
                />

                {/* CANOPY MODEL */}
                <Suspense fallback={<ModelLoader />}>
                    <Bounds fit clip margin={1.3}>
                        <group
                            rotation={[
                                0,
                                (rotation * Math.PI) / 180,
                                0,
                            ]}
                            scale={zoom / 100}
                        >
                            <CanopyModel />
                        </group>
                    </Bounds>
                </Suspense>

                {/* ORBIT CONTROLS */}
                <OrbitControls
                    makeDefault
                    enableDamping
                    dampingFactor={0.08}
                    enablePan
                    minDistance={2}
                    maxDistance={30}
                    maxPolarAngle={Math.PI / 2}
                />
            </Canvas>
        </div>
    );
}
