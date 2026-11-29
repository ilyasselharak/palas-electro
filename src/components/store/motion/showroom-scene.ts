import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Fog,
  GridHelper,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  PointsMaterial,
  Scene,
  WebGLRenderer,
  type LineBasicMaterial,
} from "three";

/**
 * Ambient "showroom" behind the hero (Palas 2030): a receding floor grid, slowly drifting light
 * particles and one cyan scan line. Purely atmospheric: no product is modelled (no fake 3D).
 * Loaded on demand by <ShowroomCanvas>; returns a cleanup that frees every GPU resource.
 */
export function mountShowroom(canvas: HTMLCanvasElement, { rtl }: { rtl: boolean }) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  scene.fog = new Fog(0x050b18, 7, 28);
  const camera = new PerspectiveCamera(48, 1, 0.1, 60);
  camera.position.set(0, 2.4, 8);
  camera.lookAt(0, 0.4, 0);

  // Floor grid: two layered grids (fine + accent) that glide toward the camera.
  const grid = new GridHelper(80, 80, 0x22d3ee, 0x3b5578);
  const gridMat = grid.material as LineBasicMaterial;
  gridMat.transparent = true;
  gridMat.opacity = 0.22;
  scene.add(grid);

  // Cyan scan line sweeping across the floor.
  const scan = new Mesh(new PlaneGeometry(80, 0.06), new MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.55, blending: AdditiveBlending, depthWrite: false }));
  scan.rotation.x = -Math.PI / 2;
  scan.position.y = 0.01;
  scene.add(scan);

  // Drifting particles (dust in a light beam).
  const COUNT = 520;
  const positions = new Float32Array(COUNT * 3);
  const colors = new Float32Array(COUNT * 3);
  const cyan = new Color(0x67e8f9);
  const white = new Color(0xdbe6f5);
  for (let i = 0; i < COUNT; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 22;
    positions[i * 3 + 1] = Math.random() * 6;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 16 - 2;
    const c = Math.random() < 0.35 ? cyan : white;
    colors.set([c.r, c.g, c.b], i * 3);
  }
  const dustGeo = new BufferGeometry();
  dustGeo.setAttribute("position", new BufferAttribute(positions, 3));
  dustGeo.setAttribute("color", new BufferAttribute(colors, 3));
  const dust = new Points(dustGeo, new PointsMaterial({ size: 0.035, vertexColors: true, transparent: true, opacity: 0.75, blending: AdditiveBlending, depthWrite: false }));
  scene.add(dust);

  // Pointer parallax, at most ~3°.
  const target = { x: 0, y: 0 };
  const onPointer = (e: PointerEvent) => {
    target.x = (e.clientX / window.innerWidth - 0.5) * (rtl ? -1 : 1);
    target.y = e.clientY / window.innerHeight - 0.5;
  };
  window.addEventListener("pointermove", onPointer, { passive: true });

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  let raf = 0;
  let running = false;
  let last = performance.now();
  let t = 0;
  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    t += dt;
    grid.position.z = (t * 0.35) % 1;
    scan.position.z = 4 - ((t * 1.6) % 22);
    const pos = dustGeo.attributes.position as BufferAttribute;
    for (let i = 0; i < COUNT; i++) {
      const y = pos.getY(i) + dt * 0.12;
      pos.setY(i, y > 6 ? 0 : y);
    }
    pos.needsUpdate = true;
    camera.position.x += (target.x * 0.9 - camera.position.x) * 0.04;
    camera.position.y += (2.4 - target.y * 0.5 - camera.position.y) * 0.04;
    camera.lookAt(0, 0.4, 0);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  };
  const start = () => {
    if (running) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };
  const stop = () => {
    running = false;
    cancelAnimationFrame(raf);
  };

  // Pause off-screen and in background tabs.
  let visible = true;
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !document.hidden) start();
    else stop();
  });
  io.observe(canvas);
  const onVisibility = () => (document.hidden || !visible ? stop() : start());
  document.addEventListener("visibilitychange", onVisibility);

  return () => {
    stop();
    io.disconnect();
    ro.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("pointermove", onPointer);
    grid.geometry.dispose();
    gridMat.dispose();
    scan.geometry.dispose();
    (scan.material as MeshBasicMaterial).dispose();
    dustGeo.dispose();
    (dust.material as PointsMaterial).dispose();
    renderer.dispose();
  };
}
