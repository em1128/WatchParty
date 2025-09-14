// 이 파일은 타입 선언만 하고, JS 출력이 없습니다.
export {}; // 이 파일을 '모듈'로 만들어 global 보강을 허용

declare global {
  interface Window {
    LaftelAdapter: new () => {
      getTime(): number;
      setTime(sec: number): void;
      play(): Promise<void> | void;
      pause(): void;
      isPaused(): boolean;
      attachObservers(
        onEvent: (e: { type: 'play' | 'pause' | 'seeked'; t?: number }) => void
      ): void;
    };
  }
}
declare global {
  interface Window {
    io: any; // socket.io.min.js가 넣어주는 전역
  }
}