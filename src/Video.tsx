import React from 'react';
import {Series} from 'remotion';
import {LOGO_DURATION, TOOLS_DURATION, TOUR_DURATION} from './brand';
import {ToolsMerge} from './scenes/ToolsMerge';
import {LogoPop} from './scenes/LogoPop';
import {AppTour} from './scenes/AppTour';

// DispatchMaster launch video, following Timi's sketches.
export const LaunchVideo: React.FC = () => (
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
);
