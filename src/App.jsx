import { useEffect, useState } from 'react'
import JsonModelGenerator from './JsonModelGenerator'

export default function App () {
  const [enterAction, setEnterAction] = useState({})
  const [route, setRoute] = useState('')

  useEffect(() => {
    window.utools.onPluginEnter((action) => {
      setRoute(action.code)
      setEnterAction(action)
    })
    window.utools.onPluginOut((isKill) => {
      setRoute('')
    })
  }, [])

  if (route === 'json-model-generator') {
    return <JsonModelGenerator enterAction={enterAction} />
  }

  // Default to JSON Model Generator if no specific route
  return <JsonModelGenerator enterAction={enterAction} />
}
