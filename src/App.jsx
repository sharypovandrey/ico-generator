import React, { useState, useRef } from 'react'
import { generateICO, generateGradientImage } from './utils/icoGenerator'
import './App.css'

function App() {
  const [color1, setColor1] = useState('#6366f1')
  const [color2, setColor2] = useState('#8b5cf6')
  const [cornerRadius, setCornerRadius] = useState(32)
  const [isGenerating, setIsGenerating] = useState(false)
  const previewCanvasRef = useRef(null)

  const updatePreview = () => {
    if (previewCanvasRef.current) {
      const canvas = previewCanvasRef.current
      const ctx = canvas.getContext('2d')
      canvas.width = 256
      canvas.height = 256

      const previewImage = generateGradientImage(color1, color2, 256, cornerRadius)
      ctx.drawImage(previewImage, 0, 0)
    }
  }

  React.useEffect(() => {
    updatePreview()
  }, [color1, color2, cornerRadius])

  const handleDownload = async () => {
    setIsGenerating(true)
    try {
      const icoData = await generateICO(color1, color2, cornerRadius)
      const blob = new Blob([icoData], { type: 'image/x-icon' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'icon.ico'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Error creating ICO:', error)
      alert('An error occurred while creating the file')
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <h1 className="title">ICO Generator</h1>
          <p className="subtitle">Create your perfect icon with gradient</p>
        </header>

        <main className="main">
          <div className="preview-section">
            <div className="preview-card">
              <h2 className="section-title">Preview</h2>
              <div className="preview-wrapper">
                <canvas
                  ref={previewCanvasRef}
                  className="preview-canvas"
                  width={256}
                  height={256}
                />
                <div className="preview-sizes">
                  <div className="size-item">
                    <span className="size-label">16x16</span>
                  </div>
                  <div className="size-item">
                    <span className="size-label">32x32</span>
                  </div>
                  <div className="size-item">
                    <span className="size-label">48x48</span>
                  </div>
                  <div className="size-item">
                    <span className="size-label">256x256</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="controls-section">
            <div className="controls-card">
              <h2 className="section-title">Settings</h2>

              <div className="control-group">
                <label className="control-label">
                  <span>First Color</span>
                  <div className="color-input-wrapper">
                    <input
                      type="color"
                      value={color1}
                      onChange={(e) => setColor1(e.target.value)}
                      className="color-input"
                    />
                    <input
                      type="text"
                      value={color1}
                      onChange={(e) => setColor1(e.target.value)}
                      className="color-text-input"
                      pattern="^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$"
                    />
                  </div>
                </label>
              </div>

              <div className="control-group">
                <label className="control-label">
                  <span>Second Color</span>
                  <div className="color-input-wrapper">
                    <input
                      type="color"
                      value={color2}
                      onChange={(e) => setColor2(e.target.value)}
                      className="color-input"
                    />
                    <input
                      type="text"
                      value={color2}
                      onChange={(e) => setColor2(e.target.value)}
                      className="color-text-input"
                      pattern="^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$"
                    />
                  </div>
                </label>
              </div>

              <div className="control-group">
                <label className="control-label">
                  <span>Corner Radius: {cornerRadius}px</span>
                  <input
                    type="range"
                    min="0"
                    max="64"
                    value={cornerRadius}
                    onChange={(e) => setCornerRadius(Number(e.target.value))}
                    className="slider"
                  />
                </label>
              </div>

              <button
                onClick={handleDownload}
                disabled={isGenerating}
                className="download-button"
              >
                {isGenerating ? 'Generating...' : 'Download ICO'}
              </button>
            </div>
          </div>
        </main>

        <footer className="footer">
          <p>Create beautiful icons for your projects</p>
          <p className="footer-link">
            <a href="https://sibirai.ru" target="_blank" rel="noopener noreferrer">
              sibirai.ru
            </a>
          </p>
        </footer>
      </div>
    </div>
  )
}

export default App

