import { Component } from 'react';

/**
 * Граница ошибок рендеринга.
 *
 * При сбое рендеринга показывает запасной интерфейс и позволяет
 * повторить попытку без перезагрузки страницы.
 */
export class ErrorBoundary extends Component {
  /**
   * Состояние границы ошибок.
   *
   * @type {{ hasError: boolean }}
   */
  state = {
    hasError: false,
  };

  /**
   * Переводит границу ошибок в состояние ошибки при сбое рендеринга.
   *
   * @returns {{ hasError: boolean }} Обновлённое состояние.
   */
  static getDerivedStateFromError() {
    return {
      hasError: true,
    };
  }

  /**
   * Записывает сведения об ошибке рендеринга в консоль.
   *
   * @param {Error} error - Перехваченная ошибка.
   * @param {React.ErrorInfo} errorInfo - Информация о стеке компонентов.
   */
  componentDidCatch(error, errorInfo) {
    console.error('Application rendering error:', error, errorInfo);
  }

  /**
   * Сбрасывает состояние ошибки и повторяет рендеринг дочерних элементов.
   */
  handleReset = () => {
    this.setState({
      hasError: false,
    });
  };

  /**
   * Отрисовывает запасной интерфейс при ошибке или дочерние элементы.
   *
   * @returns {ReactNode} Разметка запасного интерфейса или дочерние элементы.
   */
  render() {
    if (this.state.hasError) {
      return (
        <main role="alert">
          <h1>Something went wrong</h1>
          <p>An unexpected application error occurred.</p>
          <button type="button" onClick={this.handleReset}>
            Try again
          </button>
        </main>
      );
    }

    return this.props.children;
  }
}
