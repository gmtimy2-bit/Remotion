// Voiceover: ElevenLabs take 1 (public/audio/vo/voiceover-take1.mp3), the full
// script in one file. Each line is cut out by its pauses (found with ffmpeg
// silencedetect) and placed on the scene it talks about.
// `src` and `at` are seconds: where the line sits in the file, and where it plays in the video.
import {LOGO_DURATION, TOOLS_DURATION} from './brand';
import {T} from './scenes/AppTour';

// Seconds into the video for a frame of the app tour.
const tour = (frame: number) => (TOOLS_DURATION + LOGO_DURATION + frame) / 30;

export const VO_FILE = 'audio/vo/voiceover-take1.mp3';

export const VO_LINES: {name: string; from: number; to: number; at: number}[] = [
	{name: 'Hărți, GPS, Excel.', from: 0.0, to: 2.17, at: 0.3},
	{name: 'Prea multe aplicații, prea multe notificări.', from: 2.47, to: 5.87, at: 2.6},
	{name: 'DispatchMaster. Toată firma de transport...', from: 6.3, to: 10.1, at: 6.0},
	{name: 'Curse, camioane, șoferi...', from: 10.33, to: 14.95, at: tour(T.sweep - 3.5)},
	{name: 'În Status camioane vedeți...', from: 15.27, to: 22.86, at: tour(T.status + 10)},
	{name: 'Cursele din Amazon Relay...', from: 23.24, to: 25.88, at: tour(T.ops + 3)},
	{name: 'Pe o singură hartă...', from: 26.1, to: 30.48, at: tour(T.map + 4.5)},
	{name: 'Prețurile la motorină...', from: 30.67, to: 36.04, at: tour(T.map + 138)},
];
