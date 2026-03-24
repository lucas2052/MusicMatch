import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Register from './Register';


global.fetch = jest.fn(() =>
  Promise.resolve({
    ok: true,
    json: () => Promise.resolve({ message: "Success" }),
  })
);


const renderComponent = () => render(
  <BrowserRouter>
    <Register />
  </BrowserRouter>
);

describe('Register general test', () => {
  
  test('input text，should ocuur fetch asking', async () => {
    renderComponent();

    const usernameInput = screen.getByPlaceholderText(/Enter your username/i);
    const passwordInput = screen.getByPlaceholderText('Create a password');
    const confirmInput = screen.getByPlaceholderText('Repeat your password');
    const submitButton = screen.getByRole('button', { name: /Sign Up/i });


    fireEvent.change(usernameInput, { target: { value: 'testuser' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });
    fireEvent.change(confirmInput, { target: { value: 'password123' } });


    fireEvent.click(submitButton);


    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });
    

    expect(global.fetch).toHaveBeenCalledWith(
      'http://localhost:3001/api/register',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ username: 'testuser', password: 'password123' })
      })
    );
  });
});