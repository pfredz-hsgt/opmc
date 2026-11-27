import { useState, useEffect, useMemo } from 'react'
import { SearchBar, NavBar, Toast } from 'antd-mobile'
import { SetOutline, TruckOutline } from 'antd-mobile-icons'
import { supabase } from '../supabaseClient'
import QuickUpdateModal from '../components/QuickUpdateModal'
import './MainInventory.css'

const MainInventory = ({ onNavigateToSettings }) => {
    const [medicines, setMedicines] = useState([])
    const [searchText, setSearchText] = useState('')
    const [selectedMedicine, setSelectedMedicine] = useState(null)
    const [modalVisible, setModalVisible] = useState(false)
    const [loading, setLoading] = useState(true)

    // Fetch medicines from Supabase
    const fetchMedicines = async () => {
        setLoading(true)
        try {
            const { data, error } = await supabase
                .from('medicines')
                .select('*')
                .order('name', { ascending: true })

            if (error) throw error

            setMedicines(data || [])
        } catch (error) {
            console.error('Error fetching medicines:', error)
            Toast.show({
                icon: 'fail',
                content: 'Failed to load medicines'
            })
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchMedicines()
    }, [])

    const getLocationCode = (medicine) => {
        if (medicine.baris && medicine.rak && medicine.tingkat && medicine.petak) {
            return `${medicine.baris}.${medicine.rak}.${medicine.tingkat}.${medicine.petak}`
        }
        return null
    }

    const getTransitText = (medicine) => {
        if (typeof medicine.transit !== 'string') return ''
        return medicine.transit.trim()
    }

    // Filter medicines by name, shelf code, or transit remark
    const filteredMedicines = useMemo(() => {
        const query = searchText.trim().toLowerCase()
        if (!query) return medicines

        return medicines.filter((med) => {
            const nameMatch = med.name.toLowerCase().includes(query)
            const transitMatch = getTransitText(med).toLowerCase().includes(query)
            const code = getLocationCode(med)
            const codeMatch = code ? code.toLowerCase().includes(query) : false
            return nameMatch || transitMatch || codeMatch
        })
    }, [searchText, medicines])

    const handleMedicineClick = (medicine) => {
        setSelectedMedicine(medicine)
        setModalVisible(true)
    }

    const handleModalClose = () => {
        setModalVisible(false)
        setSelectedMedicine(null)
    }

    return (
        <div className="main-inventory">
            <header className="inventory-header">
                <NavBar
                    className="inventory-navbar"
                    back={null}
                >
                    OPD Master Catalog
                </NavBar>

                <div className="search-container">
                    <SearchBar
                        placeholder="Search medicine, bin code, or transit..."
                        value={searchText}
                        onChange={setSearchText}
                        showCancelButton={Boolean(searchText)}
                        cancelText="Clear"
                        onCancel={() => setSearchText('')}
                        onClear={() => setSearchText('')}
                    />
                    {!loading && (
                        <div className="catalog-summary" aria-live="polite">
                            <span className="summary-total">
                                {searchText.trim()
                                    ? `${filteredMedicines.length} of ${medicines.length} items`
                                    : `${medicines.length} medicines`}
                            </span>

                        </div>
                    )}
                </div>
            </header>

            <main className="medicine-list-container">
                {loading ? (
                    <div className="status-state" role="status">
                        <div className="loading-pulse" aria-hidden="true" />
                        <p>Loading catalog...</p>
                    </div>
                ) : filteredMedicines.length === 0 ? (
                    <div className="status-state">
                        <p className="empty-title">No matching medicines</p>
                        {searchText.trim() && (
                            <button
                                type="button"
                                className="clear-search-btn"
                                onClick={() => setSearchText('')}
                            >
                                Clear search
                            </button>
                        )}
                    </div>
                ) : (
                    <ul className="medicine-list">
                        {filteredMedicines.map((medicine) => {
                            const locationCode = getLocationCode(medicine)
                            const transitText = getTransitText(medicine)

                            return (
                                <li key={medicine.id} className="medicine-list-entry">
                                    <button
                                        type="button"
                                        className={`medicine-row ${transitText ? 'has-transit' : ''}`}
                                        onClick={() => handleMedicineClick(medicine)}
                                    >
                                        <div className="medicine-row-top">
                                            <span className="medicine-name">{medicine.name}</span>
                                            <span
                                                className={`location-code ${locationCode ? '' : 'location-missing'}`}
                                            >
                                                {locationCode || 'No bin'}
                                            </span>
                                        </div>

                                        {transitText && (
                                            <div className="medicine-transit">
                                                <span className="transit-badge">
                                                    <TruckOutline className="transit-icon" aria-hidden="true" />
                                                    <span>Transit</span>
                                                </span>
                                                <span className="transit-remark">{transitText}</span>
                                            </div>
                                        )}
                                    </button>
                                </li>
                            )
                        })}
                    </ul>
                )}
            </main>

            <QuickUpdateModal
                visible={modalVisible}
                medicine={selectedMedicine}
                onClose={handleModalClose}
            />
        </div>
    )
}

export default MainInventory
