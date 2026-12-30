import {useEffect, useState} from 'react';
import DateField from './DateField.jsx';

export default function RoomsView({onBookRoom}) {
  const [date, setDate] = useState('2027-03-15');
  const [minCapacityInput, setMinCapacityInput] = useState('');
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [validationError, setValidationError] = useState('');

  const trimmedCapacity = minCapacityInput.trim();
  const hasCapacityFilter = trimmedCapacity !== '';
  const parsedCapacity = Number(trimmedCapacity);
  const isCapacityValid = !hasCapacityFilter || (/^\d+$/.test(trimmedCapacity) && Number.isSafeInteger(parsedCapacity) && parsedCapacity > 0);
  const normalizedCapacity = hasCapacityFilter && isCapacityValid ? String(parsedCapacity) : '';

  useEffect(() => {
    if (!isCapacityValid) {
      setValidationError('Số người dự họp phải là số nguyên dương (ví dụ: 8).');
      setLoading(false);
      setError('');
      return;
    }
    setValidationError('');

    let cancelled = false;
    setLoading(true);
    setError('');

    const params = new URLSearchParams({date});
    if (normalizedCapacity) {
      params.set('minCapacity', normalizedCapacity);
    }

    fetch(`/api/rooms?${params.toString()}`)
      .then(async (response) => {
        if (!response.ok) {
          let message = 'Không tải được danh sách phòng';
          try {
            const payload = await response.json();
            if (payload?.error) message = payload.error;
          } catch {
            // Keep default Vietnamese message when body is not JSON
          }
          throw new Error(message);
        }
        return response.json();
      })
      .then((data) => {
        if (!cancelled) setRooms(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [date, normalizedCapacity, isCapacityValid]);

  return (
    <section className="page-section">
      <h1 className="page-title">Phòng họp</h1>

      <div className="filter-bar">
        <DateField
          value={date}
          onChange={setDate}
          prefix="Ngày: "
          className="date-pill"
          ariaLabel="Lọc theo ngày"
        />
        <label className="capacity-filter">
          <span>Số người tối thiểu:</span>
          <input
            type="text"
            inputMode="numeric"
            value={minCapacityInput}
            onChange={(e) => setMinCapacityInput(e.target.value)}
            placeholder="Tất cả"
            aria-invalid={Boolean(validationError)}
            aria-describedby={validationError ? 'capacity-filter-error' : undefined}
            className={`capacity-input${validationError ? ' invalid' : ''}`}
          />
        </label>
      </div>

      {validationError && (
        <p id="capacity-filter-error" className="feedback error" role="alert">
          {validationError}
        </p>
      )}
      {error && <p className="feedback error">{error}</p>}

      {loading ? (
        <p className="muted-text">Đang tải danh sách phòng...</p>
      ) : validationError ? (
        <p className="muted-text">Vui lòng nhập số nguyên dương để lọc danh sách phòng, hoặc để trống để hiện tất cả.</p>
      ) : rooms.length === 0 ? (
        <p className="muted-text">
          {normalizedCapacity
            ? `Không có phòng họp nào chứa được từ ${normalizedCapacity} người.`
            : 'Không có phòng họp nào.'}
        </p>
      ) : (
        <div className="card-grid">
          {rooms.map((room) => {
            const slots = room.bookedSlots || [];
            return (
              <article key={room.id} className="card">
                <h2 className="card-title">{room.name}</h2>
                <p className="card-meta">Sức chứa: {room.capacity} người</p>
                <div className="slot-list">
                  {slots.length === 0 ? (
                    <p className="slot-empty">Còn trống cả ngày</p>
                  ) : (
                    slots.map((slot, index) => (
                      <p key={`${slot.startTime}-${slot.endTime}-${index}`} className="slot-booked">
                        {slot.startTime}–{slot.endTime} đã đặt
                      </p>
                    ))
                  )}
                </div>
                <div className="card-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => onBookRoom(String(room.id), date)}
                  >
                    Đặt phòng này
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
