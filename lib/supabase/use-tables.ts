'use client'

import { useEffect, useState } from 'react'
import { getTables, TABLES } from './tables'

/**
 * Hook to get dynamic table names based on current tenant
 * Falls back to default DK Barbers tables if tenant context is not available
 */
export function useTables() {
  const [tables, setTables] = useState(TABLES)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function loadTables() {
      try {
        // Fetch current tenant context from API
        const response = await fetch('/api/current-tenant')
        if (response.ok) {
          const data = await response.json()
          if (data.tenant?.database_schema) {
            const dynamicTables = getTables(data.tenant.database_schema)
            console.log('[v0] useTables: Using dynamic tables for schema:', data.tenant.database_schema)
            setTables(dynamicTables)
          } else {
            console.log('[v0] useTables: No schema found, using default TABLES')
          }
        }
      } catch (error) {
        console.error('[v0] useTables: Error loading tables:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadTables()
  }, [])

  return { tables, isLoading }
}
