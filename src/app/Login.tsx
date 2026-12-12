import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {ArrowRight, Globe, Lock, LogOut, Mail, Settings, User} from 'lucide-react';
import {C, fontFamily} from '../brand';
import {LogoLockup} from '../components/Logo';
import {clamp} from './ui';
import {curve} from '../curves';

const easeInOut = curve('outro');

// The ending: the user menu above the sidebar card, then the login page.
// The login page follows the storyboard's description of the real one
// (dark teal panel, logo, tagline, "Descoperă aplicația"); no real accounts shown.

/** Menu that opens above the sidebar user card. App coordinates. */
export const USER_MENU = {left: 14, width: 242, bottom: 1080 - 16 - 64 - 10};
export const MENU_ITEMS = ['Profilul meu', 'Setări cont', 'Deconectare'];
const ITEM_H = 46;
/** App-space centre of a menu item, for the cursor. */
export const menuItemPt = (i: number): [number, number] => {
	const top = USER_MENU.bottom - (8 + MENU_ITEMS.length * ITEM_H + 9 + 8);
	const extra = i === MENU_ITEMS.length - 1 ? 9 : 0;
	return [USER_MENU.left + 80, top + 8 + i * ITEM_H + extra + ITEM_H / 2];
};

export const UserMenu: React.FC<{open: number; hover: number}> = ({open, hover}) => {
	if (open <= 0) return null;
	return (
		<div
			style={{
				position: 'absolute',
				left: USER_MENU.left,
				width: USER_MENU.width,
				bottom: 1080 - USER_MENU.bottom,
				background: C.card,
				borderRadius: 14,
				padding: 8,
				boxShadow: '0 20px 50px rgba(0,0,0,0.35)',
				opacity: open,
				translate: `0px ${(1 - open) * 14}px`,
				scale: String(0.96 + 0.04 * open),
				transformOrigin: 'bottom left',
				fontFamily,
				zIndex: 20,
			}}
		>
			{MENU_ITEMS.map((t, i) => {
				const out = i === MENU_ITEMS.length - 1;
				const Icon = [User, Settings, LogOut][i];
				const h = out ? hover : 0;
				return (
					<React.Fragment key={t}>
						{out ? <div style={{height: 1, background: C.border, margin: '4px 6px'}} /> : null}
						<div
							style={{
								height: ITEM_H,
								borderRadius: 10,
								display: 'flex',
								alignItems: 'center',
								gap: 12,
								padding: '0 12px',
								fontSize: 16,
								fontWeight: out ? 700 : 500,
								color: out ? C.red : C.text,
								background: `rgba(220,38,38,${0.1 * h})`,
							}}
						>
							<Icon size={18} /> {t}
						</div>
					</React.Fragment>
				);
			})}
		</div>
	);
};

export const LOGIN_T = {
	panel: 0,
	text: 10,
	form: 16,
	press: 56, // the cursor clicks Autentificare
	morph: 60, // the button turns into the body of a lock
	shackle: 82, // an open shackle draws on above it
	snap: 108, // the shackle drops: locked
	tagline: 124,
	shrink: 158, // the lock shrinks into a badge above the devices
	devices: 166, // phone, tablet, laptop, PC slide in
	caption: 204,
	logo: 228,
	end: 290,
};

// Login button, laid out at fixed coordinates so it can morph into the lock.
export const LOGIN_BTN = {x: 1130, y: 656, w: 520, h: 60};
const FORM_TOP = 290;
// The lock, centred on screen.
const LOCK = {cx: 960, body: {x: 850, y: 470, w: 220, h: 180}, legGap: 136, raise: 58};

