import React from 'react';
import {Composition, Folder} from 'remotion';
import {FPS, HEIGHT, HOME_DURATION, INTRO_DURATION, LOGO_DURATION, TOOLS_DURATION, WIDTH} from './brand';
import {Intro} from './Intro';
import {ToolsMerge} from './scenes/ToolsMerge';
import {LogoPop} from './scenes/LogoPop';
import {HomeTour} from './scenes/HomeTour';

export const RemotionRoot: React.FC = () => (
	<>
		<Composition id="Intro" component={Intro} width={WIDTH} height={HEIGHT} fps={FPS} durationInFrames={INTRO_DURATION} />
		<Folder name="Intro-Scenes">
			<Composition id="ToolsMerge" component={ToolsMerge} width={WIDTH} height={HEIGHT} fps={FPS} durationInFrames={TOOLS_DURATION} />
			<Composition id="LogoPop" component={LogoPop} width={WIDTH} height={HEIGHT} fps={FPS} durationInFrames={LOGO_DURATION} />
			<Composition id="HomeTour" component={HomeTour} width={WIDTH} height={HEIGHT} fps={FPS} durationInFrames={HOME_DURATION} />
		</Folder>
	</>
);
