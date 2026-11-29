import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import * as THREE from 'three';

@Component({
  selector: 'orb-globe',
  standalone: true,
  template: `
    <div #host class="globe-host" aria-label="Interactive dotted globe centred on Bengaluru">
      <div class="city-tooltip" [class.visible]="tooltipCity" [style.left.px]="tooltipX" [style.top.px]="tooltipY" role="status" aria-live="polite">
        <strong>{{ tooltipCity }}</strong><span>Connected from Bengaluru</span>
      </div>
    </div>
  `,
  styles: [':host{display:block;position:absolute;inset:0;z-index:1;touch-action:pan-y}.globe-host{width:100%;height:100%;touch-action:pan-y;position:relative}.city-tooltip{position:absolute;z-index:5;pointer-events:none;opacity:0;transform:translate(12px,12px) translateY(5px);transition:opacity .2s ease,transform .2s ease;padding:9px 12px;border:1px solid rgba(242,197,129,.45);border-radius:10px;background:rgba(0,0,0,.9);box-shadow:0 8px 28px rgba(0,0,0,.4);white-space:nowrap}.city-tooltip.visible{opacity:1;transform:translate(12px,12px)}.city-tooltip strong,.city-tooltip span{display:block}.city-tooltip strong{font:600 11px Inter,Arial,sans-serif;color:#F2C581}.city-tooltip span{font:9px Inter,Arial,sans-serif;color:rgba(242,197,129,.7);margin-top:3px}.globe-host.globe-unavailable:after{content:"";position:absolute;left:50%;top:50%;width:min(76%,430px);aspect-ratio:1;transform:translate(-50%,-50%);border:1px solid rgba(242,197,129,.28);border-radius:50%;background:repeating-radial-gradient(circle,transparent 0 22px,rgba(242,197,129,.12) 23px 24px),radial-gradient(circle,rgba(242,197,129,.07),transparent 70%);box-shadow:0 0 70px rgba(242,197,129,.08),inset 0 0 60px rgba(242,197,129,.06)}']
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
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2();
  private cityMarkers: THREE.Mesh[] = [];
  private arcMaterials: THREE.LineDashedMaterial[] = [];
  tooltipCity = '';
  tooltipX = 0;
  tooltipY = 0;
  private pulseRing?: THREE.Mesh;
  private lastX = 0;
  private lastY = 0;
  private readonly reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  ngAfterViewInit(): void {
    try {
      const element = this.host.nativeElement;
      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
      this.camera.position.z = 5.2;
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
    const radius = 1.55;
    // Simplified Natural-Earth-style continent outlines, sampled into a dotted land surface.
    const landmasses: number[][][] = [
      [[-168,72],[-145,70],[-130,55],[-124,48],[-128,40],[-117,32],[-108,23],[-97,17],[-88,16],[-82,25],[-80,32],[-70,44],[-60,52],[-62,60],[-80,68],[-105,73],[-130,72]],
      [[-81,12],[-72,10],[-62,5],[-50,-2],[-43,-14],[-48,-25],[-55,-36],[-67,-55],[-74,-42],[-77,-25],[-80,-8]],
      [[-11,72],[5,71],[20,65],[33,60],[40,52],[30,45],[18,38],[5,36],[-7,43],[-12,55]],
      [[-17,36],[3,37],[20,32],[33,20],[42,5],[40,-12],[30,-30],[18,-35],[5,-34],[-2,-20],[-9,-3],[-16,15]],
      [[30,70],[55,72],[85,72],[115,65],[145,58],[165,50],[150,42],[135,35],[125,22],[112,8],[100,5],[90,20],[78,8],[65,22],[52,28],[42,40],[30,52]],
      [[112,-11],[130,-10],[145,-17],[154,-28],[145,-39],[130,-43],[115,-34],[112,-22]],
      [[47,-13],[51,-15],[50,-25],[46,-24]],
      [[-8,58],[-5,58],[-4,51],[-7,50]]
    ];
    const insidePolygon = (lon: number, lat: number, polygon: number[][]): boolean => {
      let inside = false;
      for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        const [xi, yi] = polygon[i];
        const [xj, yj] = polygon[j];
        const crosses = ((yi > lat) !== (yj > lat)) &&
          (lon < ((xj - xi) * (lat - yi)) / ((yj - yi) || 0.000001) + xi);
        if (crosses) inside = !inside;
      }
      return inside;
    };
    for (let lat = -58; lat <= 78; lat += 2.35) {
      const rowOffset = (Math.round((lat + 58) / 2.35) % 2) * 1.15;
      for (let lon = -179; lon <= 179; lon += 2.3) {
        const sampleLon = lon + rowOffset;
        if (!landmasses.some((polygon) => insidePolygon(sampleLon, lat, polygon))) continue;
        const latRad = THREE.MathUtils.degToRad(lat);
        const lonRad = THREE.MathUtils.degToRad(sampleLon);
        points.push(new THREE.Vector3(
          Math.cos(latRad) * Math.sin(lonRad) * radius,
          Math.sin(latRad) * radius,
          Math.cos(latRad) * Math.cos(lonRad) * radius
        ));
      }
    }
    const pointGeometry = new THREE.BufferGeometry().setFromPoints(points);
    const pointMaterial = new THREE.PointsMaterial({ color: 0xF2C581, size: 0.022, transparent: true, opacity: 0.9, sizeAttenuation: true });
    this.group.add(new THREE.Points(pointGeometry, pointMaterial));

    const wire = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 0.992, 48, 32),
      new THREE.MeshBasicMaterial({ color: 0xF2C581, wireframe: true, transparent: true, opacity: 0.025 })
    );
    this.group.add(wire);

    const toSphere = (latitude: number, longitude: number): THREE.Vector3 => {
      const lat = THREE.MathUtils.degToRad(latitude);
      const lon = THREE.MathUtils.degToRad(longitude);
      return new THREE.Vector3(Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)).multiplyScalar(radius);
    };
    const origin = toSphere(12.9716, 77.5946);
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
    this.pulseRing = new THREE.Mesh(new THREE.RingGeometry(0.095, 0.12, 40), new THREE.MeshBasicMaterial({ color: 0xF2C581, side: THREE.DoubleSide, transparent: true, opacity: 0.55 }));
    this.pulseRing.position.copy(origin.clone().multiplyScalar(1.012));
    this.pulseRing.lookAt(origin.clone().multiplyScalar(2));
    this.group.add(this.pulseRing);

    const targets = [
      { city: 'Dubai', lat: 25.2048, lon: 55.2708 }, { city: 'Riyadh', lat: 24.7136, lon: 46.6753 },
      { city: 'London', lat: 51.5072, lon: -0.1276 }, { city: 'Frankfurt', lat: 50.1109, lon: 8.6821 },
      { city: 'Amsterdam', lat: 52.3676, lon: 4.9041 }, { city: 'New York', lat: 40.7128, lon: -74.0060 },
      { city: 'San Francisco', lat: 37.7749, lon: -122.4194 }, { city: 'Toronto', lat: 43.6532, lon: -79.3832 },
      { city: 'São Paulo', lat: -23.5505, lon: -46.6333 }, { city: 'Johannesburg', lat: -26.2041, lon: 28.0473 },
      { city: 'Singapore', lat: 1.3521, lon: 103.8198 }, { city: 'Tokyo', lat: 35.6762, lon: 139.6503 },
      { city: 'Sydney', lat: -33.8688, lon: 151.2093 }
    ];
    for (const target of targets) {
      const end = toSphere(target.lat, target.lon);
      const mid = origin.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(radius * 1.24);
      const curve = new THREE.QuadraticBezierCurve3(origin, mid, end);
      const arcMaterial = new THREE.LineDashedMaterial({ color: 0xF2C581, dashSize: 0.045, gapSize: 0.055, transparent: true, opacity: 0.62 });
      const arc = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(48)), arcMaterial);
      arc.computeLineDistances();
      this.arcMaterials.push(arcMaterial);
      this.group.add(arc);
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), new THREE.MeshBasicMaterial({ color: 0xF2C581 }));
      dot.position.copy(end);
      dot.userData['city'] = target.city;
      this.cityMarkers.push(dot);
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
    this.host.nativeElement.setPointerCapture?.(event.pointerId);
    this.tooltipCity = '';
  };
  private readonly onPointerMove = (event: PointerEvent): void => {
    if (!this.dragging || !this.group) {
      const rect = this.host.nativeElement.getBoundingClientRect();
      this.pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
      this.raycaster.setFromCamera(this.pointer, this.camera!);
      const hit = this.raycaster.intersectObjects(this.cityMarkers, false)[0]?.object as THREE.Mesh | undefined;
      this.tooltipCity = hit ? String(hit.userData['city']) : '';
      this.tooltipX = Math.min(Math.max(8, event.clientX - rect.left), Math.max(8, rect.width - 190));
      this.tooltipY = Math.min(Math.max(8, event.clientY - rect.top), Math.max(8, rect.height - 58));
      this.host.nativeElement.style.cursor = hit ? 'help' : 'grab';
      return;
    }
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
    if (!this.reducedMotion) this.arcMaterials.forEach((material, index) => { material.opacity = 0.38 + (Math.sin(performance.now() * 0.0015 + index * 0.42) + 1) * 0.14; });
    if (this.pulseRing && !this.reducedMotion) {
      const pulse = 1 + (Math.sin(performance.now() * 0.0018) + 1) * 0.28;
      this.pulseRing.scale.setScalar(pulse);
      (this.pulseRing.material as THREE.MeshBasicMaterial).opacity = 0.18 + (Math.sin(performance.now() * 0.0018) + 1) * 0.16;
    }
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