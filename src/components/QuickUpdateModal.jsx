import { Popup, Button } from 'antd-mobile'
import { CloseOutline, TruckOutline } from 'antd-mobile-icons'
import './QuickUpdateModal.css'

const COORDINATES = [
    { key: 'baris', label: 'Baris' },
    { key: 'rak', label: 'Rak' },
    { key: 'tingkat', label: 'Tingkat' },
    { key: 'petak', label: 'Petak' }
]

const formatLastUpdated = (timestamp) => {
    if (!timestamp) return null
    const date = new Date(timestamp)
    if (Number.isNaN(date.getTime())) return null

    return date.toLocaleString(undefined, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    })
}

const QuickUpdateModal = ({ visible, medicine, onClose }) => {
    if (!medicine) return null

    const hasCompleteLocation =
        medicine.baris &&
        medicine.rak &&
        medicine.tingkat &&
        medicine.petak

    const locationCode = hasCompleteLocation
        ? `${medicine.baris}.${medicine.rak}.${medicine.tingkat}.${medicine.petak}`
        : null

    const transitText = typeof medicine.transit === 'string' ? medicine.transit.trim() : ''
    const formattedUpdated = formatLastUpdated(medicine.last_updated)

    return (
        <Popup
            visible={visible}
            onMaskClick={onClose}
            className="quick-update-popup"
            bodyClassName="quick-update-popup-body"
        >
            <div className="quick-update-modal">
                <div className="modal-header">
                    <div className="modal-header-text">
                        <h2>{medicine.name}</h2>
                        <p className="modal-subtitle">Stock location &amp; transit details</p>
                    </div>
                    <button
                        type="button"
                        className="modal-close-btn"
                        onClick={onClose}
                        aria-label="Close details"
                    >
                        <CloseOutline fontSize={20} />
                    </button>
                </div>

                <section className="detail-section" aria-label="Stock location">
                    <span className="section-label">Stock location</span>

                    <div className={`preview-bin-code ${locationCode ? '' : 'is-incomplete'}`}>
                        {locationCode || 'Location not set'}
                    </div>

                    <div className="coord-breakdown">
                        {COORDINATES.map(({ key, label }) => {
                            const value = medicine[key]
                            return (
                                <div key={key} className="coord-cell">
                                    <span className="coord-label">{label}</span>
                                    <span className={`coord-value ${value ? '' : 'is-empty'}`}>
                                        {value || '—'}
                                    </span>
                                </div>
                            )
                        })}
                    </div>
                </section>

                <section className="detail-section" aria-label="Transit remarks">
                    <span className="section-label">Transit remarks</span>

                    {transitText ? (
                        <div className="preview-transit">
                            <span className="preview-transit-tag">
                                <TruckOutline fontSize={14} aria-hidden="true" />
                                <span>Transit</span>
                            </span>
                            <span className="preview-transit-text">{transitText}</span>
                        </div>
                    ) : (
                        <div className="preview-transit-empty">
                            No active transit location
                        </div>
                    )}
                </section>

                {formattedUpdated && (
                    <div className="detail-meta">
                        <span>Last updated</span>
                        <time dateTime={medicine.last_updated}>{formattedUpdated}</time>
                    </div>
                )}

                <div className="modal-actions">
                    <Button
                        block
                        fill="outline"
                        size="large"
                        onClick={onClose}
                        className="close-modal-btn"
                    >
                        Close
                    </Button>
                </div>
            </div>
        </Popup>
    )
}

export default QuickUpdateModal
