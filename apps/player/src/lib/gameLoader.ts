import type { GameModule } from '@gamifyos/game-sdk'

const games: Record<string, GameModule> = {}

export function registerGame(gameId: string, game: GameModule) {
  games[gameId] = game
  ;(window as unknown as Record<string, GameModule>)[`game_${gameId}`] = game
}

export function getGame(gameId: string): GameModule | undefined {
  return games[gameId]
}

export function initializeGames() {
  if (typeof window !== 'undefined') {
    const spinWheel = {
      id: 'spin-wheel',
      name: 'Spin Wheel',
      mount: (container: HTMLElement, config: unknown, sdk: unknown) => {
        const spinWheelHTML = `
          <div style="
            width: 100%;
            height: 100%;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            background: linear-gradient(135deg, #1a1a2e 0deg, #16213e 100%);
            padding: 20px;
            box-sizing: border-box;
          ">
            <div id="wheel" style="
              width: 280px;
              height: 280px;
              border-radius: 50%;
              background: conic-gradient(
                #7c3aed 0deg 45deg,
                #4c1d95 45deg 90deg,
                #7c3aed 90deg 135deg,
                #4c1d95 135deg 180deg,
                #7c3aed 180deg 225deg,
                #4c1d95 225deg 270deg,
                #7c3aed 270deg 315deg,
                #4c1d95 315deg 360deg
              );
              position: relative;
              box-shadow: 0 0 40px #7c3aed40;
              transition: transform 4s cubic-bezier(0.17, 0.67, 0.12, 0.99);
            ">
              <div style="
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                width: 60px;
                height: 60px;
                background: #0f0c29;
                border-radius: 50%;
                border: 4px solid #7c3aed;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 20px;
              ">
                🎡
              </div>
            </div>
            <div style="
              position: absolute;
              top: calc(50% - 170px);
              left: 50%;
              transform: translateX(-50%);
              width: 0;
              height: 0;
              border-left: 15px solid transparent;
              border-right: 15px solid transparent;
              border-top: 25px solid white;
              filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));
            "></div>
            <button id="spin-btn" style="
              margin-top: 40px;
              padding: 16px 48px;
              font-size: 18px;
              font-weight: 700;
              background: #7c3aed;
              color: white;
              border: none;
              border-radius: 50px;
              cursor: pointer;
              box-shadow: 0 4px 20px #7c3aed60;
            ">
              SPIN
            </button>
            <p style="margin-top: 16px; color: #a0a0a0; font-size: 14px;">Tap to spin and win!</p>
          </div>
        `
        
        container.innerHTML = spinWheelHTML
        
        const spinBtn = container.querySelector('#spin-btn') as HTMLButtonElement
        const wheel = container.querySelector('#wheel') as HTMLElement
        
        const gameSDK = sdk as { 
          requestPlay: () => Promise<{ win: boolean; rewardLabel: string; rewardValue?: unknown }>, 
          onComplete: (outcome: unknown) => void 
        }
        
        spinBtn?.addEventListener('click', async () => {
          if (spinBtn.disabled) return
          spinBtn.disabled = true
          spinBtn.textContent = 'Spinning...'
          
          const rotation = 1800 + Math.random() * 720
          wheel.style.transform = `rotate(${rotation}deg)`
          
          await new Promise(resolve => setTimeout(resolve, 4000))
          
          try {
            const outcome = await gameSDK.requestPlay()
            
            const resultDiv = document.createElement('div')
            resultDiv.style.cssText = `
              position: fixed;
              top: 50%;
              left: 50%;
              transform: translate(-50%, -50%);
              background: ${outcome.win ? '#10b981' : '#ef4444'};
              color: white;
              padding: 24px 48px;
              border-radius: 16px;
              font-size: 24px;
              font-weight: bold;
              text-align: center;
              box-shadow: 0 10px 40px rgba(0,0,0,0.5);
              z-index: 1000;
            `
            resultDiv.innerHTML = outcome.win 
              ? `🎉 You Win!<br><span style="font-size: 32px">${outcome.rewardLabel}</span>`
              : '😢 Try Again!'
            
            container.appendChild(resultDiv)
            gameSDK.onComplete(outcome)
          } catch (err) {
            console.error('Spin failed:', err)
            spinBtn.disabled = false
            spinBtn.textContent = 'SPIN'
          }
        })
        
        return {
          destroy: () => {
            container.innerHTML = ''
          },
        }
      },
    }

    ;(window as unknown as Record<string, typeof spinWheel>).game_spin_wheel = spinWheel
    ;(window as unknown as Record<string, typeof spinWheel>)['game_spin-wheel'] = spinWheel
  }
}
