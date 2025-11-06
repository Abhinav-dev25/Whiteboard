import React from 'react'
import Whiteboard from './components/Whiteboard'

export default function App(){
  return (
    <div className="app">
      <header className="app-header">IntelliBoard</header>
      <main className="app-main">
        <Whiteboard />
      </main>
    </div>
  )
}
