import React from 'react';
import {Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {
	ArrowUpDown,
	Car,
	ChevronDown,
	Clock,
	Container,
	Copy,
	Eye,
	EyeOff,
	Flag,
	Fuel,
	Layers,
	MapPin,
	RefreshCw,
	Route,
	Search,
	Square,
	SquareCheck,
	Star,
	Truck,
} from 'lucide-react';
import {curve} from '../curves';
import {C} from '../brand';
import {BOUNDS, COUNTRIES, MAP_H, MAP_W} from '../data/europe';

// Hartă flotă, rebuilt from Timi's screenshots as a vector map.
// Every plate, station, price and address is invented.

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = curve('camera');

const merc = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
const Y0 = merc(BOUNDS.lat1);
const Y1 = merc(BOUNDS.lat0);
export const project = (lon: number, lat: number): [number, number] => [
	((lon - BOUNDS.lon0) / (BOUNDS.lon1 - BOUNDS.lon0)) * MAP_W,
	((Y0 - merc(lat)) / (Y0 - Y1)) * MAP_H,
];

// Map viewport inside the page
const VW = 1250;
const VH = 918;
const VX = 14;
const VY = 76;

// Timeline (frames inside this page)
export const MAP_T = {
	trucks: 8,
	trailers: 70,
	stations: 135,
	route: 200,
	clickA: 246, // cursor clicks point A on the map, after the zoom to the region
	clickB: 260, // cursor clicks point B on the map
};

const TRUCKS: {plate: string; lon: number; lat: number; moving: boolean}[] = [
	{plate: 'B 101 DMO', lon: -0.6, lat: 47.3, moving: true},
	{plate: 'B 118 DMO', lon: 2.4, lat: 48.9, moving: false},
	{plate: 'B 124 DMO', lon: 4.4, lat: 50.8, moving: false},
	{plate: 'B 137 DMO', lon: 5.1, lat: 52.05, moving: true},
	{plate: 'B 142 DMO', lon: 6.9, lat: 50.9, moving: false},
	{plate: 'B 156 DMO', lon: 10.0, lat: 53.5, moving: false},
	{plate: 'B 163 DMO', lon: 13.4, lat: 52.5, moving: true},
	{plate: 'B 171 DMO', lon: 11.6, lat: 48.1, moving: false},
	{plate: 'B 189 DMO', lon: 14.4, lat: 50.1, moving: false},
	{plate: 'B 204 DMO', lon: 9.2, lat: 45.5, moving: true},
	{plate: 'B 216 DMO', lon: 4.8, lat: 45.8, moving: false},
	{plate: 'B 225 DMO', lon: 2.2, lat: 41.4, moving: false},
	{plate: 'B 238 DMO', lon: 26.1, lat: 47.6, moving: false},
	{plate: 'B 247 DMO', lon: 8.7, lat: 50.1, moving: true},
];
const TRAILERS: {plate: string; lon: number; lat: number}[] = [
	{plate: 'B 51 RDM', lon: 3.1, lat: 50.6},
	{plate: 'B 63 RDM', lon: 6.35, lat: 51.15},
	{plate: 'B 72 RDM', lon: 8.4, lat: 49.0},
	{plate: 'B 80 RDM', lon: 1.4, lat: 43.6},
	{plate: 'B 84 RDM', lon: 12.5, lat: 51.3},
	{plate: 'B 91 RDM', lon: 16.4, lat: 48.2},
	{plate: 'B 95 RDM', lon: 5.4, lat: 43.3},
	{plate: 'B 97 RDM', lon: 10.9, lat: 49.4},
	{plate: 'B 99 RDM', lon: 19.0, lat: 47.5},
];

const BRANDS = {
	Shell: {bg: '#FFD500', fg: '#D52B1E', short: 'S'},
	DKV: {bg: '#FFFFFF', fg: '#1E3A8A', short: 'DKV'},
	IDS: {bg: '#1D4ED8', fg: '#FFFFFF', short: 'IDS'},
	EW: {bg: '#0B1F4B', fg: '#FFFFFF', short: 'EW'},
};
type Brand = keyof typeof BRANDS;

const STATIONS: {brand: Brand; lon: number; lat: number}[] = [
	{brand: 'Shell', lon: 4.1, lat: 51.3},
	{brand: 'EW', lon: 5.6, lat: 51.8},
	{brand: 'EW', lon: 5.2, lat: 51.6},
	{brand: 'Shell', lon: 3.3, lat: 50.2},
	{brand: 'DKV', lon: 3.6, lat: 49.5},
	{brand: 'IDS', lon: 7.2, lat: 50.4},
	{brand: 'Shell', lon: 9.9, lat: 51.6},
	{brand: 'DKV', lon: 11.2, lat: 50.0},
	{brand: 'IDS', lon: 2.0, lat: 47.9},
	{brand: 'EW', lon: 13.1, lat: 48.6},
	{brand: 'Shell', lon: 6.6, lat: 46.6},
	{brand: 'DKV', lon: 0.7, lat: 45.2},
	{brand: 'IDS', lon: 15.5, lat: 51.0},
	{brand: 'EW', lon: 8.9, lat: 47.6},
	{brand: 'Shell', lon: 17.9, lat: 49.7},
];

// Planned route A → B (Arnhem area → Reims area), with stations on it.
export const ROUTE: [number, number][] = [
	[5.95, 51.98],
	[5.55, 51.75],
	[5.1, 51.62],
	[4.65, 51.45],
	[4.15, 51.3],
	[3.75, 50.95],
	[3.35, 50.55],
	[3.3, 50.2],
	[3.55, 49.85],
	[3.65, 49.5],
	[4.03, 49.26],
];
const ROUTE_PRICES: {at: number; brand: Brand; price: string}[] = [
	{at: 1, brand: 'EW', price: '1,412 €'},
	{at: 2, brand: 'EW', price: '1,398 €'},
	{at: 4, brand: 'Shell', price: '1,356 €'},
	{at: 7, brand: 'Shell', price: '1,388 €'},
	{at: 9, brand: 'DKV', price: '1,329 €'},
];

// Viewport over the projected map, [x, y, width]; height follows the aspect ratio.
const viewAt = (frame: number) => {
	const europe = (() => {
		const [x0, y0] = project(-6, 57.5);
		const [x1] = project(28, 57.5);
		return [x0, y0, x1 - x0];
	})();
	const route = (() => {
		const [x0, y0] = project(-0.2, 52.7);
		const [x1] = project(9.2, 52.7);
		return [x0, y0, x1 - x0];
	})();
	const t = [0, MAP_T.route + 10, MAP_T.route + 40];
	const k = (i: number) => interpolate(frame, t, [europe[i] + 40, europe[i], route[i]], {...clamp, easing: ease});
	return {x: k(0), y: k(1), w: k(2)};
};

export const FleetMapPage: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const view = viewAt(frame);
	const s = VW / view.w;
	const toScreen = (lon: number, lat: number): [number, number] => {
		const [mx, my] = project(lon, lat);
		return [(mx - view.x) * s, (my - view.y) * s];
	};
	const pop = (d: number) => spring({frame: frame - d, fps, config: {damping: 12, stiffness: 220}});
	const tab: 'trucks' | 'trailers' | 'stations' =
		frame >= MAP_T.stations ? 'stations' : frame >= MAP_T.trailers ? 'trailers' : 'trucks';
	const routeOn = frame >= MAP_T.route;
	const routeDraw = interpolate(frame, [MAP_T.clickB + 4, MAP_T.clickB + 36], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
	const routePts = ROUTE.map(([lon, lat]) => toScreen(lon, lat));
	const markersFade = interpolate(frame, [MAP_T.route + 10, MAP_T.route + 30], [1, 0.25], clamp);

	return (
		<div style={{position: 'absolute', inset: 0}}>
			{/* Filter bar */}
			<div
				style={{
					position: 'absolute',
					left: 14,
					right: 14,
					top: 14,
					height: 52,
					borderRadius: 12,
					background: C.card,
					border: `1px solid ${C.border}`,
					display: 'flex',
					alignItems: 'center',
					gap: 8,
					padding: '0 12px',
					fontSize: 15,
					fontWeight: 600,
				}}
			>
				<Chip active>
					<Layers size={15} /> Toate
				</Chip>
				{(Object.keys(BRANDS) as Brand[]).map((b, i) => (
					<Chip key={b} active={frame >= MAP_T.stations + 4 + i * 3 && frame < MAP_T.route}>
						<BrandDot brand={b} size={18} /> {b}
					</Chip>
				))}
				<div style={{flex: 1}} />
				<Select icon={<Flag size={15} />}>Toate țările</Select>
				<Select icon={<Fuel size={15} />}>Toate mărcile</Select>
				<Chip>
					<RefreshCw size={15} /> Sincronizare prețuri
				</Chip>
			</div>

			{/* Map */}
			<div
				style={{
					position: 'absolute',
					left: VX,
					top: VY,
					width: VW,
					height: VH,
					borderRadius: 14,
					overflow: 'hidden',
					background: '#AAB7EA',
					border: `1px solid ${C.border}`,
				}}
			>
				<svg
					width={VW}
					height={VH}
					viewBox={`${view.x} ${view.y} ${view.w} ${(view.w * VH) / VW}`}
					style={{position: 'absolute', inset: 0}}
				>
					{COUNTRIES.map((c) => (
						<path
							key={c.name}
							d={c.d}
							fill="#F1F2EA"
							stroke="#C6C1D3"
							strokeWidth={1.2}
							vectorEffect="non-scaling-stroke"
							strokeLinejoin="round"
						/>
					))}
				</svg>

				{/* country and city labels, like the app's plain map */}
				{COUNTRY_LABELS.map((l) => {
					const [x, y] = toScreen(l.lon, l.lat);
					return (
						<div
							key={l.name}
							style={{
								position: 'absolute',
								left: x - 100,
								top: y - 12,
								width: 200,
								textAlign: 'center',
								fontSize: 19,
								fontWeight: 700,
								color: '#2B2F3A',
								textShadow: '0 0 4px #F1F2EA, 0 0 4px #F1F2EA',
							}}
						>
							{l.name}
						</div>
					);
				})}
				{CITY_LABELS.map((l) => {
					const [x, y] = toScreen(l.lon, l.lat);
					return (
						<div
							key={l.name}
							style={{
								position: 'absolute',
								left: x - 3,
								top: y - 3,
								display: 'flex',
								alignItems: 'center',
								gap: 5,
								fontSize: 12.5,
								fontWeight: 600,
								color: '#3D4250',
								whiteSpace: 'nowrap',
								textShadow: '0 0 3px #F1F2EA, 0 0 3px #F1F2EA',
							}}
						>
							<div style={{width: 6, height: 6, borderRadius: 3, background: '#3D4250', flexShrink: 0}} />
							<span style={{marginTop: -1}}>{l.name}</span>
						</div>
					);
				})}
				{['Marea Nordului', 'Marea Baltică', 'Marea Mediterană', 'Marea Adriatică'].map((n, i) => {
					const pos = [
						[3.2, 55.6],
						[17.5, 55.6],
						[4.5, 41.6],
						[15.2, 43.2],
					][i];
					const [x, y] = toScreen(pos[0], pos[1]);
					return (
						<div
							key={n}
							style={{position: 'absolute', left: x - 80, top: y - 8, width: 160, textAlign: 'center', fontSize: 12, fontStyle: 'italic', letterSpacing: '0.12em', color: '#5E6BB0'}}
						>
							{n}
						</div>
					);
				})}

				{/* route */}
				{routeOn ? (
					<svg width={VW} height={VH} style={{position: 'absolute', inset: 0}}>
						<polyline
							points={routePts.map((p) => p.join(',')).join(' ')}
							fill="none"
							stroke="#4F5BD5"
							strokeWidth={8}
							strokeLinejoin="round"
							strokeLinecap="round"
							pathLength={1}
							strokeDasharray="1 1"
							strokeDashoffset={1 - routeDraw}
							opacity={0.9}
						/>
					</svg>
				) : null}

				{/* stations */}
				{frame >= MAP_T.stations
					? STATIONS.map((st, i) => {
							const [x, y] = toScreen(st.lon, st.lat);
							const p = pop(MAP_T.stations + 6 + i * 1.5);
							return (
								<div key={i} style={{position: 'absolute', left: x - 15, top: y - 15, scale: String(p), opacity: markersFade}}>
									<BrandDot brand={st.brand} size={30} />
								</div>
							);
						})
					: null}

				{/* trailers */}
				{frame >= MAP_T.trailers
					? TRAILERS.map((t, i) => {
							const [x, y] = toScreen(t.lon, t.lat);
							const p = pop(MAP_T.trailers + 4 + i * 2);
							return (
								<Marker key={t.plate} x={x} y={y} p={p} label={t.plate} color="#8A93AE" opacity={markersFade}>
									<Container size={17} />
								</Marker>
							);
						})
					: null}

				{/* trucks */}
				{TRUCKS.map((t, i) => {
					const [x, y] = toScreen(t.lon, t.lat);
					const p = pop(MAP_T.trucks + i * 2);
					return (
						<Marker key={t.plate} x={x} y={y} p={p} label={t.plate} color={t.moving ? '#3E9B4F' : t.plate === 'B 238 DMO' ? '#B8641C' : '#6E7896'} opacity={markersFade}>
							<Truck size={17} />
						</Marker>
					);
				})}

				{/* route endpoints and price tags */}
				{routeOn ? (
					<>
						{ROUTE_PRICES.map((rp, i) => {
							const [x, y] = routePts[rp.at];
							const p = pop(MAP_T.clickB + 32 + i * 4);
							return (
								<div key={i} style={{position: 'absolute', left: x - 18, top: y - 18, scale: String(p)}}>
									<BrandDot brand={rp.brand} size={36} />
									<div
										style={{
											position: 'absolute',
											left: -112,
											top: 4,
											background: '#C62828',
											color: '#fff',
											fontWeight: 800,
											fontSize: 15,
											borderRadius: 6,
											padding: '3px 8px',
											whiteSpace: 'nowrap',
										}}
									>
										{rp.price} · 1z
									</div>
								</div>
							);
						})}
						<Pin x={routePts[0][0]} y={routePts[0][1]} p={pop(MAP_T.clickA)} color={C.green} letter="A" />
						<Pin
							x={routePts[routePts.length - 1][0]}
							y={routePts[routePts.length - 1][1]}
							p={pop(MAP_T.clickB)}
							color={C.red}
							letter="B"
						/>
					</>
				) : null}

				{/* station cluster with the cheapest price, as the app groups stations */}
				{frame >= MAP_T.stations
					? (() => {
							const [x, y] = toScreen(25.0, 45.6);
							const p = pop(MAP_T.stations + 12);
							return (
								<div style={{position: 'absolute', left: x - 24, top: y - 24, scale: String(p), opacity: markersFade}}>
									<div
										style={{
											position: 'absolute',
											left: -40,
											top: -30,
											background: '#C62828',
											color: '#fff',
											fontWeight: 800,
											fontSize: 13,
											borderRadius: 6,
											padding: '2px 8px',
											whiteSpace: 'nowrap',
										}}
									>
										de la 1,415 € · 1z
									</div>
									<div
										style={{
											width: 48,
											height: 48,
											borderRadius: 24,
											background: '#1F2A44',
											color: '#fff',
											border: '3px solid #fff',
											fontWeight: 800,
											fontSize: 15,
											display: 'flex',
											alignItems: 'center',
											justifyContent: 'center',
											boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
										}}
									>
										842
									</div>
								</div>
							);
						})()
					: null}

				{/* map controls */}
				<div style={{position: 'absolute', right: 14, top: 14, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8}}>
					<MapCtl>
						<span>Trafic</span>
						<span style={{opacity: 0.4}}>|</span>
						<span>Incidente</span>
					</MapCtl>
					<MapCtl>
						<span style={{background: '#1E2632', color: '#fff', borderRadius: 6, padding: '2px 8px'}}>Hartă</span>
						<span>Satelit</span>
					</MapCtl>
				</div>
				<div
					style={{
						position: 'absolute',
						left: 14,
						bottom: 14,
						width: 34,
						borderRadius: 8,
						background: C.card,
						boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
						textAlign: 'center',
						fontSize: 20,
						fontWeight: 600,
						lineHeight: '32px',
					}}
				>
					<div style={{borderBottom: `1px solid ${C.border}`}}>+</div>
					<div>−</div>
				</div>

				<RoutePlanner frame={frame} />
			</div>

			<SidePanel tab={tab} frame={frame} />
		</div>
	);
};

const Marker: React.FC<{x: number; y: number; p: number; label: string; color: string; opacity: number; children: React.ReactNode}> = ({
	x,
	y,
	p,
	label,
	color,
	opacity,
	children,
}) => (
	<div style={{position: 'absolute', left: x - 18, top: y - 18, scale: String(p), opacity}}>
		<div
			style={{
				position: 'absolute',
				bottom: 40,
				left: -30,
				width: 96,
				textAlign: 'center',
			}}
		>
			<span
				style={{
					background: '#FFFFFF',
					color: '#1E2632',
					border: '1.5px solid #1E2632',
					fontSize: 12,
					fontWeight: 800,
					borderRadius: 5,
					padding: '1px 6px',
					whiteSpace: 'nowrap',
				}}
			>
				{label}
			</span>
		</div>
		<div
			style={{
				width: 36,
				height: 36,
				borderRadius: 18,
				background: color,
				color: '#fff',
				border: '3px solid #fff',
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
			}}
		>
			{children}
		</div>
	</div>
);

const Pin: React.FC<{x: number; y: number; p: number; color: string; letter: string}> = ({x, y, p, color, letter}) => (
	<div style={{position: 'absolute', left: x - 20, top: y - 48, scale: String(p), transformOrigin: '20px 48px'}}>
		<svg width={40} height={50} viewBox="0 0 40 50">
			<path d="M20 2C10 2 3 9 3 19C3 31 20 48 20 48C20 48 37 31 37 19C37 9 30 2 20 2Z" fill={color} stroke="#fff" strokeWidth={3} />
			<text x="20" y="25" textAnchor="middle" fontSize="17" fontWeight="800" fill="#fff" fontFamily="inherit">
				{letter}
			</text>
		</svg>
	</div>
);

export const BrandDot: React.FC<{brand: Brand; size: number}> = ({brand, size}) => {
	const b = BRANDS[brand];
	return (
		<div
			style={{
				width: size,
				height: size,
				borderRadius: size / 2,
				background: b.bg,
				color: b.fg,
				border: `2px solid ${brand === 'DKV' ? '#1E3A8A' : '#FFFFFF'}`,
				fontSize: size * (b.short.length > 1 ? 0.3 : 0.5),
				fontWeight: 900,
				display: 'inline-flex',
				alignItems: 'center',
				justifyContent: 'center',
				boxShadow: '0 2px 6px rgba(0,0,0,0.25)',
				flexShrink: 0,
			}}
		>
			{b.short}
		</div>
	);
};

const RoutePlanner: React.FC<{frame: number}> = ({frame}) => {
	const typed = (text: string, start: number) => text.slice(0, Math.max(0, Math.floor((frame - start) * 1.6)));
	const a = 'Parcare Demo, Arnhem';
	const b = 'Depozit Demo, Reims';
	const stats = interpolate(frame, [MAP_T.clickB + 36, MAP_T.clickB + 46], [0, 1], clamp);
	return (
		<div
			style={{
				position: 'absolute',
				left: 16,
				top: 16,
				width: 360,
				background: C.card,
				borderRadius: 14,
				boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
				padding: 16,
				fontSize: 15,
			}}
		>
			<div style={{display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 16}}>
				<Route size={17} /> Planifică traseul <div style={{flex: 1}} /> <ArrowUpDown size={16} color={C.muted} />
			</div>
			{[
				{l: 'A', c: C.green, v: frame >= MAP_T.clickA ? typed(a, MAP_T.clickA + 2) : ''},
				{l: 'B', c: C.red, v: frame >= MAP_T.clickB ? typed(b, MAP_T.clickB + 2) : ''},
			].map((f) => (
				<div key={f.l} style={{display: 'flex', alignItems: 'center', gap: 8, marginTop: 10}}>
					<div
						style={{
							width: 22,
							height: 22,
							borderRadius: 11,
							background: f.c,
							color: '#fff',
							fontSize: 12,
							fontWeight: 800,
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
						}}
					>
						{f.l}
					</div>
					<div
						style={{
							flex: 1,
							height: 36,
							borderRadius: 8,
							border: `1px solid ${C.border}`,
							display: 'flex',
							alignItems: 'center',
							padding: '0 10px',
							color: f.v ? C.text : '#94A3B8',
						}}
					>
						{f.v || 'Caută adresă sau apasă pe hartă'}
					</div>
					<MapPin size={18} color={C.muted} />
				</div>
			))}
			<div style={{opacity: stats, height: stats * 70, overflow: 'hidden'}}>
				<div style={{display: 'flex', gap: 16, marginTop: 14, fontWeight: 800}}>
					<span>486,2 km</span>
					<span style={{display: 'flex', alignItems: 'center', gap: 4}}>
						<Clock size={15} /> 5h 52m
					</span>
					<span style={{display: 'flex', alignItems: 'center', gap: 4}}>
						<Fuel size={15} /> 7 stații pe rută
					</span>
				</div>
				<div style={{color: C.green, fontWeight: 600, marginTop: 6, fontSize: 14}}>Fără întârzieri · Sosire estimată 12.12.2026 14:20</div>
			</div>
		</div>
	);
};

const SidePanel: React.FC<{tab: 'trucks' | 'trailers' | 'stations'; frame: number}> = ({tab, frame}) => {
	const {fps} = useVideoConfig();
	const switchAt = tab === 'stations' ? MAP_T.stations : tab === 'trailers' ? MAP_T.trailers : MAP_T.trucks;
	const row = (i: number) => spring({frame: frame - switchAt - 2 - i * 1.5, fps, config: {damping: 18, stiffness: 200}});
	const tabs: {k: typeof tab; label: string; Icon: React.FC<{size?: number}>}[] = [
		{k: 'stations', label: 'Stații', Icon: Fuel},
		{k: 'trucks', label: 'Camioane', Icon: Truck},
		{k: 'trailers', label: 'Remorci', Icon: Container},
	];
	return (
		<div
			style={{
				position: 'absolute',
				left: VX + VW + 12,
				right: 14,
				top: VY,
				height: VH,
				borderRadius: 14,
				background: C.card,
				border: `1px solid ${C.border}`,
				padding: 12,
				overflow: 'hidden',
			}}
		>
			<div style={{display: 'flex', gap: 6}}>
				{tabs.map((t) => (
					<div
						key={t.k}
						style={{
							flex: 1,
							height: 36,
							borderRadius: 9,
							border: `1px solid ${tab === t.k ? '#1E2632' : C.border}`,
							background: tab === t.k ? '#1E2632' : C.card,
							color: tab === t.k ? '#fff' : C.text,
							fontSize: 13,
							fontWeight: 700,
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							gap: 5,
						}}
					>
						<t.Icon size={14} /> {t.label}
						{tab === t.k ? <Eye size={13} /> : <EyeOff size={13} />}
					</div>
				))}
			</div>
			<div
				style={{
					marginTop: 10,
					height: 38,
					borderRadius: 9,
					border: `1px solid ${C.border}`,
					display: 'flex',
					alignItems: 'center',
					gap: 8,
					padding: '0 10px',
					color: '#94A3B8',
					fontSize: 14,
				}}
			>
				<Search size={15} /> {tab === 'stations' ? 'Caută stație...' : tab === 'trailers' ? 'Caută remorcă...' : 'Caută camion...'}
			</div>
			<div style={{marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8}}>
				{tab === 'stations'
					? STATION_CARDS.map((sc, i) => (
							<div key={sc.name} style={{opacity: row(i), translate: `${(1 - row(i)) * 30}px 0px`}}>
								<StationCard {...sc} />
							</div>
						))
					: (tab === 'trucks' ? TRUCKS : TRAILERS).slice(0, 13).map((t, i) => (
							<div
								key={t.plate}
								style={{
									opacity: row(i),
									translate: `${(1 - row(i)) * 30}px 0px`,
									border: `1px solid ${C.border}`,
									borderRadius: 10,
									padding: '8px 10px',
									display: 'flex',
									alignItems: 'center',
									gap: 10,
								}}
							>
								{i % 4 === 3 ? <Square size={16} color={C.muted} /> : <SquareCheck size={16} color="#4F5BD5" />}
								<div style={{flex: 1}}>
									<div style={{fontWeight: 800, fontSize: 14}}>{t.plate}</div>
									<div style={{fontSize: 12, color: C.muted}}>12.12.2026 0{1 + (i % 8)}:{String(10 + i * 3).padStart(2, '0')}</div>
								</div>
								<div style={{fontSize: 13, color: C.muted}}>{'moving' in t && t.moving ? `${78 + i} km/h` : '0 km/h'}</div>
								<div
									style={{
										width: 9,
										height: 9,
										borderRadius: 5,
										background: 'moving' in t && t.moving ? C.green : i % 3 ? C.red : C.orange,
									}}
								/>
							</div>
						))}
			</div>
			<div style={{position: 'absolute', bottom: 10, left: 14, fontSize: 13, color: C.muted, display: 'flex', gap: 6, alignItems: 'center'}}>
				<Car size={14} /> Vehicule: <b style={{color: C.text}}>{tab === 'trailers' ? 21 : 26}</b>
			</div>
		</div>
	);
};

const STATION_CARDS: {name: string; brand: Brand; country: string; station?: string; discount?: string; final?: string; fav?: boolean}[] = [
	{name: '1021 DEMO NORD', brand: 'Shell', country: 'Belgia', station: '1,5180 €/L', discount: '− 0,1620 €/L', final: '1,3560 €/L', fav: true},
	{name: 'Stația Demo Est', brand: 'DKV', country: 'Franța', final: '1,3290 €/L'},
	{name: '3044 DEMO VEST', brand: 'Shell', country: 'Olanda'},
	{name: 'Demo Truck Stop', brand: 'EW', country: 'Olanda', final: '1,3980 €/L'},
	{name: 'Stația Demo Sud', brand: 'IDS', country: 'Germania'},
];

const StationCard: React.FC<(typeof STATION_CARDS)[number]> = ({name, brand, country, station, discount, final, fav}) => (
	<div style={{border: `1px solid ${C.border}`, borderRadius: 12, padding: 12}}>
		<div style={{display: 'flex', alignItems: 'center', gap: 8}}>
			<BrandDot brand={brand} size={26} />
			<div style={{fontWeight: 800, fontSize: 15, flex: 1}}>{name}</div>
			<Star size={16} color={fav ? C.amber : C.muted} fill={fav ? C.amber : 'none'} />
			<Copy size={15} color={C.muted} />
		</div>
		<div style={{fontSize: 13, color: C.muted, marginTop: 4}}>
			{brand} · {country}
		</div>
		{final ? (
			<div style={{marginTop: 8, background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 8, padding: '8px 10px', fontSize: 13}}>
				{station ? (
					<>
						<Line l="Preț stație" v={station} />
						<Line l="Discount" v={discount ?? ''} color="#4F5BD5" />
					</>
				) : null}
				<Line l="Preț final" v={final} color={C.green} bold />
			</div>
		) : null}
	</div>
);

const Line: React.FC<{l: string; v: string; color?: string; bold?: boolean}> = ({l, v, color, bold}) => (
	<div style={{display: 'flex', justifyContent: 'space-between', marginTop: 2}}>
		<span>{l}</span>
		<span style={{fontWeight: bold ? 800 : 700, color: color ?? C.text, fontSize: bold ? 15 : 13}}>{v}</span>
	</div>
);

const Chip: React.FC<{active?: boolean; children: React.ReactNode}> = ({active, children}) => (
	<div
		style={{
			height: 34,
			padding: '0 12px',
			borderRadius: 17,
			border: `1px solid ${active ? '#1E2632' : C.border}`,
			background: active ? '#1E2632' : C.card,
			color: active ? '#fff' : C.text,
			display: 'flex',
			alignItems: 'center',
			gap: 6,
			fontSize: 14,
		}}
	>
		{children}
	</div>
);

const Select: React.FC<{icon: React.ReactNode; children: React.ReactNode}> = ({icon, children}) => (
	<div style={{display: 'flex', alignItems: 'center', gap: 6, color: C.muted}}>
		{icon}
		<div
			style={{
				height: 34,
				width: 150,
				borderRadius: 8,
				border: `1px solid ${C.border}`,
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'space-between',
				padding: '0 10px',
				color: C.text,
				fontSize: 14,
			}}
		>
			{children} <ChevronDown size={14} />
		</div>
	</div>
);


// Where a lon/lat point sits inside the content area at a given page frame
// (used by the cursor in AppTour).
export const mapPointAt = (frame: number, lon: number, lat: number): [number, number] => {
	const view = viewAt(frame);
	const s = VW / view.w;
	const [mx, my] = project(lon, lat);
	return [VX + (mx - view.x) * s, VY + (my - view.y) * s];
};

const MapCtl: React.FC<{children: React.ReactNode}> = ({children}) => (
	<div
		style={{
			background: C.card,
			borderRadius: 9,
			padding: '5px 10px',
			display: 'flex',
			gap: 8,
			alignItems: 'center',
			fontSize: 13,
			fontWeight: 600,
			boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
		}}
	>
		{children}
	</div>
);

const COUNTRY_LABELS = [
	{name: 'Franța', lon: 2.6, lat: 46.8},
	{name: 'Germania', lon: 10.3, lat: 51.2},
	{name: 'Polonia', lon: 19.4, lat: 52.3},
	{name: 'Italia', lon: 12.4, lat: 42.9},
	{name: 'Spania', lon: -2.5, lat: 41.2},
	{name: 'Belgia', lon: 4.7, lat: 50.45},
	{name: 'Țările de Jos', lon: 5.7, lat: 52.6},
	{name: 'Danemarca', lon: 9.4, lat: 56.1},
	{name: 'Elveția', lon: 8.1, lat: 46.75},
	{name: 'Austria', lon: 14.6, lat: 47.5},
	{name: 'Cehia', lon: 15.5, lat: 49.75},
	{name: 'Slovacia', lon: 19.6, lat: 48.75},
	{name: 'Ungaria', lon: 19.4, lat: 46.9},
	{name: 'România', lon: 24.8, lat: 46.3},
	{name: 'Marea Britanie', lon: -1.6, lat: 53.3},
	{name: 'Irlanda', lon: -7.9, lat: 53.2},
	{name: 'Serbia', lon: 20.8, lat: 44.0},
	{name: 'Bulgaria', lon: 25.2, lat: 42.8},
	{name: 'Lituania', lon: 23.9, lat: 55.4},
	{name: 'Belarus', lon: 27.8, lat: 53.6},
	{name: 'Croația', lon: 15.9, lat: 45.3},
	{name: 'Slovenia', lon: 14.8, lat: 46.1},
];

const CITY_LABELS = [
	{name: 'Paris', lon: 2.35, lat: 48.86},
	{name: 'Berlin', lon: 13.4, lat: 52.52},
	{name: 'Varșovia', lon: 21.0, lat: 52.23},
	{name: 'Praga', lon: 14.42, lat: 50.08},
	{name: 'Viena', lon: 16.37, lat: 48.21},
	{name: 'Budapesta', lon: 19.04, lat: 47.5},
	{name: 'București', lon: 26.1, lat: 44.43},
	{name: 'München', lon: 11.58, lat: 48.14},
	{name: 'Milano', lon: 9.19, lat: 45.46},
	{name: 'Lyon', lon: 4.84, lat: 45.76},
	{name: 'Bruxelles', lon: 4.35, lat: 50.85},
	{name: 'Amsterdam', lon: 4.9, lat: 52.37},
	{name: 'Hamburg', lon: 10.0, lat: 53.55},
	{name: 'Frankfurt pe Main', lon: 8.68, lat: 50.11},
	{name: 'Londra', lon: -0.13, lat: 51.5},
	{name: 'Copenhaga', lon: 12.57, lat: 55.68},
	{name: 'Zürich', lon: 8.54, lat: 47.38},
	{name: 'Barcelona', lon: 2.17, lat: 41.39},
	{name: 'Roma', lon: 12.5, lat: 41.9},
	{name: 'Cluj-Napoca', lon: 23.6, lat: 46.77},
	{name: 'Reims', lon: 4.03, lat: 49.26},
	{name: 'Arnhem', lon: 5.9, lat: 51.98},
	{name: 'Lille', lon: 3.06, lat: 50.63},
	{name: 'Anvers', lon: 4.4, lat: 51.22},
	{name: 'Köln', lon: 6.96, lat: 50.94},
	{name: 'Dresda', lon: 13.74, lat: 51.05},
	{name: 'Stuttgart', lon: 9.18, lat: 48.78},
	{name: 'Nürnberg', lon: 11.08, lat: 49.45},
	{name: 'Eindhoven', lon: 5.47, lat: 51.44},
];
