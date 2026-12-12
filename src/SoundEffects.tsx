import React from 'react';
import {Sequence, staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import {LOGO_DURATION, TOOLS_DURATION} from './brand';
import {T, revealAt} from './scenes/AppTour';
import {NAV} from './app/AppShell';
import {MAP_T} from './app/FleetMap';

// Sound effects from Pixabay (free for commercial use, no attribution needed); sources in public/audio/sfx/SOURCES.md.
// Cue times are frames in the full video, derived from the scene timings so they
// follow the picture when scenes are retimed. Volumes stay low under the voiceover.
type Cue = {file: string; at: number; volume: number; label: string};

const TOUR = TOOLS_DURATION + LOGO_DURATION; // where scene 3 starts
const MAP = TOUR + T.map; // where the Hartă flotă page starts

const NAV_COUNT = NAV.length + 1; // + SISTEM

const range = (n: number) => Array.from({length: n}, (_, i) => i);

// The ding Timi picked for the opening (option 1D).
export const DING = 'ding-1D';

// Opening: dings closer and closer together, a little louder each time, until the merge.
const DING_TIMES = (() => {
	const t: number[] = [];
	let f = 20;
	let gap = 16;
	while (f < 146) {
		t.push(Math.round(f));
		f += gap;
		gap = Math.max(4, gap * 0.8);
	}
	return t;
})();

export const SFX_CUES: Cue[] = [
	// Scene 1: notifications pile up, then everything pulls into the centre
	...DING_TIMES.map((at, i) => ({label: 'Notificare', file: DING, at, volume: 0.25 + 0.25 * (i / (DING_TIMES.length - 1))})),
	{label: 'Whoosh merge', file: 'whoosh-merge', at: 150, volume: 0.45},
	// Scene 2: logo appears
	{label: 'Logo', file: 'logo', at: TOOLS_DURATION, volume: 0.4},
	// Scene 3: logo flies into the header, sidebar items land
	{label: 'Logo în header', file: 'swoosh-header', at: TOUR + 3, volume: 0.3},
	...range(NAV_COUNT).map((i) => ({label: `Sidebar ${i}`, file: 'tick', at: TOUR + Math.round(revealAt(i)), volume: 0.18})),
	// Clicks on the sidebar, then a swoosh as the page opens (its peak lands on the page fade-in)
	...[T.clickStatus, T.clickOps, T.clickMap].flatMap((c) => [
		{label: 'Click', file: 'click', at: TOUR + c - 1, volume: 0.7},
		{label: 'Pagină', file: 'page-swoosh', at: TOUR + c - 3, volume: 0.3},
	]),
	// Fleet map: trucks, trailers and fuel stations pop in, then the route pins
	...range(14).map((i) => ({label: 'Camion', file: 'pop', at: MAP + MAP_T.trucks + i * 2, volume: 0.12})),
	...range(9).map((i) => ({label: 'Remorcă', file: 'pop', at: MAP + MAP_T.trailers + 4 + i * 2, volume: 0.12})),
	...range(15).map((i) => ({label: 'Stație', file: 'pop', at: MAP + MAP_T.stations + 6 + Math.round(i * 1.5), volume: 0.1})),
	{label: 'Pin A', file: 'pop', at: MAP + MAP_T.route + 22, volume: 0.3},
	{label: 'Pin B', file: 'pop', at: MAP + MAP_T.route + 28, volume: 0.3},
	{label: 'Traseu', file: 'route-sparkle', at: MAP + MAP_T.route + 22, volume: 0.35},
	...range(5).map((i) => ({label: 'Preț', file: 'pop', at: MAP + MAP_T.route + 58 + i * 4, volume: 0.2})),
];

export const SoundEffects: React.FC = () => (
	<>
		{SFX_CUES.map((c, i) => (
			<Sequence key={i} name={`SFX: ${c.label}`} from={c.at} durationInFrames={150} layout="none">
				<Audio src={staticFile(`audio/sfx/${c.file}.mp3`)} volume={c.volume} />
			</Sequence>
		))}
	</>
);
