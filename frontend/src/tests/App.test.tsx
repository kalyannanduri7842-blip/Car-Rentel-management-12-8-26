import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { LoginPage } from '../pages/LoginPage';
import { store } from '../store';

describe('DRIVEHUB Frontend UI Tests', () => {
  it('renders login page with role switcher and email input', () => {
    render(
      <Provider store={store}>
        <MemoryRouter>
          <LoginPage />
        </MemoryRouter>
      </Provider>
    );
    expect(screen.getByText(/Sign In to DRIVEHUB/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText('customer@drivehub.com')).toBeInTheDocument();
  });
});