export const LoginPage: React.FC = () => {
	const frame = useCurrentFrame();
	const p = (start: number, dur = 18) => interpolate(frame, [start, start + dur], [0, 1], {...clamp, easing: easeInOut});
	const panel = p(LOGIN_T.panel, 20);
	const rise = (start: number): React.CSSProperties => ({opacity: p(start), translate: `0px ${(1 - p(start)) * 26}px`});
	const morph = p(LOGIN_T.morph, 24);
	const veil = p(LOGIN_T.morph - 2, 22);
	return (
		<div style={{position: 'absolute', inset: 0, background: C.bg, fontFamily, color: C.text, opacity: p(0, 10)}}>
			<div
				style={{
					position: 'absolute',
					left: 0,
					top: 0,
					bottom: 0,
					width: 860,
					background: `radial-gradient(circle at 20% 15%, ${C.tealActive}, ${C.teal} 60%)`,
					translate: `${(panel - 1) * 120}px 0px`,
					padding: '70px 80px',
					color: '#fff',
					overflow: 'hidden',
				}}
			>
				<div style={rise(LOGIN_T.text - 4)}>
					<LogoLockup size={64} />
				</div>
				<div style={{position: 'absolute', left: 80, right: 70, top: 360}}>
					<div style={{...rise(LOGIN_T.text), fontSize: 64, fontWeight: 800, lineHeight: 1.08, letterSpacing: '-0.02em'}}>
						Toată firma de transport, <span style={{color: C.amber}}>într-un singur loc.</span>
					</div>
					<div style={{...rise(LOGIN_T.text + 6), fontSize: 22, opacity: 0.75 * p(LOGIN_T.text + 6), marginTop: 26, lineHeight: 1.45}}>
						Curse, camioane, șoferi, documente și încasări, totul într-o singură aplicație.
					</div>
					<div
						style={{
							...rise(LOGIN_T.text + 12),
							marginTop: 40,
							display: 'inline-flex',
							alignItems: 'center',
							gap: 12,
							height: 60,
							padding: '0 28px',
							borderRadius: 14,
							border: `2px solid ${C.amber}`,
							color: C.amber,
							fontWeight: 800,
							fontSize: 21,
						}}
					>
						Descoperă aplicația <ArrowRight size={22} />
					</div>
				</div>
				<div style={{...rise(LOGIN_T.text + 18), position: 'absolute', left: 80, bottom: 60, display: 'flex', alignItems: 'center', gap: 10, fontSize: 22, fontWeight: 700}}>
					<Globe size={22} color={C.amber} /> dispatchmaster.uk
				</div>
			</div>

			<div style={{position: 'absolute', left: LOGIN_BTN.x, top: FORM_TOP, width: LOGIN_BTN.w, ...rise(LOGIN_T.form)}}>
				<div style={{fontSize: 40, fontWeight: 800, letterSpacing: '-0.01em', lineHeight: '48px'}}>Bine ai revenit</div>
				<div style={{fontSize: 19, color: C.muted, marginTop: 6, lineHeight: '26px'}}>Conectează-te la contul tău</div>
				<Field label="Email" placeholder="nume@firma.ro" Icon={Mail} style={rise(LOGIN_T.form + 4)} />
				<Field label="Parolă" placeholder="Introdu parola" Icon={Lock} style={rise(LOGIN_T.form + 8)} />
				<div style={{...rise(LOGIN_T.form + 10), textAlign: 'right', marginTop: 12, lineHeight: '22px', color: C.tealActive, fontWeight: 600, fontSize: 16}}>
					Ai uitat parola?
				</div>
			</div>

			{/* everything but the button fades under the brand teal */}
			<div style={{position: 'absolute', inset: 0, background: `radial-gradient(circle at 50% 45%, ${C.tealActive}, ${C.teal} 65%)`, opacity: veil}} />

			<div
				style={{
					position: 'absolute',
					inset: 0,
					transformOrigin: '960px 560px',
					scale: String(lerp(1, 0.42, p(LOGIN_T.shrink, 20))),
					translate: `0px ${-372 * p(LOGIN_T.shrink, 20)}px`,
				}}
			>
				<LockMorph morph={morph} enter={p(LOGIN_T.form + 12)} />
			</div>
			<Devices />
			<Outro />
		</div>
	);
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** The Autentificare button becomes the body of a lock, an open shackle draws on, then snaps shut. */
const LockMorph: React.FC<{morph: number; enter: number}> = ({morph, enter}) => {
	const frame = useCurrentFrame();
	const B = LOGIN_BTN;
	const L = LOCK.body;
	const press = interpolate(frame, [LOGIN_T.press - 3, LOGIN_T.press, LOGIN_T.press + 5], [0, 1, 0], clamp);
	const x = lerp(B.x, L.x, morph);
	const y = lerp(B.y, L.y, morph);
	const w = lerp(B.w, L.w, morph);
	const h = lerp(B.h, L.h, morph);
	const label = interpolate(frame, [LOGIN_T.morph - 2, LOGIN_T.morph + 6], [1, 0], {...clamp, easing: easeInOut});
	const amber = interpolate(morph, [0.4, 1], [0, 1], clamp);

	// shackle: draws on raised (unlocked), then drops in with a small settle
	const draw = interpolate(frame, [LOGIN_T.shackle, LOGIN_T.shackle + 18], [0, 1], {...clamp, easing: easeInOut});
	const drop = interpolate(frame, [LOGIN_T.snap - 10, LOGIN_T.snap], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
	const settle = interpolate(frame, [LOGIN_T.snap, LOGIN_T.snap + 4, LOGIN_T.snap + 10], [0, 1, 0], {...clamp, easing: easeInOut});
	const lift = LOCK.raise * (1 - drop) - 6 * settle;
	const bump = interpolate(frame, [LOGIN_T.snap, LOGIN_T.snap + 5, LOGIN_T.snap + 14], [0, 1, 0], {...clamp, easing: easeInOut});
	const ring = interpolate(frame, [LOGIN_T.snap, LOGIN_T.snap + 22], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
	const locked = frame >= LOGIN_T.snap;

	const half = LOCK.legGap / 2;
	const legTop = L.y - 46;
	const r = half;
	// left leg stays put; when open, the right leg ends above the body
	const shackle = `M ${LOCK.cx - half} ${L.y + 30} L ${LOCK.cx - half} ${legTop} A ${r} ${r} 0 0 1 ${LOCK.cx + half} ${legTop} L ${LOCK.cx + half} ${L.y + 30}`;

	return (
		<>
			{morph > 0 ? (
				<svg width={1920} height={1080} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
					{locked ? <circle cx={LOCK.cx} cy={L.y + L.h / 2} r={140 + 220 * ring} fill="none" stroke={C.amber} strokeWidth={6 * (1 - ring)} opacity={1 - ring} /> : null}
					<path
						d={shackle}
						fill="none"
						stroke="#E8EEF0"
						strokeWidth={30}
						strokeLinecap="round"
						pathLength={1}
						strokeDasharray="1 1"
						strokeDashoffset={1 - draw}
						transform={`translate(0 ${-lift})`}
					/>
				</svg>
			) : null}
			<div
				style={{
					position: 'absolute',
					left: x,
					top: y,
					width: w,
					height: h,
					borderRadius: lerp(14, 34, morph),
					background: `color-mix(in srgb, ${C.amber} ${amber * 100}%, ${C.teal})`,
					boxShadow: morph > 0 ? `0 ${24 * morph}px ${60 * morph}px rgba(0,0,0,${0.35 * morph})` : undefined,
					scale: String(1 - 0.03 * press + 0.06 * bump),
					opacity: enter,
					translate: `0px ${(1 - enter) * 26}px`,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					color: '#fff',
					fontFamily,
					fontWeight: 800,
					fontSize: 20,
				}}
			>
				<span style={{opacity: label}}>Autentificare</span>
				{/* keyhole */}
				<svg
					width={44}
					height={70}
					viewBox="0 0 44 70"
					style={{position: 'absolute', left: '50%', top: '50%', translate: '-50% -42%', opacity: interpolate(morph, [0.7, 1], [0, 1], clamp)}}
				>
					<circle cx={22} cy={20} r={17} fill={C.teal} />
					<path d={locked ? 'M14 28 L30 28 L27 64 L17 64 Z' : 'M14 28 L30 28 L27 56 L17 56 Z'} fill={C.teal} />
				</svg>
			</div>
		</>
	);
};

/** After the lock clicks shut: the promise, then (once the lock has moved up) the logo. */
const Outro: React.FC = () => {
	const frame = useCurrentFrame();
	const p = (start: number, dur = 18) => interpolate(frame, [start, start + dur], [0, 1], {...clamp, easing: easeInOut});
	const rise = (start: number): React.CSSProperties => ({opacity: p(start), translate: `0px ${(1 - p(start)) * 24}px`});
	if (frame < LOGIN_T.tagline - 2) return null;
	const away = p(LOGIN_T.shrink - 4, 14);
	return (
		<>
			<div style={{position: 'absolute', left: 0, right: 0, top: 700, textAlign: 'center', color: '#fff', fontFamily, opacity: 1 - away, translate: `0px ${-30 * away}px`}}>
				<div style={{...rise(LOGIN_T.tagline), fontSize: 66, fontWeight: 800, letterSpacing: '-0.02em'}}>
					<span style={{color: C.amber}}>100%</span> confidențial
				</div>
				<div style={{...rise(LOGIN_T.tagline + 8), fontSize: 26, opacity: 0.8 * p(LOGIN_T.tagline + 8), marginTop: 10}}>
					Datele firmei tale rămân doar ale tale.
				</div>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 806, textAlign: 'center', color: '#fff', fontFamily}}>
				<div style={{...rise(LOGIN_T.caption), fontSize: 50, fontWeight: 800, letterSpacing: '-0.02em'}}>
					Pe orice dispozitiv, <span style={{color: C.amber}}>de oriunde.</span>
				</div>
				<div style={{...rise(LOGIN_T.logo), marginTop: 44, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 28}}>
					<LogoLockup size={46} />
					<div style={{width: 2, height: 36, background: 'rgba(255,255,255,0.25)'}} />
					<div style={{fontSize: 24, fontWeight: 700, color: C.amber}}>dispatchmaster.uk</div>
				</div>
			</div>
		</>
	);
};

// ---- On any device ------------------------------------------------------
const DEVICE_BOTTOM = 740;

/** A tiny, generic DispatchMaster screen: teal bar, optional sidebar, cards and a chart. */
const MiniApp: React.FC<{w: number; h: number; sidebar: boolean; draw: number}> = ({w, h, sidebar, draw}) => {
	const bar = Math.max(14, h * 0.08);
	const side = sidebar ? w * 0.17 : 0;
	const pad = Math.max(6, w * 0.025);
	const cols = sidebar ? 4 : 2;
	const cw = (w - side - pad * (cols + 1)) / cols;
	const ch = Math.max(18, h * 0.12);
	const chartTop = bar + pad * 2 + ch;
	const chartH = h - chartTop - pad;
	const pts = Array.from({length: 12}, (_, i) => [i / 11, 0.5 + 0.35 * Math.sin(i * 0.9) * (i % 3 === 0 ? 0.6 : 1) - i * 0.02]);
	const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${(x * (w - side - pad * 2)).toFixed(1)} ${(y * chartH * 0.8 + chartH * 0.1).toFixed(1)}`).join('');
	return (
		<div style={{position: 'absolute', inset: 0, background: C.bg, overflow: 'hidden'}}>
			<div style={{position: 'absolute', left: 0, right: 0, top: 0, height: bar, background: C.teal, display: 'flex', alignItems: 'center', paddingLeft: pad}}>
				<div style={{width: bar * 0.55, height: bar * 0.55, borderRadius: 3, background: C.tealMark, border: `1.5px solid ${C.amber}`}} />
				<div style={{marginLeft: 5, width: bar * 2.2, height: bar * 0.22, borderRadius: 2, background: C.amber, opacity: 0.85}} />
			</div>
			{sidebar ? (
				<div style={{position: 'absolute', left: 0, top: bar, bottom: 0, width: side, background: C.teal, padding: pad * 0.8}}>
					{Array.from({length: 8}, (_, i) => (
						<div key={i} style={{height: h * 0.022, borderRadius: 2, marginBottom: h * 0.028, background: i === 2 ? C.amber : 'rgba(255,255,255,0.28)', width: `${70 + ((i * 17) % 25)}%`}} />
					))}
				</div>
			) : null}
			{Array.from({length: cols}, (_, i) => (
				<div
					key={i}
					style={{
						position: 'absolute',
						left: side + pad + i * (cw + pad),
						top: bar + pad,
						width: cw,
						height: ch,
						borderRadius: 4,
						background: i === 0 ? C.tealPanel : '#fff',
						border: `1px solid ${C.border}`,
						opacity: interpolate(draw, [i * 0.1, i * 0.1 + 0.3], [0, 1], clamp),
					}}
				>
					<div style={{position: 'absolute', left: '12%', top: '22%', width: '45%', height: '18%', borderRadius: 2, background: i === 0 ? C.amber : '#CBD5E1'}} />
					<div style={{position: 'absolute', left: '12%', top: '55%', width: '65%', height: '22%', borderRadius: 2, background: i === 0 ? '#fff' : C.text, opacity: 0.8}} />
				</div>
			))}
			<div style={{position: 'absolute', left: side + pad, top: chartTop, width: w - side - pad * 2, height: chartH, background: '#fff', borderRadius: 4, border: `1px solid ${C.border}`}}>
				<svg width={w - side - pad * 2} height={chartH} style={{position: 'absolute', inset: 0}}>
					<path d={d} fill="none" stroke={C.truckTeal} strokeWidth={Math.max(1.5, w * 0.005)} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
				</svg>
			</div>
		</div>
	);
};

/** Small amber lock that pops onto each screen. */
const LockBadge: React.FC<{size: number; pop: number}> = ({size, pop}) => (
	<div
		style={{
			position: 'absolute',
			right: size * 0.35,
			bottom: size * 0.35,
			width: size,
			height: size,
			borderRadius: size / 2,
			background: C.amber,
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			scale: String(pop),
			boxShadow: '0 4px 12px rgba(0,0,0,0.25)',
		}}
	>
		<Lock size={size * 0.55} color={C.teal} strokeWidth={2.6} />
	</div>
);

type Dev = {kind: 'phone' | 'tablet' | 'laptop' | 'pc'; w: number; h: number; x: number};
const DEVICES: Dev[] = (() => {
	const list: Omit<Dev, 'x'>[] = [
		{kind: 'phone', w: 150, h: 300},
		{kind: 'tablet', w: 250, h: 340},
		{kind: 'laptop', w: 440, h: 276},
		{kind: 'pc', w: 520, h: 300},
	];
	const gap = 70;
	const extra = (k: Dev['kind']) => (k === 'laptop' ? 60 : 0); // the laptop base is wider than its screen
	const total = list.reduce((a, d) => a + d.w + 2 * extra(d.kind), 0) + gap * (list.length - 1);
	let x = 960 - total / 2;
	return list.map((d) => {
		const out = {...d, x: x + extra(d.kind)};
		x += d.w + 2 * extra(d.kind) + gap;
		return out;
	});
})();

const Devices: React.FC = () => {
	const frame = useCurrentFrame();
	if (frame < LOGIN_T.devices - 2) return null;
	return (
		<>
			{DEVICES.map((d, i) => {
				const start = LOGIN_T.devices + i * 6;
				const e = interpolate(frame, [start, start + 20], [0, 1], {...clamp, easing: easeInOut});
				const draw = interpolate(frame, [start + 10, start + 40], [0, 1], {...clamp, easing: easeInOut});
				const pop = interpolate(frame, [start + 26, start + 32, start + 38], [0, 1.2, 1], {...clamp, easing: easeInOut});
				const bezel = d.kind === 'phone' ? 9 : d.kind === 'tablet' ? 12 : 10;
				const radius = d.kind === 'phone' ? 26 : d.kind === 'tablet' ? 22 : 12;
				const standH = d.kind === 'pc' ? 70 : d.kind === 'laptop' ? 18 : 0;
				const top = DEVICE_BOTTOM - d.h - standH;
				return (
					<div key={d.kind} style={{position: 'absolute', left: d.x, top, width: d.w, opacity: e, translate: `0px ${(1 - e) * 60}px`}}>
						<div
							style={{
								position: 'relative',
								width: d.w,
								height: d.h,
								borderRadius: radius,
								background: '#0B1416',
								border: '2px solid rgba(255,255,255,0.18)',
								boxShadow: '0 30px 60px rgba(0,0,0,0.4)',
							}}
						>
							<div style={{position: 'absolute', inset: bezel, borderRadius: Math.max(4, radius - bezel), overflow: 'hidden'}}>
								<MiniApp w={d.w - bezel * 2} h={d.h - bezel * 2} sidebar={d.kind === 'laptop' || d.kind === 'pc'} draw={draw} />
								<LockBadge size={d.kind === 'phone' ? 30 : 36} pop={pop} />
							</div>
						</div>
						{d.kind === 'laptop' ? (
							<div style={{position: 'absolute', left: -60, top: d.h, width: d.w + 120, height: standH, borderRadius: '0 0 14px 14px', background: 'linear-gradient(#C9D2D6, #8E9AA0)'}}>
								<div style={{margin: '0 auto', width: 90, height: 6, borderRadius: '0 0 6px 6px', background: 'rgba(0,0,0,0.18)'}} />
							</div>
						) : null}
						{d.kind === 'pc' ? (
							<>
								<div style={{position: 'absolute', left: d.w / 2 - 22, top: d.h, width: 44, height: standH - 10, background: 'linear-gradient(90deg, #8E9AA0, #C9D2D6, #8E9AA0)'}} />
								<div style={{position: 'absolute', left: d.w / 2 - 100, top: d.h + standH - 12, width: 200, height: 12, borderRadius: 8, background: '#B7C1C6'}} />
							</>
						) : null}
					</div>
				);
			})}
		</>
	);
};

const Field: React.FC<{label: string; placeholder: string; Icon: React.FC<{size?: number; color?: string}>; style: React.CSSProperties}> = ({label, placeholder, Icon, style}) => (
	<div style={{marginTop: 26, ...style}}>
		<div style={{fontSize: 16, fontWeight: 700, marginBottom: 8}}>{label}</div>
		<div
			style={{
				height: 58,
				borderRadius: 14,
				border: `1px solid ${C.border}`,
				background: C.card,
				display: 'flex',
				alignItems: 'center',
				gap: 12,
				padding: '0 18px',
				fontSize: 18,
				color: '#94A3B8',
			}}
		>
			<Icon size={20} color="#94A3B8" /> {placeholder}
		</div>
	</div>
);
