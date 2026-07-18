import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const CEILING_H = 2.4;
const GAP = 0.45;

function buildClosetGroup(width, depth, label) {
  const group = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xf3ede1, roughness: 0.95 });
  const floorMat = new THREE.MeshStandardMaterial({ color: 0xcda876, roughness: 0.8 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xdcc39c, roughness: 0.7 });
  const drawerMat = new THREE.MeshStandardMaterial({ color: 0x8a6b45, roughness: 0.6 });
  const rodMat = new THREE.MeshStandardMaterial({ color: 0xb7b7b7, metalness: 0.6, roughness: 0.3 });
  const mirrorMat = new THREE.MeshStandardMaterial({ color: 0xaecbe0, metalness: 0.2, roughness: 0.1, transparent: true, opacity: 0.65 });
  const garmentColors = [0xd85a30, 0x378add, 0x639922, 0x993556, 0xba7517, 0x534ab7];

  const floor = new THREE.Mesh(new THREE.BoxGeometry(width, 0.03, depth), floorMat);
  floor.position.set(width / 2, -0.015, depth / 2);
  group.add(floor);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(width, CEILING_H, 0.05), wallMat);
  backWall.position.set(width / 2, CEILING_H / 2, depth + 0.025);
  group.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.05, CEILING_H, depth), wallMat);
  leftWall.position.set(-0.025, CEILING_H / 2, depth / 2);
  group.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.05, CEILING_H, depth), wallMat);
  rightWall.position.set(width + 0.025, CEILING_H / 2, depth / 2);
  group.add(rightWall);

  const hangZoneW = Math.min(1.1, width * 0.52);
  const shelfZoneW = width - hangZoneW - 0.06;

  function addRod(cx, cz, length, y, axis) {
    const geo = new THREE.CylinderGeometry(0.014, 0.014, length, 10);
    const rod = new THREE.Mesh(geo, rodMat);
    if (axis === "x") rod.rotation.z = Math.PI / 2;
    else rod.rotation.x = Math.PI / 2;
    rod.position.set(cx, y, cz);
    group.add(rod);
    return rod;
  }

  function addGarments(startX, endX, z, y, axis) {
    const n = Math.max(3, Math.round((axis === "x" ? endX - startX : endX) / 0.16));
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0.5 : i / (n - 1);
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.42, 0.02),
        new THREE.MeshStandardMaterial({ color: garmentColors[i % garmentColors.length], roughness: 0.9 })
      );
      if (axis === "x") {
        box.position.set(startX + t * (endX - startX), y, z);
      } else {
        box.rotation.y = Math.PI / 2;
        box.position.set(z, y, startX + t * (endX - startX));
      }
      group.add(box);
    }
  }

  const backZ = depth - 0.3;
  addRod(hangZoneW / 2, backZ, hangZoneW - 0.1, 1.9, "x");
  addRod(hangZoneW / 2, backZ, hangZoneW - 0.1, 1.0, "x");
  addGarments(0.08, hangZoneW - 0.08, backZ, 1.62, "x");
  addGarments(0.08, hangZoneW - 0.08, backZ, 0.72, "x");

  const shelfX0 = hangZoneW + 0.06;
  const shelfLevels = [0.15, 0.75, 1.25, 1.75, 2.15];
  shelfLevels.forEach((y, i) => {
    const mat = i < 2 ? drawerMat : woodMat;
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(shelfZoneW, 0.03, 0.42), mat);
    shelf.position.set(shelfX0 + shelfZoneW / 2, y, depth - 0.24);
    group.add(shelf);
    if (i < 2) {
      const drawerFront = new THREE.Mesh(new THREE.BoxGeometry(shelfZoneW - 0.04, 0.32, 0.03), drawerMat);
      drawerFront.position.set(shelfX0 + shelfZoneW / 2, y + 0.17, depth - 0.03);
      group.add(drawerFront);
    }
  });

  const doorClear = 0.9;
  addRod(0.32, doorClear + (depth - doorClear) / 2, depth - doorClear - 0.1, 1.78, "z");
  addGarments(doorClear + 0.06, depth - 0.06, 0.32, 1.5, "z");
  const leftShelf = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, depth - doorClear - 0.1), woodMat);
  leftShelf.position.set(0.2, 2.1, doorClear + (depth - doorClear) / 2);
  group.add(leftShelf);

  const shoeLevels = [0.22, 0.5, 0.78];
  shoeLevels.forEach((y) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.02, 0.68), woodMat);
    shelf.position.set(width - 0.16, y, 0.35);
    group.add(shelf);
    for (let i = 0; i < 3; i++) {
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.2), new THREE.MeshStandardMaterial({ color: 0x2c2c2a }));
      shoe.position.set(width - 0.16, y + 0.045, 0.15 + i * 0.24);
      group.add(shoe);
    }
  });

  const cubbyLevels = [0.3, 0.9, 1.5, 2.05];
  cubbyLevels.forEach((y) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.025, 0.55), woodMat);
    shelf.position.set(width - 0.16, y, depth - 0.55);
    group.add(shelf);
  });

  const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.5, 0.5), mirrorMat);
  mirror.position.set(width - 0.02, 1.3, 0.35 + shoeLevels[shoeLevels.length - 1] * 0 + 0.9);
  group.add(mirror);

  group.userData.label = label;
  group.userData.width = width;
  group.userData.depth = depth;
  return group;
}

