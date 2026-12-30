// Only the parts of three.js that src/blocks.js and src/particles.js use. Rebuild with:
// npx esbuild vendor/three.entry.js --bundle --minify --format=iife --global-name=THREE --legal-comments=inline --outfile=vendor/three.custom.min.js
export {
  WebGLRenderer, WebGLRenderTarget, Scene, PerspectiveCamera, OrthographicCamera, Group, Mesh, InstancedMesh, Points, LineSegments,
  MeshStandardMaterial, MeshBasicMaterial, ShaderMaterial, LineBasicMaterial, SpriteMaterial, Sprite,
  BoxGeometry, CylinderGeometry, SphereGeometry, PlaneGeometry, ExtrudeGeometry, EdgesGeometry, BufferGeometry,
  BufferAttribute, InstancedBufferAttribute, DynamicDrawUsage, Shape, Color, Vector2, Vector3, Quaternion, Matrix4, Object3D,
  FogExp2, CanvasTexture, PMREMGenerator, DirectionalLight, HalfFloatType, LinearFilter, PCFSoftShadowMap,
  AdditiveBlending, DoubleSide, BackSide, ACESFilmicToneMapping, SRGBColorSpace
} from 'three';
export { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
