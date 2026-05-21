"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Sparkles, AlertCircle, FileCode2, Zap, ArrowRight, RefreshCw, Layers } from "lucide-react";
import { infixToPostfix, infixToPrefix, evaluatePostfix, evaluatePrefix, Step } from "@/lib/converter";

export default function Dashboard() {
  const [showIntro, setShowIntro] = useState(true);
  
  const [expression, setExpression] = useState("");
  const [conversionType, setConversionType] = useState("Infix to Postfix");
  const [steps, setSteps] = useState<Step[]>([]);
  const [result, setResult] = useState("");
  
  const [isConverting, setIsConverting] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(-1);
  const [aiExplanation, setAiExplanation] = useState("");
  const [complexity, setComplexity] = useState({ time: "", space: "", description: "" });

  const [bootStep, setBootStep] = useState(0);

  useEffect(() => {
    // Snappy intro animation timeout
    const timer = setTimeout(() => {
      setShowIntro(false);
    }, 2200);

    // Boot step interval (extremely snappy 300ms steps)
    const interval = setInterval(() => {
      setBootStep((prev) => {
        if (prev >= 6) {
          clearInterval(interval);
          return 6;
        }
        return prev + 1;
      });
    }, 300);

    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, []);

  // Derive stack items for the intro visual simulator based on bootStep
  const getIntroStack = () => {
    switch (bootStep) {
      case 0: return [];
      case 1: return ["("];
      case 2: return ["(", "*"];
      case 3: return ["(", "*", "+"];
      case 4: return ["(", "*"]; // Pop '+'
      case 5: return ["("]; // Pop '*'
      case 6: return []; // Pop '('
      default: return [];
    }
  };
  
  const getIntroAction = () => {
    switch (bootStep) {
      case 0: return { type: "INIT", val: "" };
      case 1: return { type: "PUSH", val: "(" };
      case 2: return { type: "PUSH", val: "*" };
      case 3: return { type: "PUSH", val: "+" };
      case 4: return { type: "POP", val: "+" };
      case 5: return { type: "POP", val: "*" };
      case 6: return { type: "POP ALL", val: "" };
      default: return { type: "READY", val: "" };
    }
  };

  // Update complexity dynamically based on conversion type
  useEffect(() => {
    const complexityMap: Record<string, { time: string; space: string; description: string }> = {
      "Infix to Postfix": {
        time: "O(N)",
        space: "O(N)",
        description: "Single pass through expression. Stack holds at most N operators."
      },
      "Infix to Prefix": {
        time: "O(N)",
        space: "O(N)",
        description: "Reverse + Postfix conversion + Reverse. Each pass is O(N)."
      },
    };
    setComplexity(complexityMap[conversionType] || { time: "—", space: "—", description: "" });
  }, [conversionType]);

  const handleConvert = async () => {
    if (!expression.trim()) return;
    setIsConverting(true);
    setSteps([]);
    setResult("");
    setCurrentStepIndex(-1);
    setAiExplanation("");
    
    let res = { steps: [] as Step[], result: "" };
    try {
      if (conversionType === "Infix to Postfix") res = infixToPostfix(expression);
      if (conversionType === "Infix to Prefix") res = infixToPrefix(expression);
      
      setSteps(res.steps);
      setResult(res.result);
      
      // Simulate step-by-step animation
      for (let i = 0; i < res.steps.length; i++) {
        await new Promise((resolve) => setTimeout(resolve, 800)); // 800ms per step
        setCurrentStepIndex(i);
      }
    } catch (e) {
       console.error("Conversion error", e);
    }
    
    setIsConverting(false);
  };

  const getAiExplanation = async () => {
    if (currentStepIndex === -1 && steps.length === 0) return;
    try {
      setAiExplanation("AI is thinking...");
      const prompt = `Explain step ${currentStepIndex + 1} of ${conversionType} for expression ${expression}. Current state: Scan=${steps[currentStepIndex]?.scan || ''}, Stack=${steps[currentStepIndex]?.stack || ''}`;
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, type: 'explain' })
      });
      const data = await res.json();
      setAiExplanation(data.result);
    } catch (e) {}
  };

  const generatePractice = async () => {
    setExpression("Loading...");
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: 'Medium', type: 'practice' })
      });
      const data = await res.json();
      setExpression(data.result.trim());
    } catch (e) {
      setExpression("A * ( B + C ) - D");
    }
  };

  const loadExample = () => {
    setExpression("A * ( B + C ) / D");
  };

  const currentStackChars = currentStepIndex >= 0 && steps[currentStepIndex]
      ? (steps[currentStepIndex].stack || "").split('') 
      : [];
      
  const displayStack = currentStackChars;

  const getPseudocode = () => {
    if (conversionType === "Infix to Postfix") return [
      "function infixToPostfix(expr):",
      "  stack ← empty",
      "  output ← \"\"",
      "  for each symbol in expr:",
      "    if symbol is operand:",
      "      append symbol to output",
      "    else if symbol == '(':",
      "      push symbol onto stack",
      "    else if symbol == ')':",
      "      while top ≠ '(':",
      "        pop → output",
      "      pop '(' from stack",
      "    else: // operator",
      "      while stack not empty",
      "        AND top ≠ '('",
      "        AND prec(top) ≥ prec(symbol):",
      "          pop → output",
      "      push symbol onto stack",
      "  pop all remaining → output",
      "  return output"
    ];
    if (conversionType === "Infix to Prefix") return [
      "function infixToPrefix(expr):",
      "  reversed ← reverse(expr)",
      "  swap '(' ↔ ')' in reversed",
      "  // Modified postfix (strict >):",
      "  stack ← empty, output ← \"\"",
      "  for each symbol in reversed:",
      "    if operand → append to output",
      "    if '(' → push to stack",
      "    if ')' → pop to output until '('",
      "    if operator:",
      "      while prec(top) > prec(symbol):",
      "        pop → output",
      "      push symbol",
      "  pop all remaining → output",
      "  return reverse(output)"
    ];
    return [];
  };

  return (
    <>
      {/* Premium Cybernetic Intro Portal */}
      <AnimatePresence>
        {showIntro && (
          <motion.div
            key="intro"
            initial={{ opacity: 1 }}
            exit={{ 
              opacity: 0, 
              scale: 1.15,
              filter: "blur(20px)",
              transition: { duration: 1.2, ease: [0.16, 1, 0.3, 1] } 
            }}
            className="fixed inset-0 flex flex-col items-center justify-center bg-[#05070a] z-[100] overflow-hidden select-none"
            style={{ perspective: "1200px" }}
          >
            {/* Interactive Sci-Fi Particles Canvas */}
            <canvas 
              id="intro-canvas"
              className="absolute inset-0 w-full h-full pointer-events-none opacity-60 mix-blend-screen"
              ref={(canvas) => {
                if (!canvas) return;
                const ctx = canvas.getContext('2d');
                if (!ctx) return;
                let animationId: number;
                
                const resize = () => {
                  canvas.width = window.innerWidth;
                  canvas.height = window.innerHeight;
                };
                resize();
                window.addEventListener('resize', resize);
                
                // Tech Plexus constellation model parameters
                const nodeCount = 55;
                const nodes: Array<{
                  x: number;
                  y: number;
                  vx: number;
                  vy: number;
                  r: number;
                  color: string;
                  pulse: number;
                  pulseDir: number;
                }> = [];
                
                for(let i=0; i<nodeCount; i++) {
                  const isCyan = Math.random() > 0.45;
                  nodes.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    vx: (Math.random() - 0.5) * 0.5,
                    vy: (Math.random() - 0.5) * 0.5,
                    r: 1 + Math.random() * 2.2,
                    color: isCyan ? '6, 182, 212' : '16, 185, 129', // Cyan or Emerald
                    pulse: Math.random(),
                    pulseDir: Math.random() > 0.5 ? 0.006 : -0.006
                  });
                }
                
                // Track mouse position dynamically inside active space
                let mouseX = -1000;
                let mouseY = -1000;
                const handleMove = (e: MouseEvent) => {
                  mouseX = e.clientX;
                  mouseY = e.clientY;
                };
                const handleLeave = () => {
                  mouseX = -1000;
                  mouseY = -1000;
                };
                window.addEventListener('mousemove', handleMove);
                document.addEventListener('mouseleave', handleLeave);
                
                const draw = () => {
                  ctx.clearRect(0, 0, canvas.width, canvas.height);
                  
                  // Radial space background
                  const grad = ctx.createRadialGradient(
                    canvas.width / 2, canvas.height / 2, 80,
                    canvas.width / 2, canvas.height / 2, Math.max(canvas.width, canvas.height) / 1.5
                  );
                  grad.addColorStop(0, 'rgba(16, 185, 129, 0.08)');
                  grad.addColorStop(0.4, 'rgba(6, 182, 212, 0.03)');
                  grad.addColorStop(1, 'rgba(5, 7, 10, 0)');
                  ctx.fillStyle = grad;
                  ctx.fillRect(0, 0, canvas.width, canvas.height);
                  
                  // Draw geometric alignment grid lines
                  ctx.strokeStyle = 'rgba(16, 185, 129, 0.02)';
                  ctx.lineWidth = 0.5;
                  const gridSize = 70;
                  for (let x = 0; x < canvas.width; x += gridSize) {
                    ctx.beginPath();
                    ctx.moveTo(x, 0);
                    ctx.lineTo(x, canvas.height);
                    ctx.stroke();
                  }
                  for (let y = 0; y < canvas.height; y += gridSize) {
                    ctx.beginPath();
                    ctx.moveTo(0, y);
                    ctx.lineTo(canvas.width, y);
                    ctx.stroke();
                  }
                  
                  // Update and render constellation nodes
                  nodes.forEach(n => {
                    n.x += n.vx;
                    n.y += n.vy;
                    
                    // Bounce off canvas margins
                    if (n.x < 0 || n.x > canvas.width) n.vx *= -1;
                    if (n.y < 0 || n.y > canvas.height) n.vy *= -1;
                    
                    // Gentle mouse gravitational attraction force field
                    if (mouseX !== -1000) {
                      const dx = mouseX - n.x;
                      const dy = mouseY - n.y;
                      const dist = Math.sqrt(dx * dx + dy * dy);
                      if (dist < 180) {
                        const force = (180 - dist) / 4000;
                        n.vx += (dx / dist) * force * 0.15;
                        n.vy += (dy / dist) * force * 0.15;
                        
                        // Terminal velocity clamping
                        const speed = Math.sqrt(n.vx * n.vx + n.vy * n.vy);
                        if (speed > 1.2) {
                          n.vx = (n.vx / speed) * 1.2;
                          n.vy = (n.vy / speed) * 1.2;
                        }
                      }
                    }
                    
                    n.pulse += n.pulseDir;
                    if (n.pulse > 1 || n.pulse < 0.2) n.pulseDir *= -1;
                    
                    // Drawing glowing star cores
                    ctx.beginPath();
                    ctx.arc(n.x, n.y, n.r * (0.8 + n.pulse * 0.4), 0, Math.PI * 2);
                    ctx.fillStyle = `rgba(${n.color}, ${0.2 + n.pulse * 0.5})`;
                    ctx.fill();
                    
                    // Tech halos
                    if (n.r > 2.0) {
                      ctx.beginPath();
                      ctx.arc(n.x, n.y, n.r * 3.5, 0, Math.PI * 2);
                      ctx.strokeStyle = `rgba(${n.color}, ${0.07})`;
                      ctx.stroke();
                    }
                  });
                  
                  // Connections plexus calculations
                  ctx.lineWidth = 0.6;
                  for (let i = 0; i < nodes.length; i++) {
                    const n1 = nodes[i];
                    for (let j = i + 1; j < nodes.length; j++) {
                      const n2 = nodes[j];
                      const dx = n1.x - n2.x;
                      const dy = n1.y - n2.y;
                      const dist = Math.sqrt(dx * dx + dy * dy);
                      
                      if (dist < 115) {
                        const alpha = (1 - (dist / 115)) * 0.18;
                        ctx.beginPath();
                        ctx.moveTo(n1.x, n1.y);
                        ctx.lineTo(n2.x, n2.y);
                        ctx.strokeStyle = `rgba(16, 185, 129, ${alpha})`;
                        ctx.stroke();
                      }
                    }
                    
                    // Spark electric strings to mouse position
                    if (mouseX !== -1000) {
                      const dx = mouseX - n1.x;
                      const dy = mouseY - n1.y;
                      const dist = Math.sqrt(dx * dx + dy * dy);
                      if (dist < 160) {
                        const alpha = (1 - (dist / 160)) * 0.38;
                        ctx.beginPath();
                        ctx.moveTo(n1.x, n1.y);
                        ctx.lineTo(mouseX, mouseY);
                        ctx.strokeStyle = `rgba(34, 211, 238, ${alpha})`;
                        ctx.stroke();
                      }
                    }
                  }
                  
                  animationId = requestAnimationFrame(draw);
                };
                draw();
                
                return () => {
                  cancelAnimationFrame(animationId);
                  window.removeEventListener('resize', resize);
                  window.removeEventListener('mousemove', handleMove);
                  document.removeEventListener('mouseleave', handleLeave);
                };
              }}
            />

            {/* Glowing Tech Scanline Effect */}
            <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(to_bottom,rgba(255,255,255,0),rgba(16,185,129,0.03)_50%,rgba(255,255,255,0)_100%)] bg-[length:100%_40px] animate-[pulse_3s_infinite]" />

            {/* Tech Corner Brackets */}
            <div className="absolute inset-10 pointer-events-none border border-white/5 rounded-2xl">
              <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-emerald-500/50" />
              <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-emerald-500/50" />
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-cyan-500/50" />
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-cyan-500/50" />
            </div>

            <motion.div
               initial="hidden"
               animate="visible"
               variants={{
                 hidden: {},
                 visible: {
                   transition: {
                     staggerChildren: 0.08
                   }
                 }
               }}
               className="flex flex-col items-center z-20 px-4 text-center"
            >
              {/* Central Futuristic Reticle Portal */}
              <div className="relative flex items-center justify-center mb-10">
                {/* Outermost slow rotating dial */}
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                  className="absolute w-56 h-56 border border-dashed border-cyan-500/20 rounded-full"
                />
                
                {/* Fast counter-rotating neon ring */}
                <motion.div
                  animate={{ rotate: -360 }}
                  transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                  className="absolute w-46 h-46 border border-emerald-500/30 border-t-transparent border-b-transparent rounded-full shadow-[0_0_30px_rgba(16,185,129,0.1)]"
                />

                {/* High-end luxurious glassmorphic logo container */}
                <motion.div 
                  variants={{
                    hidden: { scale: 0.8, rotate: -10, opacity: 0 },
                    visible: { 
                      scale: 1, 
                      rotate: 0, 
                      opacity: 1,
                      transition: { type: "spring", stiffness: 100, damping: 15 }
                    }
                  }}
                  className="relative w-32 h-32 z-30"
                >
                  <motion.div
                    animate={{
                      y: [0, -6, 0],
                      rotate: [-1, 1, -1]
                    }}
                    transition={{
                      duration: 5,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                    className="w-full h-full relative"
                  >
                    <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-emerald-500/30 via-cyan-500/30 to-emerald-400/20 opacity-80 blur-2xl animate-pulse" />
                    <div className="absolute inset-0 rounded-3xl bg-white/[0.03] backdrop-blur-2xl border border-white/10 p-[1.5px] shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
                        <div className="w-full h-full rounded-[22px] bg-gradient-to-b from-[#0b0f17]/90 to-[#05070a]/95 flex items-center justify-center overflow-hidden border border-white/5">
                            <img src="/logo.png" alt="Logo" className="w-18 h-18 object-cover opacity-90 drop-shadow-[0_0_15px_rgba(52,211,153,0.8)]" />
                        </div>
                    </div>
                  </motion.div>
                </motion.div>
              </div>

              {/* Ultra Sleek Staggered Spring Letters Reveal Typography */}
              <motion.div 
                variants={{
                  hidden: {},
                  visible: {
                    transition: {
                      staggerChildren: 0.08
                    }
                  }
                }}
                className="mb-4 relative flex items-center gap-1.5 font-mono overflow-hidden"
              >
                {"STACKFLOW".split("").map((letter, idx) => (
                  <motion.span
                    key={idx}
                    variants={{
                      hidden: { opacity: 0, y: 35, filter: "blur(5px)" },
                      visible: { 
                        opacity: 1, 
                        y: 0, 
                        filter: "blur(0px)",
                        transition: { type: "spring", stiffness: 120, damping: 14 } 
                      }
                    }}
                    className="text-4xl md:text-7xl font-extrabold tracking-widest text-white drop-shadow-[0_0_30px_rgba(6,182,212,0.55)] font-sans"
                  >
                    {letter}
                  </motion.span>
                ))}
                <div className="absolute -inset-2 bg-emerald-500/10 opacity-20 blur-3xl -z-10 pointer-events-none animate-pulse" />
              </motion.div>

              <motion.p
                variants={{
                  hidden: { opacity: 0, y: 15 },
                  visible: { opacity: 0.8, y: 0, transition: { delay: 0.8, duration: 0.8 } }
                }}
                className="text-xs md:text-sm text-cyan-400 font-mono tracking-[0.45em] uppercase mb-8"
              >
                Algorithmic Compilation Engine
              </motion.p>

              {/* High-tech, minimalist sidebar HUD layout */}
              <div className="absolute bottom-12 left-12 z-30 font-mono hidden md:flex flex-col gap-2 items-start pointer-events-none opacity-70">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  <span className="text-[10px] text-emerald-400 tracking-[0.25em] uppercase font-bold">
                    SYS.STACK // {getIntroAction().type} {getIntroAction().val}
                  </span>
                </div>
                <div className="relative h-32 w-24 flex flex-col justify-end border-l border-b border-white/10 pl-3 pb-1">
                  <div className="flex flex-col-reverse gap-1.5 w-full">
                    <AnimatePresence initial={false}>
                      {getIntroStack().map((char, index) => (
                        <motion.div
                          key={`${char}-${index}`}
                          initial={{ x: -20, opacity: 0 }}
                          animate={{ x: 0, opacity: 1 }}
                          exit={{ x: 10, opacity: 0 }}
                          transition={{ duration: 0.15 }}
                          className="text-[11px] text-cyan-400 font-bold flex items-center gap-2"
                        >
                          <span className="text-[8px] text-white/30">[{index}]</span>
                          <span className="bg-cyan-500/10 border border-cyan-500/30 px-2 py-0.5 rounded text-cyan-300 shadow-[0_0_8px_rgba(6,182,212,0.15)]">{char}</span>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                    {getIntroStack().length === 0 && (
                      <span className="text-[9px] text-white/30 tracking-widest uppercase">EMPTY</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Premium micro status indicator without boxes */}
              <div className="flex flex-col items-center gap-3 mt-4 z-20 w-64">
                {/* Mini high-tech progress loading line */}
                <div className="w-full h-[2px] bg-white/5 rounded-full overflow-hidden relative">
                  <motion.div 
                    initial={{ x: "-100%" }}
                    animate={{ x: `-${100 - (bootStep * 16.6)}%` }}
                    transition={{ duration: 0.25, ease: "easeInOut" }}
                    className="w-full h-full bg-gradient-to-r from-emerald-500 to-cyan-400 shadow-[0_0_8px_#10b981]"
                  />
                </div>

                <div className="h-6 flex items-center justify-center font-mono">
                  <span className="text-[10px] text-emerald-400/80 tracking-widest uppercase text-center max-w-xs block leading-relaxed animate-pulse">
                    {bootStep === 0 && "> INITIALIZING MODULES..."}
                    {bootStep === 1 && "> PARSING MATHEMATICAL GLYPHS..."}
                    {bootStep === 2 && "> BINDING INTERACTIVE CANVAS..."}
                    {bootStep === 3 && "> COMPILING STACK ENGINE..."}
                    {bootStep === 4 && "> PUSHING GLYPHS..."}
                    {bootStep === 5 && "> EVALUATING EXPRESSIONS..."}
                    {bootStep === 6 && "> STACK OPERATIONAL READY."}
                  </span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    
    <div className="w-full min-h-[calc(100vh-100px)] flex flex-col xl:flex-row p-6 gap-6">
      {/* Left Panel: Input & Algo */}
      <motion.div 
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, staggerChildren: 0.1 }}
        className="xl:w-[28%] flex flex-col gap-6 h-auto"
      >
        {/* Input Section */}
        <div className="glass-card p-6 flex flex-col gap-4">
          <div className="flex justify-between items-center">
             <h2 className="text-xl font-semibold flex items-center gap-2"><FileCode2 className="text-emerald-400"/> Expression Input</h2>
             <div className="flex gap-2">
                <button onClick={loadExample} className="text-xs px-3 py-1 rounded bg-white/5 hover:bg-white/10 transition border border-white/10">Example</button>
                <button onClick={generatePractice} className="text-xs px-3 py-1 rounded bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 transition border border-emerald-500/50">AI Practice</button>
             </div>
          </div>
          
          <input 
            type="text" 
            value={expression}
            onChange={(e) => setExpression(e.target.value)}
            placeholder="e.g. A * ( B + C )"
            className="w-full bg-black/50 border border-white/10 rounded-lg p-4 text-lg focus:outline-none focus:border-cyan-400 focus:shadow-[0_0_15px_rgba(34,211,238,0.2)] transition-all font-mono"
          />
          
          <div className="grid grid-cols-2 gap-3">
             {["Infix to Postfix", "Infix to Prefix"].map(type => (
               <button 
                  key={type}
                  onClick={() => setConversionType(type)}
                  className={`p-3 rounded-lg border text-sm font-medium transition-all ${conversionType === type ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
               >
                 {type}
               </button>
             ))}
          </div>

          <div className="flex gap-4 mt-2">
            <button 
              onClick={handleConvert}
              disabled={isConverting}
              className="flex-1 bg-gradient-to-r from-emerald-500 to-cyan-500 text-black font-bold py-3 rounded-lg hover:opacity-90 transition-opacity flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.3)] disabled:opacity-50"
            >
              {isConverting ? <RefreshCw className="animate-spin" /> : <Play size={20} />}
              {isConverting ? 'Converting...' : 'Visualize'}
            </button>
            <button onClick={getAiExplanation} className="px-4 bg-black/40 border border-white/10 rounded-lg hover:border-cyan-400/50 transition-colors flex items-center justify-center text-cyan-400 group">
              <Sparkles size={20} className="group-hover:animate-pulse" />
            </button>
          </div>
        </div>

        {/* Algorithm Info */}
        <div className="glass-card p-6 flex flex-col gap-4 flex-1 min-h-[250px]">
          <h2 className="text-xl font-semibold flex items-center gap-2"><Zap className="text-cyan-400"/> Algorithm Info</h2>
          <div className="grid grid-cols-2 gap-3 mb-2">
             <div className="bg-black/40 p-3 rounded-lg border border-white/5">
                <p className="text-xs text-gray-400 mb-1">Time</p>
                <p className="font-mono text-emerald-400 font-bold text-lg">{complexity.time}</p>
             </div>
             <div className="bg-black/40 p-3 rounded-lg border border-white/5">
                <p className="text-xs text-gray-400 mb-1">Space</p>
                <p className="font-mono text-cyan-400 font-bold text-lg">{complexity.space}</p>
             </div>
             {complexity.description && (
               <div className="col-span-2 bg-black/40 p-3 rounded-lg border border-white/5">
                 <p className="text-xs text-gray-400 leading-relaxed">{complexity.description}</p>
               </div>
             )}
          </div>
          
          <div className="bg-black/40 border border-white/5 p-4 rounded-lg flex-1 overflow-y-auto custom-scrollbar">
             <h3 className="text-sm text-gray-400 mb-2 font-semibold">Pseudocode</h3>
             <div className="flex flex-col gap-1">
               {getPseudocode().map((step, idx) => (
                 <p key={idx} className="text-xs text-gray-300 font-mono">{step}</p>
               ))}
             </div>
          </div>
        </div>
      </motion.div>

      {/* Center Panel: Table */}
      <motion.div 
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="flex-1 glass-card p-6 flex flex-col h-auto min-h-[400px] xl:min-h-0 relative"
      >
        <h3 className="font-semibold text-gray-300 mb-4 flex items-center gap-2 shrink-0 text-xl">
           <FileCode2 size={24} className="text-emerald-400" /> Step-by-Step Execution Table
        </h3>
        <div className="overflow-auto custom-scrollbar flex-1 border border-white/10 rounded-lg bg-black/60 relative">
           <table className="w-full text-left text-sm border-collapse">
              <thead className="bg-[#1a1a1a] sticky top-0 z-10 shadow-lg outline outline-1 outline-white/10">
                 <tr>
                    <th className="p-3 border-b border-white/10 font-medium text-emerald-400 text-base w-[10%]">Step</th>
                    <th className="p-3 border-b border-white/10 font-medium text-base w-[20%]">Scanned</th>
                    <th className="p-3 border-b border-white/10 font-medium text-base w-[30%]">Stack</th>
                    <th className="p-3 border-b border-white/10 font-medium text-cyan-400 text-base w-[40%]">{conversionType.includes("Evaluation") ? "Action" : "Output"}</th>
                 </tr>
              </thead>
              <tbody>
                 {steps.slice(0, currentStepIndex + 1).map((step, idx) => (
                    <motion.tr 
                       key={idx}
                       initial={{ opacity: 0, backgroundColor: "rgba(16, 185, 129, 0.2)" }}
                       animate={{ opacity: 1, backgroundColor: "rgba(0, 0, 0, 0)" }}
                       transition={{ duration: 0.5 }}
                       className="border-b border-white/5 hover:bg-white/5 transition-colors text-base"
                    >
                       <td className="p-3 text-gray-400">{idx + 1}</td>
                       <td className="p-3 font-mono font-bold">{step.scan}</td>
                       <td className="p-3 font-mono text-emerald-400">{step.stack}</td>
                       <td className="p-3 font-mono text-cyan-400">{step.output || step.action}</td>
                    </motion.tr>
                 ))}
              </tbody>
           </table>
        </div>
      </motion.div>

      {/* Right Panel: Stack & Output */}
      <motion.div 
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="xl:w-[28%] flex flex-col gap-6 h-auto shrink-0"
      >
         {/* Live Output */}
         <div className="glass-card p-6 flex flex-col gap-4">
            <h3 className="font-semibold text-gray-300">Live Output</h3>
            <div className="bg-black/50 border border-white/10 rounded-xl p-6 flex items-center justify-center min-h-[100px]">
               <span className="font-mono text-2xl text-cyan-400 tracking-widest break-all text-center glow-text">
                  {currentStepIndex >= 0 ? (steps[currentStepIndex]?.output || steps[currentStepIndex]?.action || "") : (result || "WAITING...")}
               </span>
            </div>
            
            {/* AI Explanation Area */}
            <div className="bg-gradient-to-r from-emerald-900/20 to-cyan-900/20 border border-emerald-500/30 rounded-xl p-4 flex items-start gap-3 max-h-[200px] overflow-y-auto custom-scrollbar">
               <Sparkles className="text-emerald-400 mt-1 shrink-0" size={18} />
               <div>
                  <h4 className="text-sm font-bold text-emerald-400 mb-1">AI Tutor Insight</h4>
                  <p className="text-sm text-gray-300 leading-relaxed">
                     {aiExplanation || (currentStepIndex >= 0 ? `Scanning '${steps[currentStepIndex]?.scan}'. ${steps[currentStepIndex]?.action || 'Updating stack and output.'}` : "Waiting for operation...")}
                  </p>
               </div>
            </div>
         </div>

         {/* Stack Visualizer */}
         <div className="glass-card p-6 flex-1 flex flex-col items-center justify-end relative min-h-[300px]">
            <h3 className="absolute top-6 left-6 font-semibold flex items-center gap-2 text-gray-300">
              Stack
            </h3>
            
            <div className="w-full max-w-[120px] h-[85%] border-x-4 border-b-4 border-white/20 rounded-b-xl flex flex-col-reverse justify-start p-2 gap-2 relative bg-black/20 overflow-y-auto custom-scrollbar">
               <AnimatePresence>
                 {displayStack.map((item, idx) => (
                   <motion.div
                     key={`stack-${idx}`}
                     initial={{ opacity: 0, y: -20, scale: 0.8 }}
                     animate={{ opacity: 1, y: 0, scale: 1 }}
                     exit={{ opacity: 0, x: 20, scale: 0.8 }}
                     className="w-full h-12 shrink-0 bg-emerald-500/20 border border-emerald-500/50 rounded-lg flex items-center justify-center font-bold text-emerald-400 neon-border font-mono text-xl"
                   >
                     {item}
                   </motion.div>
                 ))}
               </AnimatePresence>
            </div>
         </div>
      </motion.div>
      
      {/* Global styling for scrollbar */}
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(0,0,0,0.2); }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(16,185,129,0.3); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(16,185,129,0.6); }
      `}} />
    </div>
    </>
  );
}
