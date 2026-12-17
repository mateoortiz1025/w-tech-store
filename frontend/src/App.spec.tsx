import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import App from './App';
import { store } from './store/store';

describe('App', () => {
  it('renders store header and catalog title', () => {
    render(
      <Provider store={store}>
        <App />
      </Provider>,
    );

    expect(screen.getByText('W Tech Store')).toBeInTheDocument();
    expect(screen.getByText('Catálogo de Tecnología')).toBeInTheDocument();
  });
});
