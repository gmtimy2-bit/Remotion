import React from 'react';
import {Sequence, Series, staticFile, useVideoConfig} from 'remotion';
import {Audio} from '@remotion/media';
import {LOGO_DURATION, TOOLS_DURATION, TOUR_DURATION} from './brand';
import {ToolsMerge} from './scenes/ToolsMerge';
import {LogoPop} from './scenes/LogoPop';
import {AppTour} from './scenes/AppTour';
import {VO_FILE, VO_LINES} from './voiceover';
import {SoundEffects} from './SoundEffects';

// DispatchMaster launch video, following Timi's sketches.
export const LaunchVideo: React.FC = () => {
	const {fps} = useVideoConfig();
	return (
		<>
			<Series>
				<Series.Sequence name="1. Aplicații separate" durationInFrames={TOOLS_DURATION}>
					<ToolsMerge />
				</Series.Sequence>
				<Series.Sequence name="2. Logo" durationInFrames={LOGO_DURATION}>
					<LogoPop />
				</Series.Sequence>
				<Series.Sequence name="3. Turul aplicației" durationInFrames={TOUR_DURATION}>
					<AppTour />
				</Series.Sequence>
			</Series>
			{VO_LINES.map((l) => (
				<Sequence key={l.name} name={`VO: ${l.name}`} from={Math.round(l.at * fps)} durationInFrames={Math.ceil((l.to - l.from) * fps)}>
					<Audio src={staticFile(VO_FILE)} trimBefore={Math.round(l.from * fps)} trimAfter={Math.round(l.to * fps)} />
				</Sequence>
			))}
			<SoundEffects />
		</>
	);
};
