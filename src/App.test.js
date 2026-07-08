import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

beforeEach(() => {
  localStorage.clear();
});

test('allows adding a routine with a priority and editing it later', async () => {
  render(<App />);

  await userEvent.type(screen.getByPlaceholderText(/add new routine/i), 'Read 20 mins');
  await userEvent.selectOptions(screen.getByLabelText(/priority/i), 'high');
  await userEvent.click(screen.getByRole('button', { name: /add routine/i }));

  expect(screen.getByText('Read 20 mins')).toBeInTheDocument();
  expect(screen.getAllByText('HIGH').length).toBeGreaterThan(0);

  await userEvent.click(screen.getByRole('button', { name: /edit routine read 20 mins/i }));
  const editInput = screen.getByDisplayValue('Read 20 mins');
  await userEvent.clear(editInput);
  await userEvent.type(editInput, 'Read 40 mins');
  await userEvent.selectOptions(screen.getByLabelText(/edit priority/i), 'medium');
  await userEvent.click(screen.getByRole('button', { name: /save/i }));

  expect(screen.getByText('Read 40 mins')).toBeInTheDocument();
  expect(screen.getAllByText('MEDIUM').length).toBeGreaterThan(0);
});
