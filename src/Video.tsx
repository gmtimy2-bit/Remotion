import React from 'react';
import {AbsoluteFill, Sequence, Series, staticFile, useVideoConfig} from 'remotion';
import {Audio} from '@remotion/media';
import {LOGO_DURATION, TOOLS_DURATION} from './brand';
import {ToolsMerge} from './scenes/ToolsMerge';
import {LogoPop} from './scenes/LogoPop';
import {AppTour, T} from './scenes/AppTour';
import {VO_FILE, VO_LINES} from './voiceover';
import {VideoProps, setCurves} from './curves';
import {CurvesOverlay} from './components/CurvesOverlay';

export const TOUR_DURATION = T.end;
export const VIDEO_DURATION = TOOLS_DURATION + LOGO_DURATION + TOUR_DURATION;

// DispatchMaster launch video, following Timi's sketches.
// Props (editable in Remotion Studio): the speed curves, a switch to show
// their graphs on top of the video, and the voiceover on/off.
export const LaunchVideo: React.FC<VideoProps> = ({curves, showCurves, withAudio}) => {
	setCurves(curves);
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
			{withAudio
				? VO_LINES.map((l) => (
						<Sequence key={l.name} name={`VO: ${l.name}`} from={Math.round(l.at * fps)} durationInFrames={Math.ceil((l.to - l.from) * fps)}>
							<Audio src={staticFile(VO_FILE)} trimBefore={Math.round(l.from * fps)} trimAfter={Math.round(l.to * fps)} />
						</Sequence>
					))
				: null}
			{showCurves ? (
				<AbsoluteFill>
					<CurvesOverlay />
				</AbsoluteFill>
			) : null}
		</>
	);
};
