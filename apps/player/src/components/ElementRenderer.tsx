import type { CanvasElement, ElementProps } from '@gamifyos/types'

interface Props {
  element: CanvasElement
  onButtonClick: ((action: { type: string; url?: string }) => void) | undefined
  onFormSubmit?: (data: Record<string, string>) => void
}

export function ElementRenderer({ element, onButtonClick, onFormSubmit }: Props) {
  const { type, x, y, w, h, props } = element

  const style: React.CSSProperties = {
    position: 'absolute',
    left: x,
    top: y,
    width: w,
    height: h,
  }

  switch (type) {
    case 'background':
      return <BackgroundElement style={style} props={props as ElementProps['background']} />
    case 'headline':
      return <HeadlineElement style={style} props={props as ElementProps['headline']} />
    case 'subheadline':
      return <SubheadlineElement style={style} props={props as ElementProps['subheadline']} />
    case 'image':
      return <ImageElement style={style} props={props as ElementProps['image']} />
    case 'button':
      return (
        <ButtonElement
          style={style}
          props={props as ElementProps['button']}
          onClick={onButtonClick}
        />
      )
    case 'game-slot':
      return <GameSlotElement style={style} />
    case 'form-field':
      return (
        <FormFieldElement
          style={style}
          props={props as ElementProps['form-field']}
        />
      )
    case 'spacer':
      return <SpacerElement style={style} props={props as ElementProps['spacer']} />
    default:
      return null
  }
}

function BackgroundElement({ style, props }: { style: React.CSSProperties; props: ElementProps['background'] }) {
  return (
    <div
      style={{
        ...style,
        backgroundColor: props.color,
        backgroundImage: props.image ? `url(${props.image})` : undefined,
        backgroundSize: props.imageSize || 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        opacity: props.image ? (props.imageOpacity ?? 1) : 1,
      }}
    />
  )
}

function HeadlineElement({ style, props }: { style: React.CSSProperties; props: ElementProps['headline'] }) {
  return (
    <div
      style={{
        ...style,
        color: props.color,
        fontSize: props.fontSize,
        fontWeight: props.fontWeight,
        fontFamily: props.fontFamily,
        textAlign: props.align,
        lineHeight: props.lineHeight ?? 1.2,
        letterSpacing: props.letterSpacing ?? 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: props.align === 'right' ? 'flex-end' : props.align === 'center' ? 'center' : 'flex-start',
        overflow: 'hidden',
        wordBreak: 'break-word',
      }}
    >
      {props.text}
    </div>
  )
}

function SubheadlineElement({ style, props }: { style: React.CSSProperties; props: ElementProps['subheadline'] }) {
  return (
    <div
      style={{
        ...style,
        color: props.color,
        fontSize: props.fontSize,
        fontWeight: props.fontWeight,
        fontFamily: props.fontFamily,
        textAlign: props.align,
        display: 'flex',
        alignItems: 'center',
        justifyContent: props.align === 'right' ? 'flex-end' : props.align === 'center' ? 'center' : 'flex-start',
        overflow: 'hidden',
        wordBreak: 'break-word',
      }}
    >
      {props.text}
    </div>
  )
}

function ImageElement({ style, props }: { style: React.CSSProperties; props: ElementProps['image'] }) {
  return (
    <img
      src={props.src}
      alt={props.alt || ''}
      style={{
        ...style,
        objectFit: props.objectFit,
        borderRadius: props.borderRadius ?? 0,
        opacity: props.opacity ?? 1,
      }}
    />
  )
}

function ButtonElement({
  style,
  props,
  onClick,
}: {
  style: React.CSSProperties
  props: ElementProps['button']
  onClick: ((action: { type: string; url?: string }) => void) | undefined
}) {
  const handleClick = () => {
    onClick?.(props.action)
  }

  return (
    <button
      onClick={handleClick}
      style={{
        ...style,
        backgroundColor: props.backgroundColor,
        color: props.color,
        borderRadius: props.borderRadius ?? 8,
        fontSize: props.fontSize ?? 16,
        fontWeight: props.fontWeight ?? '600',
        border: 'none',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      {props.label}
    </button>
  )
}

function GameSlotElement({ style }: { style: React.CSSProperties }) {
  return (
    <div
      style={{
        ...style,
        backgroundColor: '#1a1a2e',
        border: '2px dashed #4a4a6a',
        borderRadius: 8,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#6a6a8a',
        fontSize: 12,
      }}
    >
      Game
    </div>
  )
}

function FormFieldElement({ style, props }: { style: React.CSSProperties; props: ElementProps['form-field'] }) {
  return (
    <div style={{ ...style, display: 'flex', flexDirection: 'column', gap: 4 }}>
      <label style={{ color: '#fff', fontSize: 12 }}>{props.label}</label>
      <input
        type={props.fieldType === 'phone' ? 'tel' : props.fieldType}
        placeholder={props.placeholder}
        required={props.required}
        data-field-key={props.fieldKey}
        style={{
          padding: '8px 12px',
          backgroundColor: '#2a2a3e',
          border: '1px solid #3a3a5e',
          borderRadius: 6,
          color: '#fff',
          fontSize: 14,
        }}
      />
    </div>
  )
}

function SpacerElement({ style, props }: { style: React.CSSProperties; props: ElementProps['spacer'] }) {
  return <div style={{ ...style, backgroundColor: props.color || 'transparent' }} />
}
