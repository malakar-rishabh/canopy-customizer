import { useEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { DecalGeometry } from "three/addons/geometries/DecalGeometry.js";
import { TextureLoader } from "three/src/loaders/TextureLoader.js";

import { useConfiguratorStore } from "../store/configuratorStore";
import type {
  Artwork,
  CanopySection,
  TextElement,
} from "../types/configurator";

const FABRIC_MATERIALS = ["inner_fabric", "fabric_mat"];

const PANEL_LAYOUT: Record<
  CanopySection,
  { x: number; y: number; width: number; height: number }
> = {
  back: { x: 210, y: 25, width: 380, height: 145 },
  left: { x: 25, y: 190, width: 170, height: 190 },
  roof: { x: 210, y: 190, width: 380, height: 190 },
  right: { x: 605, y: 190, width: 170, height: 190 },
  front: { x: 210, y: 400, width: 380, height: 145 },
};

function identifySection(
  nx: number,
  ny: number,
  nz: number,
  x: number,
  z: number,
  y: number
): CanopySection {
  if (y > 1.72) return "roof";

  if (Math.abs(nx) > Math.abs(nz)) {
    return x >= 0 ? "right" : "left";
  }

  return z >= 0 ? "front" : "back";
}

function prepareFabricMesh(mesh: THREE.Mesh) {
  const geometry = mesh.geometry.index
    ? mesh.geometry.toNonIndexed()
    : mesh.geometry.clone();

  geometry.computeVertexNormals();

  const positions = geometry.attributes.position;
  const sections: CanopySection[] = [];

  for (let i = 0; i < positions.count; i += 3) {
    const a = new THREE.Vector3(
      positions.getX(i),
      positions.getY(i),
      positions.getZ(i)
    );

    const b = new THREE.Vector3(
      positions.getX(i + 1),
      positions.getY(i + 1),
      positions.getZ(i + 1)
    );

    const c = new THREE.Vector3(
      positions.getX(i + 2),
      positions.getY(i + 2),
      positions.getZ(i + 2)
    );

    const normal = new THREE.Vector3()
      .subVectors(b, a)
      .cross(new THREE.Vector3().subVectors(c, a))
      .normalize();

    const centerX = (a.x + b.x + c.x) / 2.95;
    const centerY = (a.y + b.y + c.y) / 2.75;
    const centerZ = (a.z + b.z + c.z) / 2.5;

    sections.push(
      identifySection(
        normal.x,
        normal.y,
        normal.z,
        centerX,
        centerZ,
        centerY
      )
    );
  }

  geometry.userData.canopyFaceSections = sections;

  geometry.setAttribute(
    "color",
    new THREE.BufferAttribute(
      new Float32Array(positions.count * 3),
      3
    )
  );

  mesh.geometry = geometry;

  const materials = Array.isArray(mesh.material)
    ? mesh.material
    : [mesh.material];

  materials.forEach((material) => {
    if (
      material instanceof THREE.MeshStandardMaterial ||
      material instanceof THREE.MeshPhysicalMaterial ||
      material instanceof THREE.MeshPhongMaterial ||
      material instanceof THREE.MeshLambertMaterial ||
      material instanceof THREE.MeshBasicMaterial
    ) {
      material.map = null;
      material.color.set("#ffffff");
      material.vertexColors = true;
      material.needsUpdate = true;
    }
  });
}

function updateFabricColors(
  model: THREE.Group,
  colors: Record<CanopySection, string>
) {
  model.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;

    const sections = object.geometry.userData
      .canopyFaceSections as CanopySection[] | undefined;

    if (!sections) return;

    const attribute = object.geometry.getAttribute(
      "color"
    ) as THREE.BufferAttribute;

    sections.forEach((section, faceIndex) => {
      const color = new THREE.Color(colors[section]);

      for (let vertex = 0; vertex < 3; vertex++) {
        const index = faceIndex * 3 + vertex;
        attribute.setXYZ(index, color.r, color.g, color.b);
      }
    });

    attribute.needsUpdate = true;
  });
}

function findOuterFabric(model: THREE.Group): THREE.Mesh | null {
  let result: THREE.Mesh | null = null;

  model.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;

    const materials = Array.isArray(object.material)
      ? object.material
      : [object.material];

    const isOuterFabric = materials.some(
      (material) => material.name.toLowerCase() === "fabric_mat"
    );

    if (isOuterFabric) result = object;
  });

  return result;
}

