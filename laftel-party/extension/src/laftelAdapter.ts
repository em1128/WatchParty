
class LaftelAdapter {
  private video: HTMLVideoElement | null = null;

  private ensureVideo() {
    if (!this.video || !this.video.isConnected) {
      this.video = document.querySelector('video');
    }
  }

  getTime(): number {
    this.ensureVideo();
    return this.video ? this.video.currentTime : 0;
  }
  setTime(sec: number): void {
    this.ensureVideo();
    if (this.video) this.video.currentTime = sec;
  }
  play(): Promise<void> | void {
    this.ensureVideo();
    return this.video?.play();
  }
  pause(): void {
    this.ensureVideo();
    this.video?.pause();
  }
  isPaused(): boolean {
    this.ensureVideo();
    return this.video ? this.video.paused : true;
  }

  attachObservers(onEvent: (e: { type: 'play' | 'pause' | 'seeked'; t?: number }) => void): void {
    this.ensureVideo();
    if (!this.video) return;

    this.video.addEventListener('play', () => onEvent({ type: 'play' }));
    this.video.addEventListener('pause', () => onEvent({ type: 'pause' }));
    this.video.addEventListener('seeked', () => onEvent({ type: 'seeked', t: this.video!.currentTime }));

    const mo = new MutationObserver(() => this.ensureVideo());
    mo.observe(document.documentElement, { childList: true, subtree: true });
  }
}

// 전역에 바인딩
window.LaftelAdapter = LaftelAdapter;
export {}; // TS가 이 파일을 모듈로 간주하지 않도록 빈 export는 보통 안 넣지만,
// 만약 경고가 뜬다면 이 줄을 삭제하고 그대로 두세요.
