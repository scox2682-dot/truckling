export default function PageHead({ title, intro }: { title: string; intro?: string }) {
  return (
    <section className="page-head">
      <div className="container">
        <h1>{title}</h1>
        {intro && <p>{intro}</p>}
      </div>
    </section>
  );
}
