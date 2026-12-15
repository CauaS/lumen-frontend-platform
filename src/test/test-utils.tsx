
import type { ReactElement } from 'react'
import { render } from '@testing-library/react'
import { Provider } from 'react-redux'

import { store } from '../store'

type RenderOptions = {
  withProviders?: boolean
}

export function renderWithProviders(
  ui: ReactElement,
  options: RenderOptions = {},
) {
  const { withProviders = true } = options

  if (!withProviders) {
    return render(ui)
  }

  return render(
    <Provider store={store}>
      {ui}
    </Provider>,
  )
}

export * from '@testing-library/react'
