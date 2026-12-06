import { Show } from '@clerk/nextjs'
import LandingPage from './component/landing-page'
import Workspace from './component/workspace'

export default function Home() {
  return (
    <>
      <Show when="signed-in">
        <Workspace />
      </Show>
      <Show when="signed-out">
        <LandingPage />
      </Show>
    </>
  )
}
