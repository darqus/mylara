import { useViewport } from '@grid-ui/vue'

export const useDevice = () => {
  const { isMobile } = useViewport()

  return { isMobile }
}
