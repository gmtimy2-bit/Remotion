import React from 'react';
import {Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {
	ArrowRight,
	BookOpen,
	Building2,
	Calendar,
	ChartColumn,
	Clock,
	Container,
	Fuel,
	LayoutGrid,
	Map as MapIcon,
	MapPin,
	Package,
	Radio,
	RefreshCw,
	Route,
	Truck,
	TrendingUp,
	Wallet,
} from 'lucide-react';
import {C} from '../brand';

// Every name, plate, trip code, amount and place below is invented demo data.

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// Subpages keep their content inside this width so the camera zoom shows all of it.
const PAGE_W = 1340;

const useEnter = (delay: number, damping = 16) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	return spring({frame: frame - delay, fps, config: {damping, stiffness: 170}});
};

const Enter: React.FC<{delay: number; dy?: number; dx?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({
	delay,
	dy = 24,
	dx = 0,
	children,
	style,
}) => {
	const p = useEnter(delay);
	return (
		<div style={{...style, opacity: Math.min(1, p * 1.4), translate: `${(1 - p) * dx}px ${(1 - p) * dy}px`}}>{children}</div>
	);
};

const Card: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
	<div
		style={{
			background: C.card,
			borderRadius: 16,
			border: `1px solid ${C.border}`,
			boxShadow: '0 1px 2px rgba(15,27,45,0.04)',
			...style,
		}}
	>
		{children}
	</div>
);

const IconTile: React.FC<{color: string; children: React.ReactNode; size?: number}> = ({color, children, size = 52}) => (
	<div
		style={{
			width: size,
			height: size,
			borderRadius: 14,
			background: `${color}1A`,
			color,
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			flexShrink: 0,
		}}
	>
		{children}
	</div>
);

const PageTitle: React.FC<{title: string; sub: string}> = ({title, sub}) => (
	<Enter delay={0} dy={14}>
		<div style={{fontSize: 34, fontWeight: 800, color: C.text, letterSpacing: '-0.02em'}}>{title}</div>
		<div style={{fontSize: 18, color: C.muted, marginTop: 4}}>{sub}</div>
	</Enter>
);

/* ------------------------------------------------------------------ */
/* Acasă                                                              */
/* ------------------------------------------------------------------ */

const QUICK = [
	{title: 'Dashboard', text: 'Indicatorii flotei într-o singură privire, cu widget-uri pe care le alegeți.', Icon: LayoutGrid, color: '#0E9384'},
	{title: 'Status camioane', text: 'Starea fiecărui camion: note, atenționări, șoferi și poziția live.', Icon: Radio, color: '#EA8A0C'},
	{title: 'Operațiuni', text: 'Cursele din Amazon Relay, încasări pe săptămână și pe camion.', Icon: Route, color: '#3B6FD8'},
	{title: 'Hartă flotă', text: 'Stațiile cu prețul final, planificatorul de rută, camioanele și remorcile live.', Icon: Fuel, color: '#16A34A'},
];

