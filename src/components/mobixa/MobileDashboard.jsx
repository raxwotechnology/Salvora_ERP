import { useBrand } from "./adminTools";
import { Icon } from "./Icon";

const metrics = [
  { label: "Customers", value: "2,019", icon: "users" },
  { label: "Appointments", value: "5,566", icon: "calendar" },
  { label: "Beauticians", value: "6", icon: "scissors" },
  { label: "Employees", value: "1", icon: "users" },
];

export function MobileDashboard() {
  const brand = useBrand();
  return (
    <div className="mobile-dashboard" aria-label={`${brand.name} mobile admin dashboard design preview`}>
      <div className="mobile-dashboard__top">
        <img src={brand.mark} alt="" />
        <div><strong>{brand.name}</strong><span>Admin workspace</span></div>
        <Icon name="menu" />
      </div>
      <div className="mobile-dashboard__body">
        <div className="mobile-dashboard__welcome">
          <span><Icon name="location" /> All branches</span>
          <strong>Dashboard</strong>
          <small>Salon operations at a glance</small>
        </div>
        <section aria-label="Salon operations">
          <p className="mobile-dashboard__heading">Salon operations</p>
          <dl className="mobile-dashboard__metrics">
            {metrics.map(({ label, value, icon }) => (
              <div key={label}>
                <Icon name={icon} />
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="mobile-dashboard__appointments" aria-label="Today's appointments">
          <Icon name="calendar" />
          <div><strong>Today’s appointments</strong><small>0 scheduled today</small></div>
        </section>
      </div>
      <div className="mobile-dashboard__tabs" aria-hidden="true">
        {[["dashboard", "Home"], ["calendar", "Bookings"], ["users", "Team"], ["wallet", "Reports"]].map(([icon, label]) => (
          <span key={icon}><Icon name={icon} />{label}</span>
        ))}
      </div>
    </div>
  );
}
