import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { exchange } from './data/exchange'

vi.mock('./world/FirstSupperScene', () => ({
  FirstSupperScene: ({
    onShotSettled,
  }: {
    onShotSettled: (phase: string) => void
  }) => (
    <div data-testid="mock-first-supper-scene">
      <button type="button" onClick={() => onShotSettled('recognition-settled')}>
        settle recognition
      </button>
    </div>
  ),
}))

vi.mock('./world/sequel/SequelWorld', () => ({
  SequelWorld: ({ activeEpisodeId }: { activeEpisodeId: string }) => (
    <div data-testid="mock-sequel-world" data-episode-id={activeEpisodeId} />
  ),
}))

describe('App idle guidance', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('shows the specific Atmosphere Lounge Lagos location', () => {
    render(<App />)

    expect(screen.getByText('Atmosphere Lounge, Lagos')).toBeInTheDocument()
    expect(screen.queryByText('Rooftop restaurant, Lagos')).not.toBeInTheDocument()
  })

  it('shows exploration instructions before the question starts and hides them during the story', async () => {
    render(<App />)

    expect(screen.getByText(/move around the characters/i)).toBeInTheDocument()
    expect(screen.getByText(/drag to rotate the camera/i)).toBeInTheDocument()
    expect(screen.getByText(/click the questioner to ask the question/i)).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /click the questioner/i }))

    expect(screen.queryByText(/move around the characters/i)).not.toBeInTheDocument()
  })

  it('does not get stuck waiting for the camera callback before showing the question', () => {
    vi.useFakeTimers()
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: /click the questioner/i }))
    act(() => {
      vi.advanceTimersByTime(1900)
    })

    expect(screen.getByTestId('diegetic-line')).toHaveTextContent(exchange.question)
  })

  it('offers the sequel only after recognition has settled', async () => {
    const user = userEvent.setup()
    render(<App />)

    expect(screen.queryByRole('button', { name: /enter after the light/i })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /settle recognition/i }))
    expect(screen.getByRole('button', { name: /enter after the light/i })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /enter after the light/i }))
    expect(screen.getByText('The Serviced Apartment')).toBeInTheDocument()
  })
})