export const HomePage: React.FC = () => {
	const frame = useCurrentFrame();
	const hero = useEnter(0, 18);
	const road = interpolate(frame, [6, 30], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
	return (
		<div style={{padding: '34px 0', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
			<div style={{width: 1180}}>
				<div
					style={{
						position: 'relative',
						height: 260,
						borderRadius: 26,
						background: C.tealPanel,
						overflow: 'hidden',
						padding: '34px 40px',
						opacity: hero,
						scale: String(0.96 + 0.04 * hero),
					}}
				>
					<div style={{display: 'flex', alignItems: 'center', gap: 10, color: 'rgba(255,255,255,0.7)', fontSize: 17}}>
						<Calendar size={18} /> Luni, 14 decembrie 2026
					</div>
					<div style={{color: '#fff', fontSize: 46, fontWeight: 800, marginTop: 14, letterSpacing: '-0.02em'}}>Bună ziua,</div>
					<div style={{color: C.amber, fontSize: 46, fontWeight: 800, letterSpacing: '-0.02em'}}>Andrei Munteanu</div>
					<div style={{display: 'flex', gap: 10, marginTop: 18}}>
						<Chip>
							<Building2 size={15} /> Demo Transport SRL
						</Chip>
						<Chip>Admin</Chip>
					</div>
					<div
						style={{
							position: 'absolute',
							right: 36,
							top: 30,
							background: C.amber,
							color: C.teal,
							fontWeight: 700,
							fontSize: 17,
							borderRadius: 12,
							padding: '10px 18px',
							display: 'flex',
							alignItems: 'center',
							gap: 8,
						}}
					>
						<BookOpen size={18} /> Ghidul aplicației
					</div>
					{/* Outlined truck and dashed amber road, the app's own motif */}
					<div style={{position: 'absolute', right: 30, bottom: 6, opacity: 0.22, translate: `${(1 - road) * 120}px 0px`}}>
						<Truck size={200} color="#9FD6CC" strokeWidth={1.1} />
					</div>
					<svg width={1180} height={260} style={{position: 'absolute', left: 0, top: 0}}>
						<line
							x1={760}
							y1={222}
							x2={760 + 420 * road}
							y2={222}
							stroke={C.amber}
							strokeWidth={3}
							strokeDasharray="10 8"
							opacity={0.8}
						/>
					</svg>
				</div>

				<Enter delay={8}>
					<div style={{display: 'flex', alignItems: 'center', gap: 16, margin: '30px 0 18px'}}>
						<div style={{fontSize: 24, fontWeight: 700}}>Acces rapid</div>
						<div style={{flex: 1, borderTop: `2px dashed ${C.border}`}} />
					</div>
				</Enter>
				<div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18}}>
					{QUICK.map((q, i) => (
						<Enter key={q.title} delay={10 + i * 3}>
							<Card style={{padding: '24px 24px', display: 'flex', gap: 18, alignItems: 'center', height: 126}}>
								<IconTile color={q.color}>
									<q.Icon size={26} />
								</IconTile>
								<div style={{flex: 1}}>
									<div style={{fontSize: 22, fontWeight: 700}}>{q.title}</div>
									<div style={{fontSize: 16, color: C.muted, marginTop: 4, lineHeight: 1.4}}>{q.text}</div>
								</div>
								<ArrowRight size={20} color={C.muted} />
							</Card>
						</Enter>
					))}
				</div>
			</div>
		</div>
	);
};

const Chip: React.FC<{children: React.ReactNode}> = ({children}) => (
	<div
		style={{
			background: 'rgba(255,255,255,0.1)',
			color: '#fff',
			fontSize: 15,
			fontWeight: 600,
			borderRadius: 10,
			padding: '6px 12px',
			display: 'flex',
			alignItems: 'center',
			gap: 6,
		}}
	>
		{children}
	</div>
);

/* ------------------------------------------------------------------ */
/* Status camioane                                                    */
/* ------------------------------------------------------------------ */

const STATUS = {
	ok: {label: 'Totul e bine', color: C.green},
	check: {label: 'Necesită verificare', color: C.orange},
	none: {label: 'Fără cursă', color: C.red},
};

const TRUCKS: {plate: string; driver: string; status: keyof typeof STATUS; route: string; where: string; note: string}[] = [
	{plate: 'B 101 DMO', driver: 'Ion Vasilescu', status: 'ok', route: 'DMA1 → DMB4', where: 'Lyon, FR · 78 km/h', note: 'Descarcă azi, 16:30'},
	{plate: 'B 214 DMO', driver: 'Mihai Dobre', status: 'check', route: 'DMC2 → DMA1', where: 'Graz, AT · oprit', note: 'ITP expiră în 6 zile'},
	{plate: 'B 327 DMO', driver: 'Cristian Lazăr', status: 'ok', route: 'DMB4 → DMD7', where: 'Brno, CZ · 84 km/h', note: 'Pauză obligatorie în 1h 10m'},
	{plate: 'B 448 DMO', driver: 'Florin Stan', status: 'none', route: '—', where: 'Arad, RO · parcat', note: 'Liber de mâine, 08:00'},
	{plate: 'B 552 DMO', driver: 'Vlad Neagu', status: 'ok', route: 'DMD7 → DME3', where: 'Milano, IT · 66 km/h', note: 'Încărcat 24 paleți'},
	{plate: 'B 683 DMO', driver: 'Sorin Petcu', status: 'check', route: 'DME3 → DMC2', where: 'Basel, CH · oprit', note: 'Restricție de noapte CH'},
];

export const StatusPage: React.FC = () => {
	return (
		<div style={{padding: '34px 44px', width: PAGE_W}}>
			<div>
				<PageTitle title="Status camioane" sub="Cine conduce, unde descarcă și ce trebuie verificat" />
				<div style={{display: 'flex', gap: 10, marginTop: 20}}>
					<FilterChip delay={4} color={C.text} label="Toate" n={12} />
					<FilterChip delay={6} color={STATUS.check.color} label={STATUS.check.label} n={3} />
					<FilterChip delay={8} color={STATUS.ok.color} label={STATUS.ok.label} n={7} />
					<FilterChip delay={10} color={STATUS.none.color} label={STATUS.none.label} n={2} />
				</div>
			</div>
			<div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, marginTop: 28}}>
				{TRUCKS.map((t, i) => {
					const s = STATUS[t.status];
					return (
						<Enter key={t.plate} delay={4 + i * 2} dy={30}>
							<Card style={{padding: 22, borderLeft: `6px solid ${s.color}`, height: 196}}>
								<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
									<div style={{display: 'flex', alignItems: 'center', gap: 12}}>
										<IconTile color={C.truckTeal} size={46}>
											<Truck size={24} />
										</IconTile>
										<div>
											<div style={{fontSize: 23, fontWeight: 800}}>{t.plate}</div>
											<div style={{fontSize: 16, color: C.muted}}>{t.driver}</div>
										</div>
									</div>
									<div
										style={{
											background: `${s.color}1A`,
											color: s.color,
											fontWeight: 700,
											fontSize: 15,
											borderRadius: 999,
											padding: '6px 12px',
										}}
									>
										{s.label}
									</div>
								</div>
								<div style={{display: 'flex', alignItems: 'center', gap: 8, marginTop: 18, fontSize: 17, fontWeight: 600}}>
									<Route size={18} color={C.muted} /> {t.route}
								</div>
								<div style={{display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, fontSize: 16, color: C.muted}}>
									<MapPin size={17} /> {t.where}
								</div>
								<div style={{display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, fontSize: 16, color: s.color, fontWeight: 600}}>
									<Clock size={17} /> {t.note}
								</div>
							</Card>
						</Enter>
					);
				})}
			</div>
		</div>
	);
};

