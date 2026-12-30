import { render, screen } from '@testing-library/react';
import App from './App';

describe('App', () => {
  it('renders the title and placeholder notice', () => {
    render(<App />);
    expect(
      screen.getByRole('heading', { name: 'Choke Aid' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('note')).toHaveTextContent(/placeholder/i);
  });
});
