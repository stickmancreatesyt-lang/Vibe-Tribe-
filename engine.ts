import { canvasPng } from '../canvas-png'
import { bicycle } from "./bicycle";
import { paraglider } from "./paraglider";
import * as T from "three";
import { Miniatures, point } from "./models";
import { createCampus, TILE_RISE, type Campus } from "./campus";
import { batch } from "./batch";
import { arrangeMapLabels, type MapLabel } from "./map-labels";
import { gardenSquare, atlasYaw, atlasTilt } from "./garden-map";
import {
  islandPlots,
  buildingPoint,
  buildingName,
  insideBuilding,
  ISLAND_RADIUS,
  storeys,
} from "./district-layout";
import { route, plaza, edges, height as voteHeight } from "../world";
import {
  makeBridge,
  worldWalkable,
  inHex,
  groundHeight,
  spawnPoint,
  WalkerMotion,
  JumpMotion,
  findWalkPath,
  findCityDirections,
  type PhoneRoute,
  type WalkNode,
  type Bridge,
} from "./walking";
import { streetNeighbours, type Neighbour } from "./pedestrians";
import { streetStyle } from "./high-street";
import { harbour } from "./harbour";
import { circlingSwallows } from "./swallows";
import { cloudscape } from "./coast";
import { createInterior } from "./interior";
import { bridgeModel } from "./bridges";
import { plazaObstacles } from "./plaza-layout";

