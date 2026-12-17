export default function PageIntro({ kicker, title, emphasis, description, children }) {
  return (
    <header className="page-intro">
      <div className="min-w-0 max-w-3xl">
        <p className="eyebrow">
          <span className="eyebrow-line" /> {kicker}
        </p>
        <h1 className="page-title">
          {title}
          {emphasis ? (
            <>
              {" "}
              <em>{emphasis}</em>
            </>
          ) : null}
        </h1>
        {description ? <p className="page-lede">{description}</p> : null}
      </div>
      {children ? <div className="flex flex-wrap items-center gap-2">{children}</div> : null}
    </header>
  );
}
