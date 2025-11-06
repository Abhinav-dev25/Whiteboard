import React, { useRef, useState, useEffect } from 'react'
import { Stage, Layer, Line, Rect, Ellipse, Transformer } from 'react-konva'
import Toolbar from './Toolbar'
import SlidesPanel from './SlidesPanel'
import PreviewPanel from './PreviewPanel'
import { uploadSlide, ocrHandwriting, ocrPrinted, generateCaption, summarizeText } from '../api'

function makeEmptySlide(w=1000,h=700){
  return { id: Date.now()+Math.random(), width:w, height:h, shapes:[], bg:null, recognized:{ text:'', caption:'', summary:'' } }
}

export default function Whiteboard(){
  const [slides, setSlides] = useState([makeEmptySlide()])
  const [current, setCurrent] = useState(0)
  const [tool, setTool] = useState('pencil')
  const [color, setColor] = useState('#000000')
  const [size, setSize] = useState(4)
  const [isDrawing, setIsDrawing] = useState(false)
  const stageRef = useRef()
  const layerRef = useRef()
  const trRef = useRef()
  const [selectedId, setSelectedId] = useState(null)
  const [history, setHistory] = useState([])
  const [future, setFuture] = useState([])
  const [loading, setLoading] = useState(false)
  const [preview, setPreview] = useState({text:'',caption:'',summary:''})

  useEffect(()=>{
    if(selectedId && trRef.current){
      const stage = stageRef.current
      const layer = layerRef.current
      const node = layer.findOne(`#${selectedId}`)
      if(node){
        trRef.current.nodes([node])
        trRef.current.getLayer().batchDraw()
      } else {
        trRef.current.nodes([])
        trRef.current.getLayer().batchDraw()
      }
    }
  },[selectedId])

  useEffect(()=>{
    if(!slides[current]) setCurrent(0)
  },[slides,current])

  function pushHistory(newSlides){
    setHistory(h=>[...h, JSON.stringify(newSlides)])
    setFuture([])
  }

  function handleMouseDown(e){
    if(tool === 'select') {
      const clickedOn = e.target
      if(clickedOn === stageRef.current) {
        setSelectedId(null)
        return
      }
      const name = clickedOn.name()
      if(name && name.startsWith('shape-')){
        setSelectedId(clickedOn.id())
      } else {
        setSelectedId(null)
      }
      return
    }
    setIsDrawing(true)
    const pos = e.target.getStage().getPointerPosition()
    const newShape = {
      id: 's' + Date.now() + Math.random(),
      type: (tool==='rect'||tool==='ellipse')?tool:'line',
      points: tool==='rect' || tool==='ellipse' ? [pos.x,pos.y,pos.x+1,pos.y+1] : [pos.x,pos.y],
      stroke: tool==='eraser' ? '#ffffff' : color,
      strokeWidth: size,
      globalCompositeOperation: tool==='eraser' ? 'destination-out' : 'source-over',
      opacity: tool==='highlighter' ? 0.35 : 1
    }
    const s = [...slides]
    s[current].shapes.push(newShape)
    setSlides(s)
    pushHistory(s)
  }

  function handleMouseMove(e){
    if(!isDrawing) return
    const pos = e.target.getStage().getPointerPosition()
    const s = [...slides]
    const shape = s[current].shapes[s[current].shapes.length-1]
    if(!shape) return
    if(shape.type==='line'){
      shape.points = shape.points.concat([pos.x,pos.y])
    } else if(shape.type==='rect' || shape.type==='ellipse'){
      shape.points[2] = pos.x
      shape.points[3] = pos.y
    }
    setSlides(s)
  }

  function handleMouseUp(){
    setIsDrawing(false)
  }

  function addSlide(){
    const s = [...slides, makeEmptySlide()]
    setSlides(s)
    setCurrent(s.length-1)
    pushHistory(s)
  }

  function deleteSlide(idx){
    if(slides.length===1) return
    const s = slides.filter((_,i)=>i!==idx)
    setSlides(s)
    setCurrent(Math.max(0, idx-1))
    pushHistory(s)
  }

  function clearSlide(){
    const s = [...slides]
    s[current].shapes = []
    setSlides(s)
    pushHistory(s)
  }

  function undo(){
    if(history.length===0) return
    const last = history[history.length-1]
    setFuture(f=>[JSON.stringify(slides),...f])
    setSlides(JSON.parse(last))
    setHistory(h=>h.slice(0,-1))
  }

  function redo(){
    if(future.length===0) return
    const fnext = future[0]
    setHistory(h=>[...h, JSON.stringify(slides)])
    setSlides(JSON.parse(fnext))
    setFuture(f=>f.slice(1))
  }

  async function saveSlidePNG(){
    const uri = stageRef.current.toDataURL({ pixelRatio: 2 })
    const res = await fetch(uri)
    const blob = await res.blob()
    const fd = new FormData()
    fd.append('image', blob, `slide-${current}.png`)
    const r = await uploadSlide(fd)
    return r
  }

  async function doOCRHandwritten(){
    setLoading(true)
    try {
      const uri = stageRef.current.toDataURL({ pixelRatio: 2 })
      const res = await fetch(uri)
      const blob = await res.blob()
      const r = await ocrHandwriting(blob)
      const s = [...slides]
      s[current].recognized.text = r.text || ''
      setSlides(s)
      setPreview(prev=>({...prev, text: s[current].recognized.text}))
    } catch(e){
      console.error(e)
    } finally { setLoading(false) }
  }

  async function doOCRPrinted(){
    setLoading(true)
    try {
      const uri = stageRef.current.toDataURL({ pixelRatio: 2 })
      const res = await fetch(uri)
      const blob = await res.blob()
      const r = await ocrPrinted(blob)
      const s = [...slides]
      s[current].recognized.text = r.text || ''
      setSlides(s)
      setPreview(prev=>({...prev, text: s[current].recognized.text}))
    } catch(e){
      console.error(e)
    } finally { setLoading(false) }
  }

  async function doCaption(){
    setLoading(true)
    try {
      const uri = stageRef.current.toDataURL({ pixelRatio: 2 })
      const res = await fetch(uri)
      const blob = await res.blob()
      const r = await generateCaption(blob)
      const s = [...slides]
      s[current].recognized.caption = r.caption || ''
      setSlides(s)
      setPreview(prev=>({...prev, caption: s[current].recognized.caption}))
    } catch(e){
      console.error(e)
    } finally { setLoading(false) }
  }

  async function doSummarize(){
    setLoading(true)
    try {
      const text = slides.map(sl=> (sl.recognized.text||'') + '\n' + (sl.recognized.caption||'') ).join('\n\n')
      const r = await summarizeText({ text })
      const s = [...slides]
      s[current].recognized.summary = r.summary || ''
      setSlides(s)
      setPreview(prev=>({...prev, summary: s[current].recognized.summary}))
    } catch(e){ console.error(e) } finally { setLoading(false) }
  }

  function updatePreviewEdits(){
    const s = [...slides]
    s[current].recognized.text = preview.text
    s[current].recognized.caption = preview.caption
    s[current].recognized.summary = preview.summary
    setSlides(s)
  }

  return (
    <div style={{display:'flex',gap:12,width:'100%'}}>
      <div className="canvas-area">
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',paddingBottom:8,width:'100%'}}>
          <div>Slide {current+1} / {slides.length}</div>
          <div style={{display:'flex',gap:8}}>
            <button className="btn small" onClick={saveSlidePNG}>Save PNG</button>
            <button className="btn small" onClick={doCaption}>Generate Caption</button>
            <button className="btn small" onClick={doOCRHandwritten}>Handwriting → Text</button>
            <button className="btn small" onClick={doOCRPrinted}>Printed OCR</button>
            <button className="btn small" onClick={doSummarize}>Summarize</button>
          </div>
        </div>

        <div className="canvas-wrapper">
          <div className="stage-container">
            <Stage width={slides[current].width} height={slides[current].height} onMouseDown={handleMouseDown} onMouseMove={handleMouseMove} onMouseUp={handleMouseUp} ref={stageRef}>
              <Layer ref={layerRef}>
                {slides[current].shapes.map((s,i)=>{
                  if(s.type==='line'){
                    return <Line key={s.id} id={s.id} name={`shape-${s.id}`} points={s.points} stroke={s.stroke} strokeWidth={s.strokeWidth} tension={0.5} lineCap="round" lineJoin="round" globalCompositeOperation={s.globalCompositeOperation} opacity={s.opacity||1} />
                  }
                  if(s.type==='rect'){
                    const [x1,y1,x2,y2] = s.points
                    const x = Math.min(x1,x2), y = Math.min(y1,y2)
                    const w = Math.abs(x2-x1), h = Math.abs(y2-y1)
                    return <Rect key={s.id} id={s.id} name={`shape-${s.id}`} x={x} y={y} width={w} height={h} stroke={s.stroke} strokeWidth={s.strokeWidth} />
                  }
                  if(s.type==='ellipse'){
                    const [x1,y1,x2,y2] = s.points
                    const cx = (x1+x2)/2, cy = (y1+y2)/2
                    const rx = Math.abs(x2-x1)/2, ry = Math.abs(y2-y1)/2
                    return <Ellipse key={s.id} id={s.id} name={`shape-${s.id}`} x={cx} y={cy} radiusX={rx} radiusY={ry} stroke={s.stroke} strokeWidth={s.strokeWidth} />
                  }
                  return null
                })}
                <Transformer ref={trRef} />
              </Layer>
            </Stage>
          </div>
        </div>
      </div>

      <div className="sidebar">
        <div className="toolbar">
          <Toolbar tool={tool} setTool={setTool} color={color} setColor={setColor} size={size} setSize={setSize} addSlide={addSlide} clearSlide={clearSlide} undo={undo} redo={redo} />
        </div>

        <div className="slide-thumbs">
          <SlidesPanel slides={slides} setSlides={setSlides} current={current} setCurrent={setCurrent} deleteSlide={deleteSlide} />
        </div>

        <div className="preview">
          <PreviewPanel preview={preview} setPreview={setPreview} slides={slides} setSlides={setSlides} updatePreviewEdits={updatePreviewEdits} />
        </div>

        <div style={{marginTop:8}}>
          {loading ? <div className="spin"></div> : null}
        </div>
      </div>
    </div>
  )
}
