import { useRef,useEffect } from "react";

function BossForgeCanvas() { 
    const canvasRef = useRef(null)
    const keys = useRef({
        w:false,
        a:false,
        s:false,
        d:false,
    })

    // Self Notes : 
    /*
    dt = t(curr) - t(prev) 
    change in position = speed * dt 
    so at 60 fps and speed = 200 , dt = 1/60 = 0.0167 => delX = 200 * 0.0167 = 3.34pixels 
    */

    const handleKeyDown = (e) => {
    const key = e.key.toLowerCase();

        if (key in keys.current) {
            keys.current[key] = true;
        }
    };
    const handleKeyUp = (e) =>{
       const key = e.key.toLowerCase();

        if (key in keys.current) {
            keys.current[key] = false;
        }
    }

    const handleBlur = () =>{
        keys.current = {
            w:false,
            a:false, 
            s:false, 
            d:false
        }
    }

    useEffect(()=>{
        window.addEventListener("keydown",handleKeyDown)
        window.addEventListener("keyup",handleKeyUp)
        // to handle tab switching while moving player 
        window.addEventListener("blur", handleBlur);

        return () => {
        window.removeEventListener("keydown", handleKeyDown);
        window.removeEventListener("keyup", handleKeyUp);
        window.removeEventListener("blur",handleBlur)
    };
    },[])
    useEffect(()=>{
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d")
        
        let b_x = 600 ; 
        let animationId;
        let direction= 1
        let prevTime =null
        const playerspeed = 300
        const bossSpeed = 120
        let player = {x:200,y:240}


        // for updating character states
        const update = (dt) =>{
            b_x += dt*bossSpeed*direction
              // Nice term to remember : Clamping : Math.max(40,Math.min(b_x,760))
            // Checking enemy boundary 
            if (b_x >=760) {
                b_x=760
                direction =-1;
            }else if (b_x <=40) {
                b_x = 40 
                direction = 1
                }
            
            // Defining position vectors
            let dx = 0 
            let dy = 0 

            // Updating position vectors based on Key input 

            if (keys.current.w) {
                dy -=1 
            }

            if (keys.current.s) {
                dy+=1;
            }

            if (keys.current.a) {
                dx -= 1;
            }

            if (keys.current.d) {
                dx += 1;
            }


            // Before if the player tend to move diagonally , its 
            // speed was rt(2) times which is unfair .
            //  so Here comes the normalization
            const magnitude = Math.sqrt(dx*dx+dy*dy)

            if (magnitude>0) {
                dx /= magnitude
                dy/=magnitude
            }

            // Updating player position with normalized movement vector 
            player.x += dx*playerspeed*dt 
            player.y += dy*playerspeed*dt

              // Player boundary
            player.x = Math.max(25, Math.min(player.x, 775));
            player.y = Math.max(25, Math.min(player.y, 455));
        }

        // rendering entities 
        const render = (ctx) => {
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
            ctx.arc(player.x,player.y,15,0,Math.PI*2) 
            ctx.fill()

            // Draw Boss 
            ctx.fillStyle = "#ef4444";
            ctx.beginPath() 
            ctx.arc(b_x,240,30,0,Math.PI*2) 
            ctx.fill()
        }
        const gameloop = (currTime)=>{
            const dt = prevTime === null ? 0 :Math.min((currTime - prevTime)/ 1000 , 0.05) ;

            prevTime = currTime; 
            update(dt)
            render(ctx)
          
            animationId = requestAnimationFrame(gameloop)

        }
        animationId = requestAnimationFrame(gameloop)

        return () =>{
            cancelAnimationFrame(animationId)
        }
        
    },[])


    return ( 
        <canvas ref={canvasRef} width={800} height={480}></canvas>
    )
}

export default BossForgeCanvas;