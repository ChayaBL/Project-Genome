
import { useState } from 'react'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import Dashboard from './components/Dashboard'
import FeaturedMaterials from './components/FeaturedMaterials'
import Discover from './pages/Discover'
import MaterialDNA from './pages/MaterialDNA'
import Compare from './pages/Compare'
import Dataset from './pages/Dataset'
import FailureAnalysis from './pages/FailureAnalysis'

function App() {
  const [page, setPage] = useState('Overview')
  const [selectedMaterialId, setSelectedMaterialId] = useState<string | null>(null)

  const openMaterial = (materialId: string) => {
    setSelectedMaterialId(materialId)
  }

  const closeMaterial = () => {
    setSelectedMaterialId(null)
  }

  const navigateTo = (nextPage: string) => {
    setSelectedMaterialId(null)
    setPage(nextPage)
  }

  return (
    <div className="app-layout">
      <Sidebar activePage={page} onNavigate={navigateTo} />

      <main className="main-workspace">
        <Topbar />

        {page === 'Overview' && !selectedMaterialId && (
          <>
            <Dashboard />
            <FeaturedMaterials />
          </>
        )}

        {page === 'Discover' && (
          <div style={{ display: selectedMaterialId ? 'none' : 'block' }}>
            <Discover onSelectMaterial={openMaterial} />
          </div>
        )}

        {selectedMaterialId && (
          <MaterialDNA
            materialId={selectedMaterialId}
            onBack={closeMaterial}
          />
        )}

        {page === 'Compare' && !selectedMaterialId && <Compare />}

        {page === 'Dataset' && !selectedMaterialId && <Dataset />}

        {/* NEW RISK ANALYSIS PAGE */}
        {page === 'Risk Analysis' && !selectedMaterialId && (
          <FailureAnalysis />
        )}

        {/* FALLBACK */}
        {page !== 'Overview' &&
          page !== 'Discover' &&
          page !== 'Compare' &&
          page !== 'Dataset' &&
          page !== 'Risk Analysis' &&
          !selectedMaterialId && (
            <div className="page-intro">
              <h1>{page}</h1>
              <p>This workspace is coming soon.</p>
            </div>
          )}
      </main>
    </div>
  )
}

export default App
