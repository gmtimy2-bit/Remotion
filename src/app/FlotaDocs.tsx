import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {Bell, CircleCheck, Clock, Search, ShieldCheck, TriangleAlert, Truck} from 'lucide-react';
import {C} from '../brand';
import {FlotaHeader} from './FlotaMaint';
import {PlateChip, clamp, easeInOut, useHighlight, useProgress} from './ui';
import {curve} from '../curves';

// Flotă › Camioane › Documente: every truck's papers with their expiry dates,
// and the alerts the app sends before something runs out. Built before Timi's
// screenshot of this tab arrived, so the layout is a best guess. All data invented.

export const DOCS_T = {
	rowPop: 12, // first plate pops; each next row 5 frames later
	soon: 78, // cells about to expire start to pulse
	notify: 96, // the alerts slide in, one after another
	exit: 136, // they fly into the bell in the top bar, bottom one first
};

// Bell in the top bar, in this page's coordinates (content starts at 270, 72).
const BELL = {x: 1920 - 24 - 42 - 12 - 42 - 12 - 21 - 270, y: 36 - 72};
const ALERT_COUNT = 5; // header + 4 alerts
/** When stack item k (0 = header) reaches the bell, relative to the page. */
export const alertLanding = (k: number) => DOCS_T.exit + (ALERT_COUNT - 1 - k) * 4 + 16;

type S = 'ok' | 'soon';
const DOCS = ['ITP', 'RCA', 'CASCO', 'Rovinietă', 'Licență comunitară', 'Tahograf'];
const ROWS: {plate: string; model: string; d: [string, S, string?][]}[] = [
	{plate: 'B 101 DMO', model: 'Volvo FH500 · 2021', d: [['14.05.2027', 'ok'], ['02.03.2027', 'ok'], ['02.03.2027', 'ok'], ['31.12.2026', 'ok'], ['18.08.2028', 'ok'], ['09.10.2027', 'ok']]},
	{plate: 'B 118 DMO', model: 'MAN TGX 18.510 · 2022', d: [['21.07.2027', 'ok'], ['11.06.2027', 'ok'], ['11.06.2027', 'ok'], ['31.01.2027', 'ok'], ['18.08.2028', 'ok'], ['22.04.2027', 'ok']]},
	{plate: 'B 124 DMO', model: 'Scania R500 · 2022', d: [['03.04.2027', 'ok'], ['27.02.2027', 'ok'], ['—', 'ok'], ['31.03.2027', 'ok'], ['18.08.2028', 'ok'], ['16.12.2026', 'soon', 'în 4 zile']]},
	{plate: 'B 137 DMO', model: 'Scania R450 · 2021', d: [['30.09.2027', 'ok'], ['19.12.2026', 'soon', 'în 7 zile'], ['19.12.2026', 'soon', 'în 7 zile'], ['31.12.2026', 'ok'], ['18.08.2028', 'ok'], ['05.06.2027', 'ok']]},
	{plate: 'B 142 DMO', model: 'DAF XF 480 · 2022', d: [['12.11.2027', 'ok'], ['08.08.2027', 'ok'], ['08.08.2027', 'ok'], ['31.12.2026', 'ok'], ['18.08.2028', 'ok'], ['30.01.2027', 'ok']]},
	{plate: 'B 156 DMO', model: 'Iveco S-Way · 2023', d: [['24.12.2026', 'soon', 'în 12 zile'], ['14.04.2027', 'ok'], ['14.04.2027', 'ok'], ['31.12.2026', 'ok'], ['18.08.2028', 'ok'], ['11.09.2027', 'ok']]},
	{plate: 'B 163 DMO', model: 'Volvo FH500 · 2023', d: [['06.06.2027', 'ok'], ['01.05.2027', 'ok'], ['01.05.2027', 'ok'], ['31.12.2026', 'ok'], ['18.08.2028', 'ok'], ['19.03.2027', 'ok']]},
	{plate: 'B 171 DMO', model: 'MAN TGX 18.470 · 2020', d: [['17.02.2027', 'ok'], ['23.01.2027', 'ok'], ['—', 'ok'], ['31.12.2026', 'ok'], ['18.08.2028', 'ok'], ['27.07.2027', 'ok']]},
	{plate: 'B 189 DMO', model: 'DAF XF 480 · 2022', d: [['09.08.2027', 'ok'], ['15.03.2027', 'ok'], ['15.03.2027', 'ok'], ['31.12.2026', 'ok'], ['18.08.2028', 'ok'], ['02.11.2027', 'ok']]},
	{plate: 'B 204 DMO', model: 'Scania R460 · 2020', d: [['28.10.2027', 'ok'], ['30.06.2027', 'ok'], ['30.06.2027', 'ok'], ['15.12.2026', 'soon', 'în 3 zile'], ['18.08.2028', 'ok'], ['14.05.2027', 'ok']]},
	{plate: 'B 216 DMO', model: 'Volvo FH460 · 2024', d: [['20.01.2028', 'ok'], ['04.09.2027', 'ok'], ['04.09.2027', 'ok'], ['31.12.2026', 'ok'], ['18.08.2028', 'ok'], ['08.02.2028', 'ok']]},
	{plate: 'B 225 DMO', model: 'DAF XF 480 · 2020', d: [['05.03.2027', 'ok'], ['22.10.2027', 'ok'], ['22.10.2027', 'ok'], ['31.12.2026', 'ok'], ['18.08.2028', 'ok'], ['25.08.2027', 'ok']]},
];

