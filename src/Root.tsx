import React from 'react';
import {Composition, Folder} from 'remotion';
import {FPS, HEIGHT, LOGO_DURATION, TOOLS_DURATION, TOUR_DURATION, VIDEO_DURATION, WIDTH} from './brand';
import {LaunchVideo} from './Video';
import {ToolsMerge} from './scenes/ToolsMerge';
import {LogoPop} from './scenes/LogoPop';
import {AppTour} from './scenes/AppTour';

export const RemotionRoot: React.FC = () => (
	<>
		<Composition id="LaunchVideo" component={LaunchVideo} width={WIDTH} height={HEIGHT} fps={FPS} durationInFrames={VIDEO_DURATION} />
		<Folder name="Scenes">
			<Composition id="ToolsMerge" component={ToolsMerge} width={WIDTH} height={HEIGHT} fps={FPS} durationInFrames={TOOLS_DURATION} />
			<Composition id="LogoPop" component={LogoPop} width={WIDTH} height={HEIGHT} fps={FPS} durationInFrames={LOGO_DURATION} />
			<Composition id="AppTour" component={AppTour} width={WIDTH} height={HEIGHT} fps={FPS} durationInFrames={TOUR_DURATION} />
		</Folder>
	</>
);
