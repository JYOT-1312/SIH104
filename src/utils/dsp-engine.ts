export class DSPEngine {
  private audioContext: AudioContext | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  private analyserNode: AnalyserNode | null = null;
  private lowPassFilter: BiquadFilterNode | null = null;
  private highPassFilter: BiquadFilterNode | null = null;
  private stream: MediaStream | null = null;

  /**
   * Initializes the DSP engine with a given media stream.
   * Sets up the noise reduction filter chain and feature extraction nodes.
   */
  public async initialize(stream: MediaStream): Promise<void> {
    this.stream = stream;
    
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) {
      throw new Error("Web Audio API is not supported in this browser.");
    }
    
    this.audioContext = new AudioContextClass();

    // Create media stream source
    this.sourceNode = this.audioContext.createMediaStreamSource(this.stream);

    // ---------------------------------------------------------
    // NOISE REDUCTION CHAIN
    // ---------------------------------------------------------
    
    // 1. High-pass filter to remove low-frequency rumble (e.g., HVAC noise)
    this.highPassFilter = this.audioContext.createBiquadFilter();
    this.highPassFilter.type = 'highpass';
    this.highPassFilter.frequency.value = 80; // Cutoff at 80 Hz

    // 2. Low-pass filter to remove high-frequency hiss
    this.lowPassFilter = this.audioContext.createBiquadFilter();
    this.lowPassFilter.type = 'lowpass';
    this.lowPassFilter.frequency.value = 8000; // Cutoff at 8kHz (voice band is usually below this)

    // ---------------------------------------------------------
    // FEATURE EXTRACTION NODE
    // ---------------------------------------------------------
    this.analyserNode = this.audioContext.createAnalyser();
    this.analyserNode.fftSize = 2048; // High resolution for frequency bins
    this.analyserNode.smoothingTimeConstant = 0.8; // Smoothing for continuous visualization

    // ---------------------------------------------------------
    // CONNECT AUDIO GRAPH
    // Source -> HighPass -> LowPass -> Analyser -> (NO destination to prevent feedback)
    // ---------------------------------------------------------
    this.sourceNode.connect(this.highPassFilter);
    this.highPassFilter.connect(this.lowPassFilter);
    this.lowPassFilter.connect(this.analyserNode);
  }

  /**
   * Retrieves current frequency data for spectrum analysis.
   */
  public getFrequencyData(): Uint8Array | null {
    if (!this.analyserNode) return null;
    const dataArray = new Uint8Array(this.analyserNode.frequencyBinCount);
    this.analyserNode.getByteFrequencyData(dataArray);
    return dataArray;
  }

  /**
   * Retrieves current time-domain data (waveform).
   */
  public getTimeDomainData(): Float32Array | null {
    if (!this.analyserNode) return null;
    const dataArray = new Float32Array(this.analyserNode.frequencyBinCount);
    this.analyserNode.getFloatTimeDomainData(dataArray);
    return dataArray;
  }

  /**
   * Retrieves the raw AnalyserNode if custom Web Audio routing is required.
   */
  public getAnalyserNode(): AnalyserNode | null {
    return this.analyserNode;
  }

  /**
   * Closes the context and cleans up the audio graph and streams.
   */
  public close(): void {
    if (this.audioContext && this.audioContext.state !== 'closed') {
      this.audioContext.close();
    }
    
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
    }
    
    this.audioContext = null;
    this.sourceNode = null;
    this.analyserNode = null;
    this.lowPassFilter = null;
    this.highPassFilter = null;
    this.stream = null;
  }
}
