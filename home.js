// src/home.js

import * as THREE from 'three';
import * as CANNON from 'cannon-es';


// ============================================================
// CANVAS
// ============================================================

const canvas = document.querySelector('#home-bg');
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');


// ============================================================
// THREE.JS SETUP
// ============================================================

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  40,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);

const renderer = new THREE.WebGLRenderer({
  canvas,
  alpha: true,
  antialias: true,
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
canvas.hidden = false;


// ============================================================
// LIGHTING
// ============================================================

const ambientLight = new THREE.AmbientLight(0xa7bae0, 0.85);

const directionalLight = new THREE.DirectionalLight(0xffe1b9, 2.45);
directionalLight.position.set(-5, 8, 10);

const rimLight = new THREE.DirectionalLight(0x7aa9eb, 2.2);
rimLight.position.set(6, 2, -7);
scene.add(ambientLight, directionalLight, rimLight);


// ============================================================
// PHYSICS WORLD
// ============================================================

const world = new CANNON.World();

world.gravity.set(0, 0, 0);


// ============================================================
// OBJECT STORAGE
// ============================================================

const objects = [];


// ============================================================
// OBJECT 1 — BOX
// ============================================================

const boxMesh = new THREE.Mesh(
  new THREE.BoxGeometry(2, 2, 2),
  new THREE.MeshStandardMaterial({
    color: 0xae825f,
    metalness: 0.35,
    roughness: 0.6,
  })
);

const boxEdges = new THREE.LineSegments(
  new THREE.EdgesGeometry(boxMesh.geometry),
  new THREE.LineBasicMaterial({ color: 0xe0be96, transparent: true, opacity: 0.58 })
);
boxMesh.add(boxEdges);
scene.add(boxMesh);

const boxBody = new CANNON.Body({
  mass: 1,

  shape: new CANNON.Box(
    new CANNON.Vec3(1, 1, 1)
  ),

  position: new CANNON.Vec3(-4, 1, 0),
});

world.addBody(boxBody);

objects.push({
  mesh: boxMesh,
  body: boxBody,

  title: 'Projects',
  href: './projects/',
});


// ============================================================
// OBJECT 2 — SPHERE
// ============================================================

const sphereMesh = new THREE.Mesh(
  new THREE.SphereGeometry(1.25, 32, 32),
  new THREE.MeshStandardMaterial({
    color: 0x3b5876,
    metalness: 0.18,
    roughness: 0.5,
  })
);

const sphereGrid = new THREE.LineSegments(
  new THREE.WireframeGeometry(new THREE.SphereGeometry(1.257, 22, 14)),
  new THREE.LineBasicMaterial({ color: 0x8fafd0, transparent: true, opacity: 0.27 })
);
sphereMesh.add(sphereGrid);
scene.add(sphereMesh);

const sphereBody = new CANNON.Body({
  mass: 1,

  shape: new CANNON.Sphere(1.25),

  position: new CANNON.Vec3(0, -1, 0),
});

world.addBody(sphereBody);

objects.push({
  mesh: sphereMesh,
  body: sphereBody,

  title: 'About me',
  href: './about/',
});


// ============================================================
// OBJECT 3 — MISCELLANY
// ============================================================

const heartShape = new THREE.Shape();

heartShape.moveTo(25, 25);
heartShape.bezierCurveTo(25, 25, 20, 0, 0, 0);
heartShape.bezierCurveTo(-30, 0, -30, 35, -30, 35);
heartShape.bezierCurveTo(-30, 55, -10, 77, 25, 95);
heartShape.bezierCurveTo(60, 77, 80, 55, 80, 35);
heartShape.bezierCurveTo(80, 35, 80, 0, 50, 0);
heartShape.bezierCurveTo(35, 0, 25, 25, 25, 25);

const extrudeSettings = {
  depth: 8,
  bevelEnabled: true,
  bevelSegments: 2,
  steps: 2,
  bevelSize: 1,
  bevelThickness: 1
};

const heartGeometry =
  new THREE.ExtrudeGeometry(heartShape, extrudeSettings);

heartGeometry.center();

const heartMaterial =
  new THREE.MeshStandardMaterial({
    color: 0x9f6960,
    roughness: 0.5,
  });

const heartMesh =
  new THREE.Mesh(heartGeometry, heartMaterial);

heartMesh.scale.setScalar(0.024);

scene.add(heartMesh);

const heartBody = new CANNON.Body({
  mass: 1,

  shape: new CANNON.Sphere(1.5),

  position: new CANNON.Vec3(0, 2, 0),
});

world.addBody(heartBody);

objects.push({
  mesh: heartMesh,
  body: heartBody,

  title: 'Miscellany',
  href: './misc/',
});

// ============================================================
// MERIDIAN SITE DISCOVERY — BEGIN (PROPOSED)
// Ordinary movable object with an optional fictional inspection destination.
const surveyPlateMesh = new THREE.Mesh(
  new THREE.BoxGeometry(0.92, 0.08, 0.7),
  new THREE.MeshStandardMaterial({ color: 0x7c958c, metalness: 0.3, roughness: 0.7 })
);
scene.add(surveyPlateMesh);
const surveyPlateBody = new CANNON.Body({
  mass: 0.45,
  shape: new CANNON.Box(new CANNON.Vec3(0.46, 0.04, 0.35)),
  position: new CANNON.Vec3(2.8, -2.1, 0),
});
world.addBody(surveyPlateBody);
objects.push({mesh: surveyPlateMesh, body: surveyPlateBody,
 title: 'Calibration plate',
 note: 'An unlabelled plate retained with the study objects. Surface marking: F04.',
 href: '/meridian/'});
// MERIDIAN SITE DISCOVERY — END

// OBJECT PHYSICS SETTINGS
// ============================================================

for (const object of objects) {

  object.body.linearFactor.set(1, 1, 0);

  object.body.angularFactor.set(1, 1, 1);

  object.body.linearDamping = 0.15;
  object.body.angularDamping = 0.2;
}


// ============================================================
// SCREEN WALLS
// ============================================================

let walls = [];

function rebuildWalls() {

  for (const wall of walls) {
    world.removeBody(wall);
  }

  walls = [];

  const distance = camera.position.z;

  const visibleHeight =
    2 *
    Math.tan(
      THREE.MathUtils.degToRad(camera.fov / 2)
    ) *
    distance;

  const visibleWidth =
    visibleHeight * camera.aspect;

  const thickness = 1;

  const left = new CANNON.Body({
    mass: 0,

    shape: new CANNON.Box(
      new CANNON.Vec3(
        thickness,
        visibleHeight,
        5
      )
    ),

    position: new CANNON.Vec3(
      -visibleWidth / 2 - thickness,
      0,
      0
    ),
  });

  const right = new CANNON.Body({
    mass: 0,

    shape: new CANNON.Box(
      new CANNON.Vec3(
        thickness,
        visibleHeight,
        5
      )
    ),

    position: new CANNON.Vec3(
      visibleWidth / 2 + thickness,
      0,
      0
    ),
  });

  const top = new CANNON.Body({
    mass: 0,

    shape: new CANNON.Box(
      new CANNON.Vec3(
        visibleWidth,
        thickness,
        5
      )
    ),

    position: new CANNON.Vec3(
      0,
      visibleHeight / 2 + thickness,
      0
    ),
  });

  const bottom = new CANNON.Body({
    mass: 0,

    shape: new CANNON.Box(
      new CANNON.Vec3(
        visibleWidth,
        thickness,
        5
      )
    ),

    position: new CANNON.Vec3(
      0,
      -visibleHeight / 2 - thickness,
      0
    ),
  });

  walls = [
    left,
    right,
    top,
    bottom
  ];

  walls.forEach(
    wall => world.addBody(wall)
  );
}

const compactLayout = matchMedia('(max-width: 820px), (max-aspect-ratio: 5/4)');
let previousLayout;

function frameScene() {
  const compact = compactLayout.matches;
  const verticalTangent = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const distance = compact ? Math.max(18, 3.2 / (verticalTangent * camera.aspect)) : 14;
  camera.position.set(0, 0, distance);
  camera.lookAt(0, 0, 0);
  rebuildWalls();

  if (previousLayout === compact) return;
  const firstFrame = previousLayout === undefined;
  previousLayout = compact;
  const positions = compact
    ? [[1.42, -0.95], [-1.4, -0.35], [0.55, -3.6], [-1.65, -3.1]]
    : [[3.9, 0.65], [0.7, 1.65], [1.55, -2.25], [4.6, -2.45]];
  objects.forEach(({ body }, index) => {
    body.position.set(...positions[index], 0);
    if (firstFrame && !motionPreference.matches) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.08 + Math.random() * 0.1;
      body.velocity.set(speed * Math.cos(angle), speed * Math.sin(angle), 0);
    } else {
      body.velocity.setZero();
    }
    body.angularVelocity.setZero();
  });
  boxBody.quaternion.setFromEuler(0.28, -0.42, -0.15);
  sphereBody.quaternion.setFromEuler(0.09, 0, -0.26);
  heartBody.quaternion.setFromEuler(0.17, -0.14, Math.PI + 0.2);
  surveyPlateBody.quaternion.setFromEuler(0.28, 0.3, -0.1);
}

frameScene();


// Pointer interaction

const tooltip = document.querySelector('#object-tooltip');
const tooltipTitle = document.querySelector('#object-tooltip-title');
const tooltipNote = document.querySelector('#object-tooltip-note');
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const pointerStart = new THREE.Vector2();
const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
const dragPosition = new THREE.Vector3();
const dragThreshold = 6;

const mouseBody = new CANNON.Body({ mass: 0, type: CANNON.Body.KINEMATIC });
world.addBody(mouseBody);

let mouseConstraint = null;
let selected = null;
let activePointerId = null;
let hoverPoint = null;
let hoveredObject = null;
let tooltipPoint = null;

function aimRay(clientX, clientY) {
  const bounds = canvas.getBoundingClientRect();
  pointer.set(
    ((clientX - bounds.left) / bounds.width) * 2 - 1,
    -((clientY - bounds.top) / bounds.height) * 2 + 1
  );

  raycaster.setFromCamera(pointer, camera);
  return Math.abs(pointer.x) <= 1 && Math.abs(pointer.y) <= 1;
}

const objectsByMesh = new Map(objects.map(object => [object.mesh, object]));
const meshes = [...objectsByMesh.keys()];

function objectAt(clientX, clientY) {
  if (!aimRay(clientX, clientY)) return null;

  const hits = raycaster.intersectObjects(meshes, true);
  for (let mesh = hits[0]?.object; mesh; mesh = mesh.parent) {
    const object = objectsByMesh.get(mesh);
    if (object) return object;
  }
  return null;
}

function showHover(object, point) {
  if (object === hoveredObject && point === tooltipPoint) return;
  tooltipPoint = point;

  if (object !== hoveredObject) {
    hoveredObject = object;
    tooltip.hidden = !object;
    canvas.style.cursor = object ? 'pointer' : '';
    if (object) {
      tooltipTitle.textContent = object.title;
      tooltipNote.textContent = object.note ?? '';
      tooltipNote.hidden = !object.note;
    }
  }
  if (!object) return;

  const x = Math.max(8, Math.min(point.clientX + 12, innerWidth - tooltip.offsetWidth - 8));
  const below = point.clientY + 14;
  const y = below + tooltip.offsetHeight <= innerHeight - 8
    ? below
    : Math.max(8, point.clientY - tooltip.offsetHeight - 10);

  tooltip.style.left = x + 'px';
  tooltip.style.top = y + 'px';
}

function clearHover() {
  hoverPoint = null;
  showHover(null);
}

function distanceFromStart(event) {
  return Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y);
}

