import React from 'react'

export default function Toolbar({tool,setTool,color,setColor,size,setSize,addSlide,clearSlide,undo,redo}){
  return (
    <>
      <div className="controls-row">
        <button className="btn small" onClick={()=>setTool('pencil')}>Pencil</button>
        <button className="btn small" onClick={()=>setTool('eraser')}>Eraser</button>
        <button className="btn small" onClick={()=>setTool('highlighter')}>Highlighter</button>
        <button className="btn small" onClick={()=>setTool('select')}>Select</button>
        <button className="btn small" onClick={()=>setTool('rect')}>Rect</button>
        <button className="btn small" onClick={()=>setTool('ellipse')}>Ellipse</button>
      </div>
      <div className="controls-row" style={{marginTop:8}}>
        <label style={{display:'flex',alignItems:'center',gap:6}}>
          Color <input className="input-inline" type="color" value={color} onChange={e=>setColor(e.target.value)} />
        </label>
        <label style={{display:'flex',alignItems:'center',gap:6}}>
          Size <input className="input-inline" type="range" min="1" max="40" value={size} onChange={e=>setSize(Number(e.target.value))} />
        </label>
      </div>
      <div className="controls-row" style={{marginTop:8}}>
        <button className="btn small" onClick={addSlide}>New Slide</button>
        <button className="btn small" onClick={clearSlide}>Clear</button>
        <button className="btn small" onClick={undo}>Undo</button>
        <button className="btn small" onClick={redo}>Redo</button>
      </div>
    </>
  )
}
