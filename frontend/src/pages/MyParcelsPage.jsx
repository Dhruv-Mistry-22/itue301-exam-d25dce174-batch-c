function MyParcelsPage() {
  return (
    <main className="page">
      <div className="page-heading">
        <div><p className="eyebrow">YOUR SHIPMENTS</p><h1>My parcels</h1></div>
      </div>
      <section className="panel empty-state">
        <span className="empty-icon">↗</span>
        <h2>Your parcel updates will appear here</h2>
        <p className="muted">Once a parcel is booked, you can follow its journey from this page.</p>
      </section>
    </main>
  );
}

export default MyParcelsPage;