canvas.addEventListener('pointerdown', event => {
  if (travel || entryFlight || !event.isPrimary || event.button !== 0 || activePointerId !== null) return;

  selected = objectAt(event.clientX, event.clientY);
  if (!selected) return;

  activePointerId = event.pointerId;
  pointerStart.set(event.clientX, event.clientY);
  clearHover();
  canvas.setPointerCapture(event.pointerId);
});

canvas.addEventListener('pointermove', event => {
  if (travel || entryFlight) return;
  if (activePointerId === null) {
    if (event.pointerType !== 'touch') hoverPoint = event;
    return;
  }
  if (event.pointerId !== activePointerId) return;
  if (!mouseConstraint && distanceFromStart(event) <= dragThreshold) return;

  aimRay(event.clientX, event.clientY);
  if (!raycaster.ray.intersectPlane(dragPlane, dragPosition)) return;

  mouseBody.position.set(dragPosition.x, dragPosition.y, 0);
  mouseBody.velocity.set(0, 0, 0);
  if (!mouseConstraint) {
    mouseConstraint = new CANNON.PointToPointConstraint(
      selected.body,
      new CANNON.Vec3(),
      mouseBody,
      new CANNON.Vec3()
    );
    world.addConstraint(mouseConstraint);
    selected.body.wakeUp();
    canvas.style.cursor = 'grabbing';
  }
});