const FilterChip: React.FC<{delay: number; color: string; label: string; n: number}> = ({delay, color, label, n}) => {
	const p = useEnter(delay, 12);
	return (
		<div
			style={{
				scale: String(0.7 + 0.3 * p),
				opacity: p,
				background: C.card,
				border: `2px solid ${color}55`,
				borderRadius: 999,
				padding: '8px 16px',
				fontSize: 17,
				fontWeight: 700,
				color,
				display: 'flex',
				gap: 8,
				alignItems: 'center',
			}}
		>
			<div style={{width: 10, height: 10, borderRadius: 5, background: color}} />
			{label}
			<span style={{opacity: 0.6}}>{n}</span>
		</div>
	);
};

/* ------------------------------------------------------------------ */
/* Operațiuni                                                         */
/* ------------------------------------------------------------------ */

const TRIPS = [
	{code: 'T-1DEMO42X', from: 'DMA1', to: 'DMB4', d1: '14.12.2026 06:30', d2: '15.12.2026 09:00', km: '1,284 km', price: '€3,850.00', perKm: '€3.00/km', plate: 'B 101 DMO', drivers: 'I. Vasilescu, M. Dobre'},
	{code: 'T-1DEMO57K', from: 'DMC2', to: 'DMA1', d1: '14.12.2026 08:15', d2: '15.12.2026 14:40', km: '1,642 km', price: '€4,100.00', perKm: '€2.50/km', plate: 'B 214 DMO', drivers: 'C. Lazăr'},
	{code: 'T-1DEMO63P', from: 'DMB4', to: 'DMD7', d1: '14.12.2026 11:00', d2: '14.12.2026 22:30', km: '612 km', price: '€1,650.00', perKm: '€2.70/km', plate: 'B 327 DMO', drivers: 'F. Stan, V. Neagu'},
	{code: 'T-1DEMO71R', from: 'DMD7', to: 'DME3', d1: '14.12.2026 13:45', d2: '16.12.2026 07:15', km: '2,210 km', price: '€5,200.00', perKm: '€2.35/km', plate: 'B 552 DMO', drivers: 'S. Petcu, A. Ilie'},
	{code: 'T-1DEMO88B', from: 'DME3', to: 'DMC2', d1: '15.12.2026 04:30', d2: '15.12.2026 19:50', km: '934 km', price: '€2,400.00', perKm: '€2.57/km', plate: 'B 683 DMO', drivers: 'R. Toma'},
	{code: 'T-1DEMO94M', from: 'DMA1', to: 'DME3', d1: '15.12.2026 07:00', d2: '16.12.2026 12:20', km: '1,876 km', price: '€4,600.00', perKm: '€2.45/km', plate: 'B 448 DMO', drivers: 'G. Marin, D. Pop'},
];