export function createCity(
  canvas: HTMLCanvasElement,
  labels: HTMLElement,
  onHover: (id: string) => void,
  onSelect: (id: string) => void,
  onNearHost: (near: boolean) => void = () => {},
  onTalk: () => void = () => {},
  onBuilding: (index: number) => void = () => {},
  onView: (view: string) => void = () => {},
  onNavigation: (text: string) => void = () => {},
  onInspect: () => void = () => {},
  onFloor: (level: number) => void = () => {},
  onBoat: (state: string) => void = () => {},
  onCycling: (value: boolean) => void = () => {},
  onNeighbour: (resident: Neighbour | null) => void = () => {},
  onChat: (resident: Neighbour | null) => void = () => {},
  onFirstFrame: () => void = () => {},
  onGlideHeight: (meters: number | null) => void = () => {},
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: false,
  });
  renderer.setPixelRatio(
    Math.min(
      devicePixelRatio,
      2,
      Math.sqrt(3600000 / Math.max(1, innerWidth * innerHeight)),
    ),
  );
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.outputColorSpace = T.SRGBColorSpace;
  const scene = new T.Scene(),
    mapCamera = new T.OrthographicCamera(-60, 60, 40, -40, 0.1, 400),
    walkCamera = new T.PerspectiveCamera(50, 1, 0.07, 260);
  let camera: T.Camera = mapCamera;
  const mini = new Miniatures(),
    models = new Map<string, Campus>(),
    bridgeGroup = new T.Group(),
    ray = new T.Raycaster(),
    mouse = new T.Vector2(),
    projected = new T.Vector3(),
    plane = new T.Plane(new T.Vector3(0, 1, 0), 0);
  const daylight = new T.HemisphereLight("#fff8ed", "#c8ccdc", 1.72);
  scene.add(bridgeGroup, daylight);
  const sun = new T.DirectionalLight("#fff3d4", 2.2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.bias = -0.0003;
  sun.shadow.normalBias = 0.025;
  Object.assign(sun.shadow.camera, {
    left: -16,
    right: 16,
    top: 16,
    bottom: -16,
    near: 1,
    far: 70,
  });
  scene.add(sun, sun.target);
  const mapSquare = gardenSquare(mini, point([0.5, 0]));
  scene.add(mapSquare.root);
  const center = mini.plaza();
  batch(center.grounds);
  scene.add(center.root);
  center.root.userData.roomId = "tribe-center";
  const swallows = circlingSwallows();
  scene.add(swallows.root);
  const waterfront = cloudscape();
  const marina = harbour(mini);
  waterfront.scenery.add(marina.group);
  scene.add(waterfront.scenery);
  let boatState = "";
  function boatStatus(value: string) {
    if (value !== boatState) {
      boatState = value;
      onBoat(value);
    }
  }

  let lastLighting: string | undefined;
  const sky = new T.Color("#bcd8ed"),
    haze = new T.Fog("#d9e0ed", 35, 109);
  let interior: ReturnType<typeof createInterior> | null = null;
  let exteriorYaw = 0;
  const explorer = new T.Group(),
    person = mini.person(explorer, "#ee826c", 1);
  const cycle = bicycle(mini);
  const souvenir = new T.Group();
  const gold = mini.cylinder(souvenir, 0.116, 0.026, "#f6c65e", 0, 0, 0, 36);
  const enamel = mini.cylinder(souvenir, 0.096, 0.03, "#487960", 0, 0, 0, 36);
  const crest = mini.box(souvenir, 0.057, 0.035, 0.057, "#fff1b3", 0, 0, 0);
  crest.rotation.y = Math.PI / 4;
  gold.castShadow = true;
  scene.add(souvenir);
  souvenir.visible = false;
  const coinStart = new T.Vector3(), palm = new T.Vector3(), hostPoint = new T.Vector3();
  let tossedAt = 0;
  function tossCoin(id: string, colour: string, resident: boolean) {
    if (id !== selected || interior || paused || reduced.matches) return;
    const arm = resident ? neighbours.givingArm : id === "tribe-center" ? center.arm : models.get(id)?.arm;
    if (!arm) return;
    arm.localToWorld(coinStart.set(-0.03, -0.18, 0.025));
    enamel.material = mini.mat(colour);
    tossedAt = performance.now();
    souvenir.visible = true;
  }
  function animateCoin(now: number) {
    if (!souvenir.visible) return;
    const t = (now - tossedAt) / 1000;
    if (t >= 1.45 || paused || reduced.matches || !selected) {
      souvenir.visible = false;
      person.otherArm.rotation.x = 0;
      return;
    }
    const reach = T.MathUtils.smoothstep(t, 0, 0.45) * (1 - T.MathUtils.smoothstep(t, 1.15, 1.45));
    person.otherArm.rotation.x = -1.5 * reach;
    person.otherArm.localToWorld(palm.set(0.031, -0.21, 0.036));
    const travel = Math.min(1, t / 0.88);
    souvenir.position.lerpVectors(coinStart, palm, travel);
    souvenir.position.y += 0.75 * 4 * travel * (1 - travel);
    souvenir.rotation.set(4 * Math.PI * travel + 0.22, travel, 0.12);
    souvenir.scale.setScalar(1 - T.MathUtils.smoothstep(t, 1.15, 1.45));
  }
  const sail = paraglider();
  person.host.add(sail.root);
  let glide: {
    x: number;
    z: number;
    heading: number;
    progress: number;
    lateral: number;
    turn: number;
    meters: number;
  } | null = null;
  explorer.add(cycle.root);
  scene.add(explorer);
  explorer.visible = false;
  person.host.position.set(0, 0.14, 2.3);
  person.host.scale.setScalar(1);
  const footRing = mini.mesh(
    explorer,
    new T.RingGeometry(0.19, 0.23, 32),
    "#fff4b8",
    0,
    0.16,
    0,
  );
  footRing.rotation.x = -Math.PI / 2;
  person.host.traverse((o: any) => {
    if (o.isMesh) o.castShadow = true;
  });
  const ring = mini.mesh(
    scene as unknown as T.Group,
    new T.RingGeometry(ISLAND_RADIUS + 0.03, ISLAND_RADIUS + 0.11, 6),
    "#ffe59b",
  );
  ring.rotation.x = -Math.PI / 2;
  ring.visible = false;
  let width = 1,
    height = 1,
    fitSpan = 85,
    selected = "",
    active = "",
    list: any[] = [],
    nodes: WalkNode[] = [],
    bridges: Bridge[] = [],
    frame = 0,
    disposed = false,
    paused = false,
    obscured = false,
    cutaways = true,
    view = "street",
    inside = -1,
    nearHost = false,
    time = 0,
    last = performance.now(),
    stride = 0;
  const gait = new WalkerMotion(),
    jump = new JumpMotion();
  let phoneOpen = false;
  let walkRoute: { x: number; z: number }[] = [],
    navLabel = "",
    stick = { x: 0, y: 0 },
    travelId = "";
  const keys = new Set<string>(),
    pointers = new Map<number, { x: number; y: number }>(),
    reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const current = {
      x: 0,
      z: 0,
      zoom: 1,
      yaw: atlasYaw,
      tilt: atlasTilt,
      offset: 0,
      distance: 4.8,
    },
    desired = { ...current };
  let overview = { ...current },
    down = { x: 0, y: 0 },
    moved = 0,
    pinch = 0;
  const follow = new T.Vector3(),
    look = new T.Vector3(),
    eye = new T.Vector3(),
    cameraRay = new T.Raycaster();
  let trailLine: T.Line | undefined;
  function release() {
    gait.reset();
    keys.clear();
    stick = { x: 0, y: 0 };
  }
  function stopRoute() {
    walkRoute = [];
    travelId = "";
    if (navLabel) {
      navLabel = "";
      onNavigation("");
    }
  }
  const plazaCenter = point([0.5, 0]);
  const floorAt = (x: number, z: number) =>
    groundHeight(x, z, plazaCenter, nodes, bridges);
  function placeExplorer(x: number, z: number) {
    jump.reset(floorAt(x, z));
    gait.reset();
    person.host.position.set(x, floorAt(x, z), z);
    follow.copy(person.host.position).y += 0.85;
    footRing.position.copy(person.host.position).y += 0.015;
  }
  const canWalk = (x: number, z: number) => worldWalkable(x, z, nodes, bridges);
  // Land within the destination courtyard. Recheck the footprint even after a
  // skip so steering can never deposit the walker in a wall or off the island.
  function landingPoint(flight: NonNullable<typeof glide>) {
    const x = flight.x + Math.cos(flight.heading) * flight.lateral;
    const z = flight.z - Math.sin(flight.heading) * flight.lateral;
    return canWalk(x, z) ? {x, z} : {x: flight.x, z: flight.z};
  }
  function landGlider() {
    if (!glide) return;
    const touchdown = landingPoint(glide);
    placeExplorer(touchdown.x, touchdown.z);
    person.host.rotation.set(0, Math.PI + glide.heading, 0);
    glide = null;
    sail.root.visible = false;
    footRing.visible = true;
    release();
    person.arm.rotation.x = person.otherArm.rotation.x = 0;
    person.legs.forEach((leg) => {
      leg.rotation.x = 0;
    });
    if (document.activeElement?.closest(".glide-hud"))
      canvas.focus({ preventScroll: true });
    onGlideHeight(null);
  }
  function glideFrame(dt: number) {
    if (!glide) return;
    const flying = glide;
    const held = (letter: string, arrow: string) =>
      Number(keys.has(letter) || keys.has(arrow));
    const turn = T.MathUtils.clamp(
      held("d", "arrowright") - held("a", "arrowleft") + stick.x,
      -1,
      1,
    );
    const dive = held("w", "arrowup") - held("s", "arrowdown");
    flying.turn = T.MathUtils.damp(flying.turn, turn, 4, dt);
    flying.progress = Math.min(
      1,
      flying.progress + (dt * (1 + dive * 0.36)) / 6.25,
    );
    const remaining = 1 - flying.progress;
    const lift = 17 * Math.pow(remaining, 1.42);
    flying.lateral = T.MathUtils.clamp(
      flying.lateral + flying.turn * dt * 1.24,
      -0.9,
      0.9,
    );
    const touchdown = landingPoint(flying);
    const forward = 8 * remaining ** 3, drift = 1.75 * flying.turn * remaining;
    const sin = Math.sin(flying.heading), cos = Math.cos(flying.heading);
    person.host.position.set(
      touchdown.x + sin * forward + cos * drift,
      floorAt(touchdown.x, touchdown.z) + lift,
      touchdown.z + cos * forward - sin * drift,
    );
    const airborne = T.MathUtils.smoothstep(lift, 0, 1.15);
    person.host.rotation.set(
      0,
      Math.PI + flying.heading - flying.turn * 0.28 * airborne,
      -flying.turn * 0.18 * airborne,
    );
    person.arm.rotation.x = -2.58 * airborne;
    person.otherArm.rotation.x = -2.58 * airborne;
    person.legs.forEach((leg, i) => {
      leg.rotation.x = (-0.8 + 0.14 * i) * airborne;
    });
    sail.root.scale.set(
      0.13 + 0.87 * airborne,
      0.3 + 0.7 * airborne,
      0.24 + 0.76 * airborne,
    );
    sail.root.rotation.x =
      0.035 * Math.sin(flying.progress * 13) - 0.14 * (1 - airborne);
    const meters = Math.ceil(lift);
    if (flying.meters !== meters && remaining > 0) {
      flying.meters = meters;
      onGlideHeight(meters);
    }
    if (!remaining) landGlider();
  }
  function startGlide(id: string) {
    if (
      selected !== id ||
      !id ||
      interior ||
      glide ||
      reduced.matches ||
      paused
    )
      return;
    const { x, z } = person.host.position;
    stopRoute();
    release();
    glide = { x, z, heading: desired.yaw, progress: 0, lateral: 0, turn: 0, meters: -1 };
    footRing.visible = false;
    sail.root.visible = true;
    canvas.focus({ preventScroll: true });
    glideFrame(0);
    cameraUpdate(0);
  }
  const neighbours = streetNeighbours(mini, floorAt, canWalk);
  scene.add(neighbours.root);
  let routesDirty = true, nearbyResident: Neighbour | null = null, chatting = false;
  const bubblePosition = new T.Vector3();
  let previousView: Pick<typeof desired, "yaw" | "distance" | "tilt"> | undefined;
  function endChat() {
    neighbours.finish();
    if (previousView) {
      Object.assign(desired, previousView);
      previousView = undefined;
    }
    if (chatting) onChat(null);
    chatting = false;
  }
  function leaveNeighbours() {
    endChat();
    neighbours.leave();
    if (nearbyResident) onNeighbour(null);
    nearbyResident = null;
  }
  function talkToNeighbour() {
    if (!selected || interior || marina.sailing || phoneOpen || obscured || document.querySelector("[role=dialog]")) return false;
    const resident = neighbours.talk();
    if (!resident) return false;
    chatting = true;
    const speaker = neighbours.position;
    if (speaker && view === "street") {
      previousView = { yaw: desired.yaw, tilt: desired.tilt, distance: desired.distance };
      const facing = Math.atan2(speaker.x - person.host.position.x, speaker.z - person.host.position.z);
      person.host.rotation.y = facing;
      const shoulderAngle = facing + Math.PI + .6 - current.yaw;
      desired.yaw = current.yaw + Math.atan2(Math.sin(shoulderAngle), Math.cos(shoulderAngle));
      desired.tilt = .22;
      desired.distance = 2.95;
    }
    release();
    stopRoute();
    onChat(resident);
    return true;
  }
  function cameraUpdate(dt = 0.016) {
    const walking = !!selected && view === "street";
    camera = walking ? walkCamera : mapCamera;
    const overviewMode = !selected;
    const showCutaways = overviewMode && cutaways && !surveyed;
    center.root.visible = !inspected || inspected === "tribe-center";
    mapSquare.root.visible = showCutaways && center.root.visible;
    bridgeGroup.visible = !inspected;
    swallows.root.visible = !inspected;
    marina.group.visible = !inspected;
    for (const piece of center.root.children)
      piece.visible = piece === center.grounds || piece === center.life || !showCutaways;
    const lightMode = inspected ? "studio" : overviewMode ? "map" : "street";
    if (lightMode !== lastLighting) {
      lastLighting = lightMode;
      const span = inspected ? 20 : overviewMode ? 58 : 16;
      Object.assign(sun.shadow.camera, {
        left: -span,
        right: span,
        top: span,
        bottom: -span,
        far: overviewMode ? 190 : 70,
      });
      sun.shadow.camera.updateProjectionMatrix();
      sun.shadow.needsUpdate = true;
    }
    waterfront.horizon.visible = walking;
    scene.background = sky;
    scene.fog = walking ? haze : null;
    if (walking) {
      const subject = chatting && neighbours.position ? neighbours.position : person.host.position;
      const eyeLevel = chatting ? (width < 640 ? .12 : .72) : .85;
      follow.lerp(
        bubblePosition.copy(subject).addScaledVector(T.Object3D.DEFAULT_UP, eyeLevel),
        reduced.matches ? 1 : 1 - Math.exp(-dt * 11),
      );
      let distance =
          inside >= 0 ? Math.min(current.distance, 3.8) : current.distance,
        tilt = inside >= 0 ? Math.max(0.55, current.tilt) : current.tilt;
      if (glide) {
        const cruise = T.MathUtils.smoothstep(1 - glide.progress, 0, 0.28);
        follow.copy(subject).y += 0.85 - 0.25 * cruise;
        distance = T.MathUtils.lerp(
          distance,
          Math.max(8.3, (6.9 * height) / width),
          cruise,
        );
        tilt = T.MathUtils.lerp(tilt, 0.57, cruise);
      }
      look.copy(follow);
      eye.set(
        Math.sin(current.yaw) * Math.cos(tilt) * distance,
        Math.sin(tilt) * distance,
        Math.cos(current.yaw) * Math.cos(tilt) * distance,
      );
      // Keep the camera in front of solid walls when circling a house.
      const obstacles =
        glide && glide.meters > 2
          ? []
          : [...models.values()]
              .filter(
                (m) => m.root.position.distanceTo(person.host.position) < 20,
              )
              .flatMap((m) => m.cameraObstacles());
      cameraRay.set(look, eye.clone().normalize());
      cameraRay.far = distance;
      const hit = cameraRay
        .intersectObjects(obstacles, true)
        .find((h) => (h.object as T.Mesh).isMesh && h.distance > 0.25);
      if (hit) eye.setLength(Math.max(0.95, hit.distance - 0.15));
      walkCamera.aspect = width / height;
      walkCamera.position.copy(look).add(eye);
      walkCamera.lookAt(look);
      walkCamera.updateProjectionMatrix();
      walkCamera.updateMatrixWorld();
    } else {
      const islandY = models.get(inspected || selected)?.root.position.y ?? 0;
      // Leave the first tile of headroom visible so a vote lifts the stage on screen.
      const focusY = Math.max(0, islandY - TILE_RISE);
      mapCamera.left = (-fitSpan * width) / height / 2;
      mapCamera.right = -mapCamera.left;
      mapCamera.top = fitSpan * (0.5 + current.offset);
      mapCamera.bottom = fitSpan * (-0.5 + current.offset);
      mapCamera.zoom = current.zoom;
      mapCamera.position.set(
        current.x + Math.sin(current.yaw) * Math.cos(current.tilt) * 140,
        focusY + Math.sin(current.tilt) * 140,
        current.z + Math.cos(current.yaw) * Math.cos(current.tilt) * 140,
      );
      mapCamera.lookAt(current.x, focusY, current.z);
      mapCamera.updateProjectionMatrix();
      mapCamera.updateMatrixWorld();
    }
    const target = walking
      ? person.host.position
      : new T.Vector3(current.x, 0, current.z);
    if (overviewMode) sun.position.set(target.x - 28, 58, target.z + 26);
    else sun.position.set(target.x - 15, 26, target.z + 12);
    sun.target.position.copy(target);
  }
  function fit() {
    const points = [...plaza.map(point), ...list.map((r) => models.get(r.id)!.root.position)],
      box = new T.Box3().setFromPoints(points),
      c = box.getCenter(new T.Vector3());
    Object.assign(desired, {
      x: c.x,
      z: c.z,
      zoom: 1,
      yaw: atlasYaw,
      tilt: atlasTilt,
      offset: 0,
    });
    Object.assign(current, desired);
    fitSpan = 100;
    cameraUpdate();
    const plotBounds = edges([...plaza, ...list.map((r) => r.pos)]).map((p) =>
          point(p).project(mapCamera),
        );
    const bound = points.flatMap((p) =>
      [-1, 1].flatMap((x) =>
        [-1, 1].map((z) =>
          new T.Vector3(p.x + x * 9.5, p.y + 3, p.z + z * 9.5).project(mapCamera),
        ),
      ),
    );
    bound.push(...plotBounds);
    fitSpan *= Math.max(
      Math.max(...bound.map((p) => Math.abs(p.x))) / 0.9,
      Math.max(...bound.map((p) => Math.abs(p.y))) /
        Math.max(0.53, 1 - 185 / height),
    );
    current.offset = desired.offset = width <= 720 ? 0.035 : 0;
    overview = { ...desired };
    cameraUpdate();
  }
  function setView(value: string) {
    if (marina.sailing) return;
    if (interior && value === "island") leaveBuilding();
    view = value;
    onView(value);
    if (selected && value === "island") {
      const c =
        selected === "tribe-center"
          ? point([0.5, 0])
          : models.get(selected)?.root.position;
      if (c) {
        desired.x = c.x;
        desired.z = c.z;
      }
      desired.zoom =
        fitSpan /
        Math.max(selected === "tribe-center" ? 36 : 21, 20 / (width / height));
      desired.tilt = 0.82;
      desired.offset = 0;
    } else {
      desired.tilt = 0.32;
      desired.distance = 4.8;
    }
    cameraUpdate();
  }
  let surveyed = "",
    inspected = "",
    beforeSurvey: typeof current | null = null;
  function frameBuildings(id: string) {
    const hub = id === "tribe-center";
    const p = hub ? point([0.5, 0]) : models.get(id)?.root.position;
    if (!p) return;
    const mobile = width <= 720;
    const span = Math.max(
      mobile ? 44 : 26,
      ((hub ? 31 : 21) * height) / (mobile ? width : width - 370),
    );
    const zoom = fitSpan / span;
    const shift = mobile ? 0 : (span * 165) / height;
    const yaw = atlasYaw;
    Object.assign(desired, {
      x: p.x - Math.cos(yaw) * shift,
      z: p.z + Math.sin(yaw) * shift,
      zoom,
      yaw,
      tilt: surveyed ? 0.78 : 0.53,
      offset: 2.7 / fitSpan + (mobile ? -0.17 : 0.01) / zoom,
    });
  }
  function survey(id: string, buildings = false) {
    const next = buildings ? id : "";
    if (id === inspected && next === surveyed) return;
    if (!id || selected) {
      if (beforeSurvey) Object.assign(desired, beforeSurvey);
      beforeSurvey = null;
      surveyed = "";
      inspected = "";
      return;
    }
    if (id !== "tribe-center" && !models.has(id)) return;
    if (!beforeSurvey) beforeSurvey = { ...desired };
    inspected = id;
    surveyed = next;
    frameBuildings(id);
  }
  function resize() {
    const r = canvas.getBoundingClientRect();
    width = Math.max(1, r.width);
    height = Math.max(1, r.height);
    renderer.setSize(width, height, false);
    if (!selected) {
      fit();
      if (inspected) {
        beforeSurvey = { ...overview };
        frameBuildings(inspected);
      }
    } else if (view === "island") setView(view);
    else cameraUpdate();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  function update(rooms: any[]) {
    lastLabelPose = "";
    const initial = !nodes.length;
    const changed =
      initial ||
      rooms.length !== list.length ||
      rooms.some(
        (r, i) =>
          r.id !== list[i]?.id ||
          String(r.pos) !== String(list[i]?.pos) ||
          JSON.stringify(r.design) !==
            JSON.stringify(list[i]?.design),
      );
    list = rooms;
    for (const [id, m] of models)
      if (!rooms.some((r) => r.id === id)) {
        scene.remove(m.root);
        disposeGeometry(m.root);
        models.delete(id);
      }
    for (const r of rooms) {
      const key = JSON.stringify([r.pos, r.name, r.art, r.image, r.design]);
      const target = (voteHeight(r.score ?? r.base ?? 0) - 1) * TILE_RISE;
      let model = models.get(r.id);
      if (model?.root.userData.key !== key) {
        if (model) {
          scene.remove(model.root);
          disposeGeometry(model.root);
        }
        model = createCampus(mini, r);
        model.elevate(target);
        model.root.userData.key = key;
        models.set(r.id, model);
        scene.add(model.root);
      }
      model.targetHeight = target;
    }
    if (!changed) return;
    leaveNeighbours();
    routesDirty = true;
    nodes = [
      ...rooms.map((r) => {
        const p = point(r.pos);
        return {
          id: r.id,
          x: p.x,
          z: p.z,
          elevation: models.get(r.id)!.root.position.y,
          radius: ISLAND_RADIUS,
          buildings: islandPlots(r.design),
        };
      }),
      ...plaza.map((p, i) => {
        const c = point(p);
        return {
          id: "plaza-" + i,
          x: c.x,
          z: c.z,
          radius: 11.54,
          buildings: [],
          obstacles: plazaObstacles(plaza).filter(
            (o) => Math.hypot(o.x - c.x, o.z - c.z) <= 11.54 + o.radius,
          ),
        };
      }),
    ];

    disposeGeometry(bridgeGroup);
    bridgeGroup.clear();
    bridges = [];
    for (let i = 0; i < nodes.length; i++)
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i],
          b = nodes[j];
        if (!a.buildings.length && !b.buildings.length) continue;
        if (Math.abs(Math.hypot(a.x - b.x, a.z - b.z) - 19.745379206) < 0.03) {
          const bridge = makeBridge(a, b);
          bridges.push(bridge);
          const deck = bridgeModel(mini, bridge);
          batch(deck);
          bridgeGroup.add(deck);
        }
      }
    alignBridges();
    marina.build(nodes, bridges, rooms);
    if (initial) fit();
  }
  function alignBridges() {
    bridges.forEach((b, i) => {
      const deck = bridgeGroup.children[i];
      const startElevation = b.a.elevation ?? 0;
      const endElevation = b.b.elevation ?? 0;
      deck.position.y = (startElevation + endElevation) / 2;
      deck.matrixAutoUpdate = false;
      deck.updateMatrix();
      // Shear the arched deck along its local length without moving either landing in X/Z.
      deck.matrix.elements[9] = (endElevation - startElevation) / b.length;
      deck.matrixWorldNeedsUpdate = true;
    });
  }
  function moveIslands(dt: number) {
    let moved = false;
    for (const node of nodes) {
      const campus = models.get(node.id);
      if (!campus || node.elevation === campus.targetHeight) continue;
      const current = node.elevation ?? 0, target = campus.targetHeight;
      const snap = reduced.matches || paused || Math.abs(target - current) < .003;
      node.elevation = snap ? target : T.MathUtils.lerp(current, target, 1 - Math.exp(-dt * 6));
      campus.elevate(node.elevation);
      moved = true;
    }
    if (moved) {
      updateTrailElevation();
      alignBridges();
      lastLabelPose = "";
    }
    if (ring.visible) ring.position.y = (models.get(active)?.root.position.y ?? 0) + .17;
  }
  function focus(id: string, preserve = false) {
    if (id === selected) return;
    souvenir.visible = false;
    landGlider();
    if (!preserve) leaveNeighbours();
    if (!preserve) setRiding(false);
    lastLabelPose = "";
    if (inspected) survey("");
    if (interior) leaveBuilding();
    if (marina.sailing) marina.stop();
    boatStatus("");
    for (const model of models.values()) model.inside(-1);
    if (!id) {
      selected = "";
      explorer.visible = false;
      stopRoute();
      Object.assign(desired, overview);
      Object.assign(current, overview);
      inside = -1;
      onBuilding(-1);
      onNearHost(false);
      return;
    }
    if (!selected) overview = { ...desired };
    if (!preserve) {
      stopRoute();
      release();
      const c =
        id === "tribe-center" ? point([0.5, 0]) : models.get(id)?.root.position;
      if (!c) return;
      const plazaSpawn = id === "tribe-center";
      const spawn = spawnPoint(c, plazaSpawn);
      placeExplorer(spawn.x, spawn.z);
      person.host.rotation.y = Math.PI;
      desired.yaw = plazaSpawn ? 0.28 : 2.1;
      current.tilt = 0.32;
      current.yaw = desired.yaw;
    }
    selected = id;
    explorer.visible = true;
    ring.visible = false;
    inside = -1;
    onBuilding(-1);
    nearHost = false;
    onNearHost(false);
    labels.dataset.selected = id;
    if (!preserve) setView("street");
  }
  function hover(id: string) {
    active = id;
    ring.visible = models.has(id) && !selected && !inspected;
    const m = models.get(id);
    if (m) ring.position.set(m.root.position.x, 0.17, m.root.position.z);
  }
  function destination(to: { x: number; z: number }, label: string) {
    const path = findWalkPath(person.host.position, to, canWalk);
    if (!path.length) {
      onNavigation("That path is blocked. Try approaching from the garden.");
      return false;
    }
    walkRoute = path;
    navLabel = label;
    onNavigation(label);
    release();
    return true;
  }
  function visitBuilding(index: number) {
    if (marina.sailing) return;
    if (interior) leaveBuilding();
    const m = models.get(selected);
    if (!m || !nodes.find(n => n.id === selected)?.buildings.some(b => b.slot === index)) return;
    const p = buildingPoint(index, 0, 0.46);
    destination(
      { x: m.root.position.x + p.x, z: m.root.position.z + p.z },
      "Walking to " +
        buildingName(list.find((r) => r.id === selected) ?? {}, index),
    );
  }
  function enterBuilding(index: number) {
    const room = list.find((r) => r.id === selected);
    if (!room) return;
    stopRoute();
    release();
    nearHost = false;
    onNearHost(false);
    setRiding(false);
    leaveNeighbours();
    inside = index;
    exteriorYaw = desired.yaw;
    interior = createInterior(room, index);
    onFloor(0);
    interior.scene.add(explorer);
    footRing.visible = false;
    person.host.position.set(0, 0.075, 1.48);
    jump.reset(0.075);
    person.host.rotation.y = Math.PI;
    current.yaw = desired.yaw = 0;
    current.tilt = desired.tilt = 0.44;
    view = "street";
    onView(view);
    onBuilding(index);
    labels.style.visibility = "hidden";
    labels.hidden = true;
  }
  function rideLift(level: number) {
    const room = list.find((r) => r.id === selected);
    if (
      !room ||
      !interior ||
      !Number.isInteger(level) ||
      level < 0 ||
      level > streetStyle(room.art, inside, room.design).levels ||
      interior.level === level
    )
      return;
    const next = createInterior(room, inside, level);
    next.scene.add(explorer);
    interior.dispose();
    interior = next;
    jump.reset(0.075);
    onFloor(level);
    release();
    current.yaw = desired.yaw = 0;
    current.tilt = desired.tilt = 0.38;
  }
  function leaveBuilding() {
    const m = models.get(selected);
    if (!interior || !m) return;
    const exit = buildingPoint(inside, 0, 1.61);
    scene.add(explorer);
    interior.dispose();
    interior = null;
    placeExplorer(m.root.position.x + exit.x, m.root.position.z + exit.z);
    desired.yaw = current.yaw = exteriorYaw;
    desired.tilt = 0.33;
    inside = -1;
    onBuilding(-1);
    release();
    stopRoute();
    footRing.visible = true;
    labels.style.visibility = "";
    labels.hidden = false;
  }
  function walkToJetty() {
    const p = marina.landing(selected);
    if (!p || marina.sailing) return;
    if (interior) leaveBuilding();
    destination(p, "Walking to the jetty");
  }
  function useBoat() {
    if (marina.sailing) {
      const d = marina.disembark();
      if (!d) return;
      release();
      placeExplorer(d.landing.x, d.landing.z);
      footRing.visible = true;
      if (selected !== d.id) {
        focus(d.id, true);
        onSelect(d.id);
      }
      boatStatus("Board skiff");
    } else if (!interior && marina.board(person.host.position)) {
      setRiding(false);
      stopRoute();
      release();
      nearHost = false;
      onNearHost(false);
      footRing.visible = false;
      view = "street";
      onView(view);
      current.yaw = desired.yaw = marina.boat.rotation.y + Math.PI;
      desired.tilt = 0.36;
      boatStatus("Step ashore");
    }
  }
  function travel(id: string) {
    if (marina.sailing) return;
    if (interior) leaveBuilding();
    const n =
      nodes.find((n) => n.id === id) ||
      (id === "tribe-center"
        ? nodes.find((n) => !n.buildings.length)
        : undefined);
    if (!n) return;
    if (
      destination(
        spawnPoint(
          id === "tribe-center" ? plazaCenter : n,
          id === "tribe-center",
        ),
        "Crossing to " +
          (list.find((r) => r.id === id)?.name || "Tribe Center"),
      )
    )
      travelId = id;
  }
  function phoneLocation() {
    const model = models.get(selected);
    let position = { x: person.host.position.x, z: person.host.position.z };
    if (interior && model) {
      const exit = buildingPoint(inside, 0, 1.61);
      position = {
        x: model.root.position.x + exit.x,
        z: model.root.position.z + exit.z,
      };
    }
    return {
      nodes,
      bridges,
      position,
      island: selected,
      building: inside,
      level: interior?.level ?? 0,
      sailing: marina.sailing,
    };
  }
  function phoneDirections(id: string, building = -1) {
    const here = phoneLocation();
    if (here.sailing) return null;
    const plaza = id === "tribe-center",
      model = models.get(id);
    if (!plaza && !model) return null;
    const center = plaza ? plazaCenter : model!.root.position;
    let target = spawnPoint(center, plaza);
    if (building >= 0 && !plaza) {
      if (!nodes.find(n => n.id === id)?.buildings.some(b => b.slot === building)) return null;
      const local = buildingPoint(building, 0, 0.46);
      target = { x: center.x + local.x, z: center.z + local.z };
    }
    return findCityDirections(
      here.position,
      target,
      id,
      nodes,
      bridges,
      building,
    );
  }
  function followPhoneRoute(route: PhoneRoute, label: string) {
    if (!selected || marina.sailing || route.points.length < 2) return false;
    if (interior) leaveBuilding();
    release();
    walkRoute = route.points.slice(1);
    navLabel = "Walking to " + label;
    onNavigation(navLabel);
    return true;
  }
  function ground(x: number, y: number) {
    const r = canvas.getBoundingClientRect();
    mouse.set(((x - r.left) / width) * 2 - 1, (-(y - r.top) / height) * 2 + 1);
    ray.setFromCamera(mouse, camera);
    return ray.ray.intersectPlane(plane, new T.Vector3());
  }
  function hit(x: number, y: number) {
    ground(x, y);
    const objects: T.Object3D[] = [];
    for (const root of [...models.values()]
      .map((m) => m.root)
      .concat(mapSquare.root, center.root))
      root.traverseVisible((object) => {
        if ((object as T.Mesh).isMesh) objects.push(object);
      });
    for (const h of ray.intersectObjects(objects, false)) {
      let node: T.Object3D | null = h.object,
        b = -1,
        visible = true;
      for (let n: T.Object3D | null = node; n; n = n.parent)
        if (!n.visible) visible = false;
      if (!visible) continue;
      while (node) {
        if (node.userData.building !== undefined) b = node.userData.building;
        if (node.userData.roomId)
          return { id: node.userData.roomId as string, building: b };
        node = node.parent;
      }
    }
    return null;
  }
  function zoom(factor: number, x = width / 2, y = height / 2) {
    if (selected && view === "street") {
      desired.distance = T.MathUtils.clamp(desired.distance / factor, 2.2, 10);
      return;
    }
    const r = canvas.getBoundingClientRect(),
      before = ground(x + r.left, y + r.top);
    desired.zoom = T.MathUtils.clamp(desired.zoom * factor, 0.4, 14);
    current.zoom = desired.zoom;
    cameraUpdate();
    const after = ground(x + r.left, y + r.top);
    if (!selected && before && after) {
      desired.x += before.x - after.x;
      desired.z += before.z - after.z;
      current.x = desired.x;
      current.z = desired.z;
    }
  }
  function orbitIsland(angle: number) {
    const center =
      inspected === "tribe-center"
        ? point([0.5, 0])
        : models.get(inspected)?.root.position;
    if (!center) return;
    const dx = desired.x - center.x,
      dz = desired.z - center.z;
    desired.x = center.x + dx * Math.cos(angle) + dz * Math.sin(angle);
    desired.z = center.z - dx * Math.sin(angle) + dz * Math.cos(angle);
    desired.yaw += angle;
  }
  function pointerDown(e: PointerEvent) {
    if (glide || e.button !== 0) return;
    canvas.focus({ preventScroll: true });
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    canvas.setPointerCapture(e.pointerId);
    down = { x: e.clientX, y: e.clientY };
    moved = 0;
    pinch = 0;
  }
  function pointerMove(e: PointerEvent) {
    if (glide) return;
    const p = pointers.get(e.pointerId);
    if (p) {
      moved += Math.abs(p.x - e.clientX) + Math.abs(p.y - e.clientY);
      if (pointers.size === 1 && (selected || inspected)) {
        const rotation = -(e.clientX - p.x) * 0.006;
        if (inspected) orbitIsland(rotation);
        else desired.yaw += rotation;
        desired.tilt = T.MathUtils.clamp(
          desired.tilt + (e.clientY - p.y) * 0.005,
          0.12,
          1.25,
        );
      } else if (pointers.size === 1) {
        const before = ground(p.x, p.y),
          after = ground(e.clientX, e.clientY);
        if (before && after) {
          desired.x += before.x - after.x;
          desired.z += before.z - after.z;
          current.x = desired.x;
          current.z = desired.z;
        }
      }
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()],
          d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinch) zoom(d / pinch);
        pinch = d;
      }
      return;
    }
    if (!selected) {
      const h = hit(e.clientX, e.clientY);
      canvas.style.cursor = h ? "pointer" : "grab";
      if (h?.id !== active) onHover(h?.id || "");
    }
  }
  function pointerUp(e: PointerEvent) {
    if (glide) return;
    pointers.delete(e.pointerId);
    if (moved < 6 && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6) {
      if (marina.sailing) return;
      if (interior) {
        const p = ground(e.clientX, e.clientY);
        if (ray.intersectObjects(interior.artworks, true).length) onInspect();
        else if (p) interior.goto(p.x, p.z);
        return;
      }
      const h = hit(e.clientX, e.clientY);
      if (h) {
        if (surveyed && h.id === surveyed && h.building >= 0) {
          labels
            .querySelector<HTMLButtonElement>(
              `[data-survey="${h.building}"] button`,
            )
            ?.click();
        } else if (selected && h.id === selected && h.building >= 0)
          visitBuilding(h.building);
        else if (!selected) onSelect(h.id);
        else {
          const p = ground(e.clientX, e.clientY);
          if (p && canWalk(p.x, p.z)) destination(p, "Walking there");
        }
      } else if (selected) {
        const p = ground(e.clientX, e.clientY);
        if (p && canWalk(p.x, p.z)) destination(p, "Walking there");
      }
    }
  }
  function cancel() {
    pointers.clear();
    moved = 999;
  }
  function wheel(e: WheelEvent) {
    e.preventDefault();
    if (glide) return;
    zoom(Math.exp(-e.deltaY * 0.0015), e.offsetX, e.offsetY);
  }
  function setRiding(value: boolean) {
    if (cycle.root.visible === value) return;
    gait.reset();
    cycle.root.visible = value;
    person.host.rotation.z = 0;
    onCycling(value);
  }
  function toggleBicycle() {
    if (!selected || interior || marina.sailing || jump.airborne) return;
    stopRoute();
    setRiding(!cycle.root.visible);
  }
  function jumpNow() {
    if (!marina.sailing && !cycle.root.visible && selected) jump.launch();
  }
  function keyboard(e: KeyboardEvent) {
    if (
      obscured || canvas.closest("[inert]") || e.defaultPrevented ||
      document.querySelector("[role=dialog]") ||
      (e.target instanceof HTMLElement &&
        e.target.closest("input,textarea,select,[contenteditable=true]"))
    )
      return;
    if (e.key === " " && e.target instanceof HTMLElement && e.target.closest("button")) return;
    if (!selected && e.target !== canvas) return;
    const k = e.key.toLowerCase();
    if (glide) {
      if (
        [
          "w",
          "a",
          "s",
          "d",
          "arrowup",
          "arrowdown",
          "arrowleft",
          "arrowright",
        ].includes(k)
      ) {
        keys.add(k);
        e.preventDefault();
      } else if (k === "escape") {
        e.preventDefault();
        landGlider();
      }
      return;
    }
    if (selected && ["w", "a", "s", "d", "shift"].includes(k)) {
      stopRoute();
      keys.add(k);
      e.preventDefault();
      return;
    }
    if (selected && k === "b" && !e.repeat) {
      e.preventDefault();
      toggleBicycle();
      return;
    }
    if (selected && k === " ") {
      e.preventDefault();
      if (!e.repeat) jumpNow();
      return;
    }
    if (selected && k === "e" && !e.repeat) {
      e.preventDefault();
      if (nearbyResident && talkToNeighbour()) return;
      if (boatState) {
        useBoat();
      } else if (interior) onInspect();
      else if (nearHost) onTalk();
      else if (inside >= 0) onBuilding(inside);
      else {
        const m = models.get(selected);
        if (m) {
          const nearest = islandPlots(list.find(r => r.id === selected)?.design)
            .map((b) => ({
              i: b.slot,
              d: Math.hypot(
                m.root.position.x + b.x - person.host.position.x,
                m.root.position.z + b.z - person.host.position.z,
              ),
            }))
            .sort((a, b) => a.d - b.d)[0];
          if (nearest && nearest.d < 3.5) visitBuilding(nearest.i);
        }
      }
      return;
    }
    if (k === "+" || k === "=") {
      zoom(1.2);
      e.preventDefault();
    }
    if (k === "-") {
      zoom(1 / 1.2);
      e.preventDefault();
    }
    if (e.key.startsWith("Arrow")) {
      e.preventDefault();
      if (selected) {
        if (e.key === "ArrowLeft") desired.yaw -= 0.18;
        if (e.key === "ArrowRight") desired.yaw += 0.18;
        if (e.key === "ArrowUp")
          desired.tilt = Math.min(1.25, desired.tilt + 0.1);
        if (e.key === "ArrowDown")
          desired.tilt = Math.max(0.12, desired.tilt - 0.1);
      } else {
        if (e.key === "ArrowUp") desired.z -= 1;
        if (e.key === "ArrowDown") desired.z += 1;
        if (e.key === "ArrowLeft") desired.x -= 1;
        if (e.key === "ArrowRight") desired.x += 1;
      }
    }
  }
  const keyup = (e: KeyboardEvent) => keys.delete(e.key.toLowerCase()),
    visibility = () => {
      if (document.hidden) {
        release();
        stopRoute();
      }
    };
  canvas.addEventListener("pointerdown", pointerDown);
  canvas.addEventListener("pointermove", pointerMove);
  canvas.addEventListener("pointerup", pointerUp);
  canvas.addEventListener("pointercancel", cancel);
  canvas.addEventListener("wheel", wheel, { passive: false });
  window.addEventListener("keydown", keyboard);
  window.addEventListener("keyup", keyup);
  window.addEventListener("blur", release);
  document.addEventListener("visibilitychange", visibility);
  function updateTrailElevation() {
    if (!trailLine) return;
    const positions = trailLine.geometry.getAttribute("position");
    for (let i = 0; i < positions.count; i++) {
      positions.setY(i, floorAt(positions.getX(i), positions.getZ(i)) + .06);
    }
    positions.needsUpdate = true;
    trailLine.computeLineDistances();
    trailLine.geometry.computeBoundingSphere();
  }
  function path(ids: string[]) {
    if (trailLine) {
      scene.remove(trailLine);
      disposeGeometry(trailLine);
      trailLine = undefined;
    }
    const points: T.Vector3[] = [];
    for (let i = 1; i < ids.length; i++) {
      const a = list.find((r) => r.id === ids[i - 1]),
        b = list.find((r) => r.id === ids[i]);
      if (a && b)
        for (const p of route(
          [...plaza, ...list.map((r) => r.pos)],
          a.pos,
          b.pos,
        )) {
          const v = point(p);
          v.y = floorAt(v.x, v.z) + .06;
          points.push(v);
        }
    }
    if (points.length) {
      trailLine = new T.Line(
        new T.BufferGeometry().setFromPoints(points),
        new T.LineDashedMaterial({
          color: "#ffdc72",
          dashSize: 0.5,
          gapSize: 0.2,
        }),
      );
      trailLine.computeLineDistances();
      scene.add(trailLine);
    }
  }
  function project(el: HTMLElement | null, p: T.Vector3, visible = true) {
    if (!el) return;
    projected.copy(p).project(camera);
    el.style.transform = `translate(${(projected.x * 0.5 + 0.5) * width}px,${(-projected.y * 0.5 + 0.5) * height}px)`;
    el.style.visibility =
      visible &&
      projected.z < 1 &&
      projected.z > -1 &&
      Math.abs(projected.x) < 1.05 &&
      Math.abs(projected.y) < 1.05
        ? "visible"
        : "hidden";
  }
  let lastLabelPose = "",
    lastLabelElement: Element | null = null;
  const plateSizes = new WeakMap<
    HTMLElement,
    { key: string; width: number; height: number }
  >();
  function nameplates() {
    const pose =
      [
        width,
        height,
        fitSpan,
        current.x,
        current.z,
        current.yaw,
        current.tilt,
        current.zoom,
        current.offset,
      ]
        .map((value) => value.toFixed(5))
        .join("/") +
      "/" +
      inspected +
      "/" +
      surveyed +
      "/" +
      cutaways;
    if (pose === lastLabelPose && labels.firstElementChild === lastLabelElement)
      return;
    lastLabelPose = pose;
    lastLabelElement = labels.firstElementChild;
    for (const node of labels.querySelectorAll<HTMLElement>("[data-plot]")) {
      const pos = node.dataset.plot!.split(",").map(Number);
      project(node, point(pos), !inspected);
    }
    const entries: { el: HTMLElement; point: MapLabel }[] = [];
    function add(el: HTMLElement | null, position: T.Vector3, title: string) {
      if (!el) return;
      projected.copy(position).project(mapCamera);
      const visible =
        projected.z > -1 &&
        projected.z < 1 &&
        Math.abs(projected.x) < 1.04 &&
        Math.abs(projected.y) < 1.04;
      el.style.visibility = visible ? "visible" : "hidden";
      if (!visible) return;
      const button = el.querySelector<HTMLElement>("button");
      const key = (button?.textContent || title) + "/" + (width < 720);
      let size = plateSizes.get(el);
      if (!size || size.key !== key) {
        size = {
          key,
          width: button?.offsetWidth || title.length * 6.8 + 26,
          height: button?.offsetHeight || 25,
        };
        plateSizes.set(el, size);
      }
      entries.push({
        el,
        point: {
          x: (projected.x * 0.5 + 0.5) * width,
          y: (0.5 - projected.y * 0.5) * height,
          width: size.width,
          height: size.height,
        },
      });
    }
    for (const r of list) {
      const model = models.get(r.id);
      if (!model) continue;
      const el = labels.querySelector<HTMLElement>(
        `[data-id="${CSS.escape(r.id)}"]`,
      );
      if (inspected) {
        if (el) el.style.visibility = "hidden";
        continue;
      }
      const p = cutaways
        ? model.sign.getWorldPosition(new T.Vector3())
        : model.root.position.clone().add(new T.Vector3(0, 4.9, 0));
      add(el, p, r.name);
    }
    const centerEl = labels.querySelector<HTMLElement>(".center-anchor");
    if (inspected) {
      if (centerEl) centerEl.style.visibility = "hidden";
      const r = list.find((r) => r.id === surveyed);
      if (r)
        islandPlots(r.design).forEach((b) => {
          const i = b.slot;
          const p = models.get(r.id)!.root.position.clone().add(
            new T.Vector3(
              b.x,
              1.81 + (storeys(r.art, i, r.design) - 1) * 0.93,
              b.z,
            ),
          );
          add(
            labels.querySelector(`[data-survey="${i}"]`),
            p,
            buildingName(r, i),
          );
        });
    } else
      add(
        centerEl,
        point([0.5, 0]).add(new T.Vector3(0, cutaways ? -8 : 5.4, 0)),
        "Tribe Center",
      );
    const positions = arrangeMapLabels(
      entries.map((e) => e.point),
      width,
      height,
    );
    entries.forEach(({ el, point }, i) => {
      const p = positions[i];
      el.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`;
      const leader = el.querySelector<HTMLElement>(".map-lead");
      if (!leader) return;
      const dx = point.x - p.x,
        dy = point.y - p.y,
        d = Math.hypot(dx, dy);
      leader.style.width = d > 12 ? d + "px" : "0px";
      leader.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
    });
  }
  function animateGait(angle: number, distance: number, dt: number) {
    if (distance > 0.0005) {
      const delta = angle - person.host.rotation.y;
      person.host.rotation.y +=
        Math.atan2(Math.sin(delta), Math.cos(delta)) * (1 - Math.exp(-dt * 19));
    }
    const speed = distance / Math.max(0.001, dt);
    stride += distance * 5.8;
    const amplitude = paused || reduced.matches ? 0 : Math.min(speed / 2.7, 1);
    const swing = Math.sin(stride) * amplitude;
    const settle = 1 - Math.exp(-dt * 23);
    person.legs.forEach((leg, i) => {
      const target = jump.airborne
        ? i === 0
          ? -0.26
          : 0.22
        : (i === 0 ? 1 : -1) * swing * 0.57;
      leg.rotation.x += (target - leg.rotation.x) * settle;
    });
    person.arm.rotation.x += (-swing * 0.45 - person.arm.rotation.x) * settle;
    person.otherArm.rotation.x +=
      (swing * 0.45 - person.otherArm.rotation.x) * settle;
  }
  let firstFrame = true;
  let landing: { start: number; duration: number } | null = null;
  function tick(now: number) {
    if (disposed) return;
    frame = requestAnimationFrame(tick);
    if (document.hidden || obscured || phoneOpen) {
      last = now;
      return;
    }
    const dt = Math.min(Math.max(0, (now - last) / 1000), 0.12);
    last = now;
    moveIslands(dt);
    if (!paused && !reduced.matches) time += dt;
    for (const k of Object.keys(current) as (keyof typeof current)[])
      current[k] = T.MathUtils.lerp(
        current[k],
        desired[k],
        reduced.matches ? 1 : 1 - Math.exp(-dt * 10),
      );
    if (interior) {
      const pausedInput = !!document.querySelector("[role=dialog]");
      if (pausedInput) release();
      const mx = stick.x + Number(keys.has("d")) - Number(keys.has("a")),
        mz = stick.y + Number(keys.has("s")) - Number(keys.has("w"));
      const c = Math.cos(current.yaw),
        sn = Math.sin(current.yaw),
        mag = Math.max(1, Math.hypot(mx, mz));
      const step = pausedInput
        ? null
        : interior.move(
            (mx * c + mz * sn) / mag,
            (-mx * sn + mz * c) / mag,
            dt,
            keys.has("shift"),
          );
      if (interior.p.z > 2.64) {
        if (interior.level > 0) rideLift(0);
        else leaveBuilding();
        return;
      }
      animateGait(step?.angle ?? 0, step?.distance ?? 0, dt);
      person.host.position.set(
        interior.p.x,
        jump.step(0.075, dt),
        interior.p.z,
      );
      camera = walkCamera;
      walkCamera.aspect = width / height;
      const dist = T.MathUtils.clamp(current.distance * 0.75, 2.6, 4.9);
      look.copy(person.host.position).add(new T.Vector3(0, 0.94, 0));
      walkCamera.position.set(
        look.x + sn * dist * Math.cos(current.tilt),
        look.y + dist * Math.sin(current.tilt),
        look.z + c * dist * Math.cos(current.tilt),
      );
      walkCamera.lookAt(look);
      walkCamera.updateProjectionMatrix();
      walkCamera.updateMatrixWorld();
      interior.shell.children.forEach((w) => {
        const x = w.position.x,
          z = w.position.z;
        w.visible = Math.abs(x) > 3 ? x * sn < 0.2 : z * c < 0.2;
      });
      interior.animate(time);
      renderer.render(interior.scene, walkCamera);
      return;
    }
    if (glide) {
      if (reduced.matches) landGlider();
      else glideFrame(dt);
    } else if (selected && marina.sailing) {
      if (document.querySelector("[role=dialog]")) release();
      const throttle = Number(keys.has("w")) - Number(keys.has("s")) - stick.y;
      const turn = Number(keys.has("d")) - Number(keys.has("a")) + stick.x;
      marina.steer(throttle, turn, dt, nodes);
      person.host.position.copy(marina.boat.position).y += 0.35;
      person.host.rotation.y = marina.boat.rotation.y;
      person.legs.forEach((leg) => (leg.rotation.x = -0.32));
      if (Math.abs(throttle) + Math.abs(turn) > 0.03)
        desired.yaw +=
          Math.atan2(
            Math.sin(marina.boat.rotation.y + Math.PI - desired.yaw),
            Math.cos(marina.boat.rotation.y + Math.PI - desired.yaw),
          ) *
          (1 - Math.exp(-dt * 4));
      boatStatus(
        marina.near(marina.boat.position, true) ? "Step ashore" : "Sailing",
      );
    } else if (selected) {
      if (document.querySelector("[role=dialog]")) {
        release();
        stopRoute();
      }
      const mx = stick.x + Number(keys.has("d")) - Number(keys.has("a")),
        my = stick.y + Number(keys.has("s")) - Number(keys.has("w")),
        len = Math.max(1, Math.hypot(mx, my));
      let dx = (mx * Math.cos(current.yaw) + my * Math.sin(current.yaw)) / len,
        dz = (-mx * Math.sin(current.yaw) + my * Math.cos(current.yaw)) / len;
      let remaining = Infinity;
      if (walkRoute.length) {
        const p = walkRoute[0],
          distance = Math.hypot(
            p.x - person.host.position.x,
            p.z - person.host.position.z,
          );
        remaining = distance;
        if (distance < 0.012) {
          walkRoute.shift();
          gait.reset();
          if (!walkRoute.length) stopRoute();
        } else {
          dx = (p.x - person.host.position.x) / distance;
          dz = (p.z - person.host.position.z) / distance;
          const angle = Math.atan2(-dx, -dz);
          desired.yaw +=
            Math.atan2(
              Math.sin(angle - desired.yaw),
              Math.cos(angle - desired.yaw),
            ) * 0.035;
        }
      }
      const speed = cycle.root.visible ? 5.7 : keys.has("shift") ? 4.1 : 2.55;
      const p = gait.move(
        person.host.position.x,
        person.host.position.z,
        dx,
        dz,
        speed,
        dt,
        canWalk,
        remaining,
      );
      person.host.position.x = p.x;
      person.host.position.z = p.z;
      const oldYaw = person.host.rotation.y;
      animateGait(p.angle, p.distance, dt);
      const node = nodes.find((n) =>
        inHex(
          person.host.position.x - n.x,
          person.host.position.z - n.z,
          n.radius,
          0.25,
        ),
      );
      const arrived = node
        ? node.buildings.length
          ? node.id
          : "tribe-center"
        : selected;
      if (arrived && arrived !== selected) {
        focus(arrived, true);
        onSelect(arrived);
      }
      const m = models.get(selected),
        local = m
          ? {
              x: person.host.position.x - m.root.position.x,
              z: person.host.position.z - m.root.position.z,
            }
          : null;
      boatStatus(marina.near(person.host.position) ? "Board skiff" : "");
      const nextInside =
        local && node && !jump.airborne ? insideBuilding(local.x, local.z, node.buildings) : -1;
      if (nextInside >= 0) {
        enterBuilding(nextInside);
        return;
      }
      const groundY = floorAt(person.host.position.x, person.host.position.z);
      person.host.position.y = jump.step(groundY, dt);
      if (cycle.root.visible) {
        cycle.root.position.copy(person.host.position);
        cycle.root.rotation.y = person.host.rotation.y;
        const yawRate = (person.host.rotation.y - oldYaw) / Math.max(0.001, dt);
        const lean = reduced.matches
          ? 0
          : T.MathUtils.clamp(
              ((-yawRate * p.distance) / Math.max(0.001, dt)) * 0.012,
              -0.19,
              0.19,
            );
        cycle.root.rotation.z = T.MathUtils.damp(
          cycle.root.rotation.z,
          lean,
          9,
          dt,
        );
        person.host.rotation.z = cycle.root.rotation.z;
        cycle.roll(p.distance);
        person.host.position.y += 0.29;
        person.legs.forEach(
          (leg, i) =>
            (leg.rotation.x =
              -0.6 +
              (reduced.matches ? 0 : 0.29 * Math.sin(stride + i * Math.PI))),
        );
        person.arm.rotation.x = person.otherArm.rotation.x = -0.88;
      }
      footRing.position.set(
        person.host.position.x,
        groundY + 0.015,
        person.host.position.z,
      );
      const giver = m?.host ?? center.host;
      giver.getWorldPosition(hostPoint);
      const near = Math.hypot(person.host.position.x - hostPoint.x, person.host.position.z - hostPoint.z) < (nearHost ? 1.35 : 1.2);
      if (near !== nearHost) {
        nearHost = near;
        onNearHost(near);
      }
    }
    cameraUpdate(dt);
    if (landing && !selected && !inspected && !reduced.matches) {
      const t = T.MathUtils.smoothstep(now, landing.start, landing.start + landing.duration);
      mapCamera.zoom *= .69 + .31 * t;
      mapCamera.updateProjectionMatrix();
    }
    const showNeighbours = !!selected || (!cutaways && !inspected);
    neighbours.root.visible = showNeighbours;
    if (showNeighbours) {
      if (routesDirty) {
        neighbours.populate(list, nodes, bridges, plazaCenter);
        routesDirty = false;
      }
      const closest = neighbours.update(
        paused || reduced.matches ? 0 : dt,
        person.host.position,
        !!selected && !glide && !marina.sailing,
        !selected,
        selected === "tribe-center" ? glide : null,
      );
      if (nearbyResident?.id !== closest?.id) {
        nearbyResident = closest;
        onNeighbour(closest);
      }
    }
    if (neighbours.position) {
      bubblePosition.copy(neighbours.position).y += 1.10;
      project(labels.querySelector(".resident-pin"), bubblePosition, !!nearbyResident && !chatting);
    }
    if (mapSquare.root.visible) mapSquare.animate(time);
    if (center.root.visible) center.animate(time);
    waterfront.animate(time);
    if (swallows.root.visible) swallows.animate(time);
    marina.animate(time);
    for (const [id, m] of models) {
      m.root.visible = !inspected || inspected === id;
      if (!m.root.visible) continue;
      const distance = m.root.position.distanceTo(person.host.position),
        detailed = selected
          ? id === selected || distance < 11
          : id === surveyed;
      m.detail(detailed, !selected && cutaways && !surveyed);
      m.animate(time, selected ? nearHost && id === selected : active === id);
      const hostInReach =
        id === selected &&
        !glide &&
        !marina.sailing &&
        Math.hypot(
          person.host.position.x - m.root.position.x - m.host.position.x,
          person.host.position.z - m.root.position.z - m.host.position.z,
        ) < 4.1;
      if (hostInReach)
        m.host.rotation.y = Math.atan2(
          person.host.position.x - m.root.position.x - m.host.position.x,
          person.host.position.z - m.root.position.z - m.host.position.z,
        );
      if (selected)
        project(
          labels.querySelector(`[data-id="${CSS.escape(id)}"]`),
          m.host
            .getWorldPosition(new T.Vector3())
            .add(new T.Vector3(0, 1.06, 0)),
          hostInReach && view === "street",
        );
    }
    if (!selected && !landing) nameplates();
    project(
      labels.querySelector(".explorer-pin"),
      person.host.position.clone().add(new T.Vector3(0, 0.9, 0)),
      !!selected && view === "island",
    );
    const m = models.get(selected);
    for (let i = 0; i < 8; i++) {
      const b = m?.buildings[i];
      if (b)
        project(
          labels.querySelector(`[data-building="${i}"]`),
          b.getWorldPosition(new T.Vector3()).add(new T.Vector3(0, 2.6, 0)),
          inside < 0 && view === "island",
        );
    }
    animateCoin(now);
    renderer.render(scene, camera);
    if (firstFrame) {
      firstFrame = false;
      onFirstFrame();
    }
  }
  resize();
  frame = requestAnimationFrame(tick);
  function disposeGeometry(root: T.Object3D) {
    root.traverse((o: any) => {
      o.geometry?.dispose();
      if (o.isLineSegments || o.isLine || o.material?.map)
        o.material?.dispose();
    });
  }
  return {
    update,
    tossCoin,
    startGlide,
    landGlider,
    setArrivalLanding(value: typeof landing) {
      landing = value;
      lastLabelPose = "";
    },
    talkToNeighbour,
    endChat,
    phoneLocation,
    phoneDirections,
    followPhoneRoute,
    setPhoneOpen(value: boolean) {
      phoneOpen = value;
      release();
    },
    focus,
    hover,
    path,
    visitBuilding,
    rideLift,
    hasJetty: (id: string) => !!marina.landing(id),
    walkToJetty,
    useBoat,
    leaveBuilding,
    travel,
    setView,
    jump: jumpNow,
    toggleBicycle,
    cancelWalk: stopRoute,
    survey,
    setObscured(value: boolean) {
      if (value) {
        release();
        leaveNeighbours();
      }
      obscured = value;
    },
    setCutaways(value: boolean) {
      cutaways = value;
      cameraUpdate();
    },
    move(x: number, y: number) {
      if (x || y) stopRoute();
      stick = { x, y };
    },
    outfit(color: string) {
      person.host.traverse((o: any) => {
        if (o.userData.outfit) o.material = mini.mat(color);
        if (o.userData.jacket) {
          const pigment = new T.Color(color),
            attr = o.geometry.getAttribute("color");
          for (let i = 0; i < attr.count; i++)
            attr.setXYZ(i, pigment.r, pigment.g, pigment.b);
          attr.needsUpdate = true;
        }
      });
    },
    zoom,
    rotate(direction: number) {
      if (inspected) orbitIsland((direction * Math.PI) / 4);
      else desired.yaw += (direction * Math.PI) / 4;
    },
    resetAngle() {
      desired.yaw = 0.2;
      desired.tilt = view === "street" ? 0.32 : 0.82;
      desired.distance = 4.8;
    },
    recenter() {
      survey("");
      focus("");
      fit();
    },
    pause(value: boolean) {
      paused = value;
    },
    snapshot() {
      renderer.render(interior?.scene ?? scene, camera);
      return canvasPng(canvas)
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("pointerdown", pointerDown);
      canvas.removeEventListener("pointermove", pointerMove);
      canvas.removeEventListener("pointerup", pointerUp);
      canvas.removeEventListener("pointercancel", cancel);
      canvas.removeEventListener("wheel", wheel);
      window.removeEventListener("keydown", keyboard);
      window.removeEventListener("keyup", keyup);
      window.removeEventListener("blur", release);
      document.removeEventListener("visibilitychange", visibility);
      if (interior) {
        scene.add(explorer);
        interior.dispose();
      }

      sail.material.dispose();
      swallows.root.material.dispose();
      waterfront.dispose();
      disposeGeometry(scene);
      mini.dispose();
      renderer.dispose();
    },
  };
}
