import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {ChartColumn, ChevronDown, ChevronLeft, ChevronRight, Coins, Gauge, Receipt, RefreshCw, Route, TrendingUp, Truck, User} from 'lucide-react';
import {C} from '../brand';
import {Card, PlateChip, clamp, easeInOut, highlightStyle, useHighlight, useProgress} from './ui';

// Rapoarte › Performanță, rebuilt from Timi's screenshot. All numbers invented.

export const PERF_T = {
	kpiPop: 16, // each next KPI 8 frames later
	chart: 24,
};

const KPIS: {label: string; value: string; unit: string; sub: string; Icon: React.FC<{size?: number}>; dark?: boolean}[] = [
	{label: 'Total încasări', value: '2,184,306.40', unit: 'EUR', sub: '2.731 curse', Icon: Coins, dark: true},
	{label: 'Total costuri', value: '715,382.95', unit: 'EUR', sub: 'Combustibil, taxe, mentenanță', Icon: Receipt},
	{label: 'Profit', value: '1,468,923.45', unit: 'EUR', sub: 'Marjă 67,2%', Icon: TrendingUp},
	{label: 'Total kilometri', value: '1,286,410.00', unit: 'GPS km', sub: '20.412,6 h condus', Icon: Route},
	{label: 'Venit / KM', value: '1.70', unit: '€ / GPS km', sub: 'pe km încărcat: € 1,83', Icon: Gauge},
	{label: 'Cost / KM', value: '0.56', unit: '€ / GPS km', sub: 'pe km încărcat: € 0,60', Icon: Gauge},
];

const MONTHS = ['Feb', 'Mar', 'Apr', 'Mai', 'Iun', 'Iul', 'Aug', 'Sept', 'Oct', 'Nov'];
const INC = [104, 212, 246, 251, 229, 263, 241, 237, 272, 189];
const COST = [33, 70, 82, 84, 77, 86, 76, 78, 85, 58];

const TRUCKS = [
	['B 101 DMO', 18, '15,240.00', '4,410.20', '10,829.80'],
	['B 118 DMO', 6, '5,920.00', '3,870.15', '2,049.85'],
	['B 124 DMO', 20, '16,105.40', '5,012.66', '11,092.74'],
	['B 137 DMO', 22, '18,330.10', '5,640.08', '12,690.02'],
];

export const PerformantaPage: React.FC = () => {
	const enter = useProgress(0, 12);
	return (
		<div style={{position: 'absolute', inset: 0, padding: '18px 0', display: 'flex', justifyContent: 'center', opacity: enter}}>
			<div style={{width: 1180}}>
				{/* period bar */}
				<Card style={{padding: '8px 12px', display: 'flex', alignItems: 'center', gap: 10}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 10, border: `1px solid ${C.border}`, borderRadius: 9, padding: '4px 10px', fontWeight: 700}}>
						<ChevronLeft size={15} color={C.muted} /> 2026 <ChevronRight size={15} color={C.muted} />
					</div>
					<div style={{display: 'flex', background: '#F1F5F9', borderRadius: 9, padding: 3, fontSize: 14, fontWeight: 700}}>
						<span style={{background: '#fff', borderRadius: 7, padding: '4px 12px'}}>Lunar</span>
						<span style={{padding: '4px 12px', color: C.muted}}>Săptămânal</span>
					</div>
					<div style={{flex: 1}} />
					<span style={{fontSize: 13, color: C.muted}}>Actualizat la 09:14</span>
					<div style={{display: 'flex', alignItems: 'center', gap: 6, border: `1px solid ${C.border}`, borderRadius: 9, padding: '5px 12px', fontSize: 14, fontWeight: 700}}>
						<RefreshCw size={14} /> Reîncarcă
					</div>
				</Card>

				<div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginTop: 14}}>
					{KPIS.map((k, i) => (
						<Kpi key={k.label} k={k} i={i} />
					))}
				</div>

				<Card style={{marginTop: 14, padding: '16px 22px', height: 400}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 10}}>
						<div style={{width: 36, height: 36, borderRadius: 10, background: '#E0F2F1', color: '#0E9384', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
							<ChartColumn size={18} />
						</div>
						<div>
							<div style={{fontWeight: 800, fontSize: 18}}>Încasări și costuri</div>
							<div style={{fontSize: 13, color: C.muted}}>2026 · Lunar</div>
						</div>
					</div>
					<div style={{display: 'flex', gap: 16, fontSize: 13, color: C.muted, marginTop: 10}}>
						<span style={{display: 'flex', alignItems: 'center', gap: 6}}>
							<span style={{width: 14, height: 3, background: '#0E9384'}} /> Încasări
						</span>
						<span style={{display: 'flex', alignItems: 'center', gap: 6}}>
							<span style={{width: 14, height: 3, background: '#E58A2B'}} /> Costuri
						</span>
					</div>
					<Chart />
				</Card>

				{/* per-truck report (below the camera framing) */}
				<div style={{display: 'flex', gap: 8, marginTop: 16, fontSize: 14, fontWeight: 700}}>
					<span style={{display: 'flex', alignItems: 'center', gap: 6, background: C.card, borderRadius: 8, padding: '5px 10px', border: `1px solid ${C.border}`}}>
						<Truck size={14} /> Raport pe camioane
					</span>
					<span style={{display: 'flex', alignItems: 'center', gap: 6, color: C.muted, padding: '5px 10px'}}>
						<User size={14} /> Raport pe șoferi
					</span>
				</div>
				<Card style={{marginTop: 8, padding: '12px 18px'}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800}}>
						<ChevronDown size={16} /> Noiembrie 2026
					</div>
					{TRUCKS.map((t) => (
						<div key={t[0] as string} style={{display: 'flex', alignItems: 'center', fontSize: 14, height: 36, borderTop: `1px solid ${C.border}`, fontFamily: 'ui-monospace, Menlo, monospace'}}>
							<div style={{width: 200}}>
								<PlateChip plate={t[0] as string} size={12} />
							</div>
							<div style={{width: 120, textAlign: 'right'}}>{t[1]}</div>
							<div style={{width: 200, textAlign: 'right'}}>{t[2]}</div>
							<div style={{width: 200, textAlign: 'right'}}>{t[3]}</div>
							<div style={{width: 200, textAlign: 'right', color: C.green}}>{t[4]}</div>
						</div>
					))}
				</Card>
			</div>
		</div>
	);
};