export const OPS_TABS = ['Curse Amazon Relay', 'Încasări săptămânale', 'Încasări pe camion'];
export const OPS_PAGE_W = PAGE_W;

/** The Operațiuni tab row; `active` is the selected tab. */
export const OpsTabs: React.FC<{active: number; animate?: boolean}> = ({active, animate = true}) => {
	const tabs = OPS_TABS;
	const row = (
				<div style={{display: 'flex', gap: 14}}>
					{tabs.map((t, i) => (
						<div
							key={t}
							style={{
								flex: 1,
								height: 64,
								borderRadius: 14,
								background: i === active ? '#4A55C8' : C.card,
								color: i === active ? '#fff' : C.text,
								border: `1px solid ${i === active ? '#4A55C8' : C.border}`,
								display: 'flex',
								alignItems: 'center',
								gap: 12,
								padding: '0 20px',
								fontWeight: 700,
								fontSize: 19,
							}}
						>
							<Route size={20} />
							{t}
						</div>
					))}
					<div
						style={{
							height: 64,
							borderRadius: 14,
							background: C.card,
							border: `1px solid ${C.border}`,
							display: 'flex',
							alignItems: 'center',
							gap: 10,
							padding: '0 20px',
							fontWeight: 700,
							fontSize: 18,
						}}
					>
						<RefreshCw size={18} /> Sincronizare <div style={{width: 9, height: 9, borderRadius: 5, background: C.green}} />
					</div>
				</div>
	);
	return animate ? (
		<Enter delay={0} dy={12}>
			{row}
		</Enter>
	) : (
		row
	);
};

export const OperatiuniPage: React.FC = () => {
	return (
		<div style={{padding: '28px 36px', width: PAGE_W}}>
			<OpsTabs active={0} />
			<Enter delay={3} dy={12}>
				<div style={{display: 'flex', gap: 12, marginTop: 20, alignItems: 'center'}}>
					<Seg active={false}>Programate</Seg>
					<Seg active>În Tranzit</Seg>
					<Seg active={false}>Istoric</Seg>
					<div style={{width: 20}} />
					<Stat>
						<Package size={16} /> <b>38</b> curse
					</Stat>
					<Stat>
						<Truck size={16} /> <b>31</b> camioane
					</Stat>
					<Stat>
						<Wallet size={16} /> <b>EUR 96,450.00</b> venituri
					</Stat>
					<Stat>
						<Route size={16} /> <b>61,280 km</b> distanță
					</Stat>
				</div>
			</Enter>
			<div style={{marginTop: 18, display: 'flex', flexDirection: 'column', gap: 12}}>
				{TRIPS.map((t, i) => (
					<Enter key={t.code} delay={5 + i * 2} dx={60} dy={0}>
						<Card style={{padding: '16px 22px', borderLeft: `5px solid ${C.orange}`}}>
							<div style={{display: 'grid', gridTemplateColumns: '190px 1fr 120px 150px 200px', alignItems: 'center', gap: 16}}>
								<div>
									<div style={{color: '#3B4FC4', fontWeight: 800, fontSize: 20}}>{t.code}</div>
									<div style={{color: C.muted, fontSize: 14}}>Demo Transport SRL</div>
								</div>
								<div style={{display: 'flex', alignItems: 'center', gap: 18}}>
									<Stop n={1} code={t.from} date={t.d1} />
									<ArrowRight size={20} color={C.muted} />
									<Stop n={2} code={t.to} date={t.d2} />
								</div>
								<div style={{fontSize: 17, fontWeight: 600}}>
									{t.km}
									<div style={{fontSize: 14, color: C.muted, fontWeight: 500}}>Drop Trailer</div>
								</div>
								<div style={{fontSize: 20, fontWeight: 800}}>
									{t.price}
									<div style={{fontSize: 14, color: C.muted, fontWeight: 500}}>{t.perKm}</div>
								</div>
								<div style={{fontSize: 15, color: C.muted}}>
									<div
										style={{
											display: 'inline-flex',
											alignItems: 'center',
											gap: 6,
											border: `1px solid ${C.border}`,
											borderRadius: 8,
											padding: '3px 10px',
											fontWeight: 800,
											color: C.text,
											fontSize: 16,
										}}
									>
										<Truck size={15} /> {t.plate}
									</div>
									<div style={{marginTop: 4}}>{t.drivers}</div>
								</div>
							</div>
						</Card>
					</Enter>
				))}
			</div>
		</div>
	);
};

