
import React, { useEffect, useMemo, useState } from 'react'
import Plotly from 'plotly.js-dist-min'
import { fetchAgentIcons, initials } from '../lib/riotIcons.js'
import agents from '../agents.json'

function classNames(...c){ return c.filter(Boolean).join(' ') }

function normalize(a){
  const s = a.Aggro + a.Control + a.Midrange;
  if(!s) return {A:0,C:0,M:0};
  return {A:a.Aggro/s, C:a.Control/s, M:a.Midrange/s};
}

function leanAndCounter(agg,ctrl,mid){
  const arr = [['Aggro',agg],['Control',ctrl],['Midrange',mid]].sort((x,y)=>y[1]-x[1]);
  const lean = arr[0]?.[0] ?? '—';
  const counter = lean==='Aggro'
    ? 'Counter with Control: deny space, stall tempo, play info and crossfires.'
    : lean==='Control'
      ? 'Counter with Midrange: flexible info, repositions, retake setups, reclaim space.'
      : lean==='Midrange'
        ? 'Counter with Aggro: fast execs, catalytic ults, force movement before they adapt.'
        : '';
  return { lean, counter };
}

const ALL_NAMES = agents.map(a=>a.Agent).sort();

export default function CompAnalyzer(){
  const [icons, setIcons] = useState({});
  const [picks, setPicks] = useState([null,null,null,null,null]);

  useEffect(()=>{
    (async ()=>{
      const m = await fetchAgentIcons();
      setIcons(m);
    })();
  },[]);

  const selected = picks.map(n => agents.find(a=>a.Agent===n)).filter(Boolean);

  const totals = selected.reduce((acc,a)=>{
    acc.agg += a.Aggro; acc.ctrl+=a.Control; acc.mid+=a.Midrange;
    return acc;
  }, {agg:0,ctrl:0,mid:0});

  const centroid = useMemo(()=>{
    if(!selected.length) return null;
    const A = selected.reduce((s,a)=>s+a.A,0)/selected.length;
    const C = selected.reduce((s,a)=>s+a.C,0)/selected.length;
    const M = selected.reduce((s,a)=>s+a.M,0)/selected.length;
    return {A,C,M};
  },[selected]);

  useEffect(()=>{
    const allTrace = {
      type: 'scatterternary',
      mode: 'markers',
      a: agents.map(x=>x.A),
      b: agents.map(x=>x.C),
      c: agents.map(x=>x.M),
      text: agents.map(x=>`${x.Agent}<br>Aggro ${x.Aggro} | Control ${x.Control} | Mid ${x.Midrange}`),
      hovertemplate: '%{text}<extra></extra>',
      marker: { size: 8, opacity: 0.32, symbol: 'circle-open', line:{color:'#4b86ff',width:1} },
      name: 'All Agents'
    };

    const selTrace = selected.length ? {
      type: 'scatterternary',
      mode: 'markers+text',
      a: selected.map(x=>x.A),
      b: selected.map(x=>x.C),
      c: selected.map(x=>x.M),
      text: selected.map(x=>x.Agent),
      textposition: 'top center',
      marker: { size: 14, color: '#ffd166', line: { color: '#ffb703', width: 1.5 } },
      name: 'Selected'
    } : null;

    const centroidTrace = centroid ? {
      type: 'scatterternary',
      mode: 'markers',
      a: [centroid.A],
      b: [centroid.C],
      c: [centroid.M],
      marker: { size: 20, color: '#06d6a0', symbol: 'star' },
      name: 'Centroid'
    } : null;

    const data = [allTrace, ...(selTrace?[selTrace]:[]), ...(centroidTrace?[centroidTrace]:[])];
    const layout = {
      paper_bgcolor:'#0f1520', plot_bgcolor:'#0f1520', font:{color:'#e6edf3'},
      ternary: {
        sum: 1,
        aaxis: { title: {text:'Aggro'}, min: 0, linewidth: 1, linecolor:'#203046', tickcolor:'#203046', gridcolor:'#203046' },
        baxis: { title: {text:'Control'}, min: 0, linewidth: 1, linecolor:'#203046', tickcolor:'#203046', gridcolor:'#203046' },
        caxis: { title: {text:'Midrange'}, min: 0, linewidth: 1, linecolor:'#203046', tickcolor:'#203046', gridcolor:'#203046' }
      },
      legend: { font:{ color:'#cbd6e2' } },
      margin: { l: 40, r: 20, t: 20, b: 30 }
    };
    Plotly.newPlot('ternary', data, layout, {displayModeBar:false, responsive:true});
    return () => Plotly.purge('ternary');
  }, [picks]);

  const lc = leanAndCounter(totals.agg, totals.ctrl, totals.mid);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <aside className="lg:col-span-1 space-y-4">
        <div className="bg-panel border border-border rounded-xl p-4 shadow-card">
          <h2 className="font-bold text-lg mb-3">Select your comp</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {picks.map((p, idx)=>(
              <div key={idx} className="flex items-center gap-2">
                <select
                  value={p || ''}
                  onChange={e => {
                    const v = e.target.value || null;
                    const next = [...picks]; next[idx]=v; setPicks(next);
                  }}
                  className="flex-1 bg-bg border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
                >
                  <option value="">—</option>
                  {ALL_NAMES.map(n=>(<option key={n} value={n}>{n}</option>))}
                </select>
                {p ? (
                  icons[p] ? <img src={icons[p]} alt={p} className="w-8 h-8 rounded-md object-cover" />
                           : <div className="w-8 h-8 rounded-md bg-primary/20 flex items-center justify-center text-primary font-bold">{initials(p)}</div>
                ) : <div className="w-8 h-8" />}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-panel border border-border rounded-xl p-4 shadow-card">
          <h3 className="font-semibold text-base">Team Style Totals</h3>
          <div className="grid grid-cols-3 gap-2 mt-2 text-center">
            <div className="bg-bg border border-border rounded-lg py-2">
              <div className="text-sub text-xs">Aggro</div>
              <div className="text-xl font-bold">{totals.agg}</div>
            </div>
            <div className="bg-bg border border-border rounded-lg py-2">
              <div className="text-sub text-xs">Control</div>
              <div className="text-xl font-bold">{totals.ctrl}</div>
            </div>
            <div className="bg-bg border border-border rounded-lg py-2">
              <div className="text-sub text-xs">Midrange</div>
              <div className="text-xl font-bold">{totals.mid}</div>
            </div>
          </div>
          <div className="mt-3 bg-bg border border-border rounded-lg p-3">
            <div className="uppercase tracking-wide text-xs text-sub">Comp Lean</div>
            <div className="text-lg font-bold">{lc.lean}</div>
            <div className="text-sub text-xs mt-1">{lc.counter}</div>
          </div>
        </div>

        {selected.length > 0 && (
          <div className="bg-panel border border-border rounded-xl p-4 shadow-card">
            <h3 className="font-semibold text-base mb-2">Selected Agents</h3>
            <div className="space-y-2">
              {selected.map(a => (
                <div key={a.Agent} className="flex items-center gap-3">
                  {icons[a.Agent]
                    ? <img src={icons[a.Agent]} alt={a.Agent} className="w-8 h-8 rounded-md object-cover" />
                    : <div className="w-8 h-8 rounded-md bg-primary/20 flex items-center justify-center text-primary font-bold">{initials(a.Agent)}</div>}
                  <div className="flex-1">
                    <div className="font-semibold">{a.Agent}</div>
                    <div className="text-sub text-xs">A {a.Aggro} • C {a.Control} • M {a.Midrange}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </aside>

      <section className="lg:col-span-2 bg-panel border border-border rounded-xl p-4 shadow-card">
        <div id="ternary" className="w-full h-[620px] rounded-lg"></div>
        <div className="text-sub text-xs mt-2">Triangle corners: <b className="text-text">Aggro</b> (top) • <b className="text-text">Control</b> (left) • <b className="text-text">Midrange</b> (right)</div>
      </section>
    </div>
  )
}