export default function ClosetDesigner() {
  const mountRef = useRef(null);
  const stateRef = useRef({});
  const [autoRotate, setAutoRotate] = useState(true);
  const [focus, setFocus] = useState("both");

  useEffect(() => {
    const mount = mountRef.current;
    const width = mount.clientWidth;
    const height = 460;

    const scene = new THREE.Scene();
    scene.background = null;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 0.75);
    scene.add(ambient);
    const dir = new THREE.DirectionalLight(0xffffff, 0.9);
    dir.position.set(3, 6, -3);
    scene.add(dir);
    const fill = new THREE.DirectionalLight(0xffffff, 0.35);
    fill.position.set(-3, 3, 4);
    scene.add(fill);

    const world = new THREE.Group();
    scene.add(world);

    const depth = 1.452;
    const closetA = buildClosetGroup(2.08, depth, "Left walk-in closet — 2.08m x 1.452m");
    const closetB = buildClosetGroup(2.2, depth, "Right walk-in closet — 2.2m x 1.452m");
    closetB.position.x = 2.08 + GAP;
    world.add(closetA, closetB);

    const totalWidth = 2.08 + GAP + 2.2;
    const centerAll = new THREE.Vector3(totalWidth / 2, 1.1, depth / 2);
    const centerA = new THREE.Vector3(2.08 / 2, 1.1, depth / 2);
    const centerB = new THREE.Vector3(2.08 + GAP + 2.2 / 2, 1.1, depth / 2);

    camera.position.set(centerAll.x, 3.1, -3.6);
    camera.lookAt(centerAll);

    let dragging = false;
    let lastX = 0;
    const onDown = (e) => { dragging = true; lastX = e.clientX ?? e.touches?.[0]?.clientX ?? 0; };
    const onUp = () => { dragging = false; };
    const onMove = (e) => {
      if (!dragging) return;
      const x = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
      world.rotation.y += (x - lastX) * 0.008;
      lastX = x;
    };
    renderer.domElement.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointermove", onMove);

    let raf;
    const animate = () => {
      raf = requestAnimationFrame(animate);
      if (stateRef.current.autoRotate) world.rotation.y += 0.0025;
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      const w = mount.clientWidth;
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
      renderer.setSize(w, height);
    };
    window.addEventListener("resize", onResize);

    stateRef.current = { ...stateRef.current, camera, centerAll, centerA, centerB, autoRotate };

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointermove", onMove);
      renderer.domElement.removeEventListener("pointerdown", onDown);
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  useEffect(() => {
    stateRef.current.autoRotate = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    const { camera, centerAll, centerA, centerB } = stateRef.current;
    if (!camera) return;
    const target = focus === "a" ? centerA : focus === "b" ? centerB : centerAll;
    const camX = focus === "both" ? centerAll.x : target.x;
    camera.position.set(camX, 3.1, target.z - 3.0);
    camera.lookAt(target);
  }, [focus]);

  return (
    <div style={{ fontFamily: "sans-serif" }}>
      <div ref={mountRef} style={{ width: "100%", height: 460, borderRadius: 12, overflow: "hidden", background: "#eef0ee", cursor: "grab" }} />
      <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap", alignItems: "center" }}>
        <button onClick={() => setFocus("both")} style={btnStyle(focus === "both")}>Both closets</button>
        <button onClick={() => setFocus("a")} style={btnStyle(focus === "a")}>Left — 2.08m x 1.452m</button>
        <button onClick={() => setFocus("b")} style={btnStyle(focus === "b")}>Right — 2.2m x 1.452m</button>
        <label style={{ marginLeft: "auto", fontSize: 13, color: "#555", display: "flex", alignItems: "center", gap: 6 }}>
          <input type="checkbox" checked={autoRotate} onChange={(e) => setAutoRotate(e.target.checked)} />
          Auto-rotate
        </label>
      </div>
      <p style={{ fontSize: 13, color: "#777", marginTop: 8 }}>Drag inside the view to rotate manually. Ceiling height assumed at 2.4m (not given on the floor plan).</p>
    </div>
  );
}

function btnStyle(active) {
  return {
    padding: "6px 12px",
    borderRadius: 8,
    border: active ? "2px solid #378add" : "1px solid #ccc",
    background: active ? "#e6f1fb" : "#fff",
    fontSize: 13,
    cursor: "pointer",
  };
}