const Stop: React.FC<{n: number; code: string; date: string}> = ({n, code, date}) => (
	<div style={{display: 'flex', gap: 10, alignItems: 'center'}}>
		<div
			style={{
				width: 26,
				height: 26,
				borderRadius: 13,
				background: C.text,
				color: '#fff',
				fontSize: 14,
				fontWeight: 800,
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
			}}
		>
			{n}
		</div>
		<div>
			<div style={{fontWeight: 700, fontSize: 18}}>{code}</div>
			<div style={{fontSize: 14, color: C.muted}}>{date}</div>
		</div>
	</div>
);

const Seg: React.FC<{active: boolean; children: React.ReactNode}> = ({active, children}) => (
	<div
		style={{
			padding: '9px 16px',
			borderRadius: 10,
			fontSize: 16,
			fontWeight: 700,
			background: active ? C.text : C.card,
			color: active ? '#fff' : C.muted,
			border: `1px solid ${active ? C.text : C.border}`,
		}}
	>
		{children}
	</div>
);

const Stat: React.FC<{children: React.ReactNode}> = ({children}) => (
	<div
		style={{
			padding: '9px 14px',
			borderRadius: 10,
			fontSize: 16,
			background: C.card,
			color: C.muted,
			border: `1px solid ${C.border}`,
			display: 'flex',
			alignItems: 'center',
			gap: 6,
		}}
	>
		{children}
	</div>
);

/* ------------------------------------------------------------------ */
/* Hartă flotă: stylised map, no real map tiles                       */
/* ------------------------------------------------------------------ */

const FACILITIES = [
	{x: 380, y: 300, code: 'DMA1'},
	{x: 980, y: 170, code: 'DMB4'},
	{x: 1330, y: 520, code: 'DMD7'},
	{x: 620, y: 690, code: 'DMC2'},
];
const MAP_TRUCKS = [
	{x: 520, y: 330, plate: 'B 101 DMO'},
	{x: 820, y: 420, plate: 'B 327 DMO'},
	{x: 1160, y: 300, plate: 'B 552 DMO'},
	{x: 430, y: 560, plate: 'B 214 DMO'},
	{x: 1060, y: 640, plate: 'B 683 DMO'},
];
const TRAILERS = [
	{x: 420, y: 350},
	{x: 1010, y: 220},
	{x: 1290, y: 470},
	{x: 700, y: 560},
	{x: 900, y: 300},
];

