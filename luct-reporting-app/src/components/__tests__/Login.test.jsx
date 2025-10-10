import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Login from '../Login';
import { authAPI } from '../services/api';

// Mock the API
vi.mock('../services/api', () => ({
    authAPI: {
        fetchEmails: vi.fn(),
        login: vi.fn()
    }
}));

describe('Login Component', () => {
    const mockOnLogin = vi.fn();
    const mockEmails = [
        { email: 'lecturer@luct.com', user_type: 'lecturer' },
        { email: 'student@luct.com', user_type: 'student' }
    ];

    beforeEach(() => {
        vi.clearAllMocks();
        authAPI.fetchEmails.mockResolvedValue(mockEmails);
    });

    it('renders login form correctly', async () => {
        await act(async () => {
            render(<Login onLogin={mockOnLogin} />);
        });

        expect(screen.getByText('LUCT Faculty Reporting System')).toBeInTheDocument();
        expect(screen.getByLabelText('User Type:')).toBeInTheDocument();
        expect(screen.getByLabelText('Email:')).toBeInTheDocument();
        expect(screen.getByLabelText('Password:')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Login' })).toBeInTheDocument();

        // Wait for emails to load
        await waitFor(() => {
            expect(screen.getByText('lecturer@luct.com (lecturer)')).toBeInTheDocument();
        });
    });

    it('loads emails on component mount', async () => {
        render(<Login onLogin={mockOnLogin} />);

        await waitFor(() => {
            expect(authAPI.fetchEmails).toHaveBeenCalledTimes(1);
        });

        expect(screen.getByText('lecturer@luct.com (lecturer)')).toBeInTheDocument();
        expect(screen.getByText('student@luct.com (student)')).toBeInTheDocument();
    });

    it('shows loading state while fetching emails', () => {
        // Mock fetchEmails to never resolve for this test
        authAPI.fetchEmails.mockImplementation(() => new Promise(() => { }));

        render(<Login onLogin={mockOnLogin} />);

        expect(screen.getByText('Loading emails...')).toBeInTheDocument();
    });

    it('handles successful login', async () => {
        const mockUser = { id: 1, name: 'Test User', email: 'lecturer@luct.com', type: 'lecturer' };
        const mockResponse = { token: 'fake-token', user: mockUser };

        authAPI.login.mockResolvedValue(mockResponse);

        render(<Login onLogin={mockOnLogin} />);

        // Wait for emails to load
        await waitFor(() => {
            expect(screen.getByText('lecturer@luct.com (lecturer)')).toBeInTheDocument();
        });

        // Fill form
        const userTypeSelect = screen.getByLabelText('User Type:');
        const emailSelect = screen.getByLabelText('Email:');
        const passwordInput = screen.getByLabelText('Password:');

        await act(async () => {
            await userEvent.selectOptions(userTypeSelect, 'lecturer');
            await userEvent.selectOptions(emailSelect, 'lecturer@luct.com');
            await userEvent.type(passwordInput, 'Lecturer123');
        });

        // Submit form
        const submitButton = screen.getByRole('button', { name: 'Login' });
        await act(async () => {
            await userEvent.click(submitButton);
        });

        await waitFor(() => {
            expect(authAPI.login).toHaveBeenCalledWith('lecturer@luct.com', 'Lecturer123', 'lecturer');
            expect(localStorage.setItem).toHaveBeenCalledWith('token', 'fake-token');
            expect(localStorage.setItem).toHaveBeenCalledWith('user', JSON.stringify(mockUser));
            expect(mockOnLogin).toHaveBeenCalledWith(mockUser);
        });
    });

    it('handles login failure', async () => {
        const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => { });
        const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => { });

        authAPI.login.mockRejectedValue(new Error('Invalid credentials'));

        render(<Login onLogin={mockOnLogin} />);

        // Wait for emails to load
        await waitFor(() => {
            expect(screen.getByText('lecturer@luct.com (lecturer)')).toBeInTheDocument();
        });

        // Fill form
        const emailSelect = screen.getByLabelText('Email:');
        const passwordInput = screen.getByLabelText('Password:');

        await act(async () => {
            await userEvent.selectOptions(emailSelect, 'lecturer@luct.com');
            await userEvent.type(passwordInput, 'wrongpassword');
        });

        // Submit form
        const submitButton = screen.getByRole('button', { name: 'Login' });
        await act(async () => {
            await userEvent.click(submitButton);
        });

        await waitFor(() => {
            expect(authAPI.login).toHaveBeenCalled();
            expect(consoleSpy).toHaveBeenCalledWith('Login failed:', expect.any(Error));
            expect(alertSpy).toHaveBeenCalledWith('Login failed. Please check your credentials and try again.');
        });

        consoleSpy.mockRestore();
        alertSpy.mockRestore();
    });

    it('updates form data when inputs change', async () => {
        render(<Login onLogin={mockOnLogin} />);

        // Wait for emails to load
        await waitFor(() => {
            expect(screen.getByText('lecturer@luct.com (lecturer)')).toBeInTheDocument();
        });

        const userTypeSelect = screen.getByLabelText('User Type:');
        const emailSelect = screen.getByLabelText('Email:');
        const passwordInput = screen.getByLabelText('Password:');

        await act(async () => {
            await userEvent.selectOptions(userTypeSelect, 'lecturer');
            await userEvent.selectOptions(emailSelect, 'lecturer@luct.com');
            await userEvent.type(passwordInput, 'testpassword');
        });

        expect(userTypeSelect.value).toBe('lecturer');
        expect(emailSelect.value).toBe('lecturer@luct.com');
        expect(passwordInput.value).toBe('testpassword');
    });
});
