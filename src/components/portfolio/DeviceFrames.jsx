
export function LaptopFrame({ children }) {
  return (
    <div className="device-laptop">
      <div className="device-laptop__lid">
        <span className="device-laptop__camera" aria-hidden="true" />
        <div className="device-laptop__display">{children}</div>
      </div>
      <div className="device-laptop__deck" aria-hidden="true" />
    </div>
  );
}

export function TabletFrame({ children }) {
  return (
    <div className="device-tablet">
      <span className="device-tablet__camera" aria-hidden="true" />
      <div className="device-tablet__display">{children}</div>
    </div>
  );
}

export function PhoneFrame({ children, className = "" }) {
  return (
    <div className={`device-phone ${className}`}>
      <div className="device-phone__body">
        <span className="device-phone__controls" aria-hidden="true" />
        <div className="device-phone__display">
          <div className="device-phone__viewport">{children}</div>
          <span className="device-phone__indicator" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
