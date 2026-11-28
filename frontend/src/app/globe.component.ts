import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import * as THREE from 'three';

@Component({
  selector: 'orb-globe',
  standalone: true,
  template: '<div #host class="globe-host" aria-label="Interactive dotted globe centred on Bengaluru"></div>',
  styles: [':host{display:block;position:absolute;inset:0;z-index:1;touch-action:pan-y}.globe-host{width:100%;height:100%;touch-action:pan-y}']
})
export class GlobeComponent implements AfterViewInit, OnDestroy {
  @ViewChild('host', { static: true }) host!: ElementRef<HTMLDivElement>;
  private renderer?: THREE.WebGLRenderer;
  private scene?: THREE.Scene;
  private camera?: THREE.PerspectiveCamera;
  private group?: THREE.Group;
  private frame = 0;
  private observer?: ResizeObserver;
  private dragging = false;
  private lastX = 0;
  private lastY = 0;
  private readonly reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  ngAfterViewInit(): void {
    try {
      const element = this.host.nativeElement;
      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
      this.camera.position.z = 4.2;
      this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(element.clientWidth, element.clientHeight);
      this.renderer.setClearColor(0x000000, 0);
      element.appendChild(this.renderer.domElement);
      this.group = new THREE.Group();
      this.scene.add(this.group);
      this.addGlobe();
      this.bindPointer(element);
      this.observer = new ResizeObserver(() => this.resize());
      this.observer.observe(element);
      this.animate();
    } catch {
      this.host.nativeElement.classList.add('globe-unavailable');
    }
  }

  private addGlobe(): void {
    if (!this.group) return;
    const points: THREE.Vector3[] = [];
    const count = 1800;
    const radius = 1.55;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const ring = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;
      points.push(new THREE.Vector3(Math.cos(theta) * ring * radius, y * radius, Math.sin(theta) * ring * radius));
    }
    const pointGeometry = new THREE.BufferGeometry().setFromPoints(points);
    const pointMaterial = new THREE.PointsMaterial({ color: 0xF2C581, size: 0.018, transparent: true, opacity: 0.82, sizeAttenuation: true });
    this.group.add(new THREE.Points(pointGeometry, pointMaterial));

    const wire = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 0.985, 28, 20),
      new THREE.MeshBasicMaterial({ color: 0xF2C581, wireframe: true, transparent: true, opacity: 0.075 })
    );
    this.group.add(wire);

    const origin = new THREE.Vector3(0.62, -0.2, 1.38).normalize().multiplyScalar(radius);
    const marker = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xF2C581 })
    );
    marker.position.copy(origin);
    this.group.add(marker);
    const halo = new THREE.Mesh(
      new THREE.RingGeometry(0.065, 0.09, 32),
      new THREE.MeshBasicMaterial({ color: 0xF2C581, side: THREE.DoubleSide, transparent: true, opacity: 0.7 })
    );
    halo.position.copy(origin.clone().multiplyScalar(1.008));
    halo.lookAt(origin.clone().multiplyScalar(2));
    this.group.add(halo);

    const targets = [
      new THREE.Vector3(-1.15, 0.85, 0.72), new THREE.Vector3(1.2, 0.95, 0.42),
      new THREE.Vector3(1.3, -0.55, 0.55), new THREE.Vector3(-0.9, -0.85, 0.8),
      new THREE.Vector3(0.3, 1.25, -0.7)
    ];
    for (const target of targets) {
      const end = target.normalize().multiplyScalar(radius);
      const mid = origin.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(radius * 1.24);
      const curve = new THREE.QuadraticBezierCurve3(origin, mid, end);
      const arc = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(curve.getPoints(48)),
        new THREE.LineDashedMaterial({ color: 0xF2C581, dashSize: 0.045, gapSize: 0.055, transparent: true, opacity: 0.62 })
      );
      arc.computeLineDistances();
      this.group.add(arc);
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), new THREE.MeshBasicMaterial({ color: 0xF2C581 }));
      dot.position.copy(end);
      this.group.add(dot);
    }
  }

  private bindPointer(element: HTMLDivElement): void {
    element.addEventListener('pointerdown', this.onPointerDown);
    element.addEventListener('pointermove', this.onPointerMove);
    element.addEventListener('pointerup', this.onPointerUp);
    element.addEventListener('pointercancel', this.onPointerUp);
    element.addEventListener('pointerleave', this.onPointerUp);
  }
  private readonly onPointerDown = (event: PointerEvent): void => {
    this.dragging = true; this.lastX = event.clientX; this.lastY = event.clientY;
  };
  private readonly onPointerMove = (event: PointerEvent): void => {
    if (!this.dragging || !this.group) return;
    const dx = event.clientX - this.lastX;
    const dy = event.clientY - this.lastY;
    this.group.rotation.y += dx * 0.006;
    this.group.rotation.x = THREE.MathUtils.clamp(this.group.rotation.x + dy * 0.004, -0.65, 0.65);
    this.lastX = event.clientX; this.lastY = event.clientY;
  };
  private readonly onPointerUp = (): void => { this.dragging = false; };

  private resize(): void {
    if (!this.renderer || !this.camera) return;
    const { clientWidth, clientHeight } = this.host.nativeElement;
    if (!clientWidth || !clientHeight) return;
    this.camera.aspect = clientWidth / clientHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(clientWidth, clientHeight);
  }
  private animate = (): void => {
    this.frame = requestAnimationFrame(this.animate);
    if (this.group && !this.dragging && !this.reducedMotion) this.group.rotation.y += 0.0008;
    if (this.renderer && this.scene && this.camera) this.renderer.render(this.scene, this.camera);
  };

  ngOnDestroy(): void {
    cancelAnimationFrame(this.frame);
    this.observer?.disconnect();
    const element = this.host?.nativeElement;
    if (element) {
      element.removeEventListener('pointerdown', this.onPointerDown);
      element.removeEventListener('pointermove', this.onPointerMove);
      element.removeEventListener('pointerup', this.onPointerUp);
      element.removeEventListener('pointercancel', this.onPointerUp);
      element.removeEventListener('pointerleave', this.onPointerUp);
    }
    this.scene?.traverse((object) => {
      if (object instanceof THREE.Mesh || object instanceof THREE.Points || object instanceof THREE.Line) {
        object.geometry.dispose();
        const material = object.material;
        if (Array.isArray(material)) material.forEach((item) => item.dispose()); else material.dispose();
      }
    });
    this.renderer?.dispose();
  }
}