const ST: Record<S, {color: string; bg: string}> = {
	ok: {color: C.green, bg: 'transparent'},
	soon: {color: '#C2410C', bg: '#FFEDD5'},
};

const COLS = [290, 190, 190, 190, 190, 210, 190];
const ROW_H = 56;

const ALERTS: {doc: string; plate: string; when: string}[] = [
	{doc: 'Rovinieta', plate: 'B 204 DMO', when: 'expiră în 3 zile'},
	{doc: 'Calibrarea tahografului', plate: 'B 124 DMO', when: 'expiră în 4 zile'},
	{doc: 'RCA și CASCO', plate: 'B 137 DMO', when: 'expiră în 7 zile'},
	{doc: 'ITP-ul', plate: 'B 156 DMO', when: 'expiră în 12 zile'},
];

export const FlotaDocsPage: React.FC = () => {
	const enter = useProgress(0, 10);
	return (
		<div style={{position: 'absolute', inset: 0, padding: '18px 24px'}}>
			<FlotaHeader sub="Documente" />
			<div style={{display: 'flex', gap: 8, marginTop: 10, alignItems: 'center', opacity: enter}}>
				<div style={{width: 240, height: 34, borderRadius: 9, border: `1px solid ${C.border}`, background: C.card, display: 'flex', alignItems: 'center', gap: 6, padding: '0 10px', color: '#94A3B8', fontSize: 14}}>
					<Search size={15} /> Filtrează...
				</div>
				<div style={{width: 20}} />
				{[
					['Toate', 17, C.text],
					['Valabile', 13, C.green],
					['Expiră curând', 4, '#C2410C'],
					['Expirate', 0, C.red],
				].map(([t, n, c]) => (
					<div
						key={t as string}
						style={{
							height: 32,
							padding: '0 12px',
							borderRadius: 9,
							border: `1px solid ${C.border}`,
							background: t === 'Toate' ? C.card : 'transparent',
							fontSize: 13.5,
							fontWeight: 600,
							display: 'flex',
							alignItems: 'center',
							gap: 6,
						}}
					>
						<span style={{color: c as string}}>{t}</span> <span style={{opacity: 0.6}}>{n}</span>
					</div>
				))}
			</div>
			<div style={{marginTop: 12, background: C.card, borderRadius: 12, border: `1px solid ${C.border}`, width: COLS.reduce((a, b) => a + b, 0), opacity: enter}}>
				<div style={{display: 'flex', height: 38, alignItems: 'center', fontSize: 12, fontWeight: 700, color: C.muted, letterSpacing: '0.04em', borderBottom: `1px solid ${C.border}`}}>
					{['CAMION', ...DOCS.map((d) => d.toUpperCase())].map((h, i) => (
						<div key={h} style={{width: COLS[i], padding: '0 14px'}}>
							{h}
						</div>
					))}
				</div>
				{ROWS.map((r, i) => (
					<DocRow key={r.plate} r={r} i={i} />
				))}
			</div>
			<Alerts />
		</div>
	);
};

