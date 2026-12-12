import React from 'react';
import {Sequence, staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import {LOGO_DURATION, TOOLS_DURATION} from './brand';
import {T} from './scenes/AppTour';
import {NAV} from './app/AppShell';
import {MAP_T} from './app/FleetMap';

// Sound effects, all synthesized for this video (public/audio/sfx/, no third-party license).
// Cue times are frames in the full video, derived from the scene timings so they
// follow the picture when scenes are retimed. Volumes stay low under the voiceover.
type Cue = {file: string; at: number; volume: number; label: string};

const TOUR = TOOLS_DURATION + LOGO_DURATION; // where scene 3 starts
const MAP = TOUR + T.map; // where the Hartă flotă page starts

// Same accelerating sidebar reveal as AppTour.
const NAV_COUNT = NAV.length + 1;
const revealAt = (i: number) => T.sweep + T.sweepLen * (1 - Math.pow(1 - i / (NAV_COUNT - 1), 1.7));

const range = (n: number) => Array.from({length: n}, (_, i) => i);

export const SFX_CUES: Cue[] = [
	// Scene 1: notifications pile up, then everything pulls into the centre
	{label: 'Notificări', file: 'notifications-build', at: 18, volume: 0.22},
	{label: 'Whoosh merge', file: 'whoosh-in', at: 148, volume: 0.35},
	// Scene 2: logo pops
	{label: 'Logo', file: 'logo-hit', at: TOOLS_DURATION, volume: 0.4},
	// Scene 3: logo flies into the header, sidebar items land
	{label: 'Logo în header', file: 'swoosh-soft', at: TOUR + 5, volume: 0.2},
	...range(NAV_COUNT).map((i) => ({label: `Sidebar ${i}`, file: 'tick', at: TOUR + Math.round(revealAt(i)), volume: 0.12})),
	// Clicks on the sidebar and the page that opens
	...[T.clickStatus, T.clickOps, T.clickMap].flatMap((c) => [
		{label: 'Click', file: 'click', at: TOUR + c, volume: 0.35},
		{label: 'Pagină', file: 'page-swipe', at: TOUR + c + 4, volume: 0.15},
	]),
	// Fleet map: trucks, trailers and fuel stations pop in, then the route draws
	...range(14).map((i) => ({label: 'Camion', file: 'pop', at: MAP + MAP_T.trucks + i * 2, volume: 0.1})),
	...range(9).map((i) => ({label: 'Remorcă', file: 'pop', at: MAP + MAP_T.trailers + 4 + i * 2, volume: 0.1})),
	...range(15).map((i) => ({label: 'Stație', file: 'pop', at: MAP + MAP_T.stations + 6 + Math.round(i * 1.5), volume: 0.09})),
	{label: 'Pin A', file: 'pop', at: MAP + MAP_T.route + 22, volume: 0.25},
	{label: 'Pin B', file: 'pop', at: MAP + MAP_T.route + 28, volume: 0.25},
	{label: 'Traseu', file: 'swish-route', at: MAP + MAP_T.route + 28, volume: 0.2},
	...range(5).map((i) => ({label: 'Preț', file: 'pop', at: MAP + MAP_T.route + 58 + i * 4, volume: 0.15})),
];

export const SoundEffects: React.FC = () => (
	<>
		{SFX_CUES.map((c, i) => (
			<Sequence key={i} name={`SFX: ${c.label}`} from={c.at} durationInFrames={150} layout="none">
				<Audio src={staticFile(`audio/sfx/${c.file}.wav`)} volume={c.volume} />
			</Sequence>
		))}
	</>
);
