export {}

declare global {
  interface Window {
    electronAPI: {
      expandWidget: () => void
      collapseWidget: () => void
      moveWindow: (x: number, y: number) => void
      getBounds: () => Promise<{ x: number; y: number; width: number; height: number }>
    }
  }
}
