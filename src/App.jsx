
import React from 'react'
import CompAnalyzer from './components/CompAnalyzer.jsx'

export default function App(){
  return (
    <div className="min-h-screen p-6 md:p-10">
      <header className="mb-6">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">VALORANT Style Dynamics – Comp Analyzer</h1>
        <p className="text-sub mt-1">Pick 5 agents to see your team’s Aggro / Control / Midrange lean and a counter plan.</p>
      </header>
      <CompAnalyzer />
      <footer className="text-sub text-xs mt-8">Built with Plotly, Tailwind, and your custom style chart.</footer>
    </div>
  )
}
