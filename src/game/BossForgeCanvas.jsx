// FINAL NOTE FROM THE DEVELOPER : Making this game was a full rollercoater of emotions . I never thought i would use the physics and vector maths which i've learned till now here .
// Overall it was fun 13 hrs (kinda tiring too :) ) . I know there are much more things that can be improved and added . But for now , i feel this is a good prototype .
// I'll come back to thi project later to clean code and improve some stuffs (its my first react project after so many months of using python :| )
// Then Bye and Good Night !! Happy Coding <3 :) 

import { useRef,useEffect, useState } from "react";
import GameOverlay from "./GameOverlay";
import BloodAltar from "./BloodAltar";
function BossForgeCanvas() { 
    const [gameState,setGameState] = useState("playing")
    const [restartKey , setRestartKey] = useState(0)
    const [showAltar,setShowAltar] = useState(false) 
    const [essenceCount,setEssenceCount] = useState(0)
    const canvasRef = useRef(null)
    const keys = useRef({
        w:false,
        a:false,
        s:false,
        d:false,
        space:false
    })
    const upgradesRef = useRef({
        bloodlust:0 , 
        overdrive:0 , 
        piercing:false
    })
    const [finalTime, setFinalTime] = useState(null);
    const isPaused = useRef(false)
    const ARENA_WIDTH = 1024;
    const ARENA_HEIGHT = 640;
    const gameStateRef = useRef("playing")
    const essenceCountRef = useRef(essenceCount)
    const altarOpenRef = useRef(false)
    const mouse = useRef({
        x:0,
        y:0
    })
    const shootRequested = useRef(false)

    // Self Notes : 
    /*
    dt = t(curr) - t(prev) 
    change in position = speed * dt 
    so at 60 fps and speed = 200 , dt = 1/60 = 0.0167 => delX = 200 * 0.0167 = 3.34pixels 
    */

    const handleKeyDown = (e) => {
    const key = e.key.toLowerCase();

        if (e.code === "Space") {
            keys.current.space = true;
        }
        if (key in keys.current) {
            keys.current[key] = true;
        }
    };
    const handleKeyUp = (e) =>{
       const key = e.key.toLowerCase();

       if (e.code === "Space") {
           keys.current.space = false;
       }
        if (key in keys.current) {
            keys.current[key] = false;
        }
    }
    const handleMouseDown= (e) =>{
        if (e.button ===0) {
            shootRequested.current = true
        }
    }

    const handleBlur = () =>{
        keys.current = {
            w:false,
            a:false, 
            s:false, 
            d:false,
            space:false
        }
    }

    const handleMouseMove = (e) =>{
        const rect = canvasRef.current.getBoundingClientRect()
        mouse.current.x = (e.clientX - rect.left)*(ARENA_WIDTH/rect.width)
        mouse.current.y = (e.clientY - rect.top)*(ARENA_HEIGHT/rect.height)
    }

    const handleRestart = () =>{
        gameStateRef.current = "playing" 
        setGameState("playing") 
        essenceCountRef.current = 0
        setEssenceCount(0)
        altarOpenRef.current = false
        setShowAltar(false)
        upgradesRef.current = {
        bloodlust: 0,
        overdrive: 0,
        piercing: false
    };
    setFinalTime(null)
        setRestartKey(prev => prev +1)
    }


    // for skill upgrades 
    const handleUpgrade = (upgradeId) =>{
        if (essenceCountRef.current<3) return 
        if(upgradeId ==="bloodlust") {
            upgradesRef.current.bloodlust++;
        }else if(upgradeId ==="overdrive") {
            upgradesRef.current.overdrive++ 
        }else if(upgradeId==="piercing") {
            upgradesRef.current.piercing = true
        }

        const remaining = essenceCountRef.current - 3 

        essenceCountRef.current = remaining 
        setEssenceCount(remaining) 
        altarOpenRef.current = false
        setShowAltar(false)
    }

    // handle key and mouse inputs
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

    // handle tab change
    useEffect(() => {
        const handleVisibilityChange = () => {
            isPaused.current = document.hidden;

            keys.current = {
                w: false,
                a: false,
                s: false,
                d: false,
                space:false
            };
        };

        isPaused.current = document.hidden;

        document.addEventListener("visibilitychange", handleVisibilityChange);

        return () => {
            document.removeEventListener("visibilitychange", handleVisibilityChange);
        };
    }, []);

    // handle altar UI
    useEffect(()=>{
        essenceCountRef.current = essenceCount

        if (essenceCount >=3 && !altarOpenRef.current && gameStateRef.current ==="playing") {
            altarOpenRef.current= true 
            setShowAltar(true)
        }
    },[essenceCount])
    useEffect(()=>{
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d")
        
        let animationId;
        let prevTime =null
        const playerspeed = 300
        let player = {x:200,y:320}
        const playerRadius = 18
        let playerHP = 100
        const boss = {
            x: 800,
            y: 320,
            hp: 300,
            maxHP: 300,
            phase: 1,
            hitFlash : 0,
            speed: 160,
            attackTimer: 0,
            attackPhase: "idle",
            attackX: 0,
            attackY: 0,
            attackRadius: 50,
            attackCooldown: 2,
            telegraphDuration:1,
            attackDamage:25,
            facingDirection:1
        };

        let damageTimer = 0 
        const damageCooldown = 0.8 
        const contactDamage = 10


        let aim = {x:0,y:0}
        let projectiles = []
        const projectileSpeed = 600
        const projectileRadius = 5


        const projectileSprite = new Image();   
        projectileSprite.src = "/sprites/player/projectile.png";

        let isDashing = false
        let dashTimer = 0 
        
        let dashDirection = {x:1,y:0} 
        
        const dashDuration = 0.25 
        const dashCooldownTime = 1 
        let dashCooldown = dashCooldownTime 
        const dashSpeed = 800
        let previousSpaceState = false

        const playerSprite = new Image()
        playerSprite.src = "/sprites/player/idle.png"
        let idleFrame = 0 
        let idleFrameTimer = 0 

        const frameDuration = 0.2 
        const totalIdleFrames = 4 

        let walkFrame = 0 
        let walkFrameTimer = 0 

        const walkFrameDuration = 0.12 
        const totalWalkFrames = 4

        const firerate = 0.25 
        let fireTimer = 0 

        const walkSprite = new Image() 
        walkSprite.src = "/sprites/player/walking.png" 
        let facingDirection = 1 

        let shootingSprite = new Image() 
        shootingSprite.src = "/sprites/player/shooting.png"
        let shootingFrame = 0;
        let shootingFrameTimer = 0;

        const shootingFrameDuration = 0.1;
        const totalShootingFrames = 4;
        let isShooting = false 
        let shootTimer = 0 

        const shootAnimationDuration = 0.4

        let isMoving = false 

        const dashSprite = new Image();
        dashSprite.src = "/sprites/player/dash.png";

        let dashFrame = 0;
        let dashFrameTimer = 0;

        const dashFrameDuration = 0.04;
        const totalDashFrames = 4;


        let enemies = []
        let essences = []
        const enemySpeed = 100 
        const enemyRadius =14 

        let elapsedTime = 0

        let enemySpawnTimer = 0 
        const enemySpawnInterval = 3 
        const deathFrameDuration = 0.12;
        const totalDeathFrames = 4;

        const enemyIdleSprite = new Image();
        enemyIdleSprite.src = "/sprites/enemy/idle.png";

        const enemyWalkSprite = new Image();
        enemyWalkSprite.src = "/sprites/enemy/walk.png";

        const enemyDeathSprite = new Image();
        enemyDeathSprite.src = "/sprites/enemy/death.png";

        const essenceSprite = new Image();
        essenceSprite.src = "/sprites/enemy/essence.png";


        const bossIdleSprite = new Image();
        bossIdleSprite.src = "/sprites/boss/idle.png";

        let bossIdleFrame = 0;
        let bossIdleFrameTimer = 0;

        const bossFrameDuration = 0.15;
        const totalBossIdleFrames = 4;

        const bossAttackSprite = new Image();
        bossAttackSprite.src = "/sprites/boss/attack.png";

        let bossAttackFrame = 0;
        let bossAttackFrameTimer = 0;

        const bossAttackFrameDuration = 0.2;
        const totalBossAttackFrames = 5;

        const bossRadius = 45;

        const bossWalkSprite = new Image();
        bossWalkSprite.src = "/sprites/boss/walk.png";

        let bossWalkFrame = 0;
        let bossWalkFrameTimer = 0;

        const bossWalkFrameDuration = 0.16;
        const totalBossWalkFrames = 6;

        const backgroundSprite = new Image();
        backgroundSprite.src = "/sprites/background.jpeg";


        let screenShake = 0;
        const screenShakeDuration = 0.2;
        const screenShakeIntensity = 7;


        let bossDeathTimer = null;
        const bossDeathDuration = 2.2;
        let bossDeathParticles = [];



        // for updating character states
        const update = (dt) =>{
            if (gameStateRef.current !== "playing") return;

            // BOSS DEATH ANIMATION : ) 

            if (bossDeathTimer !==null) {
                bossDeathTimer = Math.max(0,bossDeathTimer-dt) 

                for (const particle of bossDeathParticles) {
                    particle.x += particle.vx *dt 
                    particle.y += particle.vy * dt 
                    particle.life = Math.max(0,particle.life - dt ) 
                }

                if(bossDeathTimer <=0) {
                    gameStateRef.current = "won" 
                    setFinalTime(elapsedTime) 
                    setGameState("won")
                }
                return
            }
            elapsedTime += dt

            // flash when hit
               if (boss.hitFlash > 0) {
                    boss.hitFlash = Math.max(0, boss.hitFlash - dt);
                }
            // screen shake while detonate           
            if (screenShake > 0) {
                    screenShake = Math.max(0, screenShake - dt);
                }

            fireTimer +=dt
            // Stop the boss if helth drops below 0 
          if (boss.hp > 0) {
               const dx = player.x - boss.x 
               const dy = player.y - boss.y 
               const distance = Math.sqrt(dx*dx + dy*dy) 
                if (dx<0) {
                    boss.facingDirection = -1 
                }else if(dx>0) {
                    boss.facingDirection = 1
                }
               const preferredDistance = 200 ; 
            
                if(distance > preferredDistance) {
                    const directionX = dx/distance ; 
                    const directionY = dy/distance ; 

                    boss.x += directionX * boss.speed * dt 
                    boss.y += directionY * boss.speed *dt 
               }
            }
            boss.x = Math.max(105, Math.min(boss.x, ARENA_WIDTH - 105));
            boss.y = Math.max(120, Math.min(boss.y, ARENA_HEIGHT - 120));
            if (damageTimer >0) {
                damageTimer -=dt
            }
            // Spawn Enemy
            if (boss.hp>0) {
            enemySpawnTimer += dt 

            if (enemySpawnTimer >= enemySpawnInterval) {
                const side = Math.floor(Math.random()*4) 

                let enemyX,enemyY ; 

                if(side === 0) {
                    // left edge
                    enemyX =  25
                    enemyY = Math.random()*(ARENA_HEIGHT-50) + 25 

                }
                else if (side === 1) {
                    // Right edge
                    enemyX = ARENA_WIDTH - 25;
                    enemyY = Math.random() * (ARENA_HEIGHT-50) + 25;
                } 
                else if (side === 2) {
                    // Top edge
                    enemyX = Math.random() * (ARENA_WIDTH-50) + 25;
                    enemyY =  25;
                } 
                else {
                    // Bottom edge
                    enemyX = Math.random() * (ARENA_WIDTH-50) + 25;
                    enemyY = ARENA_HEIGHT - 25;
                }
                enemies.push({x:enemyX,y:enemyY,
                    hp:30,
                walkFrame:0 ,
                walkFrameTimer:0,
                isMoving:false,
                facingDirection :1,
                state:"alive",
                deathFrame:0 ,
                deathFrameTimer:0,})

                enemySpawnTimer = 0 
            }

        }
            // Enemy Movement 

            for (const enemy of enemies) {
                if (enemy.state !== "alive") continue;

                const dx = player.x - enemy.x 
                const dy = player.y - enemy.y 

                const distance = Math.sqrt(dx**2 + dy**2) 
                enemy.isMoving = distance>0
                if (enemy.isMoving) {
                    enemy.walkFrameTimer += dt;

                    if (enemy.walkFrameTimer >= 0.12) {
                        enemy.walkFrame = (enemy.walkFrame + 1) % 4;
                        enemy.walkFrameTimer -= 0.12;
                    }
                } else {
                    enemy.walkFrame = 0;
                    enemy.walkFrameTimer = 0;
                }
                if (distance > 0) {
                    const directionX = dx/distance 
                    const directionY = dy/distance 

                    enemy.x += directionX*enemySpeed*dt 
                    enemy.y += directionY*enemySpeed*dt
                }
            }
           
            

            idleFrameTimer +=dt 
            while (idleFrameTimer >= frameDuration) {
                idleFrame = (idleFrame + 1) % totalIdleFrames;
                idleFrameTimer -= frameDuration;
            }
              // Nice term to remember : Clamping : Math.max(40,Math.min(b_x,760))
            
            // Defining position vectors
            let dx = 0 
            let dy = 0 

            // Updating position vectors based on Key input 
            
            const spacePressed = keys.current.space && !previousSpaceState
            previousSpaceState = keys.current.space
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

            if(dx<0) facingDirection = -1 
            else if (dx>0) facingDirection = 1 

            const magnitude = Math.sqrt(dx*dx+dy*dy)
            isMoving = magnitude >0

            if (magnitude>0) {
                dx /= magnitude
                dy/=magnitude

                dashDirection.x = dx 
                dashDirection.y = dy
            }


            if (isMoving) {
                walkFrameTimer +=dt 
                while (walkFrameTimer >= walkFrameDuration) {
                    walkFrame = (walkFrame+1) % totalWalkFrames;
                    walkFrameTimer -= walkFrameDuration
                }
            }else{
                walkFrame = 0 
                walkFrameTimer = 0
            }
            if (spacePressed && !isDashing && dashCooldown>=dashCooldownTime) {
                isDashing= true
                dashCooldown=0
                dashTimer = 0
            }


            if (isDashing){
                    player.x += dashDirection.x * dashSpeed*dt 
                    player.y += dashDirection.y * dashSpeed*dt 
                    dashTimer += dt
                    if (dashTimer >=dashDuration){
                        isDashing = false
                    }
            }else{
                // Before if the player tend to move diagonally , its 
                // speed was rt(2) times which is unfair .
                //  so Here comes the normalization

            // Updating player position with normalized movement vector 
            player.x += dx*playerspeed*dt 
            player.y += dy*playerspeed*dt

        }

        if (isDashing) {
            dashFrameTimer +=dt 
            while(dashFrameTimer >= dashFrameDuration) {
                dashFrame =(dashFrame +1) % totalDashFrames
                dashFrameTimer -= dashFrameDuration
            }
        }else{
            dashFrame = 0 
            dashFrameTimer = 0 
        }
                // Player boundary
            player.x = Math.max(50, Math.min(player.x, ARENA_WIDTH-50));
            player.y = Math.max(74, Math.min(player.y, ARENA_HEIGHT-74));
                dashCooldown += dt


            // Boss idle movement 
                bossIdleFrameTimer += dt 
                while(bossIdleFrameTimer >= bossFrameDuration) {
                    bossIdleFrame = (bossIdleFrame + 1) % totalBossIdleFrames
                    bossIdleFrameTimer -= bossFrameDuration
                }

                if ( boss.attackPhase !=="idle") {
                    bossAttackFrameTimer += dt 

                    while(bossAttackFrameTimer >=bossAttackFrameDuration) {
                       bossAttackFrame = Math.min( bossAttackFrame + 1,
                        totalBossAttackFrames - 1
                        );
                        bossAttackFrameTimer -=bossAttackFrameDuration
                    }
                }else{
                    bossAttackFrame = 0;
                    bossAttackFrameTimer = 0
                }

                const bossIsMoving = boss.hp > 0 &&
                    Math.hypot(player.x - boss.x, player.y - boss.y) > 200;

                if (bossIsMoving) {
                    bossWalkFrameTimer += dt;

                    while (bossWalkFrameTimer >= bossWalkFrameDuration) {
                        bossWalkFrame =(bossWalkFrame +1) % totalBossWalkFrames
                        bossWalkFrameTimer -= bossWalkFrameDuration;
                    }
                } else {
                    bossWalkFrame = 0;
                    bossWalkFrameTimer = 0;
                }

            // Enemy collision detection 

            for (const enemy of enemies) {
                if (enemy.state === "dying") {
                    enemy.deathFrameTimer += dt;

                    if (enemy.deathFrameTimer >= deathFrameDuration) {
                        enemy.deathFrame++;
                        enemy.deathFrameTimer -= deathFrameDuration;
                    }

                    if (enemy.deathFrame >= totalDeathFrames) {
                        essences.push({
                            x:enemy.x , 
                            y:enemy.y,
                            baseY: enemy.y,
                            frame:0, 
                            frameTimer:0,
                            floatTimer:0,
                            collected:false
                    })
                    enemy.state="dead"

                    continue;
                }
                }
            
                if (enemy.state !=="alive") continue;
                const dx = player.x - enemy.x 
                const dy = player.y - enemy.y 

                const distanceSquared = dx*dx + dy*dy 
                const collisionDistance = playerRadius + enemyRadius
                if(dx <0) {
                    enemy.facingDirection = -1 
                }else if(dx>0) {
                    enemy.facingDirection = 1
                }
                if (distanceSquared <= collisionDistance *collisionDistance && damageTimer<=0 && !isDashing){
                    playerHP = Math.max(0,playerHP-contactDamage) 

                    damageTimer = damageCooldown;
                    break
                }
            }
            // keep only the alive ones :)
         enemies = enemies.filter(enemy => enemy.state !== "dead");

         const bossDx = player.x - boss.x 
         const bossDy = player.y - boss.y 

         const bossDIstanceSquared = bossDx*bossDx + bossDy*bossDy 

         const bossCollisionDistance = bossRadius + playerRadius 

         if(boss.hp>0 && bossDIstanceSquared <=bossCollisionDistance**2 && damageTimer<=0 && !isDashing) {
            playerHP = Math.max(0,playerHP-contactDamage) 
            damageTimer = damageCooldown
         }
        // essence update 
        for (const essence of essences) {
            essence.floatTimer += dt;
            essence.y = essence.baseY + Math.sin(essence.floatTimer * 3) * 6;
            essence.frameTimer +=dt ; 
            if(essence.frameTimer >=0.15){
                essence.frame ++; 
                essence.frameTimer -=0.15
            }
            if (essence.frame >=4) {
                essence.frame =0 
            }
        }
        // automatic essence collection 

        for (const essence of essences) {
            const dx = player.x - essence.x 
            const dy = player.y - essence.y 

            const distanceSquared = dx**2 + dy**2 
            const pickupRadius = playerRadius + 12 
            if (!essence.collected &&distanceSquared <= (pickupRadius)**2) {
                essence.collected = true
                setEssenceCount((prev)=>prev+1)
            }
        }
        essences = essences.filter((essence) => !essence.collected)
            // Aiming 

            const Dx = mouse.current.x - player.x 
            const Dy = mouse.current.y - player.y 

            const AimMagnitude = Math.sqrt(Dx*Dx + Dy*Dy)

            aim.x = AimMagnitude > 0 ? Dx/AimMagnitude : 0 
            aim.y = AimMagnitude > 0 ? Dy/AimMagnitude :0 

            if (shootRequested.current) {
                const overdriveLevel = upgradesRef.current.overdrive
                const currentFireRate = firerate/(1+0.2*overdriveLevel) 

                if(fireTimer >=currentFireRate){
                projectiles.push({
                    x:player.x , 
                    y:player.y , 
                    vx:aim.x *projectileSpeed, 
                    vy:aim.y*projectileSpeed,
                    hit:false,
                    hitEnemies : new Set()
                })
                
                fireTimer = 0
                isShooting = true 
                shootTimer = 0
            }
            shootRequested.current = false
            }

            if (isShooting) {
                shootTimer += dt 

                if(shootTimer >=shootAnimationDuration) {
                    isShooting = false
                }
            }

            if (isShooting) {
                shootingFrameTimer +=dt 

                while(shootingFrameTimer >= shootingFrameDuration) {
                    shootingFrame = (shootingFrame +1) %totalShootingFrames
                    shootingFrameTimer -= shootingFrameDuration
                }
            }else{
                shootingFrame = 0 
                shootingFrameTimer = 0
            }
            // Projectile collision for enemies and boss
           // Projectile movement and collision
            for (const projectile of projectiles) {
                projectile.x += projectile.vx * dt;
                projectile.y += projectile.vy * dt;

                // Check boss collision first
                const bossDistanceSquared =
                    (boss.x - projectile.x) ** 2 +
                    (boss.y - projectile.y) ** 2;

                if (bossDistanceSquared <= (bossRadius + projectileRadius) ** 2 && boss.hp > 0) {
                    boss.hp = Math.max(0, boss.hp - 10);
                    boss.hitFlash = 0.12;
                    projectile.hit = true
                    continue
                }

             
                // Check enemy collision
                for (const enemy of enemies) {
                    const dx = enemy.x - projectile.x;
                    const dy = enemy.y - projectile.y;

                    const distanceSquared = dx * dx + dy * dy;

                    if (
                        distanceSquared <= (enemyRadius + projectileRadius) ** 2 &&
                        enemy.state ==="alive" && !projectile.hitEnemies.has(enemy)
                    ) {
                        projectile.hitEnemies.add(enemy)
                        enemy.hp = Math.max(0, enemy.hp - 10);

                        if(enemy.hp ===0) {
                            enemy.state = "dying" 
                            enemy.deathFrame = 0 
                            enemy.deathFrameTimer = 0 
                            if(upgradesRef.current.bloodlust>0) {
                                playerHP = Math.min(100,playerHP+ 5*upgradesRef.current.bloodlust)
                            }
                        }
                        if(!upgradesRef.current.piercing){
                        projectile.hit = true;
                        break
                        }
                    }
                }
            }


            // Phase transition
                if (boss.hp <= boss.maxHP * 0.3) {
                    boss.phase = 3;
                    boss.speed = 280;
                    boss.attackCooldown = 0.8;
                    boss.attackRadius = 75;
                    boss.telegraphDuration = 0.65;
                    boss.attackDamage = 35;

                } else if (boss.hp <= boss.maxHP * 0.6) {
                    boss.phase = 2;
                    boss.speed = 220;
                    boss.attackCooldown = 1.2;
                    boss.attackRadius = 65;
                    boss.telegraphDuration = 0.8;
                    boss.attackDamage = 30;

                } else {
                    boss.phase = 1;
                    boss.speed = 160;
                    boss.attackCooldown = 2;
                    boss.attackRadius = 50;
                    boss.telegraphDuration = 1;
                    boss.attackDamage = 25;
}
            // Remove used projectiles and dead enemies
            projectiles = projectiles.filter(projectile =>
                !projectile.hit &&
                projectile.x >= 0 &&
                projectile.x <= ARENA_WIDTH &&
                projectile.y >= 0 &&
                projectile.y <= ARENA_HEIGHT
            );

            if (boss.attackPhase === "idle") {
                boss.attackTimer += dt;

                if (boss.attackTimer >= boss.attackCooldown) {
                    boss.attackPhase = "telegraph";
                    boss.attackX = player.x;
                    boss.attackY = player.y;
                    boss.attackTimer = 0;
                }
            }
            else if (boss.attackPhase === "telegraph") {
                boss.attackTimer += dt;

                if (boss.attackTimer >= boss.telegraphDuration) {
                    boss.attackPhase = "detonate";
                    boss.attackTimer = 0;
                }
            }
            else if (boss.attackPhase === "detonate") {
                screenShake = screenShakeDuration;
                const distance = Math.sqrt(
                    (boss.attackX - player.x) ** 2 +
                    (boss.attackY - player.y) ** 2
                );

                if (distance <= boss.attackRadius && !isDashing) {
                   playerHP = Math.max(0, playerHP - boss.attackDamage);
                }

                boss.attackPhase = "idle";
                boss.attackTimer = 0;
            }
           if (gameStateRef.current === "playing") {
            if (playerHP <= 0) {
                gameStateRef.current = "lost";
                setGameState("lost");
            } else if (boss.hp <= 0 && bossDeathTimer ===null) {
                bossDeathTimer = bossDeathDuration

                boss.attackPhase = "idle" 
                boss.attackTimer = 0 

                bossDeathParticles = Array.from({length:30} , ()=>{
                    const angle = Math.random()*Math.PI*2 
                    const speed = 60 + Math.random() *200 

                    return {
                        x:boss.x , 
                        y:boss.y , 
                        vx:Math.cos(angle)*speed,
                        vy:Math.sin(angle) *speed,
                        radius:2 + Math.random()*5 ,
                        life :0.5 + Math.random()*0.7 ,
                        maxLife:1.2, 
                        color:Math.random()>0.25? "#ef4444" : "#fff1f2"
                    }
                })
            }
}
        }

   

        // rendering entities 
        const render = (ctx) => {

            let shakeX = 0;
            let shakeY = 0;

            if (screenShake > 0) {
                const intensity = (screenShake / screenShakeDuration) * screenShakeIntensity;

                shakeX = (Math.random() * 2 - 1) * intensity;
                shakeY = (Math.random() * 2 - 1) * intensity;
            }

            ctx.save();
            ctx.translate(shakeX, shakeY);

            // Arena Background
            ctx.fillStyle = "#0c0e14" 
            ctx.fillRect(0,0,ARENA_WIDTH,ARENA_HEIGHT)

            if (backgroundSprite.complete && backgroundSprite.naturalWidth > 0) {
                ctx.drawImage(
                    backgroundSprite,
                    0, 0,
                    canvas.width,
                    canvas.height
                );
            }
    
            // Arena border 
            ctx.strokeStyle = "#6f7f96"
            ctx.lineWidth = 3; 
            ctx.strokeRect(10,10,ARENA_WIDTH-20,ARENA_HEIGHT-20)

            // Draw Player 

            if (isDashing && dashSprite.complete && dashSprite.naturalWidth > 0) {
                        ctx.save();

                        ctx.translate(player.x, player.y);
                        ctx.scale(facingDirection, 1);

                        const sourceX = dashFrame * 256;

                        ctx.drawImage(
                            dashSprite,
                            sourceX, 350, 256, 400,
                            -32, -64, 80, 128
                        );

                        ctx.restore();
                }
                else if (isShooting && shootingSprite.complete && shootingSprite.naturalWidth > 0) {

                ctx.save();
                ctx.translate(player.x, player.y);
                ctx.scale(facingDirection, 1);

                const sourceX = shootingFrame * 256;

                ctx.drawImage(
                    shootingSprite,
                    sourceX, 350, 256, 400,
                    -32, -64, 80, 128
                );

                ctx.restore();

            } else if (isMoving && walkSprite.complete && walkSprite.naturalWidth > 0) {
            ctx.save() 
            ctx.translate(player.x,player.y) 
            ctx.scale(facingDirection,1)
                ctx.drawImage(
                    walkSprite,
                    walkFrame*256, 350, 256, 400,
                    - 32,- 64,
                    80, 128
                )
                ctx.restore()
            } else if (playerSprite.complete && playerSprite.naturalWidth > 0) {
                ctx.save() 
                ctx.translate(player.x,player.y) 
                ctx.scale(facingDirection,1)
                const sourceX = idleFrame * 256;

                ctx.drawImage(
                    playerSprite,
                    sourceX, 350, 256, 400,
                    - 32, - 64,
                    80, 128
                )
                ctx.restore()
            }

            // Draw Enemies
                for (const enemy of enemies) {

                    if(enemy.state ==="dying"){
                        if (enemyDeathSprite.complete && enemyDeathSprite.naturalWidth > 0) {
                            ctx.save();

                            ctx.translate(enemy.x, enemy.y);
                            ctx.scale(enemy.facingDirection, 1);

                            ctx.drawImage(
                                enemyDeathSprite,
                                enemy.deathFrame * 256,
                                350,
                                256,
                                400,
                                -32,
                                -48,
                                64,
                                96
                            );

                            ctx.restore();
                        }

                        continue
                    }
                    const sprite = enemy.isMoving
                        ? enemyWalkSprite
                        : enemyIdleSprite;
                    
                    if (sprite.complete && sprite.naturalWidth > 0) {
                       ctx.save();

                        ctx.translate(enemy.x, enemy.y);
                        ctx.scale(enemy.facingDirection, 1);

                        ctx.drawImage(
                            sprite,
                            enemy.isMoving ? enemy.walkFrame * 256 : 0,
                            350,
                            256,
                            400,
                            -32,
                            -48,
                            64,
                            96
                        );

                        ctx.restore();
                                            }
                }

            /// Player Health Bar
            const hpPercent = playerHP / 100;

            ctx.save();

            // Label
            ctx.font = "bold 13px Arial";
            ctx.fillStyle = "#d1d5db";
            ctx.textAlign = "left";
            ctx.fillText("VITALITY", 100, 23);

            // Background
            ctx.fillStyle = "#171923";
            ctx.beginPath();
            ctx.roundRect(100, 32, 180, 18, 5);
            ctx.fill();

            // Health fill
            ctx.fillStyle = "#a51d35";
            ctx.beginPath();
            ctx.roundRect(100, 32, 180 * hpPercent, 18, 5);
            ctx.fill();

            // Border
            ctx.strokeStyle = "#626879";
            ctx.lineWidth = 1.5;
            ctx.stroke();

            ctx.restore();
            
           ctx.save();

        //    Essence Counter
        ctx.fillStyle = "#171923";
        ctx.beginPath();
        ctx.roundRect(100, 65, 180, 38, 7);
        ctx.fill();

        ctx.strokeStyle = "#626879";
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = "#dc3545";
        ctx.beginPath();
        ctx.arc(119, 84, 7, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#f1f1f1";
        ctx.font = "bold 15px Arial";
        ctx.textAlign = "left";
        ctx.fillText(`Blood Essence: ${essenceCountRef.current}`, 134, 89);

        ctx.restore();
        
        // Upgrade status
        const upgrades = upgradesRef.current;

        ctx.save();
        ctx.fillStyle = "#d1d5db";
        ctx.font = "bold 13px Arial";
        ctx.textAlign = "left";

        ctx.fillText(
            `Bloodlust: ${upgrades.bloodlust} | Overdrive: ${upgrades.overdrive} | Piercing: ${upgrades.piercing ? "ON" : "OFF"}`,
            100,
            122
        );

        ctx.restore();

        // Timer
        const minutes = Math.floor(elapsedTime / 60);
        const seconds = Math.floor(elapsedTime % 60);

        ctx.save();
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 18px Arial";
        ctx.textAlign = "right";

        ctx.fillText(
            `Time: ${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`,
            canvas.width/2 +58,
            40
        );

        ctx.restore();


            // Draw essences 
                for(const essence of essences) {
                    ctx.drawImage(
                    essenceSprite,
                    essence.frame*256,350,256,400, 
                    essence.x - 20 , essence.y-20, 
                    40,40
                    )
                }

           // Draw Projectiles
            if (projectileSprite.complete && projectileSprite.naturalWidth > 0) {
                for (const projectile of projectiles) {
                    const angle = Math.atan2(projectile.vy, projectile.vx);

                    ctx.save();
                    ctx.translate(projectile.x, projectile.y);
                    ctx.rotate(angle);

                    ctx.drawImage(
                        projectileSprite,
                        -20, -16,
                        40, 32
                    );

                    ctx.restore();
                }
            }
            // Draw Boss 
            if(boss.hp>0|| bossDeathTimer !==null){
                const isAttacking= boss.attackPhase !=="idle" 

                const bossDistance = Math.hypot(player.x - boss.x , player.y-boss.y ) 

                const isBossMoving = boss.hp > 0 && bossDistance >200 

                let currentSprite ;
                let currentFrame ; 
                let frameCount


                if(isAttacking) {
                    currentSprite = bossAttackSprite
                    currentFrame = bossAttackFrame 
                    frameCount = totalBossAttackFrames
                }else if(isBossMoving) {
                    currentSprite = bossWalkSprite
                    currentFrame = bossWalkFrame
                    frameCount = totalBossWalkFrames
                }else{
                    currentSprite = bossIdleSprite
                    currentFrame = bossIdleFrame
                    frameCount = totalBossIdleFrames
                }

                if ((boss.hp>0 || bossDeathTimer !==null) && currentSprite.complete && currentSprite.naturalWidth>0){
                    const frameWidth = currentSprite.naturalWidth / frameCount
                    ctx.save() 
                    ctx.translate(boss.x,boss.y) 
                    ctx.scale(boss.facingDirection,1) 
                    const isWalking = currentSprite === bossWalkSprite
                    const drawWidth = isWalking?180 : 190
                    const drawHeight = isWalking?240 : 220
                    ctx.globalAlpha = bossDeathTimer === null
                                        ? 1
                                        : bossDeathTimer / bossDeathDuration;

                    ctx.drawImage(
                        currentSprite,
                        currentFrame*frameWidth,350,frameWidth,400,
                        -drawWidth/2,-drawHeight/2,drawWidth,drawHeight
                    )
                    ctx.restore()
                }
            }
            
            // Boss death particles
            if (bossDeathTimer !== null) {
                ctx.save();

                for (const particle of bossDeathParticles) {
                    if (particle.life <= 0) continue;

                    ctx.globalAlpha = Math.min(1,particle.life/0.6);
                    ctx.fillStyle = particle.color;

                    ctx.beginPath();
                    ctx.arc(
                        particle.x,
                        particle.y,
                        particle.radius,
                        0,
                        Math.PI * 2
                    );
                    ctx.fill();
                }

                ctx.restore();
            }

            // Hit flash
            if (boss.hitFlash > 0 && bossDeathTimer ===null) {
                    ctx.save();

                    ctx.globalAlpha = boss.hitFlash / 0.12;
                    ctx.fillStyle = "#ffffff";
                    ctx.beginPath();
                    ctx.arc(boss.x, boss.y, 45, 0, Math.PI * 2);
                    ctx.fill();

                    ctx.restore();
                }

            // Boss Health Bar
            const bossPercent = Math.max(0, boss.hp / boss.maxHP);

            ctx.save();

            ctx.font = "bold 13px Arial";
            ctx.fillStyle = "#d1d5db";
            ctx.textAlign = "right";
            ctx.fillText("BLOOD SOVEREIGN", 974, 23);

            ctx.fillStyle = "#171923";
            ctx.beginPath();
            ctx.roundRect(794, 32, 180, 18, 5);
            ctx.fill();

            ctx.fillStyle = "#c0263d";
            ctx.beginPath();
            ctx.roundRect(794, 32, 180 * bossPercent, 18, 5);
            ctx.fill();

            ctx.strokeStyle = "#626879";
            ctx.lineWidth = 1.5;
            ctx.stroke();

            ctx.restore();
            
            // BOSS ATTACK WARNING
            if (boss.attackPhase ==="telegraph") {
                ctx.beginPath() 
                ctx.arc(boss.attackX,boss.attackY,boss.attackRadius,0,Math.PI*2)
                ctx.fillStyle = "rgba(239,69,69,0.3)"
                ctx.fill() 
                ctx.strokeStyle = "#ef4444" 
                ctx.lineWidth = 2 
                ctx.stroke()

            }

            ctx.restore();

        }
        const gameloop = (currTime)=>{

            if(isPaused.current || altarOpenRef.current) {
                prevTime = null 
                animationId = requestAnimationFrame(gameloop)
                return
            }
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
    },[restartKey])


    return ( 
        <div className="relative inline-block">
                 <canvas ref={canvasRef} width={ARENA_WIDTH} height={ARENA_HEIGHT} 
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        className="w-full h-auto max-w-[1440px] aspect-8/5 border border-red-950 shadow-[0_0_40px_rgba(127,29,29,0.2)]"
        ></canvas>
    <GameOverlay gameState={gameState}  finalTime={finalTime}
    onRestart={handleRestart} />
    {showAltar && ( 
        <BloodAltar essenceCount={essenceCount} onChoose={handleUpgrade}/>
    )}
        </div>
    )
}

export default BossForgeCanvas;