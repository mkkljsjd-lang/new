
import React, { useRef, useEffect, useState, useCallback } from 'react';

interface CanvasBoardProps {
  initialData?: string;
  onSave: (dataUrl: string) => void;
  className?: string;
}

const CanvasBoard: React.FC<CanvasBoardProps> = ({ initialData, onSave, className }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#4f46e5');
  const [lineWidth, setLineWidth] = useState(2);

  const setupCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Handle high DPI
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    if (initialData) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0, rect.width, rect.height);
      img.src = initialData;
    }

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }, [initialData]);

  useEffect(() => {
    setupCanvas();
    window.addEventListener('resize', setupCanvas);
    return () => window.removeEventListener('resize', setupCanvas);
  }, [setupCanvas]);

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    draw(e);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (canvas) {
      onSave(canvas.toDataURL());
    }
    const ctx = canvasRef.current?.getContext('2d');
    ctx?.beginPath();
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const rect = canvas.getBoundingClientRect();
    let x, y;

    if ('touches' in e) {
      x = e.touches[0].clientX - rect.left;
      y = e.touches[0].clientY - rect.top;
    } else {
      x = e.clientX - rect.left;
      y = e.clientY - rect.top;
    }

    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const clear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      onSave('');
    }
  };

  return (
    <div className={`relative flex flex-col border border-slate-200 rounded-xl bg-white shadow-sm overflow-hidden ${className}`}>
      <div className="flex items-center justify-between p-2 bg-slate-50 border-b border-slate-200">
        <div className="flex gap-2">
          <button 
            onClick={() => setColor('#4f46e5')} 
            className={`w-6 h-6 rounded-full border-2 ${color === '#4f46e5' ? 'border-indigo-600' : 'border-transparent'} bg-indigo-600`} 
          />
          <button 
            onClick={() => setColor('#0f172a')} 
            className={`w-6 h-6 rounded-full border-2 ${color === '#0f172a' ? 'border-slate-900' : 'border-transparent'} bg-slate-900`} 
          />
          <button 
            onClick={() => setColor('#dc2626')} 
            className={`w-6 h-6 rounded-full border-2 ${color === '#dc2626' ? 'border-red-600' : 'border-transparent'} bg-red-600`} 
          />
        </div>
        <div className="flex items-center gap-4">
          <input 
            type="range" min="1" max="10" 
            value={lineWidth} 
            onChange={(e) => setLineWidth(parseInt(e.target.value))}
            className="w-24 accent-indigo-600"
          />
          <button onClick={clear} className="text-xs font-medium text-slate-500 hover:text-red-600 transition-colors">Clear</button>
        </div>
      </div>
      <canvas
        ref={canvasRef}
        onMouseDown={startDrawing}
        onMouseUp={stopDrawing}
        onMouseMove={draw}
        onMouseLeave={stopDrawing}
        onTouchStart={startDrawing}
        onTouchEnd={stopDrawing}
        onTouchMove={draw}
        className="w-full h-full cursor-crosshair touch-none bg-white"
        style={{ width: '100%', height: '100%' }}
      />
    </div>
  );
};

export default CanvasBoard;
