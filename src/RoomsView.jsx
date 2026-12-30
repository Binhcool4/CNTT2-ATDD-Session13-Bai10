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

  useEffect(() => {
    if (!isCapacityValid) {
      setValidationError('Số người dự họp phải là số nguyên dương (ví dụ: 8).');
      return;
    }
    setValidationError('');

    let cancelled = false;
    setLoading(true);
    setError('');

    const params = new URLSearchParams({date});
    if (hasCapacityFilter) {
      params.set('minCapacity', trimmedCapacity);
    }

    fetch(`/api/rooms?${params.toString()}`)
      .then((response) => {
        if (!response.ok) throw new Error('Không tải được danh sách phòng');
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
  }, [date, trimmedCapacity, hasCapacityFilter, isCapacityValid]);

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
            aria-label="Lọc theo số người dự họp"
            className={`capacity-input${validationError ? ' invalid' : ''}`}
          />
        </label>
      </div>

      {validationError && <p className="feedback error" role="alert">{validationError}</p>}
      {error && <p className="feedback error">{error}</p>}

      {loading ? (
        <p className="muted-text">Đang tải danh sách phòng...</p>
      ) : rooms.length === 0 ? (
        <p className="muted-text">
          {hasCapacityFilter && isCapacityValid
            ? `Không có phòng họp nào chứa được từ ${trimmedCapacity} người.`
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
