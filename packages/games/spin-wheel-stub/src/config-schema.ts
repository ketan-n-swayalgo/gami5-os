import type { GameConfigSchema } from '@gamifyos/game-sdk'

export const spinWheelConfigSchema: GameConfigSchema = {
  sections: [
    {
      id: 'appearance',
      label: 'Appearance',
      fields: [
        { type: 'color', key: 'rimColor', label: 'Rim Color', default: '#7c3aed' },
        { type: 'number', key: 'rimThickness', label: 'Rim Thickness', default: 12, min: 4, max: 32 },
        { type: 'select', key: 'centerType', label: 'Center Style', default: 'color', options: [
          { label: 'Color', value: 'color' },
          { label: 'Image', value: 'image' },
        ]},
        { type: 'color', key: 'centerColor', label: 'Center Color', default: '#0f0c29' },
        { type: 'select', key: 'pointerStyle', label: 'Pointer Style', default: 'arrow', options: [
          { label: 'Arrow', value: 'arrow' },
          { label: 'Triangle', value: 'triangle' },
          { label: 'Dot', value: 'dot' },
        ]},
      ],
    },
    {
      id: 'animation',
      label: 'Animation',
      fields: [
        { type: 'number', key: 'spinDuration', label: 'Spin Duration (ms)', default: 4000, min: 2000, max: 8000, step: 500 },
        { type: 'select', key: 'easing', label: 'Easing', default: 'ease-out', options: [
          { label: 'Ease Out', value: 'ease-out' },
          { label: 'Ease In Out', value: 'ease-in-out' },
          { label: 'Bounce', value: 'bounce' },
        ]},
      ],
    },
  ],
}
