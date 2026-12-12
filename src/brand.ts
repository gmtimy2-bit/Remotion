import {loadFont} from '@remotion/google-fonts/PlusJakartaSans';

export const {fontFamily} = loadFont('normal', {
	weights: ['400', '500', '600', '700', '800'],
	subsets: ['latin', 'latin-ext'],
});

// Colours sampled from the DispatchMaster app screenshots.
export const C = {
	teal: '#002E36',
	tealPanel: '#0A363E',
	tealActive: '#0C4A55',
	tealMark: '#1C4048',
	amber: '#F2A516',
	bg: '#EEF2F7',
	card: '#FFFFFF',
	text: '#0F1B2D',
	muted: '#64748B',
	border: '#E2E8F0',
	green: '#16A34A',
	orange: '#EA8A0C',
	red: '#DC2626',
	truckTeal: '#40AB99',
	night: '#061317',
};

export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;

// Timing, in frames at 30 fps, fitted to the voiceover (src/voiceover.ts).
export const TOOLS_DURATION = 180; // 6 s
export const LOGO_DURATION = 15; // 0.5 s
export const TOUR_DURATION = 2060; // 68.7 s: home, sidebar, Status camioane, Operațiuni, Încasări pe camion, Hartă flotă, Flotă (Documente, Mentenanță), Performanță, Dashboard, logout, login → lock outro
export const VIDEO_DURATION = TOOLS_DURATION + LOGO_DURATION + TOUR_DURATION;

// Logo geometry shared by scenes 2 and 3 so the logo can fly from the
// centre of the screen into the app header without a jump.
export const LOGO_BIG = 176; // mark size when centred
export const LOGO_HEADER = 44; // mark size in the app header
export const LOGO_GROUP_WIDTH = 1000; // measured width of mark + gap + wordmark at LOGO_BIG
export const HEADER_LOGO_LEFT = 22;
export const TOPBAR_H = 72;
export const SIDEBAR_W = 270;
