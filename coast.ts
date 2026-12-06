import * as T from "three";
import { MarchingCubes } from "three/addons/objects/MarchingCubes.js";

// A single continuous surface gives each bank a scalloped profile and a flat,
// shaded underside. Instances reuse these three shapes across the cloud layer.
function cumulus(variant: number, material: T.Material) {
  const grid = new MarchingCubes(28, material, false, false, 6400);
  const lobes = [
    [-0.33, -0.07, 0.02, 0.46, 0.24, 0.39],
    [0.27, -0.07, 0.03, 0.46, 0.23, 0.33],
    [-0.16, 0.1 + 0.06 * variant, -0.02, 0.32, 0.31, 0.32],
    [0.16, 0.05, -0.11, 0.29, 0.28 + 0.04 * variant, 0.26],
    [-0.42, -0.03, 0.15, 0.23, 0.21, 0.21],
    [0.5, -0.09, 0.06, 0.21, 0.16, 0.24],
    [0.02, -0.04, 0.23, 0.29, 0.21, 0.24],
  ];
  grid.isolation = 0;
  for (let z = 0; z < grid.size; z++)
    for (let y = 0; y < grid.size; y++)
      for (let x = 0; x < grid.size; x++) {
        const px = (2 * x) / grid.size - 1,
          py = (2 * y) / grid.size - 1,
          pz = (2 * z) / grid.size - 1;
        let density = -4;
        for (const [cx, cy, cz, rx, ry, rz] of lobes) {
          const d =
            1 - Math.hypot((px - cx) / rx, (py - cy) / ry, (pz - cz) / rz);
          const k = Math.max(0.28 - Math.abs(d - density), 0);
          density = Math.max(d, density) + ((k * k) / 0.28) * 0.25;
        }
        grid.setCell(x, y, z, density);
      }
  grid.update();
  const geometry = new T.BufferGeometry();
  const positions = grid.positionArray.slice(0, grid.count * 3);
  geometry.setAttribute("position", new T.BufferAttribute(positions, 3));
  const normals = new T.BufferAttribute(
    grid.normalArray.slice(0, grid.count * 3),
    3,
  );
  geometry.setAttribute("normal", normals);
  const colors = new Float32Array(positions.length);
  const shadow = new T.Color("#a9b6d1"),
    shade = new T.Color("#d5d6e4"),
    sunlit = new T.Color("#fff6e3");
  const color = new T.Color(),
    normal = new T.Vector3(),
    sun = new T.Vector3(-0.5, 0.84, 0.34).normalize();
  for (let i = 0; i < normals.count; i++) {
    normal.fromBufferAttribute(normals, i).normalize();
    const light = normal.dot(sun);
    color.copy(shadow).lerp(shade, T.MathUtils.smoothstep(light, -0.75, 0.2));
    color.lerp(sunlit, T.MathUtils.smoothstep(light, -0.08, 0.77));
    color.toArray(colors, 3 * i);
  }
  geometry.setAttribute("color", new T.BufferAttribute(colors, 3));
  geometry.computeBoundingSphere();
  grid.geometry.dispose();
  return geometry;
}

export function cloudscape() {
  const scenery = new T.Group(),
    horizon = new T.Group(),
    near = new T.Group();
  const drift = { value: 0 };
  const veil = new T.ShaderMaterial({
    uniforms: { drift },
    vertexShader: `varying vec2 field;
      void main(){vec4 p=modelMatrix*vec4(position,1.);field=p.xz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader: `varying vec2 field; uniform float drift;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
      float clouds(vec2 p){return .55*noise(p)+.25*noise(p*2.16+7.)+.14*noise(p*4.65+11.)+.06*noise(p*9.4);}
      void main(){vec2 p=field*vec2(.025,.05)+vec2(drift*.003,drift*.001);
        float n=clouds(p);
        vec3 c=mix(vec3(.64,.79,.88),vec3(.77,.81,.91),smoothstep(.20,.64,n));
        c=mix(c,vec3(.90,.89,.93),smoothstep(.50,.66,n));
        c=mix(c,vec3(.99,.96,.90),smoothstep(.62,.75,n));
        gl_FragColor=vec4(c,1.);}`,
    depthWrite: false,
  });
  const deck = new T.Mesh(new T.PlaneGeometry(540, 540), veil);
  deck.rotation.x = -Math.PI / 2;
  deck.position.y = -12;
  scenery.add(deck, near, horizon);
  const material = new T.MeshBasicMaterial({ vertexColors: true, fog: true });
  const shapes = [0, 1, 2].map((variant) => cumulus(variant, material));
  const instances: T.InstancedMesh[] = [];
  const pose = new T.Object3D();
  function form(parent: T.Group, far: boolean) {
    for (let type = 0; type < shapes.length; type++) {
      const mesh = new T.InstancedMesh(shapes[type], material, far ? 8 : 12);
      for (let j = 0; j < mesh.count; j++) {
        const i = j * 3 + type,
          angle = i * 2.399963;
        const radius = far ? 88 + (i % 4) * 7 : Math.sqrt(i + 0.3) * 12.7;
        pose.position.set(
          Math.sin(angle) * radius,
          far ? 2 + (i % 5) : -6.8 - (i % 4) * 0.48,
          Math.cos(angle) * radius,
        );
        const size = (far ? 10 : 5.8) + 1.23 * ((i * 7) % 5);
        pose.scale.set(
          size * 1.47,
          size * (far ? 0.81 : 0.65),
          size * (0.79 + (i % 3) * 0.1),
        );
        pose.rotation.y = 0.42 * Math.sin(i * 1.4) + 0.48;
        pose.updateMatrix();
        mesh.setMatrixAt(j, pose.matrix);
      }
      mesh.computeBoundingSphere();
      mesh.raycast = () => {};
      parent.add(mesh);
      instances.push(mesh);
    }
  }
  form(near, false);
  form(horizon, true);
  return {
    scenery,
    horizon,
    animate(time: number) {
      drift.value = time;
      near.position.set(
        Math.sin(time * 0.02) * 1.7,
        Math.sin(time * 0.035) * 0.12,
        Math.cos(time * 0.019) * 0.7,
      );
      horizon.rotation.y = Math.sin(time * 0.009) * 0.024;
    },
    dispose() {
      instances.forEach((mesh) => mesh.dispose());
      shapes.forEach((shape) => shape.dispose());
      material.dispose();
      deck.geometry.dispose();
      veil.dispose();
    },
  };
}
