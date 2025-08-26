import useBounds, { IBounds } from "@/Hooks/useBounds"
import useMapCenter from "@/Hooks/useMapCenter"
import { useState, useEffect, useRef } from 'react'
import L from 'leaflet'
import icon from 'leaflet/dist/images/marker-icon.png'
import icon2x from 'leaflet/dist/images/marker-icon-2x.png'
import iconShadow from 'leaflet/dist/images/marker-shadow.png'

// Fix for Leaflet's default icon path issue with webpack.
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: icon2x,
  iconUrl: icon,
  shadowUrl: iconShadow,
})

const Settings = () => {
  const [bounds, setBounds] = useBounds()
  const center = useMapCenter()

  // Local state for displaying bounds, which will be controlled by the map.
  const [displayBounds, setDisplayBounds] = useState<IBounds>(bounds)
  const [mapInstance, setMapInstance] = useState<L.Map | null>(null)
  const [marker, setMarker] = useState<L.Marker | null>(null)
  const mapContainerRef = useRef<HTMLDivElement>(null)

  // Initialize map once on component mount.
  useEffect(() => {
    if (mapContainerRef.current && !mapInstance) {
      const map = L.map(mapContainerRef.current, {
        center: [center.centerLatitude, center.centerLongitude],
        zoom: 4,
      })

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map)

      setMapInstance(map)

      // Cleanup function to remove the map on component unmount.
      return () => {
        map.remove()
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Empty dependency array ensures this runs only once.

  // When the master `bounds` from context/URL change, update our display state and fit the map to the new bounds.
  useEffect(() => {
    setDisplayBounds(bounds)
    if (mapInstance) {
      mapInstance.fitBounds([
        [bounds.minLatitude, bounds.minLongitude],
        [bounds.maxLatitude, bounds.maxLongitude],
      ])
    }
  }, [bounds, mapInstance])

  // Setup map event listeners once when the map instance is ready.
  useEffect(() => {
    if (!mapInstance) return

    const handleClick = (e: L.LeafletMouseEvent) => {
      const { lat, lng } = e.latlng
      if (!marker) {
        // Create marker if it doesn't exist
        const newMarker = L.marker([lat, lng]).addTo(mapInstance)
        setMarker(newMarker)
      } else {
        // Otherwise, just move the existing marker
        marker.setLatLng([lat, lng])
      }
      
      // Pan the map to the clicked location. After panning, update the bounds display.
      mapInstance.panTo(e.latlng)
      mapInstance.once('moveend', () => {
        const mapBounds = mapInstance.getBounds()
        setDisplayBounds({
          minLatitude: mapBounds.getSouth(),
          maxLatitude: mapBounds.getNorth(),
          minLongitude: mapBounds.getWest(),
          maxLongitude: mapBounds.getEast(),
        })
      })
    }

    mapInstance.on('click', handleClick)

    // Cleanup on component unmount
    return () => {
      mapInstance.off('click', handleClick)
    }
  }, [mapInstance, marker])

  const onSave = () => {
    // Save the bounds currently displayed, which came from the map's viewport.
    setBounds(displayBounds)
  }

  // A reusable component to display read-only coordinate values.
  const FormDisplay = ({ label, value }: { label: string; value: number }) => (
    <div>
      <label className='block text-sm font-medium text-slate-700'>
        {label}
      </label>
      <div className='mt-1'>
        <input
          type='text'
          value={value.toFixed(4)}
          readOnly
          className='block w-full rounded-md border-slate-300 shadow-sm sm:text-sm p-2 border bg-slate-100 text-slate-600 focus:ring-0 focus:outline-none'
          aria-label={`${label} value`}
        />
      </div>
    </div>
  )

  return (
    <div className='flex flex-col h-full max-h-full overflow-y-auto p-4 sm:p-6 bg-slate-50'>
      <div className='max-w-xl mx-auto w-full'>
        <h1 className='text-2xl font-bold text-slate-900 mb-6'>Settings</h1>

        <div className='space-y-8'>
          <section>
            <h2 className='text-lg font-semibold text-slate-800'>
              Map Boundaries
            </h2>
            <p className='mt-1 text-sm text-slate-500'>
              Tap the map to select a location. The coordinates below will update. Panning and zooming are for navigation only.
            </p>

            <div
              ref={mapContainerRef}
              className='mt-4 rounded-md overflow-hidden shadow-sm h-64 w-full border border-slate-200 cursor-pointer'
              style={{ zIndex: 0 }} /* Ensures map controls are visible */
            >
              {/* Leaflet map is initialized here */}
            </div>

            <div className='mt-4 grid grid-cols-1 gap-y-6 sm:grid-cols-2 sm:gap-x-4'>
              <FormDisplay
                label='Min Latitude'
                value={displayBounds.minLatitude}
              />
              <FormDisplay
                label='Max Latitude'
                value={displayBounds.maxLatitude}
              />
              <FormDisplay
                label='Min Longitude'
                value={displayBounds.minLongitude}
              />
              <FormDisplay
                label='Max Longitude'
                value={displayBounds.maxLongitude}
              />
            </div>
            <div className='mt-6'>
              <button
                type='button'
                onClick={onSave}
                className='w-full sm:w-auto inline-flex justify-center rounded-md border border-transparent bg-blue-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2'
              >
                Save Settings
              </button>
            </div>
          </section>

          <hr className='border-slate-200' />

          <section>
            <h2 className='text-lg font-semibold text-slate-800'>Debug Info</h2>
            <dl className='mt-2 space-y-2 text-sm text-slate-600'>
              <div className='flex justify-between sm:justify-start sm:gap-4'>
                <dt className='w-40 sm:w-auto font-medium text-slate-500'>
                  Map Center Latitude:
                </dt>
                <dd className='font-mono'>
                  {center.centerLatitude.toFixed(4)}
                </dd>
              </div>
              <div className='flex justify-between sm:justify-start sm:gap-4'>
                <dt className='w-40 sm:w-auto font-medium text-slate-500'>
                  Map Center Longitude:
                </dt>
                <dd className='font-mono'>
                  {center.centerLongitude.toFixed(4)}
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </div>
  )
}

export default Settings
