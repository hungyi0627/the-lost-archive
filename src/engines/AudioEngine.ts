export class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private droneFilter: BiquadFilterNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private windGain: GainNode | null = null;
  private oscSub: OscillatorNode | null = null;
  private oscFifth: OscillatorNode | null = null;
  private noiseNode: AudioBufferSourceNode | null = null;

  // 麥克風「音言」分析器
  private micStream: MediaStream | null = null;
  private analyser: AnalyserNode | null = null;
  private freqData: Uint8Array<ArrayBuffer> | null = null;

  private isMuted = true;
  private isInitialized = false;

  public init() {
    if (this.isInitialized || typeof window === "undefined") return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const masterGain = ctx.createGain();
    masterGain.gain.value = 0;
    masterGain.connect(ctx.destination);

    // 1. 漢斯季默式低頻五度音牆（D1 36.7Hz + A1 55Hz）
    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = "lowpass";
    droneFilter.frequency.value = 140;
    droneFilter.Q.value = 2.8;
    droneFilter.connect(masterGain);

    const oscSub = ctx.createOscillator();
    oscSub.type = "sine";
    oscSub.frequency.value = 36.7;

    const oscFifth = ctx.createOscillator();
    oscFifth.type = "triangle";
    oscFifth.frequency.value = 55.0;

    const fifthGain = ctx.createGain();
    fifthGain.gain.value = 0.25;

    oscSub.connect(droneFilter);
    oscFifth.connect(fifthGain);
    fifthGain.connect(droneFilter);

    // 2. 厄拉科斯沙漠風聲（程式生成粉紅/褐噪音 + 帶通濾波器）
    const bufferSize = ctx.sampleRate * 3;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = output[i];
      output[i] *= 3.2;
    }

    const noiseNode = ctx.createBufferSource();
    noiseNode.buffer = noiseBuffer;
    noiseNode.loop = true;

    const windFilter = ctx.createBiquadFilter();
    windFilter.type = "bandpass";
    windFilter.frequency.value = 280;
    windFilter.Q.value = 1.4;

    const windGain = ctx.createGain();
    windGain.gain.value = 0.12;

    noiseNode.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(masterGain);

    oscSub.start();
    oscFifth.start();
    noiseNode.start();

    this.ctx = ctx;
    this.masterGain = masterGain;
    this.droneFilter = droneFilter;
    this.windFilter = windFilter;
    this.windGain = windGain;
    this.oscSub = oscSub;
    this.oscFifth = oscFifth;
    this.noiseNode = noiseNode;
    this.isInitialized = true;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (!this.isInitialized && !muted) {
      this.init();
    }
    if (!this.ctx || !this.masterGain) return;

    if (this.ctx.state === "suspended" && !muted) {
      this.ctx.resume();
    }

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.24, now, 0.45);
  }

  // 隨滑鼠速度與沙暴狀態即時調整風聲與音牆
  public updateIntensity(speed: number, isStorm = false) {
    if (this.isMuted || !this.ctx || !this.droneFilter || !this.windFilter || !this.windGain) {
      return;
    }
    const now = this.ctx.currentTime;
    const baseDrone = isStorm ? 260 : 130;
    const baseWindFreq = isStorm ? 680 : 260;
    const baseWindVol = isStorm ? 0.34 : 0.1;

    this.droneFilter.frequency.setTargetAtTime(
      Math.min(baseDrone + speed * 180, 750),
      now,
      0.2
    );
    this.windFilter.frequency.setTargetAtTime(
      Math.min(baseWindFreq + speed * 320, 1400),
      now,
      0.18
    );
    this.windGain.gain.setTargetAtTime(
      Math.min(baseWindVol + speed * 0.08, 0.45),
      now,
      0.25
    );
  }

  // 輕微沙粒脈衝
  public triggerPulse() {
    if (this.isMuted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.55);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.62);
  }

  // 沙槌（Thumper）超低頻重擊
  public triggerThumper() {
    if (this.isMuted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(82, now);
    osc.frequency.exponentialRampToValueAtTime(24, now + 1.15);

    gain.gain.setValueAtTime(0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.25);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 1.3);
  }

  // 地底巨物（Wormsign）逼近的深層地震轟鳴
  public triggerWormRumble() {
    if (this.isMuted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(42, now);
    osc.frequency.linearRampToValueAtTime(28, now + 2.6);
    osc.frequency.linearRampToValueAtTime(18, now + 4.2);

    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(95, now);
    filter.frequency.linearRampToValueAtTime(220, now + 1.8);
    filter.frequency.linearRampToValueAtTime(60, now + 4.2);

    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.55, now + 1.6);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 4.3);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 4.4);
  }

  // 開啟／關閉「音言」麥克風分析
  public async enableVoice(): Promise<boolean> {
    if (typeof navigator === "undefined" || !navigator.mediaDevices) return false;
    try {
      if (!this.isInitialized) {
        this.init();
      }
      if (!this.ctx) return false;
      if (this.ctx.state === "suspended") {
        await this.ctx.resume();
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const source = this.ctx.createMediaStreamSource(stream);
      const analyser = this.ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.8;

      source.connect(analyser);
      this.micStream = stream;
      this.analyser = analyser;
      this.freqData = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
      return true;
    } catch {
      return false;
    }
  }

  public disableVoice() {
    this.micStream?.getTracks().forEach((track) => track.stop());
    this.micStream = null;
    this.analyser = null;
    this.freqData = null;
  }

  // 取得即時麥克風能量與低音強度（0 ~ 1）
  public getVoiceMetrics(): { energy: number; bass: number } {
    if (!this.analyser || !this.freqData) {
      return { energy: 0, bass: 0 };
    }
    this.analyser.getByteFrequencyData(this.freqData);

    let total = 0;
    let bassTotal = 0;
    const len = this.freqData.length;
    const bassBins = Math.min(12, len);

    for (let i = 0; i < len; i++) {
      total += this.freqData[i];
      if (i < bassBins) bassTotal += this.freqData[i];
    }

    return {
      energy: Math.min((total / (len * 255)) * 2.6, 1),
      bass: Math.min((bassTotal / (bassBins * 255)) * 2.2, 1),
    };
  }

  public dispose() {
    this.disableVoice();
    try {
      this.oscSub?.stop();
      this.oscFifth?.stop();
      this.noiseNode?.stop();
      this.ctx?.close();
    } catch {
      // ignore
    }
    this.isInitialized = false;
  }
}