export const HartaPage: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const routeDraw = interpolate(frame, [12, 30], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
	const pop = (d: number) => spring({frame: frame - d, fps, config: {damping: 11, stiffness: 220}});
	const W = 1610;
	const H = 960;
	return (
		<div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
			<svg width={W} height={H} style={{position: 'absolute', left: 20, top: 20, borderRadius: 18}}>
				<rect width={W} height={H} rx={18} fill="#EAF0E8" />
				{/* water */}
				<path d="M0 0 H520 C470 90 360 120 250 110 C150 100 60 160 0 190 Z" fill="#CFE2EC" />
				<path d={`M${W} ${H} V700 C1480 720 1400 800 1420 870 C1430 910 1380 ${H} 1340 ${H} Z`} fill="#CFE2EC" />
				<path d="M0 760 C120 740 220 800 260 860 C290 910 270 960 250 960 H0 Z" fill="#CFE2EC" />
				{/* parks */}
				<ellipse cx={760} cy={240} rx={110} ry={60} fill="#DCE8D4" />
				<ellipse cx={1180} cy={800} rx={140} ry={70} fill="#DCE8D4" />
				{/* roads */}
				{[
					'M0 420 C300 380 600 470 900 420 S1400 300 1610 360',
					'M200 960 C300 700 420 500 520 330 S700 80 760 0',
					'M820 960 C860 760 860 600 820 420 S900 200 1100 0',
					'M1610 620 C1400 620 1250 560 1060 640 S700 720 400 700',
					'M1300 0 C1250 200 1200 400 1330 520 S1500 800 1610 900',
				].map((d) => (
					<g key={d}>
						<path d={d} stroke="#D3DAD0" strokeWidth={14} fill="none" strokeLinecap="round" />
						<path d={d} stroke="#FFFFFF" strokeWidth={9} fill="none" strokeLinecap="round" />
					</g>
				))}
				{/* planned route, revealed by a mask so it keeps its dashes */}
				<defs>
					<mask id="routeMask">
						<path
							d="M520 330 C620 300 760 260 980 170"
							stroke="#fff"
							strokeWidth={14}
							fill="none"
							pathLength={1}
							strokeDasharray="1 1"
							strokeDashoffset={1 - routeDraw}
						/>
					</mask>
				</defs>
				<path
					d="M520 330 C620 300 760 260 980 170"
					stroke={C.amber}
					strokeWidth={7}
					fill="none"
					strokeLinecap="round"
					strokeDasharray="14 10"
					mask="url(#routeMask)"
				/>
			</svg>

			{FACILITIES.map((f, i) => {
				const p = pop(2 + i * 2);
				return (
					<div key={f.code} style={{position: 'absolute', left: 20 + f.x - 24, top: 20 + f.y - 24, scale: String(p)}}>
						<div
							style={{
								width: 48,
								height: 48,
								borderRadius: 12,
								background: C.amber,
								color: C.teal,
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'center',
								boxShadow: '0 6px 16px rgba(0,0,0,0.2)',
							}}
						>
							<Package size={26} />
						</div>
						<div style={{position: 'absolute', top: 52, left: -16, width: 80, textAlign: 'center', fontWeight: 800, fontSize: 15}}>{f.code}</div>
					</div>
				);
			})}
			{TRAILERS.map((t, i) => {
				const p = pop(10 + i * 1.5);
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: 20 + t.x - 17,
							top: 20 + t.y - 17,
							width: 34,
							height: 34,
							borderRadius: 9,
							background: '#64748B',
							color: '#fff',
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							scale: String(p),
							boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
						}}
					>
						<Container size={18} />
					</div>
				);
			})}
			{MAP_TRUCKS.map((t, i) => {
				const p = pop(6 + i * 1.5);
				return (
					<div key={t.plate} style={{position: 'absolute', left: 20 + t.x - 26, top: 20 + t.y - 26, scale: String(p)}}>
						<div
							style={{
								width: 52,
								height: 52,
								borderRadius: 26,
								background: C.truckTeal,
								border: '4px solid #fff',
								color: '#fff',
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'center',
								boxShadow: '0 6px 16px rgba(0,0,0,0.25)',
							}}
						>
							<Truck size={24} />
						</div>
						<div
							style={{
								position: 'absolute',
								left: 58,
								top: 12,
								whiteSpace: 'nowrap',
								background: C.card,
								borderRadius: 8,
								padding: '3px 9px',
								fontWeight: 800,
								fontSize: 15,
								boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
							}}
						>
							{t.plate}
						</div>
					</div>
				);
			})}

			{/* Layer toggles */}
			<div style={{position: 'absolute', left: 50, top: 50, display: 'flex', gap: 12}}>
				<Layer delay={1} color={C.amber} Icon={Package} label="Depozite Amazon" />
				<Layer delay={5} color={C.truckTeal} Icon={Truck} label="Camioane" />
				<Layer delay={9} color="#64748B" Icon={Container} label="Remorci" />
			</div>
			<Enter delay={12} dy={20} style={{position: 'absolute', left: 50, top: 116}}>
				<Card style={{padding: '16px 20px', width: 330, boxShadow: '0 10px 30px rgba(0,0,0,0.12)'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 10, fontWeight: 800, fontSize: 19}}>
						<MapIcon size={20} color={C.amber} /> Planificator rută
					</div>
					<div style={{fontSize: 16, color: C.muted, marginTop: 8}}>B 101 DMO → DMB4</div>
					<div style={{display: 'flex', gap: 18, marginTop: 8, fontWeight: 700, fontSize: 17}}>
						<span>486 km</span>
						<span>5h 40m</span>
						<span style={{color: C.green}}>€1.42/L</span>
					</div>
				</Card>
			</Enter>
		</div>
	);
};

