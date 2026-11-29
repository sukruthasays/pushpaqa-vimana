// Original plucked-string phrase, synthesized rather than sampled from a recording.
export function startSitar(audio, volume) {
  const output = audio.createGain();
  output.gain.value = volume * 0.25;
  output.connect(audio.destination);
  const active = new Set();
  const phrase = [0, 7, 12, 14, 12, 7, 4, 7, 0, 4, 7, 11, 12, 7, 4, 2];
  function pluck(frequency, when, strength) {
    const length = Math.round(audio.sampleRate * 2.8);
    const buffer = audio.createBuffer(1, length, audio.sampleRate);
    const samples = buffer.getChannelData(0);
    const period = Math.max(2, Math.round(audio.sampleRate / frequency));
    const string = new Float32Array(period);
    for (let i = 0; i < period; i++) string[i] = Math.random() * 2 - 1;
    for (let i = 0; i < length; i++) {
      const index = i % period;
      samples[i] = string[index] * Math.min(1, i / 100);
      string[index] = 0.498 * (string[index] + string[(index + 1) % period]);
    }
    const source = audio.createBufferSource();
    source.buffer = buffer;
    const gain = audio.createGain();
    gain.gain.value = strength;
    source.connect(gain); gain.connect(output);
    active.add(source);
    source.onended = () => { active.delete(source); source.disconnect(); gain.disconnect(); };
    source.start(when);
  }
  let step = 0;
  let next = audio.currentTime + 0.05;
  function schedule() {
    while (next < audio.currentTime + 0.3) {
      pluck(146.83 * 2 ** (phrase[step % phrase.length] / 12), next, 0.65);
      if (step % 4 === 0) { pluck(73.415, next, 0.45); pluck(110, next + 0.06, 0.25); }
      step++;
      next += step % 4 === 0 ? 1.05 : 0.65;
    }
  }
  schedule();
  const timer = setInterval(schedule, 100);
  return {
    setVolume: value => output.gain.setTargetAtTime(value * 0.25, audio.currentTime, 0.1),
    stop() { clearInterval(timer); active.forEach(source => source.stop()); active.clear(); output.disconnect(); },
  };
}
