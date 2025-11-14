// Importações principais
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// Renderizador
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0x000000);
renderer.setPixelRatio(window.devicePixelRatio);
document.body.appendChild(renderer.domElement);

// Cena
const scene = new THREE.Scene();

// Câmera
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 2000);
camera.position.set(10, 8, 15);

// Controles de órbita
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;

// Luzes
scene.add(new THREE.AmbientLight(0xffffff, 0.6));
const spotLight = new THREE.SpotLight(0xffffff, 2, 100, Math.PI / 4, 0.3);
spotLight.position.set(15, 40, 25);
spotLight.castShadow = true;
scene.add(spotLight);

// Chão
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(50, 50).rotateX(-Math.PI / 2),
  new THREE.MeshStandardMaterial({ color: 0x333333 })
);
scene.add(ground);

// Carregando modelo GLTF
const loader = new GLTFLoader().setPath('./diego-gltf/arquivo13,11/');
loader.load(
  'scene.gltf',
  (gltf) => {
    const model = gltf.scene;
    model.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    model.scale.set(0.5, 0.5, 0.5);
    scene.add(model);

    // Centraliza e ajusta câmera
    const box = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3();
    box.getSize(size);
    const center = new THREE.Vector3();
    box.getCenter(center);


    const maxDim = Math.max(size.x, size.y, size.z);
    const fov = camera.fov * (Math.PI / 180);
    let cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2)) * 1.5;

    camera.position.set(center.x + cameraZ, center.y + maxDim * 0.4, center.z + cameraZ);
    camera.lookAt(center);

    controls.target.copy(center);
    controls.update();
  },
  undefined,
  (error) => {
    console.error('Erro ao carregar modelo:', error);
  }
);

// Atualiza ao redimensionar
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Loop de animação
function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();
