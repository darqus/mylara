import { useTheme } from '@grid-ui/vue'

type ThemeController = ReturnType<typeof useTheme>

let controller: ThemeController | undefined

/**
 * Один контроллер темы на всё приложение.
 *
 * `auto` не пишет `data-theme`, и тогда `light-dark()` следует системной теме;
 * явный выбор сохраняется в localStorage и перекрывает системный.
 */
export function useAppTheme(): ThemeController {
  controller ??= useTheme({
    attribute: 'data-theme',
    storageKey: 'theme',
  })

  return controller
}
