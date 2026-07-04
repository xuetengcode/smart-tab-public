import { vi } from 'vitest'
import '@testing-library/jest-dom/vitest'

const mockListener = () => ({ addListener: vi.fn(), removeListener: vi.fn() })

global.chrome = {
  storage: {
    session: {
      get: vi.fn().mockResolvedValue({}),
      set: vi.fn().mockResolvedValue(undefined),
      onChanged: mockListener(),
    },
    sync: {
      get: vi.fn().mockResolvedValue({}),
      set: vi.fn().mockResolvedValue(undefined),
      onChanged: mockListener(),
    },
    onChanged: mockListener(),
  },
  tabs: {
    query: vi.fn().mockResolvedValue([]),
    group: vi.fn().mockResolvedValue(1),
    onCreated: mockListener(),
    onRemoved: mockListener(),
    onUpdated: mockListener(),
    onActivated: mockListener(),
  },
  tabGroups: {
    query: vi.fn().mockResolvedValue([]),
    update: vi.fn().mockResolvedValue(undefined),
  },
  runtime: {
    onInstalled: mockListener(),
    onStartup: mockListener(),
  },
  action: { onClicked: mockListener() },
  commands: { onCommand: mockListener() },
  sidePanel: { open: vi.fn().mockResolvedValue(undefined) },
  windows: { getCurrent: vi.fn() },
} as unknown as typeof chrome