const Kpi: React.FC<{k: (typeof KPIS)[number]; i: number}> = ({k, i}) => {
	const start = PERF_T.kpiPop + i * 8;
	const h = useHighlight(start, 24);
	const muted = k.dark ? 'rgba(255,255,255,0.7)' : C.muted;
	return (
		<Card dark={k.dark} style={{padding: '14px 18px', height: 104, ...highlightStyle(h)}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: muted, fontWeight: 600}}>
				<k.Icon size={14} /> {k.label}
			</div>
			<div style={{fontSize: 30, fontWeight: 800, letterSpacing: '-0.02em', marginTop: 4}}>
				{k.value} <span style={{fontSize: 14, fontWeight: 600, color: muted}}>{k.unit}</span>
			</div>
			<div style={{fontSize: 12, color: muted, marginTop: 2}}>{k.sub}</div>
		</Card>
	);
};

const Chart: React.FC = () => {
	const frame = useCurrentFrame();
	const H = 250;
	return (
		<div style={{position: 'relative', marginTop: 12, height: H + 24}}>
			{[0, 100, 200, 300].map((v) => (
				<div key={v} style={{position: 'absolute', left: 40, right: 0, top: H - (v / 320) * H, borderTop: `1px dashed ${C.border}`}}>
					<span style={{position: 'absolute', left: -40, top: -8, fontSize: 11, color: C.muted}}>{v}k</span>
				</div>
			))}
			<div style={{position: 'absolute', left: 50, right: 10, top: 0, height: H, display: 'flex', alignItems: 'flex-end', gap: 30}}>
				{MONTHS.map((m, i) => {
					const g = interpolate(frame, [PERF_T.chart + i * 3, PERF_T.chart + 22 + i * 3], [0, 1], {...clamp, easing: easeInOut});
					return (
						<div key={m} style={{flex: 1, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 6, height: '100%', position: 'relative'}}>
							<div style={{width: 22, height: (INC[i] / 320) * H * g, background: '#0E9384', borderRadius: '4px 4px 0 0'}} />
							<div style={{width: 22, height: (COST[i] / 320) * H * g, background: '#E58A2B', borderRadius: '4px 4px 0 0'}} />
							<div style={{position: 'absolute', bottom: -20, fontSize: 12, color: C.muted}}>{m}</div>
						</div>
					);
				})}
			</div>
		</div>
	);
};
