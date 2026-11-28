import { AfterViewInit, Component, ElementRef, Input, OnDestroy, ViewChild } from '@angular/core';

@Component({
  selector: 'orb-lottie',
  standalone: true,
  template: `
    <div class="player" [attr.aria-label]="label">
      <canvas #canvas></canvas>
      @if (!loaded) {
        <div class="placeholder" aria-hidden="true"><span>✳</span><small>{{ label }}</small></div>
      }
    </div>
  `,
  styles: [`
    :host{display:block;width:100%;max-width:150px;aspect-ratio:1}
    .player{width:100%;height:100%;position:relative;border:1px solid rgba(242,197,129,.18);border-radius:16px;background:rgba(242,197,129,.035);overflow:hidden}
    canvas{width:100%;height:100%;display:block}
    .placeholder{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;color:#F2C581;background:radial-gradient(circle,rgba(242,197,129,.09),transparent 68%)}
    .placeholder span{font-size:32px;opacity:.75}.placeholder small{font:8px Inter,Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase;opacity:.65;text-align:center;padding:0 8px}
  `]
})
export class LottiePlayerComponent implements AfterViewInit, OnDestroy {
  @Input({ required: true }) src = '';
  @Input() label = 'Orbyntra animation';
  @ViewChild('canvas', { static: true }) canvas!: ElementRef<HTMLCanvasElement>;
  loaded = false;
  private observer?: IntersectionObserver;
  private player: { play(): unknown; pause(): unknown; destroy(): void } | null = null;
  private loading = false;

  ngAfterViewInit(): void {
    this.observer = new IntersectionObserver((entries) => {
      const visible = entries.some((entry) => entry.isIntersecting);
      if (visible) void this.load();
      else this.player?.pause();
    }, { threshold: 0.15 });
    this.observer.observe(this.canvas.nativeElement);
  }

  private async load(): Promise<void> {
    if (this.loading || this.player) { this.player?.play(); return; }
    this.loading = true;
    try {
      const response = await fetch(this.src, { method: 'HEAD' });
      if (!response.ok) return;
      const { DotLottie } = await import('@lottiefiles/dotlottie-web');
      this.player = new DotLottie({ canvas: this.canvas.nativeElement, src: this.src, autoplay: true, loop: true });
      this.loaded = true;
    } catch {
      this.loaded = false;
    } finally {
      this.loading = false;
    }
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    this.player?.destroy();
  }
}