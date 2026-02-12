import * as THREE from 'three';
import gsap from 'gsap';

type SceneObject = {
  id: string;
  position: [number, number, number];
  state: 'active' | 'inactive';
  isTouched?: boolean; // Новое поле для touch-фидбека
};

export class SceneCore {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  objects: Map<string, THREE.Mesh>;
  private resizeObserver: ResizeObserver | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(75, canvas.clientWidth / canvas.clientHeight, 0.1, 1000);
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.objects = new Map();
    this.camera.position.z = 15;
    this.addLighting();
    this.setupResizeObserver(canvas);
  }

  private addLighting() {
    const light = new THREE.DirectionalLight(0xffffff, 1);
    light.position.set(5, 5, 5);
    this.scene.add(light);
    this.scene.add(new THREE.AmbientLight(0x404040));
  }

  addObject(obj: SceneObject) {
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshPhongMaterial({ 
      color: obj.state === 'active' ? 0xffaa00 : 0x00aaff,
      transparent: true,
      opacity: 1
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...obj.position);
    mesh.userData = { id: obj.id };
    this.scene.add(mesh);
    this.objects.set(obj.id, mesh);
  }

  updateObject(obj: SceneObject) {
    const mesh = this.objects.get(obj.id);
    if (!mesh) return;

    const material = mesh.material as THREE.MeshPhongMaterial;
    
    // GSAP анимация цвета
    gsap.to(material.color, {
      r: obj.state === 'active' ? 1 : 0,
      g: obj.state === 'active' ? 0.67 : 0.67,
      b: obj.state === 'active' ? 0 : 1,
      duration: 0.3
    });
    
    // GSAP анимация масштаба с "упругим" эффектом
    gsap.to(mesh.scale, {
      x: obj.state === 'active' ? 1.5 : 1,
      y: obj.state === 'active' ? 1.5 : 1,
      z: obj.state === 'active' ? 1.5 : 1,
      duration: 0.5,
      ease: "back.out(1.5)"
    });

    // Touch feedback (лёгкая пульсация)
    if (obj.isTouched) {
      gsap.to(material, {
        opacity: 0.8,
        duration: 0.1,
        yoyo: true,
        repeat: 1
      });
    }
  }

  moveObject(objId: string, newPosition: [number, number, number]) {
    const mesh = this.objects.get(objId);
    if (!mesh) return;
    
    gsap.to(mesh.position, {
      x: newPosition[0],
      y: newPosition[1],
      z: newPosition[2],
      duration: 1,
      ease: "power2.out"
    });
  }

  private setupResizeObserver(canvas: HTMLCanvasElement) {
    this.resizeObserver = new ResizeObserver(() => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(width, height, false);
      this.render();
    });
    this.resizeObserver.observe(canvas);
  }

  cleanup() {
    this.resizeObserver?.disconnect();
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }
}
