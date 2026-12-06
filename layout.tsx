import '@fontsource-variable/bricolage-grotesque/index.css'
import '@fontsource-variable/dm-sans/index.css'
import './style.css'
import './islands.css'
import './three-world.css'
import './portfolios.css'
import './explorer.css'
import './district.css'
import './waterfront.css'
import './arrival.css'
import './brand.css'
import './invitation.css'
import './map-phone.css'
import './passport.css'
import './neighbour-chat.css'
import './paraglider.css'
import './island-coin.css'
import './community.css'
export const metadata = {
  title: 'Vibe Tribe · Garden City',
  description:
    'Explore a living neighbourhood of makers, studios and small businesses.',
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