const DocRow: React.FC<{r: (typeof ROWS)[number]; i: number}> = ({r, i}) => {
	const frame = useCurrentFrame();
	const h = useHighlight(DOCS_T.rowPop + i * 3, 16);
	const pulse = frame >= DOCS_T.soon ? interpolate(Math.sin((frame - DOCS_T.soon) / 5), [-1, 1], [0, 1]) : 0;
	const lit = interpolate(frame, [DOCS_T.soon - 8, DOCS_T.soon + 6], [0, 1], {...clamp, easing: easeInOut});
	return (
		<div style={{display: 'flex', height: ROW_H, alignItems: 'center', borderTop: i ? `1px solid ${C.border}` : undefined, fontSize: 14}}>
			<div style={{width: COLS[0], padding: '0 14px', display: 'flex', alignItems: 'center', gap: 10}}>
				<Truck size={18} color={C.muted} />
				<div>
					<div style={{display: 'inline-block', scale: String(1 + 0.22 * h), transformOrigin: 'left center', position: 'relative', zIndex: h > 0.01 ? 2 : 1}}>
						<PlateChip plate={r.plate} size={13} />
					</div>
					<div style={{fontSize: 11.5, color: C.muted, marginTop: 2, whiteSpace: 'nowrap'}}>{r.model}</div>
				</div>
			</div>
			{r.d.map(([date, st, note], j) => {
				const s = ST[st];
				const urgent = st !== 'ok';
				return (
					<div key={j} style={{width: COLS[j + 1], padding: '0 10px'}}>
						<div
							style={{
								display: 'inline-flex',
								flexDirection: 'column',
								padding: '4px 8px',
								borderRadius: 8,
								background: urgent ? `rgba(255,237,213,${lit})` : 'transparent',
								boxShadow: urgent ? `0 0 0 ${3 * pulse * lit}px #EA580C40` : undefined,
							}}
						>
							<span style={{fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 13, fontWeight: urgent ? 700 : 500, color: urgent && lit > 0.5 ? s.color : C.text}}>
								{date}
							</span>
							<span style={{display: 'flex', alignItems: 'center', gap: 4, fontSize: 11.5, fontWeight: 600, color: urgent && lit > 0.5 ? s.color : C.green}}>
								{date === '—' ? null : urgent && lit > 0.5 ? (
									<>
										<Clock size={11} /> {note}
									</>
								) : (
									<>
										<CircleCheck size={11} /> valabil
									</>
								)}
							</span>
						</div>
					</div>
				);
			})}
		</div>
	);
};

// Alerts stack in the corner: the app warns before the paperwork runs out.
// Then they fly into the bell, one after another.
const toBell = curve('alertsToBell');
const Alerts: React.FC = () => {
	const frame = useCurrentFrame();
	const head = useProgress(DOCS_T.notify, 14);
	const ref = {left: 1650 - 24 - 410, top: 86};
	// rough centre of stack item k, to aim it at the bell
	const centre = (k: number) => [ref.left + 205, k === 0 ? ref.top + 30 : ref.top + 70 + (k - 1) * 68 + 29];
	const fly = (k: number): React.CSSProperties => {
		const t = interpolate(frame, [alertLanding(k) - 16, alertLanding(k)], [0, 1], {...clamp, easing: toBell});
		if (t <= 0) return {};
		const [cx, cy] = centre(k);
		return {
			translate: `${(BELL.x - cx) * t}px ${(BELL.y - cy) * t}px`,
			scale: String(1 - 0.92 * t),
			opacity: interpolate(t, [0.7, 1], [1, 0], clamp),
		};
	};
	return (
		<div style={{position: 'absolute', right: 24, top: 86, width: 410, display: 'flex', flexDirection: 'column', gap: 10, zIndex: 5}}>
			<div style={{opacity: head, translate: `${(1 - head) * 40}px 0px`}}>
				<div
					style={{
						background: C.teal,
						color: '#fff',
						borderRadius: 14,
						padding: '12px 16px',
						display: 'flex',
						alignItems: 'center',
						gap: 10,
						boxShadow: '0 18px 40px rgba(15,27,45,0.25)',
						...fly(0),
					}}
				>
					<ShieldCheck size={22} color={C.amber} />
					<div>
						<div style={{fontWeight: 800, fontSize: 16}}>Alerte documente</div>
						<div style={{fontSize: 13, opacity: 0.75}}>Te anunțăm cu 30 de zile înainte să expire</div>
					</div>
				</div>
			</div>
			{ALERTS.map((a, i) => {
				const s = interpolate(frame, [DOCS_T.notify + 12 + i * 9, DOCS_T.notify + 28 + i * 9], [0, 1], {...clamp, easing: easeInOut});
				return (
					<div key={a.plate + a.doc} style={{opacity: s, translate: `${(1 - s) * 60}px 0px`}}>
						<div
							style={{
								background: C.card,
								borderRadius: 12,
								border: `1px solid ${C.border}`,
								borderLeft: `4px solid ${i === 0 ? C.red : '#EA580C'}`,
								padding: '10px 14px',
								display: 'flex',
								alignItems: 'center',
								gap: 12,
								boxShadow: '0 12px 28px rgba(15,27,45,0.16)',
								...fly(i + 1),
							}}
						>
							<div style={{width: 34, height: 34, borderRadius: 10, background: i === 0 ? '#FDE8E8' : '#FFEDD5', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
								{i === 0 ? <TriangleAlert size={17} color={C.red} /> : <Bell size={17} color="#C2410C" />}
							</div>
							<div style={{flex: 1}}>
								<div style={{fontWeight: 700, fontSize: 14.5}}>
									{a.doc} {a.when}
								</div>
								<div style={{fontSize: 12.5, color: C.muted, marginTop: 1}}>{a.plate} · notificare trimisă dispecerului</div>
							</div>
						</div>
					</div>
				);
			})}
		</div>
	);
};