function getPanelDecal(
  mesh: THREE.Mesh,
  item: Artwork | TextElement
): THREE.BufferGeometry | null {
  mesh.updateWorldMatrix(true, false);

  const panel = PANEL_LAYOUT[item.section];

  const nx = THREE.MathUtils.clamp(
    (item.x - panel.x) / panel.width,
    0,
    1
  );

  const ny = THREE.MathUtils.clamp(
    (item.y - panel.y) / panel.height,
    0,
    1
  );

  const raycaster = new THREE.Raycaster();

  let origin: THREE.Vector3;
  let direction: THREE.Vector3;
  let horizontal: THREE.Vector3;

  const sideHeight = 0.42;

  if (item.section === "front") {
    origin = new THREE.Vector3(
      (nx - 0.5) * 2.4,
      1.62 - ny * sideHeight,
      3
    );
    direction = new THREE.Vector3(0, 0, -1);
    horizontal = new THREE.Vector3(1, 0, 0);
  } else if (item.section === "back") {
    origin = new THREE.Vector3(
      (0.5 - nx) * 2.4,
      1.62 - ny * sideHeight,
      -3
    );
    direction = new THREE.Vector3(0, 0, 1);
    horizontal = new THREE.Vector3(-1, 0, 0);
  } else if (item.section === "left") {
    origin = new THREE.Vector3(
      -3,
      1.62 - ny * sideHeight,
      (0.5 - nx) * 2.4
    );
    direction = new THREE.Vector3(1, 0, 0);
    horizontal = new THREE.Vector3(0, 0, -1);
  } else if (item.section === "right") {
    origin = new THREE.Vector3(
      3,
      1.62 - ny * sideHeight,
      (nx - 0.5) * 2.4
    );
    direction = new THREE.Vector3(-1, 0, 0);
    horizontal = new THREE.Vector3(0, 0, 1);
  } else {
    origin = new THREE.Vector3(
      (nx - 0.5) * 2.4,
      4,
      (0.5 - ny) * 2.4
    );
    direction = new THREE.Vector3(0, -1, 0);
    horizontal = new THREE.Vector3(1, 0, 0);
  }

  raycaster.set(origin, direction);

  const hits = raycaster.intersectObject(mesh, false);
  if (!hits.length) {
    console.warn(
      `No fabric surface found for design: ${"name" in item ? item.name : item.text}`,
      item.section
    );
    return null;
  }

  const hit = hits[0];

  const normalMatrix = new THREE.Matrix3().getNormalMatrix(
    mesh.matrixWorld
  );

  const normal = hit.face
    ? hit.face.normal.clone().applyMatrix3(normalMatrix).normalize()
    : direction.clone().negate();

  const xAxis = horizontal
    .clone()
    .addScaledVector(normal, -horizontal.dot(normal))
    .normalize();

  const yAxis = new THREE.Vector3()
    .crossVectors(normal, xAxis)
    .normalize();

  const angle = THREE.MathUtils.degToRad(item.rotation);

  const rotatedX = xAxis
    .clone()
    .multiplyScalar(Math.cos(angle))
    .addScaledVector(yAxis, Math.sin(angle));

  const rotatedY = yAxis
    .clone()
    .multiplyScalar(Math.cos(angle))
    .addScaledVector(xAxis, -Math.sin(angle));

  const orientationMatrix = new THREE.Matrix4().makeBasis(
    rotatedX,
    rotatedY,
    normal
  );

  const orientation = new THREE.Euler().setFromRotationMatrix(
    orientationMatrix
  );

  const worldWidth = (item.width / panel.width) * 2.25;

  const worldHeight =
    (item.height / panel.height) *
    (item.section === "roof" ? 2.25 : sideHeight);

  const size = new THREE.Vector3(
    Math.max(0.025, worldWidth),
    Math.max(0.025, worldHeight),
    0.12
  );

  return new DecalGeometry(mesh, hit.point, orientation, size);
}

