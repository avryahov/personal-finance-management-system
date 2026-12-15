import { Link } from 'react-router-dom';

import { ROUTE_PATHS } from '../../../app/router/config/route-paths';

import styles from './login-page.module.scss';

export function LoginPage() {
  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <h1>Вход</h1>
        <p>Страница входа пока не реализована.</p>
        <Link to={ROUTE_PATHS.REGISTRATION}>Перейти к регистрации</Link>
      </section>
    </main>
  );
}
