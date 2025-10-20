export default function QuestionModal({ open, question, onAnswer }) {
  if (!open || !question) return null;

  return (
    <div 
      style={{ 
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 99999,
        backgroundColor: 'rgba(0, 0, 0, 0.95)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px'
      }}
    >
      <div 
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '20px',
          padding: '30px',
          width: '100%',
          maxWidth: '500px',
          border: '4px solid #FFD700',
          boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
          animation: 'popIn 0.3s ease-out'
        }}
      >
        
        {/* HEADER - BACKGROUND KUNING SOLID */}
        <div style={{
          backgroundColor: '#FFD54F',
          padding: '20px',
          borderRadius: '15px',
          border: '3px solid #F57C00',
          marginBottom: '20px',
          textAlign: 'center',
          boxShadow: '0 5px 15px rgba(0,0,0,0.2)'
        }}>
          <div style={{
            backgroundColor: '#FF5722',
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '15px',
            boxShadow: '0 5px 10px rgba(0,0,0,0.3)',
            animation: 'bounce 2s infinite'
          }}>
            <span style={{ fontSize: '30px' }}>❓</span>
          </div>
          <h3 style={{
            color: '#BF360C',
            fontSize: '20px',
            fontWeight: 'bold',
            margin: '0',
            textShadow: '1px 1px 2px rgba(255,255,255,0.8)'
          }}>
            🚫 KUIS ANTI NARKOBA 🚫
          </h3>
        </div>

        {/* PERTANYAAN - BACKGROUND BIRU SOLID */}
        <div style={{
          backgroundColor: '#81C784',
          padding: '25px',
          borderRadius: '15px',
          border: '4px solid #2E7D32',
          marginBottom: '20px',
          position: 'relative',
          boxShadow: '0 5px 15px rgba(0,0,0,0.2)'
        }}>
          <div style={{
            position: 'absolute',
            top: '-15px',
            left: '20px',
            backgroundColor: '#1B5E20',
            color: 'white',
            padding: '8px 15px',
            borderRadius: '25px',
            fontSize: '14px',
            fontWeight: 'bold',
            boxShadow: '0 3px 8px rgba(0,0,0,0.3)'
          }}>
            📝 PERTANYAAN
          </div>
          <p style={{
            color: '#1B5E20',
            fontSize: '18px',
            fontWeight: 'bold',
            lineHeight: '1.4',
            margin: '10px 0 0 0',
            textAlign: 'center',
            textShadow: '1px 1px 2px rgba(255,255,255,0.5)'
          }}>
            {question.question}
          </p>
        </div>

        {/* PILIHAN JAWABAN - BACKGROUND PUTIH SOLID */}
        <div style={{ marginBottom: '20px' }}>
          {question?.options?.map((opt, idx) => (
            <button
              key={idx}
              onClick={() => onAnswer(idx)}
              style={{
                width: '100%',
                padding: '15px',
                marginBottom: '10px',
                backgroundColor: '#F5F5F5',
                border: '3px solid #757575',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                boxShadow: '0 3px 8px rgba(0,0,0,0.1)'
              }}
              onMouseOver={(e) => {
                e.target.style.backgroundColor = '#E3F2FD';
                e.target.style.borderColor = '#1976D2';
                e.target.style.transform = 'scale(1.02)';
                e.target.style.boxShadow = '0 5px 15px rgba(25, 118, 210, 0.3)';
              }}
              onMouseOut={(e) => {
                e.target.style.backgroundColor = '#F5F5F5';
                e.target.style.borderColor = '#757575';
                e.target.style.transform = 'scale(1)';
                e.target.style.boxShadow = '0 3px 8px rgba(0,0,0,0.1)';
              }}
            >
              <div style={{
                backgroundColor: '#4CAF50',
                color: 'white',
                width: '35px',
                height: '35px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '16px',
                fontWeight: 'bold',
                marginRight: '15px',
                flexShrink: 0,
                boxShadow: '0 2px 6px rgba(0,0,0,0.2)'
              }}>
                {String.fromCharCode(65 + idx)}
              </div>
              <span style={{
                color: '#212121',
                fontSize: '16px',
                fontWeight: '600',
                lineHeight: '1.3',
                textAlign: 'left'
              }}>
                {opt}
              </span>
            </button>
          ))}
        </div>

        {/* FOOTER - BACKGROUND ORANGE SOLID */}
        <div style={{
          backgroundColor: '#FFCC02',
          padding: '15px',
          borderRadius: '12px',
          border: '2px solid #FF8F00',
          textAlign: 'center',
          boxShadow: '0 3px 8px rgba(0,0,0,0.15)'
        }}>
          <div style={{
            color: '#E65100',
            fontSize: '16px',
            fontWeight: 'bold',
            textShadow: '1px 1px 2px rgba(255,255,255,0.5)'
          }}>
            💡 Pilih jawaban yang paling tepat
          </div>
          <div style={{
            marginTop: '10px',
            display: 'flex',
            justifyContent: 'center',
            gap: '10px'
          }}>
            <span style={{ fontSize: '20px', animation: 'bounce 2s infinite' }}>🎯</span>
            <span style={{ fontSize: '20px', animation: 'bounce 2s infinite 0.1s' }}>📚</span>
            <span style={{ fontSize: '20px', animation: 'bounce 2s infinite 0.2s' }}>💪</span>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes popIn {
          0% {
            opacity: 0;
            transform: scale(0.8);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }
        @keyframes bounce {
          0%, 20%, 50%, 80%, 100% {
            transform: translateY(0);
          }
          40% {
            transform: translateY(-10px);
          }
          60% {
            transform: translateY(-5px);
          }
        }
      `}</style>
    </div>
  );
}