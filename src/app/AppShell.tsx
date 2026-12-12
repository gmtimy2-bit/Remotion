import React from 'react';
import {
	Anchor,
	Ban,
	Bell,
	Building2,
	ChartColumn,
	ChevronDown,
	ChevronRight,
	ChevronsUpDown,
	CircleHelp,
	Gauge,
	House,
	Landmark,
	LayoutGrid,
	Map as MapIcon,
	Moon,
	PanelLeft,
	Radio,
	Receipt,
	Route,
	Scale,
	TriangleAlert,
	Truck,
} from 'lucide-react';
import {C, HEADER_LOGO_LEFT, LOGO_HEADER, SIDEBAR_W, TOPBAR_H, fontFamily} from '../brand';
import {LogoLockup} from '../components/Logo';

type NavItem = {label: string; Icon: React.FC<{size?: number; color?: string; strokeWidth?: number}>} | {section: string};

// Sidebar of the real app, without WhatsApp (not presented in the video).
export const NAV: NavItem[] = [
	{label: 'Acasă', Icon: House},
	{label: 'Dashboard', Icon: LayoutGrid},
	{label: 'Status camioane', Icon: Radio},
	{label: 'Operațiuni', Icon: Route},
	{label: 'Hartă flotă', Icon: MapIcon},
	{label: 'Cheltuieli', Icon: Receipt},
	{label: 'Acces Porturi', Icon: Anchor},
	{label: 'Restricții trafic', Icon: Ban},
	{label: 'Flotă', Icon: Truck},
	{section: 'RAPOARTE'},
	{label: 'Performanță', Icon: Gauge},
	{label: 'Bilanț', Icon: Scale},
	{label: 'Consum', Icon: ChartColumn},
	{label: 'Financiar', Icon: Landmark},
];

// Vertical centre of a sidebar row, in screen pixels (matches the layout below).
export const navY = (i: number) => {
	const top = TOPBAR_H + 14;
	const ITEM = 51;
	const SECTION = 47.5;
	if (i < 9) return top + ITEM * i + 24;
	if (i === 9) return top + ITEM * 9 + 30;
	if (i < 14) return top + ITEM * 9 + SECTION + ITEM * (i - 10) + 24;
	return top + ITEM * 9 + SECTION + ITEM * 4 + 30;
};

export const NAV_INDEX = {
	acasa: 0,
	dashboard: 1,
	flota: 8,
	status: 2,
	operatiuni: 3,
	harta: 4,
	performanta: 10,
};

