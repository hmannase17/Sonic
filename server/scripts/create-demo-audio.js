import { mkdir, writeFile } from 'node:fs/promises';
import { demoTracks } from '../src/DB/demoTracks.js';

const sampleRate = 22050;
const output = new URL('../src/DB/demoTrackAudio/', import.meta.url);
const frequency = (note) => 440 * 2 ** ((note - 69) / 12);

await mkdir(output, { recursive: true });

for (const track of demoTracks) {
    const sampleCount = track.duration * sampleRate;
    const dataSize = sampleCount * 2;
    const file = Buffer.alloc(44 + dataSize);

    // 16-bit mono PCM WAV header
    file.write('RIFF', 0);
    file.writeUInt32LE(36 + dataSize, 4);
    file.write('WAVEfmt ', 8);
    file.writeUInt32LE(16, 16);
    file.writeUInt16LE(1, 20);
    file.writeUInt16LE(1, 22);
    file.writeUInt32LE(sampleRate, 24);
    file.writeUInt32LE(sampleRate * 2, 28);
    file.writeUInt16LE(2, 32);
    file.writeUInt16LE(16, 34);
    file.write('data', 36);
    file.writeUInt32LE(dataSize, 40);

    const chords = track.chords.map(chord => chord.map(frequency));

    for (let i = 0; i < sampleCount; i++) {
        const time = i / sampleRate;
        const chord = chords[Math.floor(time / 4) % chords.length];
        const beat = Math.floor(time * 2) % chord.length;
        const noteTime = time % 0.5;
        const chordTime = time % 4;
        const envelope = Math.min(1, chordTime * 8, (4 - chordTime) * 8);
        const pluck = Math.min(1, noteTime * 90) * Math.exp(-noteTime * 7);
        const pad = chord.reduce((sum, hz) => sum + Math.sin(2 * Math.PI * hz * time), 0);
        const lead = Math.sin(4 * Math.PI * chord[beat] * noteTime);
        const fade = Math.min(1, time * 2, (track.duration - time) * 2);
        const sample = (pad * envelope * 0.075 + lead * pluck * 0.18) * fade;
        file.writeInt16LE(Math.round(sample * 32767), 44 + i * 2);
    }

    await writeFile(new URL(track.audioUrl.split('/').at(-1), output), file);
}
