import { motion } from 'framer-motion';
import { FiAlertTriangle } from 'react-icons/fi';
// Inline styles for simplicity, could be moved to CSS module
const backdropStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    background: 'rgba(0,0,0,0.7)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 3000
};

const modalStyle = {
    background: '#1a1a1a',
    padding: '2rem',
    borderRadius: '12px',
    width: '90%',
    maxWidth: '400px',
    textAlign: 'center',
    border: '1px solid #333'
};

const titleStyle = {
    color: '#fff',
    marginBottom: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px'
};

const messageStyle = {
    color: '#bbb',
    marginBottom: '20px',
    fontSize: '0.95rem'
};

const buttonGroupStyle = {
    display: 'flex',
    gap: '10px',
    justifyContent: 'center'
};

const btnStyle = {
    padding: '10px 20px',
    borderRadius: '8px',
    border: 'none',
    cursor: 'pointer',
    fontSize: '0.9rem',
    fontWeight: '500'
};

const cancelBtnStyle = {
    ...btnStyle,
    background: '#333',
    color: '#fff'
};

const confirmBtnStyle = {
    ...btnStyle,
    background: '#ff4444',
    color: '#fff'
};

const ConfirmationModal = ({ isOpen, onClose, onConfirm, title, message }) => {
    if (!isOpen) return null;

    return (
        <div style={backdropStyle}>
            <motion.div
                style={modalStyle}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
            >
                <div style={titleStyle}>
                    <FiAlertTriangle color="#ff4444" size={24} />
                    <h3>{title || '¿Estás seguro?'}</h3>
                </div>
                <p style={messageStyle}>{message || 'Esta acción no se puede deshacer.'}</p>
                <div style={buttonGroupStyle}>
                    <button style={cancelBtnStyle} onClick={onClose}>Cancelar</button>
                    <button style={confirmBtnStyle} onClick={onConfirm}>Eliminar</button>
                </div>
            </motion.div>
        </div>
    );
};

export default ConfirmationModal;
