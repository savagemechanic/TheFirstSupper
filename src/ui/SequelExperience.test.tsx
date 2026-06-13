import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SequelExperience } from './SequelExperience'

vi.mock('../world/sequel/SequelWorld', () => ({
  SequelWorld: ({
    activeEpisodeId,
    activeBeatId,
  }: {
    activeEpisodeId: string
    activeBeatId: string
  }) => (
    <div
      data-testid="mock-sequel-world"
      data-episode-id={activeEpisodeId}
      data-beat-id={activeBeatId}
    />
  ),
}))

describe('SequelExperience', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders nothing until it is active', () => {
    render(<SequelExperience active={false} onReset={vi.fn()} />)

    expect(screen.queryByText('After The Light')).not.toBeInTheDocument()
  })

  it('starts in the serviced apartment confusion episode', () => {
    render(<SequelExperience active onReset={vi.fn()} />)

    expect(screen.getByTestId('mock-sequel-world')).toHaveAttribute('data-episode-id', 'episode-one')
    expect(screen.getByTestId('mock-sequel-world')).toHaveAttribute('data-beat-id', 'bed')
    expect(screen.getByText('Episode One')).toBeInTheDocument()
    expect(screen.getByText('The Serviced Apartment')).toBeInTheDocument()
    expect(screen.getByText(/Sleep leaves first/i)).toBeInTheDocument()
    expect(screen.queryByText(/The phone goes silent/i)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /actual bed/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /tv/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /work desk/i })).not.toBeInTheDocument()
  })

  it('loops episode one beats automatically without artifact clicks', () => {
    vi.useFakeTimers()
    render(<SequelExperience active onReset={vi.fn()} />)

    expect(screen.getByTestId('mock-sequel-world')).toHaveAttribute('data-beat-id', 'bed')

    act(() => {
      vi.advanceTimersByTime(4200)
    })

    expect(screen.getByTestId('mock-sequel-world')).toHaveAttribute('data-beat-id', 'plate')
  })

  it('advances through episode two, the missing episode, and episode four', async () => {
    const user = userEvent.setup()
    render(<SequelExperience active onReset={vi.fn()} />)

    await user.click(screen.getByRole('button', { name: /next episode/i }))
    expect(screen.getByText('Episode Two')).toBeInTheDocument()
    expect(screen.getByText('The Savior Script')).toBeInTheDocument()
    expect(screen.getByText(/Do you get déjà vu/i)).toBeInTheDocument()
    expect(screen.queryByText(/The savior script remains visible/i)).not.toBeInTheDocument()
    expect(screen.getByText('Boss')).toBeInTheDocument()
    expect(screen.getByText('Stay with it. What repeated?')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /phone to boss/i })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /next episode/i }))
    expect(screen.getByText('The Missing Episode')).toBeInTheDocument()
    expect(screen.getByText(/not every break belongs/i)).toBeInTheDocument()
    expect(screen.queryByText(/This door is not a revelation/i)).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /next episode/i }))
    expect(screen.getByText('Episode Four')).toBeInTheDocument()
    expect(screen.getByText('The House She Bought')).toBeInTheDocument()
    expect(screen.getByText(/For six months/i)).toBeInTheDocument()
    expect(screen.queryByText(/She survived it on ground she owned/i)).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /gym shoes/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /meditation mat/i })).toBeInTheDocument()
  })
})
