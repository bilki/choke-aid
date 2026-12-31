import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { StoreProvider } from '../../storage/store';
import GuideView from './GuideView';

vi.mock('./guideData', () => ({ deriveGuide: () => null }));

afterEach(cleanup);

describe('GuideView without content', () => {
  it('says so and keeps the call and the Protocol links', () => {
    render(
      <StoreProvider>
        <MemoryRouter initialEntries={['/guide']}>
          <GuideView country="US" />
        </MemoryRouter>
      </StoreProvider>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent(/not available/);
    expect(
      screen.getByRole('link', { name: 'Start step by step help' }),
    ).toHaveAttribute('href', '/protocol');
    expect(
      screen.getAllByRole('link', { name: 'Call 911' })[0],
    ).toHaveAttribute('href', 'tel:911');
    expect(screen.queryByRole('heading', { name: 'What to do' })).toBeNull();
  });
});
