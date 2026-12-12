import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {ArrowRight, Globe, Lock, LogOut, Mail, Settings, User} from 'lucide-react';
import {C, fontFamily} from '../brand';
import {LogoLockup} from '../components/Logo';
import {clamp, easeInOut} from './ui';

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
	logo: 140,
	end: 196,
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

			<LockMorph morph={morph} enter={p(LOGIN_T.form + 12)} />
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

/** After the lock clicks shut: the promise, then the logo. */
const Outro: React.FC = () => {
	const frame = useCurrentFrame();
	const p = (start: number, dur = 18) => interpolate(frame, [start, start + dur], [0, 1], {...clamp, easing: easeInOut});
	const rise = (start: number): React.CSSProperties => ({opacity: p(start), translate: `0px ${(1 - p(start)) * 24}px`});
	if (frame < LOGIN_T.tagline - 2) return null;
	return (
		<div style={{position: 'absolute', left: 0, right: 0, top: 700, textAlign: 'center', color: '#fff', fontFamily}}>
			<div style={{...rise(LOGIN_T.tagline), fontSize: 66, fontWeight: 800, letterSpacing: '-0.02em'}}>
				<span style={{color: C.amber}}>100%</span> confidențial
			</div>
			<div style={{...rise(LOGIN_T.tagline + 8), fontSize: 26, opacity: 0.8 * p(LOGIN_T.tagline + 8), marginTop: 10}}>
				Datele firmei tale rămân doar ale tale.
			</div>
			<div style={{...rise(LOGIN_T.logo), marginTop: 70, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 28}}>
				<LogoLockup size={52} />
				<div style={{width: 2, height: 40, background: 'rgba(255,255,255,0.25)'}} />
				<div style={{fontSize: 26, fontWeight: 700, color: C.amber}}>dispatchmaster.uk</div>
			</div>
		</div>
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