const Layer: React.FC<{delay: number; color: string; label: string; Icon: React.FC<{size?: number}>}> = ({delay, color, label, Icon}) => {
	const p = useEnter(delay, 12);
	return (
		<div
			style={{
				background: C.card,
				borderRadius: 999,
				padding: '10px 18px',
				fontWeight: 700,
				fontSize: 17,
				display: 'flex',
				alignItems: 'center',
				gap: 8,
				boxShadow: '0 6px 18px rgba(0,0,0,0.12)',
				border: `2px solid ${color}`,
				color,
				opacity: p,
				scale: String(0.8 + 0.2 * p),
			}}
		>
			<Icon size={18} /> {label}
		</div>
	);
};

/* ------------------------------------------------------------------ */
/* Rapoarte: Performanță                                              */
/* ------------------------------------------------------------------ */

const KPIS = [
	{label: 'Venituri decembrie', value: 184320, prefix: '€', Icon: Wallet, color: '#0E9384'},
	{label: 'Profit net', value: 41780, prefix: '€', Icon: TrendingUp, color: C.green},
	{label: 'Kilometri parcurși', value: 96410, suffix: ' km', Icon: Route, color: '#3B6FD8'},
	{label: 'Curse finalizate', value: 212, Icon: Package, color: C.orange},
];

const BARS = [
	{plate: 'B 101 DMO', v: 24.6},
	{plate: 'B 214 DMO', v: 21.2},
	{plate: 'B 327 DMO', v: 26.9},
	{plate: 'B 448 DMO', v: 17.4},
	{plate: 'B 552 DMO', v: 23.1},
	{plate: 'B 683 DMO', v: 19.8},
	{plate: 'B 715 DMO', v: 25.3},
	{plate: 'B 836 DMO', v: 22.0},
];

export const PerformantaPage: React.FC = () => {
	const frame = useCurrentFrame();
	const count = interpolate(frame, [2, 18], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
	const max = 30;
	return (
		<div style={{padding: '34px 44px', width: PAGE_W}}>
			<PageTitle title="Performanță" sub="Venituri, costuri și profit pe fiecare camion" />
			<div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, marginTop: 26}}>
				{KPIS.map((k, i) => (
					<Enter key={k.label} delay={2 + i * 2}>
						<Card style={{padding: 24, display: 'flex', gap: 16, alignItems: 'center'}}>
							<IconTile color={k.color} size={58}>
								<k.Icon size={28} />
							</IconTile>
							<div>
								<div style={{fontSize: 16, color: C.muted, fontWeight: 600}}>{k.label}</div>
								<div style={{fontSize: 34, fontWeight: 800, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums'}}>
									{k.prefix ?? ''}
									{Math.round(k.value * count).toLocaleString('en-US')}
									{k.suffix ?? ''}
								</div>
							</div>
						</Card>
					</Enter>
				))}
			</div>
			<Enter delay={6}>
				<Card style={{marginTop: 22, padding: '24px 30px', height: 520}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 10, fontWeight: 800, fontSize: 22}}>
						<ChartColumn size={22} color={C.truckTeal} /> Venit pe camion · decembrie 2026
					</div>
					<div style={{display: 'flex', alignItems: 'flex-end', gap: 36, height: 390, marginTop: 24, borderBottom: `2px solid ${C.border}`}}>
						{BARS.map((b, i) => {
							const g = interpolate(frame, [4 + i, 17 + i], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
							return (
								<div key={b.plate} style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%'}}>
									<div style={{fontWeight: 800, fontSize: 17, opacity: g, marginBottom: 8}}>€{(b.v * g).toFixed(1)}k</div>
									<div
										style={{
											width: '100%',
											height: (b.v / max) * 330 * g,
											borderRadius: '10px 10px 0 0',
											background: i === 2 ? C.amber : C.truckTeal,
										}}
									/>
								</div>
							);
						})}
					</div>
					<div style={{display: 'flex', gap: 36, marginTop: 10}}>
						{BARS.map((b) => (
							<div key={b.plate} style={{flex: 1, textAlign: 'center', fontSize: 15, fontWeight: 700, color: C.muted}}>
								{b.plate}
							</div>
						))}
					</div>
				</Card>
			</Enter>
		</div>
	);
};
