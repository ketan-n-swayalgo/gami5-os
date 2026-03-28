import type { GameModule, GameInstance, GameSDK } from '@gamifyos/game-sdk'
import type { GameConfig } from '@gamifyos/types'
import { spinWheelConfigSchema } from './config-schema'

export class SpinWheelGame implements GameModule {
  id = 'spin-wheel'
  name = 'Spin Wheel'
  version = '1.0.0'
  outcomeMode = 'chance' as const
  thumbnail = ''
  configSchema = spinWheelConfigSchema

  private container: HTMLElement | null = null
  private config: GameConfig | null = null
  private sdk: GameSDK | null = null
  private isSpinning = false

  mount(container: HTMLElement, config: GameConfig, sdk: GameSDK): GameInstance {
    this.container = container
    this.config = config
    this.sdk = sdk

    this.render()

    setTimeout(() => {
      sdk.onReady()
    }, 100)

    return {
      destroy: () => {
        this.container = null
        this.config = null
        this.sdk = null
      },
    }
  }

  private render() {
    if (!this.container) return

    const visuals = this.config?.visuals as Record<string, unknown> || {}
    const rimColor = (visuals.rimColor as string) || '#7c3aed'
    const spinDuration = (visuals.spinDuration as number) || 4000

    this.container.innerHTML = `
      <div style="
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
        padding: 20px;
        box-sizing: border-box;
      ">
        <div style="
          width: 280px;
          height: 280px;
          border-radius: 50%;
          background: conic-gradient(
            ${rimColor} 0deg 45deg,
            #4c1d95 45deg 90deg,
            ${rimColor} 90deg 135deg,
            #4c1d95 135deg 180deg,
            ${rimColor} 180deg 225deg,
            #4c1d95 225deg 270deg,
            ${rimColor} 270deg 315deg,
            #4c1d95 315deg 360deg
          );
          position: relative;
          box-shadow: 0 0 40px ${rimColor}40;
          transition: transform ${spinDuration}ms cubic-bezier(0.17, 0.67, 0.12, 0.99);
        " class="wheel">
          <div style="
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 60px;
            height: 60px;
            background: #0f0c29;
            border-radius: 50%;
            border: 4px solid ${rimColor};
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
        <button 
          class="spin-btn"
          style="
            margin-top: 40px;
            padding: 16px 48px;
            font-size: 18px;
            font-weight: 700;
            background: ${rimColor};
            color: white;
            border: none;
            border-radius: 50px;
            cursor: pointer;
            box-shadow: 0 4px 20px ${rimColor}60;
            transition: transform 0.2s, box-shadow 0.2s;
          "
          onmouseover="this.style.transform='scale(1.05)'; this.style.boxShadow='0 6px 25px ${rimColor}80'"
          onmouseout="this.style.transform='scale(1)'; this.style.boxShadow='0 4px 20px ${rimColor}60'"
        >
          SPIN
        </button>
        <p style="margin-top: 16px; color: #a0a0a0; font-size: 14px;">Tap to spin and win!</p>
      </div>
    `

    const spinBtn = this.container.querySelector('.spin-btn')
    const wheel = this.container.querySelector('.wheel') as HTMLElement

    spinBtn?.addEventListener('click', () => this.handleSpin(wheel, spinDuration))
  }

  private async handleSpin(wheel: HTMLElement | null, duration: number) {
    if (this.isSpinning || !this.sdk) return
    this.isSpinning = true

    const spinBtn = this.container?.querySelector('.spin-btn') as HTMLButtonElement
    if (spinBtn) {
      spinBtn.disabled = true
      spinBtn.textContent = 'Spinning...'
    }

    if (wheel) {
      const rotation = 1800 + Math.random() * 720
      wheel.style.transform = `rotate(${rotation}deg)`
    }

    await new Promise(resolve => setTimeout(resolve, duration))

    try {
      const outcome = await this.sdk.requestPlay()
      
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
      
      this.container?.appendChild(resultDiv)

      this.sdk.onComplete(outcome)
    } catch (err) {
      console.error('Spin failed:', err)
    } finally {
      this.isSpinning = false
      if (spinBtn) {
        spinBtn.disabled = false
        spinBtn.textContent = 'SPIN'
      }
    }
  }
}

export default new SpinWheelGame()
