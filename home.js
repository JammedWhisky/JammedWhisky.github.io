// src/home.js

import './home.css';

import * as THREE from 'three';
import * as CANNON from 'cannon-es';


// ============================================================
// CANVAS
// ============================================================

const canvas = document.createElement('canvas');
canvas.id = 'home-bg';
canvas.setAttribute('aria-hidden', 'true');
document.body.appendChild(canvas);


// ============================================================
// THREE.JS SETUP
// ============================================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf4f3ee);

const camera = new THREE.PerspectiveCamera(
  40,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);

camera.position.set(0, 0, 14);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);


// ============================================================
// LIGHTING
// ============================================================

const ambientLight = new THREE.AmbientLight(0xffffff, 2);

const directionalLight = new THREE.DirectionalLight(0xffffff, 3);
directionalLight.position.set(-5, 8, 10);

scene.add(ambientLight, directionalLight);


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
    color: 0xdf7f62,
    roughness: 0.6,
  })
);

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
    color: 0x7896c7,
    roughness: 0.5,
  })
);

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
// OBJECT 3 — CYLINDER
// ============================================================

const cylinderMesh = new THREE.Mesh(
  new THREE.CylinderGeometry(1, 1, 2.5, 32),
  new THREE.MeshStandardMaterial({
    color: 0xd5b65d,
    roughness: 0.5,
  })
);

scene.add(cylinderMesh);

const cylinderBody = new CANNON.Body({
  mass: 1,

  shape: new CANNON.Cylinder(
    1,
    1,
    2.5,
    16
  ),

  position: new CANNON.Vec3(4, 1, 0),
});

world.addBody(cylinderBody);

objects.push({
  mesh: cylinderMesh,
  body: cylinderBody,

  title: 'MapTap Clone',
  href: './MaptapClone/',
});


// ============================================================
// OBJECT 4 MISC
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
    color: 0xd5b65d,
    roughness: 0.5,
  });

const heartMesh =
  new THREE.Mesh(heartGeometry, heartMaterial);

heartMesh.scale.setScalar(0.03);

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

rebuildWalls();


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
  if (!event.isPrimary || event.button !== 0 || activePointerId !== null) return;

  selected = objectAt(event.clientX, event.clientY);
  if (!selected) return;

  activePointerId = event.pointerId;
  pointerStart.set(event.clientX, event.clientY);
  clearHover();
  canvas.setPointerCapture(event.pointerId);
});

canvas.addEventListener('pointermove', event => {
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
    && objectAt(event.clientX, event.clientY) === selected ? selected.href : null;

  endSelection(event);
  if (destination) window.location.assign(destination);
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

  rebuildWalls();
});


// ============================================================
// ANIMATION LOOP
// ============================================================

const clock = new THREE.Clock();

function animate() {

  requestAnimationFrame(animate);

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

  if (hoverPoint) {
    showHover(objectAt(hoverPoint.clientX, hoverPoint.clientY), hoverPoint);
  }
}

animate();