class CinemaSfxEngine {
  private ctx: AudioContext | null = null;
  private painOsc: OscillatorNode | null = null;
  private painGain: GainNode | null = null;

  private getContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
    return this.ctx;
  }

  // 手機觸覺震動（桌面瀏覽器會自動安全略過）
  vibrate(pattern: number | number[]) {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate(pattern);
    }
  }

  // 沙槌重擊音效（低頻悶響）
  playThumper() {
    const ctx = this.getContext();
    this.vibrate(70);
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 0.35);

    gain.gain.setValueAtTime(0.7, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.42);
  }

  // 戈姆賈巴：開始長按時的壓迫低鳴
  startPainDrone() {
    const ctx = this.getContext();
    this.vibrate([40, 30, 40]);
    if (!ctx) return;

    this.stopPainDrone();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(55, now);
    osc.frequency.linearRampToValueAtTime(92, now + 3); // 3 秒內音高漸升製造壓迫感

    // 低通濾波讓聲音更沉重不刺耳
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(180, now);
    filter.frequency.linearRampToValueAtTime(600, now + 3);

    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.28, now + 2.8);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);

    this.painOsc = osc;
    this.painGain = gain;
  }

  // 停止長按低鳴
  stopPainDrone() {
    if (this.painOsc && this.painGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.painGain.gain.cancelScheduledValues(now);
      this.painGain.gain.setTargetAtTime(0.0001, now, 0.05);
      this.painOsc.stop(now + 0.2);
    }
    this.painOsc = null;
    this.painGain = null;
  }

  // 試煉通過：電影史詩低音重擊
  playTrialSuccess() {
    const ctx = this.getContext();
    this.vibrate([80, 40, 140]);
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(65, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 1.4);

    gain.gain.setValueAtTime(0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.55);
  }
}

export const cinemaSfx = new CinemaSfxEngine();