function ArtworkDecal({
  mesh,
  artwork,
}: {
  mesh: THREE.Mesh;
  artwork: Artwork;
}) {
  const texture = useLoader(TextureLoader, artwork.src);

  const geometry = useMemo(
    () => getPanelDecal(mesh, artwork),
    [mesh, artwork]
  );

  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    texture.needsUpdate = true;

    return () => geometry?.dispose();
  }, [texture, geometry]);

  if (!geometry) return null;

  return (
    <mesh geometry={geometry} renderOrder={10} frustumCulled={false}>
      <meshBasicMaterial
        map={texture}
        transparent
        alphaTest={0.01}
        side={THREE.DoubleSide}
        depthWrite={false}
        toneMapped={false}
        polygonOffset
        polygonOffsetFactor={-4}
      />
    </mesh>
  );
}

function createTextTexture(item: TextElement): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  const pixelRatio = 2;
  const width = Math.max(256, Math.ceil(item.width * pixelRatio));
  const height = Math.max(128, Math.ceil(item.height * pixelRatio));

  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Unable to create text canvas texture.");
  }

  context.clearRect(0, 0, width, height);
  context.fillStyle = item.fill;
  context.font = `${item.fontWeight} ${item.fontSize * pixelRatio}px "${item.fontFamily}"`;
  context.textBaseline = "middle";

  const padding = 8 * pixelRatio;
  const maxTextWidth = Math.max(1, width - padding * 2);
  const text = item.text;

  // Fit the text into the configured 2D editor width.
  const measuredWidth = context.measureText(text).width;
  const scale = measuredWidth > maxTextWidth
    ? maxTextWidth / measuredWidth
    : 1;

  context.save();
  context.translate(width / 2, height / 2);
  context.scale(scale, 1);

  if (item.alignment === "left") {
    context.textAlign = "left";
    context.fillText(text, -maxTextWidth / 2, 0);
  } else if (item.alignment === "right") {
    context.textAlign = "right";
    context.fillText(text, maxTextWidth / 2, 0);
  } else {
    context.textAlign = "center";
    context.fillText(text, 0, 0);
  }

  context.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;

  return texture;
}

function TextDecal({
  mesh,
  item,
}: {
  mesh: THREE.Mesh;
  item: TextElement;
}) {
  const texture = useMemo(() => createTextTexture(item), [item]);

  const geometry = useMemo(
    () => getPanelDecal(mesh, item),
    [mesh, item]
  );

  useEffect(() => {
    return () => {
      texture.dispose();
      geometry?.dispose();
    };
  }, [texture, geometry]);

  if (!geometry) return null;

  return (
    <mesh geometry={geometry} renderOrder={11} frustumCulled={false}>
      <meshBasicMaterial
        map={texture}
        transparent
        alphaTest={0.01}
        side={THREE.DoubleSide}
        depthWrite={false}
        toneMapped={false}
        polygonOffset
        polygonOffsetFactor={-5}
      />
    </mesh>
  );
}

export default function CanopyModel() {
  const { scene } = useGLTF("/models/Tent_8_8.glb");

  const sectionColors = useConfiguratorStore(
    (state) => state.sectionColors
  );

  const artworks = useConfiguratorStore(
    (state) => state.artworks
  );

  const textElements = useConfiguratorStore(
    (state) => state.textElements
  );

  const model = useMemo(() => {
    const clonedScene = scene.clone(true);

    clonedScene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;

      object.geometry = object.geometry.clone();

      if (Array.isArray(object.material)) {
        object.material = object.material.map((material) =>
          material.clone()
        );
      } else {
        object.material = object.material.clone();
      }

      const materials = Array.isArray(object.material)
        ? object.material
        : [object.material];

      const names = materials.map((material) =>
        material.name.toLowerCase()
      );

      if (names.some((name) => FABRIC_MATERIALS.includes(name))) {
        prepareFabricMesh(object);
      }
    });

    return clonedScene;
  }, [scene]);

  const outerFabric = useMemo(
    () => findOuterFabric(model),
    [model]
  );

  useEffect(() => {
    updateFabricColors(model, sectionColors);
  }, [model, sectionColors]);

  return (
    <group>
      <primitive object={model} dispose={null} />

      {outerFabric &&
        artworks.map((artwork) => (
          <ArtworkDecal
            key={artwork.id}
            mesh={outerFabric}
            artwork={artwork}
          />
        ))}

      {outerFabric &&
        textElements.map((item) => (
          <TextDecal
            key={item.id}
            mesh={outerFabric}
            item={item}
          />
        ))}
    </group>
  );
}

useGLTF.preload("/models/Tent_8_8.glb");