function endSelection(event) {
  if (event.pointerId !== activePointerId) return;

  if (mouseConstraint) {
    world.removeConstraint(mouseConstraint);
    mouseConstraint = null;
  }

  activePointerId = null;
  selected = null;
  canvas.style.cursor = '';
}

canvas.addEventListener('pointerup', event => {
  if (event.pointerId !== activePointerId) return;

  const destination = !mouseConstraint && distanceFromStart(event) <= dragThreshold
    && objectAt(event.clientX, event.clientY) === selected ? selected : null;

  endSelection(event);
  if (destination) startTravel(destination);
});

canvas.addEventListener('pointercancel', endSelection);
canvas.addEventListener('lostpointercapture', endSelection);
canvas.addEventListener('pointerleave', clearHover);
window.addEventListener('blur', clearHover);
window.addEventListener('keydown', event => {
  if (event.key === 'Escape') clearHover();
});

// ============================================================
// WINDOW RESIZE
// ============================================================

window.addEventListener('resize', () => {
  clearHover();

  camera.aspect =
    window.innerWidth /
    window.innerHeight;

  camera.updateProjectionMatrix();

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );

  if (!travel) frameScene();
});


// Camera travel

const lookTarget = new THREE.Vector3();
let travel = null;
const returnPath = document.documentElement.dataset.sceneReturn;
const returnObject = returnPath && objects.find(object =>
  returnPath.startsWith(new URL(object.href, location.href).pathname)
);
let entryFlight = returnObject ? {
  origin: camera.position.clone(),
  target: new THREE.Vector3().copy(returnObject.body.position),
  started: null,
} : null;

