// Copyright (c) 2026 JongSeoIm. All rights reserved.
'use client'

import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}

export default function useHydrated() {
  return useSyncExternalStore(subscribe, () => true, () => false)
}
