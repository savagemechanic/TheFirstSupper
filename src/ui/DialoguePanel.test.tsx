import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { exchange } from '../data/exchange'
import { DialoguePanel } from './DialoguePanel'

describe('DialoguePanel', () => {
  it('types only the active spoken line without a dialogue card', () => {
    const onContinue = vi.fn()
    const { container } = render(
      <DialoguePanel
        phase="question"
        isTransitioning={false}
        exchange={exchange}
        onContinue={onContinue}
        typingIntervalMs={1}
      />,
    )

    expect(screen.queryByText(exchange.questioner.name)).not.toBeInTheDocument()
    expect(container.querySelector('.dialogue-panel')).not.toBeInTheDocument()
    expect(container.querySelector('.diegetic-line')).toBeInTheDocument()

    expect(screen.getByTestId('diegetic-line')).toHaveTextContent(exchange.question)

    fireEvent.click(screen.getByRole('button', { name: /continue/i }))
    expect(onContinue).toHaveBeenCalledTimes(1)
  })

  it('anchors the answer line to the girl without speaker labels', () => {
    render(
      <DialoguePanel
        phase="answer"
        isTransitioning={false}
        exchange={exchange}
        onContinue={vi.fn()}
        typingIntervalMs={1}
      />,
    )

    expect(screen.getByTestId('diegetic-line')).toHaveTextContent(exchange.answer)
    expect(screen.queryByText('The girl')).not.toBeInTheDocument()
    expect(screen.getByTestId('diegetic-line')).toHaveClass('diegetic-line--girl')
  })

  it('renders no explanatory captions during visual-only beats', () => {
    render(
      <DialoguePanel
        phase="shock"
        isTransitioning={false}
        exchange={exchange}
        onContinue={vi.fn()}
      />,
    )

    expect(screen.queryByText(/quiet beat/i)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /continue/i })).not.toBeInTheDocument()
  })

  it('renders nothing while the cinematic camera is moving', () => {
    render(
      <DialoguePanel
        phase={null}
        isTransitioning
        exchange={exchange}
        onContinue={vi.fn()}
      />,
    )

    expect(screen.queryByText('Camera moving')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /continue/i })).not.toBeInTheDocument()
  })
})
