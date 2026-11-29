import * as THREE from 'three';

const motion = matchMedia('(prefers-reduced-motion: reduce)');
const displays = new Map();

function dishModel() {
  const dish = new THREE.Group();
  const rim = 1.62;
  const curve = Array.from({ length: 22 }, (_, i) => {
    const r = rim * i / 21;
    return new THREE.Vector2(r, 0.29 * r * r - 0.4);
  });
  const surface = new THREE.LatheGeometry(curve, 56);
  dish.add(new THREE.Mesh(surface, new THREE.MeshStandardMaterial({
    color: 0x607681, metalness: 0.48, roughness: 0.49, side: THREE.DoubleSide,
  })));
  dish.add(new THREE.LineSegments(new THREE.WireframeGeometry(surface), new THREE.LineBasicMaterial({
    color: 0xbacbd3, transparent: true, opacity: 0.16,
  })));

  const metal = new THREE.MeshStandardMaterial({ color: 0xa1aeb2, metalness: 0.45, roughness: 0.45 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xc19b70, metalness: 0.3, roughness: 0.5 });
  function strut(from, to, radius, material) {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const delta = b.clone().sub(a);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, delta.length(), 10), material);
    tube.position.copy(a).addScaledVector(delta, 0.5);
    tube.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
    dish.add(tube);
  }

  const ring = new THREE.Mesh(new THREE.TorusGeometry(rim, 0.036, 8, 72), metal);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = curve.at(-1).y;
  dish.add(ring);
  for (let i = 0; i < 3; i++) {
    const phi = i * 2 * Math.PI / 3;
    strut([rim * Math.cos(phi), ring.position.y, rim * Math.sin(phi)], [0, 0.96, 0], 0.025, gold);
    strut([0, -0.44, 0], [0.6 * Math.cos(phi), -1.21, 0.6 * Math.sin(phi)], 0.057, metal);
  }
  strut([0, 0.8, 0], [0, 1.15, 0], 0.1, gold);
  strut([0, -0.4, 0], [0, -1.22, 0], 0.16, metal);
  return dish;
}

function galaxiesModel() {
  const vertices = [];
  const colors = [];
  const random = THREE.MathUtils.seededRandom;
  random(949);
  for (const sign of [-1, 1]) {
    const color = new THREE.Color(sign < 0 ? 0xa6c6e8 : 0xe6a789);
    for (let i = 0; i < 2100; i++) {
      const n = random();
      const radius = 0.75 * Math.pow(random(), 1.6);
      const angle = (i % 2) * Math.PI + radius * 7 + (random() - 0.5) * 1.4;
      const spread = (random() - 0.5) * 0.16;
      const tail = i >= 1400;
      const u = n * 2.7;
      vertices.push(
        sign * (0.56 + (tail ? u * 0.77 + spread : radius * Math.cos(angle))),
        sign * (0.18 + (tail ? 0.12 * u * u + spread : 0.68 * radius * Math.sin(angle))),
        tail ? u * 0.18 + spread : spread
      );
      const brightness = (tail ? 0.53 : 0.74) + random() * 0.52;
      colors.push(color.r * brightness, color.g * brightness, color.b * brightness);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  return new THREE.Points(geometry, new THREE.PointsMaterial({
    size: 0.023, vertexColors: true, transparent: true, opacity: 0.82,
    blending: THREE.AdditiveBlending, depthWrite: false,
  }));
}

function setup(host) {
  const dish = host.dataset.object === 'dish';
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  } catch {
    return null;
  }
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(37, 1, 0.1, 40);
  camera.position.z = dish ? 5.8 : 7.1;
  const model = dish ? dishModel() : galaxiesModel();
  const key = new THREE.DirectionalLight(0xffdfb4, 2.6);
  key.position.set(-2, 5, 4);
  const rim = new THREE.DirectionalLight(0x90bae8, 2.2);
  rim.position.set(5, 1, -3);
  scene.add(model, key, rim, new THREE.HemisphereLight(0xb2cde7, 0x2b2d35, 1.7));
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  host.append(renderer.domElement);

  function draw(elapsed = 0) {
    model.position.y = Math.sin(elapsed * 1.4) * 0.1;
    model.rotation.set(dish ? 0.72 : -0.23, dish ? 0.44 + elapsed * 0.065 : elapsed * 0.13, dish ? -0.27 : -0.13);
    renderer.render(scene, camera);
  }

  function resize() {
    const { width, height } = host.getBoundingClientRect();
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    draw();
  }

  resize();
  host.classList.add('has-model');
  new ResizeObserver(resize).observe(host);
  let frame;
  return {
    start() {
      cancelAnimationFrame(frame);
      const start = performance.now();
      function animate(now) {
        const elapsed = Math.min((now - start) / 1000, 4.4);
        draw(motion.matches ? 0 : elapsed);
        if (!motion.matches && elapsed < 4.4) frame = requestAnimationFrame(animate);
      }
      frame = requestAnimationFrame(animate);
    },
    stop() { cancelAnimationFrame(frame); },
    draw,
  };
}

const observer = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (!displays.has(target) && isIntersecting) displays.set(target, setup(target));
    if (isIntersecting) displays.get(target)?.start();
    else displays.get(target)?.stop();
  }
}, { threshold: 0.18 });

document.querySelectorAll('[data-object]').forEach(host => observer.observe(host));
motion.addEventListener('change', () => {
  if (!motion.matches) return;
  for (const display of displays.values()) {
    display?.stop();
    display?.draw();
  }
});