export const AppShell: React.FC<{
	title: string;
	/** 0..1 per NAV index: how "active" the item looks */
	active: (index: number) => number;
	/** 0..1 per NAV index: float-in progress */
	reveal: (index: number) => number;
	chromeOpacity: number;
	showHeaderLogo: boolean;
	contentOpacity: number;
	contentShift: number;
	/** Bell badge count, and a 0..1 bump when something lands in it. */
	bellCount?: number;
	bellBump?: number;
	/** Let a page draw over the top bar (alerts flying into the bell). */
	contentOverflow?: 'hidden' | 'visible';
	children: React.ReactNode;
}> = ({title, active, reveal, chromeOpacity, showHeaderLogo, contentOpacity, contentShift, children, bellCount = 3, bellBump = 0, contentOverflow = 'hidden'}) => {
	return (
		<div style={{position: 'absolute', inset: 0, background: C.teal, fontFamily, color: C.text}}>
			{/* Top bar */}
			<div style={{position: 'absolute', left: 0, top: 0, right: 0, height: TOPBAR_H, display: 'flex', alignItems: 'center'}}>
				<div style={{position: 'absolute', left: HEADER_LOGO_LEFT, top: (TOPBAR_H - LOGO_HEADER) / 2, opacity: showHeaderLogo ? 1 : 0}}>
					<LogoLockup size={LOGO_HEADER} />
				</div>
				<div style={{position: 'absolute', left: 296, opacity: chromeOpacity, display: 'flex', alignItems: 'center', gap: 22}}>
					<PanelLeft size={24} color="rgba(255,255,255,0.55)" />
					<div style={{width: 3, height: 26, background: C.truckTeal, borderRadius: 2}} />
					<div style={{color: '#fff', fontWeight: 700, fontSize: 24}}>{title}</div>
				</div>
				<div style={{position: 'absolute', right: 24, opacity: chromeOpacity, display: 'flex', alignItems: 'center', gap: 12}}>
					<Pill>
						<Building2 size={18} /> Toate <span style={{opacity: 0.7}}>12</span> <ChevronDown size={16} />
					</Pill>
					<Pill>
						<TriangleAlert size={18} /> Restricții azi <b style={{color: C.amber}}>AT · CH · LI</b>
					</Pill>
					<IconBtn scale={1 + 0.18 * bellBump} glow={bellBump}>
						<Bell size={20} style={{rotate: `${Math.sin(bellBump * Math.PI * 3) * 14 * bellBump}deg`}} />
						<div
							style={{
								position: 'absolute',
								top: -4,
								right: -4,
								background: C.red,
								color: '#fff',
								fontSize: 12,
								fontWeight: 800,
								borderRadius: 10,
								padding: '2px 6px',
							}}
						>
							{bellCount}
						</div>
					</IconBtn>
					<IconBtn>
						<Moon size={20} />
					</IconBtn>
					<IconBtn>
						<CircleHelp size={20} />
					</IconBtn>
				</div>
			</div>

			{/* Sidebar */}
			<div style={{position: 'absolute', left: 0, top: TOPBAR_H, width: SIDEBAR_W, bottom: 0, padding: '14px 14px'}}>
				{NAV.map((item, i) => {
					const r = reveal(i);
					const style: React.CSSProperties = {
						opacity: r,
						translate: `${(1 - r) * -70}px 0px`,
					};
					if ('section' in item) {
						return (
							<div
								key={item.section}
								style={{...style, color: 'rgba(255,255,255,0.45)', fontSize: 14, fontWeight: 700, letterSpacing: '0.08em', padding: '22px 14px 8px'}}
							>
								{item.section}
							</div>
						);
					}
					const a = active(i);
					return (
						<div
							key={item.label}
							style={{
								...style,
								position: 'relative',
								height: 48,
								marginBottom: 3,
								borderRadius: 12,
								display: 'flex',
								alignItems: 'center',
								gap: 14,
								padding: '0 16px',
								background: `rgba(12,74,85,${a})`,
								color: a > 0.5 ? '#fff' : 'rgba(255,255,255,0.78)',
								fontWeight: a > 0.5 ? 700 : 500,
								fontSize: 19,
							}}
						>
							<div
								style={{
									position: 'absolute',
									left: -14,
									top: 10,
									width: 4,
									height: 28,
									borderRadius: 2,
									background: C.amber,
									opacity: a,
								}}
							/>
							<item.Icon size={20} color={a > 0.5 ? C.amber : 'rgba(255,255,255,0.7)'} strokeWidth={2} />
							{item.label}
						</div>
					);
				})}
				<div
					style={{
						opacity: reveal(NAV.length),
						color: 'rgba(255,255,255,0.45)',
						fontSize: 14,
						fontWeight: 700,
						letterSpacing: '0.08em',
						padding: '22px 14px 8px',
						display: 'flex',
						justifyContent: 'space-between',
					}}
				>
					SISTEM <ChevronRight size={16} />
				</div>
				{/* User card */}
				<div
					style={{
						position: 'absolute',
						left: 14,
						right: 14,
						bottom: 16,
						height: 64,
						borderRadius: 14,
						background: 'rgba(255,255,255,0.06)',
						display: 'flex',
						alignItems: 'center',
						gap: 12,
						padding: '0 12px',
						opacity: chromeOpacity,
					}}
				>
					<div
						style={{
							width: 40,
							height: 40,
							borderRadius: 10,
							background: C.truckTeal,
							color: '#fff',
							fontWeight: 800,
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
						}}
					>
						AM
					</div>
					<div style={{flex: 1, color: '#fff'}}>
						<div style={{fontWeight: 700, fontSize: 16}}>Andrei Munteanu</div>
						<div style={{fontSize: 13, opacity: 0.65}}>Admin · Demo Transport</div>
					</div>
					<ChevronsUpDown size={18} color="rgba(255,255,255,0.6)" />
				</div>
			</div>

			{/* Content area */}
			<div
				style={{
					position: 'absolute',
					left: SIDEBAR_W,
					top: TOPBAR_H,
					right: 0,
					bottom: 0,
					background: C.bg,
					borderTopLeftRadius: 18,
					overflow: contentOverflow,
					opacity: contentOpacity,
					translate: `${contentShift}px 0px`,
				}}
			>
				{children}
			</div>
		</div>
	);
};

const Pill: React.FC<{children: React.ReactNode}> = ({children}) => (
	<div
		style={{
			height: 42,
			padding: '0 16px',
			borderRadius: 21,
			border: '1px solid rgba(255,255,255,0.18)',
			color: '#fff',
			fontSize: 16,
			fontWeight: 600,
			display: 'flex',
			alignItems: 'center',
			gap: 8,
		}}
	>
		{children}
	</div>
);

const IconBtn: React.FC<{children: React.ReactNode; scale?: number; glow?: number}> = ({children, scale = 1, glow = 0}) => (
	<div
		style={{
			position: 'relative',
			width: 42,
			height: 42,
			borderRadius: 21,
			border: '1px solid rgba(255,255,255,0.18)',
			color: '#fff',
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			scale: String(scale),
			boxShadow: glow ? `0 0 0 ${6 * glow}px rgba(242,165,22,${0.5 * glow})` : undefined,
		}}
	>
		{children}
	</div>
);
