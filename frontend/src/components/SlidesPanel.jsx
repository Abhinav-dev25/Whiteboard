import React from 'react'

export default function SlidesPanel({slides,setSlides,current,setCurrent,deleteSlide}){
  return (
    <div>
      {slides.map((s,i)=>(
        <div key={s.id} style={{display:'flex',alignItems:'center',gap:8,marginBottom:8}}>
          <div style={{width:96,height:72,background:'#fff',borderRadius:4,display:'flex',alignItems:'center',justifyContent:'center',color:'#000',cursor:'pointer'}} onClick={()=>setCurrent(i)}>Slide {i+1}</div>
          <div style={{display:'flex',flexDirection:'column',flex:1}}>
            <div style={{fontSize:12,color:'#9aa'}}>Text:</div>
            <div style={{fontSize:13,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{s.recognized.text? s.recognized.text.slice(0,80):'—'}</div>
            <div style={{marginTop:6,display:'flex',gap:6}}>
              <button className="btn small" onClick={()=>deleteSlide(i)}>Delete</button>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
