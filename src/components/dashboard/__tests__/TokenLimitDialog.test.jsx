import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import TokenLimitDialog from '../Chat/TokenLimitDialog';

const theme = createTheme();

const renderDialog = (props = {}) => render(
  <ThemeProvider theme={theme}>
    <TokenLimitDialog open onDismiss={vi.fn()} {...props} />
  </ThemeProvider>,
);

describe('TokenLimitDialog', () => {
  it('guides signed-in users to BYOK first', () => {
    const onSetupByok = vi.fn();
    renderDialog({ signedIn: true, byokEnabled: true, onSetupByok });

    expect(screen.getByText(/today's free Assistant tokens/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /set up your own model/i }));
    expect(onSetupByok).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Recommended')).toBeInTheDocument();
  });

  it('promotes upgrade when BYOK is unavailable', () => {
    const onUpgrade = vi.fn();
    renderDialog({ signedIn: true, byokEnabled: false, onUpgrade });

    expect(screen.queryByRole('button', { name: /set up your own model/i })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /upgrade plan/i }));
    expect(onUpgrade).toHaveBeenCalledTimes(1);
  });

  it('guides logged-out users to create an account or view plans', () => {
    const onCreateAccount = vi.fn();
    const onUpgrade = vi.fn();
    renderDialog({ signedIn: false, onCreateAccount, onUpgrade });

    expect(screen.getByRole('button', { name: /create a free account/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /view plans/i })).toBeInTheDocument();
    expect(screen.queryByText(/hugllm/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/testllm/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/demo/i)).not.toBeInTheDocument();
  });

  it('closes through Not now', () => {
    const onDismiss = vi.fn();
    renderDialog({ signedIn: true, onDismiss });

    fireEvent.click(screen.getByRole('button', { name: /not now/i }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