function positionFlight(origin, target, amount) {
  lookTarget.copy(target).multiplyScalar(amount * 0.92);
  camera.position.copy(origin).lerp(target, amount * 0.37);
  camera.lookAt(lookTarget);
  document.body.style.setProperty('--sky-offset-x', `${-lookTarget.x * 8}px`);
  document.body.style.setProperty('--sky-offset-y', `${lookTarget.y * 8}px`);
}

function canFlyTo(href) {
  const path = new URL(href, location.href).pathname;
  return path === '/about/' || path === '/projects/';
}

function startTravel(object) {
  if (travel || entryFlight) return;
  if (motionPreference.matches || !canFlyTo(object.href)) {
    window.location.assign(object.href);
    return;
  }

  clearHover();
  document.body.classList.add('is-travelling');
  travel = {
    href: object.href,
    started: performance.now(),
    origin: camera.position.clone(),
    target: object.mesh.position.clone(),
  };
}

function advanceTravel(now) {
  const progress = motionPreference.matches ? 1 : Math.min(1, (now - travel.started) / 630);
  const eased = progress * progress * (3 - 2 * progress);
  positionFlight(travel.origin, travel.target, eased);
  canvas.style.opacity = String(1 - THREE.MathUtils.smoothstep(progress, 0.76, 1));

  if (progress === 1) {
    window.location.assign(travel.href);
    return true;
  }
  return false;
}

for (const link of document.querySelectorAll('.site-header nav a')) {
  if (!canFlyTo(link.href)) continue;
  const object = objects.find(candidate => new URL(candidate.href, location.href).href === link.href);
  if (!object) continue;

  link.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (motionPreference.matches) return;
    event.preventDefault();
    startTravel(object);
  });
}

window.addEventListener('pageshow', event => {
  if (!event.persisted || !travel) return;
  travel = null;
  document.body.classList.remove('is-travelling');
  document.body.style.removeProperty('--sky-offset-x');
  document.body.style.removeProperty('--sky-offset-y');
  canvas.style.removeProperty('opacity');
  frameScene();
  requestAnimationFrame(animate);
});


// ============================================================
// ANIMATION LOOP
// ============================================================

const clock = new THREE.Clock();

function animate(now) {
  if (entryFlight && entryFlight.started === null) {
    if (document.documentElement.dataset.sceneReturn && !motionPreference.matches) {
      document.body.classList.add('is-returning');
      entryFlight.started = now;
    } else {
      entryFlight = null;
    }
    delete document.documentElement.dataset.sceneReturn;
  }
  if (entryFlight) {
    const progress = motionPreference.matches ? 1 : Math.min(1, Math.max(0, (now - entryFlight.started) / 680));
    const remaining = (1 - progress) ** 3;
    positionFlight(entryFlight.origin, entryFlight.target, remaining);
    canvas.style.opacity = String(THREE.MathUtils.smoothstep(progress, 0, 0.38));
    if (progress === 1) {
      entryFlight = null;
      document.body.classList.remove('is-returning');
      canvas.style.removeProperty('opacity');
      frameScene();
    }
  }
  const arriving = travel && advanceTravel(now);
  if (!arriving) requestAnimationFrame(animate);

  const delta = clock.getDelta();

  world.step(
    1 / 60,
    delta,
    3
  );

  for (const object of objects) {

    object.mesh.position.copy(
      object.body.position
    );

    object.mesh.quaternion.copy(
      object.body.quaternion
    );
  }

  renderer.render(
    scene,
    camera
  );

  if (hoverPoint && !travel && !entryFlight) {
    showHover(objectAt(hoverPoint.clientX, hoverPoint.clientY), hoverPoint);
  }
}

requestAnimationFrame(animate);