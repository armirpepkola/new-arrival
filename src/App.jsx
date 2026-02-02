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

    const image = new Image();
    image.src = '/background.png'; 

    try {
      await Promise.all([
        new Promise((resolve, reject) => {
          image.onload = resolve;
          image.onerror = reject;
        }),
        document.fonts.load('52px "Source Serif 4"')
      ]);

      // Drawing logic remains the same
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, 1080, 1920);

      ctx.font = '80px "Source Serif 4"';
      ctx.fillStyle = 'white';
      ctx.textAlign = 'center';
      
      const x = 1080 / 2;
      const y = 1920 - 340;

      ctx.fillText(text, x, y);

      // --- NEW EXPORT LOGIC STARTS HERE ---

      // 1. Convert Canvas to Blob (Binary Large Object)
      canvas.toBlob(async (blob) => {
        if (!blob) {
          setIsGenerating(false);
          return alert("Canvas to Blob failed");
        }

        // 2. Create a File object (Required for Web Share API)
        const file = new File([blob], "my-story.png", { type: "image/png" });

        // 3. Check if the browser supports sharing FILES (Mobile Safari does)
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({
              files: [file],
              title: 'Your Created Story',
              text: 'Check out this image!',
            });
            // If successful, the native sheet opened, and the user likely clicked "Save Image"
          } catch (error) {
            // User likely cancelled the share sheet. Do nothing or log it.
            if (error.name !== 'AbortError') {
              console.error('Error sharing:', error);
            }
          }
        } 
        // 4. FALLBACK: Desktop or older browsers (Original Download Logic)
        else {
          const dataUrl = canvas.toDataURL('image/png');
          const link = document.createElement('a');
          link.download = `story-${Date.now()}.png`;
          link.href = dataUrl;
          link.click();
        }
        
        setIsGenerating(false); // Reset state here because toBlob is async
      }, 'image/png'); // Specify Blob type

    } catch (error) {
      console.error("Error generating image:", error);
      alert("Failed to load assets.");
      setIsGenerating(false);
    }
    // Note: Removed finally block for setIsGenerating because toBlob is a callback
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