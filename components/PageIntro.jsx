import Image from "next/image";

export default function PageIntro({
  kicker,
  title,
  emphasis,
  description,
  image,
  imageAlt = "",
  imagePosition = "50% 35%",
  children,
}) {
  return (
    <header className={`page-intro ${image ? "page-intro-has-media" : ""}`}>
      <div className="page-intro-content">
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
        {children ? (
          <div className="page-intro-actions">{children}</div>
        ) : null}
      </div>
      {image ? (
        <div className="page-intro-media" aria-hidden={imageAlt ? undefined : true}>
          <Image
            src={image}
            alt={imageAlt}
            fill
            sizes="(max-width: 820px) 92vw, 16rem"
            className="object-cover"
            style={{ objectPosition: imagePosition }}
          />
        </div>
      ) : null}
    </header>
  );
}
