
import { useEffect, useState } from 'react'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import Dashboard from './components/Dashboard'
import FeaturedMaterials from './components/FeaturedMaterials'
import Discover from './pages/Discover'
import MaterialDNA from './pages/MaterialDNA'
import Compare from './pages/Compare'
import Dataset from './pages/Dataset'
import FailureAnalysis from './pages/FailureAnalysis'
import Materials from './pages/Materials'

function App() {
  const [page, setPage] = useState('Overview')
  const [selectedMaterialId, setSelectedMaterialId] = useState<string | null>(null)
  const [materialReturnPage, setMaterialReturnPage] = useState('Discover')
  useEffect(() => {
    const workspace = document.querySelector('.main-workspace')

    if (workspace) {
      workspace.scrollTo({
        top: 0,
        behavior: 'instant',
      })
    }
  }, [page, selectedMaterialId])
  const openMaterial = (materialId: string, sourcePage: string) => {
    setMaterialReturnPage(sourcePage)
    setSelectedMaterialId(materialId)
  }

  const closeMaterial = () => {
    setSelectedMaterialId(null)
  }

  const navigateTo = (nextPage: string) => {
    setSelectedMaterialId(null)
    setPage(nextPage)
  }

  const [globalSearch, setGlobalSearch] = useState('')

  return (
    <div className="app-layout">
      <Sidebar activePage={page} onNavigate={navigateTo} />

      <main className="main-workspace">
        <Topbar
          activePage={page}
          onSearch={(query) => {
            setGlobalSearch(query)
            setSelectedMaterialId(null)
            setPage('Materials')
          }}
        />
        {page === 'Overview' && !selectedMaterialId && (
          <>
            <Dashboard onStartDiscovery={() => navigateTo('Discover')} />
            <FeaturedMaterials />
          </>
        )}
        {page === 'Discover' && (
          <div style={{ display: selectedMaterialId ? 'none' : 'block' }}>
            <Discover
              onSelectMaterial={(id) => openMaterial(id, 'Discover')}
            />
          </div>
        )}

        {page === 'Materials' && !selectedMaterialId && (
        <Materials
          onSelectMaterial={(id) => openMaterial(id, 'Materials')}
          initialSearch={globalSearch}
        />
        )}

        {selectedMaterialId && (
          <MaterialDNA
            materialId={selectedMaterialId}
            onBack={closeMaterial}
            backLabel={`Back to ${materialReturnPage}`}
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
          page !== 'Materials' &&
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
