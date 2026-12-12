import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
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

export const LOGIN_T = {panel: 0, text: 10, form: 16};

export const LoginPage: React.FC = () => {
	const frame = useCurrentFrame();
	const p = (start: number, dur = 18) => interpolate(frame, [start, start + dur], [0, 1], {...clamp, easing: easeInOut});
	const panel = p(LOGIN_T.panel, 20);
	const rise = (start: number): React.CSSProperties => ({opacity: p(start), translate: `0px ${(1 - p(start)) * 26}px`});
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

			<div style={{position: 'absolute', left: 860, right: 0, top: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
				<div style={{width: 520, ...rise(LOGIN_T.form)}}>
					<div style={{fontSize: 40, fontWeight: 800, letterSpacing: '-0.01em'}}>Bine ai revenit</div>
					<div style={{fontSize: 19, color: C.muted, marginTop: 6}}>Conectează-te la contul tău</div>
					<Field label="Email" placeholder="nume@firma.ro" Icon={Mail} style={rise(LOGIN_T.form + 4)} />
					<Field label="Parolă" placeholder="Introdu parola" Icon={Lock} style={rise(LOGIN_T.form + 8)} />
					<div style={{...rise(LOGIN_T.form + 10), textAlign: 'right', marginTop: 12, color: C.tealActive, fontWeight: 600, fontSize: 16}}>Ai uitat parola?</div>
					<div
						style={{
							...rise(LOGIN_T.form + 12),
							marginTop: 24,
							height: 60,
							borderRadius: 14,
							background: C.teal,
							color: '#fff',
							fontWeight: 800,
							fontSize: 20,
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
						}}
					>
						Conectare
					</div>
				</div>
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
