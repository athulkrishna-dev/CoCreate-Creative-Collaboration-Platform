import React from 'react'
import HeroWelcome from './components/HeroWelcome/HeroWelcome'
import StatsStrip from './components/StatsStrip/StatsStrip'
import ActiveGallery from './components/ActiveGallery/ActiveGallery'
import InvitesPanel from './components/InvitesPanel/InvitesPanel'
import ExploreSection from './components/ExploreSection/ExploreSection'
import ActivityTimeline from './components/ActivityTimeline/ActivityTimeline'
import Footer from './components/Footer/Footer'
import styles from './App.module.css'
import CreatorCollaborations from './Components/CreatorCollaborations/CreatorCollaborations'
import Gallery from './Components/Gallery'
import CollaboratorHome from './Components/Collaborator/CollaboratorHome'
import CollaboratorSignup from './Components/Collaborator/CollaboratorSignup'
import CreatorHome from './assets/CreatorHome/CreatorHome'
import CollaboratorCollaborations from './Components/Collaborator/CollaboratorCollaborations'
import CreatorProfile from './assets/CreatorHome/Creatorprofile'
import ExhibitionGallery from './Exhibition/ExhibitionPage'
import ViewArtwork from './Exhibition/Viewartwork'
import CollabWorkshop from './Workshop/CollabWorkshop'
import CollabWorkshop_Collab from './Workshop/CollabWorkshop_Collab'

function App() {
  return (
    <div className={styles.app}>
      {/* <HeroWelcome /> */}
      {/* <StatsStrip /> */}
      {/* <ActiveGallery /> */}
      {/* <InvitesPanel /> */}
      {/* <ExploreSection /> */}
      {/* <ActivityTimeline /> */}
      {/* <Footer /> */}
      {/* <CreatorCollaborations/> */}
      {/* <Gallery/> */}
      {/* <CollaboratorHome/> */}
      {/* <Footer /> */}
      {/* <CreatorHome/> */}
      {/* <Footer /> */}
      {/* <CollaboratorCollaborations/> */}
      {/* <Footer /> */}
      {/* <CreatorProfile/> */}
      {/* <ViewArtwork/> */}
      {/* <CollabWorkshop/> */}
      {/* <CollabWorkshop_Collab/> */}
      <ExhibitionGallery/>
      <Footer />



      {/* <CollaboratorSignup/> */}
    </div>
  )
}

export default App