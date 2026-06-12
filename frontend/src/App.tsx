import ArtCanvas from './components/ArtCanvas'
import Sidebar from './components/Sidebar'
import ComparisonView from './components/ComparisonView'
import { useDesignStore } from './store/design'

export default function App() {
  const comparisonMode = useDesignStore(s => s.comparisonMode)

  return (
    <div className="flex w-full h-full">
      <div className="flex-1 flex items-center justify-center bg-gray-950 overflow-auto">
        {comparisonMode ? (
          <ComparisonView />
        ) : (
          <div className="p-6">
            <ArtCanvas />
          </div>
        )}
      </div>
      <Sidebar />
    </div>
  )
}
