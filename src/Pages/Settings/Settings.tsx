import useBounds, { IBounds } from "@/Hooks/useBounds"
import useMapCenter from "@/Hooks/useMapCenter"
import { useState, useEffect } from 'react'

const Settings = () => {
  const [bounds, setBounds] = useBounds()
  const center = useMapCenter()

  // Local state for form inputs. Initialize from bounds context.
  const [minLatitude, setMinLatitude] = useState(String(bounds.minLatitude))
  const [maxLatitude, setMaxLatitude] = useState(String(bounds.maxLatitude))
  const [minLongitude, setMinLongitude] = useState(String(bounds.minLongitude))
  const [maxLongitude, setMaxLongitude] = useState(String(bounds.maxLongitude))

  // Sync local state if bounds from context change (e.g., URL params updated elsewhere)
  useEffect(() => {
    setMinLatitude(String(bounds.minLatitude))
    setMaxLatitude(String(bounds.maxLatitude))
    setMinLongitude(String(bounds.minLongitude))
    setMaxLongitude(String(bounds.maxLongitude))
  }, [bounds])

  const onSave = () => {
    const newBounds: IBounds = {
      minLatitude: Number(minLatitude),
      maxLatitude: Number(maxLatitude),
      minLongitude: Number(minLongitude),
      maxLongitude: Number(maxLongitude),
    }
    setBounds(newBounds)
    // In a real app, you might show a success toast message here.
  }

  // A reusable input component for this form
  const FormInput = ({
    id,
    label,
    value,
    onChange,
  }: {
    id: string
    label: string
    value: string
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  }) => (
    <div>
      <label htmlFor={id} className='block text-sm font-medium text-slate-700'>
        {label}
      </label>
      <div className='mt-1'>
        <input
          type='number'
          name={id}
          id={id}
          value={value}
          onChange={onChange}
          className='block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2 border'
          step='0.1'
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
              Define the default geographic area for searching and viewing
              stations on the map.
            </p>
            <div className='mt-4 grid grid-cols-1 gap-y-6 sm:grid-cols-2 sm:gap-x-4'>
              <FormInput
                id='minLatitude'
                label='Min Latitude'
                value={minLatitude}
                onChange={(e) => setMinLatitude(e.target.value)}
              />
              <FormInput
                id='maxLatitude'
                label='Max Latitude'
                value={maxLatitude}
                onChange={(e) => setMaxLatitude(e.target.value)}
              />
              <FormInput
                id='minLongitude'
                label='Min Longitude'
                value={minLongitude}
                onChange={(e) => setMinLongitude(e.target.value)}
              />
              <FormInput
                id='maxLongitude'
                label='Max Longitude'
                value={maxLongitude}
                onChange={(e) => setMaxLongitude(e.target.value)}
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
