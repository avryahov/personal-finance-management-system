import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => key,
  }),
}));

import { RecoveryPasswordForm } from '../ui/recovery-password-form';

describe('RecoveryPasswordForm', () => {
  it('requires the account password', async () => {
    const user = userEvent.setup();

    render(<RecoveryPasswordForm onBack={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: 'pinRecovery.continue' }));

    expect(screen.getByRole('alert')).toHaveTextContent('pinRecovery.validation.passwordRequired');
  });

  it('does not simulate successful password verification', async () => {
    const user = userEvent.setup();

    render(<RecoveryPasswordForm onBack={vi.fn()} />);

    await user.type(screen.getByLabelText('pinRecovery.passwordLabel'), 'secret123');

    await user.click(screen.getByRole('button', { name: 'pinRecovery.continue' }));

    expect(screen.getByRole('status')).toHaveTextContent('pinRecovery.apiUnavailable');
  });

  it('returns to the login screen when requested', async () => {
    const user = userEvent.setup();
    const onBack = vi.fn();

    render(<RecoveryPasswordForm onBack={onBack} />);

    await user.click(screen.getByRole('button', { name: 'pinRecovery.backToLogin' }));

    expect(onBack).toHaveBeenCalledOnce();
  });
});
