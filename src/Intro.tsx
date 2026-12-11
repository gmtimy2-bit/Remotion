import React from 'react';
import {Series} from 'remotion';
import {HOME_DURATION, LOGO_DURATION, TOOLS_DURATION} from './brand';
import {ToolsMerge} from './scenes/ToolsMerge';
import {LogoPop} from './scenes/LogoPop';
import {HomeTour} from './scenes/HomeTour';

// Intro of the DispatchMaster launch video, following Timi's sketch:
// 1. tools merge into one app (3 s), 2. logo pop (0.5 s), 3. home page tour.
export const Intro: React.FC = () => (
	<Series>
		<Series.Sequence name="1. Aplicații separate" durationInFrames={TOOLS_DURATION}>
			<ToolsMerge />
		</Series.Sequence>
		<Series.Sequence name="2. Logo" durationInFrames={LOGO_DURATION}>
			<LogoPop />
		</Series.Sequence>
		<Series.Sequence name="3. Pagina Acasă" durationInFrames={HOME_DURATION}>
			<HomeTour />
		</Series.Sequence>
	</Series>
);
