import React from 'react';
import {Composition, Folder} from 'remotion';
import {FPS, HEIGHT, LOGO_DURATION, TOOLS_DURATION, WIDTH} from './brand';
import {LaunchVideo, TOUR_DURATION, VIDEO_DURATION} from './Video';
import {ToolsMerge} from './scenes/ToolsMerge';
import {LogoPop} from './scenes/LogoPop';
import {AppTour} from './scenes/AppTour';
import {DEFAULT_PROPS, videoSchema} from './curves';

export const RemotionRoot: React.FC = () => (
	<>
		<Composition
			id="LaunchVideo"
			component={LaunchVideo}
			schema={videoSchema}
			defaultProps={DEFAULT_PROPS}
			width={WIDTH}
			height={HEIGHT}
			fps={FPS}
			durationInFrames={VIDEO_DURATION}
		/>
		<Folder name="Scenes">
			<Composition id="ToolsMerge" component={ToolsMerge} width={WIDTH} height={HEIGHT} fps={FPS} durationInFrames={TOOLS_DURATION} />
			<Composition id="LogoPop" component={LogoPop} width={WIDTH} height={HEIGHT} fps={FPS} durationInFrames={LOGO_DURATION} />
			<Composition id="AppTour" component={AppTour} width={WIDTH} height={HEIGHT} fps={FPS} durationInFrames={TOUR_DURATION} />
		</Folder>
	</>
);
