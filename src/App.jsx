import { useState, useRef } from 'react';

function App() {
  const [text, setText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const canvasRef = useRef(null);

  const generateImage = async () => {
    if (!text) return alert("Please enter some text");
    
    setIsGenerating(true);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    // 1. Define image source
    const image = new Image();
    image.src = '/background.png'; // References public/background.png

    // 2. Wait for BOTH the image to load AND the font to be ready
    try {
      await Promise.all([
        // Image Load Promise
        new Promise((resolve, reject) => {
          image.onload = resolve;
          image.onerror = reject;
        }),
        // Font Load Promise (Crucial for preventing glitches)
        document.fonts.load('52px "Source Serif 4"')
      ]);

      // 3. Clear canvas & Draw Background
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, 1080, 1920);

      // 4. Configure Text
      ctx.font = '72px "Source Serif 4"';
      ctx.fillStyle = 'white';
      ctx.textAlign = 'center';
      
      // 5. Calculate Coordinates
      // X: Center (1080 / 2)
      // Y: 330px from bottom (1920 - 330)
      const x = 1080 / 2;
      const y = 1920 - 335;

      // 6. Draw Text
      ctx.fillText(text, x, y);

      // 7. Trigger Download
      const dataUrl = canvas.toDataURL('image/jpeg', 0.9); // 0.9 = 90% quality
      const link = document.createElement('a');
      link.download = `story-${Date.now()}.jpg`;
      link.href = dataUrl;
      link.click();

    } catch (error) {
      console.error("Error generating image:", error);
      alert("Failed to load assets. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="container">
      {/* 
         Canvas is hardcoded to 1080x1920. 
         ClassName 'hidden-canvas' hides it via CSS (display: none).
      */}
      <canvas 
        ref={canvasRef} 
        width={1080} 
        height={1920} 
        className="hidden-canvas"
      />

      <div className="ui-wrapper">
        <input 
          type="text" 
          placeholder="Enter your text..." 
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={40} // Optional limit to prevent text overflow
        />
        
        <br />

        <button onClick={generateImage} disabled={isGenerating}>
          {isGenerating ? 'Generating...' : 'Save to Gallery'}
        </button>
      </div>
    </div>
  );
}

export default App;