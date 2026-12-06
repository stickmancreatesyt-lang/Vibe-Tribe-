import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const painted = new T.MeshLambertMaterial({
  vertexColors: true,
  flatShading: true,
});
// A narrow back-face shell inks rounded silhouettes. Box seams use edge lines.
const inkOutline = new T.ShaderMaterial({
  side: T.BackSide,
  vertexShader: `
    void main(){
      vec4 viewPosition=modelViewMatrix*vec4(position,1.);
      vec3 direction=normalize(normalMatrix*normal);
      viewPosition.xyz+=direction*.023;
      gl_Position=projectionMatrix*viewPosition;
    }
  `,
  fragmentShader: `void main(){gl_FragColor=vec4(.14,.115,.105,1.);}`,
});
// Merge static furniture by material while keeping each building selectable.
export function batch(group: T.Group, illustrated = false) {
  group.updateMatrixWorld(true);
  const inverse = group.matrixWorld.clone().invert(),
    meshes = new Map<T.Material, T.BufferGeometry[]>(),
    lines: T.BufferGeometry[] = [];
  const remove: T.Object3D[] = [];
  group.traverse((o: any) => {
    if (!o.isMesh && !o.isLineSegments) return;
    let geometry = o.geometry
      .clone()
      .applyMatrix4(new T.Matrix4().multiplyMatrices(inverse, o.matrixWorld));
    if (!o.isLineSegments && geometry.index) {
      const expanded = geometry.toNonIndexed();
      geometry.dispose();
      geometry = expanded;
    }
    if (o.isLineSegments) lines.push(geometry);
    else {
      let material = o.material;
      // The ink shells share geometry with their painted clothing. Their solid
      // material ignores vertex tint, so normalize it before merging the shells.
      if (material.isMeshBasicMaterial && !material.vertexColors)
        geometry.deleteAttribute("color");
      if (
        material.isMeshLambertMaterial &&
        !material.map &&
        !material.vertexColors
      ) {
        const count = geometry.getAttribute("position").count;
        const colors = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) material.color.toArray(colors, i * 3);
        geometry.setAttribute("color", new T.BufferAttribute(colors, 3));
        material = painted;
      }
      const list = meshes.get(material) || [];
      list.push(geometry);
      meshes.set(material, list);
    }
    remove.push(o);
  });
  for (const o of remove) {
    o.removeFromParent();
    (o as T.Mesh).geometry.dispose();
    if ((o as T.LineSegments).isLineSegments)
      (o as T.LineSegments).material instanceof T.Material &&
        ((o as T.LineSegments).material as T.Material).dispose();
  }
  for (const [material, geometries] of meshes) {
    const merged = mergeGeometries(geometries, false);
    if (merged) {
      const mesh = new T.Mesh(merged, material);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
      if (illustrated && (material === painted || material.userData.ink)) {
        const outline = new T.Mesh(merged, inkOutline);
        outline.raycast = () => {};
        group.add(outline);
      }
    }
    geometries.forEach((g) => g.dispose());
  }
  if (lines.length) {
    const merged = mergeGeometries(lines, false);
    if (merged)
      group.add(
        new T.LineSegments(
          merged,
          new T.LineBasicMaterial({
            color: illustrated ? "#352d38" : "#3e4945",
            transparent: true,
            opacity: illustrated ? 0.91 : 0.67,
          }),
        ),
      );
    lines.forEach((g) => g.dispose());
  }
}
