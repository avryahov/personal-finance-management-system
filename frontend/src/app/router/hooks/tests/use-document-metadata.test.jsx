import { act, render, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';

import { changeAppLanguage } from '../../../../shared/i18n/index.js';
import { useDocumentMetadata } from '../use-document-metadata.js';

function MetadataProbe() {
  useDocumentMetadata();
  return null;
}

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <MetadataProbe />
    </MemoryRouter>,
  );
}

describe('useDocumentMetadata', () => {
  beforeEach(async () => {
    await changeAppLanguage('ru');
    document.title = '';
    document.documentElement.lang = '';
  });

  afterEach(async () => {
    await changeAppLanguage('ru');
  });

  it('sets the Russian registration page title and document language', async () => {
    renderAt('/registration');

    await waitFor(() => {
      expect(document.title).toBe('Регистрация — Личный финансовый учёт');
      expect(document.documentElement.lang).toBe('ru');
    });
  });

  it('sets the login page title', async () => {
    renderAt('/login');

    await waitFor(() => {
      expect(document.title).toBe('Вход — Личный финансовый учёт');
    });
  });

  it('uses the application name for an unmapped route', async () => {
    renderAt('/unmapped');

    await waitFor(() => {
      expect(document.title).toBe('Личный финансовый учёт');
    });
  });

  it('updates the title and document language after changing the application language', async () => {
    renderAt('/registration');

    await waitFor(() => {
      expect(document.title).toBe('Регистрация — Личный финансовый учёт');
    });

    await act(async () => {
      await changeAppLanguage('en');
    });

    await waitFor(() => {
      expect(document.title).toBe('Registration — Personal Finance Management');
      expect(document.documentElement.lang).toBe('en');
    });
  });
});
