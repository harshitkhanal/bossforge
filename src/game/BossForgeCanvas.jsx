import { useRef,useEffect } from "react";

function BossForgeCanvas() { 
    const canvasRef = useRef(null)
    
    useEffect(()=>{
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d")

        // Arena Background
        ctx.fillStyle = "#0c0e14" 
        ctx.fillRect(0,0,800,480)

        // Arena border 
        ctx.strokeStyle = "#6f7f96"
        ctx.lineWidth = 3; 
        ctx.strokeRect(10,10,780,460)

        // Draw Player 
        ctx.fillStyle = "#25a7df"
        ctx.beginPath()
        ctx.arc(200,240,15,0,Math.PI*2) 
        ctx.fill()

        // Draw Boss 
        ctx.fillStyle = "#ef4444";
        ctx.beginPath() 
        ctx.arc(600,240,30,0,Math.PI*2) 
        ctx.fill()
    },[])


    return ( 
        <canvas ref={canvasRef} width={800} height={480}></canvas>
    )
}

export default BossForgeCanvas;